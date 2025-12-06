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

    /**
     * Generate a random weight between MIN_WEIGHT and MAX_WEIGHT
     */
    generateRandomWeight() {
        return Math.floor(Math.random() * (CONFIG.MAX_WEIGHT - CONFIG.MIN_WEIGHT + 1)) + CONFIG.MIN_WEIGHT;
    }

    /**
     * Initialize all event listeners
     */
    initEventListeners() {
        // Handle clicks on the canvas area (expanded from just plank)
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

        // Calculate where on the plank this corresponds to
        const plankCenterX = 300; // Center of wrapper
        const plankCenterY = 175;

        // Get current angle in radians
        const angleRad = this.currentAngle * Math.PI / 180;

        // Calculate the projection point on the plank
        // We want to find the closest point on the rotated plank line
        const relativeX = mouseX - plankCenterX;
        const relativeY = mouseY - plankCenterY;

        // Project onto the plank (rotated line through center)
        const cos = Math.cos(angleRad);
        const sin = Math.sin(angleRad);
        const projectedDistance = relativeX * cos + relativeY * sin;

        // Clamp to plank width
        const maxDist = CONFIG.PLANK_WIDTH / 2;
        const clampedDistance = Math.max(-maxDist, Math.min(maxDist, projectedDistance));

        // Calculate actual position on plank
        const plankX = plankCenterX + clampedDistance * cos;
        const plankY = plankCenterY + clampedDistance * sin;

        // Show preview object at mouse position (slightly above)
        this.previewObject.style.left = `${mouseX}px`;
        this.previewObject.style.top = `${mouseY - 60}px`;
        this.previewObject.style.display = 'block';
        this.previewObject.textContent = `${this.nextWeight}kg`;

        // Show landing indicator on plank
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
     * Creates a new object projected onto the seesaw plank
     */
    handleCanvasClick(event) {
        // Ignore clicks on the reset button
        if (event.target.closest('#resetBtn')) return;

        // Get click position relative to wrapper
        const wrapperRect = this.seesawWrapper.getBoundingClientRect();
        const clickX = event.clientX - wrapperRect.left;
        const clickY = event.clientY - wrapperRect.top;

        // Calculate projection onto plank (same logic as preview)
        const plankCenterX = 300;
        const plankCenterY = 175;

        const angleRad = this.currentAngle * Math.PI / 180;
        const relativeX = clickX - plankCenterX;
        const relativeY = clickY - plankCenterY;

        // Project onto the plank line
        const cos = Math.cos(angleRad);
        const sin = Math.sin(angleRad);
        const projectedDistance = relativeX * cos + relativeY * sin;

        // Clamp to plank width
        const maxDist = CONFIG.PLANK_WIDTH / 2;
        const distanceFromCenter = Math.max(-maxDist, Math.min(maxDist, projectedDistance));

        // Create new object
        const newObject = {
            weight: this.nextWeight,
            distance: distanceFromCenter,
            x: plankCenterX + distanceFromCenter, // For rendering
            id: Date.now()
        };

        this.objects.push(newObject);

        // Generate next weight and update preview
        this.nextWeight = this.generateRandomWeight();
        if (this.previewObject.style.display !== 'none') {
            this.previewObject.textContent = `${this.nextWeight}kg`;
        }

        // Recalculate and update
        this.calculateTilt();
        this.renderObjects();
        this.updateUI();
        this.saveState();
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
        this.currentAngle = Math.max(-CONFIG.MAX_TILT, Math.min(CONFIG.MAX_TILT, rawAngle));

        // Apply rotation to plank
        this.plank.style.transform = `translate(-50%, -50%) rotate(${this.currentAngle}deg)`;
    }

    /**
     * Render all objects on the seesaw
     */
    renderObjects() {
        // Clear existing objects
        this.objectsContainer.innerHTML = '';

        // Get plank position for proper object placement
        const plankRect = this.plank.getBoundingClientRect();
        const containerRect = this.objectsContainer.getBoundingClientRect();

        this.objects.forEach(obj => {
            const objectDiv = document.createElement('div');
            objectDiv.className = 'weight-object';
            objectDiv.textContent = `${obj.weight}kg`;

            // Position relative to container
            // We need to account for the plank's position within the wrapper
            const plankCenterX = 300; // Half of wrapper width (600px)
            const plankCenterY = 175; // Half of wrapper height (350px)

            // Calculate position accounting for rotation
            const angleRad = this.currentAngle * Math.PI / 180;
            const rotatedX = obj.distance * Math.cos(angleRad);
            const rotatedY = obj.distance * Math.sin(angleRad);

            objectDiv.style.left = `${plankCenterX + rotatedX}px`;
            objectDiv.style.top = `${plankCenterY + rotatedY - 40}px`; // -40 to place above plank

            this.objectsContainer.appendChild(objectDiv);
        });
    }

    /**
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
