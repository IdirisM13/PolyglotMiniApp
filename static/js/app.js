const telegramApp = window.Telegram?.WebApp || null;
const initData = telegramApp?.initData || "";

const languageFlags = {
  ru: "🇷🇺", en: "🇬🇧", ky: "🇰🇬", tr: "🇹🇷", de: "🇩🇪",
  fr: "🇫🇷", es: "🇪🇸", "zh-CN": "🇨🇳", ja: "🇯🇵", ko: "🇰🇷"
};

let languages = [];
let latestTranslation = "";
let toastTimer = null;

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => Array.from(document.querySelectorAll(selector));

function showToast(message) {
  const toast = $("#toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2800);
  if (telegramApp?.HapticFeedback) telegramApp.HapticFeedback.notificationOccurred("success");
}

async function api(path, options = {}) {
  const headers = { ...(options.headers || {}) };
  if (initData) headers["X-Telegram-Init-Data"] = initData;
  if (options.body && !headers["Content-Type"]) headers["Content-Type"] = "application/json";

  const response = await fetch(path, { ...options, headers });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || `Ошибка сервера: ${response.status}`);
  }
  return data;
}

function setTab(tabName) {
  $$(".page").forEach((page) => page.classList.toggle("active", page.id === `page-${tabName}`));
  $$('[data-tab]').forEach((button) => {
    button.classList.toggle("active", button.dataset.tab === tabName);
  });

  if (tabName === "history") loadHistory();
  if (tabName === "reminders") loadReminders();
  if (tabName === "profile") loadProfile();
}

function fillLanguageSelect(select, selectedCode) {
  select.innerHTML = "";
  languages.forEach((language) => {
    const option = document.createElement("option");
    option.value = language.code;
    option.textContent = `${languageFlags[language.code] || "🌐"} ${language.name}`;
    select.appendChild(option);
  });
  select.value = selectedCode;
}

async function loadLanguages() {
  languages = await api("/api/languages");
  fillLanguageSelect($("#source-lang"), "ru");
  fillLanguageSelect($("#target-lang"), "en");
}

function setTranslationState(message, isError = false) {
  const state = $("#result-state");
  state.textContent = isError ? "● Ошибка" : message;
  state.style.color = isError ? "#d85b68" : "#32a777";
}

function renderTranslation(text, langCode) {
  latestTranslation = text;
  const result = $("#translation-result");
  result.classList.add("has-result");
  result.textContent = text;
  $("#result-language").textContent = `Переведено на ${languages.find((x) => x.code === langCode)?.name || langCode}`;
  $("#copy-result").disabled = false;
  setTranslationState("● Перевод готов");
}

async function translateCurrentText() {
  const text = $("#source-text").value.trim();
  const sourceLang = $("#source-lang").value;
  const targetLang = $("#target-lang").value;
  const button = $("#translate-button");

  if (!text) {
    showToast("Сначала введите текст для перевода.");
    $("#source-text").focus();
    return;
  }
  if (sourceLang === targetLang) {
    showToast("Выберите разные исходный язык и язык перевода.");
    return;
  }

  button.disabled = true;
  button.innerHTML = '<span class="button-icon">…</span><span>Переводим</span>';
  setTranslationState("● Выполняется перевод");

  try {
    const result = await api("/api/translate", {
      method: "POST",
      body: JSON.stringify({ text, source_lang: sourceLang, target_lang: targetLang })
    });
    renderTranslation(result.translated_text, targetLang);
    showToast("Перевод готов и сохранён в истории.");
    updateProfileStats();
    updateHistoryCount();
  } catch (error) {
    setTranslationState("● Не удалось перевести", true);
    showToast(error.message);
  } finally {
    button.disabled = false;
    button.innerHTML = '<span class="button-icon">文</span><span>Перевести</span><span class="button-arrow">→</span>';
  }
}

async function copyText(text) {
  if (!text) return;
  try {
    await navigator.clipboard.writeText(text);
    showToast("Скопировано в буфер обмена.");
  } catch (_error) {
    showToast("Не удалось скопировать. Выделите текст вручную.");
  }
}

function formatDate(dateValue) {
  if (!dateValue) return "Без времени уведомления";
  const normalized = dateValue.includes("Z") ? dateValue : `${dateValue.replace(" ", "T")}Z`;
  const date = new Date(normalized);
  if (Number.isNaN(date.getTime())) return dateValue;
  return new Intl.DateTimeFormat("ru-RU", {
    day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit"
  }).format(date);
}

function languageName(code) {
  return languages.find((item) => item.code === code)?.name || code;
}

function createEmptyState(icon, title, description) {
  const wrapper = document.createElement("div");
  wrapper.className = "empty-state";
  const symbol = document.createElement("span");
  symbol.textContent = icon;
  const heading = document.createElement("strong");
  heading.textContent = title;
  const paragraph = document.createElement("p");
  paragraph.textContent = description;
  wrapper.append(symbol, heading, paragraph);
  return wrapper;
}

async function loadHistory() {
  const list = $("#history-list");
  list.innerHTML = "";
  try {
    const items = await api("/api/history");
    $("#history-count").textContent = `${items.length} записей`;
    $("#history-nav-count").textContent = items.length;
    if (!items.length) {
      list.appendChild(createEmptyState("◷", "История пока пуста", "Ваши переводы появятся здесь автоматически."));
      return;
    }

    items.forEach((item) => {
      const card = document.createElement("article");
      card.className = "history-item";
      const content = document.createElement("div");
      const languagesLine = document.createElement("div");
      languagesLine.className = "history-languages";
      languagesLine.textContent = `${languageFlags[item.source_lang] || "🌐"} ${languageName(item.source_lang)}  →  ${languageFlags[item.target_lang] || "🌐"} ${languageName(item.target_lang)}`;
      const original = document.createElement("p");
      original.className = "history-original";
      original.textContent = item.source_text;
      const translated = document.createElement("p");
      translated.className = "history-translated";
      translated.textContent = item.translated_text;
      translated.title = "Нажмите, чтобы скопировать";
      translated.style.cursor = "pointer";
      translated.addEventListener("click", () => copyText(item.translated_text));
      const date = document.createElement("small");
      date.className = "history-date";
      date.textContent = formatDate(item.created_at);
      content.append(languagesLine, original, translated, date);

      const remove = document.createElement("button");
      remove.className = "icon-button";
      remove.type = "button";
      remove.title = "Удалить из истории";
      remove.textContent = "×";
      remove.addEventListener("click", async () => {
        try {
          await api(`/api/history/${item.id}`, { method: "DELETE" });
          showToast("Запись удалена.");
          loadHistory();
          updateProfileStats();
        } catch (error) { showToast(error.message); }
      });
      card.append(content, remove);
      list.appendChild(card);
    });
  } catch (error) {
    list.appendChild(createEmptyState("!", "Не удалось загрузить историю", error.message));
  }
}

async function updateHistoryCount() {
  try {
    const items = await api("/api/history");
    $("#history-nav-count").textContent = items.length;
    $("#history-count").textContent = `${items.length} записей`;
  } catch (_error) { /* The current page already shows request errors. */ }
}

function renderReminders(items) {
  const list = $("#reminder-list");
  list.innerHTML = "";
  $("#reminder-count").textContent = `${items.length} задач`;

  if (!items.length) {
    list.appendChild(createEmptyState("♧", "Пока нет напоминаний", "Добавьте первую задачу выше."));
    return;
  }

  items.forEach((item) => {
    const row = document.createElement("div");
    row.className = `reminder-item${item.completed ? " completed" : ""}`;

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.className = "reminder-check";
    checkbox.checked = Boolean(item.completed);
    checkbox.setAttribute("aria-label", "Отметить выполненным");
    checkbox.addEventListener("change", async () => {
      try {
        await api(`/api/reminders/${item.id}`, {
          method: "PATCH", body: JSON.stringify({ completed: checkbox.checked })
        });
        loadReminders();
      } catch (error) { showToast(error.message); }
    });

    const content = document.createElement("div");
    content.className = "reminder-item-content";
    const title = document.createElement("span");
    title.className = "reminder-title";
    title.textContent = item.title;
    const due = document.createElement("span");
    due.className = "reminder-due";
    due.textContent = item.due_at ? `Уведомление: ${formatDate(item.due_at)}` : "Без запланированного уведомления";
    content.append(title, due);

    const status = document.createElement("span");
    status.className = "reminder-status";
    status.textContent = item.completed ? "Выполнено" : (item.sent ? "Уведомлено" : "В плане");

    const remove = document.createElement("button");
    remove.className = "icon-button";
    remove.type = "button";
    remove.title = "Удалить напоминание";
    remove.textContent = "×";
    remove.addEventListener("click", async () => {
      try {
        await api(`/api/reminders/${item.id}`, { method: "DELETE" });
        showToast("Напоминание удалено.");
        loadReminders();
        updateProfileStats();
      } catch (error) { showToast(error.message); }
    });

    row.append(checkbox, content, status, remove);
    list.appendChild(row);
  });
}

async function loadReminders() {
  try {
    const items = await api("/api/reminders");
    renderReminders(items);
  } catch (error) {
    const list = $("#reminder-list");
    list.innerHTML = "";
    list.appendChild(createEmptyState("!", "Не удалось загрузить напоминания", error.message));
  }
}

async function addReminder(event) {
  event.preventDefault();
  const title = $("#reminder-title").value.trim();
  const localDue = $("#reminder-due").value;
  if (!title) {
    showToast("Введите текст напоминания.");
    return;
  }

  let dueAt = null;
  if (localDue) {
    const date = new Date(localDue);
    if (Number.isNaN(date.getTime())) {
      showToast("Проверьте дату и время.");
      return;
    }
    dueAt = date.toISOString();
  }

  const button = $("#reminder-form button[type='submit']");
  button.disabled = true;
  try {
    await api("/api/reminders", {
      method: "POST", body: JSON.stringify({ title, due_at: dueAt })
    });
    $("#reminder-title").value = "";
    $("#reminder-due").value = "";
    showToast("Напоминание добавлено.");
    await loadReminders();
    updateProfileStats();
  } catch (error) {
    showToast(error.message);
  } finally {
    button.disabled = false;
  }
}

function updateProfile(userData) {
  const user = userData.user || {};
  const displayName = [user.first_name, user.last_name].filter(Boolean).join(" ") || "Пользователь";
  const initial = (user.first_name || "P").trim().charAt(0).toUpperCase() || "P";
  $("#header-name").textContent = displayName;
  $("#header-avatar").textContent = initial;
  $("#profile-avatar").textContent = initial;
  $("#profile-name").textContent = displayName;
  $("#profile-username").textContent = user.username ? `@${user.username}` : (userData.local_test_mode ? "Локальный режим разработки" : "Пользователь Telegram");
  $("#stat-language").textContent = user.language_code || "Не указан";
  $("#stat-translations").textContent = userData.translations_count ?? 0;
  $("#stat-reminders").textContent = userData.reminders_count ?? 0;
}

async function loadProfile() {
  try {
    const data = await api("/api/me");
    updateProfile(data);
    if (data.local_test_mode) {
      // Local preview is intentionally marked so it isn't confused with Telegram auth.
      $("#profile-username").textContent = "Локальный режим разработки";
    }
  } catch (error) {
    showToast(error.message);
  }
}

async function updateProfileStats() {
  try {
    const data = await api("/api/me");
    $("#stat-translations").textContent = data.translations_count ?? 0;
    $("#stat-reminders").textContent = data.reminders_count ?? 0;
  } catch (_error) { /* Ignore transient stat refresh failures. */ }
}

function setupTelegram() {
  if (!telegramApp) return;
  telegramApp.ready();
  telegramApp.expand();
  try {
    telegramApp.setHeaderColor("#f4f7fc");
    telegramApp.setBackgroundColor("#f4f7fc");
  } catch (_error) { /* Older Telegram clients may not support these methods. */ }
}

function setDateMinimum() {
  const input = $("#reminder-due");
  const now = new Date(Date.now() + 60_000);
  const local = new Date(now.getTime() - now.getTimezoneOffset() * 60_000)
    .toISOString().slice(0, 16);
  input.min = local;
}

async function init() {
  setupTelegram();

  $$('[data-tab]').forEach((button) => {
    button.addEventListener("click", () => setTab(button.dataset.tab));
  });
  $("#translate-button").addEventListener("click", translateCurrentText);
  $("#source-text").addEventListener("input", () => {
    $("#char-count").textContent = `${$("#source-text").value.length} / 5000`;
  });
  $("#clear-source").addEventListener("click", () => {
    $("#source-text").value = "";
    $("#char-count").textContent = "0 / 5000";
    $("#source-text").focus();
  });
  $("#copy-result").addEventListener("click", () => copyText(latestTranslation));
  $("#swap-languages").addEventListener("click", () => {
    const source = $("#source-lang");
    const target = $("#target-lang");
    const oldSource = source.value;
    source.value = target.value;
    target.value = oldSource;
    if (latestTranslation) {
      $("#source-text").value = latestTranslation;
      $("#char-count").textContent = `${latestTranslation.length} / 5000`;
      latestTranslation = "";
      $("#translation-result").classList.remove("has-result");
      $("#translation-result").textContent = "Здесь появится перевод";
      $("#copy-result").disabled = true;
    }
  });
  $("#reminder-form").addEventListener("submit", addReminder);

  try {
    await loadLanguages();
    await Promise.all([loadProfile(), loadHistory(), loadReminders()]);
    if (!initData) showToast("Локальный режим: данные тестового пользователя.");
  } catch (error) {
    showToast(error.message || "Не удалось подключиться к серверу.");
  }
  setDateMinimum();
}

document.addEventListener("DOMContentLoaded", init);
