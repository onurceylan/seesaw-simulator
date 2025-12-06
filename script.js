/**
 * Seesaw Simulator - Physics-based playground
 * 
 * This application simulates a seesaw with realistic physics.
 * Users can click anywhere in the canvas to drop objects and watch the seesaw
 * tilt based on torque calculations.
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
        this.seesawWrapper.appendChild(this.previewObject);

        // Landing indicator on the plank
        this.previewIndicator = document.createElement('div');
        this.previewIndicator.className = 'landing-indicator';
        this.previewIndicator.style.display = 'none';
        this.seesawWrapper.appendChild(this.previewIndicator);
    }

        this.canvasContainer.addEventListener('click', (e) => this.handleCanvasClick(e));

}

/**
 * Calculate the tilt angle based on torque
 * Torque = weight × distance from center
 */
calculateTilt() {
    let leftTorque = 0;
    let rightTorque = 0;

    // Sum up torques on each side
    this.objects.forEach(obj => {
        const torque = Math.abs(obj.weight * obj.distance);

        if (obj.distance < 0) {
            // Left side (negative distance)
            leftTorque += torque;
        } else {
            // Right side (positive distance)
            rightTorque += torque;
        }
    });

    // Calculate angle: difference in torques divided by constant
    // Positive angle = tilting right, negative = tilting left
    const rawAngle = (rightTorque - leftTorque) / CONFIG.TORQUE_DIVISOR;

    // Clamp angle to maximum tilt
 * Update all UI displays
        */
    updateUI() {
        // Calculate total weights on each side
        let leftWeight = 0;
        let rightWeight = 0;

        this.objects.forEach(obj => {
            if (obj.distance < 0) {
                leftWeight += obj.weight;
            } else {
                rightWeight += obj.weight;
            }
        });

        // Update displays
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

                // Re-render everything
                this.calculateTilt();
                this.renderObjects();
            }
        } catch (error) {
            console.warn('Failed to load state from localStorage:', error);
            // Continue with default state
        }
    }

    /**
     * Reset the seesaw to initial state
     */
    resetSeesaw() {
        // Clear all objects
        this.objects = [];
        this.currentAngle = 0;
        this.nextWeight = this.generateRandomWeight();

        // Reset visual state
        this.plank.style.transform = 'translate(-50%, -50%) rotate(0deg)';
        this.objectsContainer.innerHTML = '';

        // Update preview with new weight
        if (this.previewObject) {
            this.previewObject.textContent = `${this.nextWeight}kg`;
        }

        // Update UI and save
        this.updateUI();
        this.saveState();
    }
}

// Initialize the application when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    // Create new simulator instance
    const simulator = new SeesawSimulator();

    // Log to console for debugging
    console.log('Seesaw Simulator initialized with mouse preview');
});
