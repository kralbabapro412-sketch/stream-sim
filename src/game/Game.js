import * as THREE from 'three';
import { Room } from './Room.js';
import { Player } from './Player.js';
import { StreamManager } from './StreamManager.js';
import { ComputerOS } from './ComputerOS.js';
import { SponsorManager } from './SponsorManager.js';
import { SaveManager } from './SaveManager.js';
import { TutorialManager } from './TutorialManager.js';
import { HUD } from '../ui/HUD.js';

export class Game {
    constructor() {
        this.canvas = document.getElementById('game-canvas');
        this.scene = new THREE.Scene();
        this.camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
        this.renderer = new THREE.WebGLRenderer({ canvas: this.canvas, antialias: true });

        // Interaction Raycaster
        this.raycaster = new THREE.Raycaster();
        this.pointer = new THREE.Vector2();

        // Game state
        this.state = {
            money: 500,
            bankBalance: 0,
            followers: 10,
            energy: 100,
            maxEnergy: 100,
            pcLevel: 1,
            equipmentLevel: 1,
            roomLevel: 1,
            equipmentLevel: 1,
            roomLevel: 1,
            isStreaming: false, // Always start non-streaming
            isSittingAtPC: false, // Always start standing
            isPaused: false,
            tutorialCompleted: false, // Tutorial flag
            // Track specific PC components
            pcParts: {
                cpu: 'Standard CPU',
                gpu: 'Integrated Graphics',
                ram: '8GB DDR4',
                storage: '500GB HDD',
                motherboard: 'Basic MB',
                psu: '300W PSU',
                cooling: 'Stock Fan',
                case: 1, // Visual level 1-3
                monitor: 1 // Visual level 1-3
            },
            staff: {
                moderator: false
            },
            // Hardware & Decoration
            pcHealth: 100,
            overclockLevel: 0,
            furniture: {
                leds: false,
                gamingChair: false,
                proMic: false,
                greenScreen: false
            }
        };

        // Systems
        this.room = null;
        this.player = null;
        this.streamManager = null;
        this.computerOS = null;
        this.sponsorManager = null;
        this.hud = null;

        // Clock for delta time
        this.clock = new THREE.Clock();

        // Interactable objects
        this.interactables = [];
        this.currentInteractable = null;

        this.setupRenderer();
        this.setupLighting();
        this.setupEventListeners();
    }

    setupRenderer() {
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
        this.renderer.toneMappingExposure = 1.5;
        this.scene.background = new THREE.Color(0x2a2a3a);
    }

    setupLighting() {
        // Ambient light - brighter for well-lit room
        this.ambientLight = new THREE.AmbientLight(0xffffff, 0.8);
        this.scene.add(this.ambientLight);

        // Main room light - ceiling light
        this.mainLight = new THREE.PointLight(0xffffff, 2, 25);
        this.mainLight.position.set(0, 4.5, 0);
        this.mainLight.castShadow = true;
        this.mainLight.shadow.mapSize.width = 1024;
        this.mainLight.shadow.mapSize.height = 1024;
        this.scene.add(this.mainLight);

        // Secondary ceiling light
        this.secondLight = new THREE.PointLight(0xfff5e6, 1.5, 20);
        this.secondLight.position.set(2, 4, 2);
        this.scene.add(this.secondLight);

        // RGB accent lights - Pro Range (filling the room)
        const rgbLight1 = new THREE.PointLight(0x8b5cf6, 1.2, 30);
        rgbLight1.position.set(-4, 3, -3); // Elevated
        this.scene.add(rgbLight1);

        const rgbLight2 = new THREE.PointLight(0x06b6d4, 1.2, 30);
        rgbLight2.position.set(4, 3, -3); // Elevated
        this.scene.add(rgbLight2);

        const rgbLight3 = new THREE.PointLight(0xf43f5e, 1.0, 25);
        rgbLight3.position.set(0, 2, 2); // Center fill
        this.scene.add(rgbLight3);

        // RGB Fill Light (Hemisphere) - tints the shadows/air
        this.rgbAmbient = new THREE.HemisphereLight(0xffffff, 0x000000, 0.0);
        this.scene.add(this.rgbAmbient);

        // Store for animation
        this.rgbLights = [rgbLight1, rgbLight2, rgbLight3];
    }

    setupEventListeners() {
        // Resize handler
        window.addEventListener('resize', () => {
            this.camera.aspect = window.innerWidth / window.innerHeight;
            this.camera.updateProjectionMatrix();
            this.renderer.setSize(window.innerWidth, window.innerHeight);
        });

        // Interaction key
        document.addEventListener('keydown', (e) => {
            if (e.code === 'KeyE' && this.currentInteractable && !this.state.isStreaming) {
                this.interact(this.currentInteractable);
            }
        });

        // Mouse Wheel for PC
        window.addEventListener('wheel', (e) => {
            if (this.state.isSittingAtPC && this.computerOS) {
                this.computerOS.handleWheel(e.deltaY);
                e.preventDefault(); // Stop browser scroll
            }
        }, { passive: false });

        // Helper for Monitor Interaction
        const getMonitorUV = (e) => {
            this.pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
            this.pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
            this.raycaster.setFromCamera(this.pointer, this.camera);

            if (this.room && this.room.monitorScreen) {
                const intersects = this.raycaster.intersectObject(this.room.monitorScreen);
                if (intersects.length > 0) return intersects[0].uv;
            }
            return null;
        };

        // Forward Mouse Events to OS (Raycast converted)
        // Mousedown
        window.addEventListener('mousedown', (e) => {
            if (this.state.isSittingAtPC && this.computerOS) {
                const uv = getMonitorUV(e);
                if (uv) {
                    this.computerOS.handleMouseDown(uv.x, 1 - uv.y);
                }
            }
        });

        // Mousemove
        window.addEventListener('mousemove', (e) => {
            if (this.state.isSittingAtPC && this.computerOS) {
                const uv = getMonitorUV(e);
                if (uv) {
                    this.computerOS.handleMouseMove(uv.x, 1 - uv.y);
                }
            }
        });

        // Mouseup (Always forward to clear drags)
        window.addEventListener('mouseup', (e) => {
            if (this.state.isSittingAtPC && this.computerOS) {
                this.computerOS.handleMouseUp();
            }
        });
    }

    start() {
        // Initialize room
        this.room = new Room(this, this.scene);
        this.interactables = this.room.getInteractables();

        // Initialize player
        this.player = new Player(this.camera, this.canvas);
        this.camera.position.set(0, 1.7, 4);

        // Initialize systems
        this.streamManager = new StreamManager(this);
        this.computerOS = new ComputerOS(this);
        this.sponsorManager = new SponsorManager(this);
        this.hud = new HUD(this);
        this.saveManager = new SaveManager(this);
        this.saveManager.init();

        // Tutorial Manager (starts after save loads)
        this.tutorialManager = new TutorialManager(this);
        setTimeout(() => {
            this.tutorialManager.start();
        }, 500); // Small delay to let save load first

        // Connect computer OS texture to monitor
        this.room.setMonitorTexture(this.computerOS.getTexture());

        // Lock pointer (only when not at PC)
        this.canvas.addEventListener('click', () => {
            if (!this.state.isSittingAtPC) {
                this.canvas.requestPointerLock();
            }
        });

        // Start game loop
        this.animate();
    }

    animate() {
        requestAnimationFrame(() => this.animate());

        const delta = this.clock.getDelta();

        // Only update player movement when not at PC
        if (!this.state.isPaused && !this.state.isSittingAtPC) {
            // Update player
            this.player.update(delta, this.room.getColliders());

            // Check for interactables
            this.checkInteractables();

            // Animate RGB lights
            this.animateRGBLights();
        }

        // Update stream if active
        if (this.state.isStreaming) {
            this.streamManager.update(delta);
            this.sponsorManager.update(delta);
        }

        // Always update computer OS (renders to monitor texture)
        this.computerOS.update(delta);

        // Update HUD
        this.hud.update();

        // Render
        this.renderer.render(this.scene, this.camera);
    }

    animateRGBLights() {
        if (!this.rgbLights || !this.rgbLights[0].visible) {
            if (this.rgbAmbient) this.rgbAmbient.intensity = 0;
            return;
        }

        const time = this.clock.getElapsedTime();
        const mainHue = (time * 0.1) % 1; // Global room hue

        // 1. Animate Point Lights (The "Glow")
        this.rgbLights.forEach((light, i) => {
            // High intensity pulsing
            light.intensity = 4.0 + Math.sin(time * 3 + i) * 1.5;

            // Rainbow Cycle (offset by index for wave effect)
            const hue = (mainHue + i * 0.1) % 1;
            light.color.setHSL(hue, 0.9, 0.6);
        });

        // 2. Animate Wall Strips (The "Source")
        // 3. Animate Ambient Fill (The "Atmosphere")
        const mainColor = new THREE.Color().setHSL(mainHue, 0.8, 0.5);

        if (this.room && this.room.ledStrips) {
            this.room.ledStrips.forEach(strip => {
                strip.material.color.copy(mainColor);
                strip.material.emissive.copy(mainColor);
                strip.material.emissiveIntensity = 3.0 + Math.sin(time * 4) * 1.0;
            });
        }

        if (this.rgbAmbient) {
            this.rgbAmbient.color.copy(mainColor);
            this.rgbAmbient.groundColor.setHSL((mainHue + 0.5) % 1, 0.5, 0.1); // Complementary dark ground
            this.rgbAmbient.intensity = 0.6; // Soft colorful fill
        }
    }

    checkInteractables() {
        const raycaster = new THREE.Raycaster();
        raycaster.setFromCamera(new THREE.Vector2(0, 0), this.camera);

        const intersects = raycaster.intersectObjects(this.interactables.map(i => i.mesh), true);

        const prompt = document.getElementById('interaction-prompt');
        const text = document.getElementById('interaction-text');

        if (intersects.length > 0 && intersects[0].distance < 3) {
            const mesh = intersects[0].object;
            const interactable = this.interactables.find(i =>
                i.mesh === mesh || i.mesh.children.includes(mesh) || this.isChildOf(mesh, i.mesh)
            );

            if (interactable) {
                this.currentInteractable = interactable;
                text.textContent = interactable.prompt;
                prompt.classList.remove('hidden');
                return;
            }
        }

        this.currentInteractable = null;
        prompt.classList.add('hidden');
    }

    isChildOf(child, parent) {
        let current = child.parent;
        while (current) {
            if (current === parent) return true;
            current = current.parent;
        }
        return false;
    }

    interact(interactable) {
        switch (interactable.type) {
            case 'computer':
                this.sitAtPC();
                break;
            case 'bed':
                this.sleep();
                break;
            case 'fridge':
                this.eat();
                break;
        }
    }

    sitAtPC() {
        if (this.state.isSittingAtPC) return;

        // Save camera position for later
        this.savedCameraPos = this.camera.position.clone();
        this.savedCameraRot = this.camera.quaternion.clone();

        // Move camera to desk view
        this.animateToStreamView();

        this.state.isSittingAtPC = true;

        // Turn on computer
        this.computerOS.turnOn();

        // Hide interaction prompt
        document.getElementById('interaction-prompt').classList.add('hidden');

        // Hide browser cursor
        document.body.classList.add('at-pc');

        // Setup mouse handling for PC interaction
        this.setupPCMouseHandling();

        document.exitPointerLock();
    }

    standUpFromPC() {
        if (!this.state.isSittingAtPC) return;

        // Turn off PC
        this.computerOS.turnOff();

        // If streaming, end it
        if (this.state.isStreaming) {
            this.streamManager.endStream();
        }

        // Cleanup mouse handling
        this.cleanupPCMouseHandling();

        // Show browser cursor again
        document.body.classList.remove('at-pc');

        // Reset crosshair to center
        const crosshair = document.getElementById('crosshair');
        if (crosshair) {
            crosshair.style.left = '50%';
            crosshair.style.top = '50%';
        }

        // Animate back to standing
        this.animateFromStreamView();

        this.state.isSittingAtPC = false;
    }

    startStream() {
        if (this.state.energy < 20) {
            this.showNotification('Çok yorgunsun! Biraz uyu.');
            return;
        }

        if (!this.state.isSittingAtPC) {
            // Need to be at PC first
            this.sitAtPC();
            setTimeout(() => {
                this.state.isStreaming = true;
                this.streamManager.startStream();
            }, 2500);
            return;
        }

        this.state.isStreaming = true;
        this.streamManager.startStream();
    }

    setupPCMouseHandling() {
        // Get crosshair element
        this.crosshair = document.getElementById('crosshair');

        // Raycaster for accurate coordinate mapping on the monitor
        const raycaster = new THREE.Raycaster();
        const mouse = new THREE.Vector2();

        // Mouse move handler
        this.monitorMouseMoveHandler = (e) => {
            if (!this.state.isSittingAtPC) return;

            // Move crosshair to follow mouse
            if (this.crosshair) {
                this.crosshair.style.left = e.clientX + 'px';
                this.crosshair.style.top = e.clientY + 'px';
                this.crosshair.style.transform = 'translate(-50%, -50%)';
            }

            // Correct coordinate mapping using Raycaster
            mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
            mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;

            raycaster.setFromCamera(mouse, this.camera);

            // Check intersection with monitor screen
            if (this.room && this.room.monitorScreen) {
                const intersects = raycaster.intersectObject(this.room.monitorScreen);

                if (intersects.length > 0) {
                    // Get UV coordinates (0 to 1)
                    const uv = intersects[0].uv;
                    // Flip Y because canvas origin is top-left, UV origin is bottom-left
                    this.computerOS.handleMouseMove(uv.x, 1 - uv.y);
                }
            }
        };

        // Mouse click handler - use mousedown for reliability
        this.monitorMouseClickHandler = (e) => {
            if (!this.state.isSittingAtPC) return;
            e.preventDefault();
            e.stopPropagation();
            this.computerOS.handleClick();
        };

        // Keyboard handler for games and ESC to stand up
        this.monitorKeyHandler = (e) => {
            if (!this.state.isSittingAtPC) return;

            // ESC to stand up (if not in app)
            if (e.code === 'Escape' && !this.computerOS.appWindow.visible && !this.state.isStreaming) {
                this.standUpFromPC();
                return;
            }

            this.computerOS.handleKeyDown(e.code);
        };

        document.addEventListener('mousemove', this.monitorMouseMoveHandler);
        document.addEventListener('mousedown', this.monitorMouseClickHandler);
        document.addEventListener('keydown', this.monitorKeyHandler);
    }

    cleanupPCMouseHandling() {
        if (this.monitorMouseMoveHandler) {
            document.removeEventListener('mousemove', this.monitorMouseMoveHandler);
            this.monitorMouseMoveHandler = null;
        }
        if (this.monitorMouseClickHandler) {
            document.removeEventListener('mousedown', this.monitorMouseClickHandler);
            this.monitorMouseClickHandler = null;
        }
        if (this.monitorKeyHandler) {
            document.removeEventListener('keydown', this.monitorKeyHandler);
            this.monitorKeyHandler = null;
        }
    }

    animateToStreamView() {
        // Target position: sitting at desk, close to monitor
        const targetPos = new THREE.Vector3(0, 1.25, -3.7);
        const startPos = this.camera.position.clone();

        // Animate over 0.5 seconds
        const duration = 500;
        const startTime = Date.now();

        const animate = () => {
            const elapsed = Date.now() - startTime;
            const progress = Math.min(elapsed / duration, 1);

            // Ease out cubic
            const eased = 1 - Math.pow(1 - progress, 3);

            this.camera.position.lerpVectors(startPos, targetPos, eased);

            // Look at monitor (y = 0.79 + 0.35 = 1.14)
            this.camera.lookAt(0, 1.14, -4.2);

            if (progress < 1) {
                requestAnimationFrame(animate);
            }
        };

        animate();
    }

    animateFromStreamView() {
        if (!this.savedCameraPos) return;

        const targetPos = this.savedCameraPos;
        const startPos = this.camera.position.clone();

        const duration = 500;
        const startTime = Date.now();

        const animate = () => {
            const elapsed = Date.now() - startTime;
            const progress = Math.min(elapsed / duration, 1);

            const eased = 1 - Math.pow(1 - progress, 3);

            this.camera.position.lerpVectors(startPos, targetPos, eased);

            if (progress < 1) {
                requestAnimationFrame(animate);
            }
        };

        animate();
    }

    endStream(earnings, extraFollowers) {
        this.state.isStreaming = false;
        // If any earnings are passed (emergency fallback), add to bank
        this.state.bankBalance += earnings;
        this.state.followers += extraFollowers;
        this.state.energy = Math.max(0, this.state.energy - 5);

        // Process sponsor contracts
        this.sponsorManager.onStreamEnd();

        // Staff Salaries
        if (this.state.staff.moderator) {
            const salary = 100; // Salary for Acemi Mod
            this.state.money = Math.max(0, this.state.money - salary);
            this.showNotification(`Moderatör maaşı ödendi: -${salary} TL 🛡️`);
        }

        // Update notification to reflect MoneyBox deposit
        this.showNotification(`Yayın bitti! Tüm kazançlar MoneyBox'a yattı. 💰`);
    }

    sleep() {
        if (this.state.energy >= this.state.maxEnergy) {
            this.showNotification('Zaten dinlenmiş görünüyorsun!');
            return;
        }
        const overlay = document.getElementById('sleep-overlay');
        overlay.classList.remove('hidden');

        // Wait for fade in, then stay dark
        setTimeout(() => {
            this.state.energy = this.state.maxEnergy;
            this.hud.update();
            this.showNotification('Günaydın! Enerji dolduruldu. ☀️');

            // Wait a bit more for the "sleep" feel
            setTimeout(() => {
                overlay.classList.add('hidden');
            }, 1000);
        }, 1500);
    }

    eat() {
        if (this.state.money < 20) {
            this.showNotification('Yeterli paran yok!');
            return;
        }

        this.state.money -= 20;
        this.state.energy = Math.min(this.state.maxEnergy, this.state.energy + 30);
        this.showNotification('Biraz atıştırdın! +30 enerji 🍕');
    }

    showNotification(message) {
        const notif = document.getElementById('notification');
        const text = document.getElementById('notification-text');

        text.textContent = message;
        notif.classList.remove('hidden');

        setTimeout(() => {
            notif.classList.add('hidden');
        }, 3000);
    }

    // --- SAVE SYSTEM UTILS ---

    serialize() {
        return {
            state: this.state,
            // Capture OS state (Like Ece story progress, installed games)
            os: {
                chatState: this.computerOS ? this.computerOS.chatState : null,
                ownedGames: this.computerOS ? this.computerOS.ownedGames : [],
                installedGames: this.computerOS ? this.computerOS.installedGames : [],
                snakeHighScore: this.computerOS ? this.computerOS.gameScore : 0
            },
            timestamp: Date.now()
        };
    }

    deserialize(data) {
        if (!data || !data.state) return;

        // Merge Game State recursively to handle "migration" of new fields
        this.state = this.deepMerge(this.state, data.state);

        // FORCE RESET TRANSIENT STATES
        // Player must always start standing up to ensure controls work
        this.state.isSittingAtPC = false;
        this.state.isStreaming = false;

        // Restore OS State
        if (data.os && this.computerOS) {
            if (data.os.chatState) this.computerOS.chatState = data.os.chatState;
            if (data.os.ownedGames) this.computerOS.ownedGames = data.os.ownedGames;
            if (data.os.installedGames) this.computerOS.installedGames = data.os.installedGames;
        }

        // Update visuals after load
        if (this.room) {
            if (this.state.pcParts.case) this.room.upgradeCase(this.state.pcParts.case);
            if (this.state.pcParts.monitor) this.room.upgradeMonitor(this.state.pcParts.monitor);
            if (this.state.furniture.leds) this.room.updateRGB(true);
        }
    }

    // Helper for soft migration
    deepMerge(target, source) {
        for (const key of Object.keys(source)) {
            if (source[key] instanceof Object && !Array.isArray(source[key]) && key in target) {
                Object.assign(source[key], this.deepMerge(target[key], source[key]));
            }
        }
        // Join with source overwriting target
        return { ...target, ...source };
    }
}
