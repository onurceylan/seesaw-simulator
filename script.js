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
    STORAGE_KEY: 'seesawState',  // LocalStorage key

    // Color mapping for each weight (1-10 kg) - vibrant, distinct colors
    WEIGHT_COLORS: [
        '#FF6B6B',  // 1 kg - Coral Red
        '#4ECDC4',  // 2 kg - Turquoise
        '#FFE66D',  // 3 kg - Yellow
        '#A8E6CF',  // 4 kg - Mint Green
        '#FF8B94',  // 5 kg - Pink
        '#C7CEEA',  // 6 kg - Lavender
        '#FFDAC1',  // 7 kg - Peach
        '#B4F8C8',  // 8 kg - Light Green
        '#FBE7C6',  // 9 kg - Cream
        '#A0C4FF'   // 10 kg - Sky Blue
    ]
};

/**
 * Get color for a specific weight value
 */
function getColorForWeight(weight) {
    // Weight is 1-10, array is 0-indexed
    return CONFIG.WEIGHT_COLORS[weight - 1] || '#5fa3d0';
}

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
    // Initialize the application when DOM is ready
    document.addEventListener('DOMContentLoaded', () => {
        // Create new simulator instance
        const simulator = new SeesawSimulator();

        // Log to console for debugging
        console.log('Seesaw Simulator initialized with mouse preview');
    });
