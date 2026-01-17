import * as THREE from 'three';

export class Player {
    constructor(camera, canvas) {
        this.camera = camera;
        this.canvas = canvas;

        // Movement settings
        this.moveSpeed = 5;
        this.lookSpeed = 0.002;

        // Movement state
        this.velocity = new THREE.Vector3();
        this.direction = new THREE.Vector3();
        this.moveForward = false;
        this.moveBackward = false;
        this.moveLeft = false;
        this.moveRight = false;

        // Camera rotation
        this.euler = new THREE.Euler(0, 0, 0, 'YXZ');
        this.minPolarAngle = 0.1;
        this.maxPolarAngle = Math.PI - 0.1;

        // Player bounds
        this.playerRadius = 0.3;
        this.playerHeight = 1.7;

        this.setupControls();
    }

    setupControls() {
        // Keyboard controls
        document.addEventListener('keydown', (e) => this.onKeyDown(e));
        document.addEventListener('keyup', (e) => this.onKeyUp(e));

        // Mouse look
        document.addEventListener('mousemove', (e) => this.onMouseMove(e));
    }

    onKeyDown(event) {
        switch (event.code) {
            case 'KeyW':
            case 'ArrowUp':
                this.moveForward = true;
                break;
            case 'KeyS':
            case 'ArrowDown':
                this.moveBackward = true;
                break;
            case 'KeyA':
            case 'ArrowLeft':
                this.moveLeft = true;
                break;
            case 'KeyD':
            case 'ArrowRight':
                this.moveRight = true;
                break;
        }
    }

    onKeyUp(event) {
        switch (event.code) {
            case 'KeyW':
            case 'ArrowUp':
                this.moveForward = false;
                break;
            case 'KeyS':
            case 'ArrowDown':
                this.moveBackward = false;
                break;
            case 'KeyA':
            case 'ArrowLeft':
                this.moveLeft = false;
                break;
            case 'KeyD':
            case 'ArrowRight':
                this.moveRight = false;
                break;
        }
    }

    onMouseMove(event) {
        if (document.pointerLockElement !== this.canvas) return;

        const movementX = event.movementX || 0;
        const movementY = event.movementY || 0;

        this.euler.setFromQuaternion(this.camera.quaternion);

        this.euler.y -= movementX * this.lookSpeed;
        this.euler.x -= movementY * this.lookSpeed;

        // Clamp vertical look
        this.euler.x = Math.max(
            Math.PI / 2 - this.maxPolarAngle,
            Math.min(Math.PI / 2 - this.minPolarAngle, this.euler.x)
        );

        this.camera.quaternion.setFromEuler(this.euler);
    }

    update(delta, colliders) {
        if (document.pointerLockElement !== this.canvas) return;

        // Calculate movement direction
        this.direction.z = Number(this.moveForward) - Number(this.moveBackward);
        this.direction.x = Number(this.moveRight) - Number(this.moveLeft);
        this.direction.normalize();

        // Apply velocity
        this.velocity.x = 0;
        this.velocity.z = 0;

        if (this.moveForward || this.moveBackward) {
            this.velocity.z = -this.direction.z * this.moveSpeed * delta;
        }
        if (this.moveLeft || this.moveRight) {
            this.velocity.x = this.direction.x * this.moveSpeed * delta;
        }

        // Get camera direction
        const cameraDirection = new THREE.Vector3();
        this.camera.getWorldDirection(cameraDirection);
        cameraDirection.y = 0;
        cameraDirection.normalize();

        // Calculate right vector
        const right = new THREE.Vector3();
        right.crossVectors(cameraDirection, new THREE.Vector3(0, 1, 0));

        // Calculate movement vector
        const move = new THREE.Vector3();
        move.addScaledVector(cameraDirection, -this.velocity.z);
        move.addScaledVector(right, this.velocity.x);

        // New position
        const newPos = this.camera.position.clone().add(move);

        // Simple collision detection with room bounds
        const roomBounds = {
            minX: -4.5 + this.playerRadius,
            maxX: 4.5 - this.playerRadius,
            minZ: -4.5 + this.playerRadius,
            maxZ: 4.5 - this.playerRadius
        };

        newPos.x = Math.max(roomBounds.minX, Math.min(roomBounds.maxX, newPos.x));
        newPos.z = Math.max(roomBounds.minZ, Math.min(roomBounds.maxZ, newPos.z));

        // Check collisions with furniture
        let canMove = true;
        for (const collider of colliders) {
            if (this.checkCollision(newPos, collider)) {
                canMove = false;
                break;
            }
        }

        if (canMove) {
            this.camera.position.copy(newPos);
        }
    }

    checkCollision(position, collider) {
        // Simple AABB collision
        const playerBox = new THREE.Box3();
        playerBox.min.set(
            position.x - this.playerRadius,
            0,
            position.z - this.playerRadius
        );
        playerBox.max.set(
            position.x + this.playerRadius,
            this.playerHeight,
            position.z + this.playerRadius
        );

        return playerBox.intersectsBox(collider);
    }
}
