"""Flask backend for the Polyglot Telegram Mini App."""
from __future__ import annotations

import hashlib
import hmac
import json
import os
import time
from datetime import datetime, timezone
from functools import wraps
from urllib.parse import parse_qsl

from dotenv import load_dotenv
from flask import Flask, jsonify, render_template, request

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
load_dotenv(os.path.join(BASE_DIR, ".env"))

# Import project modules after loading .env so they can read configuration.
from database import get_db, init_db, upsert_user
from translator import SUPPORTED_LANGUAGES, TranslationError, translate

app = Flask(__name__)
app.config["JSON_AS_ASCII"] = False
BOT_TOKEN = os.getenv("BOT_TOKEN", "").strip()
ALLOW_LOCAL_TEST = os.getenv("ALLOW_LOCAL_TEST", "true").lower() == "true"
DEV_USER_ID = int(os.getenv("DEV_USER_ID", "100000001"))
INIT_DATA_MAX_AGE_SECONDS = int(os.getenv("INIT_DATA_MAX_AGE_SECONDS", "86400"))

init_db()


def validate_telegram_init_data(init_data: str) -> dict:
    """Validate Telegram WebApp initData using the bot token."""
    if not BOT_TOKEN:
        raise ValueError("На сервере не настроен BOT_TOKEN.")

    parsed_items = parse_qsl(init_data, keep_blank_values=True)
    data = dict(parsed_items)
    received_hash = data.pop("hash", None)
    if not received_hash:
        raise ValueError("В данных Telegram отсутствует hash.")

    # Telegram's bot-token validation: sort all fields except hash.
    data_check_string = "\n".join(
        f"{key}={value}" for key, value in sorted(data.items())
    )
    secret_key = hmac.new(
        key=b"WebAppData",
        msg=BOT_TOKEN.encode("utf-8"),
        digestmod=hashlib.sha256,
    ).digest()
    calculated_hash = hmac.new(
        key=secret_key,
        msg=data_check_string.encode("utf-8"),
        digestmod=hashlib.sha256,
    ).hexdigest()

    if not hmac.compare_digest(calculated_hash, received_hash):
        raise ValueError("Не удалось подтвердить данные Telegram.")

    try:
        auth_date = int(data.get("auth_date", "0"))
    except (TypeError, ValueError) as exc:
        raise ValueError("Некорректная дата авторизации Telegram.") from exc

    now = int(time.time())
    if auth_date <= 0 or auth_date > now + 60:
        raise ValueError("Некорректное время авторизации Telegram.")
    if now - auth_date > INIT_DATA_MAX_AGE_SECONDS:
        raise ValueError("Сессия Telegram устарела. Закрой и снова открой Mini App.")

    try:
        user = json.loads(data.get("user", "{}"))
        user_id = int(user["id"])
    except (json.JSONDecodeError, KeyError, TypeError, ValueError) as exc:
        raise ValueError("В данных Telegram не найден пользователь.") from exc

    user["id"] = user_id
    return user


def current_user() -> dict:
    init_data = request.headers.get("X-Telegram-Init-Data", "").strip()

    if init_data:
        user = validate_telegram_init_data(init_data)
    elif ALLOW_LOCAL_TEST:
        # Local browser preview only. Disable this on a public server.
        user = {
            "id": DEV_USER_ID,
            "first_name": "Локальный пользователь",
            "last_name": "",
            "username": "local_test",
            "language_code": "ru",
            "photo_url": "",
        }
    else:
        raise PermissionError(
            "Открой приложение через Telegram, чтобы авторизоваться."
        )

    upsert_user(user)
    return user


def require_user(function):
    @wraps(function)
    def wrapper(*args, **kwargs):
        try:
            user = current_user()
        except PermissionError as exc:
            return jsonify({"error": str(exc)}), 401
        except ValueError as exc:
            return jsonify({"error": str(exc)}), 403
        return function(user, *args, **kwargs)

    return wrapper


def error_response(message: str, status: int = 400):
    return jsonify({"error": message}), status


@app.get("/")
def home():
    return render_template("index.html")


@app.get("/health")
def health():
    return jsonify({"status": "ok", "app": "Polyglot Mini App"})


@app.get("/api/languages")
@require_user
def api_languages(user):
    return jsonify([
        {"code": code, "name": name}
        for code, name in SUPPORTED_LANGUAGES.items()
    ])


@app.get("/api/me")
@require_user
def api_me(user):
    telegram_id = int(user["id"])
    with get_db() as connection:
        profile = connection.execute(
            "SELECT * FROM users WHERE telegram_id = ?", (telegram_id,)
        ).fetchone()
        translations_count = connection.execute(
            "SELECT COUNT(*) AS count FROM translations WHERE telegram_id = ?",
            (telegram_id,),
        ).fetchone()["count"]
        reminders_count = connection.execute(
            "SELECT COUNT(*) AS count FROM reminders WHERE telegram_id = ?",
            (telegram_id,),
        ).fetchone()["count"]

    return jsonify({
        "user": dict(profile) if profile else user,
        "translations_count": translations_count,
        "reminders_count": reminders_count,
        "local_test_mode": not bool(request.headers.get("X-Telegram-Init-Data")),
    })


@app.post("/api/translate")
@require_user
def api_translate(user):
    payload = request.get_json(silent=True) or {}
    text = str(payload.get("text", "")).strip()
    source_lang = str(payload.get("source_lang", "ru"))
    target_lang = str(payload.get("target_lang", "en"))

    if not text:
        return error_response("Введите текст для перевода.")
    if len(text) > 5000:
        return error_response("Пока можно переводить не более 5000 символов за один раз.")
    if source_lang not in SUPPORTED_LANGUAGES or target_lang not in SUPPORTED_LANGUAGES:
        return error_response("Выберите языки из списка.")

    try:
        translated_text = translate(text, source_lang, target_lang)
    except TranslationError as exc:
        return error_response(str(exc), 502)

    telegram_id = int(user["id"])
    with get_db() as connection:
        cursor = connection.execute(
            """
            INSERT INTO translations (
                telegram_id, source_text, translated_text, source_lang, target_lang
            ) VALUES (?, ?, ?, ?, ?)
            """,
            (telegram_id, text, translated_text, source_lang, target_lang),
        )
        translation_id = cursor.lastrowid
        created_at = connection.execute(
            "SELECT created_at FROM translations WHERE id = ?",
            (translation_id,),
        ).fetchone()["created_at"]

    return jsonify({
        "id": translation_id,
        "source_text": text,
        "translated_text": translated_text,
        "source_lang": source_lang,
        "target_lang": target_lang,
        "created_at": created_at,
    })


@app.get("/api/history")
@require_user
def api_history(user):
    telegram_id = int(user["id"])
    with get_db() as connection:
        rows = connection.execute(
            """
            SELECT id, source_text, translated_text, source_lang,
                   target_lang, created_at
            FROM translations
            WHERE telegram_id = ?
            ORDER BY id DESC
            LIMIT 100
            """,
            (telegram_id,),
        ).fetchall()
    return jsonify([dict(row) for row in rows])


@app.delete("/api/history/<int:translation_id>")
@require_user
def api_delete_history(user, translation_id):
    with get_db() as connection:
        cursor = connection.execute(
            "DELETE FROM translations WHERE id = ? AND telegram_id = ?",
            (translation_id, int(user["id"])),
        )
    if cursor.rowcount == 0:
        return error_response("Перевод не найден.", 404)
    return jsonify({"success": True})


@app.get("/api/reminders")
@require_user
def api_reminders(user):
    with get_db() as connection:
        rows = connection.execute(
            """
            SELECT id, title, due_at, completed, sent, created_at
            FROM reminders
            WHERE telegram_id = ?
            ORDER BY completed ASC, due_at IS NULL ASC, due_at ASC, id DESC
            """,
            (int(user["id"]),),
        ).fetchall()
    return jsonify([dict(row) for row in rows])


@app.post("/api/reminders")
@require_user
def api_add_reminder(user):
    payload = request.get_json(silent=True) or {}
    title = str(payload.get("title", "")).strip()
    due_at = payload.get("due_at")

    if not title:
        return error_response("Напишите текст напоминания.")
    if len(title) > 300:
        return error_response("Напоминание должно быть короче 300 символов.")

    normalized_due = None
    if due_at:
        try:
            parsed_due = datetime.fromisoformat(str(due_at).replace("Z", "+00:00"))
            if parsed_due.tzinfo is None:
                return error_response("Дата должна содержать часовой пояс.")
            if parsed_due <= datetime.now(timezone.utc):
                return error_response("Выберите время в будущем.")
            normalized_due = parsed_due.astimezone(timezone.utc).strftime("%Y-%m-%dT%H:%M:%S.%fZ")
        except ValueError:
            return error_response("Не удалось распознать дату и время.")

    with get_db() as connection:
        cursor = connection.execute(
            "INSERT INTO reminders (telegram_id, title, due_at) VALUES (?, ?, ?)",
            (int(user["id"]), title, normalized_due),
        )
        row = connection.execute(
            "SELECT id, title, due_at, completed, sent, created_at FROM reminders WHERE id = ?",
            (cursor.lastrowid,),
        ).fetchone()
    return jsonify(dict(row)), 201


@app.patch("/api/reminders/<int:reminder_id>")
@require_user
def api_update_reminder(user, reminder_id):
    payload = request.get_json(silent=True) or {}
    completed = payload.get("completed")
    if not isinstance(completed, bool):
        return error_response("Ожидалось булево значение completed.")

    with get_db() as connection:
        cursor = connection.execute(
            """
            UPDATE reminders
            SET completed = ?, sent = CASE WHEN ? = 0 THEN 0 ELSE sent END
            WHERE id = ? AND telegram_id = ?
            """,
            (int(completed), int(completed), reminder_id, int(user["id"])),
        )
        row = connection.execute(
            "SELECT id, title, due_at, completed, sent, created_at FROM reminders WHERE id = ? AND telegram_id = ?",
            (reminder_id, int(user["id"])),
        ).fetchone()

    if cursor.rowcount == 0 or row is None:
        return error_response("Напоминание не найдено.", 404)
    return jsonify(dict(row))


@app.delete("/api/reminders/<int:reminder_id>")
@require_user
def api_delete_reminder(user, reminder_id):
    with get_db() as connection:
        cursor = connection.execute(
            "DELETE FROM reminders WHERE id = ? AND telegram_id = ?",
            (reminder_id, int(user["id"])),
        )
    if cursor.rowcount == 0:
        return error_response("Напоминание не найдено.", 404)
    return jsonify({"success": True})


if __name__ == "__main__":
    host = os.getenv("FLASK_HOST", "127.0.0.1")
    port = int(os.getenv("PORT", "5000"))
    debug = os.getenv("FLASK_DEBUG", "true").lower() == "true"
    app.run(host=host, port=port, debug=debug)
