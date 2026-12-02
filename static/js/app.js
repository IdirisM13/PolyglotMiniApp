const telegramApp = window.Telegram?.WebApp || null;
const initData = telegramApp?.initData || "";

const languageFlags = {
    ru: "🇷🇺", en: "🇬🇧", ky: "🇰🇬", tr: "🇹🇷", de: "🇩🇪",
    fr: "🇫🇷", es: "🇪🇸", "zh-CN": "🇨🇳", ja: "🇯🇵", ko: "🇰🇷"
};

let languages = [];
let latestTranslation = "";
let toastTimer = null;


const translations = {
    ru: {
        translator: "Переводчик",
        history: "История",
        reminders: "Напоминания",
        profile: "Профиль",
        translator_title: "Переводчик",
        translator_description: "Переводите тексты между языками за несколько секунд.",
        source_language: "С какого языка",
        target_language: "На какой язык",
        source_text: "Исходный текст",
        clear: "Очистить",
        enter_text: "Введите текст, который хотите перевести...",
        translation: "Перевод",
        translate: "Перевести",
        copy: "Копировать",
        history_title: "История переводов",
        reminders_title: "Напоминания",
        profile_title: "Профиль",
        interface_language: "Язык интерфейса",

        workspace: "РАБОЧЕЕ ПРОСТРАНСТВО",
        daily_learning: "Изучай языки каждый день",
        save_translations: "Сохраняй полезные переводы и возвращайся к ним в любое время.",
        workspace_context: "Ваше языковое пространство",
        personal_helper: "ВАШ ЛИЧНЫЙ ПОМОЩНИК",
        quick_translation: "Быстрый перевод",
        enter_or_paste: "Введите или вставьте текст",
        result_placeholder: "Здесь появится перевод",
        result_hint: "Выберите языки и введите текст слева",
        waiting_text: "Ожидает текст",
        ready: "● Готов к работе",
        provider_note: "Перевод на базе MyMemory",
        translation_limit: "MyMemory ограничивает бесплатный анонимный перевод до 5 000 символов в день. Доступность качества зависит от выбранной языковой пары.",

        saved_work: "ВАШИ СОХРАНЁННЫЕ РАБОТЫ",
        history_description: "Все ваши переводы собраны в одном месте.",
        last_100: "Последние 100",
        recent_translations: "Недавние переводы",
        history_hint: "Нажмите на перевод, чтобы скопировать результат.",
        history_empty: "История пока пуста",
        history_empty_hint: "Ваши переводы появятся здесь автоматически.",

        remember_important: "НЕ ЗАБУДЬ ВАЖНОЕ",
        reminders_description: "Планируйте занятия и важные языковые задачи.",
        your_plan: "Ваш план",
        new_reminder: "Новое напоминание",
        reminder_create_hint: "Добавьте задачу и, при необходимости, время уведомления.",
        what_to_do: "Что нужно сделать?",
        reminder_example: "Например: повторить 10 новых слов",
        notification_date: "Дата и время уведомления",
        optional: "(необязательно)",
        add_reminder: "Добавить напоминание",
        reminder_note: "Уведомление в Telegram отправляется, когда бот запущен, приложение размещено в интернете, а пользователь уже нажал /start у бота.",
        my_tasks: "Мои задачи",
        tasks_hint: "Отмечайте выполненные задачи или удаляйте ненужные.",
        reminders_empty: "Пока нет напоминаний",
        reminders_empty_hint: "Добавьте первую задачу выше.",

        your_account: "ВАШ АККАУНТ",
        profile_description: "Информация и статистика вашего Polyglot.",
        account_active: "Аккаунт активен",
        total_translations: "Всего переводов",
        profile_info: "Данные профиля поступают из Telegram при открытии Mini App. История и напоминания хранятся в базе данных проекта.",

        translate_short: "Перевод",
        tasks_short: "Задачи",
        games: "Игры",
        entertainment: "ОТДЫХ И РАЗВЛЕЧЕНИЯ",
        games_title: "Игры",
        games_description: "Отдыхай, играй и проверяй свою удачу.",
        game_collection: "Коллекция игр",
        door_game_title: "Угадай дверь",
        door_game_description: "Выбери правильную дверь, избегай ловушек и постарайся выжить как можно дольше.",
        coming_soon: "Скоро",
        coming_soon: "Скоро",

        game_level: "Уровень",
        game_survived: "Пройдено",
        game_record: "Рекорд",
        door_story_label: "ТВОЯ ИСТОРИЯ",
        door_clue_label: "Подсказка",
        choose_door: "Выбери дверь",
        door_select_hint: "Все двери одинаковы. Решение за тобой.",
        door_one: "Дверь 1",
        door_two: "Дверь 2",
        door_three: "Дверь 3",
        game_intro: "Выбери одну из трёх дверей и попробуй выжить.",
        door_next: "Следующий уровень",
        door_restart: "Начать заново"
    },

    en: {
        translator: "Translator",
        history: "History",
        reminders: "Reminders",
        profile: "Profile",
        translator_title: "Translator",
        translator_description: "Translate texts between languages in seconds.",
        source_language: "From language",
        target_language: "To language",
        source_text: "Original text",
        clear: "Clear",
        enter_text: "Enter the text you want to translate...",
        translation: "Translation",
        translate: "Translate",
        copy: "Copy",
        history_title: "Translation history",
        reminders_title: "Reminders",
        profile_title: "Profile",
        interface_language: "Interface language",

        workspace: "WORKSPACE",
        daily_learning: "Learn languages every day",
        save_translations: "Save useful translations and come back to them anytime.",
        workspace_context: "Your language workspace",
        personal_helper: "YOUR PERSONAL ASSISTANT",
        quick_translation: "Quick translation",
        enter_or_paste: "Type or paste your text",
        result_placeholder: "Your translation will appear here",
        result_hint: "Select languages and enter text on the left",
        waiting_text: "Waiting for text",
        ready: "● Ready to work",
        provider_note: "Powered by MyMemory",
        translation_limit: "MyMemory limits free anonymous translation to 5,000 characters per day. Translation quality depends on the selected language pair.",

        saved_work: "YOUR SAVED WORK",
        history_description: "All your translations are collected in one place.",
        last_100: "Last 100",
        recent_translations: "Recent translations",
        history_hint: "Click a translation to copy the result.",
        history_empty: "Your history is empty",
        history_empty_hint: "Your translations will appear here automatically.",

        remember_important: "DON'T FORGET WHAT MATTERS",
        reminders_description: "Plan your lessons and important language tasks.",
        your_plan: "Your plan",
        new_reminder: "New reminder",
        reminder_create_hint: "Add a task and, optionally, a notification time.",
        what_to_do: "What needs to be done?",
        reminder_example: "For example: review 10 new words",
        notification_date: "Notification date and time",
        optional: "(optional)",
        add_reminder: "Add reminder",
        reminder_note: "Telegram notifications are sent when the bot is running, the app is hosted online, and the user has already pressed /start in the bot.",
        my_tasks: "My tasks",
        tasks_hint: "Mark completed tasks or delete the ones you no longer need.",
        reminders_empty: "No reminders yet",
        reminders_empty_hint: "Add your first task above.",

        your_account: "YOUR ACCOUNT",
        profile_description: "Your Polyglot information and statistics.",
        account_active: "Account active",
        total_translations: "Total translations",
        profile_info: "Profile data comes from Telegram when you open the Mini App. History and reminders are stored in the project database.",

        translate_short: "Translate",
        tasks_short: "Tasks",
        games: "Games",
        entertainment: "ENTERTAINMENT",
        games_title: "Games",
        games_description: "Relax, play and test your luck.",
        game_collection: "Game collection",
        door_game_title: "Guess the Door",
        door_game_description: "Choose the right door, avoid traps and try to survive as long as possible.",
        coming_soon: "Coming soon",

        game_level: "Level",
        game_survived: "Survived",
        game_record: "Record",
        door_story_label: "YOUR STORY",
        door_clue_label: "Clue",
        choose_door: "Choose a door",
        door_select_hint: "All doors look identical. The choice is yours.",
        door_one: "Door 1",
        door_two: "Door 2",
        door_three: "Door 3",
        game_intro: "Choose one of the three doors and try to survive.",
        door_next: "Next level",
        door_restart: "Play again"
    },

    ky: {
        translator: "Котормочу",
        history: "Тарых",
        reminders: "Эскертмелер",
        profile: "Профиль",
        translator_title: "Котормочу",
        translator_description: "Тексттерди тилдер арасында бир нече секундда которуңуз.",
        source_language: "Кайсы тилден",
        target_language: "Кайсы тилге",
        source_text: "Баштапкы текст",
        clear: "Тазалоо",
        enter_text: "Которгуңуз келген текстти киргизиңиз...",
        translation: "Котормо",
        translate: "Которуу",
        copy: "Көчүрүү",
        history_title: "Котормолор тарыхы",
        reminders_title: "Эскертмелер",
        profile_title: "Профиль",
        interface_language: "Интерфейс тили",

        workspace: "ЖУМУШ АЙМАГЫ",
        daily_learning: "Күн сайын тил үйрөнүңүз",
        save_translations: "Пайдалуу котормолорду сактап, аларга каалаган убакта кайтыңыз.",
        workspace_context: "Сиздин тил мейкиндигиңиз",
        personal_helper: "СИЗДИН ЖЕКЕ ЖАРДАМЧЫҢЫЗ",
        quick_translation: "Тез которуу",
        enter_or_paste: "Текстти киргизиңиз же чаптаңыз",
        result_placeholder: "Котормо бул жерде пайда болот",
        result_hint: "Тилдерди тандап, сол жакка текст киргизиңиз",
        waiting_text: "Текст күтүлүүдө",
        ready: "● Иштөөгө даяр",
        provider_note: "MyMemory аркылуу которуу",
        translation_limit: "MyMemory акысыз анонимдүү которууну күнүнө 5 000 белги менен чектейт. Котормонун сапаты тандалган тилдерге жараша болот.",

        saved_work: "САКТАЛГАН ИШТЕРИҢИЗ",
        history_description: "Бардык котормолоруңуз бир жерде чогултулган.",
        last_100: "Акыркы 100",
        recent_translations: "Акыркы котормолор",
        history_hint: "Которулган текстти көчүрүү үчүн аны басыңыз.",
        history_empty: "Котормолор тарыхы азырынча бош",
        history_empty_hint: "Котормолоруңуз бул жерде автоматтык түрдө пайда болот.",

        remember_important: "МААНИЛҮҮ НЕРСЕЛЕРДИ УНУТПАҢЫЗ",
        reminders_description: "Сабактарыңызды жана тил үйрөнүү тапшырмаларын пландаңыз.",
        your_plan: "Сиздин планыңыз",
        new_reminder: "Жаңы эскертме",
        reminder_create_hint: "Тапшырма кошуп, кааласаңыз эскертме убактысын белгилеңиз.",
        what_to_do: "Эмне кылуу керек?",
        reminder_example: "Мисалы: 10 жаңы сөздү кайталоо",
        notification_date: "Эскертме күнү жана убактысы",
        optional: "(милдеттүү эмес)",
        add_reminder: "Эскертме кошуу",
        reminder_note: "Telegram эскертмеси бот иштеп турганда, тиркеме интернетке жайгаштырылганда жана колдонуучу ботто /start баскандан кийин жөнөтүлөт.",
        my_tasks: "Менин тапшырмаларым",
        tasks_hint: "Аткарылган тапшырмаларды белгилеңиз же керексиздерин өчүрүңүз.",
        reminders_empty: "Азырынча эскертмелер жок",
        reminders_empty_hint: "Жогорудан биринчи тапшырмаңызды кошуңуз.",

        your_account: "СИЗДИН АККАУНТУҢУЗ",
        profile_description: "Polyglot профилиңиздин маалыматы жана статистикасы.",
        account_active: "Аккаунт активдүү",
        total_translations: "Жалпы котормолор",
        profile_info: "Профиль маалыматы Mini App ачылганда Telegramдан алынат. Котормолордун тарыхы жана эскертмелер долбоордун маалымат базасында сакталат.",

        translate_short: "Которуу",
        tasks_short: "Тапшырмалар",
        games: "Оюндар",
        entertainment: "ЭС АЛУУ ЖАНА КӨҢҮЛ АЧУУ",
        games_title: "Оюндар",
        games_description: "Эс алыңыз, ойноңуз жана ийгилигиңизди сынап көрүңүз.",
        game_collection: "Оюндар жыйнагы",
        door_game_title: "Эшикти тап",
        door_game_description: "Туура эшикти тандап, тузактардан качып, мүмкүн болушунча узак жашап калууга аракет кылыңыз.",
        coming_soon: "Жакында",

        game_level: "Деңгээл",
        game_survived: "Өтүлдү",
        game_record: "Рекорд",
        door_story_label: "СЕНИН ОКУЯҢ",
        door_clue_label: "Ишара",
        choose_door: "Эшикти танда",
        door_select_hint: "Бардык эшиктер бирдей. Тандоо өзүңдө.",
        door_one: "1-эшик",
        door_two: "2-эшик",
        door_three: "3-эшик",
        game_intro: "Үч эшиктин бирин тандап, аман калууга аракет кыл.",
        door_next: "Кийинки деңгээл",
        door_restart: "Кайра баштоо"
    }
};


let currentLanguage = "ru";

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
    const headers = {...(options.headers || {})};
    if (initData) headers["X-Telegram-Init-Data"] = initData;
    if (options.body && !headers["Content-Type"]) headers["Content-Type"] = "application/json";

    const response = await fetch(path, {...options, headers});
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
            body: JSON.stringify({text, source_lang: sourceLang, target_lang: targetLang})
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
                    await api(`/api/history/${item.id}`, {method: "DELETE"});
                    showToast("Запись удалена.");
                    loadHistory();
                    updateProfileStats();
                } catch (error) {
                    showToast(error.message);
                }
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
    } catch (_error) { /* The current page already shows request errors. */
    }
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
                    method: "PATCH", body: JSON.stringify({completed: checkbox.checked})
                });
                loadReminders();
            } catch (error) {
                showToast(error.message);
            }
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
                await api(`/api/reminders/${item.id}`, {method: "DELETE"});
                showToast("Напоминание удалено.");
                loadReminders();
                updateProfileStats();
            } catch (error) {
                showToast(error.message);
            }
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
            method: "POST", body: JSON.stringify({title, due_at: dueAt})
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
    } catch (_error) { /* Ignore transient stat refresh failures. */
    }
}

function applyLanguage(lang) {
    if (!translations[lang]) return;

    currentLanguage = lang;

    document.documentElement.lang = lang;

    document.querySelectorAll("[data-i18n]").forEach((element) => {
        const key = element.dataset.i18n;

        if (translations[lang][key]) {
            element.textContent = translations[lang][key];
        }
    });

    document.querySelectorAll("[data-i18n-placeholder]").forEach((element) => {
        const key = element.dataset.i18nPlaceholder;

        if (translations[lang][key]) {
            element.placeholder = translations[lang][key];
        }
    });

    const languageSelect = $("#interface-language");

    if (languageSelect) {
        languageSelect.value = lang;
    }

    localStorage.setItem("interface-language", lang);
}

function setupLanguage() {
    const savedLanguage = localStorage.getItem("interface-language");

    const telegramLanguage = telegramApp?.initDataUnsafe?.user?.language_code;

    const initialLanguage = translations[savedLanguage]
        ? savedLanguage
        : (translations[telegramLanguage] ? telegramLanguage : "ru");

    applyLanguage(initialLanguage);

    const languageSelect = $("#interface-language");

    if (languageSelect) {
        languageSelect.addEventListener("change", () => {
            applyLanguage(languageSelect.value);
        });
    }
}

function applyTheme(isDark) {
    document.body.classList.toggle("dark-theme", isDark);

    const themeButton = document.getElementById("theme-toggle");

    if (themeButton) {
        themeButton.textContent = isDark
            ? "☀️ Светлая тема"
            : "🌙 Тёмная тема";
    }

    const background = isDark ? "#101a2b" : "#f4f7fc";

    try {
        telegramApp?.setHeaderColor(background);
        telegramApp?.setBackgroundColor(background);
    } catch (error) {
        console.warn("Ошибка смены темы:", error);
    }
}

function applyTelegramTheme() {
    const savedTheme = localStorage.getItem("app-theme");

    const isDark = savedTheme !== null
        ? savedTheme === "dark"
        : telegramApp?.colorScheme === "dark";

    applyTheme(isDark);
}

function setupTelegram() {
    if (!telegramApp) return;

    telegramApp.ready();
    telegramApp.expand();

    applyTelegramTheme();

    telegramApp.onEvent("themeChanged", applyTelegramTheme);
}


function setDateMinimum() {
    const input = $("#reminder-due");
    const now = new Date(Date.now() + 60_000);
    const local = new Date(now.getTime() - now.getTimezoneOffset() * 60_000)
        .toISOString().slice(0, 16);
    input.min = local;
}

function setupThemeToggle() {
    const themeButton = document.getElementById("theme-toggle");

    applyTelegramTheme();

    if (!themeButton) return;

    themeButton.addEventListener("click", () => {
        const isDark = !document.body.classList.contains("dark-theme");

        localStorage.setItem(
            "app-theme",
            isDark ? "dark" : "light"
        );

        applyTheme(isDark);
    });
}

async function init() {
    setupTelegram();
    setupThemeToggle();
    setupLanguage();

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
