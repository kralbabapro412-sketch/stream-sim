export class HUD {
    constructor(game) {
        this.game = game;

        // UI elements
        this.moneyDisplay = document.getElementById('money');
        this.followersDisplay = document.getElementById('followers');
        this.energyFill = document.getElementById('energy-fill');
        this.pcHealthFill = document.getElementById('pc-health-fill');
    }

    update() {
        // Update money with formatting
        this.moneyDisplay.textContent = this.formatNumber(this.game.state.money);

        // Update followers with formatting
        this.followersDisplay.textContent = this.formatNumber(this.game.state.followers);

        // Update energy bar
        const energyPercent = (this.game.state.energy / this.game.state.maxEnergy) * 100;
        this.energyFill.style.width = `${energyPercent}%`;

        // Update PC health bar
        const healthPercent = Math.max(0, this.game.state.pcHealth);
        this.pcHealthFill.style.width = `${healthPercent}%`;
        if (healthPercent < 30) {
            this.pcHealthFill.style.background = 'linear-gradient(90deg, #f43f5e, #dc2626)';
        } else {
            this.pcHealthFill.style.background = 'linear-gradient(90deg, #10b981, #06b6d4)';
        }

        // Change energy bar color based on level
        if (energyPercent < 20) {
            this.energyFill.style.background = 'linear-gradient(90deg, #f43f5e, #dc2626)';
        } else if (energyPercent < 50) {
            this.energyFill.style.background = 'linear-gradient(90deg, #f59e0b, #ea580c)';
        } else {
            this.energyFill.style.background = 'linear-gradient(90deg, #f59e0b, #10b981)';
        }
    }

    formatNumber(num) {
        if (num >= 1000000) {
            return (num / 1000000).toFixed(1) + 'M';
        } else if (num >= 1000) {
            return (num / 1000).toFixed(1) + 'K';
        }
        return Math.floor(num).toString();
    }
}
