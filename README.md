# Seesaw Simulator

A physics-based interactive seesaw simulation built with vanilla JavaScript, HTML, and CSS. Drop objects on the seesaw and watch it tilt and balance based on realistic torque calculations.

![Seesaw Simulator](https://img.shields.io/badge/version-1.0.0-blue.svg)
![No Frameworks](https://img.shields.io/badge/frameworks-none-green.svg)
![Pure Vanilla](https://img.shields.io/badge/vanilla-JS%2FHTML%2FCSS-yellow.svg)

## 🎯 Features

- **Realistic Physics**: Accurate torque calculations based on weight and distance from pivot
- **Interactive Gameplay**: Click anywhere on the seesaw plank to drop objects
- **Random Weights**: Each object has a random weight between 1-10 kg
- **Smooth Animations**: CSS-based smooth tilting animations
- **State Persistence**: Your seesaw state is saved to localStorage and restored on page refresh
- **Live Statistics**: Real-time display of left/right weights, next object weight, and current tilt angle
- **Reset Functionality**: Clear the seesaw and start fresh with one click
- **Responsive Design**: Works on different screen sizes
- **Clean UI**: Modern, minimalist design with intuitive controls

## 🚀 Quick Start

### Running Locally

1. **Clone or download this repository**
   ```bash
   git clone <repository-url>
   cd case-2
   ```

2. **Open in browser**
   - Simply open `index.html` in your web browser
   - No build process or server required!
   - Works with any modern browser (Chrome, Firefox, Safari, Edge)

### Usage

1. **Drop Objects**: Click anywhere on the brown seesaw plank to drop an object
2. **Watch it Tilt**: The seesaw will smoothly tilt based on the torque from all objects
3. **Monitor Stats**: Check the stats at the top to see weights and tilt angle
4. **Reset**: Click the "Reset Seesaw" button to clear everything and start over

## 🔧 Technical Details

### Physics Implementation

The simulation uses real physics principles:

**Torque Calculation:**
```
torque = weight × distance_from_center
```

**Tilt Angle:**
```
angle = clamp((rightTorque - leftTorque) / 10, -30°, +30°)
```

The angle is capped at ±30 degrees to prevent extreme tilting.

### Project Structure

```
case-2/
├── index.html       # Main HTML structure
├── style.css        # All styling and animations
├── script.js        # Physics engine and game logic
└── README.md        # This file
```

### Key Technologies

- **HTML5**: Semantic structure with proper accessibility
- **CSS3**: Modern layouts using Grid and Flexbox
- **Vanilla JavaScript**: No frameworks or libraries
- **localStorage API**: State persistence across sessions
- **CSS Transforms**: Smooth rotation animations

### Code Highlights

**Class-based Architecture:**
The app uses a `SeesawSimulator` class to manage state and logic cleanly.

**Event Handling:**
Only the seesaw plank is clickable - background clicks are ignored.

**Responsive Objects:**
Objects are positioned using absolute positioning and rotate with the seesaw plank.

**Storage:**
All state is automatically saved to localStorage on every change.

## 🎨 Design

The UI features:
- Clean, minimalist aesthetic
- Four stat cards showing real-time data
- Large interactive canvas area
- Smooth animations and transitions
- Modern color palette with good contrast
- Hover effects for better UX

## 🧪 Testing

The simulator has been tested for:
- ✅ Accurate torque calculations
- ✅ Proper object placement
- ✅ Smooth tilt animations
- ✅ localStorage persistence
- ✅ Reset functionality
- ✅ Edge cases (maximum tilt, many objects)
- ✅ Responsive behavior

## 📝 Development

### Making Changes

1. Edit the relevant files (HTML, CSS, or JS)
2. Refresh your browser to see changes
3. No build process needed!

### Git Workflow

The project uses detailed git commits. View history:
```bash
git log --oneline
```

## 🎯 Future Enhancements

Potential additions:
- Sound effects when objects drop
- Visual grid showing distance markers
- Ability to remove individual objects
- Different object shapes
- Configurable weight ranges
- Multiple seesaw physics modes

## 📄 License

This project is open source and available for educational purposes.

## 👨‍💻 Author

Created as a physics simulation playground project.

---

**Enjoy playing with physics!** 🎪
