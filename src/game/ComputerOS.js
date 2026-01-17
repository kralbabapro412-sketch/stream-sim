import * as THREE from 'three';

export class ComputerOS {
    constructor(game) {
        this.game = game;
        this.isOn = false;

        // OS States: 'off', 'booting', 'desktop', 'app'
        this.state = 'off';
        this.bootProgress = 0;
        this.currentApp = null;

        // Canvas for rendering
        this.canvas = document.createElement('canvas');
        this.canvas.width = 512;
        this.canvas.height = 320;
        this.ctx = this.canvas.getContext('2d');

        // Create texture
        this.texture = new THREE.CanvasTexture(this.canvas);
        this.texture.minFilter = THREE.LinearFilter;
        this.texture.magFilter = THREE.LinearFilter;

        // Mouse state
        this.mouseX = 0.5;
        this.mouseY = 0.5;
        this.lastClickTime = 0;
        this.selectedIcon = -1;
        this.hoveredIcon = -1;

        // Desktop icons
        this.icons = [
            { id: 'games', name: 'Oyunlar', emoji: '🎮', x: 30, y: 40 },
            { id: 'stream', name: 'Yayın', emoji: '📺', x: 30, y: 120 },
            { id: 'moneybox', name: 'MoneyBox', emoji: '💰', x: 30, y: 200 },
            { id: 'shop', name: 'Mağaza', emoji: '🛒', x: 120, y: 40 },
            { id: 'chat', name: 'LoveConnect', emoji: null, x: 120, y: 120 }, // Custom icon
            { id: 'cliptok', name: 'ClipTok', emoji: '🎵', x: 120, y: 200 }
        ];

        // Chat App Assets
        this.chatIcon = new Image();
        this.chatIcon.src = '/src/assets/story/icon.png';
        this.chatIconLoaded = false;
        this.chatIcon.onload = () => { this.chatIconLoaded = true; };

        this.storyPhoto1 = new Image();
        this.storyPhoto1.src = '/src/assets/story/photo1.png';
        this.storyPhoto1Loaded = false;
        this.storyPhoto1.onload = () => { this.storyPhoto1Loaded = true; };

        this.storyPhoto2 = new Image();
        this.storyPhoto2.src = '/src/assets/story/photo2.png';
        this.storyPhoto2Loaded = false;
        this.storyPhoto2.onload = () => { this.storyPhoto2Loaded = true; };

        // Chat State
        this.chatState = {
            currentStep: 0,
            history: [], // { sender: 'yuki'|'me', text: '', image: null }
            choices: [], // Current choices for player
            isTyping: false,
            scrollY: 0,
            targetScrollY: 0,
            maxScroll: 0,
            isUnlocked: false, // New flag: App is locked initially
            scrollbarRect: null,
            hoveredScroll: false,
            isDragging: false
        };

        // ClipTok State
        this.clipTokState = {
            lastClipTime: 0,
            cooldown: 0, // seconds remaining
            totalClips: 0,
            lastViralScore: 0
        };

        // Ece Storyline
        this.yukiStory = [
            // INTRO TRIGGER
            {
                id: 'intro_msg',
                sender: 'yuki',
                text: 'Selam... Yayını izliyordum da...',
                next: 0
            },
            {
                id: 0,
                delay: 1000,
                text: "Odanın ışıkları çok güzelmiş. Tıpkı gözlerin gibi.",
                sender: 'yuki',
                choices: [
                    { text: "Teşekkürler?", next: 1 },
                    { text: "Sen kimsin?", next: 2 }
                ]
            },
            {
                id: 1,
                text: "Utandın mı? Çok tatlısın hihi ^^",
                sender: 'yuki',
                next: 4
            },
            {
                id: 3,
                text: "Ben senin 1 numaralı hayranınım! Her saniyeni izliyorum.",
                sender: 'yuki',
                next: 4
            },
            {
                id: 4,
                delay: 1500,
                text: "Sana özel bir sürprizim var. Görmek ister misin?",
                sender: 'yuki',
                choices: [
                    { text: "Olur, gönder.", next: 5 },
                    { text: "Hayır, garipleşme.", next: 6 }
                ]
            },
            {
                id: 5,
                delay: 3000,
                text: "Bunu sadece senin için çektim... 🤫",
                sender: 'yuki',
                image: 'photo1',
                next: 7
            },
            {
                id: 6,
                delay: 2000,
                text: "Naz yapma... İstediğini biliyorum.",
                sender: 'yuki',
                next: 5 // Force progression
            },
            {
                id: 7,
                delay: 4000,
                text: "Daha fazlası da var... Ama önce bir şey yapmanı istiyorum.",
                sender: 'yuki',
                choices: [
                    { text: "Ne istiyorsun?", next: 8 },
                    { text: "Polisi arıyorum.", next: 9 }
                ]
            },
            {
                id: 8,
                delay: 2000,
                text: "Arkanı dön ve kameraya el salla. Sadece bana özel.",
                sender: 'yuki',
                next: 10
            },
            {
                id: 9,
                delay: 1000,
                text: "Polis bizi ayıramaz ki... Ben zaten...",
                sender: 'yuki',
                next: 8
            },
            {
                id: 10,
                delay: 3000,
                text: "BEKLE! O arkandaki gölge de ne?! 😱",
                sender: 'yuki',
                next: 99 // Cliffhanger
            },
            {
                id: 99,
                text: "[Kullanıcı Çevrimdışı]",
                sender: 'system'
            },
            // --- CHAPTER 2 ---
            {
                id: 11,
                // Triggered by unlockStoryChapter2
                text: "Geçen gün... o şeyden sonra bayılmışım.",
                sender: 'yuki',
                next: 12
            },
            {
                id: 12,
                delay: 2000,
                text: "Ama seni izlemeye devam ettim. Hiç bırakmadım.",
                sender: 'yuki',
                choices: [
                    { text: "Neler oluyor?", next: 13 },
                    { text: "Seni engelliyorum.", next: 14 }
                ]
            },
            {
                id: 13,
                text: "Biz birbirimiz için yaratıldık. Bak, sana bir sürprizim daha var...",
                sender: 'yuki',
                next: 15
            },
            {
                id: 14,
                text: "Engellemek mi? Hahaha... Pencerendeki kuşları kim besleyecek o zaman?",
                sender: 'yuki',
                next: 13 // Force path
            },
            {
                id: 15,
                delay: 3000,
                text: "Bunu beğendin mi? Sadece senin için... biraz daha cesur oldum. 🔥",
                sender: 'yuki',
                image: 'photo2',
                next: 16
            },
            {
                id: 16,
                delay: 4000,
                text: "Artık benimsin, değil mi? Sonsuza kadar?",
                sender: 'yuki',
                choices: [
                    { text: "Evet, senin.", next: 17 },
                    { text: "Hayır!", next: 17 }
                ]
            },
            {
                id: 17,
                delay: 2000,
                text: "Cevabın önemli değil. Yakında yanına geleceğim...",
                sender: 'yuki',
                next: 999 // To be continued
            },
            {
                id: 999,
                text: "[Bağlantı Hatası: Konum Bilinmiyor]",
                sender: 'system'
            }
        ];

        // Background Image
        this.wallpaper = new Image();
        this.wallpaper.src = '/src/assets/waifu.png';
        this.wallpaperLoaded = false;
        this.wallpaper.onload = () => { this.wallpaperLoaded = true; };

        // App window state
        this.appWindow = {
            visible: false,
            title: '',
            content: null,
            x: 60,
            y: 30,
            width: 390,
            height: 250
        };

        // Game menu state (inside Games app)
        this.gameMenuItems = [
            { id: 'clicker', name: 'Tıklama Yarışı', emoji: '🖱️', price: 100, size: 150 },
            { id: 'reaction', name: 'Refleks Testi', emoji: '⚡', price: 250, size: 85 },
            { id: 'snake', name: 'Yılan Oyunu', emoji: '🐍', price: 50, size: 12 }
        ];
        this.hoveredGameItem = -1;

        // Game ownership/download state
        this.ownedGames = ['snake']; // Snake is free/owned by default
        this.installedGames = [];
        this.downloadProgress = {}; // gameId -> percentage (0-100)
        this.isDownloading = false;

        // Mini game state
        this.miniGame = null;
        this.gameScore = 0;
        this.gameTime = 30;
        this.gameTimerInterval = null;

        // Snake state
        this.snake = [];
        this.snakeDir = { x: 1, y: 0 };
        this.snakeFood = { x: 0, y: 0 };
        this.snakeTimer = 0;

        // Clicker/Reaction state
        this.clickerScore = 0;
        this.reactionState = 'waiting';
        this.reactionTimer = 0;

        // Shop state
        this.shopCategories = [
            {
                id: 'pc',
                name: 'Bilgisayar',
                emoji: '💻',
                subcategories: [
                    { id: 'cpu', name: 'İşlemci', emoji: '🧠' },
                    { id: 'gpu', name: 'Ekran Kartı', emoji: '🖼️' },
                    { id: 'ram', name: 'Bellek', emoji: '💾' },
                    { id: 'storage', name: 'Depolama', emoji: '📁' },
                    { id: 'motherboard', name: 'Anakart', emoji: '🔌' },
                    { id: 'cooling', name: 'Soğutma', emoji: '❄️' },
                    { id: 'case', name: 'Kasa', emoji: '📦' },
                    { id: 'monitor', name: 'Monitör', emoji: '🖥️' }
                ]
            },
            {
                id: 'staff',
                name: 'Çalışanlar',
                emoji: '👥',
                subcategories: [
                    { id: 'mods', name: 'Moderatörler', emoji: '🛡️' }
                ]
            },
            {
                id: 'furniture',
                name: 'Mobilya',
                emoji: '🛋️',
                subcategories: [
                    { id: 'beds', name: 'Yataklar', emoji: '🛏️' },
                    { id: 'chairs', name: 'Koltuklar', emoji: '💺' },
                    { id: 'decor', name: 'Dekorasyon', emoji: '🎨' }
                ]
            },
            {
                id: 'performance',
                name: 'Performans',
                emoji: '⚡',
                subcategories: [
                    { id: 'overclock', name: 'Overclock', emoji: '🔥' }
                ]
            }
        ];
        this.currentShopCategory = 'pc';
        this.currentShopSubCategory = 'cpu';
        this.hoveredShopItem = -1;
        this.hoveredShopCategory = -1;
        this.hoveredShopSubCategory = -1;

        // Shop Items Data
        this.shopItems = {
            cpu: [
                { id: 'cpu_1', name: 'Ryzen 3 3100', price: 800, stat: '+10 FPS', level: 1 },
                { id: 'cpu_2', name: 'Intel i5-11400', price: 2500, stat: '+25 FPS', level: 2 },
                { id: 'cpu_3', name: 'Ryzen 7 5800X', price: 5000, stat: '+50 FPS', level: 3 }
            ],
            gpu: [
                { id: 'gpu_1', name: 'GTX 1050 Ti', price: 1200, stat: '+15 Kalite', level: 1 },
                { id: 'gpu_2', name: 'RTX 3060', price: 7000, stat: '+40 Kalite', level: 2 },
                { id: 'gpu_3', name: 'RTX 4080', price: 18000, stat: '+100 Kalite', level: 3 }
            ],
            ram: [
                { id: 'ram_1', name: '8GB 3200MHz', price: 600, stat: '+5 İşlem', level: 1 },
                { id: 'ram_2', name: '16GB 3600MHz', price: 1300, stat: '+15 İşlem', level: 2 },
                { id: 'ram_3', name: '32GB RGB', price: 3000, stat: '+30 İşlem', level: 3 }
            ],
            storage: [
                { id: 'storage_1', name: '500GB HDD', price: 400, stat: 'Temel', level: 1 },
                { id: 'storage_2', name: '1TB NVMe SSD', price: 1200, stat: 'Hızlı', level: 2 },
                { id: 'storage_3', name: '2TB Gen4 SSD', price: 3500, stat: 'Ultra', level: 3 }
            ],
            motherboard: [
                { id: 'mb_1', name: 'A320M Anakart', price: 900, stat: 'Temel', level: 1 },
                { id: 'mb_2', name: 'B550 Gaming', price: 2800, stat: 'RGB', level: 2 },
                { id: 'mb_3', name: 'X570 Ultra', price: 6000, stat: 'Extreme', level: 3 }
            ],
            cooling: [
                { id: 'cool_1', name: 'Hava Soğutma', price: 300, stat: 'Standart', level: 1 },
                { id: 'cool_2', name: '240mm Sıvı Soğutma', price: 1800, stat: 'Performans', level: 2 },
                { id: 'cool_3', name: '360mm Custom S.S.', price: 5000, stat: 'Elite', level: 3 }
            ],
            case: [
                { id: 'case_1', name: 'Ofis Kasası', price: 0, stat: 'Eski', level: 1 },
                { id: 'case_2', name: 'RGB Mesh Kasa', price: 1500, stat: 'Işıklı', level: 2 },
                { id: 'case_3', name: 'Full Cam Tower', price: 4500, stat: 'Zengin', level: 3 }
            ],
            monitor: [
                { id: 'mon_1', name: '24" 60Hz Flat', price: 0, stat: 'Standart', level: 1 },
                { id: 'mon_2', name: '34" UltraWide', price: 3500, stat: 'Kavisli', level: 2 },
                { id: 'mon_3', name: '49" Super UltraWide', price: 12000, stat: 'Zengin', level: 3 }
            ],
            mods: [
                { id: 'mod_1', name: 'Acemi Mod', price: 100, stat: 'Oto Ban', salary: 100 }
            ],
            beds: [
                { id: 'bed_1', name: 'Eski Yatak', price: 0, stat: 'Konfor: 1', level: 1 },
                { id: 'bed_2', name: 'Ortopedik Yatak', price: 2500, stat: 'Konfor: 3', level: 2 }
            ],
            chairs: [
                { id: 'chair_1', name: 'Ofis Koltuğu', price: 0, stat: 'Konfor: 1', level: 1 },
                { id: 'chair_2', name: 'Gaming Koltuk', price: 3000, stat: 'Konfor: 3', level: 2 }
            ],
            decor: [
                { id: 'led_1', name: 'RGB LED Şerit', price: 500, stat: 'Atmosfer' },
                { id: 'mic_1', name: 'Pro Mikrofon', price: 1500, stat: 'Ses Kalitesi' },
                { id: 'gs_1', name: 'Green Screen', price: 800, stat: 'Prodüksiyon' }
            ],
            overclock: [
                { id: 'oc_0', name: 'Standart Mod', price: 0, stat: 'Isı: %0', level: 0 },
                { id: 'oc_1', name: 'Stabil O.C.', price: 2000, stat: 'Isı: %20', level: 1 },
                { id: 'oc_2', name: 'Extreme O.C.', price: 5000, stat: 'Isı: %50', level: 2 }
            ]
        };

        // Matrix effect state
        this.matrixChars = "0123456789ABCDEFHIJKLMNOPQRSTUVWXYZ%$#@&*";
        this.matrixColumns = [];
        this.matrixFontSize = 14;

        // Draw initial black screen
        this.drawOffScreen();
    }

    getTexture() {
        return this.texture;
    }

    // Turn on PC
    turnOn() {
        if (this.state !== 'off') return;

        this.isOn = true;
        this.state = 'booting';
        this.bootProgress = 0;

        // Initialize matrix columns
        const columns = Math.ceil(this.canvas.width / this.matrixFontSize);
        this.matrixColumns = [];
        for (let i = 0; i < columns; i++) {
            this.matrixColumns[i] = Math.random() * -20; // Start at random height
        }

        // Boot animation
        const bootInterval = setInterval(() => {
            this.bootProgress += 2;
            if (this.bootProgress >= 100) {
                clearInterval(bootInterval);
                this.state = 'desktop';
                this.game.showNotification('💻 Bilgisayar açıldı!');
            }
        }, 50);
    }

    // Turn off PC
    turnOff() {
        this.isOn = false;
        this.state = 'off';
        this.currentApp = null;
        this.appWindow.visible = false;
        this.stopMiniGame();
    }



    // Handle click
    handleClick() {
        const now = Date.now();
        const isDoubleClick = (now - this.lastClickTime) < 300;
        this.lastClickTime = now;

        if (this.state === 'bsod') {
            const area = this.repairBtnArea;
            if (area) {
                const mx = this.mouseX * this.canvas.width;
                const my = this.mouseY * this.canvas.height;
                if (mx >= area.x && mx <= area.x + area.w &&
                    my >= area.y && my <= area.y + area.h) {
                    this.repairPC();
                }
            }
            return;
        }

        if (this.state === 'desktop' || this.state === 'app') {
            if (this.appWindow.visible) {
                // Check close button
                if (this.isClickOnCloseButton()) {
                    this.closeApp();
                    return;
                }

                // Handle app-specific clicks
                if (this.currentApp === 'games') {
                    if (this.miniGame) {
                        this.handleGameClick();
                    } else if (this.hoveredGameItem >= 0) {
                        this.handleGameMenuClick();
                    }
                } else if (this.currentApp === 'moneybox') {
                    this.handleMoneyBoxClick();
                } else if (this.currentApp === 'moneybox') {
                    this.handleMoneyBoxClick();
                } else if (this.currentApp === 'chat') {
                    this.handleChatClick();
                } else if (this.currentApp === 'stream') {
                    // Check start stream button
                    if (this.isClickOnStreamButton()) {
                        this.closeApp();
                        this.game.startStream();
                    }
                } else if (this.currentApp === 'shop') {
                    this.handleShopClick();
                } else if (this.currentApp === 'cliptok') {
                    this.handleClipTokClick();
                }
            } else if (this.hoveredIcon >= 0) {
                // Single click to open app (changed from double click)
                this.openApp(this.icons[this.hoveredIcon].id);
            }
        } else if (this.state === 'booting') {
            // Ignore clicks during boot
        }
    }

    // Handle keyboard
    handleKeyDown(code) {
        if (this.miniGame === 'snake') {
            switch (code) {
                case 'ArrowUp':
                case 'KeyW':
                    if (this.snakeDir.y !== 1) this.snakeDir = { x: 0, y: -1 };
                    break;
                case 'ArrowDown':
                case 'KeyS':
                    if (this.snakeDir.y !== -1) this.snakeDir = { x: 0, y: 1 };
                    break;
                case 'ArrowLeft':
                case 'KeyA':
                    if (this.snakeDir.x !== 1) this.snakeDir = { x: -1, y: 0 };
                    break;
                case 'ArrowRight':
                case 'KeyD':
                    if (this.snakeDir.x !== -1) this.snakeDir = { x: 1, y: 0 };
                    break;
            }
        }

        if (code === 'Escape') {
            if (this.miniGame) {
                this.stopMiniGame();
            } else if (this.appWindow.visible) {
                this.closeApp();
            }
        }
    }

    updateIconHover() {
        const mx = this.mouseX * this.canvas.width;
        const my = this.mouseY * this.canvas.height;

        this.hoveredIcon = -1;
        this.icons.forEach((icon, i) => {
            // Special check for Chat app lock
            if (icon.id === 'chat' && !this.chatState.isUnlocked) return;

            if (mx >= icon.x && mx < icon.x + 60 && my >= icon.y && my < icon.y + 70) {
                this.hoveredIcon = i;
            }
        });
    }

    updateGameMenuHover() {
        const mx = this.mouseX * this.canvas.width;
        const my = this.mouseY * this.canvas.height;

        this.hoveredGameItem = -1;
        const startY = this.appWindow.y + 50;

        this.gameMenuItems.forEach((item, i) => {
            const itemY = startY + i * 55;
            if (mx >= this.appWindow.x + 20 && mx < this.appWindow.x + this.appWindow.width - 20 &&
                my >= itemY && my < itemY + 50) {
                this.hoveredGameItem = i;
            }
        });
    }

    updateShopHover() {
        const mx = this.mouseX * this.canvas.width;
        const my = this.mouseY * this.canvas.height;
        const win = this.appWindow;

        // Sidebar hover (Top Categories)
        this.hoveredShopCategory = -1;
        const sidebarX = win.x + 10;
        const sidebarY = win.y + 40;
        const sidebarW = 100;

        this.shopCategories.forEach((cat, i) => {
            const catY = sidebarY + i * 24;
            if (mx >= sidebarX && mx < sidebarX + sidebarW && my >= catY && my < catY + 22) {
                this.hoveredShopCategory = i;
            }
        });

        // Subcategory hover (Top Bar)
        this.hoveredShopSubCategory = -1;
        const currentCat = this.shopCategories.find(c => c.id === this.currentShopCategory);
        if (currentCat && currentCat.subcategories && currentCat.subcategories.length > 0) {
            const topBarX = win.x + sidebarW + 10;
            const topBarY = win.y + 35;
            const tabW = (win.width - sidebarW - 20) / 4; // 4 tabs per row

            currentCat.subcategories.forEach((sub, i) => {
                const row = Math.floor(i / 4);
                const col = i % 4;
                const tx = topBarX + col * tabW;
                const ty = topBarY + row * 22;
                if (mx >= tx && mx < tx + tabW - 4 && my >= ty && my < ty + 20) {
                    this.hoveredShopSubCategory = i;
                }
            });
        }

        // Items hover
        this.hoveredShopItem = -1;
        const subCat = this.currentShopSubCategory;
        const currentItems = this.shopItems[subCat] || [];

        const itemsX = win.x + sidebarW + 10;
        const itemsY = win.y + 80; // Pushed down for subcategory bar
        const itemW = win.width - sidebarW - 20;
        const itemH = 45;

        currentItems.forEach((item, i) => {
            const iy = itemsY + i * (itemH + 5);
            if (mx >= itemsX && mx < itemsX + itemW && my >= iy && my < iy + itemH) {
                this.hoveredShopItem = i;
            }
        });
    }

    handleShopClick() {
        if (this.hoveredShopCategory >= 0) {
            this.currentShopCategory = this.shopCategories[this.hoveredShopCategory].id;
            const firstSub = this.shopCategories[this.hoveredShopCategory].subcategories[0];
            if (firstSub) this.currentShopSubCategory = firstSub.id;
            this.hoveredShopItem = -1;
        } else if (this.hoveredShopSubCategory >= 0) {
            const currentCat = this.shopCategories.find(c => c.id === this.currentShopCategory);
            this.currentShopSubCategory = currentCat.subcategories[this.hoveredShopSubCategory].id;
            this.hoveredShopItem = -1;
        } else if (this.hoveredShopItem >= 0) {
            const items = this.shopItems[this.currentShopSubCategory];
            const item = items[this.hoveredShopItem];
            this.buyShopItem(item);
        }
    }

    buyShopItem(item) {
        // Prevent buying if already owned (Strict Check)
        let isOwned = false;
        const category = this.currentShopSubCategory;

        if (this.currentShopCategory === 'pc') {
            if (category === 'case' || category === 'monitor') {
                isOwned = this.game.state.pcParts[category] >= item.level;
            } else {
                isOwned = this.game.state.pcParts[category] === item.name;
            }
        } else if (this.currentShopCategory === 'staff') {
            if (item.id === 'mod_1') isOwned = this.game.state.staff.moderator;
        } else if (this.currentShopCategory === 'furniture') {
            if (category === 'beds') isOwned = this.game.state.furniture.bedLevel >= item.level;
            else if (category === 'chairs') isOwned = this.game.state.furniture.chairLevel >= item.level;
            else {
                const decorId = item.id.split('_')[0];
                // fix: led vs leds inconsistency
                const key = decorId === 'led' ? 'leds' : (decorId === 'gs' ? 'greenScreen' : (decorId === 'mic' ? 'proMic' : decorId));
                // fallback to direct check if key mapping fails, but standardizing 'leds', 'proMic', 'greenScreen'
                // In game state: leds, gamingChair, proMic, greenScreen.
                // Item IDs: led_1, mic_1, gs_1.
                // Map: led->leds, mic->proMic, gs->greenScreen
                if (decorId === 'led') isOwned = this.game.state.furniture.leds;
                else if (decorId === 'mic') isOwned = this.game.state.furniture.proMic;
                else if (decorId === 'gs') isOwned = this.game.state.furniture.greenScreen;
            }
        } else if (this.currentShopCategory === 'performance') {
            isOwned = this.game.state.overclockLevel >= item.level;
        }

        if (isOwned) {
            this.game.showNotification('Buna zaten sahipsin! ✅');
            return;
        }

        if (this.game.state.money < item.price) {
            this.game.showNotification('Yeterli paran yok! ❌');
            return;
        }

        // Deduct money
        this.game.state.money -= item.price;

        // Apply purchase
        if (this.currentShopCategory === 'pc') {
            if (category === 'case' || category === 'monitor') {
                this.game.state.pcParts[category] = item.level;
                if (category === 'case') this.game.room.upgradeCase(item.level);
                if (category === 'monitor') this.game.room.upgradeMonitor(item.level);
            } else {
                this.game.state.pcParts[category] = item.name;
            }
            this.game.showNotification(`${item.name} satın alındı! 💸`);
        } else if (this.currentShopCategory === 'staff') {
            if (item.id === 'mod_1') {
                this.game.state.staff.moderator = true;
                this.game.showNotification(`${item.name} işe alındı! 🛡️ Yayın başı ${item.salary} TL maaş alacak.`);
            }
        } else if (this.currentShopCategory === 'furniture') {
            if (category === 'beds' || category === 'chairs') {
                const stateKey = category === 'beds' ? 'bedLevel' : 'chairLevel';
                this.game.state.furniture[stateKey] = item.level;
                this.game.room.upgradeFurniture(category === 'beds' ? 'bed' : 'chair', item.level);
            } else {
                const decorId = item.id.split('_')[0];
                if (decorId === 'led') {
                    this.game.state.furniture.leds = true;
                    this.game.room.updateRGB(true);
                } else if (decorId === 'mic') {
                    this.game.state.furniture.proMic = true;
                    this.game.room.upgradeFurniture('mic', 1);
                } else if (decorId === 'gs') {
                    this.game.state.furniture.greenScreen = true;
                    this.game.room.upgradeFurniture('greenScreen', 1);
                }
            }
            this.game.showNotification(`${item.name} alındı ve odaya eklendi! 🏠`);
        } else if (this.currentShopCategory === 'performance') {
            this.game.state.overclockLevel = item.level;
            this.game.showNotification(`Ayarlar güncellendi: ${item.name} ⚡`);
        }

        this.game.hud.update();
    }

    repairPC() {
        const cost = 500;
        if (this.game.state.money >= cost) {
            this.game.state.money -= cost;
            this.game.state.pcHealth = 100;
            this.state = 'booting';
            this.bootProgress = 0;
            this.game.showNotification('Sistem onarıldı! Yeniden başlatılıyor...');
            this.game.hud.update();
        } else {
            this.game.showNotification('Tamir için yeterli paran yok! (500 TL lazım)');
        }
    }



    isClickOnCloseButton() {
        const mx = this.mouseX * this.canvas.width;
        const my = this.mouseY * this.canvas.height;

        const btnX = this.appWindow.x + this.appWindow.width - 30;
        const btnY = this.appWindow.y + 5;

        return mx >= btnX && mx < btnX + 25 && my >= btnY && my < btnY + 20;
    }

    isClickOnStreamButton() {
        const mx = this.mouseX * this.canvas.width;
        const my = this.mouseY * this.canvas.height;
        const win = this.appWindow;

        // Button is in the bottom right "Controls" panel
        const btnX = win.x + 285;
        const btnY = win.y + 160 + 5;

        return mx >= btnX && mx < btnX + 95 && my >= btnY && my < btnY + 18;
    }

    handleGameMenuClick() {
        const game = this.gameMenuItems[this.hoveredGameItem];
        const gameId = game.id;

        if (this.installedGames.includes(gameId)) {
            this.startMiniGame(gameId);
        } else if (this.ownedGames.includes(gameId)) {
            if (!this.isDownloading) {
                this.startDownload(gameId);
            }
        } else {
            // Purchase logic
            if (this.game.state.money >= game.price) {
                this.game.state.money -= game.price;
                this.ownedGames.push(gameId);
                this.game.showNotification(`${game.name} satın alındı! 💸`);
                this.game.hud.update();
            } else {
                this.game.showNotification('Yeterli paran yok! ❌');
            }
        }
    }

    handleMoneyBoxClick() {
        const mx = this.mouseX * this.canvas.width;
        const my = this.mouseY * this.canvas.height;
        const win = this.appWindow;

        // Withdraw button area
        const btnX = win.x + win.width / 2 - 60;
        const btnY = win.y + win.height - 60;

        if (mx >= btnX && mx <= btnX + 120 && my >= btnY && my <= btnY + 30) {
            const amount = this.game.state.bankBalance;
            if (amount > 0) {
                this.game.state.money += amount;
                this.game.state.bankBalance = 0;
                this.game.showNotification(`${amount.toFixed(0)} TL cüzdanına aktarıldı! 💸`);
                this.game.hud.update();
            } else {
                this.game.showNotification('Çekilecek bakiye yok! 🏦');
            }
        }
    }

    startDownload(gameId) {
        if (this.isDownloading) return;
        this.isDownloading = true;
        this.downloadProgress[gameId] = 0;

        const interval = setInterval(() => {
            if (this.downloadProgress[gameId] < 100) {
                this.downloadProgress[gameId] += 5 + Math.random() * 10;
                if (this.downloadProgress[gameId] >= 100) {
                    this.downloadProgress[gameId] = 100;
                    this.installedGames.push(gameId);
                    this.isDownloading = false;
                    clearInterval(interval);
                    this.game.showNotification(`${gameId.toUpperCase()} yüklendi! ✅`);
                }
            }
        }, 300);
    }

    openApp(appId) {
        this.currentApp = appId;
        this.appWindow.visible = true;
        this.miniGame = null;
        this.hoveredGameItem = -1;
        this.hoveredShopItem = -1;
        this.hoveredShopCategory = -1;
        this.hoveredShopSubCategory = -1;

        switch (appId) {
            case 'games':
                this.appWindow.title = '🎮 Oyunlar';
                break;
            case 'stream':
                this.appWindow.title = '📺 Yayın Merkezi';
                break;
            case 'moneybox':
                this.appWindow.title = 'MoneyBox - Güvenli Ödeme';
                break;
            case 'shop':
                this.appWindow.title = '🛒 Parça Dünyası Mağazası';
                break;
            case 'chat':
                this.appWindow.title = 'Ece 💖';
                // Trigger story start if first time
                if (this.chatState && this.chatState.history.length === 0) {
                    this.advanceStory(0);
                }
                break;
            case 'cliptok':
                this.appWindow.title = 'ClipTok - Viral Ol!';
                break;
            case 'settings':
                this.appWindow.title = '⚙️ Ayarlar';
                break;
        }
    }

    closeApp() {
        this.stopMiniGame();
        this.appWindow.visible = false;
        this.currentApp = null;
    }

    startMiniGame(gameId) {
        this.miniGame = gameId;
        this.gameScore = 0;
        this.gameTime = 30;

        if (gameId === 'snake') {
            this.snake = [
                { x: 8, y: 5 },
                { x: 7, y: 5 },
                { x: 6, y: 5 }
            ];
            this.snakeDir = { x: 1, y: 0 };
            this.snakeTimer = 0;
            this.placeSnakeFood();
        } else if (gameId === 'clicker') {
            this.clickerScore = 0;
        } else if (gameId === 'reaction') {
            this.reactionState = 'waiting';
            this.reactionTimer = 1 + Math.random() * 2;
        }

        this.gameTimerInterval = setInterval(() => {
            this.gameTime--;
            if (this.gameTime <= 0) {
                this.endMiniGame();
            }
        }, 1000);
    }

    placeSnakeFood() {
        const gridW = 18;
        const gridH = 10;
        do {
            this.snakeFood = {
                x: Math.floor(Math.random() * gridW),
                y: Math.floor(Math.random() * gridH)
            };
        } while (this.snake.some(s => s.x === this.snakeFood.x && s.y === s.snakeFood.y));
    }

    handleGameClick() {
        if (this.miniGame === 'clicker') {
            this.gameScore++;
        } else if (this.miniGame === 'reaction') {
            if (this.reactionState === 'ready') {
                this.gameScore += 10;
                this.reactionState = 'success';
                setTimeout(() => {
                    if (this.miniGame === 'reaction') {
                        this.reactionState = 'waiting';
                        this.reactionTimer = 1 + Math.random() * 2;
                    }
                }, 400);
            } else if (this.reactionState === 'waiting') {
                this.gameScore = Math.max(0, this.gameScore - 5);
            }
        }
    }

    stopMiniGame() {
        if (this.gameTimerInterval) {
            clearInterval(this.gameTimerInterval);
            this.gameTimerInterval = null;
        }
        this.miniGame = null;
    }

    endMiniGame() {
        this.stopMiniGame();

        const viewerBonus = Math.floor(this.gameScore / 5);
        if (this.game.state.isStreaming && this.game.streamManager && viewerBonus > 0) {
            this.game.streamManager.addViewersFromMiniGame(viewerBonus);
        }

        this.game.showNotification(`Oyun bitti! Skor: ${this.gameScore} → +${viewerBonus} izleyici 🎮`);
    }

    // Main update
    update(delta) {
        // Trigger BSOD if health is 0
        if (this.game.state.pcHealth <= 0 && this.state !== 'off' && this.state !== 'booting') {
            if (this.state !== 'bsod') {
                this.state = 'bsod';
                this.game.showNotification('KRİTİK HATA: Sistem çöktü! ⚠️');
            }
        }

        switch (this.state) {
            case 'off':
                this.drawOffScreen();
                break;
            case 'booting':
                this.drawBootScreen();
                break;
            case 'bsod':
                this.drawBSOD();
                break;
            case 'desktop':
                this.drawDesktop(delta);
                break;
            case 'app':
                this.drawDesktop(delta);
                this.drawAppWindow(delta);
                break;
        }

        this.texture.needsUpdate = true;


    }

    drawOffScreen() {
        const ctx = this.ctx;
        ctx.fillStyle = '#000000';
        ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    }

    drawBSOD() {
        const ctx = this.ctx;
        const w = this.canvas.width;
        const h = this.canvas.height;

        // BSOD Blue
        ctx.fillStyle = '#0000aa';
        ctx.fillRect(0, 0, w, h);

        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 40px Consolas, monospace';
        ctx.textAlign = 'left';
        ctx.fillText(':(', 50, 100);

        ctx.font = '20px Consolas, monospace';
        ctx.fillText('Bilgisayarınız bir sorunla karşılaştı ve kapatılması gerekiyor.', 50, 160);
        ctx.fillText('Şu anda sadece hata bilgileri toplanıyor ve ardından yeniden', 50, 190);
        ctx.fillText('başlatılacak. (%100 tamamlandı)', 50, 220);

        ctx.font = '14px Consolas, monospace';
        ctx.fillText('Daha fazla bilgi edinmek isterseniz, daha sonra bu hata için çevrimiçi', 50, 300);
        ctx.fillText('arama yapabilirsiniz: CRITICAL_PROCESS_DIED (HARDWARE_FAILURE_0x005)', 50, 320);

        // Repair Button
        const btnX = w / 2 - 100;
        const btnY = h - 150;
        const btnW = 200;
        const btnH = 50;

        ctx.fillStyle = '#ffffff';
        ctx.fillRect(btnX, btnY, btnW, btnH);

        ctx.fillStyle = '#0000aa';
        ctx.font = 'bold 18px Consolas, monospace';
        ctx.textAlign = 'center';
        ctx.fillText('SİSTEMİ TAMİR ET', w / 2, btnY + 32);

        ctx.fillStyle = '#ffffff';
        ctx.font = '12px Consolas, monospace';
        ctx.fillText('Maliyet: 500 TL', w / 2, btnY + 75);

        // Store button hit area
        this.repairBtnArea = { x: btnX, y: btnY, w: btnW, h: btnH };
    }

    drawBootScreen() {
        const ctx = this.ctx;
        const w = this.canvas.width;
        const h = this.canvas.height;

        // Matrix background (black with slight trail)
        ctx.fillStyle = 'rgba(0, 0, 0, 0.1)';
        ctx.fillRect(0, 0, w, h);

        // Matrix code rain
        ctx.font = `bold ${this.matrixFontSize}px monospace`;
        ctx.textAlign = 'left';

        for (let i = 0; i < this.matrixColumns.length; i++) {
            // Get random character
            const text = this.matrixChars[Math.floor(Math.random() * this.matrixChars.length)];
            const x = i * this.matrixFontSize;
            const y = this.matrixColumns[i] * this.matrixFontSize;

            // Gradient-like color based on position
            ctx.fillStyle = '#0F0'; // Bright green head
            if (Math.random() > 0.95) ctx.fillStyle = '#FFF'; // Occasional white highlight

            ctx.fillText(text, x, y);

            // Shadow characters behind the head (multiple layers for trail)
            ctx.fillStyle = 'rgba(0, 255, 0, 0.4)';
            ctx.fillText(this.matrixChars[Math.floor(Math.random() * this.matrixChars.length)], x, y - this.matrixFontSize);
            ctx.fillStyle = 'rgba(0, 255, 0, 0.2)';
            ctx.fillText(this.matrixChars[Math.floor(Math.random() * this.matrixChars.length)], x, y - this.matrixFontSize * 2);

            // Reset column when it hits bottom or randomly
            if (y > h && Math.random() > 0.95) {
                this.matrixColumns[i] = 0;
            } else {
                this.matrixColumns[i] += 0.5; // Fall speed
            }
        }

        // Overlay text in matrix style
        ctx.fillStyle = '#FFF';
        ctx.font = '14px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('SYSTEM LOADING...', w / 2, h / 2);

        ctx.strokeStyle = '#0F0';
        ctx.lineWidth = 1;
        ctx.strokeRect(w / 2 - 100, h / 2 + 30, 200, 10);
        ctx.fillStyle = '#0F0';
        ctx.fillRect(w / 2 - 100, h / 2 + 30, this.bootProgress * 2, 10);
    }

    drawDesktop(delta) {
        const ctx = this.ctx;
        const w = this.canvas.width;
        const h = this.canvas.height;

        if (this.wallpaperLoaded) {
            // Draw wallpaper
            ctx.drawImage(this.wallpaper, 0, 0, w, h);
            // Add a slight dark overlay to make icons more readable
            ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
            ctx.fillRect(0, 0, w, h);
        } else {
            // Desktop background gradient
            const gradient = ctx.createLinearGradient(0, 0, w, h);
            gradient.addColorStop(0, '#1e3a5f');
            gradient.addColorStop(1, '#0d1b2a');
            ctx.fillStyle = gradient;
            ctx.fillRect(0, 0, w, h);
        }

        // Desktop icons
        this.icons.forEach((icon, i) => {
            const isHovered = this.hoveredIcon === i && !this.appWindow.visible;
            const isSelected = this.selectedIcon === i;

            // Icon background on hover/select
            if (isHovered || isSelected) {
                ctx.fillStyle = isSelected ? 'rgba(139, 92, 246, 0.3)' : 'rgba(255, 255, 255, 0.1)';
                ctx.fillRect(icon.x - 5, icon.y - 5, 70, 80);
            }

            // Draw icon
            if (icon.id === 'chat') {
                if (this.chatState.isUnlocked && this.chatIconLoaded) {
                    ctx.drawImage(this.chatIcon, icon.x, icon.y, 48, 48);
                }
                // If not unlocked, draw nothing (hidden app)
            } else if (icon.emoji) {
                ctx.font = '32px Arial';
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillText(icon.emoji, icon.x + 24, icon.y + 24);
            }

            // Icon name
            ctx.fillStyle = '#ffffff';
            ctx.font = '11px Arial';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'alphabetic';
            ctx.fillText(icon.name, icon.x + 30, icon.y + 60);
        });

        // Taskbar
        ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
        ctx.fillRect(0, h - 30, w, 30);

        // Clock in taskbar
        const now = new Date();
        const timeStr = now.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });
        ctx.fillStyle = '#ffffff';
        ctx.font = '12px Arial';
        ctx.textAlign = 'right';
        ctx.fillText(timeStr, w - 10, h - 10);

        // Start button
        ctx.fillStyle = '#8b5cf6';
        ctx.fillRect(5, h - 25, 50, 20);
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 11px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('Start', 30, h - 11);

        // Draw app window if visible
        if (this.appWindow.visible) {
            this.drawAppWindow(delta);
        }
    }

    drawAppWindow(delta) {
        const ctx = this.ctx;
        const win = this.appWindow;

        // Window shadow
        ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
        ctx.fillRect(win.x + 5, win.y + 5, win.width, win.height);

        // Window background
        ctx.fillStyle = '#1a1a2e';
        ctx.fillRect(win.x, win.y, win.width, win.height);

        // Title bar
        ctx.fillStyle = '#8b5cf6';
        ctx.fillRect(win.x, win.y, win.width, 28);

        // Title text
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 13px Arial';
        ctx.textAlign = 'left';
        ctx.fillText(win.title, win.x + 10, win.y + 18);

        // Close button
        ctx.fillStyle = '#ef4444';
        ctx.fillRect(win.x + win.width - 28, win.y + 4, 22, 20);
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 14px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('✕', win.x + win.width - 17, win.y + 18);

        // App content
        if (this.currentApp === 'games') {
            this.drawGamesApp(delta);
        } else if (this.currentApp === 'moneybox') {
            this.drawMoneyBoxApp();
        } else if (this.currentApp === 'chat') {
            this.drawChatApp();
        } else if (this.currentApp === 'stream') {
            this.drawStreamApp();
        } else if (this.currentApp === 'shop') {
            this.drawShopApp();
        } else if (this.currentApp === 'settings') {
            this.drawSettingsApp();
        }
    }

    drawGamesApp(delta) {
        const ctx = this.ctx;
        const win = this.appWindow;

        if (this.miniGame) {
            // Draw active mini game
            switch (this.miniGame) {
                case 'clicker':
                    this.drawClickerGame();
                    break;
                case 'reaction':
                    this.drawReactionGame(delta);
                    break;
                case 'snake':
                    this.drawSnakeGame(delta);
                    break;
            }
        } else if (this.currentApp === 'cliptok') {
            this.drawClipTokApp(delta);
        } else {
            // Draw game menu
            ctx.fillStyle = '#94a3b8';
            ctx.font = '12px Arial';
            ctx.textAlign = 'left';
            ctx.fillText('Çift tıkla veya seç:', win.x + 20, win.y + 48);

            this.gameMenuItems.forEach((item, i) => {
                const itemY = win.y + 60 + i * 55;
                const isHovered = this.hoveredGameItem === i;
                const isOwned = this.ownedGames.includes(item.id);
                const isInstalled = this.installedGames.includes(item.id);
                const downloadPerc = this.downloadProgress[item.id] || 0;

                // Item background
                ctx.fillStyle = isHovered ? 'rgba(139, 92, 246, 0.3)' : 'rgba(255, 255, 255, 0.05)';
                ctx.fillRect(win.x + 15, itemY, win.width - 30, 48);

                if (isHovered) {
                    ctx.strokeStyle = '#8b5cf6';
                    ctx.lineWidth = 1;
                    ctx.strokeRect(win.x + 15, itemY, win.width - 30, 48);
                }

                // Emoji
                ctx.font = '24px Arial';
                ctx.textAlign = 'left';
                ctx.fillText(item.emoji, win.x + 25, itemY + 32);

                // Name
                ctx.fillStyle = '#ffffff';
                ctx.font = 'bold 12px Arial';
                ctx.fillText(item.name, win.x + 60, itemY + 22);

                // Status/Price
                ctx.font = '10px Arial';
                if (isInstalled) {
                    ctx.fillStyle = '#10b981';
                    ctx.fillText('✓ Kurulu', win.x + 60, itemY + 38);

                    // Play text on right
                    ctx.textAlign = 'right';
                    ctx.fillStyle = '#fff';
                    ctx.fillText('OYNA ▶', win.x + win.width - 25, itemY + 30);
                } else if (isOwned) {
                    if (downloadPerc > 0 && downloadPerc < 100) {
                        ctx.fillStyle = '#f59e0b';
                        ctx.fillText(`İndiriliyor %${Math.floor(downloadPerc)}...`, win.x + 60, itemY + 38);

                        // Small progress bar
                        ctx.fillStyle = '#334155';
                        ctx.fillRect(win.x + win.width - 100, itemY + 22, 80, 6);
                        ctx.fillStyle = '#f59e0b';
                        ctx.fillRect(win.x + win.width - 100, itemY + 22, (downloadPerc / 100) * 80, 6);
                    } else {
                        ctx.fillStyle = '#94a3b8';
                        ctx.fillText(`İndir (${item.size}MB)`, win.x + 60, itemY + 38);

                        ctx.textAlign = 'right';
                        ctx.fillStyle = '#8b5cf6';
                        ctx.fillText('YÜKLE ↓', win.x + win.width - 25, itemY + 30);
                    }
                } else {
                    ctx.fillStyle = '#94a3b8';
                    ctx.fillText(`${item.size}MB`, win.x + 60, itemY + 38);

                    ctx.textAlign = 'right';
                    ctx.fillStyle = '#10b981';
                    ctx.font = 'bold 12px Arial';
                    ctx.fillText(`${item.price} TL`, win.x + win.width - 25, itemY + 30);
                }
                ctx.textAlign = 'left';
            });
        }
    }

    drawClickerGame() {
        const ctx = this.ctx;
        const win = this.appWindow;

        // Header
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 14px Arial';
        ctx.textAlign = 'center';
        ctx.fillText(`Skor: ${this.gameScore} | Süre: ${this.gameTime}s`, win.x + win.width / 2, win.y + 50);

        // Big button
        const btnX = win.x + win.width / 2;
        const btnY = win.y + 140;
        const btnR = 55;

        ctx.beginPath();
        ctx.arc(btnX, btnY, btnR, 0, Math.PI * 2);
        ctx.fillStyle = '#8b5cf6';
        ctx.fill();

        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 28px Arial';
        ctx.fillText(this.gameScore.toString(), btnX, btnY + 10);

        ctx.font = '11px Arial';
        ctx.fillStyle = '#94a3b8';
        ctx.fillText('ESC - Çık', win.x + win.width / 2, win.y + win.height - 15);
    }

    drawReactionGame(delta) {
        const ctx = this.ctx;
        const win = this.appWindow;

        // Update timer
        if (this.reactionState === 'waiting') {
            this.reactionTimer -= delta;
            if (this.reactionTimer <= 0) {
                this.reactionState = 'ready';
            }
        }

        // Header
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 14px Arial';
        ctx.textAlign = 'center';
        ctx.fillText(`Skor: ${this.gameScore} | Süre: ${this.gameTime}s`, win.x + win.width / 2, win.y + 50);

        // Reaction box
        const boxSize = 100;
        const boxX = win.x + win.width / 2 - boxSize / 2;
        const boxY = win.y + 90;

        if (this.reactionState === 'waiting') {
            ctx.fillStyle = '#dc2626';
        } else if (this.reactionState === 'ready') {
            ctx.fillStyle = '#16a34a';
        } else {
            ctx.fillStyle = '#2563eb';
        }
        ctx.fillRect(boxX, boxY, boxSize, boxSize);

        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 16px Arial';
        const text = this.reactionState === 'waiting' ? 'BEKLE' :
            this.reactionState === 'ready' ? 'TIKLA!' : '+10!';
        ctx.fillText(text, win.x + win.width / 2, boxY + boxSize / 2 + 6);

        ctx.font = '11px Arial';
        ctx.fillStyle = '#94a3b8';
        ctx.fillText('ESC - Çık', win.x + win.width / 2, win.y + win.height - 15);
    }

    drawMoneyBoxApp() {
        const ctx = this.ctx;
        const win = this.appWindow;

        // Background
        ctx.fillStyle = '#1e1b4b';
        ctx.fillRect(win.x, win.y + 28, win.width, win.height - 28);

        // Header Gradient
        const grad = ctx.createLinearGradient(win.x, win.y + 28, win.x, win.y + 100);
        grad.addColorStop(0, '#4f46e5');
        grad.addColorStop(1, '#1e1b4b');
        ctx.fillStyle = grad;
        ctx.fillRect(win.x, win.y + 28, win.width, 72);

        // Logo
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 18px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('MoneyBox', win.x + win.width / 2, win.y + 60);
        ctx.font = '10px Arial';
        ctx.fillText('Yayıncıların Dijital Cüzdanı', win.x + win.width / 2, win.y + 75);

        // Balance Card
        const cardX = win.x + 20;
        const cardY = win.y + 110;
        const cardW = win.width - 40;
        const cardH = 80;

        ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
        ctx.beginPath();
        ctx.roundRect(cardX, cardY, cardW, cardH, 10);
        ctx.fill();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
        ctx.stroke();

        ctx.fillStyle = '#94a3b8';
        ctx.font = '11px Arial';
        ctx.textAlign = 'left';
        ctx.fillText('Kullanılabilir Bakiye', cardX + 15, cardY + 25);

        ctx.fillStyle = '#fff';
        ctx.font = 'bold 24px Arial';
        const balance = this.game.state.bankBalance || 0;
        ctx.fillText(`${balance.toFixed(2)} TL`, cardX + 15, cardY + 55);

        // Withdraw Button
        const btnX = win.x + win.width / 2 - 60;
        const btnY = win.y + win.height - 60;
        const isHovered = this.mouseX * this.canvas.width >= btnX && this.mouseX * this.canvas.width <= btnX + 120 &&
            this.mouseY * this.canvas.height >= btnY && this.mouseY * this.canvas.height <= btnY + 30;

        ctx.fillStyle = isHovered ? '#10b981' : '#059669';
        ctx.beginPath();
        ctx.roundRect(btnX, btnY, 120, 30, 15);
        ctx.fill();

        ctx.fillStyle = '#fff';
        ctx.font = 'bold 11px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('Bakiyeyi Çek', btnX + 60, btnY + 19);

        // Transactions Placeholder
        ctx.fillStyle = '#475569';
        ctx.font = '10px Arial';
        ctx.textAlign = 'left';
        ctx.fillText('Son İşlemler', cardX, cardY + 105);
        ctx.fillRect(cardX, cardY + 115, cardW, 1);

        ctx.fillStyle = '#94a3b8';
        ctx.font = '10px Arial';
        ctx.fillText('Yayın Bağışları', cardX, cardY + 135);
        ctx.textAlign = 'right';
        ctx.fillText('Beklemede', win.x + win.width - 25, cardY + 135);
    }

    drawSnakeGame(delta) {
        const ctx = this.ctx;
        const win = this.appWindow;

        const gameX = win.x + 10;
        const gameY = win.y + 45;
        const gameW = win.width - 20;
        const gameH = win.height - 70;

        const gridW = 18;
        const gridH = 10;
        const cellW = gameW / gridW;
        const cellH = gameH / gridH;

        // Move snake
        this.snakeTimer += delta;
        if (this.snakeTimer >= 0.12) {
            this.snakeTimer = 0;

            const head = { ...this.snake[0] };
            head.x += this.snakeDir.x;
            head.y += this.snakeDir.y;

            // Wrap
            if (head.x < 0) head.x = gridW - 1;
            if (head.x >= gridW) head.x = 0;
            if (head.y < 0) head.y = gridH - 1;
            if (head.y >= gridH) head.y = 0;

            // Self collision
            if (this.snake.some(s => s.x === head.x && s.y === head.y)) {
                this.endMiniGame();
                return;
            }

            this.snake.unshift(head);

            if (head.x === this.snakeFood.x && head.y === this.snakeFood.y) {
                this.gameScore += 10;
                this.placeSnakeFood();
            } else {
                this.snake.pop();
            }
        }

        // Header
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 12px Arial';
        ctx.textAlign = 'center';
        ctx.fillText(`Skor: ${this.gameScore} | ${this.gameTime}s`, win.x + win.width / 2, win.y + 40);

        // Game area
        ctx.fillStyle = '#0f0f1a';
        ctx.fillRect(gameX, gameY, gameW, gameH);

        // Snake
        this.snake.forEach((seg, i) => {
            ctx.fillStyle = i === 0 ? '#10b981' : '#059669';
            ctx.fillRect(gameX + seg.x * cellW + 1, gameY + seg.y * cellH + 1, cellW - 2, cellH - 2);
        });

        // Food
        ctx.fillStyle = '#ef4444';
        ctx.beginPath();
        ctx.arc(gameX + this.snakeFood.x * cellW + cellW / 2, gameY + this.snakeFood.y * cellH + cellH / 2,
            Math.min(cellW, cellH) / 2 - 2, 0, Math.PI * 2);
        ctx.fill();

        ctx.font = '10px Arial';
        ctx.fillStyle = '#64748b';
        ctx.fillText('WASD | ESC - Çık', win.x + win.width / 2, win.y + win.height - 8);
    }

    drawStreamApp() {
        const ctx = this.ctx;
        const win = this.appWindow;
        const isStreaming = this.game.streamManager.isActive;

        // --- OBS STYLE LAYOUT ---

        // 1. Menu Bar
        ctx.fillStyle = '#2d2d42';
        ctx.fillRect(win.x, win.y + 28, win.width, 20);
        ctx.fillStyle = '#94a3b8';
        ctx.font = '10px Arial';
        ctx.textAlign = 'left';
        ctx.fillText('Dosya  Düzen  Görünüm  Profil  Sahne Koleksiyonu  Araçlar  Yardım', win.x + 10, win.y + 42);

        // 2. Preview Area
        const previewX = win.x + 10;
        const previewY = win.y + 52;
        const previewW = win.width - 20;
        const previewH = 100;

        ctx.fillStyle = '#000';
        ctx.fillRect(previewX, previewY, previewW, previewH);

        if (isStreaming) {
            // Draw dummy preview content (moving bars or noise)
            ctx.strokeStyle = '#10b981';
            ctx.lineWidth = 1;
            ctx.strokeRect(previewX + 5, previewY + 5, previewW - 10, previewH - 10);

            ctx.fillStyle = 'rgba(16, 185, 129, 0.1)';
            ctx.fillRect(previewX + 5, previewY + 5, previewW - 10, previewH - 10);

            ctx.fillStyle = '#10b981';
            ctx.font = 'bold 12px Arial';
            ctx.textAlign = 'center';
            ctx.fillText('LIVE PREVIEW', previewX + previewW / 2, previewY + previewH / 2);

            // Random scanline effect
            if (Math.random() > 0.9) {
                ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
                ctx.fillRect(previewX + 5, previewY + 5 + Math.random() * (previewH - 10), previewW - 10, 2);
            }
        } else {
            ctx.fillStyle = '#333';
            ctx.font = 'bold 12px Arial';
            ctx.textAlign = 'center';
            ctx.fillText('SİSTEM HAZIR', previewX + previewW / 2, previewY + previewH / 2);
        }

        // 3. Bottom Panels Area
        const panelY = win.y + 160;
        const panelH = 70;

        // Scenes
        ctx.fillStyle = '#0f0f1a';
        ctx.fillRect(win.x + 5, panelY, 70, panelH);
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 9px Arial';
        ctx.textAlign = 'left';
        ctx.fillText('Sahneler', win.x + 10, panelY + 12);
        ctx.fillStyle = '#8b5cf6';
        ctx.fillRect(win.x + 5, panelY + 18, 70, 15);
        ctx.fillStyle = '#fff';
        ctx.fillText('Oyun İçeriği', win.x + 10, panelY + 29);

        // Sources
        ctx.fillStyle = '#0f0f1a';
        ctx.fillRect(win.x + 80, panelY, 90, panelH);
        ctx.fillStyle = '#ffffff';
        ctx.fillText('Kaynaklar', win.x + 85, panelY + 12);
        ctx.fillStyle = 'rgba(255,255,255,0.1)';
        ctx.fillRect(win.x + 80, panelY + 18, 90, 15);
        ctx.fillText('🖥️ Ekran Yakalama', win.x + 85, panelY + 29);
        ctx.fillRect(win.x + 80, panelY + 35, 90, 15);
        ctx.fillText('🎤 Mikrofon/Aux', win.x + 85, panelY + 46);

        // Mixer
        ctx.fillStyle = '#0f0f1a';
        ctx.fillRect(win.x + 175, panelY, 100, panelH);
        ctx.fillStyle = '#ffffff';
        ctx.fillText('Ses Karıştırıcısı', win.x + 180, panelY + 12);

        // Animated mixer bars
        const drawMixerBar = (x, y, label) => {
            ctx.fillStyle = '#333';
            ctx.fillRect(x, y, 90, 8);
            const val = isStreaming ? (0.4 + Math.random() * 0.5) : 0;
            const barW = val * 90;

            // Color segments
            ctx.fillStyle = '#16a34a'; // Green
            ctx.fillRect(x, y, Math.min(barW, 60), 8);
            if (barW > 60) {
                ctx.fillStyle = '#eab308'; // Yellow
                ctx.fillRect(x + 60, y, Math.min(barW - 60, 20), 8);
            }
            if (barW > 80) {
                ctx.fillStyle = '#dc2626'; // Red
                ctx.fillRect(x + 80, y, barW - 80, 8);
            }
            ctx.fillStyle = '#94a3b8';
            ctx.font = '7px Arial';
            ctx.fillText(label, x, y - 2);
        }
        drawMixerBar(win.x + 180, panelY + 30, 'Masaüstü Sesi');
        drawMixerBar(win.x + 180, panelY + 50, 'Mic/Aux');

        // Controls
        ctx.fillStyle = '#0f0f1a';
        ctx.fillRect(win.x + 280, panelY, 105, panelH);

        const btnW = 95;
        const btnH = 18;
        const btnX = win.x + 285;

        // Toggle button
        ctx.fillStyle = isStreaming ? '#ef4444' : '#10b981';
        ctx.fillRect(btnX, panelY + 5, btnW, btnH);
        ctx.fillStyle = '#fff';
        ctx.textAlign = 'center';
        ctx.font = 'bold 9px Arial';
        ctx.fillText(isStreaming ? 'Yayını Durdur' : 'Yayını Başlat', btnX + btnW / 2, panelY + 17);

        ctx.fillStyle = '#334155';
        ctx.fillRect(btnX, panelY + 28, btnW, btnH);
        ctx.fillStyle = '#fff';
        ctx.fillText('Ayarlar', btnX + btnW / 2, panelY + 40);

        ctx.fillStyle = '#334155';
        ctx.fillRect(btnX, panelY + 51, btnW, btnH);
        ctx.fillStyle = '#fff';
        ctx.fillText('Çıkış', btnX + btnW / 2, panelY + 63);

        // 4. Status Bar
        ctx.fillStyle = '#2d2d42';
        ctx.fillRect(win.x, win.y + win.height - 18, win.width, 18);

        ctx.fillStyle = '#94a3b8';
        ctx.font = '9px Arial';
        ctx.textAlign = 'left';

        const cpu = isStreaming ? (5 + Math.random() * 10).toFixed(1) : '0.0';
        const fps = isStreaming ? (58 + Math.random() * 4).toFixed(0) : '0';
        const bitrate = isStreaming ? (4500 + Math.random() * 500).toFixed(0) : '0';

        let timeStr = '00:00:00';
        if (isStreaming && this.game.streamManager) {
            const d = this.game.streamManager.streamDuration;
            const h = Math.floor(d / 3600);
            const m = Math.floor((d % 3600) / 60);
            const s = Math.floor(d % 60);
            timeStr = `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
        }

        ctx.fillText(`LIVE: ${timeStr}    REC: 00:00:00    CPU: ${cpu}%    FPS: ${fps}    kb/s: ${bitrate}`, win.x + 10, win.y + win.height - 6);
    }

    drawShopApp() {
        const ctx = this.ctx;
        const win = this.appWindow;

        // Sidebar (Top Level)
        const sidebarW = 100;
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(win.x, win.y + 28, sidebarW, win.height - 28);

        this.shopCategories.forEach((cat, i) => {
            const catY = win.y + 40 + i * 24;
            const isHovered = this.hoveredShopCategory === i;
            const isActive = this.currentShopCategory === cat.id;

            if (isActive) {
                ctx.fillStyle = 'rgba(139, 92, 246, 0.4)';
                ctx.fillRect(win.x, catY, sidebarW, 22);
            } else if (isHovered) {
                ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
                ctx.fillRect(win.x, catY, sidebarW, 22);
            }

            ctx.fillStyle = isActive ? '#ffffff' : '#94a3b8';
            ctx.font = isActive ? 'bold 11px Arial' : '11px Arial';
            ctx.textAlign = 'left';
            ctx.fillText(`${cat.emoji} ${cat.name}`, win.x + 8, catY + 16);
        });

        const currentCat = this.shopCategories.find(c => c.id === this.currentShopCategory);
        if (!currentCat) return;

        // Subcategory Top Bar
        const topBarX = win.x + sidebarW + 10;
        const topBarY = win.y + 35;
        const tabW = (win.width - sidebarW - 20) / 4;

        if (currentCat.subcategories && currentCat.subcategories.length > 0) {
            currentCat.subcategories.forEach((sub, i) => {
                const row = Math.floor(i / 4);
                const col = i % 4;
                const tx = topBarX + col * tabW;
                const ty = topBarY + row * 22;
                const iHovered = this.hoveredShopSubCategory === i;
                const iActive = this.currentShopSubCategory === sub.id;

                if (iActive) {
                    ctx.fillStyle = '#8b5cf6';
                } else if (iHovered) {
                    ctx.fillStyle = 'rgba(139, 92, 246, 0.3)';
                } else {
                    ctx.fillStyle = '#1e293b';
                }
                ctx.fillRect(tx, ty, tabW - 4, 18);

                ctx.fillStyle = iActive ? '#ffffff' : '#94a3b8';
                ctx.font = 'bold 9px Arial';
                ctx.textAlign = 'center';
                ctx.fillText(sub.name, tx + (tabW - 4) / 2, ty + 13);
            });
        }

        // Items Area
        const itemsX = topBarX;
        const itemsY = win.y + 85;
        const itemW = win.width - sidebarW - 20;
        const itemH = 45;

        const currentItems = this.shopItems[this.currentShopSubCategory] || [];

        currentItems.forEach((item, i) => {
            const iy = itemsY + i * (itemH + 5);
            const isHovered = this.hoveredShopItem === i;

            // Item Box
            ctx.fillStyle = isHovered ? 'rgba(139, 92, 246, 0.2)' : 'rgba(255, 255, 255, 0.03)';
            ctx.fillRect(itemsX, iy, itemW, itemH);

            if (isHovered) {
                ctx.strokeStyle = '#8b5cf6';
                ctx.lineWidth = 1;
                ctx.strokeRect(itemsX, iy, itemW, itemH);
            }

            // Item Name
            ctx.fillStyle = '#ffffff';
            ctx.font = 'bold 11px Arial';
            ctx.textAlign = 'left';
            ctx.fillText(item.name, itemsX + 8, iy + 18);

            // Item Stat
            ctx.fillStyle = '#94a3b8';
            ctx.font = '9px Arial';
            ctx.fillText(item.stat, itemsX + 8, iy + 34);

            // Item Price or Owned Status
            const category = this.currentShopSubCategory;
            let isOwned = false;
            if (this.currentShopCategory === 'pc') {
                if (category === 'case' || category === 'monitor') {
                    isOwned = this.game.state.pcParts[category] >= item.level;
                } else {
                    isOwned = this.game.state.pcParts[category] === item.name;
                }
            } else if (this.currentShopCategory === 'staff') {
                if (item.id === 'mod_1') isOwned = this.game.state.staff.moderator;
            } else if (this.currentShopCategory === 'furniture') {
                if (category === 'beds') isOwned = this.game.state.furniture.bedLevel >= item.level;
                else if (category === 'chairs') isOwned = this.game.state.furniture.chairLevel >= item.level;
                else {
                    const decorId = item.id.split('_')[0];
                    if (decorId === 'led') isOwned = this.game.state.furniture.leds;
                    else if (decorId === 'mic') isOwned = this.game.state.furniture.proMic;
                    else if (decorId === 'gs') isOwned = this.game.state.furniture.greenScreen;
                }
            } else if (this.currentShopCategory === 'performance') {
                isOwned = this.game.state.overclockLevel >= item.level;
            }

            if (isOwned) {
                ctx.fillStyle = '#10b981';
                ctx.font = 'bold 10px Arial';
                ctx.textAlign = 'right';
                ctx.fillText('✓ SAHİPSİN', itemsX + itemW - 8, iy + 25);
            } else {
                ctx.fillStyle = '#10b981';
                ctx.font = 'bold 11px Arial';
                ctx.textAlign = 'right';
                ctx.fillText(`${item.price} TL`, itemsX + itemW - 8, iy + 25);
            }
        });
    }



    drawChatApp() {
        const ctx = this.ctx;
        const win = this.appWindow;

        // Background
        ctx.fillStyle = '#1e1e2e';
        ctx.fillRect(win.x, win.y + 30, win.width, win.height - 30);

        // Header Check (Debug)
        // ctx.fillStyle = 'red';
        // ctx.fillRect(win.x, win.y, win.width, 30);

        // Content Area dimensions
        const contentX = win.x;
        const contentY = win.y + 30; // Below header
        const contentW = win.width;
        const contentH = win.height - 80; // Leaving space for choices/input

        // DEBUG: Scroll Status
        // ctx.fillStyle = 'lime';
        // ctx.font = '10px monospace';
        // ctx.fillText(`S:${Math.round(this.chatState.scrollY)} M:${Math.round(this.chatState.maxScroll)} T:${Math.round(this.chatState.targetScrollY)}`, win.x + 100, win.y + 15);

        // --- Layout Calculation Step (Measure heights first) ---
        let virtualY = 10; // Padding top
        const bubbles = [];

        this.chatState.history.forEach(msg => {
            const isMe = msg.sender === 'me';
            const isSystem = msg.sender === 'system';
            const maxWidth = 250;

            // Text Wrapping
            ctx.font = '12px Arial';
            const words = msg.text.split(' ');
            let line = '';
            const lines = [];

            for (let n = 0; n < words.length; n++) {
                const testLine = line + words[n] + ' ';
                const metrics = ctx.measureText(testLine);
                const testWidth = metrics.width;
                if (testWidth > maxWidth && n > 0) {
                    lines.push(line);
                    line = words[n] + ' ';
                } else {
                    line = testLine;
                }
            }
            lines.push(line);

            // Calculate Box Dimensions
            const lineHeight = 16;
            const textH = lines.length * lineHeight;
            let bubbleW = 0;
            lines.forEach(l => {
                const w = ctx.measureText(l).width;
                if (w > bubbleW) bubbleW = w;
            });
            bubbleW = Math.max(bubbleW + 20, 50); // Min width padding

            let bubbleH = textH + 15; // Padding
            let imgH = 0;
            let imgW = 0;

            if (msg.image) {
                let imgSource = null;
                if (msg.image === 'photo1' && this.storyPhoto1Loaded) imgSource = this.storyPhoto1;
                else if (msg.image === 'photo2' && this.storyPhoto2Loaded) imgSource = this.storyPhoto2;

                if (imgSource) {
                    imgW = 150; // Fixed width for images
                    imgH = 150 * (imgSource.height / imgSource.width);
                    bubbleH += imgH + 10;
                    if (imgW > bubbleW) bubbleW = imgW + 20;
                }
            }

            bubbles.push({
                msg,
                isMe,
                isSystem,
                lines,
                x: isMe ? contentW - bubbleW - 20 : 20,
                y: virtualY,
                w: bubbleW,
                h: bubbleH,
                imgW, imgH
            });

            virtualY += bubbleH + 10; // Gap between bubbles
        });

        // Typing indicator height
        if (this.chatState.isTyping) {
            virtualY += 30;
        }

        // Scroll Logic Update
        this.chatState.maxScroll = Math.max(0, virtualY - contentH + 20); // Accurate max scroll

        // Clamp target first
        if (this.chatState.targetScrollY < 0) this.chatState.targetScrollY = 0;
        if (this.chatState.targetScrollY > this.chatState.maxScroll) this.chatState.targetScrollY = this.chatState.maxScroll;

        // Smooth scroll
        this.chatState.scrollY += (this.chatState.targetScrollY - this.chatState.scrollY) * 0.2; // Faster smoothing

        // Final Clamp
        if (this.chatState.scrollY < 0) this.chatState.scrollY = 0;
        if (this.chatState.scrollY > this.chatState.maxScroll) this.chatState.scrollY = this.chatState.maxScroll;

        // Render Content with Clip
        ctx.save();
        ctx.beginPath();
        ctx.rect(contentX, contentY, contentW, contentH);
        ctx.clip();

        bubbles.forEach(b => {
            const finalY = contentY + b.y - this.chatState.scrollY;

            // Optim: Don't draw if out of view
            if (finalY + b.h < contentY || finalY > contentY + contentH) return;

            const rx = contentX + b.x;

            // Bubble Background
            ctx.fillStyle = b.isMe ? '#007bff' : (b.isSystem ? '#444' : '#ffc0cb'); // Pink for Ece
            if (b.msg.sender === 'ece') ctx.fillStyle = '#fce7f3'; // Very light pink

            // Round rect manually or simple rect
            ctx.fillRect(rx, finalY, b.w, b.h);

            // Draw Image (AFTER Background)
            let textOffsetY = 0;
            if (b.msg.image) {
                let imgSource = null;
                if (b.msg.image === 'photo1' && this.storyPhoto1Loaded) imgSource = this.storyPhoto1;
                else if (b.msg.image === 'photo2' && this.storyPhoto2Loaded) imgSource = this.storyPhoto2;

                if (imgSource) {
                    // Draw image on top of the bubble background
                    ctx.drawImage(imgSource, rx + 10, finalY + 10, b.imgW, b.imgH);
                    textOffsetY = b.imgH + 5;
                }
            }

            // Text
            ctx.fillStyle = b.isMe ? '#ffffff' : (b.isSystem ? '#cccccc' : '#2d1a3d'); // Dark text for Yuki
            ctx.textAlign = 'left';

            let ly = finalY + 17 + textOffsetY;
            b.lines.forEach(line => {
                ctx.fillText(line, rx + 10, ly);
                ly += 16;
            });
        });

        // Typing Indicator
        if (this.chatState.isTyping) {
            const finalY = contentY + virtualY - 30 - this.chatState.scrollY;
            if (finalY < contentY + contentH && finalY > contentY - 30) {
                ctx.fillStyle = '#888';
                ctx.textAlign = 'left';
                ctx.fillText('Yuki yazıyor...', contentX + 20, finalY + 20);
            }
        }

        ctx.restore(); // Remove clip

        // Scrollbar logic
        if (this.chatState.maxScroll > 0) {
            const barH = Math.max((contentH / virtualY) * contentH, 30); // Min height 30
            const barY = contentY + (this.chatState.scrollY / this.chatState.maxScroll) * (contentH - barH);

            // Store rect for hit detection
            this.chatState.scrollbarRect = {
                x: contentX + contentW - 10,
                y: barY, // approximate
                w: 10,
                h: barH,
                trackY: contentY,
                trackH: contentH
            };

            // Draw Track (Optional)
            // ctx.fillStyle = 'rgba(255,255,255,0.05)';
            // ctx.fillRect(contentX + contentW - 6, contentY, 4, contentH);

            // Draw Thumb
            ctx.fillStyle = this.chatState.isDragging ? '#ffffff' : 'rgba(255,255,255,0.4)';
            if (this.chatState.hoveredScroll) ctx.fillStyle = 'rgba(255,255,255,0.6)';

            ctx.beginPath();
            ctx.roundRect(contentX + contentW - 8, Math.max(contentY, Math.min(contentY + contentH - barH, barY)), 6, barH, 3);
            ctx.fill();
        } else {
            this.chatState.scrollbarRect = null;
        }

        // Choices Area
        if (this.chatState.choices.length > 0 && !this.chatState.isTyping) {
            const btnAreaY = contentY + contentH;
            const btnW = (win.width - 40) / this.chatState.choices.length;

            this.chatState.choices.forEach((choice, i) => {
                const btnX = win.x + 20 + i * btnW;

                ctx.fillStyle = this.hoveredChoice === i ? '#666' : '#444';
                ctx.fillRect(btnX + 5, btnAreaY + 10, btnW - 10, 30);

                ctx.fillStyle = '#fff';
                ctx.textAlign = 'center';
                ctx.fillText(choice.text, btnX + btnW / 2, btnAreaY + 30);

                choice.hitArea = { x: btnX + 5, y: btnAreaY + 10, w: btnW - 10, h: 30 };
            });
        }
    }

    handleWheel(deltaY) {
        if (this.currentApp === 'chat' && this.appWindow.visible) {
            this.chatState.targetScrollY += deltaY * 0.5;
        }
    }

    handleMouseDown(x, y) {
        // Map mouse to canvas coords 0..1 from arguments
        this.mouseX = x;
        this.mouseY = y;

        const mx = this.mouseX * this.canvas.width;
        const my = this.mouseY * this.canvas.height;

        if (this.currentApp === 'chat' && this.chatState.scrollbarRect) {
            const r = this.chatState.scrollbarRect;
            // Check scrollbar hit (expanded hit area)
            if (mx >= r.x - 5 && mx <= r.x + r.w + 5 && my >= r.trackY && my <= r.trackY + r.trackH) {
                this.chatState.isDragging = true;
                this.chatState.dragStartY = my;
                this.chatState.dragStartScroll = this.chatState.targetScrollY;
            }
        }

        // Pass click to normal handler too if needed
        this.handleClick(this.mouseX, this.mouseY); // Optional: if clicked buttons
    }

    handleMouseMove(x, y) {
        this.mouseX = x;
        this.mouseY = y;

        const mx = this.mouseX * this.canvas.width;
        const my = this.mouseY * this.canvas.height;

        // Hover Logic
        if (this.currentApp === 'chat') {
            if (this.chatState.scrollbarRect) {
                const r = this.chatState.scrollbarRect;
                if (mx >= r.x - 5 && mx <= r.x + r.w + 5 && my >= r.trackY && my <= r.trackY + r.trackH) {
                    this.chatState.hoveredScroll = true;
                } else {
                    this.chatState.hoveredScroll = false;
                }
            }

            // Drag Logic
            if (this.chatState.isDragging) {
                const deltaY = my - this.chatState.dragStartY;
                const trackH = this.chatState.scrollbarRect.trackH;
                const barH = this.chatState.scrollbarRect.h;

                // Sensitivity: Map pixel movement to scroll movement
                // Movement ratio = ContentHeight / TrackHeight
                const ratio = this.chatState.maxScroll / (trackH - barH || 1);

                this.chatState.targetScrollY = this.chatState.dragStartScroll + deltaY * ratio;
            }

            // Choice hover
            this.hoveredChoice = -1;
            if (this.chatState.choices) {
                this.chatState.choices.forEach((c, i) => {
                    if (c.hitArea && mx >= c.hitArea.x && mx <= c.hitArea.x + c.hitArea.w &&
                        my >= c.hitArea.y && my <= c.hitArea.y + c.hitArea.h) {
                        this.hoveredChoice = i;
                    }
                });
            }
        }

        // General hover (updateShopHover, etc. if needed)
        if (this.appWindow.visible) {
            if (this.currentApp === 'shop') this.updateShopHover();
            if (this.currentApp === 'games') this.updateGameMenuHover();
        }

        // Desktop Icon Hover (check if method exists to prevent crash during refactor)
        if (this.updateIconHover) this.updateIconHover();
    }

    handleMouseUp() {
        this.chatState.isDragging = false;
    }

    advanceStory(stepId) {
        const step = this.yukiStory.find(s => s.id === stepId);
        if (!step) return;

        // If it's the other person (yuki or ece), simulate typing delay
        if (step.sender === 'yuki' || step.sender === 'ece') {
            this.chatState.isTyping = true;
            this.chatState.choices = []; // Clear choices
            setTimeout(() => {
                this.chatState.isTyping = false;
                this.addMessage(step);
            }, step.delay || 1000);
        } else if (step.sender === 'system') {
            this.addMessage(step);
        }
    }

    addMessage(step) {
        this.chatState.history.push({
            sender: step.sender,
            text: step.text,
            image: step.image
        });

        if (step.choices) {
            this.chatState.choices = step.choices;
        } else if (step.next !== undefined) {
            this.advanceStory(step.next);
        }

        // Auto Scroll to bottom
        setTimeout(() => {
            this.chatState.targetScrollY = this.chatState.maxScroll + 1000; // Force to bottom
        }, 50);

        // Notify user if app closed
        if (!this.appWindow.visible || this.currentApp !== 'chat') {
            this.game.showNotification(`💬 Ece'den yeni mesaj var!`);
        }
    }

    handleChatClick() {
        // Debounce removed to fix unresponsiveness
        // Checks strictly for hitArea match

        // Check choice clicks
        if (this.chatState.choices.length > 0) {
            const mx = this.mouseX * this.canvas.width;
            const my = this.mouseY * this.canvas.height;


            this.chatState.choices.forEach(choice => {
                const area = choice.hitArea;
                if (area && mx >= area.x && mx <= area.x + area.w && my >= area.y && my <= area.y + area.h) {
                    // Player made a choice
                    this.chatState.history.push({ sender: 'me', text: choice.text });
                    this.chatState.choices = []; // Clear
                    this.advanceStory(choice.next);
                }
            });
        }
    }

    // Called by StreamManager when first stream ends
    unlockStory() {
        if (this.chatState.isUnlocked) return;

        this.chatState.isUnlocked = true;

        // Send initial notification
        setTimeout(() => {
            this.game.showNotification("💌 LoveConnect: Yeni bir eşleşmen var!");
            // Push the intro message to history so it's there when opened
            this.advanceStory('intro_msg');
        }, 3000); // 3 seconds after stream ends
    }

    unlockStoryChapter2() {
        if (!this.chatState.isUnlocked) return; // Must be unlocked first

        setTimeout(() => {
            this.game.showNotification("💌 LoveConnect: Ece çevrimiçi!");

            // Resume story from ID 11
            this.advanceStory(11);
        }, 3000);
    }

    drawSettingsApp() {
        const ctx = this.ctx;
        const win = this.appWindow;

        ctx.fillStyle = '#ffffff';
        ctx.font = '14px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('Ayarlar', win.x + win.width / 2, win.y + 80);

        ctx.fillStyle = '#94a3b8';
        ctx.font = '12px Arial';
        ctx.fillText('(Yakında...)', win.x + win.width / 2, win.y + 110);
    }

    handleClipTokClick() {
        if (this.clipTokState.cooldown > 0) {
            this.game.showNotification(`⏳ Bekle! Yeni klip için ${Math.ceil(this.clipTokState.cooldown)}sn lazım.`);
            return;
        }

        const win = this.appWindow;
        // "Create Clip" Button Area (Same as drawing)
        const btnW = 140;
        const btnH = 40;
        const btnX = win.x + (win.width - btnW) / 2;
        const btnY = win.y + 150;

        const mx = this.mouseX * this.canvas.width;
        const my = this.mouseY * this.canvas.height;

        if (mx >= btnX && mx <= btnX + btnW && my >= btnY && my <= btnY + btnH) {
            this.createClip();
        }
    }

    createClip() {
        this.clipTokState.totalClips++;
        this.clipTokState.cooldown = 120; // 2 minutes cooldown

        // Viral Logic
        const luck = Math.random();
        let viralScore = Math.floor(luck * 100);
        let followersGained = 0;

        if (viralScore > 90) { // MEGA VIRAL
            followersGained = Math.floor(this.game.state.followers * 0.5) + 500;
            this.game.showNotification(`🔥 KLİBİN VİRAL OLDU! +${followersGained} Takipçi!`);
            viralScore = 150000 + Math.floor(Math.random() * 500000);
        } else if (viralScore > 70) { // Good Hit
            followersGained = Math.floor(this.game.state.followers * 0.1) + 50;
            this.game.showNotification(`🚀 Klibin Keşfet'e düştü! +${followersGained} Takipçi`);
            viralScore = 10000 + Math.floor(Math.random() * 50000);
        } else { // Flop
            followersGained = Math.floor(Math.random() * 5);
            this.game.showNotification(`😕 Klip pek izlenmedi. +${followersGained} Takipçi`);
            viralScore = Math.floor(Math.random() * 500);
        }

        this.game.state.followers += followersGained;
        this.clipTokState.lastViralScore = viralScore;
        this.game.hud.update();
    }

    drawClipTokApp(delta) {
        const ctx = this.ctx;
        const win = this.appWindow;

        // Update cooldown timer
        if (this.clipTokState.cooldown > 0) {
            this.clipTokState.cooldown -= delta;
        }

        // Background
        ctx.fillStyle = '#121212';
        ctx.fillRect(win.x, win.y + 25, win.width, win.height - 25);

        // Stats - Last Viral Score
        ctx.fillStyle = '#fe2c55';
        ctx.font = 'bold 24px Arial';
        ctx.textAlign = 'center';
        ctx.fillText(this.clipTokState.lastViralScore.toLocaleString(), win.x + win.width / 2, win.y + 70);

        ctx.fillStyle = '#aaaaaa';
        ctx.font = '12px Arial';
        ctx.fillText('Son İzlenme', win.x + win.width / 2, win.y + 90);

        ctx.fillStyle = '#ffffff';
        ctx.fillText(`Toplam Klip: ${this.clipTokState.totalClips}`, win.x + win.width / 2, win.y + 115);

        // "Create Clip" Button
        const btnW = 140;
        const btnH = 40;
        const btnX = win.x + (win.width - btnW) / 2;
        const btnY = win.y + 150;

        const onCooldown = this.clipTokState.cooldown > 0;

        ctx.fillStyle = onCooldown ? '#444444' : '#25f4ee';
        ctx.fillRect(btnX, btnY, btnW, btnH);

        ctx.fillStyle = onCooldown ? '#888888' : '#000000';
        ctx.font = 'bold 13px Arial';
        const btnText = onCooldown ? `${Math.ceil(this.clipTokState.cooldown)}s` : 'KLİP OLUŞTUR';
        ctx.fillText(btnText, btnX + btnW / 2, btnY + 25);
    }
}
