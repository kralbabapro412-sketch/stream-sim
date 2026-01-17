import * as THREE from 'three';

export class Room {
    constructor(game, scene) {
        this.game = game;
        this.scene = scene;
        this.interactables = [];
        this.colliders = [];
        this.currentCaseLevel = 1;
        this.currentMonitorLevel = 1;

        // Furniture state & refs sync with game state
        const furniture = this.game.state.furniture;
        this.chairLevel = furniture.chairLevel || 1;
        this.bedLevel = furniture.bedLevel || 1;
        this.chair = null;
        this.bed = null;
        this.ledStrips = [];
        this.deskDecor = {
            mic: null,
            greenScreen: null
        };

        this.createRoom();
        this.createFurniture();

        // Apply owned decors
        if (furniture.leds) this.updateRGB(true);
        if (furniture.mic) this.addProMic();
        if (furniture.greenScreen) this.addGreenScreen();
    }

    createRoom() {
        // Beautiful wooden floor with parquet pattern
        const floorGeometry = new THREE.PlaneGeometry(10, 10, 20, 20);
        const floorMaterial = new THREE.MeshStandardMaterial({
            color: 0x8B6914, // Warm wood brown
            roughness: 0.4,
            metalness: 0.1
        });
        const floor = new THREE.Mesh(floorGeometry, floorMaterial);
        floor.rotation.x = -Math.PI / 2;
        floor.receiveShadow = true;
        this.scene.add(floor);

        // Add floor pattern (darker wood strips)
        for (let i = -4; i <= 4; i += 0.5) {
            const strip = new THREE.Mesh(
                new THREE.PlaneGeometry(0.02, 10),
                new THREE.MeshStandardMaterial({ color: 0x5D4E37 })
            );
            strip.rotation.x = -Math.PI / 2;
            strip.position.set(i, 0.001, 0);
            this.scene.add(strip);
        }

        // Main wall color - soft warm white/cream
        const mainWallMaterial = new THREE.MeshStandardMaterial({
            color: 0xE8E4DC, // Warm cream white
            roughness: 0.9,
            metalness: 0
        });

        // Accent wall (behind desk) - nice deep teal/blue
        const accentWallMaterial = new THREE.MeshStandardMaterial({
            color: 0x2C5F5D, // Deep teal
            roughness: 0.85,
            metalness: 0.05
        });

        // Back wall (accent wall - behind desk)
        const backWall = new THREE.Mesh(
            new THREE.PlaneGeometry(10, 5),
            accentWallMaterial
        );
        backWall.position.set(0, 2.5, -5);
        backWall.receiveShadow = true;
        this.scene.add(backWall);

        // Left wall - cream
        const leftWall = new THREE.Mesh(
            new THREE.PlaneGeometry(10, 5),
            mainWallMaterial
        );
        leftWall.position.set(-5, 2.5, 0);
        leftWall.rotation.y = Math.PI / 2;
        leftWall.receiveShadow = true;
        this.scene.add(leftWall);

        // Right wall - cream
        const rightWall = new THREE.Mesh(
            new THREE.PlaneGeometry(10, 5),
            mainWallMaterial
        );
        rightWall.position.set(5, 2.5, 0);
        rightWall.rotation.y = -Math.PI / 2;
        rightWall.receiveShadow = true;
        this.scene.add(rightWall);

        // Front wall - cream
        const frontWall = new THREE.Mesh(
            new THREE.PlaneGeometry(10, 5),
            mainWallMaterial
        );
        frontWall.position.set(0, 2.5, 5);
        frontWall.rotation.y = Math.PI;
        frontWall.receiveShadow = true;
        this.scene.add(frontWall);

        // Ceiling - clean white
        const ceiling = new THREE.Mesh(
            new THREE.PlaneGeometry(10, 10),
            new THREE.MeshStandardMaterial({ color: 0xF5F5F5 })
        );
        ceiling.position.y = 5;
        ceiling.rotation.x = Math.PI / 2;
        this.scene.add(ceiling);

        // Add baseboards (süpürgelik)
        this.createBaseboards();

        // Add crown molding (tavan pervazı)
        this.createCrownMolding();

        // Add window for natural light feel
        this.createWindow();

        // Add RGB LED strips on walls
        this.createLEDStrips();

        // Add decorative elements
        this.createWallDecor();
    }

    createBaseboards() {
        const baseboardMaterial = new THREE.MeshStandardMaterial({
            color: 0xFFFFFF,
            roughness: 0.3
        });

        // Back baseboard
        const bb1 = new THREE.Mesh(
            new THREE.BoxGeometry(10, 0.12, 0.02),
            baseboardMaterial
        );
        bb1.position.set(0, 0.06, -4.99);
        this.scene.add(bb1);

        // Left baseboard
        const bb2 = new THREE.Mesh(
            new THREE.BoxGeometry(0.02, 0.12, 10),
            baseboardMaterial
        );
        bb2.position.set(-4.99, 0.06, 0);
        this.scene.add(bb2);

        // Right baseboard
        const bb3 = new THREE.Mesh(
            new THREE.BoxGeometry(0.02, 0.12, 10),
            baseboardMaterial
        );
        bb3.position.set(4.99, 0.06, 0);
        this.scene.add(bb3);

        // Front baseboard
        const bb4 = new THREE.Mesh(
            new THREE.BoxGeometry(10, 0.12, 0.02),
            baseboardMaterial
        );
        bb4.position.set(0, 0.06, 4.99);
        this.scene.add(bb4);
    }

    createCrownMolding() {
        const moldingMaterial = new THREE.MeshStandardMaterial({
            color: 0xFFFFFF,
            roughness: 0.3
        });

        // Back molding
        const cm1 = new THREE.Mesh(
            new THREE.BoxGeometry(10, 0.08, 0.08),
            moldingMaterial
        );
        cm1.position.set(0, 4.96, -4.96);
        this.scene.add(cm1);

        // Left molding
        const cm2 = new THREE.Mesh(
            new THREE.BoxGeometry(0.08, 0.08, 10),
            moldingMaterial
        );
        cm2.position.set(-4.96, 4.96, 0);
        this.scene.add(cm2);

        // Right molding
        const cm3 = new THREE.Mesh(
            new THREE.BoxGeometry(0.08, 0.08, 10),
            moldingMaterial
        );
        cm3.position.set(4.96, 4.96, 0);
        this.scene.add(cm3);

        // Front molding
        const cm4 = new THREE.Mesh(
            new THREE.BoxGeometry(10, 0.08, 0.08),
            moldingMaterial
        );
        cm4.position.set(0, 4.96, 4.96);
        this.scene.add(cm4);
    }

    createWallDecor() {
        // Neon sign on accent wall (behind desk)
        const neonMaterial = new THREE.MeshStandardMaterial({
            color: 0xff00ff,
            emissive: 0xff00ff,
            emissiveIntensity: 3
        });

        // "LIVE" neon text outline
        const neonBar1 = new THREE.Mesh(
            new THREE.BoxGeometry(0.8, 0.06, 0.03),
            neonMaterial
        );
        neonBar1.position.set(0, 3.8, -4.97);
        this.scene.add(neonBar1);

        // Floating shelf on left wall
        const shelfMaterial = new THREE.MeshStandardMaterial({
            color: 0x3d3d3d,
            roughness: 0.3,
            metalness: 0.5
        });
        const floatShelf = new THREE.Mesh(
            new THREE.BoxGeometry(0.05, 0.03, 0.4),
            shelfMaterial
        );
        floatShelf.position.set(-4.97, 2.2, 2);
        this.scene.add(floatShelf);

        // Small plant on floating shelf
        const potMaterial = new THREE.MeshStandardMaterial({ color: 0xD4A574 });
        const pot = new THREE.Mesh(
            new THREE.CylinderGeometry(0.06, 0.05, 0.1, 8),
            potMaterial
        );
        pot.position.set(-4.85, 2.27, 2);
        this.scene.add(pot);

        const plantMaterial = new THREE.MeshStandardMaterial({ color: 0x228B22 });
        const plant = new THREE.Mesh(
            new THREE.SphereGeometry(0.08, 8, 6),
            plantMaterial
        );
        plant.position.set(-4.85, 2.4, 2);
        this.scene.add(plant);

        // Clock on right wall
        const clockFace = new THREE.Mesh(
            new THREE.CircleGeometry(0.25, 32),
            new THREE.MeshStandardMaterial({ color: 0x1a1a1a })
        );
        clockFace.position.set(4.98, 3, -2);
        clockFace.rotation.y = -Math.PI / 2;
        this.scene.add(clockFace);

        const clockRim = new THREE.Mesh(
            new THREE.RingGeometry(0.24, 0.27, 32),
            new THREE.MeshStandardMaterial({ color: 0xffd700, metalness: 0.8 })
        );
        clockRim.position.set(4.97, 3, -2);
        clockRim.rotation.y = -Math.PI / 2;
        this.scene.add(clockRim);

        // Rug under chair/desk area
        const rugMaterial = new THREE.MeshStandardMaterial({
            color: 0x4a2c6a, // Purple rug
            roughness: 0.95
        });
        const rug = new THREE.Mesh(
            new THREE.PlaneGeometry(3, 2.5),
            rugMaterial
        );
        rug.rotation.x = -Math.PI / 2;
        rug.position.set(0, 0.005, -3);
        this.scene.add(rug);

        // Rug border
        const rugBorder = new THREE.Mesh(
            new THREE.PlaneGeometry(3.2, 2.7),
            new THREE.MeshStandardMaterial({ color: 0x2d1a3d, roughness: 0.95 })
        );
        rugBorder.rotation.x = -Math.PI / 2;
        rugBorder.position.set(0, 0.004, -3);
        this.scene.add(rugBorder);
    }

    createWindow() {
        // Window frame
        const windowFrame = new THREE.Mesh(
            new THREE.BoxGeometry(2.5, 1.8, 0.1),
            new THREE.MeshStandardMaterial({ color: 0x555566 })
        );
        windowFrame.position.set(4.95, 2.5, 2);
        windowFrame.rotation.y = -Math.PI / 2;
        this.scene.add(windowFrame);

        // Window glass - bright sky blue
        const windowGlass = new THREE.Mesh(
            new THREE.PlaneGeometry(2.3, 1.6),
            new THREE.MeshBasicMaterial({
                color: 0x87ceeb,
                transparent: true,
                opacity: 0.8
            })
        );
        windowGlass.position.set(4.94, 2.5, 2);
        windowGlass.rotation.y = -Math.PI / 2;
        this.scene.add(windowGlass);

        // Sunlight from window
        const sunLight = new THREE.DirectionalLight(0xffffee, 1.5);
        sunLight.position.set(10, 8, 2);
        sunLight.target.position.set(0, 0, 0);
        sunLight.castShadow = true;
        this.scene.add(sunLight);
        this.scene.add(sunLight.target);
    }

    createLEDStrips() {
        // Use MeshStandardMaterial with emissive for proper glow effect
        const stripMaterial1 = new THREE.MeshStandardMaterial({
            color: 0x8b5cf6,
            emissive: 0x8b5cf6,
            emissiveIntensity: 2
        });

        // Back wall LED strip
        const strip1 = new THREE.Mesh(
            new THREE.BoxGeometry(9.8, 0.08, 0.08),
            stripMaterial1
        );
        strip1.position.set(0, 4.9, -4.95);
        this.scene.add(strip1);

        // Side strips
        const stripMaterial2 = new THREE.MeshStandardMaterial({
            color: 0x06b6d4,
            emissive: 0x06b6d4,
            emissiveIntensity: 2
        });
        const strip2 = new THREE.Mesh(
            new THREE.BoxGeometry(0.08, 0.08, 9.8),
            stripMaterial2
        );
        strip2.position.set(-4.95, 4.9, 0);
        this.scene.add(strip2);

        const stripMaterial3 = new THREE.MeshStandardMaterial({
            color: 0xf43f5e,
            emissive: 0xf43f5e,
            emissiveIntensity: 2
        });
        const strip3 = new THREE.Mesh(
            new THREE.BoxGeometry(0.08, 0.08, 9.8),
            stripMaterial3
        );
        strip3.position.set(4.95, 4.9, 0);
        this.scene.add(strip3);

        this.ledStrips = [strip1, strip2, strip3];

        // Hide by default if not owned
        this.ledStrips.forEach(s => s.visible = false);
    }

    updateRGB(enabled, color = 0x8b5cf6) {
        // Update meshes
        this.ledStrips.forEach(strip => {
            strip.visible = enabled;
            if (enabled) {
                strip.material.color.set(color);
                strip.material.emissive.set(color);
                strip.material.emissiveIntensity = 5; // Make strips very bright
            }
        });

        // Update actual lights in Game.js
        if (this.game.rgbLights) {
            this.game.rgbLights.forEach(light => {
                light.visible = enabled; // Toggle visibility directly
                light.intensity = enabled ? 3.0 : 0; // High intensity for effect
                if (enabled) light.color.set(color);
            });
        }

        // Toggle Room Atmosphere (Gamer Mode vs Day Mode)
        if (this.game.ambientLight) {
            this.game.ambientLight.intensity = enabled ? 0.4 : 0.8; // Avoid pitch black
        }
        if (this.game.mainLight) {
            this.game.mainLight.intensity = enabled ? 0.3 : 2; // Dim but visible
        }
        if (this.game.secondLight) {
            this.game.secondLight.intensity = enabled ? 0 : 1.5; // Turn off secondary
        }

        // Toggle RGB Ambient Fill
        if (this.game.rgbAmbient) {
            // It will be managed by animation loop if enabled, but base state:
            this.game.rgbAmbient.visible = enabled;
            if (!enabled) this.game.rgbAmbient.intensity = 0;
        }
    }

    createFurniture() {
        // Gaming Desk
        this.createDesk();

        // Computer Setup
        this.createComputer();

        // Gaming Chair
        this.createChair();

        // Bed
        this.createBed();

        // Mini Fridge
        this.createFridge();

        // Posters
        this.createPosters();

        // Shelves with items
        this.createShelves();
    }

    createDesk() {
        const deskGroup = new THREE.Group();

        // Desk top
        const deskTop = new THREE.Mesh(
            new THREE.BoxGeometry(2.5, 0.08, 1),
            new THREE.MeshStandardMaterial({
                color: 0x2d2d42,
                roughness: 0.3,
                metalness: 0.5
            })
        );
        deskTop.position.y = 0.75;
        deskTop.castShadow = true;
        deskTop.receiveShadow = true;
        deskGroup.add(deskTop);

        // Desk legs
        const legMaterial = new THREE.MeshStandardMaterial({
            color: 0x1f1f30,
            metalness: 0.8
        });

        const legGeometry = new THREE.BoxGeometry(0.05, 0.75, 0.05);
        const positions = [
            [-1.2, 0.375, 0.45],
            [1.2, 0.375, 0.45],
            [-1.2, 0.375, -0.45],
            [1.2, 0.375, -0.45]
        ];

        positions.forEach(pos => {
            const leg = new THREE.Mesh(legGeometry, legMaterial);
            leg.position.set(...pos);
            leg.castShadow = true;
            deskGroup.add(leg);
        });

        // RGB strip under desk
        const rgbStrip = new THREE.Mesh(
            new THREE.BoxGeometry(2.4, 0.02, 0.02),
            new THREE.MeshBasicMaterial({ color: 0x8b5cf6 })
        );
        rgbStrip.position.set(0, 0.73, 0.48);
        deskGroup.add(rgbStrip);

        deskGroup.position.set(0, 0, -4);
        this.scene.add(deskGroup);

        // Add collider
        const deskCollider = new THREE.Box3();
        deskCollider.min.set(-1.3, 0, -4.6);
        deskCollider.max.set(1.3, 0.8, -3.4);
        this.colliders.push(deskCollider);
    }

    createComputer() {
        this.pcGroup = new THREE.Group();

        // Monitor & Case will be created based on level
        this.updateMonitorMesh(1);
        this.updateCaseMesh(1);

        // Common components (Keyboard, Mouse)
        // Keyboard
        const keyboard = new THREE.Mesh(
            new THREE.BoxGeometry(0.45, 0.03, 0.15),
            new THREE.MeshStandardMaterial({ color: 0x2a2a3a })
        );
        keyboard.position.set(0, 0.015, 0.3);
        this.pcGroup.add(keyboard);

        // RGB on keyboard
        const kbRGB = new THREE.Mesh(
            new THREE.BoxGeometry(0.43, 0.005, 0.13),
            new THREE.MeshBasicMaterial({
                color: 0x00ff88,
                transparent: true,
                opacity: 0.5
            })
        );
        kbRGB.position.set(0, 0.032, 0.3);
        this.pcGroup.add(kbRGB);

        // Mouse
        const mouse = new THREE.Mesh(
            new THREE.BoxGeometry(0.06, 0.03, 0.1),
            new THREE.MeshStandardMaterial({ color: 0x2a2a3a })
        );
        mouse.position.set(0.35, 0.015, 0.3);
        this.pcGroup.add(mouse);

        this.pcGroup.position.set(0, 0.79, -4.2);
        this.scene.add(this.pcGroup);

        // Add interactable
        this.interactables.push({
            mesh: this.pcGroup,
            type: 'computer',
            prompt: 'Bilgisayarı Kullan'
        });
    }

    updateMonitorMesh(level) {
        // Remove old monitor components if they exist
        if (this.monitorGroup) this.pcGroup.remove(this.monitorGroup);

        this.monitorGroup = new THREE.Group();
        this.pcGroup.add(this.monitorGroup);

        let width = 0.9;
        let height = 0.55;
        let screenW = 0.82;
        let screenH = 0.47;
        let isCurved = false;

        if (level === 2) { // 34" UltraWide
            width = 1.4;
            height = 0.5;
            screenW = 1.32;
            screenH = 0.42;
            isCurved = true;
        } else if (level === 3) { // 49" Super UltraWide
            width = 2.0;
            height = 0.5;
            screenW = 1.9;
            screenH = 0.42;
            isCurved = true;
        }

        // Monitor Frame
        const monitorFrame = new THREE.Mesh(
            new THREE.BoxGeometry(width, height, 0.05),
            new THREE.MeshStandardMaterial({ color: 0x1a1a1a, metalness: 0.8 })
        );
        monitorFrame.position.set(0, 0.35, 0);
        this.monitorGroup.add(monitorFrame);

        // Monitor screen
        if (!this.screenMaterial) {
            this.screenMaterial = new THREE.MeshBasicMaterial({ color: 0xffffff });
        }

        this.monitorScreen = new THREE.Mesh(
            new THREE.PlaneGeometry(screenW, screenH),
            this.screenMaterial
        );
        this.monitorScreen.position.set(0, 0.35, 0.026);
        this.monitorGroup.add(this.monitorScreen);

        // Glow
        const screenGlow = new THREE.Mesh(
            new THREE.PlaneGeometry(screenW + 0.02, screenH + 0.02),
            new THREE.MeshBasicMaterial({
                color: level === 3 ? 0x00ffff : 0x8b5cf6, // Cyan for level 3
                transparent: true,
                opacity: 0.2
            })
        );
        screenGlow.position.set(0, 0.35, 0.025);
        this.monitorGroup.add(screenGlow);

        // Stand
        const stand = new THREE.Mesh(
            new THREE.BoxGeometry(0.1, 0.15, 0.1),
            new THREE.MeshStandardMaterial({ color: 0x1a1a1a, metalness: 0.8 })
        );
        stand.position.set(0, 0.075, 0);
        this.monitorGroup.add(stand);

        // Base
        const base = new THREE.Mesh(
            new THREE.BoxGeometry(0.3 * (width / 0.9), 0.02, 0.2),
            new THREE.MeshStandardMaterial({ color: 0x1a1a1a, metalness: 0.8 })
        );
        base.position.set(0, 0.01, 0);
        this.monitorGroup.add(base);
    }

    updateCaseMesh(level) {
        if (this.caseMesh) this.pcGroup.remove(this.caseMesh);
        if (this.caseRGB) this.pcGroup.remove(this.caseRGB);
        if (this.caseInterior) this.pcGroup.remove(this.caseInterior);

        const caseW = 0.25;
        const caseH = 0.5;
        const caseD = 0.45;

        // Base Case
        const caseMaterial = new THREE.MeshStandardMaterial({
            color: level === 1 ? 0x1a1a25 : 0x050510,
            metalness: 0.6,
            roughness: 0.3,
            transparent: level === 3,
            opacity: level === 3 ? 0.7 : 1.0
        });

        this.caseMesh = new THREE.Mesh(
            new THREE.BoxGeometry(caseW, caseH, caseD),
            caseMaterial
        );
        this.caseMesh.position.set(-1, 0.25, 0);
        this.caseMesh.castShadow = true;
        this.pcGroup.add(this.caseMesh);

        if (level >= 2) {
            // Front RGB strip
            this.caseRGB = new THREE.Mesh(
                new THREE.PlaneGeometry(0.02, 0.45),
                new THREE.MeshStandardMaterial({
                    color: 0x00ffff,
                    emissive: 0x00ffff,
                    emissiveIntensity: 2
                })
            );
            this.caseRGB.position.set(-0.874, 0.25, 0);
            this.caseRGB.rotation.y = Math.PI / 2;
            this.pcGroup.add(this.caseRGB);

            // Side Panel RGB
            const sideRGB = new THREE.Mesh(
                new THREE.PlaneGeometry(0.4, 0.02),
                new THREE.MeshStandardMaterial({
                    color: 0xff00ff,
                    emissive: 0xff00ff,
                    emissiveIntensity: 2
                })
            );
            sideRGB.position.set(-1, 0.48, 0.22);
            sideRGB.rotation.x = -Math.PI / 2;
            this.caseMesh.add(sideRGB);
        }

        if (level === 3) {
            // Interior components (simplified)
            this.caseInterior = new THREE.Group();
            this.pcGroup.add(this.caseInterior);

            const innerGlow = new THREE.Mesh(
                new THREE.BoxGeometry(0.2, 0.4, 0.4),
                new THREE.MeshStandardMaterial({
                    color: 0x8b5cf6,
                    emissive: 0x8b5cf6,
                    emissiveIntensity: 0.5,
                    transparent: true,
                    opacity: 0.3
                })
            );
            innerGlow.position.set(-1, 0.25, 0);
            this.caseInterior.add(innerGlow);

            // GPU representation
            const gpu = new THREE.Mesh(
                new THREE.BoxGeometry(0.05, 0.15, 0.3),
                new THREE.MeshStandardMaterial({ color: 0x333333 })
            );
            gpu.position.set(-1.05, 0.2, 0);
            this.caseInterior.add(gpu);
        }
    }

    upgradeCase(level) {
        this.currentCaseLevel = level;
        this.updateCaseMesh(level);
    }

    upgradeMonitor(level) {
        this.currentMonitorLevel = level;
        this.updateMonitorMesh(level);
    }

    setMonitorTexture(texture) {
        if (this.screenMaterial && texture) {
            this.screenMaterial.map = texture;
            this.screenMaterial.needsUpdate = true;
        }
    }

    createChair() {
        const chairGroup = new THREE.Group();
        this.chair = chairGroup;

        // Seat
        const seat = new THREE.Mesh(
            new THREE.BoxGeometry(0.5, 0.08, 0.5),
            new THREE.MeshStandardMaterial({ color: 0x1a1a2e })
        );
        seat.position.y = 0.5;
        chairGroup.add(seat);

        // Backrest (Standard or Gaming)
        const isGaming = this.chairLevel > 1;
        const backW = 0.5;
        const backH = isGaming ? 0.9 : 0.7;
        const backColor = isGaming ? 0xf43f5e : 0x1a1a2e; // Red for gaming

        const backrest = new THREE.Mesh(
            new THREE.BoxGeometry(backW, backH, 0.08),
            new THREE.MeshStandardMaterial({ color: backColor })
        );
        backrest.position.set(0, 0.5 + backH / 2, -0.21);
        chairGroup.add(backrest);

        if (isGaming) {
            // Gaming chair wings
            const wingGeom = new THREE.BoxGeometry(0.1, 0.8, 0.05);
            const wingMat = new THREE.MeshStandardMaterial({ color: 0x111111 });

            const leftWing = new THREE.Mesh(wingGeom, wingMat);
            leftWing.position.set(-0.25, 1.0, -0.18);
            leftWing.rotation.y = 0.3;
            chairGroup.add(leftWing);

            const rightWing = new THREE.Mesh(wingGeom, wingMat);
            rightWing.position.set(0.25, 1.0, -0.18);
            rightWing.rotation.y = -0.3;
            chairGroup.add(rightWing);
        }

        // RGB accent (Always there but only "on" for gaming?)
        const chairRGB = new THREE.Mesh(
            new THREE.BoxGeometry(0.02, backH - 0.1, 0.02),
            new THREE.MeshBasicMaterial({ color: isGaming ? 0x00f2ff : 0x333333 })
        );
        chairRGB.position.set(0.24, 0.5 + backH / 2, -0.17);
        chairGroup.add(chairRGB);

        // Pole/Base
        const chairBase = new THREE.Mesh(
            new THREE.CylinderGeometry(0.25, 0.25, 0.05, 16),
            new THREE.MeshStandardMaterial({ color: 0x0a0a15, metalness: 0.8 })
        );
        chairBase.position.y = 0.025;
        chairGroup.add(chairBase);

        const pole = new THREE.Mesh(
            new THREE.CylinderGeometry(0.03, 0.03, 0.45, 8),
            new THREE.MeshStandardMaterial({ color: 0x333344, metalness: 0.9 })
        );
        pole.position.y = 0.275;
        chairGroup.add(pole);

        chairGroup.position.set(0, 0, -3);
        chairGroup.rotation.y = Math.PI;
        this.scene.add(chairGroup);
    }

    upgradeFurniture(type, level) {
        if (type === 'chair') {
            this.chairLevel = level;
            if (this.chair) this.scene.remove(this.chair);
            this.createChair();
        } else if (type === 'bed') {
            this.bedLevel = level;
            if (this.bed) {
                this.scene.remove(this.bed);
                // Also remove old interactable
                this.interactables = this.interactables.filter(i => i.type !== 'bed');
            }
            this.createBed();
        } else if (type === 'mic') {
            this.addProMic();
        } else if (type === 'greenScreen') {
            this.addGreenScreen();
        }
    }

    addProMic() {
        if (this.deskDecor.mic) return;
        const micGroup = new THREE.Group();
        // Simple boom arm and mic
        const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.5), new THREE.MeshStandardMaterial({ color: 0x111111 }));
        arm.rotation.z = Math.PI / 4;
        micGroup.add(arm);
        const head = new THREE.Mesh(new THREE.SphereGeometry(0.04), new THREE.MeshStandardMaterial({ color: 0x333333 }));
        head.position.set(-0.3, 0.3, 0);
        micGroup.add(head);

        micGroup.position.set(-0.8, 1.1, -4.5);
        this.scene.add(micGroup);
        this.deskDecor.mic = micGroup;
    }

    addGreenScreen() {
        if (this.deskDecor.greenScreen) return;
        const gs = new THREE.Mesh(
            new THREE.PlaneGeometry(3, 2),
            new THREE.MeshStandardMaterial({ color: 0x00ff00, side: THREE.DoubleSide })
        );
        gs.position.set(0, 1.5, -2.5);
        this.scene.add(gs);
        this.deskDecor.greenScreen = gs;
    }

    createBed() {
        const bedGroup = new THREE.Group();
        this.bed = bedGroup;

        // Bed frame
        const isLuxury = this.bedLevel > 1;
        const frameColor = isLuxury ? 0x1e1e1e : 0x2d2d42;
        const frame = new THREE.Mesh(
            new THREE.BoxGeometry(1.2, 0.3, 2),
            new THREE.MeshStandardMaterial({ color: frameColor, metalness: isLuxury ? 0.5 : 0 })
        );
        frame.position.y = 0.15;
        frame.castShadow = true;
        bedGroup.add(frame);

        // Mattress
        const mattress = new THREE.Mesh(
            new THREE.BoxGeometry(1.1, 0.15, 1.9),
            new THREE.MeshStandardMaterial({ color: isLuxury ? 0xffffff : 0x3d3d5c })
        );
        mattress.position.y = 0.375;
        mattress.castShadow = true;
        bedGroup.add(mattress);

        // Pillow
        const pillow = new THREE.Mesh(
            new THREE.BoxGeometry(0.4, 0.1, 0.3),
            new THREE.MeshStandardMaterial({ color: isLuxury ? 0x111111 : 0x6366f1 })
        );
        pillow.position.set(0, 0.5, -0.75);
        bedGroup.add(pillow);

        // Blanket
        const blanket = new THREE.Mesh(
            new THREE.BoxGeometry(1.05, 0.05, 1.2),
            new THREE.MeshStandardMaterial({ color: isLuxury ? 0xd4af37 : 0x8b5cf6 }) // Gold blanket!
        );
        blanket.position.set(0, 0.48, 0.3);
        bedGroup.add(blanket);

        // Headboard
        const headboard = new THREE.Mesh(
            new THREE.BoxGeometry(1.25, 0.8, 0.1),
            new THREE.MeshStandardMaterial({ color: 0x151515 })
        );
        headboard.position.set(0, 0.7, -0.95);
        bedGroup.add(headboard);

        bedGroup.position.set(3.8, 0, -3);
        this.scene.add(bedGroup);

        // Add collider (Simplified)
        const bedCollider = new THREE.Box3();
        bedCollider.min.set(3.1, 0, -4.1);
        bedCollider.max.set(4.5, 0.8, -1.9);
        this.colliders.push(bedCollider);

        // Add interactable
        this.interactables.push({
            mesh: bedGroup,
            type: 'bed',
            prompt: 'Uyu (Enerji Doldur)'
        });
    }

    createFridge() {
        const fridgeGroup = new THREE.Group();

        // Body
        const body = new THREE.Mesh(
            new THREE.BoxGeometry(0.5, 0.8, 0.5),
            new THREE.MeshStandardMaterial({
                color: 0x1f1f30,
                metalness: 0.7,
                roughness: 0.3
            })
        );
        body.position.y = 0.4;
        body.castShadow = true;
        fridgeGroup.add(body);

        // Door handle
        const handle = new THREE.Mesh(
            new THREE.BoxGeometry(0.02, 0.15, 0.02),
            new THREE.MeshStandardMaterial({ color: 0x888899, metalness: 0.9 })
        );
        handle.position.set(0.2, 0.5, 0.26);
        fridgeGroup.add(handle);

        // LED indicator
        const led = new THREE.Mesh(
            new THREE.SphereGeometry(0.02, 8, 8),
            new THREE.MeshBasicMaterial({ color: 0x00ff00 })
        );
        led.position.set(0.2, 0.7, 0.26);
        fridgeGroup.add(led);

        fridgeGroup.position.set(-4, 0, -3);
        this.scene.add(fridgeGroup);

        // Add collider
        const fridgeCollider = new THREE.Box3();
        fridgeCollider.min.set(-4.3, 0, -3.3);
        fridgeCollider.max.set(-3.7, 0.9, -2.7);
        this.colliders.push(fridgeCollider);

        // Add interactable
        this.interactables.push({
            mesh: fridgeGroup,
            type: 'fridge',
            prompt: 'Atıştır (20 TL)'
        });
    }

    createPosters() {
        // Gaming poster 1
        const poster1 = new THREE.Mesh(
            new THREE.PlaneGeometry(1, 1.4),
            new THREE.MeshBasicMaterial({ color: 0x6366f1 })
        );
        poster1.position.set(-3, 2.5, -4.99);
        this.scene.add(poster1);

        // Poster border
        const border1 = new THREE.Mesh(
            new THREE.PlaneGeometry(1.1, 1.5),
            new THREE.MeshBasicMaterial({ color: 0x0a0a15 })
        );
        border1.position.set(-3, 2.5, -4.995);
        this.scene.add(border1);

        // Gaming poster 2
        const poster2 = new THREE.Mesh(
            new THREE.PlaneGeometry(1, 1.4),
            new THREE.MeshBasicMaterial({ color: 0xf43f5e })
        );
        poster2.position.set(3, 2.5, -4.99);
        this.scene.add(poster2);

        const border2 = new THREE.Mesh(
            new THREE.PlaneGeometry(1.1, 1.5),
            new THREE.MeshBasicMaterial({ color: 0x0a0a15 })
        );
        border2.position.set(3, 2.5, -4.995);
        this.scene.add(border2);

        // Side wall poster
        const poster3 = new THREE.Mesh(
            new THREE.PlaneGeometry(1.2, 0.8),
            new THREE.MeshBasicMaterial({ color: 0x06b6d4 })
        );
        poster3.position.set(-4.99, 2.5, 0);
        poster3.rotation.y = Math.PI / 2;
        this.scene.add(poster3);
    }

    createShelves() {
        // Shelf
        const shelf = new THREE.Mesh(
            new THREE.BoxGeometry(1.5, 0.05, 0.3),
            new THREE.MeshStandardMaterial({ color: 0x2d2d42 })
        );
        shelf.position.set(-4, 1.5, -1);
        shelf.castShadow = true;
        this.scene.add(shelf);

        // Items on shelf
        // Trophy
        const trophy = new THREE.Mesh(
            new THREE.CylinderGeometry(0.05, 0.08, 0.2, 8),
            new THREE.MeshStandardMaterial({ color: 0xffd700, metalness: 0.9 })
        );
        trophy.position.set(-4.3, 1.65, -1);
        this.scene.add(trophy);

        // Figure
        const figure = new THREE.Mesh(
            new THREE.BoxGeometry(0.1, 0.25, 0.1),
            new THREE.MeshStandardMaterial({ color: 0x8b5cf6 })
        );
        figure.position.set(-4, 1.65, -1);
        this.scene.add(figure);

        // Books
        const book = new THREE.Mesh(
            new THREE.BoxGeometry(0.15, 0.2, 0.08),
            new THREE.MeshStandardMaterial({ color: 0xf43f5e })
        );
        book.position.set(-3.7, 1.62, -1);
        book.rotation.z = 0.1;
        this.scene.add(book);
    }

    getInteractables() {
        return this.interactables;
    }

    getColliders() {
        return this.colliders;
    }
}
