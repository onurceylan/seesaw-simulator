/**
 * Seesaw Simulator - Physics-based playground with preview feature
 * 
 * This application simulates a seesaw with realistic physics.
 * Users can click anywhere above the seesaw to drop objects
 * and see a preview before clicking.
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
        this.canvasContainer = document.getElementById('canvasContainer');
        this.plank = document.getElementById('seesawPlank');
        this.objectsContainer = document.getElementById('objectsContainer');
        this.previewContainer = document.getElementById('previewContainer');
        this.previewWeight = document.getElementById('previewWeight');
        this.previewLine = document.getElementById('previewLine');
        this.leftWeightDisplay = document.getElementById('leftWeight');
        this.rightWeightDisplay = document.getElementById('rightWeight');
        this.nextWeightDisplay = document.getElementById('nextWeight');
        this.tiltAngleDisplay = document.getElementBy Id('tiltAngle');
        this.resetBtn = document.getElementById('resetBtn');

        // Load saved state or start fresh
        this.loadState();

        // Set up event listeners
        this.initEventListeners();

        // Update displays
        this.updateUI();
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
        // Handle clicks on the canvas (anywhere above or on the seesaw)
        this.canvasContainer.addEventListener('click', (e) => this.handleCanvasClick(e));

        // Handle mouse movement for preview
        this.canvasContainer.addEventListener('mousemove', (e) => this.handleMouseMove(e));

        // Hide preview when mouse leaves canvas
        this.canvasContainer.addEventListener('mouseleave', () => this.hidePreview());

        // Handle reset button
        this.resetBtn.addEventListener('click', () => this.resetSeesaw());
    }

    /**
     * Handle mouse movement to show preview of where weight will drop
     */
    handleMouseMove(event) {
        const dropPosition = this.calculateDropPosition(event);

        if (dropPosition) {
            this.showPreview(dropPosition);
        }
    }

    /**
     * Calculate where the weight will drop based on mouse position
     * Returns object with x, y, and distance from center
     */
    calculateDropPosition(event) {
        const canvasRect = this.canvasContainer.getBoundingClientRect();
        const plankRect = this.plank.getBoundingClientRect();

        // Mouse position relative to canvas
        const mouseX = event.clientX - canvasRect.left;
        const mouseY = event.clientY - canvasRect.top;

        // Calculate which point on the plank is directly below the mouse
        const plankCenterX = plankRect.left - canvasRect.left + plankRect.width / 2;
        const plankCenterY = plankRect.top - canvasRect.top + plankRect.height / 2;

        // The drop position X is where the mouse is horizontally
        const dropX = mouseX;

        // Calculate distance from plank center
        const distanceFromCenter = dropX - plankCenterX;

        // Check if within plank bounds (with some margin)
        const maxDistance = CONFIG.PLANK_WIDTH / 2;
        if (Math.abs(distanceFromCenter) > maxDistance + 50) {
            // Too far from plank, don't show preview
            return null;
        }

        // Clamp to plank bounds
        const clampedDistance = Math.max(-maxDistance, Math.min(maxDistance, distanceFromCenter));
        const clampedX = plankCenterX + clampedDistance;

        return {
            x: clampedX,
            y: mouseY,
            plankY: plankCenterY,
            distance: clampedDistance
        };
    }

    /**
     * Show the preview weight at the calculated position
     */
    showPreview(dropPosition) {
        // Show preview container
        this.previewContainer.classList.add('active');

        // Update preview weight text
        this.previewWeight.textContent = `${this.nextWeight}kg`;

        // Position the preview weight at mouse position
        this.previewWeight.style.left = `${dropPosition.x}px`;
        this.previewWeight.style.top = `${dropPosition.y}px`;

        // Position and size the drop indicator line
        const lineHeight = Math.abs(dropPosition.plankY - dropPosition.y);
        this.previewLine.style.left = `${dropPosition.x}px`;
        this.previewLine.style.top = `${dropPosition.y}px`;
        this.previewLine.style.height = `${lineHeight}px`;
    }

    /**
     * Hide the preview when mouse leaves canvas
     */
    hidePreview() {
        this.previewContainer.classList.remove('active');
    }

    /**
     * Handle click events on the canvas
     * Creates a new object at the clicked position
     */
    handleCanvasClick(event) {
        const dropPosition = this.calculateDropPosition(event);

        if (!dropPosition) {
            return; // Click was too far from plank
        }

        // Create new object
        const newObject = {
            weight: this.nextWeight,
            distance: dropPosition.distance,
            // Store visual position for rendering
            x: dropPosition.x,
            id: Date.now() // Unique ID for each object
        };

        this.objects.push(newObject);

        // Generate next weight
        this.nextWeight = this.generateRandomWeight();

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
    console.log('Seesaw Simulator initialized with preview feature');
});
