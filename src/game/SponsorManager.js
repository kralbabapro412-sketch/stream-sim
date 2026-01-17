export class SponsorManager {
    constructor(game) {
        this.game = game;
        this.currentOffer = null;
        this.activeSponsors = [];
        this.cooldown = 0; // Seconds until next offer
        this.minCooldown = 60; // Minimum 60 seconds between offers

        // Sponsor brands
        this.sponsors = [
            {
                name: 'GamerFuel Energy',
                icon: '⚡',
                minFollowers: 50,
                basePayment: 200,
                multiplier: 2
            },
            {
                name: 'RGB Keyboards Co.',
                icon: '⌨️',
                minFollowers: 100,
                basePayment: 500,
                multiplier: 3
            },
            {
                name: 'StreamPro Headsets',
                icon: '🎧',
                minFollowers: 250,
                basePayment: 800,
                multiplier: 4
            },
            {
                name: 'GameChair Deluxe',
                icon: '🪑',
                minFollowers: 500,
                basePayment: 1500,
                multiplier: 5
            },
            {
                name: 'TurboNet Internet',
                icon: '📡',
                minFollowers: 1000,
                basePayment: 3000,
                multiplier: 6
            },
            {
                name: 'PixelWear Gaming',
                icon: '👕',
                minFollowers: 2000,
                basePayment: 5000,
                multiplier: 7
            },
            {
                name: 'MegaCola Drinks',
                icon: '🥤',
                minFollowers: 5000,
                basePayment: 10000,
                multiplier: 10
            },
            {
                name: 'TechGiant PCs',
                icon: '💻',
                minFollowers: 10000,
                basePayment: 25000,
                multiplier: 15
            }
        ];

        this.createUI();
        this.setupEventListeners();
    }

    createUI() {
        // Create sponsor offer popup
        const container = document.createElement('div');
        container.id = 'sponsor-ui';
        container.className = 'hidden';
        container.innerHTML = `
            <div class="sponsor-header">
                <span class="sponsor-badge">💼 SPONSOR TEKLİFİ!</span>
            </div>
            <div class="sponsor-content">
                <div class="sponsor-icon" id="sponsor-icon">⚡</div>
                <h3 id="sponsor-name">Sponsor Adı</h3>
                <p id="sponsor-desc">Sizinle çalışmak istiyoruz!</p>
                <div class="sponsor-payment">
                    <span>Ödeme:</span>
                    <span id="sponsor-amount" class="amount">5000 TL</span>
                </div>
                <div class="sponsor-requirement">
                    <span>3 yayında markamızı tanıtın</span>
                </div>
            </div>
            <div class="sponsor-actions">
                <button id="sponsor-accept" class="btn-success">✓ Kabul Et</button>
                <button id="sponsor-decline" class="btn-danger">✕ Reddet</button>
            </div>
        `;
        document.getElementById('game-container').appendChild(container);

        // Create active sponsors indicator
        const indicator = document.createElement('div');
        indicator.id = 'active-sponsors';
        indicator.className = 'hidden';
        indicator.innerHTML = `
            <div class="sponsors-header">💼 Aktif Sponsorlar</div>
            <div class="sponsors-list" id="sponsors-list"></div>
        `;
        document.getElementById('game-container').appendChild(indicator);

        // Add styles
        const style = document.createElement('style');
        style.textContent = `
            #sponsor-ui {
                position: fixed;
                top: 50%;
                left: 50%;
                transform: translate(-50%, -50%);
                width: 380px;
                background: linear-gradient(135deg, rgba(15, 15, 26, 0.98), rgba(26, 26, 46, 0.98));
                border-radius: 20px;
                border: 2px solid #f59e0b;
                box-shadow: 0 0 40px rgba(245, 158, 11, 0.3);
                z-index: 300;
                overflow: hidden;
                animation: sponsorPop 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275);
            }
            
            @keyframes sponsorPop {
                0% { transform: translate(-50%, -50%) scale(0.5); opacity: 0; }
                100% { transform: translate(-50%, -50%) scale(1); opacity: 1; }
            }
            
            .sponsor-header {
                background: linear-gradient(135deg, #f59e0b, #d97706);
                padding: 16px;
                text-align: center;
            }
            
            .sponsor-badge {
                font-size: 1.3rem;
                font-weight: 800;
            }
            
            .sponsor-content {
                padding: 24px;
                text-align: center;
            }
            
            .sponsor-icon {
                font-size: 4rem;
                margin-bottom: 16px;
            }
            
            .sponsor-content h3 {
                font-size: 1.4rem;
                margin-bottom: 8px;
                color: #f59e0b;
            }
            
            .sponsor-content p {
                color: #94a3b8;
                margin-bottom: 20px;
            }
            
            .sponsor-payment {
                display: flex;
                justify-content: center;
                align-items: center;
                gap: 12px;
                padding: 16px;
                background: rgba(245, 158, 11, 0.1);
                border-radius: 12px;
                margin-bottom: 12px;
            }
            
            .sponsor-payment .amount {
                font-size: 1.8rem;
                font-weight: 800;
                color: #10b981;
            }
            
            .sponsor-requirement {
                color: #94a3b8;
                font-size: 0.9rem;
            }
            
            .sponsor-actions {
                display: flex;
                gap: 12px;
                padding: 16px;
                border-top: 1px solid rgba(255,255,255,0.1);
            }
            
            .sponsor-actions button {
                flex: 1;
                padding: 14px;
                border: none;
                border-radius: 10px;
                font-family: inherit;
                font-weight: 700;
                font-size: 1rem;
                cursor: pointer;
                transition: all 0.3s;
            }
            
            .btn-success {
                background: linear-gradient(135deg, #10b981, #059669);
                color: white;
            }
            
            .btn-success:hover {
                transform: scale(1.05);
            }
            
            #active-sponsors {
                position: fixed;
                bottom: 20px;
                left: 20px;
                background: linear-gradient(135deg, rgba(15, 15, 26, 0.95), rgba(26, 26, 46, 0.95));
                border-radius: 12px;
                border: 1px solid #f59e0b;
                padding: 12px 16px;
                min-width: 180px;
                z-index: 100;
            }
            
            .sponsors-header {
                font-weight: 700;
                font-size: 0.9rem;
                margin-bottom: 8px;
                color: #f59e0b;
            }
            
            .sponsors-list {
                display: flex;
                flex-direction: column;
                gap: 6px;
            }
            
            .sponsor-item {
                display: flex;
                justify-content: space-between;
                align-items: center;
                font-size: 0.85rem;
            }
            
            .sponsor-item .remaining {
                color: #94a3b8;
            }
        `;
        document.head.appendChild(style);
    }

    setupEventListeners() {
        document.getElementById('sponsor-accept').addEventListener('click', () => {
            this.acceptOffer();
        });

        document.getElementById('sponsor-decline').addEventListener('click', () => {
            this.declineOffer();
        });
    }

    update(delta) {
        // Reduce cooldown
        if (this.cooldown > 0) {
            this.cooldown -= delta;
        }

        // Check if we should show a new offer
        if (this.cooldown <= 0 && !this.currentOffer && !document.getElementById('sponsor-ui').classList.contains('hidden') === false) {
            this.checkForNewOffer();
        }
    }

    checkForNewOffer() {
        // Only offer during streams with some probability
        if (!this.game.state.isStreaming) return;
        if (Math.random() > 0.1) return; // 10% chance per check

        // Get available sponsors based on follower count
        const available = this.sponsors.filter(s =>
            s.minFollowers <= this.game.state.followers &&
            !this.activeSponsors.find(a => a.name === s.name)
        );

        if (available.length === 0) return;

        // Pick random sponsor
        const sponsor = available[Math.floor(Math.random() * available.length)];
        this.showOffer(sponsor);
    }

    showOffer(sponsor) {
        this.currentOffer = {
            ...sponsor,
            payment: sponsor.basePayment + Math.floor(this.game.state.followers * sponsor.multiplier),
            streamsRequired: 3
        };

        const ui = document.getElementById('sponsor-ui');
        document.getElementById('sponsor-icon').textContent = sponsor.icon;
        document.getElementById('sponsor-name').textContent = sponsor.name;
        document.getElementById('sponsor-amount').textContent = `${this.currentOffer.payment.toLocaleString()} TL`;

        ui.classList.remove('hidden');

        // Pause game
        document.exitPointerLock();
    }

    acceptOffer() {
        if (!this.currentOffer) return;

        // Add to active sponsors
        this.activeSponsors.push({
            ...this.currentOffer,
            streamsRemaining: this.currentOffer.streamsRequired
        });

        // Give immediate bonus
        const signingBonus = Math.floor(this.currentOffer.payment * 0.2);
        this.game.state.money += signingBonus;

        this.game.showNotification(`${this.currentOffer.name} ile anlaştın! +${signingBonus} TL peşinat 💼`);

        this.hideOffer();
        this.updateActiveSponsorsUI();
    }

    declineOffer() {
        if (this.currentOffer) {
            this.game.showNotification(`${this.currentOffer.name} teklifini reddettiniz.`);
        }
        this.hideOffer();
    }

    hideOffer() {
        document.getElementById('sponsor-ui').classList.add('hidden');
        this.currentOffer = null;
        this.cooldown = this.minCooldown + Math.random() * 60;
    }

    onStreamEnd() {
        // Process active sponsors
        let totalPayment = 0;

        this.activeSponsors = this.activeSponsors.filter(sponsor => {
            sponsor.streamsRemaining--;

            if (sponsor.streamsRemaining <= 0) {
                // Contract completed
                const finalPayment = Math.floor(sponsor.payment * 0.8); // 80% on completion
                totalPayment += finalPayment;
                this.game.showNotification(`${sponsor.name} kontratı tamamlandı! +${finalPayment} TL 🎉`);
                return false;
            }

            return true;
        });

        if (totalPayment > 0) {
            this.game.state.money += totalPayment;
        }

        this.updateActiveSponsorsUI();
    }

    updateActiveSponsorsUI() {
        const container = document.getElementById('active-sponsors');
        const list = document.getElementById('sponsors-list');

        if (this.activeSponsors.length === 0) {
            container.classList.add('hidden');
            return;
        }

        container.classList.remove('hidden');
        list.innerHTML = this.activeSponsors.map(s => `
            <div class="sponsor-item">
                <span>${s.icon} ${s.name}</span>
                <span class="remaining">${s.streamsRemaining} yayın</span>
            </div>
        `).join('');
    }

    // Force show offer (for testing or triggered events)
    forceOffer() {
        const available = this.sponsors.filter(s =>
            s.minFollowers <= this.game.state.followers &&
            !this.activeSponsors.find(a => a.name === s.name)
        );

        if (available.length > 0) {
            const sponsor = available[Math.floor(Math.random() * available.length)];
            this.showOffer(sponsor);
        }
    }
}
