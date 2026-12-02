"""Telegram launcher bot and reminder notification worker."""
from __future__ import annotations

import os
import threading
import time
from datetime import datetime, timezone

import telebot
from dotenv import load_dotenv
from telebot import types

from database import get_db, init_db, upsert_user

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
load_dotenv(os.path.join(BASE_DIR, ".env"))

BOT_TOKEN = os.getenv("BOT_TOKEN", "").strip()
WEBAPP_URL = os.getenv("WEBAPP_URL", "").strip()

if not BOT_TOKEN:
    raise SystemExit("Не найден BOT_TOKEN. Заполни файл .env по примеру .env.example")

bot = telebot.TeleBot(BOT_TOKEN)
init_db()

# Постоянная кнопка открытия Polyglot в меню Telegram
if WEBAPP_URL.startswith("https://"):
    try:
        bot.set_chat_menu_button(
            menu_button=types.MenuButtonWebApp(
                text="Открыть",
                web_app=types.WebAppInfo(
                    url=WEBAPP_URL
                )
            )
        )
        print("Кнопка меню Polyglot настроена.")

    except Exception as exc:
        print(f"Не удалось настроить кнопку меню: {exc}")
else:
    print("WEBAPP_URL не настроен. Кнопка меню не установлена.")


def telegram_user_to_dict(user) -> dict:
    return {
        "id": user.id,
        "first_name": user.first_name or "",
        "last_name": user.last_name or "",
        "username": user.username or "",
        "language_code": user.language_code or "",
        "photo_url": "",
    }


@bot.message_handler(commands=["start"])
def start(message):
    upsert_user(telegram_user_to_dict(message.from_user))

    if not WEBAPP_URL.startswith("https://"):
        bot.reply_to(
            message,
            "Бот запущен, но Mini App ещё не опубликован.\n\n"
            "Добавь публичный HTTPS-адрес сайта в WEBAPP_URL "
            "в файле .env, затем перезапусти бота."
        )
        return

    bot.reply_to(
        message,
        "Привет! Это Polyglot — твой личный переводчик.\n\n"
        "Открой приложение через кнопку «Открыть» "
        "в нижней панели Telegram, чтобы переводить тексты, "
        "просматривать историю и управлять напоминаниями."
    )
@bot.message_handler(commands=["help"])
def help_command(message):
    bot.reply_to(
        message,
        "Команды Polyglot:\n"
        "/start — открыть Mini App\n"
        "/help — помощь\n\n"
        "Чтобы приложение открывалось в Telegram, его сайт должен иметь HTTPS-адрес."
    )


def reminder_worker():
    """Send due reminders while this bot process is running."""
    while True:
        try:
            now = datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%S.%fZ")
            with get_db() as connection:
                due_rows = connection.execute(
                    """
                    SELECT id, telegram_id, title, due_at
                    FROM reminders
                    WHERE completed = 0 AND sent = 0
                      AND due_at IS NOT NULL AND due_at <= ?
                    ORDER BY due_at ASC
                    LIMIT 50
                    """,
                    (now,),
                ).fetchall()

            for row in due_rows:
                try:
                    bot.send_message(
                        int(row["telegram_id"]),
                        "⏰ Напоминание от Polyglot:\n\n" + row["title"],
                    )
                except Exception as exc:
                    print(f"Не удалось отправить напоминание #{row['id']}: {exc}")
                    continue

                with get_db() as connection:
                    connection.execute(
                        "UPDATE reminders SET sent = 1 WHERE id = ? AND sent = 0",
                        (row["id"],),
                    )
        except Exception as exc:
            print(f"Ошибка обработчика напоминаний: {exc}")

        time.sleep(20)


if __name__ == "__main__":
    threading.Thread(target=reminder_worker, daemon=True, name="reminder-worker").start()
    print("Telegram-бот Polyglot запущен.")
    bot.infinity_polling(skip_pending=True, timeout=30, long_polling_timeout=30)
