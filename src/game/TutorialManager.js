export class TutorialManager {
    constructor(game) {
        this.game = game;
        this.currentStep = 0;
        this.isActive = false;

        // Tutorial steps
        this.steps = [
            { icon: '👋', text: 'Hoş geldin yayıncı! Bu kısa rehber sana oyunu tanıtacak.' },
            { icon: '🚶', text: 'WASD tuşlarıyla odada dolaşabilirsin. Mouse ile etrafına bakabilirsin.' },
            { icon: '💻', text: 'Bilgisayarına yaklaş ve E tuşuna basarak otur. Yayıncılık macerası orada başlıyor!' },
            { icon: '📺', text: 'PC\'de "Yayın" uygulamasını açarak canlı yayına başlayabilirsin.' },
            { icon: '🎮', text: '"Oyunlar" uygulamasından oyun satın alıp yayında oynayabilirsin. İzleyiciler bayılır!' },
            { icon: '🛒', text: '"Mağaza"dan PC parçaları, mobilya ve RGB ışıklar satın alabilirsin.' },
            { icon: '💰', text: '"MoneyBox" yayından kazandığın paraları saklar. Oradan çekebilirsin.' },
            { icon: '🎵', text: '"ClipTok" ile viral klip çekip ekstra takipçi kasabilirsin!' },
            { icon: '💌', text: 'İlk yayınından sonra gizemli bir mesaj alacaksın... Dikkatli ol! 👀' },
            { icon: '🛏️', text: 'Enerjin bitince yatağa git ve uyu. Buzdolabından da atıştırabilirsin.' },
            { icon: '🚀', text: 'Hazırsın! Şimdi git ve efsane bir yayıncı ol!' }
        ];

        this.overlay = document.getElementById('tutorial-overlay');
        this.textEl = document.getElementById('tutorial-text');
        this.iconEl = document.getElementById('tutorial-icon');
        this.nextBtn = document.getElementById('tutorial-next-btn');

        this.setupListeners();
    }

    setupListeners() {
        // Click on button or overlay
        this.nextBtn.addEventListener('click', () => this.nextStep());
        this.overlay.addEventListener('click', (e) => {
            if (e.target === this.overlay) this.nextStep();
        });

        // Enter key
        document.addEventListener('keydown', (e) => {
            if (this.isActive && (e.code === 'Enter' || e.code === 'Space')) {
                this.nextStep();
            }
        });
    }

    start() {
        // Check if tutorial already completed
        if (this.game.state.tutorialCompleted) {
            return;
        }

        this.isActive = true;
        this.currentStep = 0;
        this.showStep();
        this.overlay.classList.remove('hidden');
    }

    showStep() {
        const step = this.steps[this.currentStep];
        this.iconEl.textContent = step.icon;
        this.textEl.textContent = step.text;

        // Change button text on last step
        if (this.currentStep === this.steps.length - 1) {
            this.nextBtn.textContent = 'Başla! 🎮';
        } else {
            this.nextBtn.textContent = 'Devam ➡️';
        }
    }

    nextStep() {
        this.currentStep++;

        if (this.currentStep >= this.steps.length) {
            this.complete();
        } else {
            this.showStep();
        }
    }

    complete() {
        this.isActive = false;
        this.overlay.classList.add('hidden');
        this.game.state.tutorialCompleted = true;

        // Save immediately so it doesn't show again
        if (this.game.saveManager) {
            this.game.saveManager.saveGame();
        }

        this.game.showNotification('Rehber tamamlandı! Başarılar yayıncı! 🎉');
    }
}
