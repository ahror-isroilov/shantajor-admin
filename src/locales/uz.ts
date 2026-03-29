const uz = {
    common: {
        save: "Saqlash",
        cancel: "Bekor qilish",
        close: "Yopish",
        loading: "Yuklanmoqda...",
        signOut: "Chiqish",
        back: "Orqaga",
        soon: "Tez kunda",
        active: "Faol",
        inactive: "Nofaol",
        cancelled: "Bekor qilingan",
        upgrade: "Yangilash",
        delete: "O'chirish",
        edit: "Tahrirlash",
        confirm: "Tasdiqlash",
        noExpiry: "Muddatsiz",
        started: "Boshlandi",
        expires: "Tugaydi",
        noPlan: "Reja yo'q",
        backToGroups: "Guruhlarga qaytish",
        backToBots: "Botlarga qaytish",
        members: "a'zo",
        members_plural: "a'zolar",
        recheck: "Qayta tekshirish",
        change: "O'zgartirish",
        add: "Qo'shish",
        deactivate: "O'chirish",
        activate: "Faollashtirish",
        saveChanges: "O'zgarishlarni saqlash",
        addItem: "Element qo'shish",
        notFound: "Topilmadi",
    },

    nav: {
        dashboard: "Bosh sahifa",
        groups: "Guruhlar",
        bots: "Botlar",
        profile: "Profil",
        profileLabel: "Profil",
        users: "Foydalanuvchilar",
        media: "Mediya",
        platform: "Platforma",
    },

    dashboard: {
        greeting_morning: "Xayrli tong",
        greeting_afternoon: "Xayrli kun",
        greeting_evening: "Xayrli kech",
        subtitle: "Bugun nima bo'lyapti",
        tabs: {
            insights: "Tahlil",
            messages: "Xabarlar",
            platform: "Platforma",
        },
        botPerformance: "Bot samaradorligi",
        customerMood: "Mijoz kayfiyati",
        moodSubtitle: "30 kunlik kayfiyat",
        noData: "Ma'lumot yo'q",
        insights: {
            totalChats: "Jami suhbatlar",
            notAnswered: "Javob berilmagan",
            needsPerson: "Odam kerak",
            happyCustomers: "Mamnun mijozlar",
        },
        platform: {
            totalGroups: "Jami guruhlar",
            activeGroups: "Faol guruhlar",
            totalMembers: "Jami a'zolar",
            activeDirectives: "Faol direktivlar",
            registeredBots: "Ro'yxatdagi botlar",
            assignedBots: "Tayinlangan botlar",
            groupLimitReached: "Guruh limiti to'ldi",
            botLimitReached: "Bot limiti to'ldi",
            responseCapNote: "Bot xabarlarga {{cap}}% hollarda javob beradi",
        },
        messages: {
            title: "Xabarlar",
            needsPerson: "Odam kerak",
            notAnswered: "Javob berilmagan",
            topQuestions: "Eng ko'p savollar",
            mostAsked: "Ko'p so'raladigan",
            allAnswered: "Barchasi javob oldi",
            noEscalations: "Eskalatsiyalar yo'q",
        },
        sentiment: {
            positive: "Ijobiy",
            neutral: "Neytral",
            negative: "Salbiy",
            frustrated: "Norozilik",
        },
        noBots: "Botlar yo'q",
        noBotsDesc: "Tahlilni ko'rish uchun guruhingizga bot qo'shing",
        registerBot: "Bot qo'shish",
        showDataFrom: "Ma'lumotlarni ko'rsatish",
        days: "{{n}} kun",
    },

    groups: {
        title: "Guruhlar",
        description_plural: "Jami {{count}} ta guruh",
        description_single: "Jami 1 ta guruh",
        description_empty: "Telegram guruhlarini boshqarish",
        empty: {
            title: "Guruhlar yo'q",
            desc: "@shantajorbot guruhingizga admin sifatida qo'shilgach, guruhlar avtomatik paydo bo'ladi.",
            howItWorks: "Qanday ishlaydi",
            step1: "@shantajorbot ni Telegram guruhingizga qo'shing",
            step2: "Unga admin huquqini bering",
            step3: "Guruh bir necha soniyada paydo bo'ladi",
        },
        detail: {
            notFound: "Guruh topilmadi",
            notFoundDesc: "Bu guruh mavjud emas yoki sizda ruxsat yo'q",
            activate: "Faollashtirish",
            deactivate: "O'chirish",
            active: "Faol",
            inactive: "Nofaol",
            tabs: {
                config: "Sozlama",
                directives: "Direktivlar",
                members: "A'zolar",
                health: "Holat",
            },
            health: {
                title: "Bot holati",
                recheck: "Qayta tekshirish",
                lastChecked: "Oxirgi tekshiruv",
                howToFix: "Qanday tuzatish kerak",
                addBotNote: "Botni Telegram guruhiga qo'shing, so'ng holat tekshiruvi uchun qaytib keling.",
                allGood: "Hamma narsa joyida",
                status: {
                    healthy: "Sog'lom",
                    warning: "E'tibor kerak",
                    blocked: "Ishlamayapti",
                    pending: "Hali tekshirilmagan",
                },
                notes: {
                    warning: "Bot guruhda bor, lekin admin huquqlari yo'q. Ba'zi xabarlarni o'tkazib yuborishi mumkin.",
                    blocked: "Bot bu guruhda yo'q yoki olib tashlangan. Funksionallikni tiklash uchun uni qayta qo'shing.",
                },
                toastHealthy: "Bot sog'lom va guruhda faol",
                toastWarning: "Muammolar topildi — quyidagi qadamlarga qarang",
            },
            config: {
                botMood: "Bot kayfiyati",
                noMoodData: "Kayfiyat ma'lumotlari yo'q",
                updated: "Yangilandi",
            },
            cannotActivate: "Faollashtirish mumkin emas",
            healthWarningTitle: "Bot xabarlarni qabul qilmasligi mumkin",
            healthWarningDesc: "Diagnostika uchun Holat bo'limini tekshiring",
            view: "Ko'rish",
        },
    },

    bots: {
        title: "Botlar",
        description_plural: "{{count}} ta bot ro'yxatda",
        description_single: "1 ta bot ro'yxatda",
        description_empty: "White-label bot boshqaruvi",
        registerBot: "Bot qo'shish",
        deactivated: "O'chirilgan",
        empty: {
            title: "Botlar yo'q",
            desc: "Birinchi white-label botingizni BotFather orqali ro'yxatdan o'tkazing.",
            step1: "@BotFather orqali bot yarating",
            step2: "Tokenni bu yerga joylashtiring",
            step3: "Guruhga tayinlang — tayyor",
        },
        planGate: {
            title: "White-label Botlar",
            desc: "O'z Telegram botingizni yarating va guruhlaringizda ishga tushiring — butunlay sizning brendingiz ostida.",
            availableFrom: "Pro rejadan boshlab mavjud",
            feature1: "O'zingizning @BotFather botingizni qo'shing",
            feature2: "Bir nechta guruhga tayinlang",
            feature3: "Har bir bot uchun to'liq tahlil",
            viewPlans: "Rejalarni ko'rish",
        },
        deleteConfirm: {
            title: "Botni o'chirish",
            desc: "@{{username}} botini o'chirmoqchimisiz? Bot tayinlangan guruhda xabarlarni qayta ishlashni to'xtatadi.",
            deleteBtn: "O'chirish",
            cancel: "Bekor qilish",
        },
        detail: {
            notFound: "Bot topilmadi",
            notFoundDesc: "Bu bot mavjud emas yoki sizda ruxsat yo'q",
            backToBots: "Botlarga qaytish",
            botActive: "Bot faol",
            botInactive: "Bot nofaol",
            groupNeedsAttention: "Guruhga e'tibor kerak",
            groupNeedsAttentionDesc: "Diagnostika va tuzatish uchun Guruh bo'limiga o'ting",
            registered: "Ro'yxatdan o'tgan",
            groupLabel: "Guruh",
            tabs: {
                persona: "Persona",
                config: "Sozlama",
                knowledge: "Bilim bazasi",
                group: "Guruh",
            },
            persona: {
                title: "Persona",
                choosePersona: "Persona tanlash",
                change: "O'zgartirish",
                cancel: "Bekor qilish",
                save: "Saqlash",
                commStyle: "Muloqot uslubi",
            },
            config: {
                businessDetails: "Biznes ma'lumotlari",
                businessName: "Biznes nomi",
                businessNamePlaceholder: "masalan: Alomir Cafe",
                description: "Tavsif",
                descriptionPlaceholder: "Toshkent, Chilonzor tumanidagi qahvaxona",
                escalationContact: "Eskalatsiya kontakti",
                escalationPlaceholder: "@manager_username",
                escalationHint: "Bot so'rovni uddalay olmasa kimni belgilash kerak",
                customInstructions: "Maxsus ko'rsatmalar",
                customInstructionsNote: "Tizim promptiga qo'shiluvchi ixtiyoriy ko'rsatmalar",
                customInstructionsPlaceholder: "Mavzu bo'yicha bo'lganda sodiqlik kartamizni aytib o'ting...",
                saveChanges: "O'zgarishlarni saqlash",
            },
            knowledge: {
                title: "Bilim bazasi",
                loading: "Yuklanmoqda...",
                totalItems: "{{count}} ta element",
                addItem: "Element qo'shish",
                noItems: "{{category}} elementlari yo'q",
                addFirst: "Birinchi elementni qo'shish",
                ofTotal: "{{shown}} ta, jami {{total}}",
                category: "Kategoriya",
                key: "Kalit",
                keyPlaceholder: "Espresso",
                value: "Qiymat",
                valuePlaceholder: "12,000 UZS — ikki shot, issiq yoki muzli",
                editItem: "Elementni tahrirlash",
                addKnowledge: "Bilim elementi qo'shish",
                saveChanges: "O'zgarishlarni saqlash",
                categories: {
                    PRODUCT: "Mahsulot",
                    FAQ: "FAQ",
                    POLICY: "Qoidalar",
                    HOURS: "Ish vaqti",
                    CONTACT: "Kontakt",
                },
            },
            group: {
                noGroup: "Guruh tayinlanmagan",
                noGroupDesc: "Boshlash uchun botni Telegram guruhiga qo'shing",
                addToGroup: "Guruhga qo'shish",
            },
            actions: {
                title: "Amallar",
                recheckHealth: "Guruh holatini qayta tekshirish",
                manageKnowledge: "Bilim bazasini boshqarish",
                deactivateBot: "Botni o'chirish",
            },
            currentPersona: "Joriy persona",
        },
    },

    profile: {
        superAdmin: "Super Admin",
        owner: "Biznes Egasi",
        appearance: "Ko'rinish",
        language: "Til",
        subscription: "Obuna",
        billing: "To'lov",
        account: "Hisob",
        signOut: "Chiqish",
        signOutConfirm: "Tizimdan chiqishga ishonchingiz komilmi?",
        theme: {
            light: "Yorug'",
            lightDesc: "Iliq krema rangli fon",
            dark: "Qorong'u",
            darkDesc: "Kulrang fon, aniq kontrast",
            system: "Tizim",
            systemDesc: "Qurilma sozlamasiga moslashadi",
        },
        currentPlan: "Joriy reja",
        viewPlans: "Rejalarni ko'rish",
        billingHistory: "To'lov tarixi va tarix",
        planHistoryDesc: "Tarix, foydalanish limitlari",
        active: "Faol",
        planSuffix: "Reja",
        version: "Shantajor v1.0",
    },

    plans: {
        title: "Rejalar",
        subtitle: "Ehtiyojingizga mos rejani tanlang",
        currentPlan: "Joriy reja",
        popular: "Mashhur",
        forever: "abadiy",
        perMonth: "oyiga",
        upgradeBtn: "{{name}} ga yangilash",
        comingSoon: "Tez kunda",
        downgrade: "Pastga tushirish",
        contactNote: "To'lovlar va yangilash tez kunda. Qo'lda yangilash uchun qo'llab-quvvatlash xizmatiga murojaat qiling.",
        limits: {
            groups: "{{n}} ta guruh",
            bots: "Bot yo'q",
            bots_n: "{{n}} ta bot",
            rateCap: "{{n}}% javob tezligi",
            rateNone: "Cheklovsiz javob",
        },
        features: {
            free: ["1 ta Telegram guruh", "Shantajor AI personasi", "Asosiy kayfiyat boshqaruvi", "30% javob tezligi cheklov"],
            pro: ["3 ta Telegram guruh", "Egasi direktivlari", "Cheklovsiz javob tezligi", "To'liq tahlil va hisobot", "Ustuvor qo'llab-quvvatlash"],
            business: ["Pro dagi hamma narsa", "1 ta white-label bot", "Persona turlari", "Bot tahlili", "Maxsus brending"],
            enterprise: ["Business dagi hamma narsa", "3 ta white-label bot", "Maxsus persona", "Bag'ishlangan qo'llab-quvvatlash", "Yangi funksiyalarga erta kirish"],
        },
    },

    subscriptionHistory: {
        title: "Obuna tarixi",
        subtitle: "Reja va to'lov tarixi",
        currentPlan: "Joriy reja",
        history: "Tarix",
        noHistory: "Tarix yo'q",
        noHistoryDesc: "Obuna tarixingiz shu yerda ko'rsatiladi",
        noActivePlan: "Faol reja yo'q",
        limits: {
            maxBots: "Maks botlar",
            maxGroups: "Maks guruhlar",
            rateCap: "Javob tezligi",
            none: "Yo'q",
        },
        currentPlanLabel: "Joriy reja",
        historyLabel: "Tarix",
        active: "Faol",
        inactive: "Nofaol",
        expires: "Tugaydi",
        planSuffix: "Reja",
    },

    planLimit: {
        title: "Reja yangilash kerak",
        requiredPlan: "Zarur reja",
        viewSubscription: "Obunani ko'rish",
        close: "Yopish",
        adminNote: "Obunani boshqarish admin tomonidan amalga oshiriladi. Rejani yangilash uchun qo'llab-quvvatlash xizmatiga murojaat qiling.",
        GROUP_LIMIT: {
            title: "Guruh limiti to'ldi",
            desc: "Joriy rejangizda guruhlar soni cheklangan. Ko'proq guruh qo'shish uchun rejani yangilang.",
        },
        BOT_LIMIT: {
            title: "Bot limiti to'ldi",
            desc: "Joriy rejangizda qo'shimcha botlar mavjud emas. Ko'proq bot ro'yxatdan o'tkazish uchun yangilang.",
        },
        DIRECTIVES: {
            title: "Direktivlar mavjud emas",
            desc: "Egasi direktivlari joriy rejangizda mavjud emas. Botingiz xatti-harakatini real vaqtda boshqarish uchun yangilang.",
        },
        PERSONA_TYPES: {
            title: "Persona turlari qulflangan",
            desc: "Qo'shimcha persona turlari yuqori rejalarda mavjud. Botingizning shaxsiyatini sozlash uchun yangilang.",
        },
        CUSTOM_PERSONA: {
            title: "Maxsus persona qulflangan",
            desc: "Maxsus personalar Enterprise funksiyasi. To'liq maxsus bot identifikatsiyasi uchun yangilang.",
        },
        BOT_ANALYTICS: {
            title: "Tahlil qulflangan",
            desc: "Bot tahlili joriy rejangizda mavjud emas. Botingiz qanchalik ishlayotganini ko'rish uchun yangilang.",
        },
    },
    bots_new: {
        "backToBots": "Botlarga qaytish",
        "title": "Bot qo'shish",
        "description": "@BotFather orqali yangi white-label bot qo'shish",
        "token": "Bot Tokeni",
        "tokenHint": "Buni Telegram dagi @BotFather dan oling → /newbot yoki /mybots",
        "step1": "Telegram da @BotFather ni qidiring",
        "step2": "/newbot yuboring va ko'rsatmalarga amal qiling",
        "step3": "BotFather bergan tokenni nusxalang",
        "pickPersona": "Persona tanlang",
        "aboutPersonas": "Personalar haqida",
        "invalidToken": "Noto'g'ri bot tokeni",
        "register": "Ro'yxatdan o'tkazish"
    },

    users_form: {
        "createTitle": "Admin foydalanuvchi yaratish",
        "editTitle": "Foydalanuvchini tahrirlash",
        "changePasswordTitle": "Parolni o'zgartirish",
        "deactivateTitle": "Foydalanuvchini o'chirish",
        "username": "Foydalanuvchi nomi",
        "password": "Parol",
        "role": "Rol",
        "telegramOwnerId": "Telegram Egasi ID",
        "telegramOwnerIdHint": "Biznes egasining Telegram foydalanuvchi IDsi",
        "newPassword": "Yangi parol",
        "confirmPassword": "Parolni tasdiqlash",
        "passwordRequired": "Parol kiritilishi shart",
        "passwordMinLength": "Kamida 6 ta belgi",
        "confirmRequired": "Iltimos tasdiqlang",
        "passwordMismatch": "Parollar mos kelmadi",
        "deactivateConfirm": "Haqiqatan ham o'chirmoqchimisiz",
        "deactivateDesc": "Foydalanuvchi tizimga kira olmaydi. Bu amalni qaytarib bo'lmaydi.",
        "create": "Yaratish",
        "save": "Saqlash",
        "deactivateBtn": "O'chirish"
    },

    users_page: {
        "accounts": "{{count}} ta hisob"
    },

    media_page: {
        "items": "Jami {{count}} ta element",
        "description": "Stikerlar, GIFlar va ovozli kliplar",
        "noMedia": "Mediya topilmadi",
        "noMediaFiltered": "Filtrlarni o'zgartirib ko'ring",
        "addFirstMedia": "Birinchi stiker, GIF yoki ovozli klipni qo'shing",
        "addMedia": "Mediya qo'shish"
    },

    groups_form: {
        "configTitle": "Sozlama",
        "baseMood": "Asosiy kayfiyat",
        "responseRate": "Javob tezligi",
        "customPrompt": "Maxsus ko'rsatma (ixtiyoriy)",
        "customPromptPlaceholder": "Bu guruhda har doim rasmiy gapirib o'ting...",
        "customPromptHint": "Standart xatti-harakat uchun bo'sh qoldiring. O'chirish uchun bo'sh qilib saqlang.",
        "moods": {
            "neutral": "Neytral 😐",
            "amused": "Quvnoq 😄",
            "engaged": "Faol 🔥",
            "bored": "Zeriккan 🥱",
            "annoyed": "Bezovta 😤",
            "tired": "Charchagan 😴"
        },
        "save": "Saqlash",
        "saving": "Saqlanmoqda..."
    },

    groups_members: {
        "title": "A'zolar",
        "noMembers": "A'zo profillari yo'q",
        "noMembersDesc": "Profillar a'zolar guruhda yozishganda avtomatik yaratiladi",
        "unknown": "Noma'lum",
        "traits": "Xususiyatlar",
        "speech": "Nutq",
        "catchphrases": "Iboralar",
        "humor": "Hazil",
        "botTreatsAs": "Bot munosabati"
    },

    groups_directives: {
        "noDirectives": "Faol direktivlar yo'q",
        "noDirectivesDesc": "Egasi direktivlari guruh chatida o'rnatilgach bu yerda ko'rsatiladi"
    },

    persona: {
        "shantajor_label": "Shantajor",
        "shantajor_tagline": "Original Ko'cha Ovozi",
        "shantajor_desc": "Qat'iy fikrli, kinoyali, Toshkent ruhi bilan. Hamma ishini biladi, sevgi bilan masxara qiladi, hech qachon zeriктirmaydi.",
        "shantajor_badge": "Jamiyat",
        "business_label": "Biznes Yordamchi",
        "business_tagline": "24/7 Savdo Vakili",
        "business_desc": "Savollarga javob beradi, shikoyatlarni hal qiladi, xaridlarni yo'naltiradi. Do'stona, tez, brendga mos — hech qachon uxlamaydi.",
        "business_badge": "Tijorat",
        "community_label": "Jamiyat Menejeri",
        "community_tagline": "Guruhning Yuragi",
        "community_desc": "Suhbatlarni boshlaydi, muhim kunlarni nishonlaydi, energiyani tirik saqlaydi. Jimgina guruhlarni faol jamoalarga aylantiradi.",
        "community_badge": "Faollik",
        "custom_label": "Maxsus Persona",
        "custom_tagline": "Sizning Brendingiz, Sizning Qoidalaringiz",
        "custom_desc": "O'z tizim promptingizni yozing. Ohang, bilim va xatti-harakat ustidan to'liq nazorat. Enterprise darajasi.",
        "custom_badge": "Enterprise"
    },

    add_group: {
        "title": "Guruhga qo'shish",
        "done": "Tayyor"
    },

    manage_subscription: {
        "title": "Obunani boshqarish"
    },

    media: {
        "title": "Mediya",
    },

    login: {
        "subtitle": "Davom etish uchun kiring",
        "usernamePlaceholder": "Foydalanuvchi nomi",
        "passwordPlaceholder": "Parol",
        "signIn": "Kirish",
        "signingIn": "Kirilmoqda...",
        "welcome": "Xush kelibsiz!",
        "invalidCredentials": "Foydalanuvchi nomi yoki parol noto'g'ri",
        "failed": "Kirishda xatolik. Qayta urinib ko'ring.",
    },

    users: {
        "title": "Foydalanuvchilar",
        "description": "Admin foydalanuvchilarni boshqarish",
        "addUser": "Foydalanuvchi qo'shish",
        "empty": "Foydalanuvchilar yo'q",
        "emptyDesc": "Birinchi admin foydalanuvchini yarating",
    },

    groupCard: {
        "active": "Faol",
        "inactive": "Nofaol",
        "directives": "{{count}} ta direktiv",
        "energy": "Energiya",
        "health": {
            "healthy": "Sog'lom",
            "warning": "E'tibor kerak",
            "blocked": "Ishlamayapti",
            "pending": "Tekshirilmoqda…",
        },
    },

    directive: {
        "active": "Faol",
        "expired": "Muddati o'tgan",
        "expires": "Tugaydi",
    },

    registerBot: {
        "step1Label": "2 dan 1-qadam",
        "step1Title": "Botni ulash",
        "howToGet": "Bot tokenini qanday olish mumkin",
        "continue": "Davom etish",
        "step2Label": "2 dan 2-qadam",
        "personaIntroTitle": "Persona nima?",
        "personaIntroDesc": "Persona — bu botingizning asosiy identiteti — har bir guruh muloqotida qanday fikrlash, gapirish va o'zini tutishini belgilaydigan shaxsiyat shabloni.",
        "personasAvailable": "3 ta persona mavjud",
        "choosePersona": "Personani tanlash",
        "register": "Botni ro'yxatdan o'tkazish",
    },

    moodChart: {
        "title": "Mijozlar kayfiyati",
        "subtitle": "Suhbatlar davomida aniqlangan kayfiyat",
        "noData": "Kayfiyat ma'lumotlari yo'q",
        "tapHint": "Tafsilotlar uchun bosing",
        "totalConversations": "{{count}} ta suhbat",
        "clear": "tozalash",
        "chats": "suhbat",
        "moods": {
            "engaged": "Faol",
            "amused": "Quvnoq",
            "neutral": "Neytral",
            "bored": "Zerikkan",
            "tired": "Charchagan",
            "annoyed": "Bezovta",
            "other": "Boshqa"
        }
    },



    moodBadge: {
        "neutral": "Neytral",
        "amused": "Quvnoq",
        "engaged": "Faol",
        "bored": "Zerikkan",
        "annoyed": "Bezovta",
        "tired": "Charchagan"
    },

    botCard: {
        "registered": "Ro'yxatdan o'tgan {{date}}",
        "groupHealthy": "Guruh sog'lom",
        "noGroup": "Guruh tayinlanmagan",
        "personas": {
            "SHANTAJOR": "Shantajor",
            "BUSINESS_ASSISTANT": "Biznes Yordamchi",
            "COMMUNITY_MANAGER": "Jamiyat Menejeri",
            "CUSTOM": "Maxsus"
        }
    },

    groupDetail: {
        "energy": "Energiya",
        "activeDirectives": "Faol direktivlar",
        "lastActive": "Oxirgi faollik",
        "updated": "Yangilandi",
        "recheckBtn": "Qayta tekshirish",
        "lastCheckedDate": "Oxirgi tekshiruv",
        "allProfilesLoaded": "Barcha profillar yuklandi",
        "ofProfiles": "{{shown}} / {{total}}"
    },

    configSlider: {
        "quiet": "Jim",
        "balanced": "Muvozanatli",
        "chatty": "Gapdon"
    },

    botDetail: {
        "registeredDate": "Ro'yxatdan o'tgan {{date}}",
        "lastChecked": "Oxirgi tekshiruv",
        "recheckHealth": "Guruh holatini qayta tekshirish",
        "commStyles": {
            "concise": "Qisqa",
            "professional": "Professional",
            "formal": "Rasmiy",
            "casual": "Oddiy",
            "friendly": "Do'stona",
            "enthusiastic": "Hayajonli"
        }
    },} as const;

export type UzTranslation = typeof uz;
export default uz;