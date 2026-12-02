(() => {
    "use strict";

    const $ = (selector) => document.querySelector(selector);

    const doorButtons = Array.from(
        document.querySelectorAll(".door-choice")
    );

    const languageSelect = $("#interface-language");

    if (doorButtons.length !== 3) {
        console.error("Door Game: необходимо ровно три двери.");
        return;
    }

    // ==============================
    // TRANSLATIONS
    // ==============================

    const gameTexts = {
        ru: {
            intro: "Выбери одну из трёх дверей и попробуй выжить.",
            wonMessage: "Ты выжил! Готов двигаться дальше?",
            lostMessage: "Путь закончился. Попробуй ещё раз!",

            safeTitle: "Ты выжил!",
            safeText: "За дверью оказался безопасный проход. Ты успешно прошёл этот уровень!",

            scenarios: [
                {
                    title: "Таинственный замок",
                    text: "Ты оказался в древнем замке. Позади захлопнулись огромные ворота. Перед тобой три совершенно одинаковые двери. Только одна ведёт дальше.",
                    icon: "🏰"
                },
                {
                    title: "Коридор шёпота",
                    text: "Факелы начинают гаснуть. Из стен доносится странный шёпот. Впереди три двери. Ошибка может стать последней.",
                    icon: "🕯️"
                },
                {
                    title: "Зал хранителя",
                    text: "Ты вошёл в зал древнего хранителя. Он приготовил последнее испытание перед выходом из замка.",
                    icon: "💀"
                }
            ],

            clues: {
                easy: [
                    "На стене высечено: «Спасение находится за первой дверью слева».",
                    "Надпись гласит: «Безопасный путь находится между двумя опасностями».",
                    "Голос шепчет: «Последняя дверь справа приведёт тебя к спасению»."
                ],

                medium: [
                    "Хранитель говорит: «У безопасной двери нет соседа слева».",
                    "У безопасной двери ровно два соседа: один слева и один справа.",
                    "Хранитель говорит: «У безопасной двери нет соседа справа»."
                ],

                hard: [
                    "Посчитай двери слева направо. Номер безопасной двери меньше двух.",
                    "Количество дверей слева от безопасной равно количеству дверей справа.",
                    "Номер безопасной двери при счёте слева направо больше двух."
                ]
            },

            dangers: {
                monster: {
                    icon: "👹",
                    title: "Монстр!",
                    text: "Дверь распахивается. Из темноты выпрыгивает огромное чудовище. Ты не успеваешь убежать. Путешествие окончено."
                },
                fire: {
                    icon: "🔥",
                    title: "Огненная ловушка!",
                    text: "За дверью скрывалась огненная ловушка. Вспыхивает пламя, перекрывая тебе путь к спасению."
                },
                poison: {
                    icon: "☠️",
                    title: "Ядовитый газ!",
                    text: "Из помещения вырывается густой ядовитый дым. Ты теряешь силы и падаешь на землю."
                },
                pit: {
                    icon: "🕳️",
                    title: "Смертельная ловушка!",
                    text: "Пол под ногами внезапно рушится. Ты падаешь в глубокую яму. Это конец."
                }
            }
        },

        en: {
            intro: "Choose one of the three doors and try to survive.",
            wonMessage: "You survived! Ready to move forward?",
            lostMessage: "Your journey has ended. Try again!",

            safeTitle: "You survived!",
            safeText: "You found a safe passage behind the door. You successfully completed this level!",

            scenarios: [
                {
                    title: "The Mysterious Castle",
                    text: "You are inside an ancient castle. The huge gates have closed behind you. Three identical doors stand before you. Only one leads onward.",
                    icon: "🏰"
                },
                {
                    title: "The Whispering Corridor",
                    text: "The torches begin to fade. Strange whispers come from the walls. Three doors stand ahead. One mistake could be your last.",
                    icon: "🕯️"
                },
                {
                    title: "The Guardian's Hall",
                    text: "You enter the hall of an ancient guardian. It has prepared one final challenge before you can leave the castle.",
                    icon: "💀"
                }
            ],

            clues: {
                easy: [
                    "An inscription reads: 'Your escape lies behind the first door on the left.'",
                    "The inscription says: 'The safe passage lies between two dangers.'",
                    "A voice whispers: 'The last door on the right will lead you to safety.'"
                ],

                medium: [
                    "The keeper says: 'The safe door has no neighbor on its left.'",
                    "The safe door has exactly two neighbors: one on the left and one on the right.",
                    "The keeper says: 'The safe door has no neighbor on its right.'"
                ],

                hard: [
                    "Count from left to right. The safe door's number is less than two.",
                    "The number of doors to the left of the safe door equals the number to its right.",
                    "Count from left to right. The safe door's number is greater than two."
                ]
            },

            dangers: {
                monster: {
                    icon: "👹",
                    title: "A Monster!",
                    text: "The door flies open. A huge creature jumps out of the darkness. You cannot escape. Your journey is over."
                },
                fire: {
                    icon: "🔥",
                    title: "Fire Trap!",
                    text: "A deadly fire trap was waiting behind the door. Flames block your escape."
                },
                poison: {
                    icon: "☠️",
                    title: "Poisonous Gas!",
                    text: "Thick poisonous smoke fills the room. You lose your strength and collapse."
                },
                pit: {
                    icon: "🕳️",
                    title: "Deadly Trap!",
                    text: "The floor suddenly collapses beneath you. You fall into a deep pit. It is over."
                }
            }
        },

        ky: {
            intro: "Үч эшиктин бирин тандап, аман калууга аракет кыл.",
            wonMessage: "Сен аман калдың! Кийинки деңгээлге даярсыңбы?",
            lostMessage: "Сенин жолуң бүттү. Кайра аракет кыл!",

            safeTitle: "Сен аман калдың!",
            safeText: "Эшиктин артынан коопсуз жол табылды. Бул деңгээлден ийгиликтүү өттүң!",

            scenarios: [
                {
                    title: "Табышмактуу сепил",
                    text: "Сен байыркы сепилге келип калдың. Артыңдагы чоң дарбаза жабылды. Алдыңда үч бирдей эшик турат. Алардын бири гана кийинки жолго алып барат.",
                    icon: "🏰"
                },
                {
                    title: "Шыбырдаган коридор",
                    text: "Факелдер өчө баштады. Дубалдардан кызыктай үндөр угулат. Алдыңда үч эшик турат. Бир жаңылыштык акыркысы болушу мүмкүн.",
                    icon: "🕯️"
                },
                {
                    title: "Күзөтчүнүн залы",
                    text: "Сен байыркы күзөтчүнүн залына кирдиң. Ал сепилден чыгуу үчүн акыркы сыноосун даярдаган.",
                    icon: "💀"
                }
            ],

            clues: {
                easy: [
                    "Дубалда: «Кутулуу жолу сол жактагы биринчи эшиктин артында» деп жазылган.",
                    "Жазууда: «Коопсуз жол эки коркунучтун ортосунда жайгашкан» деп айтылат.",
                    "Үн шыбырайт: «Оң жактагы акыркы эшик сени куткарат»."
                ],

                medium: [
                    "Күзөтчү мындай дейт: «Коопсуз эшиктин сол жагында кошунасы жок».",
                    "Коопсуз эшиктин эки кошунасы бар: бири сол жакта, бири оң жакта.",
                    "Күзөтчү мындай дейт: «Коопсуз эшиктин оң жагында кошунасы жок»."
                ],

                hard: [
                    "Солдон оңго карай сана. Коопсуз эшиктин номери экиден кичине.",
                    "Коопсуз эшиктин сол жагындагы эшиктердин саны оң жагындагы эшиктердин санына барабар.",
                    "Солдон оңго карай сана. Коопсуз эшиктин номери экиден чоң."
                ]
            },

            dangers: {
                monster: {
                    icon: "👹",
                    title: "Желмогуз!",
                    text: "Эшик ачылат. Караңгылыктан чоң желмогуз чыгып кол салат. Сен качып кутула албайсың. Оюн бүттү."
                },
                fire: {
                    icon: "🔥",
                    title: "Оттуу тузак!",
                    text: "Эшиктин артында оттуу тузак жашырылган. Жалын жолуңду тосуп калды."
                },
                poison: {
                    icon: "☠️",
                    title: "Уулуу газ!",
                    text: "Бөлмөгө коюу уулуу түтүн тарайт. Күчүң кетип, жерге кулайсың."
                },
                pit: {
                    icon: "🕳️",
                    title: "Өлүмгө алып келген тузак!",
                    text: "Бутуңдун астындагы пол күтүүсүздөн урайт. Сен терең чуңкурга кулайсың. Баары бүттү."
                }
            }
        }
    };

    // ==============================
    // GAME STATE
    // ==============================

    let currentLevel = 1;
    let survived = 0;
    let record = 0;

    let currentRound = null;
    let selectedDoor = null;
    let gameState = "playing";
    let lastResult = null;

    const dangerTypes = ["monster", "fire", "poison", "pit"];

    const telegramUserId =
        window.Telegram?.WebApp?.initDataUnsafe?.user?.id;

    const recordKey = `polyglot-door-record-${telegramUserId || "local"}`;
    const progressKey = `polyglot-door-progress-${telegramUserId || "local"}`;

    try {
        record = Number(localStorage.getItem(recordKey)) || 0;
    } catch (error) {
        console.warn("Не удалось прочитать рекорд:", error);
    }

    function getLanguage() {
        const selected = languageSelect?.value || "ru";
        return gameTexts[selected] ? selected : "ru";
    }

    function getText() {
        return gameTexts[getLanguage()];
    }

    function randomNumber(max) {
        return Math.floor(Math.random() * max);
    }

    function shuffle(array) {
        const result = [...array];

        for (let i = result.length - 1; i > 0; i--) {
            const j = randomNumber(i + 1);
            [result[i], result[j]] = [result[j], result[i]];
        }

        return result;
    }

    // ==============================
    // CREATE A NEW ROUND
    // ==============================

    function createRound() {
        const safeDoor = randomNumber(3);
        const shuffledDangers = shuffle(dangerTypes);

        const dangers = {};
        let dangerIndex = 0;

        for (let door = 0; door < 3; door++) {
            if (door !== safeDoor) {
                dangers[door] = shuffledDangers[dangerIndex];
                dangerIndex++;
            }
        }

        let difficulty = "easy";

        if (currentLevel > 5) {
            difficulty = "hard";
        } else if (currentLevel > 2) {
            difficulty = "medium";
        }

        return {
            safeDoor,
            dangers,
            difficulty,
            scenarioIndex: randomNumber(3)
        };
    }

    // ==============================
    // SAVE RECORD
    // ==============================

    function saveGameProgress() {
        const progress = {
            version: 1,
            currentLevel,
            survived,
            currentRound,
            selectedDoor,
            gameState,
            lastResult
        };

        try {
            localStorage.setItem(
                progressKey,
                JSON.stringify(progress)
            );
        } catch (error) {
            console.warn("Не удалось сохранить прогресс:", error);
        }
    }


    function loadGameProgress() {
        try {
            const saved = localStorage.getItem(progressKey);

            if (!saved) return false;

            const data = JSON.parse(saved);
            const round = data.currentRound;

            const validRound =
                round &&
                Number.isInteger(round.safeDoor) &&
                round.safeDoor >= 0 &&
                round.safeDoor <= 2 &&
                ["easy", "medium", "hard"].includes(round.difficulty) &&
                Number.isInteger(round.scenarioIndex) &&
                round.scenarioIndex >= 0 &&
                round.scenarioIndex <= 2 &&
                round.dangers &&
                [0, 1, 2]
                    .filter(index => index !== round.safeDoor)
                    .every(index =>
                        dangerTypes.includes(round.dangers[index])
                    );

            const validState =
                data.version === 1 &&
                Number.isInteger(data.currentLevel) &&
                data.currentLevel >= 1 &&
                Number.isInteger(data.survived) &&
                data.survived >= 0 &&
                ["playing", "won", "lost"].includes(data.gameState) &&
                (data.selectedDoor === null ||
                    (Number.isInteger(data.selectedDoor) &&
                        data.selectedDoor >= 0 &&
                        data.selectedDoor <= 2)) &&
                validRound;

            if (!validState) {
                localStorage.removeItem(progressKey);
                return false;
            }

            currentLevel = data.currentLevel;
            survived = data.survived;
            currentRound = data.currentRound;
            selectedDoor = data.selectedDoor;
            gameState = data.gameState;
            lastResult = data.lastResult;

            return true;

        } catch (error) {
            console.warn("Не удалось восстановить прогресс:", error);
            return false;
        }
    }

    function updateRecord() {
        if (survived > record) {
            record = survived;

            try {
                localStorage.setItem(recordKey, String(record));
            } catch (error) {
                console.warn("Не удалось сохранить рекорд:", error);
            }
        }
    }

    // ==============================
    // RENDER GAME
    // ==============================

    function renderStats() {
        $("#door-level").textContent = currentLevel;
        $("#door-survived").textContent = survived;
        $("#door-record").textContent = record;
    }

    function renderGame() {
        const text = getText();
        const scenario = text.scenarios[currentRound.scenarioIndex];

        $("#door-story-title").textContent = scenario.title;
        $("#door-story-text").textContent = scenario.text;

        $("#door-clue-text").textContent =
            text.clues[currentRound.difficulty][currentRound.safeDoor];

        $("#door-story-icon").textContent = scenario.icon;

        const feedback = $("#door-feedback");

        feedback.hidden = gameState === "playing";
        feedback.classList.toggle("game-over", gameState === "lost");

        if (gameState === "won") {
            $("#door-story-icon").textContent = "🗝️";
            $("#door-feedback-title").textContent = text.safeTitle;
            $("#door-feedback-text").textContent = text.safeText;
            $("#door-game-message").textContent = text.wonMessage;
        }

        if (gameState === "lost") {
            const danger = text.dangers[lastResult.dangerType];

            $("#door-story-icon").textContent = danger.icon;
            $("#door-feedback-title").textContent = danger.title;
            $("#door-feedback-text").textContent = danger.text;
            $("#door-game-message").textContent = text.lostMessage;
        }

        if (gameState === "playing") {
            $("#door-game-message").textContent = text.intro;
        }

        $("#door-next-button").hidden = gameState !== "won";
        $("#door-restart-button").hidden = gameState !== "lost";

        renderStats();
        renderDoors();
    }

    function renderDoors() {
        doorButtons.forEach((button, index) => {
            button.disabled = gameState !== "playing";

            button.classList.remove(
                "selected",
                "revealed-safe",
                "revealed-danger"
            );

            if (gameState === "won" && index === selectedDoor) {
                button.classList.add("selected", "revealed-safe");
            }

            if (gameState === "lost") {
                if (index === currentRound.safeDoor) {
                    button.classList.add("revealed-safe");
                }

                if (index === selectedDoor) {
                    button.classList.add("selected", "revealed-danger");
                }
            }
        });
    }

    // ==============================
    // DOOR SELECTION
    // ==============================

    function chooseDoor(index) {
        if (gameState !== "playing") return;
        if (!currentRound) return;

        selectedDoor = index;

        if (index === currentRound.safeDoor) {
            gameState = "won";
            survived = currentLevel;
            lastResult = {type: "safe"};

            updateRecord();

            try {
                window.Telegram?.WebApp?.HapticFeedback
                    ?.notificationOccurred("success");
            } catch (error) {
                console.warn("Haptic feedback unavailable:", error);
            }
        } else {
            gameState = "lost";

            lastResult = {
                type: "danger",
                dangerType: currentRound.dangers[index]
            };

            try {
                window.Telegram?.WebApp?.HapticFeedback
                    ?.notificationOccurred("error");
            } catch (error) {
                console.warn("Haptic feedback unavailable:", error);
            }
        }

        saveGameProgress();
        renderGame();
    }

    // ==============================
    // START / RESTART / NEXT LEVEL
    // ==============================

    function startRound() {
        currentRound = createRound();
        selectedDoor = null;
        gameState = "playing";
        lastResult = null;

        saveGameProgress();
        renderGame();
    }

    function nextLevel() {
        if (gameState !== "won") return;

        currentLevel = survived + 1;
        startRound();
    }

    function restartGame() {
        currentLevel = 1;
        survived = 0;
        startRound();
    }

    // ==============================
    // INITIALIZATION
    // ==============================

    function initDoorGame() {
        doorButtons.forEach((button) => {
            button.addEventListener("click", () => {
                chooseDoor(Number(button.dataset.door));
            });
        });

        $("#door-next-button").addEventListener("click", nextLevel);
        $("#door-restart-button").addEventListener("click", restartGame);

        languageSelect?.addEventListener("change", renderGame);

        if (loadGameProgress()) {
            console.log("Игровой прогресс восстановлен!");
            renderGame();
        } else {
            startRound();
        }
    }

    document.addEventListener("DOMContentLoaded", initDoorGame);
})();
