/**
 * Seesaw Simulator - Physics-based playground
 * 
 * This application simulates a seesaw with realistic physics.
 * Users can click in the seesaw area to drop objects and watch the seesaw
 * tilt based tor torque calculations.
 */

// Configuration constants
const CONFIG = {
    PLANK_WIDTH: 450,        // Width of the seesaw plank in pixels
    MAX_TILT: 30,            // Maximum tilt angle in degrees
    MIN_WEIGHT: 1,           // Minimum object weight in kg
    MAX_WEIGHT: 10,          // Maximum object weight in kg
    TORQUE_DIVISOR: 10,      // Divisor for torque to angle conversion
    STORAGE_KEY: 'seesawState'  // LocalStorage key
};

/**
 * Main application state
 * Manages all objects on the seesaw and calculates physics
 */
class SeesawSimulator {
    constructor() {
        // Initialize properties
        this.objects = [];
        this.currentAngle = 0;
        this.nextWeight = this.generateRandomWeight();

        // Get DOM elements
        this.plank = document.getElementById('seesawPlank');
        this.canvasContainer = document.querySelector('.canvas-container');
        this.seesawWrapper = document.getElementById('seesawWrapper');
        this.objectsContainer = document.getElementById('objectsContainer');
        this.leftWeightDisplay = document.getElementById('leftWeight');
        this.rightWeightDisplay = document.getElementById('rightWeight');
        this.nextWeightDisplay = document.getElementById('nextWeight');
        this.tiltAngleDisplay = document.getElementById('tiltAngle');
        this.resetBtn = document.getElementById('resetBtn');

        // Preview elements
        this.previewObject = null;
        this.previewIndicator = null;
        this.createPreviewElements();

        // Load saved state or start fresh
        this.loadState();

        // Set up event listeners
        this.initEventListeners();

        // Update displays
        this.updateUI();
    }

    /**
     * Create preview elements for mouse hover
     */
    createPreviewElements() {
        // Ghost weight object that follows mouse
        this.previewObject = document.createElement('div');
        this.previewObject.className = 'weight-preview';
        this.previewObject.textContent = `${this.nextWeight}kg`;
        this.previewObject.style.display = 'none';
        this.previewObject.style.left = '-9999px'; // Start offscreen
        this.previewObject.style.top = '-9999px';
        this.seesawWrapper.appendChild(this.previewObject);

        // Landing indicator on the plank
        this.previewIndicator = document.createElement('div');
        this.previewIndicator.className = 'landing-indicator';
        this.previewIndicator.style.display = 'none';
        this.previewIndicator.style.left = '-9999px'; // Start offscreen
        this.previewIndicator.style.top = '-9999px';
        this.seesawWrapper.appendChild(this.previewIndicator);
    }

    /**
     * Generate a random weight between MIN_WEIGHT and MAX_WEIGHT
     */
    generateRandomWeight() {
        return Math.floor(Math.random() * (CONFIG.MAX_WEIGHT - CONFIG.MIN_WEIGHT + 1)) + CONFIG.MIN_WEIGHT;
    }

    /**
     * Get color for a specific weight
     * Each weight (1-10 kg) has its own unique color
     */
    getColorForWeight(weight) {
        const colors = {
            1: '#FF6B6B',  // Red
            2: '#4ECDC4',  // Turquoise
            3: '#45B7D1',  // Blue
            4: '#FFA07A',  // Light Salmon
            5: '#98D8C8',  // Mint
            6: '#F7DC6F',  // Yellow
            7: '#BB8FCE',  // Purple
            8: '#85C1E2',  // Sky Blue
            9: '#F8B739',  // Orange
            10: '#52B788'  // Green
        };
        return colors[weight] || '#5fa3d0';
    }

    /**
     * Darken a hex color by a percentage
     */
    darkenColor(hex, percent) {
        const num = parseInt(hex.replace('#', ''), 16);
        const amt = Math.round(2.55 * percent);
        const R = (num >> 16) - amt;
        const G = (num >> 8 & 0x00FF) - amt;
        const B = (num & 0x0000FF) - amt;
        return '#' + (0x1000000 + (R < 255 ? R < 1 ? 0 : R : 255) * 0x10000 +
            (G < 255 ? G < 1 ? 0 : G : 255) * 0x100 +
            (B < 255 ? B < 1 ? 0 : B : 255))
            .toString(16).slice(1);
    }

    /**
     * Initialize all event listeners
     */
    initEventListeners() {
        // Handle clicks on the canvas area
        this.canvasContainer.addEventListener('click', (e) => this.handleCanvasClick(e));

        // Show preview when mouse moves over canvas
        this.canvasContainer.addEventListener('mousemove', (e) => this.handleMouseMove(e));

        // Hide preview when mouse leaves canvas
        this.canvasContainer.addEventListener('mouseleave', () => this.hidePreview());

        // Handle reset button
        this.resetBtn.addEventListener('click', () => this.resetSeesaw());
    }

    /**
     * Handle mouse movement over canvas - show preview
     */
    handleMouseMove(event) {
        const wrapperRect = this.seesawWrapper.getBoundingClientRect();
        const mouseX = event.clientX - wrapperRect.left;
        const mouseY = event.clientY - wrapperRect.top;

        const plankCenterX = 300;
        const plankCenterY = 175;

        const angleRad = this.currentAngle * Math.PI / 180;
        const relativeX = mouseX - plankCenterX;
        const relativeY = mouseY - plankCenterY;

        const cos = Math.cos(angleRad);
        const sin = Math.sin(angleRad);
        const projectedDistance = relativeX * cos + relativeY * sin;

        const maxDist = CONFIG.PLANK_WIDTH / 2;

        // Check if mouse is near seesaw - restrict to seesaw area only
        const perpDistance = Math.abs(-relativeX * sin + relativeY * cos);
        const isNearSeesaw = perpDistance < 150 && Math.abs(projectedDistance) <= maxDist + 50;

        if (!isNearSeesaw) {
            this.hidePreview();
            return;
        }

        const clampedDistance = Math.max(-maxDist, Math.min(maxDist, projectedDistance));
        const plankX = plankCenterX + clampedDistance * cos;
        const plankY = plankCenterY + clampedDistance * sin;

        const weightColor = this.getColorForWeight(this.nextWeight);

        this.previewObject.style.left = `${mouseX}px`;
        this.previewObject.style.top = `${mouseY - 60}px`;
        this.previewObject.style.display = 'block';
        this.previewObject.textContent = `${this.nextWeight}kg`;
        this.previewObject.style.background = `linear-gradient(135deg, ${weightColor} 0%, ${this.darkenColor(weightColor, 20)} 100%)`;

        this.previewIndicator.style.left = `${plankX}px`;
        this.previewIndicator.style.top = `${plankY}px`;
        this.previewIndicator.style.display = 'block';
    }

    /**
     * Hide preview elements
     */
    hidePreview() {
        this.previewObject.style.display = 'none';
        this.previewIndicator.style.display = 'none';
    }

    /**
     * Handle click events on the canvas area
     */
    handleCanvasClick(event) {
        if (event.target.closest('#resetBtn')) return;

        const wrapperRect = this.seesawWrapper.getBoundingClientRect();
        const clickX = event.clientX - wrapperRect.left;
        const clickY = event.clientY - wrapperRect.top;

        const plankCenterX = 300;
        const plankCenterY = 175;

        const angleRad = this.currentAngle * Math.PI / 180;
        const relativeX = clickX - plankCenterX;
        const relativeY = clickY - plankCenterY;

        const cos = Math.cos(angleRad);
        const sin = Math.sin(angleRad);
        const projectedDistance = relativeX * cos + relativeY * sin;

        const maxDist = CONFIG.PLANK_WIDTH / 2;
        const perpDistance = Math.abs(-relativeX * sin + relativeY * cos);
        const isNearSeesaw = perpDistance < 150 && Math.abs(projectedDistance) <= maxDist + 50;

        // Only allow clicks within the seesaw area
        if (!isNearSeesaw) {
            return;
        }

        const distanceFromCenter = Math.max(-maxDist, Math.min(maxDist, projectedDistance));
        const objectColor = this.getColorForWeight(this.nextWeight);

        const newObject = {
            weight: this.nextWeight,
            distance: distanceFromCenter,
            x: plankCenterX + distanceFromCenter,
            color: objectColor,
            id: Date.now()
        };

        this.objects.push(newObject);
        this.nextWeight = this.generateRandomWeight();

        if (this.previewObject.style.display !== 'none') {
            const newColor = this.getColorForWeight(this.nextWeight);
            this.previewObject.textContent = `${this.nextWeight}kg`;
            this.previewObject.style.background = `linear-gradient(135deg, ${newColor} 0%, ${this.darkenColor(newColor, 20)} 100%)`;
        }

        this.calculateTilt();
        this.renderObjects();
        this.updateUI();
        this.saveState();
    }

    /**
     * Calculate the tilt angle based on torque
     */
    calculateTilt() {
        let leftTorque = 0;
        let rightTorque = 0;

        this.objects.forEach(obj => {
            const torque = Math.abs(obj.weight * obj.distance);
            if (obj.distance < 0) {
                leftTorque += torque;
            } else {
                rightTorque += torque;
            }
        });

        const rawAngle = (rightTorque - leftTorque) / CONFIG.TORQUE_DIVISOR;
        this.currentAngle = Math.max(-CONFIG.MAX_TILT, Math.min(CONFIG.MAX_TILT, rawAngle));
        this.plank.style.transform = `translate(-50%, -50%) rotate(${this.currentAngle}deg)`;
    }

    /**
     * Render all objects on the seesaw
     */
    renderObjects() {
        this.objectsContainer.innerHTML = '';

        this.objects.forEach(obj => {
            const objectDiv = document.createElement('div');
            objectDiv.className = 'weight-object';
            objectDiv.textContent = `${obj.weight}kg`;

            const color = obj.color || this.getColorForWeight(obj.weight);
            const darkerColor = this.darkenColor(color, 20);
            objectDiv.style.background = `linear-gradient(135deg, ${color} 0%, ${darkerColor} 100%)`;

            const plankCenterX = 300;
            const plankCenterY = 175;
            const angleRad = this.currentAngle * Math.PI / 180;
            const rotatedX = obj.distance * Math.cos(angleRad);
            const rotatedY = obj.distance * Math.sin(angleRad);

            objectDiv.style.left = `${plankCenterX + rotatedX}px`;
            objectDiv.style.top = `${plankCenterY + rotatedY - 40}px`;

            this.objectsContainer.appendChild(objectDiv);
        });
    }

    /**
     * Update all UI displays
     */
    updateUI() {
        let leftWeight = 0;
        let rightWeight = 0;

        this.objects.forEach(obj => {
            if (obj.distance < 0) {
                leftWeight += obj.weight;
            } else {
                rightWeight += obj.weight;
            }
        });

        this.leftWeightDisplay.textContent = `${leftWeight.toFixed(1)} kg`;
        this.rightWeightDisplay.textContent = `${rightWeight.toFixed(1)} kg`;
        this.nextWeightDisplay.textContent = `${this.nextWeight} kg`;
        this.tiltAngleDisplay.textContent = `${this.currentAngle.toFixed(1)}°`;
    }

    /**
     * Save current state to localStorage
     */
    saveState() {
        const state = {
            objects: this.objects,
            nextWeight: this.nextWeight,
            angle: this.currentAngle
        };

        try {
            localStorage.setItem(CONFIG.STORAGE_KEY, JSON.stringify(state));
        } catch (error) {
            console.warn('Failed to save state to localStorage:', error);
        }
    }

    /**
     * Load state from localStorage
     */
    loadState() {
        try {
            const savedState = localStorage.getItem(CONFIG.STORAGE_KEY);

            if (savedState) {
                const state = JSON.parse(savedState);
                this.objects = state.objects || [];
                this.nextWeight = state.nextWeight || this.generateRandomWeight();
                this.currentAngle = state.angle || 0;

                this.calculateTilt();
                this.renderObjects();
            }
        } catch (error) {
            console.warn('Failed to load state from localStorage:', error);
        }
    }

    /**
     * Reset the seesaw to initial state
     */
    resetSeesaw() {
        this.objects = [];
        this.currentAngle = 0;
        this.nextWeight = this.generateRandomWeight();

        this.plank.style.transform = 'translate(-50%, -50%) rotate(0deg)';
        this.objectsContainer.innerHTML = '';

        if (this.previewObject) {
            const newColor = this.getColorForWeight(this.nextWeight);
            this.previewObject.textContent = `${this.nextWeight}kg`;
            this.previewObject.style.background = `linear-gradient(135deg, ${newColor} 0%, ${this.darkenColor(newColor, 20)} 100%)`;
        }

        this.updateUI();
        this.saveState();
    }
}

// Initialize the application when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    const simulator = new SeesawSimulator();
    console.log('Seesaw Simulator initialized with color-coding and restricted area');
});
