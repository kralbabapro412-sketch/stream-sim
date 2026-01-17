import * as THREE from 'three';
import { Game } from './game/Game.js';

// Wait for DOM to load
document.addEventListener('DOMContentLoaded', () => {
    const startScreen = document.getElementById('start-screen');
    const startBtn = document.getElementById('start-btn');
    const settingsBtn = document.getElementById('settings-btn');
    const settingsModal = document.getElementById('settings-modal');
    const closeSettingsBtn = document.getElementById('close-settings-btn');
    const deleteSaveBtn = document.getElementById('delete-save-btn');

    let game = null;

    // Start Game
    startBtn.addEventListener('click', () => {
        startScreen.classList.add('hidden');

        const crosshair = document.createElement('div');
        crosshair.id = 'crosshair';
        document.body.appendChild(crosshair);

        game = new Game();
        game.start();
    });

    // Open Settings Modal
    settingsBtn.addEventListener('click', () => {
        settingsModal.classList.remove('hidden');
    });

    // Close Settings Modal
    closeSettingsBtn.addEventListener('click', () => {
        settingsModal.classList.add('hidden');
    });

    // Delete Save File
    deleteSaveBtn.addEventListener('click', async () => {
        if (!confirm('Emin misin? Tüm oyun ilerlemen silinecek!')) return;

        try {
            const root = await navigator.storage.getDirectory();
            await root.removeEntry('baba_streamer_save.json');
            alert('Save dosyası silindi! Sayfa yenilenecek.');
            location.reload();
        } catch (e) {
            alert('Save dosyası bulunamadı veya zaten silinmiş.');
            console.error(e);
        }
    });
});
