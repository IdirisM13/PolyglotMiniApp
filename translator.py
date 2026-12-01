"""MyMemory translation client."""
from __future__ import annotations

import html
import os
import re

import requests

TRANSLATE_URL = "https://api.mymemory.translated.net/get"
MYMEMORY_EMAIL = os.getenv("MYMEMORY_EMAIL", "").strip()

SUPPORTED_LANGUAGES = {
    "ru": "Русский",
    "en": "Английский",
    "ky": "Кыргызский",
    "tr": "Турецкий",
    "de": "Немецкий",
    "fr": "Французский",
    "es": "Испанский",
    "zh-CN": "Китайский",
    "ja": "Японский",
    "ko": "Корейский",
}


class TranslationError(Exception):
    """Raised when MyMemory cannot provide a translation."""


def split_text_by_bytes(text: str, max_bytes: int = 450) -> list[str]:
    """Split text into segments below MyMemory's 500-byte request limit."""
    if not text:
        return []

    # Keep whitespace attached to words where possible.
    tokens = re.findall(r"\S+\s*|\s+", text)
    chunks: list[str] = []
    current = ""

    for token in tokens:
        token_bytes = len(token.encode("utf-8"))
        current_bytes = len(current.encode("utf-8"))

        if current_bytes + token_bytes <= max_bytes:
            current += token
            continue

        if current:
            chunks.append(current)
            current = ""

        # A single long token may itself exceed the segment size.
        piece = ""
        for char in token:
            if len((piece + char).encode("utf-8")) > max_bytes:
                if piece:
                    chunks.append(piece)
                piece = char
            else:
                piece += char
        current = piece

    if current:
        chunks.append(current)

    return [chunk for chunk in chunks if chunk.strip()]


def translate(text: str, source_lang: str, target_lang: str) -> str:
    if source_lang not in SUPPORTED_LANGUAGES:
        raise TranslationError("Неизвестный исходный язык.")
    if target_lang not in SUPPORTED_LANGUAGES:
        raise TranslationError("Неизвестный язык перевода.")
    if source_lang == target_lang:
        return text

    translated_parts: list[str] = []
    for chunk in split_text_by_bytes(text):
        params = {
            "q": chunk,
            "langpair": f"{source_lang}|{target_lang}",
            "mt": "1",
        }
        if MYMEMORY_EMAIL:
            params["de"] = MYMEMORY_EMAIL

        try:
            response = requests.get(
                TRANSLATE_URL,
                params=params,
                timeout=25,
                headers={"User-Agent": "PolyglotMiniApp/1.0"},
            )
            response.raise_for_status()
            data = response.json()
        except requests.RequestException as exc:
            raise TranslationError(
                "Не удалось подключиться к сервису перевода. Проверь интернет и попробуй ещё раз."
            ) from exc
        except ValueError as exc:
            raise TranslationError("Сервис перевода вернул некорректный ответ.") from exc

        if str(data.get("responseStatus")) != "200":
            details = data.get("responseDetails") or "Неизвестная ошибка MyMemory."
            raise TranslationError(str(details))

        result = data.get("responseData", {}).get("translatedText", "")
        if not result:
            raise TranslationError("Сервис не вернул перевод для этого фрагмента.")
        translated_parts.append(html.unescape(result))

    return "".join(translated_parts)
