const ru = {
    common: {
        save: "Сохранить",
        cancel: "Отмена",
        close: "Закрыть",
        loading: "Загрузка...",
        signOut: "Выйти",
        back: "Назад",
        soon: "Скоро",
        active: "Активен",
        inactive: "Неактивен",
        cancelled: "Отменён",
        upgrade: "Улучшить",
        delete: "Удалить",
        edit: "Изменить",
        confirm: "Подтвердить",
        noExpiry: "Бессрочно",
        started: "Начат",
        expires: "Истекает",
        noPlan: "Нет плана",
        backToGroups: "Назад к группам",
        backToBots: "Назад к ботам",
        members: "участник",
        members_plural: "участников",
        recheck: "Перепроверить",
        change: "Изменить",
        add: "Добавить",
        deactivate: "Деактивировать",
        activate: "Активировать",
        saveChanges: "Сохранить изменения",
        addItem: "Добавить элемент",
        notFound: "Не найдено",
    },

    nav: {
        dashboard: "Главная",
        groups: "Группы",
        bots: "Боты",
        profile: "Профиль",
        profileLabel: "Профиль",
        users: "Пользователи",
        media: "Медиа",
        platform: "Платформа",
    },

    dashboard: {
        greeting_morning: "Доброе утро",
        greeting_afternoon: "Добрый день",
        greeting_evening: "Добрый вечер",
        subtitle: "Вот что происходит сегодня",
        tabs: {
            insights: "Аналитика",
            messages: "Сообщения",
            platform: "Платформа",
        },
        botPerformance: "Эффективность бота",
        customerMood: "Настроение клиентов",
        moodSubtitle: "Тренд за 30 дней",
        noData: "Нет данных",
        insights: {
            totalChats: "Всего чатов",
            notAnswered: "Без ответа",
            needsPerson: "Нужен человек",
            happyCustomers: "Довольные клиенты",
        },
        platform: {
            totalGroups: "Всего групп",
            activeGroups: "Активные группы",
            totalMembers: "Всего участников",
            activeDirectives: "Активные директивы",
            registeredBots: "Зарег. боты",
            assignedBots: "Назначенные боты",
            groupLimitReached: "Лимит групп достигнут",
            botLimitReached: "Лимит ботов достигнут",
            responseCapNote: "Бот отвечает на {{cap}}% сообщений по вашему плану",
        },
        messages: {
            title: "Сообщения",
            needsPerson: "Нужен человек",
            notAnswered: "Без ответа",
            topQuestions: "Топ вопросов",
            mostAsked: "Частые вопросы",
            allAnswered: "Все отвечены",
            noEscalations: "Эскалаций нет",
        },
        sentiment: {
            positive: "Позитив",
            neutral: "Нейтрально",
            negative: "Негатив",
            frustrated: "Раздражение",
        },
        noBots: "Нет ботов",
        noBotsDesc: "Добавьте бота в Telegram-группу для просмотра аналитики",
        registerBot: "Добавить бота",
        showDataFrom: "Показать данные за",
        days: "{{n}} дн.",
    },

    groups: {
        title: "Группы",
        description_plural: "Всего {{count}} групп",
        description_single: "Всего 1 группа",
        description_empty: "Управление Telegram-группами",
        empty: {
            title: "Групп пока нет",
            desc: "Группы появятся автоматически, как только @shantajorbot будет добавлен в вашу Telegram-группу в качестве администратора.",
            howItWorks: "Как это работает",
            step1: "Добавьте @shantajorbot в Telegram-группу",
            step2: "Предоставьте права администратора",
            step3: "Группа появится в течение нескольких секунд",
        },
        detail: {
            notFound: "Группа не найдена",
            notFoundDesc: "Эта группа не существует или у вас нет доступа",
            activate: "Активировать",
            deactivate: "Деактивировать",
            active: "Активна",
            inactive: "Неактивна",
            tabs: {
                config: "Настройки",
                directives: "Директивы",
                members: "Участники",
                health: "Состояние",
            },
            health: {
                title: "Состояние бота",
                recheck: "Перепроверить",
                lastChecked: "Последняя проверка",
                howToFix: "Как исправить",
                addBotNote: "Добавьте бота в Telegram-группу, затем вернитесь для проверки состояния.",
                allGood: "Всё в порядке",
                status: {
                    healthy: "Работает",
                    warning: "Требует внимания",
                    blocked: "Не работает",
                    pending: "Ещё не проверено",
                },
                notes: {
                    warning: "Бот находится в группе, но без прав администратора. Он может пропускать некоторые сообщения.",
                    blocked: "Бот не находится в этой группе или был удалён. Добавьте его обратно для восстановления работы.",
                },
                toastHealthy: "Бот в норме и активен в группе",
                toastWarning: "Обнаружены проблемы — смотрите шаги ниже",
            },
            config: {
                botMood: "Настроение бота",
                noMoodData: "Нет данных о настроении",
                updated: "Обновлено",
            },
            cannotActivate: "Невозможно активировать",
            healthWarningTitle: "Бот может не получать сообщения",
            healthWarningDesc: "Перейдите на вкладку Состояние для диагностики",
            view: "Посмотреть",
        },
    },

    bots: {
        title: "Боты",
        description_plural: "{{count}} ботов зарегистрировано",
        description_single: "1 бот зарегистрирован",
        description_empty: "Управление white-label ботами",
        registerBot: "Добавить бота",
        deactivated: "Деактивированные",
        empty: {
            title: "Ботов пока нет",
            desc: "Зарегистрируйте первого white-label бота через BotFather.",
            step1: "Создайте бота через @BotFather",
            step2: "Вставьте токен сюда",
            step3: "Назначьте группе — готово",
        },
        planGate: {
            title: "White-label Боты",
            desc: "Зарегистрируйте собственного Telegram-бота и запустите его в ваших группах — полностью под вашим брендом.",
            availableFrom: "Доступно с плана Pro",
            feature1: "Зарегистрируйте своего @BotFather бота",
            feature2: "Назначайте нескольким группам",
            feature3: "Полная аналитика для каждого бота",
            viewPlans: "Смотреть планы",
        },
        deleteConfirm: {
            title: "Деактивировать бота",
            desc: "Вы уверены, что хотите деактивировать @{{username}}? Бот перестанет обрабатывать сообщения в назначенной группе.",
            deleteBtn: "Деактивировать",
            cancel: "Отмена",
        },
        detail: {
            notFound: "Бот не найден",
            notFoundDesc: "Этот бот не существует или у вас нет доступа",
            backToBots: "Назад к ботам",
            botActive: "Бот активен",
            botInactive: "Бот неактивен",
            groupNeedsAttention: "Группа требует внимания",
            groupNeedsAttentionDesc: "Перейдите на вкладку Группа для диагностики и исправления",
            registered: "Зарегистрирован",
            groupLabel: "Группа",
            tabs: {
                persona: "Персонаж",
                config: "Настройки",
                knowledge: "База знаний",
                group: "Группа",
            },
            persona: {
                title: "Персонаж",
                choosePersona: "Выбрать персонажа",
                change: "Изменить",
                cancel: "Отмена",
                save: "Сохранить",
                commStyle: "Стиль общения",
            },
            config: {
                businessDetails: "Данные о бизнесе",
                businessName: "Название бизнеса",
                businessNamePlaceholder: "напр. Alomir Cafe",
                description: "Описание",
                descriptionPlaceholder: "Кофейня в Ташкенте, Чиланзарский район",
                escalationContact: "Контакт для эскалации",
                escalationPlaceholder: "@manager_username",
                escalationHint: "Кого отметить, когда бот не справляется",
                customInstructions: "Дополнительные инструкции",
                customInstructionsNote: "Необязательные инструкции, добавляемые к системному промпту",
                customInstructionsPlaceholder: "Всегда упоминайте нашу программу лояльности при случае...",
                saveChanges: "Сохранить изменения",
            },
            knowledge: {
                title: "База знаний",
                loading: "Загрузка...",
                totalItems: "{{count}} элементов",
                addItem: "Добавить элемент",
                noItems: "Нет элементов {{category}}",
                addFirst: "Добавить первый элемент",
                ofTotal: "{{shown}} из {{total}}",
                category: "Категория",
                key: "Ключ",
                keyPlaceholder: "Эспрессо",
                value: "Значение",
                valuePlaceholder: "12 000 UZS — двойной шот, горячий или со льдом",
                editItem: "Редактировать элемент",
                addKnowledge: "Добавить элемент знаний",
                saveChanges: "Сохранить изменения",
                categories: {
                    PRODUCT: "Продукт",
                    FAQ: "FAQ",
                    POLICY: "Политика",
                    HOURS: "Часы работы",
                    CONTACT: "Контакт",
                },
            },
            group: {
                noGroup: "Группа не назначена",
                noGroupDesc: "Добавьте бота в Telegram-группу для начала работы",
                addToGroup: "Добавить в группу",
            },
            actions: {
                title: "Действия",
                recheckHealth: "Перепроверить состояние группы",
                manageKnowledge: "Управлять базой знаний",
                deactivateBot: "Деактивировать бота",
            },
            currentPersona: "Текущий персонаж",
        },
    },

    profile: {
        superAdmin: "Супер Администратор",
        owner: "Владелец бизнеса",
        appearance: "Внешний вид",
        language: "Язык",
        subscription: "Подписка",
        billing: "Оплата",
        account: "Аккаунт",
        signOut: "Выйти",
        signOutConfirm: "Вы уверены, что хотите выйти?",
        theme: {
            light: "Светлая",
            lightDesc: "Тёплые кремовые поверхности",
            dark: "Тёмная",
            darkDesc: "Серые поверхности, чёткий контраст",
            system: "Системная",
            systemDesc: "Следует настройке устройства",
        },
        currentPlan: "Текущий план",
        viewPlans: "Смотреть планы",
        billingHistory: "Оплата и история",
        planHistoryDesc: "История, лимиты использования",
        active: "Активен",
        planSuffix: "План",
        version: "Shantajor v1.0",
    },

    plans: {
        title: "Планы",
        subtitle: "Выберите подходящий план",
        currentPlan: "Текущий план",
        popular: "Популярный",
        forever: "навсегда",
        perMonth: "в месяц",
        upgradeBtn: "Перейти на {{name}}",
        comingSoon: "Скоро",
        downgrade: "Понизить",
        contactNote: "Оплата и переход на тарифы скоро. Для ручного обновления обратитесь в поддержку.",
        limits: {
            groups: "{{n}} группы",
            bots: "Без ботов",
            bots_n: "{{n}} бота",
            rateCap: "{{n}}% ответов",
            rateNone: "Без ограничений",
        },
        features: {
            free: ["1 Telegram-группа", "ИИ-персонаж Shantajor", "Базовое управление настроением", "Лимит 30% ответов"],
            pro: ["3 Telegram-группы", "Директивы владельца", "Без лимита ответов", "Полная аналитика и отчёты", "Приоритетная поддержка"],
            business: ["Всё из Pro", "1 white-label бот", "Типы персонажей", "Аналитика ботов", "Кастомный брендинг"],
            enterprise: ["Всё из Business", "3 white-label бота", "Кастомный персонаж", "Выделенная поддержка", "Ранний доступ к функциям"],
        },
    },

    subscriptionHistory: {
        title: "История подписки",
        subtitle: "История планов и оплат",
        currentPlan: "Текущий план",
        history: "История",
        noHistory: "История пуста",
        noHistoryDesc: "История подписки появится здесь",
        noActivePlan: "Нет активного плана",
        limits: {
            maxBots: "Макс. ботов",
            maxGroups: "Макс. групп",
            rateCap: "Лимит ответов",
            none: "Нет",
        },
        currentPlanLabel: "Текущий план",
        historyLabel: "История",
        active: "Активен",
        inactive: "Неактивен",
        expires: "Истекает",
        planSuffix: "План",
    },

    planLimit: {
        title: "Требуется обновление плана",
        requiredPlan: "Требуемый план",
        viewSubscription: "Смотреть подписку",
        close: "Закрыть",
        adminNote: "Управление подпиской осуществляется администратором. Обратитесь в поддержку для обновления плана.",
        GROUP_LIMIT: {
            title: "Лимит групп достигнут",
            desc: "Ваш текущий план ограничивает количество групп. Обновитесь, чтобы добавить больше групп.",
        },
        BOT_LIMIT: {
            title: "Лимит ботов достигнут",
            desc: "Ваш текущий план не включает дополнительных ботов. Обновитесь для регистрации новых.",
        },
        DIRECTIVES: {
            title: "Директивы недоступны",
            desc: "Директивы владельца недоступны в вашем плане. Обновитесь для управления поведением бота в реальном времени.",
        },
        PERSONA_TYPES: {
            title: "Типы персонажей заблокированы",
            desc: "Дополнительные типы персонажей доступны в более высоких планах. Обновитесь для настройки личности бота.",
        },
        CUSTOM_PERSONA: {
            title: "Кастомный персонаж заблокирован",
            desc: "Кастомные персонажи — функция Enterprise. Обновитесь для создания полностью уникального бота.",
        },
        BOT_ANALYTICS: {
            title: "Аналитика заблокирована",
            desc: "Аналитика ботов недоступна в вашем плане. Обновитесь, чтобы видеть эффективность бота.",
        },
    },
    bots_new: {
        "backToBots": "Назад к ботам",
        "title": "Добавить бота",
        "description": "Добавить нового white-label бота через @BotFather",
        "token": "Токен бота",
        "tokenHint": "Получите в Telegram у @BotFather → /newbot или /mybots",
        "step1": "Откройте Telegram и найдите @BotFather",
        "step2": "Отправьте /newbot и следуйте инструкциям",
        "step3": "Скопируйте токен от BotFather",
        "pickPersona": "Выберите персонажа",
        "aboutPersonas": "О персонажах",
        "invalidToken": "Недействительный токен бота",
        "register": "Зарегистрировать"
    },

    users_form: {
        "createTitle": "Создать Admin пользователя",
        "editTitle": "Редактировать пользователя",
        "changePasswordTitle": "Изменить пароль",
        "deactivateTitle": "Деактивировать пользователя",
        "username": "Имя пользователя",
        "password": "Пароль",
        "role": "Роль",
        "telegramOwnerId": "Telegram ID владельца",
        "telegramOwnerIdHint": "Telegram ID бизнес-владельца",
        "newPassword": "Новый пароль",
        "confirmPassword": "Подтвердите пароль",
        "passwordRequired": "Пароль обязателен",
        "passwordMinLength": "Минимум 6 символов",
        "confirmRequired": "Пожалуйста, подтвердите",
        "passwordMismatch": "Пароли не совпадают",
        "deactivateConfirm": "Вы уверены, что хотите деактивировать",
        "deactivateDesc": "Пользователь не сможет войти в систему. Это действие нельзя отменить.",
        "create": "Создать",
        "save": "Сохранить",
        "deactivateBtn": "Деактивировать"
    },

    users_page: {
        "accounts": "{{count}} аккаунтов"
    },

    media_page: {
        "items": "Всего {{count}} элементов",
        "description": "Стикеры, GIF и голосовые клипы",
        "noMedia": "Медиа не найдено",
        "noMediaFiltered": "Попробуйте изменить фильтры",
        "addFirstMedia": "Добавьте первый стикер, GIF или голосовой клип",
        "addMedia": "Добавить медиа"
    },

    groups_form: {
        "configTitle": "Настройки",
        "baseMood": "Базовое настроение",
        "responseRate": "Процент ответов",
        "customPrompt": "Пользовательская инструкция (необязательно)",
        "customPromptPlaceholder": "Всегда общайтесь формально в этой группе...",
        "customPromptHint": "Оставьте пустым для стандартного поведения. Очистите для сброса.",
        "moods": {
            "neutral": "Нейтральный 😐",
            "amused": "Весёлый 😄",
            "engaged": "Активный 🔥",
            "bored": "Скучающий 🥱",
            "annoyed": "Раздражённый 😤",
            "tired": "Усталый 😴"
        },
        "save": "Сохранить",
        "saving": "Сохранение..."
    },

    groups_members: {
        "title": "Участники",
        "noMembers": "Профилей участников нет",
        "noMembersDesc": "Профили создаются автоматически по мере общения участников",
        "unknown": "Неизвестно",
        "traits": "Черты",
        "speech": "Речь",
        "catchphrases": "Фразы",
        "humor": "Юмор",
        "botTreatsAs": "Отношение бота"
    },

    groups_directives: {
        "noDirectives": "Нет активных директив",
        "noDirectivesDesc": "Директивы владельца появятся здесь после установки в чате группы"
    },

    persona: {
        "shantajor_label": "Shantajor",
        "shantajor_tagline": "Оригинальный Уличный Голос",
        "shantajor_desc": "Принципиальный, саркастичный, с душой Ташкента. Знает все дела, подкалывает с любовью, никогда не скучный.",
        "shantajor_badge": "Сообщество",
        "business_label": "Бизнес-ассистент",
        "business_tagline": "Ваш менеджер 24/7",
        "business_desc": "Отвечает на вопросы, решает жалобы, сопровождает покупки. Дружелюбный, быстрый, в бренде — не спит никогда.",
        "business_badge": "Коммерция",
        "community_label": "Менеджер сообщества",
        "community_tagline": "Сердце группы",
        "community_desc": "Разжигает дискуссии, отмечает события, поддерживает энергию. Превращает тихие группы в активные сообщества.",
        "community_badge": "Активность",
        "custom_label": "Кастомный персонаж",
        "custom_tagline": "Ваш бренд, ваши правила",
        "custom_desc": "Напишите собственный системный промпт. Полный контроль над тоном, знаниями и поведением. Уровень Enterprise.",
        "custom_badge": "Enterprise"
    },

    add_group: {
        "title": "Добавить в группу",
        "done": "Готово"
    },

    manage_subscription: {
        "title": "Управление подпиской"
    },

    media: {
        "title": "Медиа",
    },

    login: {
        "subtitle": "Войдите, чтобы продолжить",
        "usernamePlaceholder": "Имя пользователя",
        "passwordPlaceholder": "Пароль",
        "signIn": "Войти",
        "signingIn": "Вход...",
        "welcome": "Добро пожаловать!",
        "invalidCredentials": "Неверное имя пользователя или пароль",
        "failed": "Ошибка входа. Попробуйте ещё раз.",
    },

    users: {
        "title": "Пользователи",
        "description": "Управление admin-пользователями",
        "addUser": "Добавить пользователя",
        "empty": "Пользователей нет",
        "emptyDesc": "Создайте первого admin-пользователя",
    },

    groupCard: {
        "active": "Активна",
        "inactive": "Неактивна",
        "directives": "{{count}} директив",
        "energy": "Энергия",
        "health": {
            "healthy": "Работает",
            "warning": "Требует внимания",
            "blocked": "Не работает",
            "pending": "Проверяется…",
        },
    },

    directive: {
        "active": "Активна",
        "expired": "Истекла",
        "expires": "Истекает",
    },

    registerBot: {
        "step1Label": "Шаг 1 из 2",
        "step1Title": "Подключить бота",
        "howToGet": "Как получить токен бота",
        "continue": "Продолжить",
        "step2Label": "Шаг 2 из 2",
        "personaIntroTitle": "Что такое персонаж?",
        "personaIntroDesc": "Персонаж — это ключевая идентичность бота — шаблон личности, определяющий как он думает, говорит и ведёт себя в каждом групповом взаимодействии.",
        "personasAvailable": "3 персонажа доступно",
        "choosePersona": "Выбрать персонажа",
        "register": "Зарегистрировать бота",
    },



    moodBadge: {
        "neutral": "Нейтральный",
        "amused": "Весёлый",
        "engaged": "Активный",
        "bored": "Скучающий",
        "annoyed": "Раздражённый",
        "tired": "Усталый"
    },

    botCard: {
        "registered": "Зарегистрирован {{date}}",
        "groupHealthy": "Группа в норме",
        "noGroup": "Группа не назначена",
        "personas": {
            "SHANTAJOR": "Shantajor",
            "BUSINESS_ASSISTANT": "Бизнес-ассистент",
            "COMMUNITY_MANAGER": "Менеджер сообщества",
            "CUSTOM": "Кастомный"
        }
    },

    groupDetail: {
        "energy": "Энергия",
        "activeDirectives": "Активные директивы",
        "lastActive": "Последняя активность",
        "updated": "Обновлено",
        "recheckBtn": "Перепроверить",
        "lastCheckedDate": "Последняя проверка",
        "allProfilesLoaded": "Все профили загружены",
        "ofProfiles": "{{shown}} / {{total}}"
    },

    configSlider: {
        "quiet": "Тихий",
        "balanced": "Сбалансированный",
        "chatty": "Разговорчивый"
    },

    botDetail: {
        "registeredDate": "Зарегистрирован {{date}}",
        "lastChecked": "Последняя проверка",
        "recheckHealth": "Перепроверить состояние группы",
        "commStyles": {
            "concise": "Кратко",
            "professional": "Профессионально",
            "formal": "Формально",
            "casual": "Непринуждённо",
            "friendly": "Дружелюбно",
            "enthusiastic": "Энергично"
        }
    },

    moodChart: {
        "title": "Настроение клиентов",
        "subtitle": "Настроение, выявленное в ходе разговоров",
        "noData": "Данных о настроении пока нет",
        "tapHint": "Нажмите для подробностей",
        "totalConversations": "{{count}} разговоров",
        "clear": "сбросить",
        "chats": "чатов",
        "moods": {
            "engaged": "Активный",
            "amused": "Весёлый",
            "neutral": "Нейтральный",
            "bored": "Скучающий",
            "tired": "Усталый",
            "annoyed": "Раздражённый",
            "other": "Другое"
        }
    },
} as const;

export default ru;