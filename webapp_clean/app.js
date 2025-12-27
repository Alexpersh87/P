// Инициализация Telegram Web App
(function() {
    'use strict';
    
    console.log('=== НАЧАЛО ЗАГРУЗКИ ПРИЛОЖЕНИЯ ===');
    console.log('Время загрузки:', new Date().toISOString());
    
    // Простой тест - создаем глобальную переменную для проверки
    window.appLoaded = true;
    console.log('✓ Скрипт загружен, window.appLoaded =', window.appLoaded);
    
    // Инициализация Telegram Web App (с проверкой)
    let tg;
    try {
        tg = window.Telegram && window.Telegram.WebApp ? window.Telegram.WebApp : {
            ready: function() {},
            expand: function() {},
            setHeaderColor: function() {},
            setBackgroundColor: function() {},
            showAlert: function(msg) { alert(msg); },
            sendData: function() {}
        };
        console.log('✓ Telegram WebApp инициализирован');
    } catch (e) {
        console.error('Ошибка инициализации Telegram WebApp:', e);
        tg = {
            ready: function() {},
            expand: function() {},
            setHeaderColor: function() {},
            setBackgroundColor: function() {},
            showAlert: function(msg) { alert(msg); },
            sendData: function() {}
        };
    }
    
    // Инициализация баланса сразу
    function initBalanceSync() {
        try {
            const savedBalance = localStorage.getItem('balance');
            let balance = 1000; // По умолчанию 1000
            
            if (savedBalance && savedBalance !== '' && savedBalance !== 'null' && savedBalance !== 'undefined') {
                const parsedBalance = parseInt(savedBalance, 10);
                if (!isNaN(parsedBalance) && parsedBalance > 0) {
                    balance = parsedBalance;
                } else {
                    // Если баланс 0, отрицательный или невалидный - устанавливаем 1000
                    balance = 1000;
                }
            }
            
            // Убеждаемся что баланс валидный и больше 0
            if (balance <= 0 || isNaN(balance) || balance === null || balance === undefined) {
                balance = 1000;
            }
            
            // Всегда сохраняем валидный баланс
            localStorage.setItem('balance', balance.toString());
            console.log('Баланс инициализирован:', balance);
            return balance;
        } catch (error) {
            console.error('Ошибка инициализации баланса:', error);
            localStorage.setItem('balance', '1000');
            return 1000;
        }
    }
    
    // Состояние приложения
    const state = {
        balance: initBalanceSync(), // Инициализируем сразу
        inventory: (function() {
            try {
                const inv = localStorage.getItem('inventory');
                return inv ? JSON.parse(inv) : [];
            } catch (e) {
                return [];
            }
        })(),
        currentSection: 'inventory',
        currentCase: null,
        lastFreeCaseTime: (function() {
            try {
                return parseInt(localStorage.getItem('lastFreeCaseTime'), 10) || 0;
            } catch (e) {
                return 0;
            }
        })()
    };
    
    // Немедленно обновляем баланс в UI если DOM уже загружен
    function updateBalanceImmediate() {
        try {
            const balanceEl = document.getElementById('balanceAmount');
            if (balanceEl) {
                balanceEl.textContent = state.balance.toLocaleString() + ' ⭐';
            }
        } catch (e) {
            // Игнорируем ошибки, DOM может быть еще не готов
        }
    }
    
    // Пробуем обновить баланс сразу
    if (typeof document !== 'undefined') {
        if (document.readyState !== 'loading') {
            setTimeout(updateBalanceImmediate, 0);
        } else {
            document.addEventListener('DOMContentLoaded', updateBalanceImmediate);
        }
    }
    
    // Онлайн в приложении (приблизительное значение для UI)
    const onlineState = {
        base: 1200 + Math.floor(Math.random() * 800),
        current: 0
    };

    function initOnlineIndicator() {
        const el = document.getElementById('appOnlineText');
        if (!el) return;

        function update() {
            // Небольшие случайные колебания вокруг базового значения
            const delta = Math.floor(Math.random() * 80) - 40;
            onlineState.current = Math.max(50, onlineState.base + delta);
            el.textContent = 'Online: ' + onlineState.current.toLocaleString();
        }

        update();
        setInterval(update, 7000);
    }
    
    // Цены кейсов
    const casePrices = {
        free: 0,
        newyear: 50,
        crypto: 100,
        onlynft: 200,
        sweet: 150,
        golden: 300,
        lucky: 250,
        techno: 400,
        silver: 350,
        minecraft: 600,
        business: 750,
        mystic: 800,
        crazy: 900,
        sirens: 1200,
        genesis: 500,
        elite: 1000
    };
    
    // Подарки для каждого кейса
    const caseRewards = {
        free: [
            // Common (50% шанс) - распределено по 16.67% каждый
            { icon: '🪙', name: 'Starter Coin', chance: '16.67%' },
            { icon: '🎨', name: 'Basic Pixel Art', chance: '16.67%' },
            { icon: '🌱', name: 'Crypto Seed', chance: '16.67%' },
            // Rare (30% шанс) - распределено по 10% каждый
            { icon: '🏅', name: 'Digital Badge', chance: '10%' },
            { icon: '📦', name: 'Mini Collector', chance: '10%' },
            { icon: '🎟️', name: '10% промокод на пополнение', chance: '10%' },
            // Epic (15% шанс) - распределено по 5% каждый
            { icon: '💰', name: 'Daily Jackpot', chance: '5%' },
            { icon: '🍀', name: 'Lucky Charm NFT', chance: '5%' },
            { icon: '🎁', name: 'Weekend Bonus', chance: '5%' },
            // Legendary (5% шанс) - распределено по 2.5% каждый
            { icon: '🌟', name: 'Sunday Special', chance: '2.5%' },
            { icon: '🏆', name: 'Monthly Trophy', chance: '2.5%' }
        ],
        newyear: [
            // Common (40% шанс) - распределено по 13.33% каждый
            { icon: '❄️', name: 'Snowflake Token', chance: '13.33%' },
            { icon: '🧦', name: 'Xmas Sock', chance: '13.33%' },
            { icon: '🍬', name: 'Candy Cane Coin', chance: '13.33%' },
            // Rare (35% шанс) - распределено по ~11.67% каждый
            { icon: '🔔', name: 'Golden Bell', chance: '11.67%' },
            { icon: '🦌', name: 'Reindeer Helper', chance: '11.67%' },
            { icon: '🎄', name: 'Xmas Tree NFT', chance: '11.67%' },
            // Epic (20% шанс) - распределено по ~6.67% каждый
            { icon: '🎅', name: "Santa's Gift", chance: '6.67%' },
            { icon: '🌌', name: 'Northern Lights', chance: '6.67%' },
            { icon: '🎆', name: 'Midnight Firework', chance: '6.67%' },
            // Legendary (5% шанс) - распределено по ~1.67% каждый
            { icon: '🛷', name: 'Magic Sleigh', chance: '1.67%' },
            { icon: '🔮', name: 'Crystal Snow Globe', chance: '1.67%' },
            { icon: '👑', name: 'Golden New Year', chance: '1.67%' }
        ],
        crypto: [
            // Common (45% шанс) - распределено по 15% каждый
            { icon: '₿', name: 'Bitcoin Mini', chance: '15%' },
            { icon: '💎', name: 'Ethereum Gem', chance: '15%' },
            { icon: '🪙', name: 'Altcoin Token', chance: '15%' },
            // Rare (30% шанс) - распределено по 10% каждый
            { icon: '📜', name: "Satoshi's Legacy", chance: '10%' },
            { icon: '🔄', name: 'DeFi Token', chance: '10%' },
            { icon: '⛏️', name: 'Mining Rig NFT', chance: '10%' },
            // Epic (15% шанс) - распределено по 5% каждый
            { icon: '🐂', name: 'Bull Run Trophy', chance: '5%' },
            { icon: '🐋', name: 'Whale Wallet', chance: '5%' },
            { icon: '🚀', name: 'Crypto Pioneer', chance: '5%' },
            // Legendary (10% шанс) - распределено по ~3.33% каждый
            { icon: '💎', name: 'Bitcoin Maximalist', chance: '3.33%' },
            { icon: '🔷', name: 'Genesis Block', chance: '3.33%' },
            { icon: '🚗', name: 'Lambo NFT', chance: '3.33%' }
        ],
        onlynft: [
            // Только 3 предмета
            { icon: '🐻', name: 'Digital Bear', chance: '50%' },
            { icon: '💍', name: 'Crypto Ring', chance: '30%' },
            { icon: '🚀', name: 'Moon Rocket', chance: '20%' }
        ],
        genesis: [
            // Rare (40% шанс) - распределено по ~13.33% каждый
            { icon: '🏅', name: "Founder's Badge", chance: '13.33%' },
            { icon: '🧪', name: 'Alpha Tester', chance: '13.33%' },
            { icon: '🤝', name: 'Early Supporter', chance: '13.33%' },
            // Epic (35% шанс) - распределено по ~11.67% каждый
            { icon: '⭐', name: 'Genesis Member', chance: '11.67%' },
            { icon: '🎨', name: 'First Mint NFT', chance: '11.67%' },
            { icon: '🪙', name: 'Pioneer Token', chance: '11.67%' },
            // Legendary (20% шанс) - распределено по ~6.67% каждый
            { icon: '🏺', name: 'Origin Artifact', chance: '6.67%' },
            { icon: '✨', name: "Creator's Choice", chance: '6.67%' },
            { icon: '1️⃣', name: 'Number #1 Edition', chance: '6.67%' },
            // Mythic (5% шанс) - распределено по ~1.67% каждый
            { icon: '🌟', name: 'Genesis One', chance: '1.67%' },
            { icon: '👶', name: 'The Firstborn', chance: '1.67%' },
            { icon: '∞', name: 'Alpha Omega', chance: '1.67%' }
        ],
        elite: [
            // Epic (40% шанс) - распределено по ~13.33% каждый
            { icon: '💎', name: 'Diamond Hands', chance: '13.33%' },
            { icon: '🎫', name: 'VIP Pass', chance: '13.33%' },
            { icon: '🏛️', name: 'Exclusive Club', chance: '13.33%' },
            // Legendary (35% шанс) - распределено по ~11.67% каждый
            { icon: '🖤', name: 'Black Card NFT', chance: '11.67%' },
            { icon: '💼', name: 'Luxury Token', chance: '11.67%' },
            { icon: '💰', name: 'Wealth Symbol', chance: '11.67%' },
            // Mythic (20% шанс) - распределено по ~6.67% каждый
            { icon: '🎲', name: "Billionaire's Toy", chance: '6.67%' },
            { icon: '✈️', name: 'Private Jet NFT', chance: '6.67%' },
            { icon: '🛥️', name: 'Yacht Club', chance: '6.67%' },
            // Unique (5% шанс) - распределено по ~1.67% каждый
            { icon: '💫', name: 'One of a Kind', chance: '1.67%' },
            { icon: '🔥', name: 'Ultimate Flex', chance: '1.67%' },
            { icon: '👑', name: 'Crown Jewel', chance: '1.67%' }
        ],
        sweet: [
            // Common (45% шанс)
            { icon: '🍭', name: 'Lollipop Token', chance: '15%' },
            { icon: '🍰', name: 'Cake Coin', chance: '15%' },
            { icon: '🍫', name: 'Chocolate Bar', chance: '15%' },
            // Rare (30% шанс)
            { icon: '🍬', name: 'Candy Collection', chance: '10%' },
            { icon: '🧁', name: 'Cupcake NFT', chance: '10%' },
            { icon: '🍪', name: 'Cookie Fortune', chance: '10%' },
            // Epic (20% шанс)
            { icon: '🎂', name: 'Birthday Special', chance: '6.67%' },
            { icon: '🍩', name: 'Donut Delight', chance: '6.67%' },
            { icon: '🍯', name: 'Honey Pot', chance: '6.67%' },
            // Legendary (5% шанс)
            { icon: '🍓', name: 'Sweet Berry', chance: '1.67%' },
            { icon: '🍒', name: 'Cherry Blossom', chance: '1.67%' },
            { icon: '🍇', name: 'Grape Treasure', chance: '1.67%' }
        ],
        golden: [
            // Rare (40% шанс)
            { icon: '✨', name: 'Golden Sparkle', chance: '13.33%' },
            { icon: '🌟', name: 'Star Fragment', chance: '13.33%' },
            { icon: '💫', name: 'Shooting Star', chance: '13.33%' },
            // Epic (35% шанс)
            { icon: '🏆', name: 'Golden Trophy', chance: '11.67%' },
            { icon: '🥇', name: 'Gold Medal', chance: '11.67%' },
            { icon: '💎', name: 'Golden Diamond', chance: '11.67%' },
            // Legendary (20% шанс)
            { icon: '👑', name: 'Golden Crown', chance: '6.67%' },
            { icon: '⚜️', name: 'Fleur-de-lis', chance: '6.67%' },
            { icon: '🔱', name: 'Trident of Gold', chance: '6.67%' },
            // Mythic (5% шанс)
            { icon: '🌞', name: 'Sun God Token', chance: '1.67%' },
            { icon: '☀️', name: 'Solar Flare', chance: '1.67%' },
            { icon: '🦅', name: 'Golden Eagle', chance: '1.67%' }
        ],
        lucky: [
            // Common (40% шанс)
            { icon: '🍀', name: 'Four Leaf Clover', chance: '13.33%' },
            { icon: '🎰', name: 'Lucky Slot', chance: '13.33%' },
            { icon: '🎲', name: 'Dice Roll', chance: '13.33%' },
            // Rare (35% шанс)
            { icon: '🪙', name: 'Lucky Coin', chance: '11.67%' },
            { icon: '🎯', name: 'Bullseye', chance: '11.67%' },
            { icon: '🎪', name: 'Circus Ticket', chance: '11.67%' },
            // Epic (20% шанс)
            { icon: '🎁', name: 'Lucky Box', chance: '6.67%' },
            { icon: '🎊', name: 'Party Popper', chance: '6.67%' },
            { icon: '🎉', name: 'Celebration', chance: '6.67%' },
            // Legendary (5% шанс)
            { icon: '🌈', name: 'Rainbow Pot', chance: '1.67%' },
            { icon: '⭐', name: 'Wishing Star', chance: '1.67%' },
            { icon: '🔮', name: 'Lucky Crystal', chance: '1.67%' }
        ],
        techno: [
            // Common (40% шанс)
            { icon: '🎵', name: 'Sound Wave', chance: '13.33%' },
            { icon: '🎧', name: 'Headphones NFT', chance: '13.33%' },
            { icon: '🎤', name: 'Microphone', chance: '13.33%' },
            // Rare (35% шанс)
            { icon: '💿', name: 'Vinyl Record', chance: '11.67%' },
            { icon: '📻', name: 'Radio Wave', chance: '11.67%' },
            { icon: '🎚️', name: 'Mixer Board', chance: '11.67%' },
            // Epic (20% шанс)
            { icon: '🎹', name: 'Synthesizer', chance: '6.67%' },
            { icon: '🥁', name: 'Drum Kit', chance: '6.67%' },
            { icon: '🎸', name: 'Electric Guitar', chance: '6.67%' },
            // Legendary (5% шанс)
            { icon: '🎼', name: 'Music Sheet', chance: '1.67%' },
            { icon: '🎺', name: 'Golden Trumpet', chance: '1.67%' },
            { icon: '🎻', name: 'Violin Solo', chance: '1.67%' }
        ],
        silver: [
            // Common (40% шанс)
            { icon: '🥈', name: 'Silver Medal', chance: '13.33%' },
            { icon: '⚪', name: 'Silver Coin', chance: '13.33%' },
            { icon: '💍', name: 'Silver Ring', chance: '13.33%' },
            // Rare (35% шанс)
            { icon: '🔗', name: 'Silver Chain', chance: '11.67%' },
            { icon: '📿', name: 'Silver Beads', chance: '11.67%' },
            { icon: '🪙', name: 'Silver Token', chance: '11.67%' },
            // Epic (20% шанс)
            { icon: '🏅', name: 'Silver Badge', chance: '6.67%' },
            { icon: '💎', name: 'Silver Diamond', chance: '6.67%' },
            { icon: '⭐', name: 'Silver Star', chance: '6.67%' },
            // Legendary (5% шанс)
            { icon: '🌙', name: 'Moon Silver', chance: '1.67%' },
            { icon: '❄️', name: 'Frost Silver', chance: '1.67%' },
            { icon: '💫', name: 'Silver Comet', chance: '1.67%' }
        ],
        minecraft: [
            // Common (40% шанс)
            { icon: '⛏️', name: 'Iron Pickaxe', chance: '13.33%' },
            { icon: '🪓', name: 'Diamond Axe', chance: '13.33%' },
            { icon: '🗿', name: 'Creeper Block', chance: '13.33%' },
            // Rare (35% шанс)
            { icon: '💎', name: 'Diamond Block', chance: '11.67%' },
            { icon: '🟩', name: 'Emerald Ore', chance: '11.67%' },
            { icon: '🟨', name: 'Gold Block', chance: '11.67%' },
            // Epic (20% шанс)
            { icon: '🏰', name: 'Castle Block', chance: '6.67%' },
            { icon: '🐉', name: 'Ender Dragon', chance: '6.67%' },
            { icon: '⚔️', name: 'Netherite Sword', chance: '6.67%' },
            // Legendary (5% шанс)
            { icon: '👑', name: 'Steve Crown', chance: '1.67%' },
            { icon: '🌟', name: 'Beacon Light', chance: '1.67%' },
            { icon: '🎮', name: 'Minecraft World', chance: '1.67%' }
        ],
        business: [
            // Common (40% шанс)
            { icon: '💼', name: 'Briefcase', chance: '13.33%' },
            { icon: '📊', name: 'Chart NFT', chance: '13.33%' },
            { icon: '📈', name: 'Growth Token', chance: '13.33%' },
            // Rare (35% шанс)
            { icon: '💵', name: 'Dollar Bill', chance: '11.67%' },
            { icon: '🏢', name: 'Office Building', chance: '11.67%' },
            { icon: '📱', name: 'Business Phone', chance: '11.67%' },
            // Epic (20% шанс)
            { icon: '✈️', name: 'Business Class', chance: '6.67%' },
            { icon: '🏆', name: 'CEO Trophy', chance: '6.67%' },
            { icon: '💎', name: 'Executive Diamond', chance: '6.67%' },
            // Legendary (5% шанс)
            { icon: '👔', name: 'Tie Collection', chance: '1.67%' },
            { icon: '🏛️', name: 'Corporate HQ', chance: '1.67%' },
            { icon: '👑', name: 'Business Crown', chance: '1.67%' }
        ],
        mystic: [
            // Common (40% шанс)
            { icon: '🔮', name: 'Crystal Ball', chance: '13.33%' },
            { icon: '✨', name: 'Magic Sparkle', chance: '13.33%' },
            { icon: '🌟', name: 'Mystic Star', chance: '13.33%' },
            // Rare (35% шанс)
            { icon: '🪄', name: 'Magic Wand', chance: '11.67%' },
            { icon: '🧙', name: 'Wizard Hat', chance: '11.67%' },
            { icon: '📜', name: 'Spell Scroll', chance: '11.67%' },
            // Epic (20% шанс)
            { icon: '🐉', name: 'Dragon Scale', chance: '6.67%' },
            { icon: '🦄', name: 'Unicorn Horn', chance: '6.67%' },
            { icon: '🌙', name: 'Moon Crystal', chance: '6.67%' },
            // Legendary (5% шанс)
            { icon: '🔯', name: 'Mystic Symbol', chance: '1.67%' },
            { icon: '⚡', name: 'Lightning Bolt', chance: '1.67%' },
            { icon: '🌌', name: 'Cosmic Power', chance: '1.67%' }
        ],
        crazy: [
            // Common (40% шанс)
            { icon: '🤪', name: 'Crazy Face', chance: '13.33%' },
            { icon: '🎭', name: 'Theater Mask', chance: '13.33%' },
            { icon: '🎪', name: 'Circus Act', chance: '13.33%' },
            // Rare (35% шанс)
            { icon: '🎨', name: 'Abstract Art', chance: '11.67%' },
            { icon: '🌈', name: 'Rainbow Chaos', chance: '11.67%' },
            { icon: '🎊', name: 'Party Explosion', chance: '11.67%' },
            // Epic (20% шанс)
            { icon: '🎆', name: 'Fireworks Show', chance: '6.67%' },
            { icon: '🎇', name: 'Sparkler', chance: '6.67%' },
            { icon: '💥', name: 'Explosion', chance: '6.67%' },
            // Legendary (5% шанс)
            { icon: '🔥', name: 'Fire Storm', chance: '1.67%' },
            { icon: '⚡', name: 'Electric Chaos', chance: '1.67%' },
            { icon: '🌪️', name: 'Tornado', chance: '1.67%' }
        ],
        sirens: [
            // Common (40% шанс)
            { icon: '🌊', name: 'Wave Token', chance: '13.33%' },
            { icon: '🐚', name: 'Seashell', chance: '13.33%' },
            { icon: '🌊', name: 'Ocean Ripple', chance: '13.33%' },
            // Rare (35% шанс)
            { icon: '🧜', name: 'Mermaid Scale', chance: '11.67%' },
            { icon: '🐟', name: 'Tropical Fish', chance: '11.67%' },
            { icon: '🌊', name: 'Tidal Wave', chance: '11.67%' },
            // Epic (20% шанс)
            { icon: '⚓', name: 'Anchor', chance: '6.67%' },
            { icon: '🏝️', name: 'Island Treasure', chance: '6.67%' },
            { icon: '🌊', name: 'Tsunami', chance: '6.67%' },
            // Legendary (5% шанс)
            { icon: '👑', name: 'Poseidon Crown', chance: '1.67%' },
            { icon: '🔱', name: 'Trident', chance: '1.67%' },
            { icon: '🌊', name: 'Ocean King', chance: '1.67%' }
        ]
    };
    
    // Последние выигрыши
    const recentWins = [
        { icon: '🎁', name: 'NFT #1234', user: 'User1', case: 'genesis' },
        { icon: '💎', name: 'Diamond', user: 'User2', case: 'elite' },
        { icon: '⭐', name: 'Star', user: 'User3', case: 'crypto' },
        { icon: '👑', name: 'Crown', user: 'User4', case: 'elite' },
        { icon: '🎨', name: 'Art NFT', user: 'User5', case: 'onlynft' }
    ];
    
    // Функция для удаления всех нежелательных элементов
    function removeAllUnwantedElements() {
        document.querySelectorAll('form').forEach(el => {
                if (!el.closest('.app-container')) {
                    el.remove();
            }
        });
        
        const unwantedTexts = [
            'Marketplace', 'Above.com', 'Make an Offer', 'First Name', 
            'Surname', 'Submit Offer', 'Terms of Service', 'Buy', 'Sell',
            'Price', 'Offer', 'Contact', 'Email', 'Phone'
        ];
        
        document.querySelectorAll('*').forEach(el => {
            const text = (el.textContent || '').trim();
            // Проверяем что className это строка (для SVG это может быть объект)
            let className = '';
            if (el.className) {
                if (typeof el.className === 'string') {
                    className = el.className.toLowerCase();
                } else if (el.className.baseVal) {
                    // SVG элемент
                    className = el.className.baseVal.toLowerCase();
                } else {
                    className = String(el.className).toLowerCase();
                }
            }
            const id = (el.id || '').toLowerCase();
            
            if (unwantedTexts.some(unwanted => 
                (text.includes(unwanted) || className.includes(unwanted.toLowerCase()) || id.includes(unwanted.toLowerCase())) &&
                !el.closest('.app-container')
            )) {
                if (el.tagName !== 'BODY' && el.tagName !== 'SCRIPT' && el.tagName !== 'HTML') {
                        el.remove();
                }
            }
            
            if ((className.includes('marketplace') || className.includes('offer') || 
                className.includes('form') || className.includes('shop') ||
                id.includes('marketplace') || id.includes('offer') || 
                id.includes('form') || id.includes('shop')) &&
                !el.closest('.app-container')) {
                if (el.tagName !== 'BODY' && el.tagName !== 'SCRIPT' && el.tagName !== 'HTML') {
                    el.remove();
                }
            }
        });
    }
    
    // Обновление баланса
    function updateBalance() {
        try {
            // Защита от отрицательного баланса, нуля и невалидных значений
            if (state.balance <= 0 || isNaN(state.balance) || state.balance === null || state.balance === undefined) {
                // Если баланс стал отрицательным, нулевым или невалидным - устанавливаем начальный
                console.log('Баланс невалидный или 0, сбрасываем на 1000');
                state.balance = 1000;
                localStorage.setItem('balance', '1000');
            }
            
            const balanceEl = document.getElementById('balanceAmount');
            if (balanceEl) {
                balanceEl.textContent = state.balance.toLocaleString() + ' ⭐';
                console.log('Баланс обновлен в UI:', state.balance);
            } else {
                console.warn('Элемент balanceAmount не найден при обновлении баланса');
            }
            localStorage.setItem('balance', state.balance.toString());
            
            // Обновляем кнопку прокрутки если открыта страница кейса
            if (state.currentCase && typeof updateSpinButton === 'function') {
                updateSpinButton();
            }
        } catch (e) {
            console.error('Ошибка в updateBalance:', e);
        }
    }
    
    // Показать меню кошелька
    function showWalletMenu() {
        const modal = document.getElementById('walletModal');
        modal.classList.add('active');
        
        if (navigator.vibrate) {
            navigator.vibrate(50);
        }
    }
    
    // Экспортируем showWalletMenu сразу после определения
    window.showWalletMenu = showWalletMenu;
    
    // Закрыть модальное окно кошелька
    function closeWalletModal() {
        const modal = document.getElementById('walletModal');
        modal.classList.remove('active');
    }
    
    // Пополнение баланса
    function topUpBalance(method) {
        closeWalletModal();
        
        if (navigator.vibrate) {
            navigator.vibrate(50);
        }
        
        let amount = 0;
        switch(method) {
            case 'stars':
                amount = 100;
                break;
            case 'ton':
                amount = 500;
                break;
            case 'gifts':
                amount = 200;
                break;
        }
        
        state.balance += amount;
        updateBalance();
        
        if (tg && tg.sendData) {
            tg.sendData(JSON.stringify({
                action: 'topUp',
                method: method,
                amount: amount
            }));
        }
    }
    
    // Обновление инвентаря
    function updateInventory() {
        const inventoryEl = document.getElementById('inventoryItems');
        if (!inventoryEl) return;
        
        if (state.inventory.length === 0) {
            inventoryEl.innerHTML = `
                <div class="empty-inventory">
                    <div class="empty-icon">📭</div>
                    <p>Ваш инвентарь пуст</p>
                </div>
            `;
        } else {
            inventoryEl.innerHTML = state.inventory.map((item, index) => `
                <div class="inventory-item">
                    <div class="inventory-item-main" data-inventory-index="${index}">
                        <div class="inventory-item-icon">${item.icon}</div>
                        <div class="inventory-item-info">
                            <div class="inventory-item-name">${item.name}</div>
                            <div class="inventory-item-source">Из кейса: ${item.case}</div>
                        </div>
                    </div>
                    <div class="inventory-item-actions">
                        <button class="action-btn withdraw-btn" onclick="withdrawItem(${index})">Вывести</button>
                        <button class="action-btn sell-btn" onclick="sellItem(${index})">Продать</button>
                        <button class="action-btn upgrade-btn" onclick="upgradeItem(${index})">Апгрейд</button>
                    </div>
                </div>
            `).join('');
        }
    }
    
    // Вывести предмет (отправить NFT на кошелек)
    async function withdrawItem(index) {
        const item = state.inventory[index];
        if (navigator.vibrate) {
            navigator.vibrate(50);
        }
        
        // Проверяем, подключен ли кошелек
        if (typeof window.transferNFT !== 'function') {
            if (tg && tg.showAlert) {
                tg.showAlert('Модуль кошелька не загружен. Пожалуйста, обновите страницу.');
            }
            return;
        }
        
        // Проверяем подключение кошелька через wallet.js
        try {
            // Пытаемся отправить NFT
            const nftData = {
                icon: item.icon,
                name: item.name,
                case: item.case,
                timestamp: Date.now(),
                id: 'nft_' + Date.now() + '_' + index
            };
            
            const txHash = await window.transferNFT(nftData);
            
            if (txHash) {
                // Удаляем предмет из инвентаря после успешной отправки
                state.inventory.splice(index, 1);
                localStorage.setItem('inventory', JSON.stringify(state.inventory));
                updateInventory();
                
                // Уведомление через Telegram
                if (tg && tg.showAlert) {
                    tg.showAlert(`NFT "${item.name}" успешно отправлен на ваш кошелек!`);
                }
                
                // Отправляем данные в Telegram
                if (tg && tg.sendData) {
                    tg.sendData(JSON.stringify({
                        action: 'withdraw',
                        itemIndex: index,
                        item: item,
                        txHash: txHash
                    }));
                }
            }
        } catch (error) {
            console.error('Ошибка вывода NFT:', error);
            
            if (tg && tg.showAlert) {
                tg.showAlert('Ошибка вывода NFT: ' + error.message + '\n\nУбедитесь, что кошелек подключен.');
            }
            
            // Показываем модальное окно подключения кошелька
            if (typeof window.showConnectWalletModal === 'function') {
                window.showConnectWalletModal();
            }
        }
    }
    
    // Продать предмет
    function sellItem(index) {
        const item = state.inventory[index];
        if (navigator.vibrate) {
            navigator.vibrate(50);
        }
        
        // Удаляем из инвентаря и добавляем звезды
        const price = Math.floor(Math.random() * 100) + 50; // Случайная цена
        state.balance += price;
        state.inventory.splice(index, 1);
        localStorage.setItem('inventory', JSON.stringify(state.inventory));
        updateInventory();
        updateBalance();
        
        if (tg && tg.sendData) {
            tg.sendData(JSON.stringify({
                action: 'sell',
                itemIndex: index,
                item: item,
                price: price
            }));
        }
    }
    
    // Апгрейд предмета
    function upgradeItem(index) {
        const item = state.inventory[index];
        if (navigator.vibrate) {
            navigator.vibrate(50);
        }
        
        // Здесь будет логика апгрейда
        if (tg && tg.sendData) {
            tg.sendData(JSON.stringify({
                action: 'upgrade',
                itemIndex: index,
                item: item
            }));
        }
        
        // Уведомление через Telegram
        if (tg && tg.showAlert) {
            tg.showAlert(`Апгрейд предмета: ${item.name}`);
        }
    }
    
    
    // Полосочка с выигрышами
    function updateWinsBar() {
        const winsTrack = document.getElementById('winsTrack');
        if (!winsTrack) return;
        
        winsTrack.innerHTML = recentWins.map(win => `
            <div class="win-item" onclick="goToWin('${win.case}')">
                <span class="win-item-icon">${win.icon}</span>
                <span>${win.user} выиграл ${win.name}</span>
            </div>
        `).join('');
    }
    
    // Переход к выигрышу
    function goToWin(caseType) {
        if (caseType) {
            openCasePage(caseType);
        }
    }
    
    // Добавить новый выигрыш в полосочку
    function addWinToBar(win) {
        recentWins.unshift(win);
        if (recentWins.length > 10) {
            recentWins.pop();
        }
        updateWinsBar();
    }
    
    // Переключение между секциями
    function switchSection(sectionName) {
        // Экспортируем сразу после определения
        window.switchSection = switchSection;
        document.querySelectorAll('.section').forEach(section => {
            section.classList.remove('active');
        });
        
        document.querySelectorAll('.nav-item').forEach(item => {
            item.classList.remove('active');
        });
        
        // Если это страница кейса, не ищем по шаблону
        let section;
        if (sectionName === 'casePageSection') {
            section = document.getElementById('casePageSection');
        } else {
            section = document.getElementById(`${sectionName}Section`);
        }
        
        if (section) {
            section.classList.add('active');
        } else {
            console.warn('switchSection: section not found for', sectionName);
        }
        
        // Активируем навигацию только для основных секций
        if (sectionName !== 'casePageSection') {
        const navItem = document.querySelector(`[data-section="${sectionName}"]`);
        if (navItem) {
            navItem.classList.add('active');
            }
        }
        
        state.currentSection = sectionName;
        if (sectionName !== 'casePageSection') {
        localStorage.setItem('lastSection', sectionName);
        }
        
        // Если переключились на лесенку - проверяем состояние игры
        if (sectionName === 'ladder') {
            checkLadderGameState();
            // Инициализируем анимацию дракона при переключении на секцию
            setTimeout(function() {
                if (typeof initDragonAnimation === 'function' && !dragonAnimation.isActive) {
                    initDragonAnimation();
                }
            }, 300);
        }
        
        // Если переключились на битвы - инициализируем игру
        if (sectionName === 'battles') {
            setTimeout(function() {
                if (typeof initBattlesGame === 'function') {
                    initBattlesGame();
                }
            }, 300);
        }

        // Если открыли отдельную игру Dice - запускаем её цикл и выбор числа
        if (sectionName === 'battlesDice') {
            setTimeout(function() {
                if (typeof initDiceGame === 'function') {
                    initDiceGame();
                }
                if (typeof initDiceChooseHandlers === 'function') {
                    initDiceChooseHandlers();
                }
            }, 200);
        }
        
        if (navigator.vibrate) {
            navigator.vibrate(50);
        }
    }
    
    // Проверка состояния игры лесенки при входе
    function checkLadderGameState() {
        // При каждом входе в лесенку аккуратно сбрасываем "подвисшие" состояния,
        // чтобы после долгого AFK не было сломанных таймеров/моментальных взрывов.
        
        // Очищаем все интервалы игры
        if (ladderGame.gameLoop) {
            clearInterval(ladderGame.gameLoop);
            ladderGame.gameLoop = null;
        }
        if (ladderGame.timeLoop) {
            clearInterval(ladderGame.timeLoop);
            ladderGame.timeLoop = null;
        }
        if (ladderGame.autoStartInterval) {
            clearInterval(ladderGame.autoStartInterval);
            ladderGame.autoStartInterval = null;
        }
        
        // Сбрасываем состояние
        ladderGame.isPlaying = false;
        ladderGame.stopped = true;
        ladderGame.multiplier = 0.00;
        ladderGame.timeElapsed = 0;
        
        // Прячем ракету до начала следующей игры
        const rocketEl = document.getElementById('ladderRocket');
        if (rocketEl) {
            rocketEl.style.display = 'none';
            rocketEl.classList.remove('rocket-fall');
        }
        
        // Показываем игровое поле и поле ввода
        const betSelection = document.getElementById('ladderBetSelection');
        const gameField = document.getElementById('ladderGameField');
        const result = document.getElementById('ladderResult');
        const countdown = document.getElementById('ladderCountdown');
        const explosion = document.getElementById('ladderExplosion');
        
        if (gameField) gameField.style.display = 'block';
        if (betSelection) betSelection.style.display = 'block';
        if (result) result.style.display = 'none';
        if (countdown) countdown.style.display = 'none';
        if (explosion) explosion.style.display = 'none';
        
        // Создаем красивый фон
        createLadderPatterns();
        
        // Устанавливаем фоновое изображение
        updateLadderBackground();

        // Если никто не играет и нет активного отсчёта — показываем демо-игру,
        // чтобы новый пользователь сразу видел живую ракету и текущий множитель.
        const hasCountdown =
            countdown && countdown.style.display !== 'none' && countdown.style.display !== '';
        if (!ladderGame.isPlaying && !hasCountdown) {
            if (typeof startLadderGameDemo === 'function') {
                startLadderGameDemo();
            }
        }
    }
    
    // Открыть страницу кейса
    function openCasePage(caseType) {
        state.currentCase = caseType;
        
        // Переключаемся на страницу кейса
        switchSection('casePageSection');
        
        // Обновляем информацию о кейсе
        const caseNames = {
            free: 'Free case',
            newyear: 'NewYear case',
            crypto: 'Crypto case',
            onlynft: 'ONLY NFT case',
            sweet: 'Sweet case',
            golden: 'Golden case',
            lucky: 'Lucky case',
            techno: 'Techno case',
            silver: 'Silver case',
            minecraft: 'Minecraft case',
            business: 'Business case',
            mystic: 'Mystic case',
            crazy: 'Crazy case',
            sirens: 'Sirens case',
            genesis: 'Genesis case',
            elite: 'Elite case'
        };
        
        const caseIcons = {
            free: '📦',
            newyear: '🎄',
            crypto: '₿',
            onlynft: '🎨',
            sweet: '🍬',
            golden: '✨',
            lucky: '🍀',
            techno: '🎵',
            silver: '🥈',
            minecraft: '⛏️',
            business: '💼',
            mystic: '🔮',
            crazy: '🤪',
            sirens: '🌊',
            genesis: '⭐',
            elite: '👑'
        };
        
        document.getElementById('casePageIcon').textContent = caseIcons[caseType];
        document.getElementById('casePageTitle').textContent = caseNames[caseType];
        
        const price = casePrices[caseType];
        document.getElementById('casePagePrice').textContent = price === 0 ? 'Бесплатно' : price + ' ⭐';
        
        // Обновляем список подарков
        const rewards = caseRewards[caseType] || [];
        const rewardsList = document.getElementById('rewardsList');
        rewardsList.innerHTML = rewards.map(reward => `
            <div class="reward-item">
                <div class="reward-icon">${reward.icon}</div>
                <div class="reward-name">${reward.name}</div>
                <div class="reward-chance">${reward.chance}</div>
            </div>
        `).join('');
        
        // Инициализируем линию прокрутки (показываем все подарки)
        const spinnerItems = document.getElementById('caseSpinnerItems');
        if (spinnerItems) {
            const allRewards = [];
            for (let i = 0; i < 3; i++) {
                allRewards.push(...rewards);
            }
            
            spinnerItems.innerHTML = allRewards.map((reward, index) => `
                <div class="spinner-line-item" data-index="${index}">
                    <div class="spinner-line-icon">${reward.icon}</div>
                    <div class="spinner-line-name">${reward.name}</div>
                </div>
            `).join('');
            
            spinnerItems.style.transition = 'none';
            spinnerItems.style.transform = 'translateX(0)';
        }
        
        // Обновляем кнопку прокрутки после небольшой задержки
        setTimeout(() => {
            updateSpinButton();
        }, 100);
    }
    
    // Обновить кнопку прокрутки
    function updateSpinButton() {
        const spinBtn = document.getElementById('spinBtn');
        const spinBtnText = spinBtn.querySelector('.spin-btn-text');
        
        if (state.currentCase === 'free') {
            const now = Date.now();
            const timeSinceLastFree = now - state.lastFreeCaseTime;
            const hours24 = 24 * 60 * 60 * 1000;
            
            if (timeSinceLastFree < hours24) {
                const hoursLeft = Math.floor((hours24 - timeSinceLastFree) / (60 * 60 * 1000));
                const minutesLeft = Math.floor(((hours24 - timeSinceLastFree) % (60 * 60 * 1000)) / (60 * 1000));
                spinBtn.disabled = true;
                spinBtnText.textContent = `Доступно через ${hoursLeft}ч ${minutesLeft}м`;
            } else {
                spinBtn.disabled = false;
                spinBtnText.textContent = 'Прокрутить';
            }
        } else {
            const price = casePrices[state.currentCase];
            if (state.balance < price) {
                spinBtn.disabled = true;
                spinBtnText.textContent = 'Недостаточно звезд';
            } else {
                spinBtn.disabled = false;
                spinBtnText.textContent = 'Прокрутить';
            }
        }
    }
    
    // Вернуться к кейсам
    function backToCases() {
        switchSection('cases');
        state.currentCase = null;
    }
    
    // Прокрутить кейс
    function spinCase() {
        if (!state.currentCase) return;
        
        const caseType = state.currentCase;
        const price = casePrices[caseType];
        
        // Проверка для бесплатного кейса
        if (caseType === 'free') {
            const now = Date.now();
            const timeSinceLastFree = now - state.lastFreeCaseTime;
            const hours24 = 24 * 60 * 60 * 1000;
            
            if (timeSinceLastFree < hours24) {
                const hoursLeft = Math.floor((hours24 - timeSinceLastFree) / (60 * 60 * 1000));
                const minutesLeft = Math.floor(((hours24 - timeSinceLastFree) % (60 * 60 * 1000)) / (60 * 1000));
                const spinBtnText = spinBtn.querySelector('.spin-btn-text');
                spinBtnText.textContent = `Доступно через ${hoursLeft}ч ${minutesLeft}м`;
                return;
            }
            
            state.lastFreeCaseTime = now;
            localStorage.setItem('lastFreeCaseTime', now.toString());
        } else {
            // Проверка баланса
            if (state.balance < price) {
                const spinBtnText = spinBtn.querySelector('.spin-btn-text');
                spinBtnText.textContent = 'Недостаточно звезд';
                setTimeout(() => {
                    updateSpinButton();
                }, 2000);
                return;
            }
            
            // Списываем баланс
            state.balance -= price;
            updateBalance();
        }
        
        // Вибрация
        if (navigator.vibrate) {
            navigator.vibrate(100);
        }
        
        // Блокируем кнопку
        const spinBtn = document.getElementById('spinBtn');
        spinBtn.disabled = true;
        
        // Получаем контейнер для прокрутки
        const spinnerLine = document.getElementById('caseSpinnerLine');
        const spinnerItems = document.getElementById('caseSpinnerItems');
        
        // Получаем все подарки из кейса
        const rewards = caseRewards[caseType] || [];
        
        // Выбираем случайный выигрыш
        const randomIndex = Math.floor(Math.random() * rewards.length);
        const selectedReward = rewards[randomIndex];
        
        // Создаем элементы для прокрутки - дублируем подарки много раз для эффекта прокрутки
        const rewardsForSpin = [];
        // Добавляем подарки несколько раз для видимой прокрутки
        for (let i = 0; i < 25; i++) {
            rewardsForSpin.push(...rewards);
        }
        
        // Вставляем выбранный подарок (не в самый конец, а где-то в середине последней части)
        const insertPosition = rewardsForSpin.length - Math.floor(rewards.length * 0.3);
        rewardsForSpin.splice(insertPosition, 0, selectedReward);
        
        // Добавляем еще подарки ПОСЛЕ выбранного для азарта (чтобы казалось, что могло остановиться дальше)
        const additionalRewards = Math.floor(Math.random() * 5) + 3; // 3-7 подарков после
        for (let i = 0; i < additionalRewards; i++) {
            const randomReward = rewards[Math.floor(Math.random() * rewards.length)];
            rewardsForSpin.push(randomReward);
        }
        
        spinnerItems.innerHTML = rewardsForSpin.map((reward, index) => `
            <div class="spinner-line-item" data-index="${index}">
                <div class="spinner-line-icon">${reward.icon}</div>
                <div class="spinner-line-name">${reward.name}</div>
            </div>
        `).join('');
        
        // Вычисляем позицию для остановки (на выбранном подарке)
        const itemWidth = 120; // Ширина одного элемента
        const containerWidth = spinnerLine.offsetWidth || 400;
        const centerOffset = containerWidth / 2 - itemWidth / 2; // Центрируем подарок
        const targetPosition = insertPosition * itemWidth - centerOffset;
        
        // Устанавливаем начальную позицию (подарки видны справа)
        spinnerItems.style.transition = 'none';
        spinnerItems.style.transform = 'translateX(0)';
        
        // Принудительный reflow для применения начальной позиции
        spinnerItems.offsetHeight;
        
        // Азартная прокрутка с сильным замедлением в конце
        setTimeout(() => {
            // Одна плавная анимация с очень медленным замедлением в конце
            // cubic-bezier(0.1, 0.1, 0.1, 1) - очень медленное замедление в конце
            spinnerItems.style.transition = 'transform 5s cubic-bezier(0.1, 0.1, 0.1, 1)';
            spinnerItems.style.transform = `translateX(-${targetPosition}px)`;
        }, 100);
        
        // Останавливаем через 5.2 секунды (5s + небольшая задержка)
        setTimeout(() => {
            // Выделяем выигранный подарок
            const selectedItem = spinnerItems.querySelector(`[data-index="${insertPosition}"]`);
            if (selectedItem) {
                selectedItem.classList.add('spinner-item-won');
            }
            
            // Добавляем в инвентарь
            state.inventory.push({
                icon: selectedReward.icon,
                name: selectedReward.name,
                case: caseType
            });
            localStorage.setItem('inventory', JSON.stringify(state.inventory));
            updateInventory();
            
            // Добавляем в полосочку выигрышей
            const user = tg.initDataUnsafe?.user?.first_name || 'Вы';
            addWinToBar({
                icon: selectedReward.icon,
                name: selectedReward.name,
                user: user,
                case: caseType
            });
            
            // Разблокируем кнопку
            spinBtn.disabled = false;
            updateSpinButton();
            
            // Вибрация успеха
            if (navigator.vibrate) {
                navigator.vibrate([100, 50, 100, 50, 200]);
            }
        }, 5200);
        
        // Отправляем данные в Telegram
        if (tg && tg.sendData) {
            tg.sendData(JSON.stringify({
                action: 'openCase',
                caseType: caseType,
                price: price
            }));
        }
    }
    
    // Закрыть модальное окно кейса
    function closeCaseModal() {
        const modal = document.getElementById('caseModal');
        modal.classList.remove('active');
        
        if (navigator.vibrate) {
            navigator.vibrate(50);
        }
    }
    
    // Состояние апгрейда
    const upgradeState = {
        selectedItems: [null, null, null],
        targetItem: null,
        currentSlot: null
    };
    
    // Выбор предмета для слота апгрейда
    function selectUpgradeItem(slotIndex) {
        // Если предмет уже выбран, убираем его
        if (upgradeState.selectedItems[slotIndex] !== null) {
            upgradeState.selectedItems[slotIndex] = null;
            const slotEl = document.getElementById(`slot${slotIndex}`);
            slotEl.innerHTML = '<div class="slot-placeholder">+</div>';
            updateUpgradeWheel();
            checkUpgradeReady();
            return;
        }
        
        upgradeState.currentSlot = slotIndex;
        showItemSelectModal('slot');
    }
    
    // Выбор целевого предмета
    function selectTargetItem() {
        // Если предмет уже выбран, убираем его
        if (upgradeState.targetItem !== null) {
            upgradeState.targetItem = null;
            const targetSlot = document.getElementById('targetSlot');
            targetSlot.innerHTML = '<div class="slot-placeholder">Выберите подарок</div>';
            updateUpgradeWheel();
            checkUpgradeReady();
            return;
        }
        
        upgradeState.currentSlot = 'target';
        showItemSelectModal('target');
    }
    
    // Показать модальное окно выбора предмета
    function showItemSelectModal(type) {
        const modal = document.getElementById('itemSelectModal');
        const list = document.getElementById('itemSelectList');
        
        if (type === 'slot') {
            // Для слотов - только из инвентаря
        if (state.inventory.length === 0) {
            if (tg && tg.showAlert) {
                tg.showAlert('Ваш инвентарь пуст!');
            }
            return;
        }
            
            list.innerHTML = state.inventory.map((item, index) => {
                // Проверяем, не выбран ли уже этот предмет
                const isSelected = upgradeState.selectedItems.some(selected => 
                    selected && selected.icon === item.icon && selected.name === item.name
                );
                
                return `
                    <div class="item-select-item ${isSelected ? 'item-selected' : ''}" onclick="confirmItemSelection(${index}, '${type}')">
                        <div class="item-select-icon">${item.icon}</div>
                        <div class="item-select-name">${item.name}</div>
                        ${isSelected ? '<div class="item-selected-badge">Выбрано</div>' : ''}
                    </div>
                `;
            }).join('');
        } else if (type === 'target') {
            // Для целевого подарка - все подарки из всех кейсов
            const allRewards = [];
            Object.keys(caseRewards).forEach(caseType => {
                caseRewards[caseType].forEach(reward => {
                    // Проверяем, нет ли уже такого подарка
                    if (!allRewards.some(r => r.icon === reward.icon && r.name === reward.name)) {
                        allRewards.push(reward);
                    }
                });
            });
            
            list.innerHTML = allRewards.map((reward, index) => `
                <div class="item-select-item" onclick="confirmTargetSelection(${index}, '${type}')">
                    <div class="item-select-icon">${reward.icon}</div>
                    <div class="item-select-name">${reward.name}</div>
                </div>
            `).join('');
            
            // Сохраняем список всех подарков для использования
            window.allRewardsList = allRewards;
        }
        
        modal.classList.add('active');
    }
    
    // Подтвердить выбор предмета для слота
    function confirmItemSelection(itemIndex, type) {
        const item = state.inventory[itemIndex];
        const modal = document.getElementById('itemSelectModal');
        modal.classList.remove('active');
        
        const slotIndex = upgradeState.currentSlot;
        upgradeState.selectedItems[slotIndex] = item;
        
        const slotEl = document.getElementById(`slot${slotIndex}`);
        slotEl.innerHTML = `
            <div class="slot-item">
                <div class="slot-item-icon">${item.icon}</div>
                <div class="slot-item-name">${item.name}</div>
            </div>
        `;
        
        updateUpgradeWheel();
        checkUpgradeReady();
    }
    
    // Подтвердить выбор целевого подарка
    function confirmTargetSelection(itemIndex, type) {
        const allRewards = window.allRewardsList || [];
        const item = allRewards[itemIndex];
        const modal = document.getElementById('itemSelectModal');
        modal.classList.remove('active');
        
        upgradeState.targetItem = item;
        
        const targetSlot = document.getElementById('targetSlot');
        targetSlot.innerHTML = `
            <div class="slot-item">
                <div class="slot-item-icon">${item.icon}</div>
                <div class="slot-item-name">${item.name}</div>
            </div>
        `;
        
        updateUpgradeWheel();
        checkUpgradeReady();
    }
    
    // Закрыть модальное окно выбора предмета
    function closeItemSelectModal() {
        const modal = document.getElementById('itemSelectModal');
        modal.classList.remove('active');
    }
    
    // Обновить колесо шансов
    function updateUpgradeWheel() {
        const selectedCount = upgradeState.selectedItems.filter(item => item !== null).length;
        const hasTarget = upgradeState.targetItem !== null;
        
        if (selectedCount === 0 || !hasTarget) {
            document.getElementById('wheelChance').textContent = '0%';
            updateWheelVisual(0);
            return;
        }
        
        // Расчет шанса: базовый шанс зависит от количества предметов
        let baseChance = 0;
        if (selectedCount === 1) baseChance = 10;
        else if (selectedCount === 2) baseChance = 25;
        else if (selectedCount === 3) baseChance = 45;
        
        // Добавляем случайную вариацию с десятичными
        const variation = Math.random() * 30; // 0-30
        const chance = baseChance + variation;
        const finalChance = Math.min(chance, 99.9);
        
        // Округляем до 1 знака после запятой
        const roundedChance = Math.round(finalChance * 10) / 10;
        
        document.getElementById('wheelChance').textContent = roundedChance.toFixed(1) + '%';
        
        // Обновляем колесо визуально
        updateWheelVisual(roundedChance);
    }
    
    // Обновить визуал колеса
    function updateWheelVisual(chance) {
        const wheel = document.getElementById('wheelContent');
        const winPercent = chance;
        const winDegrees = winPercent * 3.6;
        
        // Создаем круговую диаграмму
        wheel.innerHTML = '';
        
        // Создаем один круг с двумя секторами
        const wheelCircle = document.createElement('div');
        wheelCircle.className = 'wheel-circle';
        wheelCircle.style.width = '100%';
        wheelCircle.style.height = '100%';
        wheelCircle.style.borderRadius = '50%';
        wheelCircle.style.position = 'absolute';
        wheelCircle.style.top = '0';
        wheelCircle.style.left = '0';
        
        // Создаем градиент с зеленым и красным
        if (winPercent > 0) {
            wheelCircle.style.background = `conic-gradient(
                from 0deg,
                #4ade80 0deg ${winDegrees}deg,
                #f87171 ${winDegrees}deg 360deg
            )`;
        } else {
            wheelCircle.style.background = '#f87171';
        }
        
        wheel.appendChild(wheelCircle);
        
        // Центральный круг (чтобы было видно границу)
        const centerCircle = document.createElement('div');
        centerCircle.style.width = '60%';
        centerCircle.style.height = '60%';
        centerCircle.style.borderRadius = '50%';
        centerCircle.style.background = '#1a1a1a';
        centerCircle.style.position = 'absolute';
        centerCircle.style.top = '50%';
        centerCircle.style.left = '50%';
        centerCircle.style.transform = 'translate(-50%, -50%)';
        centerCircle.style.border = '2px solid rgba(255, 255, 255, 0.2)';
        centerCircle.style.zIndex = '10';
        wheel.appendChild(centerCircle);
    }
    
    // Проверить готовность к апгрейду
    function checkUpgradeReady() {
        const selectedCount = upgradeState.selectedItems.filter(item => item !== null).length;
        const hasTarget = upgradeState.targetItem !== null;
        const spinBtn = document.getElementById('upgradeSpinBtn');
        
        if (selectedCount > 0 && hasTarget) {
            spinBtn.disabled = false;
        } else {
            spinBtn.disabled = true;
        }
    }
    
    // Прокрутить апгрейд
    function spinUpgrade() {
        const selectedCount = upgradeState.selectedItems.filter(item => item !== null).length;
        if (selectedCount === 0 || !upgradeState.targetItem) {
            return;
        }
        
        // Вибрация
        if (navigator.vibrate) {
            navigator.vibrate(100);
        }
        
        // Расчет шанса (тот же, что показывается на колесе)
        let baseChance = 0;
        if (selectedCount === 1) baseChance = 10;
        else if (selectedCount === 2) baseChance = 25;
        else if (selectedCount === 3) baseChance = 45;
        
        const variation = Math.random() * 30;
        const chance = baseChance + variation;
        const finalChance = Math.min(chance, 99.9);
        
        // Определяем результат ДО анимации
        const isWin = Math.random() * 100 < finalChance;
        
        // Анимация вращения кружка вокруг колеса
        const pointer = document.querySelector('.wheel-pointer');
        const spinCount = 5 + Math.random() * 3; // 5-8 оборотов
        
        // Вычисляем финальный угол так, чтобы кружок остановился на нужном секторе
        let finalAngle;
        if (isWin) {
            // Останавливаемся на зеленом секторе (случайная позиция в зеленой зоне)
            const winAngle = (finalChance / 100) * 360;
            finalAngle = (360 * spinCount) + (Math.random() * winAngle);
        } else {
            // Останавливаемся на красном секторе (случайная позиция в красной зоне)
            const winAngle = (finalChance / 100) * 360;
            const loseAngle = 360 - winAngle;
            finalAngle = (360 * spinCount) + winAngle + (Math.random() * loseAngle);
        }
        
        pointer.style.transition = 'transform 3s cubic-bezier(0.25, 0.1, 0.25, 1)';
        pointer.style.transformOrigin = '25px calc(140px + 25px)';
        pointer.style.transform = `rotate(${finalAngle}deg)`;
        
        setTimeout(() => {
            // Удаляем использованные предметы из инвентаря
            upgradeState.selectedItems.forEach(item => {
                if (item) {
                    const index = state.inventory.findIndex(invItem => 
                        invItem.icon === item.icon && invItem.name === item.name
                    );
                    if (index !== -1) {
                        state.inventory.splice(index, 1);
                    }
                }
            });
            
            if (isWin) {
                // Добавляем целевой предмет
                state.inventory.push({
                    icon: upgradeState.targetItem.icon,
                    name: upgradeState.targetItem.name,
                    case: 'upgrade'
                });
            }
            
            localStorage.setItem('inventory', JSON.stringify(state.inventory));
            updateInventory();
            
            // Показываем результат
            showUpgradeResult(isWin);
            
            // Сбрасываем состояние
            resetUpgradeState();
            
            // Вибрация
            if (navigator.vibrate) {
                navigator.vibrate(isWin ? [100, 50, 100, 50, 200] : [200, 100, 200]);
            }
        }, 3000);
    }
    
    // Показать результат апгрейда
    function showUpgradeResult(isWin) {
        const modal = document.getElementById('upgradeResultModal');
        const content = document.getElementById('upgradeResultContent');
        const title = document.getElementById('upgradeResultTitle');
        
        if (isWin) {
            title.textContent = 'Победа!';
            content.innerHTML = `
                <div class="upgrade-result-icon">✅</div>
                <div class="upgrade-result-text upgrade-result-success">
                    Вы получили: ${upgradeState.targetItem.icon} ${upgradeState.targetItem.name}
                </div>
            `;
        } else {
            title.textContent = 'Проигрыш';
            content.innerHTML = `
                <div class="upgrade-result-icon">❌</div>
                <div class="upgrade-result-text upgrade-result-fail">
                    Предметы потеряны
                </div>
            `;
        }
        
        modal.classList.add('active');
    }
    
    // Закрыть модальное окно результата
    function closeUpgradeResultModal() {
        const modal = document.getElementById('upgradeResultModal');
        modal.classList.remove('active');
    }
    
    // Сбросить состояние апгрейда
    function resetUpgradeState() {
        upgradeState.selectedItems = [null, null, null];
        upgradeState.targetItem = null;
        
        // Очищаем слоты
        for (let i = 0; i < 3; i++) {
            const slotEl = document.getElementById(`slot${i}`);
            slotEl.innerHTML = '<div class="slot-placeholder">+</div>';
        }
        
        const targetSlot = document.getElementById('targetSlot');
        targetSlot.innerHTML = '<div class="slot-placeholder">Выберите подарок</div>';
        
        document.getElementById('wheelChance').textContent = '0%';
        document.getElementById('upgradeSpinBtn').disabled = true;
        
            // Сбрасываем кружок
            const pointer = document.querySelector('.wheel-pointer');
            pointer.style.transition = 'none';
            pointer.style.transform = 'rotate(0deg)';
            pointer.style.transformOrigin = '25px calc(140px + 25px)';
            setTimeout(() => {
                pointer.style.transition = '';
            }, 50);
    }
    
    // Экспортируем функции СРАЗУ после их определения
    // Это критически важно для работы onclick обработчиков
    console.log('Экспорт основных функций...');
    try {
        if (typeof switchSection === 'function') {
    window.switchSection = switchSection;
            console.log('✓ switchSection экспортирована');
        }
        if (typeof openCasePage === 'function') {
            window.openCasePage = openCasePage;
        }
        if (typeof showWalletMenu === 'function') {
            window.showWalletMenu = showWalletMenu;
            console.log('✓ showWalletMenu экспортирована');
        }
        if (typeof closeWalletModal === 'function') {
            window.closeWalletModal = closeWalletModal;
        }
        if (typeof topUpBalance === 'function') {
            window.topUpBalance = topUpBalance;
        }
        if (typeof goToWin === 'function') {
            window.goToWin = goToWin;
        }
        if (typeof backToCases === 'function') {
            window.backToCases = backToCases;
        }
        if (typeof spinCase === 'function') {
            window.spinCase = spinCase;
        }
        if (typeof closeCaseModal === 'function') {
            window.closeCaseModal = closeCaseModal;
        }
        if (typeof withdrawItem === 'function') {
            window.withdrawItem = withdrawItem;
        }
        if (typeof sellItem === 'function') {
            window.sellItem = sellItem;
        }
        if (typeof upgradeItem === 'function') {
            window.upgradeItem = upgradeItem;
        }
        if (typeof selectUpgradeItem === 'function') {
            window.selectUpgradeItem = selectUpgradeItem;
        }
        if (typeof selectTargetItem === 'function') {
            window.selectTargetItem = selectTargetItem;
        }
        if (typeof confirmItemSelection === 'function') {
            window.confirmItemSelection = confirmItemSelection;
        }
        if (typeof confirmTargetSelection === 'function') {
            window.confirmTargetSelection = confirmTargetSelection;
        }
        if (typeof closeItemSelectModal === 'function') {
            window.closeItemSelectModal = closeItemSelectModal;
        }
        if (typeof spinUpgrade === 'function') {
            window.spinUpgrade = spinUpgrade;
        }
        if (typeof closeUpgradeResultModal === 'function') {
            window.closeUpgradeResultModal = closeUpgradeResultModal;
        }
        console.log('Основные функции экспортированы');
    } catch (e) {
        console.error('Ошибка экспорта функций:', e);
    }
    
    // Игра Динозаврик
    const birdGame = {
        isPlaying: false,
        isGameOver: false,
        score: 0,
        bestScore: parseInt(localStorage.getItem('birdBestScore')) || 0,
        dinoY: 0,
        dinoVelocity: 0,
        gravity: 0.6, // Уменьшена гравитация (было 0.8)
        jumpPower: -18, // Увеличена сила прыжка (было -15)
        isJumping: false,
        obstacles: [],
        obstacleSpeed: 3, // Уменьшена начальная скорость (было 4)
        obstacleSpawnInterval: 2500, // Увеличен интервал между препятствиями (было 1500)
        lastObstacleTime: 0,
        gameLoop: null,
        gameStartTime: 0,
        currentPrice: 0
    };
    
    // Инициализация игры Птица
    function initBirdGame() {
        const bestScoreEl = document.getElementById('birdBest');
        if (bestScoreEl) {
            bestScoreEl.textContent = birdGame.bestScore;
        }
        
        const canvas = document.getElementById('birdGameCanvas');
        const jumpBtn = document.getElementById('birdJumpBtn');
        
        if (canvas && jumpBtn) {
            canvas.addEventListener('click', jumpDino);
            jumpBtn.addEventListener('click', jumpDino);
            
            // Поддержка клавиатуры
            document.addEventListener('keydown', (e) => {
                if ((e.code === 'Space' || e.code === 'ArrowUp') && birdGame.isPlaying) {
                    e.preventDefault();
                    jumpDino();
                }
            });
        }
    }
    
    // Начать игру с оплатой
    function startBirdGameWithPrice(price) {
        // Проверка баланса
        if (state.balance < price) {
            if (tg && tg.showAlert) {
                tg.showAlert('Недостаточно звезд!');
            }
            return;
        }
        
        // Списываем баланс
        state.balance -= price;
        updateBalance();
        birdGame.currentPrice = price;
        
        // Скрываем выбор сложности
        const difficulty = document.getElementById('birdDifficulty');
        const canvas = document.getElementById('birdGameCanvas');
        const controls = document.getElementById('birdControls');
        const startScreen = document.getElementById('birdStartScreen');
        
        if (difficulty) difficulty.style.display = 'none';
        if (canvas) canvas.style.display = 'block';
        if (controls) controls.style.display = 'block';
        if (startScreen) startScreen.style.display = 'none';
        
        // Показываем обратный отсчет
        startCountdown();
    }
    
    // Обратный отсчет
    function startCountdown() {
        const countdown = document.getElementById('birdCountdown');
        const countdownNumber = document.getElementById('countdownNumber');
        const startScreen = document.getElementById('birdStartScreen');
        const gameOver = document.getElementById('birdGameOver');
        
        if (!countdown || !countdownNumber) return;
        
        // Показываем обратный отсчет
        countdown.style.display = 'flex';
        if (startScreen) startScreen.style.display = 'none';
        if (gameOver) gameOver.style.display = 'none';
        
        let count = 5;
        countdownNumber.textContent = count;
        
        // Вибрация при начале отсчета
        if (navigator.vibrate) {
            navigator.vibrate(100);
        }
        
        const countdownInterval = setInterval(() => {
            count--;
            if (count > 0) {
                countdownNumber.textContent = count;
                if (navigator.vibrate) {
                    navigator.vibrate(50);
                }
            } else {
                clearInterval(countdownInterval);
                countdown.style.display = 'none';
                // Вибрация при старте игры
                if (navigator.vibrate) {
                    navigator.vibrate([100, 50, 200]);
                }
                startBirdGame();
            }
        }, 1000);
    }
    
    // Прыжок динозаврика
    function jumpDino() {
        // Прыгаем только если игра идет и не закончена
        if (!birdGame.isPlaying || birdGame.isGameOver) {
            return;
        }
        
        // Прыгаем только если на земле или почти на земле (dinoY >= -10) - более мягкое ограничение
        if (birdGame.dinoY < -10) {
            return;
        }
        
        birdGame.dinoVelocity = birdGame.jumpPower;
        birdGame.isJumping = true;
        const dino = document.getElementById('dino');
        if (dino) {
            dino.classList.add('jumping');
            dino.classList.remove('running');
        }
        
        if (navigator.vibrate) {
            navigator.vibrate(50);
        }
    }
    
    // Начать игру
    function startBirdGame() {
        birdGame.isPlaying = true;
        birdGame.isGameOver = false;
        birdGame.score = 0;
        birdGame.dinoY = 0;
        birdGame.dinoVelocity = 0;
        birdGame.isJumping = false;
        birdGame.obstacles = [];
        birdGame.lastObstacleTime = Date.now();
        birdGame.gameStartTime = Date.now();
        
        const startScreen = document.getElementById('birdStartScreen');
        const gameOver = document.getElementById('birdGameOver');
        const dino = document.getElementById('dino');
        const obstaclesContainer = document.getElementById('obstaclesContainer');
        const jumpBtn = document.getElementById('birdJumpBtn');
        
        if (startScreen) startScreen.style.display = 'none';
        if (gameOver) gameOver.style.display = 'none';
        if (obstaclesContainer) obstaclesContainer.innerHTML = '';
        if (jumpBtn) jumpBtn.disabled = false;
        if (dino) {
            dino.classList.add('running');
            dino.classList.remove('jumping');
        }
        
        updateBirdScore();
        updateDinoPosition();
        
        birdGame.gameLoop = setInterval(updateBirdGame, 16); // ~60 FPS
    }
    
    // Обновление игры
    function updateBirdGame() {
        if (!birdGame.isPlaying || birdGame.isGameOver) return;
        
        // Физика динозаврика
        birdGame.dinoVelocity += birdGame.gravity;
        birdGame.dinoY += birdGame.dinoVelocity;
        
        // Ограничения - динозаврик на земле (dinoY не может быть больше 0, отрицательные значения = вверх)
        if (birdGame.dinoY > 0) {
            birdGame.dinoY = 0;
            birdGame.dinoVelocity = 0;
            birdGame.isJumping = false;
            const dino = document.getElementById('dino');
            if (dino) {
                dino.classList.remove('jumping');
                dino.classList.add('running');
            }
        }
        
        updateDinoPosition();
        
        // Создание препятствий - увеличиваем частоту появления
        const now = Date.now();
        // Ускоряем появление препятствий со временем
        const timeElapsed = now - birdGame.gameStartTime;
        
        // Не создаем препятствия в первые 3 секунды игры (увеличено с 2)
        if (timeElapsed > 3000) {
            const speedMultiplier = 1 + (timeElapsed / 60000); // Ускоряем каждые 60 секунд (было 30)
            const currentInterval = birdGame.obstacleSpawnInterval / speedMultiplier;
            
            if (now - birdGame.lastObstacleTime > currentInterval) {
                createObstacle();
                birdGame.lastObstacleTime = now;
            }
        }
        
        // Движение препятствий - ускоряем со временем (медленнее)
        const speedMultiplier = 1 + (timeElapsed / 40000); // Ускоряем каждые 40 секунд (было 20)
        birdGame.obstacleSpeed = 3 * speedMultiplier; // Начальная скорость 3 (было 4)
        
        moveObstacles();
        
        // Проверка столкновений
        checkCollisions();
        
        // Увеличиваем счет
        birdGame.score = Math.floor((Date.now() - birdGame.gameStartTime) / 100);
        updateBirdScore();
    }
    
    // Обновить позицию динозаврика
    function updateDinoPosition() {
        const dino = document.getElementById('dino');
        if (dino) {
            // dinoY отрицательный вверх, положительный вниз, но мы ограничиваем его 0
            // translateY с отрицательным значением поднимает элемент вверх
            dino.style.transform = `translateY(${birdGame.dinoY}px)`;
            dino.style.transition = 'transform 0.1s ease';
        }
    }
    
    // Создать препятствие
    function createObstacle() {
        const obstaclesContainer = document.getElementById('obstaclesContainer');
        if (!obstaclesContainer) return;
        
        // Случайно выбираем тип препятствия (кактус или птица)
        const isBird = Math.random() > 0.6; // 40% шанс на птицу
        
        const obstacle = document.createElement('div');
        obstacle.className = `obstacle ${isBird ? 'bird' : 'cactus'}`;
        obstacle.textContent = isBird ? '🦅' : '🌵';
        obstacle.style.left = '100%';
        
        obstaclesContainer.appendChild(obstacle);
        
        birdGame.obstacles.push({
            element: obstacle,
            type: isBird ? 'bird' : 'cactus',
            x: 100,
            passed: false
        });
    }
    
    // Движение препятствий
    function moveObstacles() {
        birdGame.obstacles.forEach((obstacle, index) => {
            // Увеличиваем скорость движения препятствий
            obstacle.x -= birdGame.obstacleSpeed;
            obstacle.element.style.left = obstacle.x + '%';
            
            // Проверка прохождения препятствия
            if (!obstacle.passed && obstacle.x < 50) {
                obstacle.passed = true;
                
                if (navigator.vibrate) {
                    navigator.vibrate(30);
                }
            }
            
            // Удаление препятствий за экраном
            if (obstacle.x < -10) {
                obstacle.element.remove();
                birdGame.obstacles.splice(index, 1);
            }
        });
    }
    
    // Проверка столкновений
    function checkCollisions() {
        // Не проверяем столкновения если игра только началась (меньше 1.5 секунды)
        const timeSinceStart = Date.now() - birdGame.gameStartTime;
        if (timeSinceStart < 1500) {
            return;
        }
        
        // Не проверяем если нет препятствий
        if (birdGame.obstacles.length === 0) {
            return;
        }
        
        const dino = document.getElementById('dino');
        if (!dino) return;
        
        // Позиция динозаврика
        // Позиция динозаврика (в процентах от ширины экрана)
        // Динозаврик находится примерно на 10-20% от левого края
        const dinoLeft = 10;
        const dinoRight = 20;
        
        birdGame.obstacles.forEach(obstacle => {
            // Проверяем только препятствия, которые уже на экране и близко к динозаврику
            // Препятствие должно быть между 5% и 25% от левого края для столкновения
            if (obstacle.x > 25 || obstacle.x < 5) {
                return;
            }
            
            const obstacleLeft = obstacle.x;
            const obstacleRight = obstacle.x + 8; // Ширина препятствия в процентах
            
            // Столкновение по X - динозаврик находится в зоне препятствия
            if (obstacleRight > dinoLeft && obstacleLeft < dinoRight) {
                if (obstacle.type === 'bird') {
                    // Птица летит на высоте ~80px от земли (примерно -80px для dinoY)
                    // Динозаврик должен быть выше -70px чтобы избежать столкновения (было -80, стало легче)
                    // dinoY отрицательный когда вверх, 0 на земле
                    if (birdGame.dinoY > -70) {
                        // Динозаврик врезался в птицу
                        gameOverBird();
                        return;
                    }
                } else {
                    // Кактус на земле - столкновение если динозаврик на земле или слишком низко
                    // Динозаврик должен быть выше -30px чтобы перепрыгнуть кактус (было -40, стало легче)
                    if (birdGame.dinoY > -30) {
                        // Динозаврик врезался в кактус
                        gameOverBird();
                        return;
                    }
                }
            }
            
            
            // Старая проверка удалена - используем новую логику выше
            if (false && birdRect.right > pipeBottomRect.left &&
                birdRect.left < pipeBottomRect.right &&
                birdRect.bottom > pipeBottomRect.top) {
                gameOverBird();
                return;
            }
        });
    }
    
    // Конец игры
    function gameOverBird() {
        if (birdGame.isGameOver) return;
        
        birdGame.isGameOver = true;
        birdGame.isPlaying = false;
        
        if (birdGame.gameLoop) {
            clearInterval(birdGame.gameLoop);
            birdGame.gameLoop = null;
        }
        
        // Обновление рекорда
        if (birdGame.score > birdGame.bestScore) {
            birdGame.bestScore = birdGame.score;
            localStorage.setItem('birdBestScore', birdGame.bestScore.toString());
            const bestScoreEl = document.getElementById('birdBest');
            if (bestScoreEl) {
                bestScoreEl.textContent = birdGame.bestScore;
            }
        }
        
        // Показываем экран окончания игры
        const gameOver = document.getElementById('birdGameOver');
        const finalScore = document.getElementById('finalScore');
        const jumpBtn = document.getElementById('birdJumpBtn');
        
        if (gameOver) gameOver.style.display = 'block';
        if (finalScore) finalScore.textContent = birdGame.score;
        if (jumpBtn) jumpBtn.disabled = true;
        
        if (navigator.vibrate) {
            navigator.vibrate([200, 100, 200]);
        }
    }
    
    // Перезапуск игры
    function restartBirdGame() {
        // Останавливаем текущую игру
        if (birdGame.gameLoop) {
            clearInterval(birdGame.gameLoop);
            birdGame.gameLoop = null;
        }
        
        birdGame.isPlaying = false;
        birdGame.isGameOver = false;
        
        const obstaclesContainer = document.getElementById('obstaclesContainer');
        const canvas = document.getElementById('birdGameCanvas');
        const controls = document.getElementById('birdControls');
        const difficulty = document.getElementById('birdDifficulty');
        const gameOver = document.getElementById('birdGameOver');
        const dino = document.getElementById('dino');
        
        if (obstaclesContainer) obstaclesContainer.innerHTML = '';
        if (canvas) canvas.style.display = 'none';
        if (controls) controls.style.display = 'none';
        if (difficulty) difficulty.style.display = 'block';
        if (gameOver) gameOver.style.display = 'none';
        if (dino) {
            dino.classList.remove('jumping', 'running');
        }
        
        // Сбрасываем счет
        birdGame.score = 0;
        updateBirdScore();
    }
    
    // Обновить счет
    function updateBirdScore() {
        const scoreEl = document.getElementById('birdScore');
        if (scoreEl) {
            scoreEl.textContent = birdGame.score;
        }
    }
    
    // Экспортируем функции
    window.jumpDino = jumpDino;
    window.jumpBird = jumpDino; // Для обратной совместимости
    window.restartBirdGame = restartBirdGame;
    window.startBirdGameWithPrice = startBirdGameWithPrice;
    
    // ==================== ЛЕСЕНКА ====================
    
    // Состояние игры лесенка (Crash Game)
    const ladderGame = {
        isPlaying: false,
        backgroundOffset: 0, // Смещение фона для движения
        backgroundOffsetY: 0, // Вертикальное смещение фона
        bet: 0,
        multiplier: 0.00, // Стартовый множитель по умолчанию (x0.00)
        gameLoop: null,
        timeLoop: null,
        timeElapsed: 0, // Время в секундах
        stopped: false, // Игра остановлена кнопкой STOP
        autoStartInterval: null, // Интервал автозапуска
        pendingBet: 0, // Ставка для следующего раунда
        crashPoint: 0, // Точка взрыва (определяется в начале раунда)
        speedX: 12, // Скорость по X
        speedY: 5, // Скорость по Y (вверх)
        multiplierHistory: [], // История множителей за последние 7 раундов
        lastCrashRounded: null, // Последний множитель при взрыве (округленный до 2 знаков)
        players: [], // Список игроков: [{bet: 25, name: 'Игрок 1', currentWin: 26}]
        trailPoints: [], // Точки полоски
        lineX: 0, // Позиция полоски по X (начинается от левого угла)
        lineY: 0, // Позиция полоски по Y (начинается от нижнего угла)
        startX: 0, // Начальная позиция X (левый нижний угол)
        startY: 0, // Начальная позиция Y (левый нижний угол)
        cameraOffsetX: 0, // Смещение камеры по X для следования за полоской
        cameraOffsetY: 0, // Смещение камеры по Y для следования за полоской
        cameraZoom: 1.0, // Zoom камеры (1.0 = нормальный, меньше = отдаление)
        // Настройки линии (можно менять из консоли)
        lineConfig: {
            angle: 45, // Угол в градусах (0 = вверх, 90 = вправо, 45 = диагональ)
            curvePower: 2, // Сила кривизны (1 = прямая, 2 = плавная кривая, больше = более резкая)
            startXPercent: 0, // Начальная позиция X в процентах (0 = левый край, 100 = правый)
            startYPercent: 100, // Начальная позиция Y в процентах (0 = верх, 100 = низ) - 100 = самый низ
            endXPercent: 100, // Конечная позиция X в процентах
            endYPercent: 0, // Конечная позиция Y в процентах
            speed: 5, // Скорость движения
            offsetY: 50 // Смещение вниз в пикселях (добавляется к startYPercent) - линия будет ниже
        }
    };
    
    // Экспортируем настройки в глобальную область для доступа из консоли
    window.ladderLineConfig = ladderGame.lineConfig;
    
    // Функции для настройки линии из консоли
    window.setLineAngle = function(degrees) {
        ladderGame.lineConfig.angle = degrees;
        console.log('Угол линии установлен:', degrees, 'градусов');
        console.log('Используйте ladderLineConfig для других настроек');
    };
    
    window.setLineCurve = function(power) {
        ladderGame.lineConfig.curvePower = power;
        console.log('Кривизна линии установлена:', power);
    };
    
    window.setLineStart = function(xPercent, yPercent) {
        ladderGame.lineConfig.startXPercent = xPercent;
        ladderGame.lineConfig.startYPercent = yPercent;
        console.log('Начальная позиция установлена:', xPercent + '%', yPercent + '%');
    };
    
    window.setLineEnd = function(xPercent, yPercent) {
        ladderGame.lineConfig.endXPercent = xPercent;
        ladderGame.lineConfig.endYPercent = yPercent;
        console.log('Конечная позиция установлена:', xPercent + '%', yPercent + '%');
    };
    
    window.setLineSpeed = function(speed) {
        ladderGame.lineConfig.speed = speed;
        ladderGame.speedY = speed;
        console.log('Скорость линии установлена:', speed);
    };
    
    window.resetLineConfig = function() {
        ladderGame.lineConfig.angle = 45;
        ladderGame.lineConfig.curvePower = 2;
        ladderGame.lineConfig.startXPercent = 0;
        ladderGame.lineConfig.startYPercent = 100;
        ladderGame.lineConfig.endXPercent = 100;
        ladderGame.lineConfig.endYPercent = 0;
        ladderGame.lineConfig.speed = 5;
        console.log('Настройки линии сброшены к значениям по умолчанию');
    };
    
    window.showLineHelp = function() {
        console.log('=== НАСТРОЙКА ЛИНИИ ===');
        console.log('Доступные функции:');
        console.log('  setLineAngle(градусы) - установить угол (0=вверх, 90=вправо, 45=диагональ)');
        console.log('  setLineCurve(сила) - установить кривизну (1=прямая, 2=плавная, больше=резкая)');
        console.log('  setLineStart(x%, y%) - установить начальную позицию в процентах');
        console.log('  setLineEnd(x%, y%) - установить конечную позицию в процентах');
        console.log('  setLineSpeed(скорость) - установить скорость движения');
        console.log('  resetLineConfig() - сбросить настройки');
        console.log('');
        console.log('Текущие настройки:');
        console.log('  ladderLineConfig.angle =', ladderGame.lineConfig.angle);
        console.log('  ladderLineConfig.curvePower =', ladderGame.lineConfig.curvePower);
        console.log('  ladderLineConfig.startXPercent =', ladderGame.lineConfig.startXPercent);
        console.log('  ladderLineConfig.startYPercent =', ladderGame.lineConfig.startYPercent);
        console.log('  ladderLineConfig.endXPercent =', ladderGame.lineConfig.endXPercent);
        console.log('  ladderLineConfig.endYPercent =', ladderGame.lineConfig.endYPercent);
        console.log('  ladderLineConfig.speed =', ladderGame.lineConfig.speed);
        console.log('');
        console.log('Или меняйте напрямую: ladderLineConfig.angle = 60');
    };
    
    // Показываем справку при загрузке
    console.log('=== НАСТРОЙКА ЛИНИИ ===');
    console.log('Используйте showLineHelp() для справки');
    console.log('Или меняйте ladderLineConfig напрямую');
    
    // Функция запуска игры из поля ввода
    function startLadderGameFromInput() {
        const input = document.getElementById('ladderBetInput');
        if (!input) return;
        
        // Получаем значение и убираем пробелы
        let betValue = input.value.trim();
        
        // Парсим число
        const bet = parseFloat(betValue);
        
        // Проверяем валидность (минимум 25, можно любое число)
        if (isNaN(bet) || bet < 25) {
            const msg = 'Минимальная ставка: 25 ⭐';
            if (tg && tg.showAlert) {
                tg.showAlert(msg);
            } else {
                alert(msg);
            }
            input.value = '25';
            return;
        }
        
        // Проверяем баланс
        if (state.balance < bet) {
            const msg = 'Недостаточно звезд!';
            if (tg && tg.showAlert) {
                tg.showAlert(msg);
            } else {
                alert(msg);
            }
            return;
        }
        
        // Округляем до целого числа для ставки
        const betInt = Math.floor(bet);
        
        // Проверяем состояние игры
        const countdown = document.getElementById('ladderCountdown');
        const isCountdownActive = countdown && countdown.style.display !== 'none' && countdown.style.display !== '';
        const isGameActive = ladderGame.isPlaying && !ladderGame.stopped;
        
        // ЗАПРЕЩАЕМ ставки во время активной игры - только во время countdown можно делать ставки
        if (isGameActive) {
            const msg = 'Подождите окончания игры! Ставки можно делать только во время отчета.';
            if (tg && tg.showAlert) {
                tg.showAlert(msg);
            } else {
                alert(msg);
            }
            
            // Показываем, что ставка отклонена
            if (input) {
                input.style.borderColor = '#ef4444';
                setTimeout(() => {
                    if (input) input.style.borderColor = 'rgba(255, 255, 255, 0.2)';
                }, 1000);
            }
            return; // Не принимаем ставку во время активной игры
        }
        
        // Списываем ставку сразу (только если игра не идет)
        state.balance -= betInt;
        updateBalance();
        
        // Получаем имя игрока (из Telegram или генерируем)
        const playerName = (tg && tg.initDataUnsafe && tg.initDataUnsafe.user) 
            ? (tg.initDataUnsafe.user.first_name || 'Игрок')
            : 'Игрок ' + (ladderGame.players.length + 1);
        
        // Добавляем игрока в список СРАЗУ (только если countdown или игра не идет)
        const playerId = Date.now() + Math.random(); // Уникальный ID
        const newPlayer = {
            id: playerId,
            name: playerName,
            bet: betInt,
            currentWin: betInt, // Начальный выигрыш = ставка
            stopped: false, // Игрок не остановился
            waitingForNextRound: isCountdownActive, // Флаг ожидания следующего раунда (только если countdown)
            userId: (tg && tg.initDataUnsafe && tg.initDataUnsafe.user) 
                ? tg.initDataUnsafe.user.id 
                : null // ID пользователя для идентификации
        };
        ladderGame.players.push(newPlayer);
        
        // Обновляем список игроков
        updateLadderPlayersList();
        
        // Если идет countdown - ставка применяется к следующему раунду
        if (isCountdownActive) {
            // Показываем визуальное сообщение
            showNextRoundMessage(`Ставка ${betInt} ⭐ принята! Игра начнется в следующем раунде.`);
            
            // Показываем, что ставка принята
            if (input) {
                input.style.borderColor = '#4ade80';
                setTimeout(() => {
                    if (input) input.style.borderColor = 'rgba(255, 255, 255, 0.2)';
                }, 1000);
            }
            return; // Не запускаем игру сразу, она начнется в следующем раунде
        }
        
        // Если игра не идет - начинаем сразу
        console.log('Запуск игры со ставкой:', betInt);
        try {
            const gameStarted = startLadderGame(betInt);
            // Если игра не запустилась - возвращаем звезды
            if (gameStarted === false) {
                state.balance += betInt;
                updateBalance();
                // Удаляем игрока из списка
                ladderGame.players = ladderGame.players.filter(p => p.id !== newPlayer.id);
                updateLadderPlayersList();
                alert('Не удалось запустить игру. Звезды возвращены. Попробуйте еще раз.');
            }
        } catch (e) {
            console.error('Ошибка запуска игры:', e);
            // Если игра не запустилась - возвращаем звезды
            state.balance += betInt;
            updateBalance();
            // Удаляем игрока из списка
            ladderGame.players = ladderGame.players.filter(p => p.id !== newPlayer.id);
            updateLadderPlayersList();
            alert('Ошибка запуска игры. Звезды возвращены. Попробуйте еще раз.');
        }
    }
    
    
    // Начать игру лесенка (Crash Game)
    function startLadderGame(bet) {
        // ВАЖНО: Игра может начаться ТОЛЬКО после countdown!
        // Проверяем что countdown не активен
        const countdownEl = document.getElementById('ladderCountdown');
        const isCountdownActive = countdownEl && countdownEl.style.display !== 'none' && countdownEl.style.display !== '';
        
        if (isCountdownActive) {
            console.warn('Countdown активен, нельзя запустить игру напрямую');
            return false;
        }
        
        // Проверяем что игра не идет
        if (ladderGame.isPlaying && !ladderGame.stopped) {
            console.warn('Игра уже идет, нельзя запустить новую');
            return false;
        }
        
        // Проверка минимальной ставки
        if (bet < 25) {
            if (tg && tg.showAlert) {
                tg.showAlert('Минимальная ставка: 25 ⭐');
            }
            return false;
        }
        
        // Проверка баланса
        if (state.balance < bet) {
            if (tg && tg.showAlert) {
                tg.showAlert('Недостаточно звезд!');
            }
            return false;
        }
        
        // Баланс уже списан в startLadderGameFromInput, здесь только проверяем
        console.log('Проверка баланса. Текущий:', state.balance, 'Ставка:', bet);
        if (state.balance < 0) {
            console.error('Баланс отрицательный!');
            return false;
        }
        
        // Генерируем точку взрыва (от 1.01 до 21.00)
        // Увеличены шансы на большие множители
        const rand = Math.random();
        if (rand < 0.4) {
            // 40% шанс взрыва до x2 (было 60%)
            ladderGame.crashPoint = 1.01 + Math.random() * 0.99; // От 1.01 до 2.00
        } else if (rand < 0.7) {
            // 30% шанс взрыва до x5 (было 25%)
            ladderGame.crashPoint = 2.00 + Math.random() * 3.00; // От 2.00 до 5.00
        } else if (rand < 0.9) {
            // 20% шанс взрыва до x10 (было 10%)
            ladderGame.crashPoint = 5.00 + Math.random() * 5.00; // От 5.00 до 10.00
        } else {
            // 10% шанс взрыва до x21 (было 5%)
            ladderGame.crashPoint = 10.00 + Math.random() * 11.00; // От 10.00 до 21.00
        }
        
        // Устанавливаем параметры игры
        ladderGame.bet = bet;
        ladderGame.backgroundOffset = 0;
        ladderGame.backgroundOffsetY = 0;
        ladderGame.multiplier = 0.00; // Начинаем с x0.00
        ladderGame.timeElapsed = 0;
        ladderGame.isPlaying = true;
        ladderGame.stopped = false;
        ladderGame.trailPoints = [];
        // НЕ очищаем список игроков - они могут быть из предыдущего раунда
        // Очищаем только остановленных игроков
        ladderGame.players = ladderGame.players.filter(p => !p.stopped);
        
        // Сбрасываем позицию птички в начальное положение
        if (typeof resetBirdPosition === 'function') {
            resetBirdPosition();
        }
        
        // Инициализация позиции полоски на основе настроек
        const gameField = document.getElementById('ladderGameField');
        if (gameField) {
            const containerHeight = gameField.offsetHeight || 400;
            const containerWidth = gameField.offsetWidth || 400;
            const config = ladderGame.lineConfig;
            
            // Вычисляем начальную позицию на основе процентов
            ladderGame.startX = (config.startXPercent / 100) * containerWidth;
            // Добавляем смещение вниз (offsetY) к начальной позиции
            // offsetY добавляется к позиции, чтобы линия была ниже
            const baseStartY = (config.startYPercent / 100) * containerHeight;
            ladderGame.startY = baseStartY + (config.offsetY || 0);
            ladderGame.lineX = ladderGame.startX; // Начинаем от начальной позиции
            ladderGame.lineY = ladderGame.startY; // Начинаем от начальной позиции
            
            console.log('Начальная позиция линии:', {
                startX: ladderGame.startX,
                startY: ladderGame.startY,
                baseStartY: baseStartY,
                offsetY: config.offsetY,
                containerHeight: containerHeight
            });
        } else {
            ladderGame.startX = 0;
            ladderGame.startY = 400;
            ladderGame.lineX = 0;
            ladderGame.lineY = 400;
        }
        ladderGame.cameraOffsetX = 0;
        ladderGame.cameraOffsetY = 0;
        ladderGame.cameraZoom = 1.0; // Начальный zoom
        
        // Показываем ракету в начальном положении и включаем покачивание
        const rocketEl = document.getElementById('ladderRocket');
        if (rocketEl) {
            rocketEl.style.display = 'block';
            rocketEl.classList.remove('rocket-fall');
        }
        
        // Показываем игровое поле
        const betSelection = document.getElementById('ladderBetSelection');
        // gameField уже объявлена выше, используем её
        const result = document.getElementById('ladderResult');
        const explosion = document.getElementById('ladderExplosion');
        const stopBtn = document.getElementById('ladderStopBtn');
        const countdown = document.getElementById('ladderCountdown');
        
        if (betSelection) betSelection.style.display = 'block'; // Поле ставки ВСЕГДА видно
        if (gameField) gameField.style.display = 'block';
        if (result) result.style.display = 'none';
        if (explosion) explosion.style.display = 'none';
        if (stopBtn) {
            if (ladderGame.bet > 0) {
                stopBtn.style.display = 'block'; // Показываем кнопку STOP только для реальной игры
            } else {
                stopBtn.style.display = 'none';
            }
        }
        if (countdown) countdown.style.display = 'none';
        
        // Создаем красивый фон
        createLadderPatterns();
        
        // Устанавливаем фоновое изображение
        updateLadderBackground();
        
        // Обновляем UI
        updateLadderUI();
        
        // Запускаем игровой цикл (обновление множителя и фона)
        if (ladderGame.gameLoop) {
            clearInterval(ladderGame.gameLoop);
        }
        
        ladderGame.gameLoop = setInterval(() => {
            updateLadderGame();
        }, 100); // 10 FPS (реже для производительности)
        
        // Запускаем таймер (увеличение множителя)
        if (ladderGame.timeLoop) {
            clearInterval(ladderGame.timeLoop);
        }
        
        ladderGame.timeLoop = setInterval(() => {
            if (ladderGame.isPlaying && !ladderGame.stopped) {
                ladderGame.timeElapsed += 0.1;
                // Множитель растет: +0.01 каждые 100ms = +0.1 в секунду
                ladderGame.multiplier += 0.01;
                
                // Ограничиваем множитель до x21
                if (ladderGame.multiplier > 21.0) {
                    ladderGame.multiplier = 21.0;
                }
                
                // Проверка на взрыв (используется случайный шанс в updateLadderGame)
                // crashPoint больше не используется, взрыв происходит случайно
                
                updateLadderUI();
                updateLadderPlayersList(); // Обновляем список игроков с текущими выигрышами
            }
        }, 100); // Каждые 100ms
        
        // Вибрация при старте
        if (navigator.vibrate) {
            navigator.vibrate(100);
        }
        
        return true; // Игра успешно запущена
    }
    
    // Обновление игры лесенка (Crash Game)
    function updateLadderGame() {
        // Не обновляем если игра не идет или остановлена (countdown НЕ останавливает игру)
        if (!ladderGame.isPlaying || ladderGame.stopped) return;
        
        // Движение белой полоски от нижнего левого угла до верхнего правого угла
        const gameField = document.getElementById('ladderGameField');
        if (!gameField) return;
        
        const containerHeight = gameField.offsetHeight || 400;
        const containerWidth = gameField.offsetWidth || 400;
        
        // Полоска идет от нижнего левого угла вверх под наклоном к правому верхнему углу
        // Движение в основном вверх, но с наклоном вправо
        const targetX = containerWidth;
        const targetY = 0;
        const startX = 0;
        const startY = containerHeight;
        
        // Вычисляем расстояние до цели
        const distanceToTarget = Math.sqrt(
            Math.pow(targetX - ladderGame.lineX, 2) + 
            Math.pow(targetY - ladderGame.lineY, 2)
        );
        
        // Если достигли геометрического конца траектории, просто взрываемся
        // (все ограничения по минимальному множителю обрабатываются внутри explodeLadder)
        if (distanceToTarget < 5) {
            explodeLadder();
            return;
        }
        
        // Движение линии с настройками из консоли
        const config = ladderGame.lineConfig;
        const speed = config.speed || ladderGame.speedY;
        
        // Вычисляем начальную и конечную позиции на основе процентов
        const actualStartX = (config.startXPercent / 100) * containerWidth;
        // Применяем offsetY к начальной позиции Y (offsetY добавляется, чтобы линия была ниже)
        const baseStartY = (config.startYPercent / 100) * containerHeight;
        const actualStartY = baseStartY + (config.offsetY || 0);
        const actualEndX = (config.endXPercent / 100) * containerWidth;
        const actualEndY = (config.endYPercent / 100) * containerHeight;
        
        // Вычисляем прогресс движения (0 = начало, 1 = конец)
        const totalDistance = Math.sqrt(
            Math.pow(actualEndX - actualStartX, 2) + 
            Math.pow(actualEndY - actualStartY, 2)
        );
        const currentDistance = Math.sqrt(
            Math.pow(ladderGame.lineX - actualStartX, 2) + 
            Math.pow(ladderGame.lineY - actualStartY, 2)
        );
        const lineProgress = Math.max(0, Math.min(1, currentDistance / totalDistance)); // 0 до 1
        
        // Вычисляем направление движения на основе угла
        const angleRad = (config.angle * Math.PI) / 180; // Конвертируем градусы в радианы
        
        // Движение по направлению угла
        const moveX = Math.sin(angleRad) * speed; // Горизонтальное смещение
        const moveY = -Math.cos(angleRad) * speed; // Вертикальное смещение (вверх = отрицательное)
        
        // Применяем кривизну: чем выше lineProgress, тем больше отклонение
        const curvePower = config.curvePower || 2;
        const curveFactor = Math.pow(lineProgress, curvePower);
        
        // Вычисляем отклонение от прямой линии к конечной точке
        const targetDX = actualEndX - actualStartX;
        const targetDY = actualEndY - actualStartY;
        
        // Применяем кривизну: плавное отклонение к конечной точке
        const curvedMoveX = moveX + (targetDX / totalDistance) * speed * curveFactor * 0.5;
        const curvedMoveY = moveY + (targetDY / totalDistance) * speed * curveFactor * 0.5;
        
        // Движение полоски
        ladderGame.lineX += curvedMoveX;
        ladderGame.lineY += curvedMoveY;
        
        // Ограничиваем движение полоски границами поля
        if (ladderGame.lineX > containerWidth) {
            ladderGame.lineX = containerWidth;
        }
        if (ladderGame.lineY < 0) {
            ladderGame.lineY = 0;
        }
        
        // Увеличиваем скорость со временем для динамичности
        if (ladderGame.timeElapsed > 5) {
            ladderGame.speedY = 5 + (ladderGame.timeElapsed - 5) * 0.1; // Ускоряется после 5 секунд
        }
        
        // Вычисляем прогресс движения для zoom (0 = начало, 1 = конец)
        const totalDistanceForZoom = Math.sqrt(
            Math.pow(containerWidth - 0, 2) + 
            Math.pow(0 - containerHeight, 2)
        );
        const currentDistanceForZoom = Math.sqrt(
            Math.pow(ladderGame.lineX - 0, 2) + 
            Math.pow(ladderGame.lineY - containerHeight, 2)
        );
        const progressForZoom = currentDistanceForZoom / totalDistanceForZoom; // 0 до 1
        
        // Zoom out эффект: чем ближе к углу, тем больше отдаление
        // Минимальный zoom = 1.0, максимальный = 0.5 (отдаление в 2 раза)
        const minZoom = 0.5;
        const maxZoom = 1.0;
        const zoom = maxZoom - (progressForZoom * (maxZoom - minZoom));
        ladderGame.cameraZoom = zoom;
        
        // Обновление камеры (следует за полоской, держит ее в центре видимой области)
        // Камера должна следовать за полоской по обеим осям
        // Но только если полоска выходит за пределы видимой области
        const margin = 100; // Отступ от краев
        
        // Проверяем, нужно ли двигать камеру
        if (ladderGame.lineX > containerWidth - margin) {
            const targetCameraX = ladderGame.lineX - containerWidth / 2;
            ladderGame.cameraOffsetX = ladderGame.cameraOffsetX || 0;
            ladderGame.cameraOffsetX += (targetCameraX - ladderGame.cameraOffsetX) * 0.1;
        }
        
        if (ladderGame.lineY < margin) {
            const targetCameraY = ladderGame.lineY - containerHeight / 2;
            ladderGame.cameraOffsetY += (targetCameraY - ladderGame.cameraOffsetY) * 0.1;
        }
        
        // Движение фона (параллакс эффект)
        ladderGame.backgroundOffset += ladderGame.speedX;
        
        // Добавляем точку в полоску (ограничиваем до 200 точек для производительности)
        ladderGame.trailPoints.push({
            x: ladderGame.lineX,
            y: ladderGame.lineY
        });
        if (ladderGame.trailPoints.length > 200) {
            ladderGame.trailPoints.shift();
        }
        
        // Проверка на взрыв (случайный момент)
        // ВАЖНО: Взрыв может произойти ТОЛЬКО если игра идет (не во время countdown)
        if (ladderGame.isPlaying && !ladderGame.stopped) {
            // Проверяем что countdown не активен
            const countdownEl = document.getElementById('ladderCountdown');
            const isCountdownActive = countdownEl && countdownEl.style.display !== 'none' && countdownEl.style.display !== '';
            
            if (!isCountdownActive) {
                const explosionChance = getExplosionChance(ladderGame.multiplier, ladderGame.bet === 0); // демо или реальная игра
                const currentRounded = parseFloat(ladderGame.multiplier.toFixed(2));
                const lastRounded = ladderGame.lastCrashRounded;
                
                let shouldExplode = Math.random() < explosionChance;
                
                // Не допускаем два одинаковых значения подряд (по отображаемому множителю)
                if (shouldExplode && lastRounded !== null && currentRounded === lastRounded) {
                    shouldExplode = false;
                }
                
                if (shouldExplode) {
                    explodeLadder();
                    return;
                }
            }
        }
        
        // Обновляем UI
        updateLadderUI();
        updateLadderBackground();
        updateLadderBirdPosition();
        updateLadderTrail(); // Обновляем след за птицей
    }
    
    // Остановить игру (кнопка STOP) - только для текущего игрока
    function stopLadderGame() {
        if (!ladderGame.isPlaying || ladderGame.stopped) return;
        
        // Находим текущего игрока (по userId из Telegram)
        const currentUserId = (tg && tg.initDataUnsafe && tg.initDataUnsafe.user) 
            ? tg.initDataUnsafe.user.id 
            : null;
        
        let currentPlayer = null;
        
        if (currentUserId) {
            // Находим игрока по userId
            currentPlayer = ladderGame.players.find(p => p.userId === currentUserId && !p.stopped);
        } else {
            // Если нет userId, ищем первого активного игрока
            currentPlayer = ladderGame.players.find(p => !p.stopped);
        }
        
        if (!currentPlayer) return;
        
        // Помечаем игрока как остановленного
        currentPlayer.stopped = true;
        
        // Выигрыш = ставка (возвращаем) + ставка * множитель
        const winAmount = currentPlayer.bet + Math.floor(currentPlayer.bet * ladderGame.multiplier);
        
        state.balance += winAmount;
        updateBalance();
        
        // Добавляем в недавние выигрыши
        addRecentWin(`+${winAmount} ⭐`, '🪜');
        
        // Удаляем игрока из списка
        ladderGame.players = ladderGame.players.filter(p => p.id !== currentPlayer.id);
        updateLadderPlayersList();
        
        // Скрываем кнопку STOP для этого игрока, если нет других активных
        const stopBtn = document.getElementById('ladderStopBtn');
        if (stopBtn) {
            const hasActivePlayers = ladderGame.players.some(p => !p.stopped);
            if (!hasActivePlayers) {
                stopBtn.style.display = 'none';
            }
        }
        
        // Вибрация при остановке
        if (navigator.vibrate) {
            navigator.vibrate([100, 50, 100]);
        }
        
        // Игра продолжается для других игроков!
    }
    
    // Взрыв (проигрыш)
    function explodeLadder() {
        if (!ladderGame.isPlaying || ladderGame.stopped) return;
        
        ladderGame.isPlaying = false;
        ladderGame.stopped = true;
        
        // Останавливаем циклы
        if (ladderGame.gameLoop) {
            clearInterval(ladderGame.gameLoop);
            ladderGame.gameLoop = null;
        }
        
        if (ladderGame.timeLoop) {
            clearInterval(ladderGame.timeLoop);
            ladderGame.timeLoop = null;
        }
        
        // Скрываем кнопку STOP
        const stopBtn = document.getElementById('ladderStopBtn');
        if (stopBtn) stopBtn.style.display = 'none';
        
        // Показываем взрыв
        const explosion = document.getElementById('ladderExplosion');
        const explosionMultiplier = document.getElementById('explosionMultiplier');
        
        if (explosion) {
            explosion.style.display = 'block';
        }
        
        if (explosionMultiplier) {
            explosionMultiplier.textContent = `x${ladderGame.multiplier.toFixed(2)}`;
        }
        
        // Вибрация при взрыве
        if (navigator.vibrate) {
            navigator.vibrate([200, 100, 200, 100, 200]);
        }
        
        // Птичка/ракета падает при взрыве
        if (typeof makeBirdFall === 'function') {
            makeBirdFall();
        }
        const rocketEl = document.getElementById('ladderRocket');
        if (rocketEl) {
            // убираем анимацию покачивания и запускаем падение
            rocketEl.style.display = 'block';
            rocketEl.classList.remove('rocket-hidden');
            rocketEl.classList.add('rocket-fall');
        }
        
        // Для демо-игры (bet === 0 и нет игроков) подбираем "красивый" множитель,
        // чтобы он не застревал около 0.20 и не повторялся два раза подряд.
        if (ladderGame.bet === 0 && (!ladderGame.players || ladderGame.players.length === 0)) {
            let newCrash;
            let attempts = 0;
            do {
                attempts++;
                // Базовое распределение для демо: 0.5–2.5 чаще, иногда 2.5–5, реже 5–10
                const r = Math.random();
                if (r < 0.6) {
                    newCrash = 0.5 + Math.random() * 2.0;    // [0.5, 2.5]
                } else if (r < 0.9) {
                    newCrash = 2.5 + Math.random() * 2.5;    // [2.5, 5.0]
                } else {
                    newCrash = 5.0 + Math.random() * 5.0;    // [5.0, 10.0]
                }
                newCrash = parseFloat(newCrash.toFixed(2));
            } while (attempts < 5 && ladderGame.lastCrashRounded !== null && newCrash === ladderGame.lastCrashRounded);

            ladderGame.multiplier = newCrash;
        } else if (ladderGame.multiplier < 0.20) {
            // Для реальной игры всё равно не показываем меньше x0.20
            ladderGame.multiplier = 0.20;
        }
        
        // Сохраняем множитель (округленный) как последний взрыв
        const crashRounded = parseFloat(ladderGame.multiplier.toFixed(2));
        ladderGame.lastCrashRounded = crashRounded;
        
        // Сохраняем множитель в историю
        if (!ladderGame.multiplierHistory) {
            ladderGame.multiplierHistory = [];
        }
        ladderGame.multiplierHistory.push(ladderGame.multiplier);
        // Оставляем только последние 7 раундов
        if (ladderGame.multiplierHistory.length > 7) {
            ladderGame.multiplierHistory.shift();
        }
        updateMultiplierHistory();
        
        // При взрыве все игроки теряют деньги (не возвращаем ставки)
        // Очищаем список игроков
        ladderGame.players = [];
        updateLadderPlayersList();
        
        // ВАЖНО: Всегда после взрыва идет countdown - никаких прямых запусков игры!
        // Через 2 секунды показываем countdown для следующего раунда
        setTimeout(() => {
            if (explosion) explosion.style.display = 'none';
            // ВСЕГДА запускаем countdown для следующего раунда
            startLadderCountdown();
        }, 2000);
    }
    
    // Обратный отсчет от 3 до 0
    function startLadderCountdown() {
        const countdown = document.getElementById('ladderCountdown');
        const countdownNumber = document.getElementById('ladderCountdownNumber');
        const result = document.getElementById('ladderResult');
        const explosion = document.getElementById('ladderExplosion');
        const betSelection = document.getElementById('ladderBetSelection');
        const rocketEl = document.getElementById('ladderRocket');
        
        if (result) result.style.display = 'none';
        if (explosion) explosion.style.display = 'none';
        if (betSelection) betSelection.style.display = 'block'; // Поле ставки всегда видно
        if (countdown) countdown.style.display = 'flex';
        // Во время отсчёта показываем только фон — ракету скрываем
        if (rocketEl) {
            rocketEl.style.display = 'none';
            rocketEl.classList.remove('rocket-fall');
        }
        
        // Останавливаем игру во время countdown - птица НЕ должна лететь
        ladderGame.isPlaying = false;
        ladderGame.stopped = true;
        
        let count = 7; // Отсчет от 7 до 1
        if (countdownNumber) countdownNumber.textContent = count;
        
        const countdownInterval = setInterval(() => {
            count--;
            if (count > 0) {
                if (countdownNumber) countdownNumber.textContent = count;
                if (navigator.vibrate) {
                    navigator.vibrate(50);
                }
            } else {
                // count стал 0, значит countdown закончился (прошел 1)
                clearInterval(countdownInterval);
                if (countdown) countdown.style.display = 'none';
                
                // ТЕПЕРЬ начинаем игру (после countdown, после 1)
                // После countdown начинаем новую игру
                // Если есть игроки в списке - запускаем игру с их ставками
                const activePlayersForRound = ladderGame.players.filter(p => !p.stopped);
                
                // Сбрасываем флаг ожидания для всех игроков, которые ждали следующего раунда
                activePlayersForRound.forEach(player => {
                    player.waitingForNextRound = false;
                });
                
                if (activePlayersForRound.length > 0) {
                    // Берем первую ставку из списка игроков
                    const firstPlayer = activePlayersForRound[0];
                    startLadderGame(firstPlayer.bet);
                } else {
                    // Если нет игроков - запускаем демо игру
                    startLadderGameDemo();
                }
            }
        }, 1000);
    }
    
    // Завершение игры
    function endLadderGame(isWin) {
        const explosion = document.getElementById('ladderExplosion');
        const result = document.getElementById('ladderResult');
        const resultTitle = document.getElementById('ladderResultTitle');
        const resultMultiplier = document.getElementById('ladderResultMultiplier');
        const resultWin = document.getElementById('ladderResultWin');
        const resultAmount = document.getElementById('ladderResultAmount');
        
        if (explosion) explosion.style.display = 'none';
        
        // При проигрыше (взрыве) - все игроки теряют деньги
        if (!isWin) {
            // Игроки уже удалены в explodeLadder, просто обновляем список
            updateLadderPlayersList();
        }
        
        // Если это была реальная игра (со ставкой) - показываем результат
        if (ladderGame.bet > 0) {
            if (result) result.style.display = 'block';
            
            if (resultTitle) {
                resultTitle.textContent = isWin ? '🎉 Победа!' : '💥 Взрыв!';
            }
            
            if (resultMultiplier) {
                resultMultiplier.textContent = `x${ladderGame.multiplier.toFixed(2)}`;
            }
            
            // Расчет выигрыша
            if (isWin) {
                // Выигрыш = ставка (возвращаем) + ставка * множитель
                // Если множитель начинается с 0.01, то формула: bet + (bet * multiplier)
                const winAmount = ladderGame.bet + Math.floor(ladderGame.bet * ladderGame.multiplier);
                
                state.balance += winAmount;
                updateBalance();
                
                if (resultWin) {
                    resultWin.style.display = 'block';
                    if (resultAmount) {
                        resultAmount.textContent = winAmount;
                    }
                }
                
                // Добавляем в недавние выигрыши
                addRecentWin(`+${winAmount} ⭐`, '🪜');
            } else {
                // Проигрыш при взрыве (ставка потеряна)
                if (resultWin) {
                    resultWin.style.display = 'none';
                }
            }
            
            // Сохраняем баланс
            localStorage.setItem('balance', state.balance.toString());
            
            // После показа результата запускаем обратный отсчет
            setTimeout(() => {
                startLadderCountdown();
            }, 2000);
        } else {
            // Это была демо игра - просто запускаем новую через 7 секунд
            setTimeout(() => {
                if (!ladderGame.isPlaying) {
                    startLadderGameDemo();
                }
            }, 7000);
        }
    }
    
    // Показать поле ввода ставки
    function showLadderBetSelection() {
        const betSelection = document.getElementById('ladderBetSelection');
        const gameField = document.getElementById('ladderGameField');
        
        // Поле ввода всегда видно снизу, игровое поле всегда видно
        if (betSelection) betSelection.style.display = 'block';
        if (gameField) gameField.style.display = 'block';
    }
    
    // Обновление UI лесенки
    function updateLadderUI() {
        const multiplierEl = document.getElementById('ladderMultiplier');
        
        if (multiplierEl) {
            multiplierEl.textContent = `x${ladderGame.multiplier.toFixed(2)}`;
            
            // Меняем цвет в зависимости от множителя
            if (ladderGame.multiplier < 1.5) {
                multiplierEl.style.color = '#4ade80'; // Зеленый
            } else if (ladderGame.multiplier < 2.0) {
                multiplierEl.style.color = '#fbbf24'; // Желтый
            } else if (ladderGame.multiplier < 5.0) {
                multiplierEl.style.color = '#f97316'; // Оранжевый
            } else {
                multiplierEl.style.color = '#ef4444'; // Красный
            }
        }
    }
    
    // Обновление фона (временно отключен)
    function updateLadderBackground() {
        const gameField = document.getElementById('ladderGameField');
        const patterns = document.getElementById('ladderPatterns');
        
        if (gameField) {
            // Устанавливаем фоновое изображение
            gameField.style.backgroundImage = 'url(images/photo_5285461023492084486_y.jpg)';
            gameField.style.backgroundSize = 'cover'; // Покрывает всю область
            gameField.style.backgroundPosition = 'center'; // Центрируем
            gameField.style.backgroundRepeat = 'no-repeat'; // Без повторения
        }
        
        if (patterns) {
            // Скрываем старые паттерны со звездами
            patterns.style.display = 'none';
        }
    }
    
    // Обновление позиции полоски (не нужно, полоска рисуется через SVG)
    function updateLadderBirdPosition() {
        // Полоска рисуется через updateLadderTrail, эта функция больше не нужна
        // Оставляем пустой для совместимости
    }
    
    // Обновление следа птицы (ВРЕМЕННО ОТКЛЮЧЕНО - ждем скриншот)
    function updateLadderTrail() {
        // Линия временно скрыта - ждем скриншот для точной копии
        const gameField = document.getElementById('ladderGameField');
        if (!gameField) return;
        
        // Скрываем SVG линию
        let lineSvg = document.getElementById('ladderLineSvg');
        if (lineSvg) {
            lineSvg.style.display = 'none';
        }
        let linePath = document.getElementById('ladderLinePath');
        if (linePath) {
            linePath.setAttribute('d', '');
            linePath.style.display = 'none';
        }
    }
    
    // Функция расчета шанса взрыва
    function getExplosionChance(multiplier, isDemo) {
        // Никогда не взрываемся на совсем старте — до x0.20 считаем "разгон"
        // Это убирает постоянные обрывы сразу на x0.01.
        if (multiplier < 0.20) {
            return 0;
        }

        // Общая кривая шанса взрыва для реальной игры.
        // ВАЖНО: хотим, чтобы на очень малых множителях (x0.1, x0.2...)
        // взрыв был возможен, но ОЧЕНЬ редкий, чтобы не было серий "по 10 раз подряд".
        function baseChance(m) {
            if (m < 0.5) {
                // Супер-низкий шанс на совсем маленьких множителях
                // Чтобы почти не было серий взрывов на x0.01–x0.30
                return 0.00005; // 0.005% за тик
            } else if (m < 1.0) {
                const progress = (m - 0.5) / 0.5;
                // Плавный рост: ~0.005% -> ~0.08%
                return 0.00005 + progress * 0.00075;
            } else if (m < 2.0) {
                const progress = (m - 1.0) / 1.0;
                // От ~0.08% до ~1.5% между x1 и x2
                return 0.0008 + progress * 0.0142;
            } else if (m < 5.0) {
                const progress = (m - 2.0) / 3.0;
                // От ~1.5% до ~6% между x2 и x5
                return 0.015 + progress * 0.045;
            } else if (m < 10.0) {
                const progress = (m - 5.0) / 5.0;
                // От ~6% до ~15% между x5 и x10
                return 0.06 + progress * 0.09;
            } else if (m < 21.0) {
                const progress = (m - 10.0) / 11.0;
                // От ~15% до ~25% между x10 и x21
                return 0.15 + progress * 0.10;
            } else {
                return 1.0; // 100% при x21 и выше
            }
        }

        const realChance = baseChance(multiplier);

        if (isDemo) {
            // В демо режиме делаем ещё мягче, чтобы не раздражать частыми ранними взрывами.
            return realChance * 0.5;
        }

        return realChance;
    }
    
    // Создание узоров на фоне (бесконечный космический фон)
    function createLadderPatterns() {
        const patternsContainer = document.getElementById('ladderPatterns');
        if (!patternsContainer) return;
        
        patternsContainer.innerHTML = '';
        
        // Создаем бесконечный фон в длину (10000px высоты)
        const gameField = document.getElementById('ladderGameField');
        if (!gameField) return;
        
        const patternWidth = gameField.offsetWidth || 400;
        const patternHeight = 10000; // Очень высокая высота для бесконечного фона
        const starsCount = 500; // Много звезд для бесконечного фона
        
        // Устанавливаем высоту контейнера
        patternsContainer.style.height = patternHeight + 'px';
        
        // Создаем звезды по всей высоте
        for (let i = 0; i < starsCount; i++) {
            const pattern = document.createElement('div');
            pattern.className = 'ladder-pattern-item';
            
            // Звезды разных размеров и типов
            const starTypes = ['⭐', '✨', '🌟', '💫'];
            const starType = starTypes[Math.floor(Math.random() * starTypes.length)];
            const starSize = Math.random() * 12 + 6;
            pattern.innerHTML = starType;
            pattern.style.fontSize = starSize + 'px';
            pattern.style.opacity = Math.random() * 0.7 + 0.2;
            
            // Позиция по всей высоте фона
            pattern.style.position = 'absolute';
            pattern.style.left = (Math.random() * patternWidth) + 'px';
            pattern.style.top = (Math.random() * patternHeight) + 'px';
            
            // Анимация мерцания
            pattern.style.animation = `twinkle ${2 + Math.random() * 3}s ease-in-out infinite`;
            pattern.style.animationDelay = Math.random() * 2 + 's';
            
            patternsContainer.appendChild(pattern);
        }
        
        // Добавляем красивые частицы/планеты по всей высоте
        for (let i = 0; i < 20; i++) {
            const planet = document.createElement('div');
            planet.className = 'ladder-pattern-item';
            planet.style.width = (20 + Math.random() * 30) + 'px';
            planet.style.height = planet.style.width;
            planet.style.borderRadius = '50%';
            planet.style.background = `radial-gradient(circle, rgba(${100 + Math.random() * 155}, ${100 + Math.random() * 155}, 255, 0.6), rgba(${50 + Math.random() * 100}, ${50 + Math.random() * 100}, 200, 0.2))`;
            planet.style.position = 'absolute';
            planet.style.left = (Math.random() * patternWidth) + 'px';
            planet.style.top = (Math.random() * patternHeight) + 'px';
            planet.style.boxShadow = `0 0 ${10 + Math.random() * 20}px rgba(100, 150, 255, 0.5)`;
            planet.style.animation = `float ${5 + Math.random() * 5}s ease-in-out infinite`;
            planet.style.animationDelay = Math.random() * 3 + 's';
            patternsContainer.appendChild(planet);
        }
    }
    
    
    // Автоматический запуск игры каждые 7 секунд (общая игра для всех)
    function startAutoLadderGame() {
        // Очищаем предыдущий интервал если есть
        if (ladderGame.autoStartInterval) {
            clearInterval(ladderGame.autoStartInterval);
        }
        
        // Запускаем демо игру каждые 7 секунд
        ladderGame.autoStartInterval = setInterval(() => {
            // Если игра не идет - запускаем демо
            if (!ladderGame.isPlaying) {
                startLadderGameDemo();
            }
        }, 7000);
        
        // Запускаем первую демо игру сразу
        setTimeout(() => {
            if (!ladderGame.isPlaying) {
                startLadderGameDemo();
            }
        }, 1000);
    }
    
    // Демо игра (для показа всем пользователям)
    function startLadderGameDemo() {
        // ВАЖНО: Демо игра тоже должна начинаться только после countdown!
        const countdownEl = document.getElementById('ladderCountdown');
        const isCountdownActive = countdownEl && countdownEl.style.display !== 'none' && countdownEl.style.display !== '';
        
        if (isCountdownActive) {
            console.warn('Countdown активен, нельзя запустить демо игру напрямую');
            return;
        }
        
        if (ladderGame.isPlaying) return; // Если уже идет игра - не запускаем
        
        // Устанавливаем параметры для демо (без ставки)
        ladderGame.bet = 0; // Демо без ставки
        ladderGame.backgroundOffset = 0;
        ladderGame.backgroundOffsetY = 0;
        // В демо режиме стартуем с x0.00 (как в реальной игре)
        // Взрыв до x0.20 запрещен в getExplosionChance.
        ladderGame.multiplier = 0.00;
        ladderGame.timeElapsed = 0;
        ladderGame.isPlaying = true;
        ladderGame.stopped = false;
        ladderGame.trailPoints = [];
        
        // Инициализация позиции птицы
        const gameField = document.getElementById('ladderGameField');
        if (gameField) {
            ladderGame.birdX = gameField.offsetWidth / 2;
            ladderGame.birdY = 50;
        } else {
            ladderGame.birdX = 200;
            ladderGame.birdY = 50;
        }
        ladderGame.cameraOffsetY = 0;
        
        // Показываем игровое поле
        const betSelection = document.getElementById('ladderBetSelection');
        const gameFieldEl = document.getElementById('ladderGameField');
        const result = document.getElementById('ladderResult');
        const explosion = document.getElementById('ladderExplosion');
        const stopBtn = document.getElementById('ladderStopBtn');
        // countdownEl уже объявлен выше в функции
        
        if (betSelection) betSelection.style.display = 'block';
        if (gameFieldEl) gameFieldEl.style.display = 'block';
        if (result) result.style.display = 'none';
        if (explosion) explosion.style.display = 'none';
        if (stopBtn) stopBtn.style.display = 'none'; // В демо нет кнопки STOP
        if (countdownEl) countdownEl.style.display = 'none';
        
        // Показываем ракету в начале демо-игры
        const rocketEl = document.getElementById('ladderRocket');
        if (rocketEl) {
            rocketEl.style.display = 'block';
            rocketEl.classList.remove('rocket-fall');
        }
        
        // Обновляем UI
        updateLadderUI();
        
        // Запускаем игровой цикл
        if (ladderGame.gameLoop) {
            clearInterval(ladderGame.gameLoop);
        }
        
        ladderGame.gameLoop = setInterval(() => {
            updateLadderGame();
        }, 100);
        
        // Запускаем таймер (увеличение множителя)
        if (ladderGame.timeLoop) {
            clearInterval(ladderGame.timeLoop);
        }
        
        ladderGame.timeLoop = setInterval(() => {
            if (ladderGame.isPlaying && !ladderGame.stopped) {
                ladderGame.timeElapsed += 0.1;
                ladderGame.multiplier += 0.01;
                
                // Проверка на взрыв (используется случайный шанс в updateLadderGame)
                updateLadderUI();
            }
        }, 100);
    }
    
    // Перезапуск игры лесенка
    function restartLadderGame() {
        // Останавливаем игру
        if (ladderGame.gameLoop) {
            clearInterval(ladderGame.gameLoop);
            ladderGame.gameLoop = null;
        }
        
        if (ladderGame.timeLoop) {
            clearInterval(ladderGame.timeLoop);
            ladderGame.timeLoop = null;
        }
        
        ladderGame.isPlaying = false;
        ladderGame.stopped = false;
        
        // Сбрасываем UI
        const betSelection = document.getElementById('ladderBetSelection');
        const gameField = document.getElementById('ladderGameField');
        const result = document.getElementById('ladderResult');
        const explosion = document.getElementById('ladderExplosion');
        const stopBtn = document.getElementById('ladderStopBtn');
        const countdownEl = document.getElementById('ladderCountdown');
        
        if (betSelection) betSelection.style.display = 'block';
        if (gameField) gameField.style.display = 'block';
        if (result) result.style.display = 'none';
        if (explosion) explosion.style.display = 'none';
        if (stopBtn) stopBtn.style.display = 'none';
        if (countdownEl) countdownEl.style.display = 'none';
        
        // Обновляем множитель
        updateLadderUI();
    }
    
    // Экспортируем функции лесенки
    try {
        window.startLadderGame = startLadderGame;
        window.startLadderGameFromInput = startLadderGameFromInput;
        window.restartLadderGame = restartLadderGame;
        window.stopLadderGame = stopLadderGame;
    } catch (e) {
        console.error('Ошибка экспорта функций лесенки:', e);
    }
    
    // Функция инициализации приложения
    function initializeApp() {
        console.log('Инициализация приложения...');
        try {
            // Устанавливаем баланс если он 0 или невалидный
            if (!state.balance || state.balance <= 0 || isNaN(state.balance)) {
                console.log('Баланс невалидный, устанавливаем 1000');
                state.balance = 1000;
                localStorage.setItem('balance', '1000');
            }
            console.log('Текущий баланс:', state.balance);
            
            // Обновляем UI сразу (с проверкой DOM)
            try {
                console.log('Обновление UI...');
                if (typeof updateBalance === 'function') {
                    updateBalance();
                    console.log('Баланс обновлен');
                } else {
                    console.error('updateBalance не является функцией!');
                }
                if (typeof updateInventory === 'function') {
                    updateInventory();
                }
                if (typeof updateWinsBar === 'function') {
                    updateWinsBar();
                }
            } catch (e) {
                console.error('Ошибка обновления UI:', e);
            }
            
            if (document.body) {
                document.body.style.backgroundColor = '#000000';
            }
            if (document.documentElement) {
                document.documentElement.style.backgroundColor = '#000000';
            }
            
            // Telegram WebApp (с проверкой)
            try {
                if (tg && tg.ready) tg.ready();
                if (tg && tg.expand) tg.expand();
                if (tg && tg.setHeaderColor) tg.setHeaderColor('#000000');
                if (tg && tg.setBackgroundColor) tg.setBackgroundColor('#000000');
            } catch (tgError) {
                console.warn('Telegram WebApp не доступен:', tgError);
            }
            
            console.log('Инициализация завершена успешно');
            console.log('Текущий баланс:', state.balance);
            
            // Дополнительная проверка баланса после инициализации
            if (state.balance <= 0) {
                console.warn('Баланс 0 или отрицательный после инициализации, исправляем');
                state.balance = 1000;
                localStorage.setItem('balance', '1000');
                updateBalance();
            }
        } catch (error) {
            console.error('Ошибка инициализации:', error);
            // Устанавливаем баланс в любом случае
            state.balance = 1000;
            localStorage.setItem('balance', '1000');
            try {
                updateBalance();
            } catch (e) {
                console.error('Не удалось обновить баланс:', e);
                // Принудительно устанавливаем баланс в UI
                const balanceEl = document.getElementById('balanceAmount');
                if (balanceEl) {
                    balanceEl.textContent = '1000 ⭐';
                }
            }
        }
    }
    
    // Инициализация при загрузке
    function onDOMReady() {
        initializeApp();
        // Онлайн-индикатор
        try {
            initOnlineIndicator();
        } catch (e) {
            console.error('Ошибка инициализации онлайн-индикатора:', e);
        }
        
        // Загружаем последнюю секцию
        try {
    const lastSection = localStorage.getItem('lastSection');
            if (lastSection && lastSection !== 'casePageSection') {
                setTimeout(() => {
                    try {
                        if (typeof switchSection === 'function') {
                            switchSection(lastSection);
                        }
                    } catch (e) {
                        console.error('Ошибка переключения секции:', e);
                        if (typeof switchSection === 'function') {
                            switchSection('inventory');
                        }
                    }
                }, 100);
            } else {
                if (typeof switchSection === 'function') {
                    switchSection('inventory');
                }
            }
        } catch (e) {
            console.error('Ошибка загрузки секции:', e);
        }
        
        // Инициализируем колесо апгрейда
        try {
            const wheel = document.getElementById('wheelContent');
            if (wheel && typeof updateWheelVisual === 'function') {
                updateWheelVisual(0);
            }
        } catch (e) {
            console.error('Ошибка инициализации колеса:', e);
        }
        
        // Инициализируем игру Птица
        try {
            if (typeof initBirdGame === 'function') {
                initBirdGame();
            }
        } catch (e) {
            console.error('Ошибка инициализации игры птица:', e);
        }
        
        // Запускаем автоматический режим лесенки
        try {
            if (typeof startAutoLadderGame === 'function') {
                startAutoLadderGame();
            }
        } catch (e) {
            console.error('Ошибка автозапуска лесенки:', e);
        }
        
        // Создаем фон для лесенки
        try {
            if (typeof createLadderPatterns === 'function') {
                createLadderPatterns();
            }
        } catch (e) {
            console.error('Ошибка создания фона:', e);
        }
        
        // Инициализируем анимацию дракона
        try {
            setTimeout(function() {
                if (typeof initDragonAnimationOnReady === 'function') {
                    initDragonAnimationOnReady();
                }
            }, 1000);
        } catch (e) {
            console.error('Ошибка инициализации анимации дракона:', e);
        }
        
        // Удаляем нежелательные элементы
        try {
            if (typeof removeAllUnwantedElements === 'function') {
                removeAllUnwantedElements();
                setInterval(removeAllUnwantedElements, 500);
    setTimeout(removeAllUnwantedElements, 100);
    setTimeout(removeAllUnwantedElements, 500);
    setTimeout(removeAllUnwantedElements, 1000);
            }
        } catch (e) {
            console.error('Ошибка удаления элементов:', e);
        }
    }
    
    // Запускаем инициализацию
    console.log('Запуск инициализации, readyState:', document.readyState);
    if (document.readyState === 'loading') {
        console.log('Ожидание DOMContentLoaded...');
        document.addEventListener('DOMContentLoaded', function() {
            console.log('DOMContentLoaded сработал');
            onDOMReady();
        });
    } else {
        console.log('DOM уже загружен, запускаем сразу');
        onDOMReady();
    }
    
    // Дополнительная проверка через небольшую задержку
    setTimeout(function() {
        console.log('=== ПРОВЕРКА СОСТОЯНИЯ ПРИЛОЖЕНИЯ ===');
        if (typeof window.switchSection === 'function') {
            console.log('✓ switchSection экспортирована');
        } else {
            console.error('✗ switchSection НЕ экспортирована!');
        }
        if (typeof window.showWalletMenu === 'function') {
            console.log('✓ showWalletMenu экспортирована');
        } else {
            console.error('✗ showWalletMenu НЕ экспортирована!');
        }
        const balanceEl = document.getElementById('balanceAmount');
        if (balanceEl) {
            console.log('✓ Элемент баланса найден, значение:', balanceEl.textContent);
        } else {
            console.error('✗ Элемент баланса НЕ найден!');
        }
        console.log('Текущий баланс в state:', state.balance);
        console.log('=====================================');
    }, 200);
    
    if (document.readyState === 'loading') {
        removeAllUnwantedElements();
    }
    
    const observer = new MutationObserver(() => {
        removeAllUnwantedElements();
    });
    
    if (document.body) {
        observer.observe(document.body, {
            childList: true,
            subtree: true,
            attributes: true
        });
    }
    // Показать сообщение о следующем раунде
    function showNextRoundMessage(message) {
        // Создаем или находим элемент для сообщения
        let messageEl = document.getElementById('nextRoundMessage');
        if (!messageEl) {
            messageEl = document.createElement('div');
            messageEl.id = 'nextRoundMessage';
            messageEl.className = 'next-round-message';
            const betSelection = document.getElementById('ladderBetSelection');
            if (betSelection) {
                betSelection.insertBefore(messageEl, betSelection.firstChild);
            }
        }
        
        messageEl.textContent = message;
        messageEl.style.display = 'block';
        
        // Скрываем сообщение через 5 секунд
        setTimeout(() => {
            if (messageEl) {
                messageEl.style.display = 'none';
            }
        }, 5000);
    }
    
    // Обновление списка игроков
    function updateLadderPlayersList() {
        const playersContent = document.getElementById('ladderPlayersContent');
        if (!playersContent) return;
        
        // Фильтруем остановленных игроков
        const activePlayers = ladderGame.players.filter(p => !p.stopped);
        
        if (activePlayers.length === 0) {
            playersContent.innerHTML = '<div class="no-players">Нет активных игроков</div>';
            return;
        }
        
        // Обновляем выигрыши игроков на основе текущего множителя (только если игра идет)
        if (ladderGame.isPlaying && !ladderGame.stopped) {
            activePlayers.forEach(player => {
                // Выигрыш = ставка * множитель (растет пока птица летит)
                // Но только для игроков, которые уже в игре (не для тех, кто ждет следующего раунда)
                if (!player.waitingForNextRound) {
                    player.currentWin = Math.floor(player.bet * ladderGame.multiplier);
                } else {
                    // Для игроков, ожидающих следующего раунда, выигрыш = ставка
                    player.currentWin = player.bet;
                }
            });
        }
        
        // Сортируем активных игроков по выигрышу (по убыванию)
        const sortedPlayers = [...activePlayers].sort((a, b) => b.currentWin - a.currentWin);
        
        // Генерируем HTML
        playersContent.innerHTML = sortedPlayers.map((player, index) => {
            return `
                <div class="player-item">
                    <span class="player-name">${player.name}</span>
                    <span class="player-bet">Ставка: ${player.bet} ⭐</span>
                    <span class="player-win">Выигрыш: ${player.currentWin} ⭐</span>
                </div>
            `;
        }).join('');
    }
    
    // Финальная проверка после загрузки
    setTimeout(function() {
        console.log('=== ФИНАЛЬНАЯ ПРОВЕРКА ===');
        console.log('window.appLoaded:', window.appLoaded);
        console.log('state.balance:', state.balance);
        console.log('window.switchSection:', typeof window.switchSection);
        console.log('window.showWalletMenu:', typeof window.showWalletMenu);
        console.log('Элемент баланса:', document.getElementById('balanceAmount') ? 'найден' : 'НЕ НАЙДЕН');
        console.log('=======================');
        
        // Принудительно обновляем баланс еще раз
        if (typeof updateBalance === 'function') {
            updateBalance();
        }
        
        // Делаем state доступным глобально для отладки
        window.state = state;
        console.log('state доступен глобально как window.state');
    }, 500);
    
    // Экспортируем updateBalance для отладки
    window.updateBalance = updateBalance;
    console.log('updateBalance экспортирована глобально');
    
    // ==================== АНИМАЦИЯ ПТИЧКИ ====================
    let dragonAnimation = {
        canvas: null,
        ctx: null,
        x: 0, // Позиция X (движется вперед)
        y: 0, // Позиция Y
        animationId: null,
        centerY: 0, // Центральная позиция Y
        dragonSize: 50, // Размер дракона
        wingAngle: 0, // Угол крыльев для анимации (0-2π за 0.3 секунды)
        wingTime: 0, // Время для анимации крыльев (0-0.3 секунды)
        isActive: false,
        isFalling: false, // Состояние падения
        fallSpeed: 0, // Скорость падения
        fallAcceleration: 0.8, // Ускорение падения
        rotation: 0, // Угол вращения при падении
        forwardSpeed: 0.5, // Скорость движения вперед
        startX: 0 // Начальная позиция X
    };
    
    // Инициализация анимации дракона
    function initDragonAnimation() {
        const canvas = document.getElementById('birdAnimationCanvas'); // ID остается для совместимости
        if (!canvas) {
            console.log('Canvas для анимации дракона не найден');
            return;
        }
        
        const gameField = document.getElementById('ladderGameField');
        if (!gameField) return;
        
        // Устанавливаем размеры canvas
        canvas.width = gameField.offsetWidth || 400;
        canvas.height = gameField.offsetHeight || 400;
        
        dragonAnimation.canvas = canvas;
        dragonAnimation.ctx = canvas.getContext('2d');
        dragonAnimation.centerY = canvas.height * 0.3; // Дракон в верхней трети экрана
        dragonAnimation.y = dragonAnimation.centerY;
        dragonAnimation.x = canvas.width / 2; // Дракон по центру экрана (на месте)
        dragonAnimation.startX = canvas.width / 2;
        dragonAnimation.isFalling = false;
        dragonAnimation.fallSpeed = 0;
        dragonAnimation.rotation = 0;
        dragonAnimation.wingTime = 0;
        dragonAnimation.wingAngle = 0;
        dragonAnimation.lastTime = performance.now();
        
        // Запускаем анимацию
        dragonAnimation.isActive = true;
        animateDragon();
        
        // Обновляем размеры при изменении размера окна
        window.addEventListener('resize', function() {
            if (gameField && canvas) {
                canvas.width = gameField.offsetWidth || 400;
                canvas.height = gameField.offsetHeight || 400;
                dragonAnimation.centerY = canvas.height * 0.3;
                dragonAnimation.startX = canvas.width / 2;
                if (!dragonAnimation.isFalling) {
                    dragonAnimation.y = dragonAnimation.centerY;
                    dragonAnimation.x = dragonAnimation.startX;
                }
            }
        });
    }
    
    // Функция анимации дракона
    function animateDragon() {
        if (!dragonAnimation.isActive || !dragonAnimation.ctx || !dragonAnimation.canvas) {
            return;
        }
        
        const ctx = dragonAnimation.ctx;
        const canvas = dragonAnimation.canvas;
        const now = performance.now();
        const deltaTime = (now - (dragonAnimation.lastTime || now)) / 1000; // В секундах
        dragonAnimation.lastTime = now;
        
        // Очищаем canvas
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        // Если дракон падает
        if (dragonAnimation.isFalling) {
            // Увеличиваем скорость падения
            dragonAnimation.fallSpeed += dragonAnimation.fallAcceleration;
            dragonAnimation.y += dragonAnimation.fallSpeed;
            // Вращение при падении
            dragonAnimation.rotation += 0.1;
            
            // Если дракон упал за пределы экрана, скрываем его
            if (dragonAnimation.y > canvas.height + dragonAnimation.dragonSize * 2) {
                // Дракон исчез, не сбрасываем - останется скрытым до следующего раунда
                dragonAnimation.isFalling = false;
            }
        } else {
            // Дракон на месте: только машет крыльями
            // Небольшое покачивание вверх-вниз при махании крыльями
            dragonAnimation.y = dragonAnimation.centerY + Math.sin(dragonAnimation.wingTime * Math.PI * 2) * 3;
            
            // Дракон остается на месте (по центру)
            dragonAnimation.x = dragonAnimation.startX;
            
            // Обновляем анимацию крыльев: 0.3 секунды на полный цикл
            dragonAnimation.wingTime += deltaTime;
            if (dragonAnimation.wingTime >= 0.3) {
                dragonAnimation.wingTime = 0; // Сбрасываем цикл
            }
            // Угол крыльев: от 0 до 2π за 0.3 секунды
            dragonAnimation.wingAngle = (dragonAnimation.wingTime / 0.3) * Math.PI * 2;
        }
        
        // Рисуем дракона (только если не упал за экран)
        if (dragonAnimation.y < canvas.height + dragonAnimation.dragonSize * 2) {
            drawDragon(ctx, dragonAnimation.x, dragonAnimation.y, dragonAnimation.wingAngle, dragonAnimation.isFalling, dragonAnimation.rotation);
        }
        
        // Продолжаем анимацию
        dragonAnimation.animationId = requestAnimationFrame(animateDragon);
    }
    
    // Функция рисования дракона
    function drawDragon(ctx, x, y, wingAngle, isFalling, rotation) {
        ctx.save();
        ctx.translate(x, y);
        
        // Если падает, вращаем дракона
        if (isFalling) {
            ctx.rotate(rotation); // Вращение при падении
        }
        
        const size = dragonAnimation.dragonSize;
        const pinkColor = '#FF69B4'; // Розовый цвет дракона
        const lightPinkColor = '#FFB6C1'; // Светло-розовый для деталей
        
        // Тело дракона (более узнаваемая форма - вытянутое тело)
        ctx.fillStyle = pinkColor;
        ctx.beginPath();
        ctx.ellipse(0, 0, size * 0.6, size * 0.3, 0, 0, Math.PI * 2);
        ctx.fill();
        
        // Голова дракона (более крупная и узнаваемая)
        ctx.fillStyle = pinkColor;
        ctx.beginPath();
        ctx.arc(size * 0.5, -size * 0.05, size * 0.35, 0, Math.PI * 2);
        ctx.fill();
        
        // Морда/нос дракона (более выраженный)
        ctx.fillStyle = lightPinkColor;
        ctx.beginPath();
        ctx.ellipse(size * 0.7, 0, size * 0.2, size * 0.12, 0, 0, Math.PI * 2);
        ctx.fill();
        
        // Ноздри
        ctx.fillStyle = '#FF1493';
        ctx.beginPath();
        ctx.arc(size * 0.65, -size * 0.02, 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(size * 0.65, size * 0.02, 3, 0, Math.PI * 2);
        ctx.fill();
        
        // Глаза (более выразительные)
        ctx.fillStyle = '#000';
        ctx.beginPath();
        ctx.arc(size * 0.55, -size * 0.12, 5, 0, Math.PI * 2);
        ctx.fill();
        // Блик в глазу
        ctx.fillStyle = '#FFF';
        ctx.beginPath();
        ctx.arc(size * 0.56, -size * 0.13, 2, 0, Math.PI * 2);
        ctx.fill();
        
        // Крылья (анимированные) - машут только если не падает
        if (!isFalling) {
            ctx.fillStyle = lightPinkColor;
            // Крылья машут вверх-вниз: от -45 до +45 градусов
            const wingRotation = Math.sin(wingAngle) * 0.8; // От -0.8 до +0.8 радиан (более выраженное движение)
            
            // Левое крыло (нижнее)
            ctx.save();
            ctx.translate(-size * 0.2, size * 0.1);
            ctx.rotate(wingRotation);
            ctx.beginPath();
            // Крыло в форме перевернутой капли
            ctx.moveTo(0, 0);
            ctx.quadraticCurveTo(-size * 0.3, -size * 0.2, -size * 0.5, 0);
            ctx.quadraticCurveTo(-size * 0.3, size * 0.2, 0, 0);
            ctx.closePath();
            ctx.fill();
            ctx.restore();
            
            // Правое крыло (верхнее)
            ctx.save();
            ctx.translate(-size * 0.2, -size * 0.1);
            ctx.rotate(-wingRotation);
            ctx.beginPath();
            // Крыло в форме капли
            ctx.moveTo(0, 0);
            ctx.quadraticCurveTo(-size * 0.3, size * 0.2, -size * 0.5, 0);
            ctx.quadraticCurveTo(-size * 0.3, -size * 0.2, 0, 0);
            ctx.closePath();
            ctx.fill();
            ctx.restore();
        } else {
            // При падении крылья не машут (опущены)
            ctx.fillStyle = lightPinkColor;
            // Левое крыло (опущено)
            ctx.beginPath();
            ctx.moveTo(-size * 0.2, size * 0.1);
            ctx.quadraticCurveTo(-size * 0.4, size * 0.3, -size * 0.5, size * 0.15);
            ctx.quadraticCurveTo(-size * 0.4, size * 0.05, -size * 0.2, size * 0.1);
            ctx.closePath();
            ctx.fill();
            // Правое крыло (опущено)
            ctx.beginPath();
            ctx.moveTo(-size * 0.2, -size * 0.1);
            ctx.quadraticCurveTo(-size * 0.4, -size * 0.3, -size * 0.5, -size * 0.15);
            ctx.quadraticCurveTo(-size * 0.4, -size * 0.05, -size * 0.2, -size * 0.1);
            ctx.closePath();
            ctx.fill();
        }
        
        // Хвост дракона (более длинный и извилистый)
        ctx.fillStyle = pinkColor;
        ctx.beginPath();
        ctx.moveTo(-size * 0.6, 0);
        ctx.quadraticCurveTo(-size * 0.8, -size * 0.2, -size * 0.9, -size * 0.1);
        ctx.quadraticCurveTo(-size * 1.0, 0, -size * 0.9, size * 0.1);
        ctx.quadraticCurveTo(-size * 0.8, size * 0.2, -size * 0.6, 0);
        ctx.closePath();
        ctx.fill();
        
        // Кончик хвоста
        ctx.fillStyle = lightPinkColor;
        ctx.beginPath();
        ctx.arc(-size * 0.95, 0, size * 0.08, 0, Math.PI * 2);
        ctx.fill();
        
        // Шипы на спине (более выраженные)
        ctx.fillStyle = lightPinkColor;
        for (let i = 0; i < 4; i++) {
            const spikeX = -size * 0.4 + i * size * 0.2;
            ctx.beginPath();
            ctx.moveTo(spikeX, -size * 0.25);
            ctx.lineTo(spikeX + size * 0.06, -size * 0.35);
            ctx.lineTo(spikeX - size * 0.06, -size * 0.35);
            ctx.closePath();
            ctx.fill();
        }
        
        ctx.restore();
    }
    
    // Функция падения дракона при взрыве
    function makeDragonFall() {
        if (dragonAnimation.isActive) {
            dragonAnimation.isFalling = true;
            dragonAnimation.fallSpeed = 0; // Начинаем с нулевой скорости
            dragonAnimation.rotation = 0; // Начинаем вращение с нуля
        }
    }
    
    // Сброс дракона в начальное положение
    function resetDragonPosition() {
        if (dragonAnimation.canvas) {
            dragonAnimation.isFalling = false;
            dragonAnimation.fallSpeed = 0;
            dragonAnimation.rotation = 0;
            dragonAnimation.y = dragonAnimation.centerY;
            dragonAnimation.x = dragonAnimation.startX;
            dragonAnimation.wingTime = 0;
            dragonAnimation.wingAngle = 0;
        }
    }
    
    // Остановка анимации
    function stopDragonAnimation() {
        dragonAnimation.isActive = false;
        if (dragonAnimation.animationId) {
            cancelAnimationFrame(dragonAnimation.animationId);
            dragonAnimation.animationId = null;
        }
    }
    
    // Запуск анимации
    function startDragonAnimation() {
        if (!dragonAnimation.isActive) {
            dragonAnimation.isActive = true;
            dragonAnimation.lastTime = performance.now();
            animateDragon();
        }
    }
    
    // Инициализация при загрузке DOM
    function initDragonAnimationOnReady() {
        // Ждем, пока секция ladder будет доступна
        setTimeout(function() {
            const gameField = document.getElementById('ladderGameField');
            if (gameField) {
                initDragonAnimation();
            }
        }, 500);
    }
    
    // Экспортируем функции для управления анимацией (сохраняем старые имена для совместимости)
    window.startBirdAnimation = startDragonAnimation;
    window.stopBirdAnimation = stopDragonAnimation;
    window.initBirdAnimation = initDragonAnimation;
    window.initBirdAnimationOnReady = initDragonAnimationOnReady;
    window.makeBirdFall = makeDragonFall;
    window.resetBirdPosition = resetDragonPosition;
    
    // Новые функции с правильными именами
    window.startDragonAnimation = startDragonAnimation;
    window.stopDragonAnimation = stopDragonAnimation;
    window.initDragonAnimation = initDragonAnimation;
    window.initDragonAnimationOnReady = initDragonAnimationOnReady;
    window.makeDragonFall = makeDragonFall;
    window.resetDragonPosition = resetDragonPosition;
    
    // Функция обновления истории множителей
    function updateMultiplierHistory() {
        const historyContent = document.getElementById('ladderHistoryContent');
        if (!historyContent) return;
        
        if (!ladderGame.multiplierHistory || ladderGame.multiplierHistory.length === 0) {
            historyContent.innerHTML = '<div class="history-empty">История пуста</div>';
            return;
        }
        
        // Показываем последние 7 раундов (от нового к старому)
        const history = [...ladderGame.multiplierHistory].reverse(); // Переворачиваем, чтобы новый был первым
        historyContent.innerHTML = '';
        
        history.forEach((multiplier, index) => {
            const historyItem = document.createElement('div');
            historyItem.className = 'history-item';
            
            // Определяем цвет в зависимости от множителя
            let itemClass = 'history-item-low';
            if (multiplier >= 10) {
                itemClass = 'history-item-high';
            } else if (multiplier >= 5) {
                itemClass = 'history-item-medium';
            }
            
            historyItem.classList.add(itemClass);
            historyItem.textContent = `x${multiplier.toFixed(2)}`;
            historyContent.appendChild(historyItem);
        });
    }
    
    // Экспортируем функцию обновления истории
    window.updateMultiplierHistory = updateMultiplierHistory;
    
    // ==================== БИТВЫ ====================
    const battlesGame = {
        isActive: false,
        countdown: 13,
        countdownInterval: null,
        gameNumber: 33535,
        participants: [],
        bestValue: 9669.74,
        lastValue: 13.18,
        gifts: 5,
        giftsValue: 9.4,
        currentMode: 'dice', // dice | arena | wheel
        wheelSegments: [
            { percent: 40, color: '#ef4444', icon: '🐦', label: '40%' },
            { percent: 20, color: '#8B4513', icon: 'ZS', label: '20%' },
            { percent: 20, color: '#fbbf24', icon: '💻', label: '20%' },
            { percent: 20, color: '#f97316', icon: '👤', label: '20%' }
        ]
    };

    // Мини-игра Dice
    const diceGame = {
        currentValue: 6,
        chosenNumber: 1,
        countdown: 15,
        countdownInterval: null,
        autoRollInterval: null,
        // {name, amount, type: 'stars' | 'gift', chosen, gift?, giftValue?}
        participants: [],
        selectingGift: false,
        chooseHandlersInited: false
    };

    // Оценка базовой стоимости подарка в звёздах
    function getGiftBaseValue(item) {
        if (!item) return 100;
        if (typeof item.value === 'number') return item.value;
        if (typeof item.price === 'number') return item.price;
        // Простейшая эвристика по редкости имени
        if (item.rarity === 'legendary') return 1000;
        if (item.rarity === 'epic') return 500;
        if (item.rarity === 'rare') return 250;
        return 100;
    }
    
    // Инициализация игры битв
    function initBattlesGame() {
        createBattlesWheel();
        startBattlesCountdown();
        updateBattlesParticipants();
        updateBattlesStats();
    }

    // Инициализация Dice-игры (запуск таймера)
    function initDiceGame() {
        // Если уже работает — не запускаем повторно
        if (diceGame.countdownInterval) return;

        startDiceRound();
    }

    function startDiceRound() {
        diceGame.countdown = 15;
        updateDiceCountdown();

        // Запускаем таймер 15..1
        if (diceGame.countdownInterval) {
            clearInterval(diceGame.countdownInterval);
        }
        diceGame.countdownInterval = setInterval(() => {
            diceGame.countdown--;
            updateDiceCountdown();

            if (diceGame.countdown <= 0) {
                clearInterval(diceGame.countdownInterval);
                diceGame.countdownInterval = null;
                rollDice();
                // Через 1 секунду запускаем новый раунд
                setTimeout(startDiceRound, 1000);
            }
        }, 1000);
    }

    function updateDiceCountdown() {
        const el = document.getElementById('diceCountdown');
        if (!el) return;
        el.textContent = diceGame.countdown;
    }

    // Бросок кубика
    function rollDice() {
        const cubeEl = document.querySelector('.dice-cube');
        if (cubeEl) {
            cubeEl.classList.add('rolling');
        }

        // Распределение шансов: 1 — реже, 2-4 чаще, 5-6 средне
        const r = Math.random();
        let value;
        if (r < 0.10) {
            value = 1;
        } else if (r < 0.55) {
            // 2–4
            value = 2 + Math.floor(Math.random() * 3); // 2,3,4
        } else {
            // 5–6
            value = 5 + Math.floor(Math.random() * 2); // 5,6
        }

        // Не даём два раза подряд одно и то же значение
        if (value === diceGame.currentValue) {
            value = ((value % 6) + 1);
        }

        // Небольшая задержка, чтобы показать анимацию
        setTimeout(() => {
            diceGame.currentValue = value;

            const valueEl = document.getElementById('diceCurrentValue');
            if (valueEl) {
                valueEl.textContent = String(value);
            }

            if (cubeEl) {
                cubeEl.classList.remove('rolling');
            }

            // Расчитываем выигрыши
            resolveDiceBets(value);
        }, 550);
    }

    // Обработка ставок
    function resolveDiceBets(rolled) {
        if (!diceGame.participants.length) return;

        diceGame.participants.forEach(p => {
            // Проигрыш — просто пропускаем, звезды уже списаны, подарок уже убран из инвентаря
            if (p.chosen !== rolled) {
                return;
            }

            let multiplier = 1.5;
            if (rolled === 1) {
                multiplier = 3;
            } else if (rolled === 5 || rolled === 6) {
                multiplier = 2;
            } // 2-4 уже 1.5

            const totalReturn = Math.floor(p.amount * multiplier); // общая сумма, включая ставку

            if (p.type === 'stars') {
                // Ставка уже списана ранее, возвращаем всю сумму с множителем
                state.balance += totalReturn;
                updateBalance();
            } else if (p.type === 'gift' && p.gift) {
                // При выигрыше возвращаем подарок в инвентарь
                state.inventory.push(p.gift);
                localStorage.setItem('inventory', JSON.stringify(state.inventory));
                updateInventory();

                // Дополнительно выдаём звезды на основе стоимости подарка
                const baseValue = p.giftValue || getGiftBaseValue(p.gift);
                const bonusStars = Math.floor(baseValue * (multiplier - 1)); // "поверх" стоимости подарка

                if (bonusStars > 0) {
                    state.balance += bonusStars;
                    updateBalance();
                }
            }
        });

        // Очищаем список участников после раунда
        diceGame.participants = [];
        updateDiceParticipants();
    }

    function updateDiceParticipants() {
        const list = document.getElementById('diceParticipantsList');
        if (!list) return;

        if (!diceGame.participants.length) {
            list.innerHTML = '<div class="dice-participants-empty">No bets yet</div>';
            return;
        }

        list.innerHTML = diceGame.participants.map(p => `
            <div class="dice-participant-row">
                <span class="dice-participant-name">${p.name}</span>
                <span class="dice-participant-bet">${p.amount} ${p.type === 'stars' ? '⭐' : '🎁'}</span>
            </div>
        `).join('');
    }

    // Добавление ставки звёздами (минимум 100)
    function diceAddStars() {
        const minBet = 100;
        const input = document.getElementById('diceBetInput');
        if (!input) return;

        let amount = parseInt(input.value, 10);
        if (isNaN(amount) || amount < minBet) {
            // Подсказываем и даём возможность сразу ввести корректную сумму
            if (tg && tg.showAlert) {
                tg.showAlert(`Enter stars amount (min ${minBet})`);
            }
            input.focus();
            if (isNaN(amount) || amount <= 0) {
                input.value = String(minBet);
            }
            return;
        }

        if (state.balance < amount) {
            if (tg && tg.showAlert) {
                tg.showAlert('Not enough stars for this bet');
            }
            return;
        }

        // Списываем звёзды
        state.balance -= amount;
        updateBalance();

        const playerName = (tg && tg.initDataUnsafe && tg.initDataUnsafe.user)
            ? (tg.initDataUnsafe.user.first_name || 'Player')
            : 'Player';

        diceGame.participants.push({
            name: playerName,
            amount: amount,
            type: 'stars',
            chosen: diceGame.chosenNumber
        });

        updateDiceParticipants();
    }

    // Добавление подарка как ставки
    function diceAddGift() {
        // Открываем инвентарь, чтобы пользователь выбрал подарок
        diceGame.selectingGift = true;
        switchSection('inventory');
        if (tg && tg.showAlert) {
            tg.showAlert('Choose a gift in inventory to use in Dice.');
        }
    }

    // Выбор числа 1–6 пользователем
    function initDiceChooseHandlers() {
        if (diceGame.chooseHandlersInited) return;
        const container = document.getElementById('diceChooseButtons');
        if (!container) return;

        container.addEventListener('click', (e) => {
            const btn = e.target.closest('.dice-choose-btn');
            if (!btn) return;

            const value = parseInt(btn.dataset.value, 10);
            if (!value) return;

            diceGame.chosenNumber = value;

            container.querySelectorAll('.dice-choose-btn').forEach(b => {
                b.classList.toggle('active', b === btn);
            });
        });

        diceGame.chooseHandlersInited = true;
    }

    // Переключение режима битв (UI + состояние)
    function switchBattlesMode(mode) {
        battlesGame.currentMode = mode;
        
        // Подсветка карточек-меню (работает в основном экране битв)
        const cards = document.querySelectorAll('.battle-card');
        cards.forEach(card => {
            if (card.dataset.mode === mode) {
                card.classList.add('active');
            } else {
                card.classList.remove('active');
            }
        });

        // Переход в отдельный экран мини-игры
        if (typeof switchSection === 'function') {
            if (mode === 'dice') {
                switchSection('battlesDice');
            } else if (mode === 'arena') {
                switchSection('battlesArena');
            } else if (mode === 'wheel') {
                switchSection('battlesWheel');
            }
        }
        
        // Пока у нас реализован только режим с колесом,
        // остальные режимы (Field, Dice) используют тот же визуал,
        // но в будущем сюда можно добавить разные layout'ы.
        // Здесь можно, например, менять надписи/фон в зависимости от режима.
        // В центре колеса меняем подпись по режиму
        const startText = document.querySelector('.battles-start-text');
        if (startText) {
            if (mode === 'dice') {
                startText.textContent = 'Dice';
            } else if (mode === 'arena') {
                startText.textContent = 'Arena';
            } else if (mode === 'wheel') {
                startText.textContent = 'Wheel';
            }
        }
    }
    
    // Создание круговой диаграммы
    function createBattlesWheel() {
        const svg = document.getElementById('battlesWheelSvg');
        if (!svg) return;
        
        svg.innerHTML = '';
        
        const centerX = 200;
        const centerY = 200;
        const radius = 150;
        let currentAngle = 0;
        
        battlesGame.wheelSegments.forEach((segment, index) => {
            const angle = (segment.percent / 100) * 360;
            const startAngle = currentAngle;
            const endAngle = currentAngle + angle;
            
            // Вычисляем координаты для дуги
            const startAngleRad = (startAngle * Math.PI) / 180;
            const endAngleRad = (endAngle * Math.PI) / 180;
            
            const x1 = centerX + radius * Math.cos(startAngleRad);
            const y1 = centerY + radius * Math.sin(startAngleRad);
            const x2 = centerX + radius * Math.cos(endAngleRad);
            const y2 = centerY + radius * Math.sin(endAngleRad);
            
            const largeArcFlag = angle > 180 ? 1 : 0;
            
            // Создаем путь для сегмента
            const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
            const d = `M ${centerX} ${centerY} L ${x1} ${y1} A ${radius} ${radius} 0 ${largeArcFlag} 1 ${x2} ${y2} Z`;
            path.setAttribute('d', d);
            path.setAttribute('fill', segment.color);
            path.setAttribute('stroke', 'rgba(255, 255, 255, 0.3)');
            path.setAttribute('stroke-width', '2');
            path.setAttribute('opacity', '0.8');
            path.style.cursor = 'pointer';
            
            // Добавляем текст с процентом
            const textAngle = (startAngle + endAngle) / 2;
            const textAngleRad = (textAngle * Math.PI) / 180;
            const textRadius = radius * 0.7;
            const textX = centerX + textRadius * Math.cos(textAngleRad);
            const textY = centerY + textRadius * Math.sin(textAngleRad);
            
            const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
            text.setAttribute('x', textX);
            text.setAttribute('y', textY);
            text.setAttribute('text-anchor', 'middle');
            text.setAttribute('dominant-baseline', 'middle');
            text.setAttribute('fill', '#ffffff');
            text.setAttribute('font-size', '24');
            text.setAttribute('font-weight', '700');
            text.textContent = segment.label;
            
            // Добавляем иконку
            const iconText = document.createElementNS('http://www.w3.org/2000/svg', 'text');
            const iconRadius = radius * 0.4;
            const iconX = centerX + iconRadius * Math.cos(textAngleRad);
            const iconY = centerY + iconRadius * Math.sin(textAngleRad);
            iconText.setAttribute('x', iconX);
            iconText.setAttribute('y', iconY);
            iconText.setAttribute('text-anchor', 'middle');
            iconText.setAttribute('dominant-baseline', 'middle');
            iconText.setAttribute('fill', '#ffffff');
            iconText.setAttribute('font-size', '32');
            iconText.textContent = segment.icon;
            
            svg.appendChild(path);
            svg.appendChild(text);
            svg.appendChild(iconText);
            
            currentAngle = endAngle;
        });
    }
    
    // Таймер обратного отсчета
    function startBattlesCountdown() {
        const countdownEl = document.getElementById('battlesCountdown');
        if (!countdownEl) return;
        
        battlesGame.countdown = 13;
        updateCountdownDisplay();
        
        if (battlesGame.countdownInterval) {
            clearInterval(battlesGame.countdownInterval);
        }
        
        battlesGame.countdownInterval = setInterval(() => {
            battlesGame.countdown--;
            updateCountdownDisplay();
            
            if (battlesGame.countdown <= 0) {
                clearInterval(battlesGame.countdownInterval);
                battlesGame.countdown = 13;
                setTimeout(() => {
                    startBattlesCountdown();
                }, 1000);
            }
        }, 1000);
    }
    
    // Обновление отображения таймера
    function updateCountdownDisplay() {
        const countdownEl = document.getElementById('battlesCountdown');
        if (!countdownEl) return;
        
        const minutes = Math.floor(battlesGame.countdown / 60);
        const seconds = battlesGame.countdown % 60;
        countdownEl.textContent = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
    }
    
    // Обновление статистики
    function updateBattlesStats() {
        // Статистика обновляется автоматически
        // Можно добавить логику обновления bestValue и lastValue
    }
    
    // Обновление списка участников
    function updateBattlesParticipants() {
        const participantsList = document.getElementById('battlesParticipantsList');
        const participantsCount = document.getElementById('battlesParticipantsCount');
        
        if (participantsCount) {
            participantsCount.textContent = battlesGame.participants.length || 4;
        }
        
        if (!participantsList) return;
        
        // Демо участники
        const demoParticipants = [
            { name: 'Игрок 1', bet: 150 },
            { name: 'Игрок 2', bet: 200 },
            { name: 'Игрок 3', bet: 100 },
            { name: 'Игрок 4', bet: 250 }
        ];
        
        participantsList.innerHTML = demoParticipants.map(p => `
            <div class="battles-participant-item">
                <span class="participant-name">${p.name}</span>
                <span class="participant-bet">${p.bet} ⭐</span>
            </div>
        `).join('');
    }
    
    // Обработчики кликов по документу
    document.addEventListener('click', function(e) {
        // Выбор подарка из инвентаря для Dice
        if (diceGame && diceGame.selectingGift) {
            // Игнорируем клики по кнопкам действий инвентаря
            if (e.target.closest('.inventory-item-actions')) {
                return;
            }

            const main = e.target.closest('.inventory-item-main');
            if (main && typeof main.dataset.inventoryIndex !== 'undefined') {
                const idx = parseInt(main.dataset.inventoryIndex, 10);
                const item = state.inventory[idx];
                if (item) {
                    // Удаляем подарок из инвентаря на время ставки
                    state.inventory.splice(idx, 1);
                    localStorage.setItem('inventory', JSON.stringify(state.inventory));
                    updateInventory();

                    const playerName = item.name || 'Gift';
                    const giftValue = getGiftBaseValue(item);

                    diceGame.participants.push({
                        name: playerName,
                        amount: giftValue,
                        type: 'gift',
                        chosen: diceGame.chosenNumber,
                        gift: item,
                        giftValue: giftValue
                    });

                    diceGame.selectingGift = false;
                    updateDiceParticipants();
                    // Возвращаемся в Dice
                    switchSection('battlesDice');
                    if (tg && tg.showAlert) {
                        tg.showAlert(`Gift "${item.name}" added to Dice round.`);
                    }
                    return;
                }
            }
        }
        if (e.target.classList.contains('emoji-btn')) {
            const emoji = e.target.getAttribute('data-emoji');
            console.log('Нажата кнопка с эмодзи:', emoji);
            // Здесь можно добавить логику обработки нажатия
        }
        
        if (e.target.classList.contains('quick-buy')) {
            console.log('Быстрая покупка');
            // Здесь можно добавить логику быстрой покупки
        }
        
        if (e.target.classList.contains('add-gifts')) {
            console.log('Добавить подарки');
            // Здесь можно добавить логику добавления подарков
        }
    });

    // Экспортируем функции битв в глобальную область,
    // чтобы их можно было вызывать из HTML (onclick)
    window.switchBattlesMode = switchBattlesMode;
    window.initBattlesGame = initBattlesGame;
    window.diceAddStars = diceAddStars;
    window.diceAddGift = diceAddGift;
    
    // Экспортируем функции
    window.initBattlesGame = initBattlesGame;
})();
