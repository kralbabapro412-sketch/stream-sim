export class SaveManager {
    constructor(game) {
        this.game = game;
        this.fileName = 'baba_streamer_save.json';
        this.autoSaveInterval = null;
        this.isSaving = false;
    }

    // Initialize Save System
    async init() {
        try {
            // Check if OPFS is supported
            if (!navigator.storage || !navigator.storage.getDirectory) {
                console.error("OPFS not supported! Fallback to LocalStorage?");
                return;
            }

            console.log("💾 Save System Initialized (OPFS)");

            // Try to load existing save
            await this.loadGame();

            // Start Auto-Save (every 30 seconds)
            this.startAutoSave();

            // Save on beforeunload
            window.addEventListener('beforeunload', () => {
                this.saveGame(true); // Sync/Critical save attempt
            });

        } catch (e) {
            console.error("Save System Init Error:", e);
        }
    }

    // Get the Root Directory Handle
    async getRoot() {
        return await navigator.storage.getDirectory();
    }

    // CORE: Save Game Logic
    async saveGame(isUrgent = false) {
        if (this.isSaving) return;
        this.isSaving = true;

        try {
            const data = this.game.serialize(); // Game must implement this
            const jsonStr = JSON.stringify(data);

            const root = await this.getRoot();
            // Get file handle (create if doesn't exist)
            const fileHandle = await root.getFileHandle(this.fileName, { create: true });

            // Create a writable stream
            const writable = await fileHandle.createWritable();

            // Write data
            await writable.write(jsonStr);

            // Close the file
            await writable.close();

            if (!isUrgent) {
                console.log("✅ Game Saved Successfully!");
                this.game.showNotification && this.game.showNotification("Oyun Kaydedildi 💾");
            }

        } catch (error) {
            console.error("Save Failed:", error);
            this.game.showNotification && this.game.showNotification("Kayıt Hatası! ❌");
        } finally {
            this.isSaving = false;
        }
    }

    // CORE: Load & Auto-Migrate Logic
    async loadGame() {
        try {
            const root = await this.getRoot();

            // Try to get file, if error it means no save exists
            let fileHandle;
            try {
                fileHandle = await root.getFileHandle(this.fileName, { create: false });
            } catch (e) {
                console.log("No existing save file found. Starting fresh.");
                return;
            }

            const file = await fileHandle.getFile();
            const text = await file.text();

            if (!text) return;

            const savedData = JSON.parse(text);

            // AUTO-MIGRATION MAGIC ✨
            // We pass the saved data to the game's deserialize method.
            // The Game state *already* has default values for everything.
            // We will recursively merge savedData INTO the current default state.
            // So if 'newFeature' is missing in savedData, it stays as default in Game state.

            console.log("📂 Save File Found. Loading...");
            this.game.deserialize(savedData);
            console.log("✅ Game Loaded & Migrated!");
            this.game.showNotification && this.game.showNotification("Oyun Yüklendi 📂");

        } catch (error) {
            console.error("Load Failed:", error);
        }
    }

    startAutoSave() {
        if (this.autoSaveInterval) clearInterval(this.autoSaveInterval);
        this.autoSaveInterval = setInterval(() => {
            this.saveGame();
        }, 30000); // 30 Seconds
    }

    // Nuke save (for debug)
    async deleteSave() {
        try {
            const root = await this.getRoot();
            await root.removeEntry(this.fileName);
            console.log("🗑️ Save Deleted");
            location.reload();
        } catch (e) {
            console.error("Delete failed", e);
        }
    }
}
