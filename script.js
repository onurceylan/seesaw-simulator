/**
 * Seesaw Simulator - Physics-based playground
 * 
 * This application simulates a seesaw with realistic physics.
 * Users can click on the plank to drop objects and watch the seesaw
 * tilt based on torque calculations.
 */

// Configuration constants
const CONFIG = {
    PLANK_WIDTH: 450,        // Width of the seesaw plank in pixels
    MAX_TILT: 30,            // Maximum tilt angle in degrees
    MIN_WEIGHT: 1,           // Minimum object weight in kg
    MAX_WEIGHT: 10,          // Maximum object weight in kg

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
    console.log('Seesaw Simulator initialized');
});
