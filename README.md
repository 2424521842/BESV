# BESV RideVerse

<div align="center">

![BESV Logo](images/icon-192x192.png)

**BESV Electric Bicycle Riding Companion App**

[![Firebase Hosting](https://img.shields.io/badge/Firebase-Hosting-orange)](https://besv-rideverse.web.app/)
[![PWA](https://img.shields.io/badge/PWA-Ready-blue)](https://besv-rideverse.web.app/)
[![License](https://img.shields.io/badge/License-Proprietary-red)]()

[Live Demo](https://besv-rideverse.web.app/) | [Features](#features) | [Quick Start](#quick-start)

</div>

---

## 📱 Overview

BESV RideVerse is a **Progressive Web App (PWA)** designed specifically for BESV electric bicycle users. It provides real-time ride tracking, community interaction, device management, and more. Built with vanilla JavaScript, no complex build tools required, with offline support and mobile installation capabilities.

### Key Highlights

- 🚴 **Real-time GPS Tracking**: High-precision route recording with live speed, distance, and calorie calculations
- 🗺️ **AMap Integration**: Dark theme maps, dynamic route drawing, device orientation display
- 👥 **Community Features**: Post updates, share routes, form teams, connect with riders
- 🔋 **Device Management**: BESV bike model selection, battery monitoring, assist mode switching
- 🏆 **Achievement System**: Riding challenges, daily check-ins, coin shop
- 🌙 **Dark Mode**: Beautiful UI design with eye-friendly dark theme
- 📱 **PWA Support**: Installable on mobile home screen, offline access
- 🌐 **Multi-language**: Chinese/English bilingual support

---

## 🛠️ Tech Stack

### Frontend
- **Core**: Vanilla JavaScript (ES6+), HTML5, CSS3
- **Maps**: AMap (Gaode) API v2.0
- **Auth/Database**: Firebase Authentication, Firestore
- **GPS**: Browser Geolocation API + DeviceOrientation API
- **Deployment**: Firebase Hosting

### Backend Services
- **Authentication**: Firebase Authentication (Phone number → Email conversion)
- **Data Storage**: Cloud Firestore (user data, ride records, community content)
- **File Storage**: Firebase Storage (avatars, images)
- **Hosting**: Firebase Hosting with CDN

### Mobile
- **Android**: Capacitor (native wrapper)
- **iOS**: PWA (Safari support)

---

## 🚀 Quick Start

### Prerequisites

- **Node.js**: 16.x or higher
- **npm**: 8.x or higher
- **Firebase CLI**: Latest version
- **Browser**: Chrome 90+, Safari 14.5+, Edge 90+

### 1. Clone Repository

```bash
git clone https://github.com/YOUR_USERNAME/BESV.git
cd BESV
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Firebase Configuration

The project is already configured with Firebase. To modify:

1. Create a project in [Firebase Console](https://console.firebase.google.com/)
2. Enable Authentication (Email/Password) and Firestore
3. Update Firebase config in `index.html` (around lines 1312-1322)

```javascript
const firebaseConfig = {
    apiKey: "YOUR_API_KEY",
    authDomain: "YOUR_PROJECT.firebaseapp.com",
    projectId: "YOUR_PROJECT",
    // ...
};
```

### 4. Configure AMap API

1. Register at [AMap Open Platform](https://lbs.amap.com/) and create an app
2. Get Web API Key and Security Code
3. Update config in `index.html` (around lines 20-24)

```javascript
window._AMapSecurityConfig = {
    securityJsCode: 'YOUR_SECURITY_CODE'
};
```

```html
<script src="https://webapi.amap.com/maps?v=2.0&key=YOUR_API_KEY"></script>
```

### 5. Local Development

```bash
# Using http-server
npx http-server -p 8080

# Or using Python
python -m http.server 8080

# Or using Node.js
node -e "require('http').createServer((q,s)=>{require('fs').readFile('index.html',(e,d)=>{s.end(d)})}).listen(8080)"
```

Visit: `http://localhost:8080`

### 6. Firebase Deployment

```bash
# Login to Firebase
firebase login

# Deploy to production
firebase deploy --only hosting

# View deployment status
firebase hosting:channel:list
```

---

## 📖 User Guide

### First Time Setup

1. **Register/Login**
   - Open the app, enter phone number (example: 13800138000)
   - Enter any password (auto-registers on first login)
   - System automatically creates user profile

2. **Connect Device**
   - Go to "Device" tab
   - Select your BESV bike model (JF1, JG1, TRS, etc.)
   - Click "Connect Device" (simulated connection)

3. **Start Riding**
   - Return to "Ride" tab
   - Select assist mode (ECO/NORMAL/SPORT/TURBO)
   - Click "Start Riding"
   - Allow GPS location permission
   - Enter full-screen riding mode to view real-time route and data

4. **View History**
   - Check ride records in "History" tab
   - Click records to view detailed data and route replay

5. **Community Interaction**
   - Browse posts/routes/teams in "Community" tab
   - Click "+" button to publish content
   - Like, comment, share riding experiences

### Core Features

#### 🚴 Ride Tracking

**Real-time Data**:
- Current speed (km/h)
- Total distance (km)
- Ride duration (HH:MM:SS)
- Calories burned (kcal)
- Battery level (%)

**GPS Tracking**:
- Uses Browser Geolocation API for high-precision positioning
- Filters points with accuracy < 50m
- Haversine formula for distance calculation
- Device orientation sensor displays riding direction

**Simulation Mode**:
- Automatically enabled when GPS unavailable
- Speed simulated by assist mode:
  - ECO: 12-22 km/h
  - NORMAL: 15-28 km/h
  - SPORT: 20-35 km/h
  - TURBO: 25-42 km/h

#### 🗺️ Map Features

- **Real-time Route Drawing**: Dynamic path display during riding
- **Dark Theme**: Map style coordinated with app UI
- **Marker Rotation**: Rotates based on riding direction
- **Route Replay**: View complete routes in historical records

#### 👥 Community Features

**Post Updates**:
- Text, images, location tags
- Likes, comments, sharing
- Real-time updates (Firebase sync)

**Route Sharing**:
- Publish exciting riding routes
- Display distance, duration, difficulty
- Other users can download routes

**Team Recruitment**:
- Create/join teams
- Set departure time, meeting location
- Real-time participant count

#### 🏆 Achievement System

**Earning Coins**:
- Riding rewards: 10 coins/km
- Daily check-in: 10-50 coins
- Achievements: 50-200 coins

**Achievement Categories**:
- Distance achievements (10km, 50km, 100km, 500km, 1000km)
- Ride count (10 rides, 50 rides)
- Special achievements (Eco Warrior, Speed King, Morning Rider)

**Coin Shop**:
- Avatar frames
- Theme skins
- Virtual badges
- Physical merchandise redemption

---

## 📱 Mobile Installation

### PWA Installation (iOS/Android)

1. Open app with Safari (iOS) or Chrome (Android)
2. Tap browser menu
3. Select "Add to Home Screen"/"Install App"
4. Tap app icon for offline use

### Android APK Build

```bash
# Install Capacitor
npm install @capacitor/core @capacitor/cli
npm install @capacitor/android

# Initialize Android project (already done)
npx cap add android

# Sync web resources to Android
npx cap sync android

# Open Android Studio
npx cap open android

# Or build APK directly
cd android
./gradlew assembleDebug

# Windows users
gradlew.bat assembleDebug
```

Generated APK path: `android/app/build/outputs/apk/debug/app-debug.apk`

See detailed guide: [ANDROID_BUILD_GUIDE.md](ANDROID_BUILD_GUIDE.md)

---

## 🧪 Testing Guide

### Functional Testing

#### 1. Authentication Flow Test

```bash
# Test account
Phone: 13800138000
Password: test123456
```

**Test Steps**:
1. Open app
2. Enter phone number and password
3. Click login
4. Verify auto-registration/login success
5. Check user information display

#### 2. GPS Tracking Test

**Outdoor Test** (Recommended):
1. Open app in mobile browser
2. Allow GPS location permission
3. Start riding
4. Actually ride for a distance
5. Stop and check data accuracy

**Indoor Test** (Simulation Mode):
1. Deny GPS permission or stay indoors
2. App automatically switches to simulation mode
3. Verify speed, distance, battery drain

#### 3. Map Functionality Test

1. Enter full-screen mode after starting ride
2. Check if map loads correctly
3. Verify marker position follows movement
4. Confirm route is drawn correctly
5. Test dark theme display

#### 4. Community Features Test

**Publish Post**:
1. Go to Community tab
2. Click "+" button
3. Enter text, upload image
4. Publish and verify display

**Interaction Test**:
1. Like posts
2. Add comments
3. View likes and comment list
4. Verify Firebase sync

#### 5. Offline Functionality Test

1. Open app normally
2. Disconnect network
3. Refresh page, verify cache loading
4. Test riding features (using local storage)
5. Restore network, verify data sync

### Performance Testing

**Lighthouse Audit**:
```bash
# Install Lighthouse
npm install -g lighthouse

# Run audit
lighthouse https://besv-rideverse.web.app --view

# Check metrics
# - Performance: > 90
# - Accessibility: > 90
# - Best Practices: > 90
# - SEO: > 90
# - PWA: 100
```

### Browser Compatibility

| Browser | Version | Status | Notes |
|---------|---------|--------|-------|
| Chrome | 90+ | ✅ Full Support | Recommended |
| Edge | 90+ | ✅ Full Support | Chromium-based |
| Safari | 14.5+ | ⚠️ Partial Support | DeviceOrientation requires permission |
| Firefox | 88+ | ✅ Full Support | Good GPS performance |
| Mobile Chrome | Latest | ✅ Full Support | PWA installation |
| Mobile Safari | iOS 14+ | ⚠️ Partial Support | Limited PWA installation |

---

## 📁 Project Structure

```
BESV/
├── index.html              # Main app page
├── landing.html            # Landing page
├── manifest.json           # PWA configuration
├── service-worker.js       # Service Worker (offline support)
├── firebase.json           # Firebase configuration
├── firestore.rules         # Firestore security rules
├── firestore.indexes.json  # Firestore indexes
├── capacitor.config.json   # Capacitor configuration
├── package.json            # NPM dependencies
│
├── css/
│   ├── style.css           # Main app styles
│   └── landing.css         # Landing page styles
│
├── js/
│   ├── app.js              # Main app logic (5700+ lines)
│   ├── firebase-auth.js    # Firebase auth manager
│   ├── gps-tracker.js      # GPS tracking implementation
│   ├── map-manager.js      # AMap wrapper
│   └── landing.js          # Landing page scripts
│
├── images/
│   ├── icon-*.png          # PWA icons (multiple sizes)
│   ├── logo.svg            # BESV Logo
│   └── bike/               # Bike model images
│
├── android/                # Android native project
│   ├── app/
│   │   ├── src/main/
│   │   │   ├── AndroidManifest.xml
│   │   │   ├── res/        # Android resources
│   │   │   └── java/       # Java code
│   │   └── build.gradle
│   └── build.gradle
│
└── www/                    # Firebase build output
    └── (auto-generated)
```

---

## 🔧 Development Guide

### Adding a New Page

1. Add HTML structure in `index.html` inside `<main class="main-content">`
2. Add styles in `css/style.css`
3. Add navigation logic in `handleNavigation()` function in `js/app.js`
4. Update bottom tab bar (if needed)

### Adding Ride Tracking Features

1. Extend `AppState` object with required properties
2. Modify `updateRidingData()` for calculation logic
3. Modify `updateRidingScreenData()` for UI updates
4. Add to `saveGameData()` for local storage persistence
5. Add to `FirebaseAuthManager.saveRideRecord()` for cloud sync

### Adding Community Features

1. Define data structure (reference `MOCK_*` constants)
2. Add Firebase methods in `CommunityManager` object
3. Create render function (e.g., `renderPosts()`)
4. Add event listeners for user interactions
5. Update corresponding modals (if needed)

### AMap API Usage

```javascript
// Initialize map
const map = window.mapManager.initMap('container-id', {
    zoom: 16,
    center: [lng, lat]
});

// Update marker position
window.mapManager.updateMarker(lng, lat);

// Add route point
window.mapManager.addRoutePoint(lng, lat);

// Clear route
window.mapManager.clearRoute();
```

### Firebase Query Examples

```javascript
// Wait for initialization
await firebaseAuthManager.initPromise;

// Get user data
const userRef = doc(db, 'users', uid);
const docSnap = await getDoc(userRef);

// Query ride records
const ridesRef = collection(db, 'users', uid, 'rides');
const q = query(
    ridesRef,
    orderBy('createdAt', 'desc'),
    limit(20)
);
const snapshot = await getDocs(q);
```

### Code Style

- Use ES6+ syntax, async/await for asynchronous operations
- No build tools needed, pure vanilla JavaScript
- Global instances: `window.mapManager`, `window.firebaseAuthManager`, `window.AppState`
- Technical comments in English, business logic comments in Chinese
- Logs use emoji prefixes: ✅ Success, ❌ Error, ⚠️ Warning

---

## 🔐 Security

### Current Configuration

- ⚠️ Firebase API keys exposed (client-side app characteristic)
- ⚠️ Firestore rules relatively permissive (development phase)
- ⚠️ No server-side validation

### Production Recommendations

1. **Firebase Security Rules**:
   ```javascript
   // firestore.rules example
   rules_version = '2';
   service cloud.firestore {
     match /databases/{database}/documents {
       match /users/{userId} {
         allow read, write: if request.auth != null && request.auth.uid == userId;
       }
       match /community_posts/{postId} {
         allow read: if request.auth != null;
         allow create: if request.auth != null;
         allow update, delete: if request.auth.uid == resource.data.userId;
       }
     }
   }
   ```

2. **Cloud Functions**: Implement server-side data validation
3. **API Key Restrictions**: Restrict API key usage to specific domains in Firebase Console
4. **HTTPS Enforcement**: Enabled by default in Firebase Hosting

---

## 🐛 Known Issues

1. **GPS Accuracy**: Indoor positioning inaccurate, outdoor use recommended
2. **Safari Compatibility**: iOS 14.5+ requires DeviceOrientation permission request
3. **Map Loading**: First load may be slow (AMap SDK ~800KB)
4. **Offline Limitations**: Map tiles require network, ride data can be recorded offline

---

## 📝 Changelog

### v1.0.0 (2025-11-21)

**New Features**:
- ✨ Real-time GPS ride tracking
- ✨ AMap dark theme integration
- ✨ Firebase authentication and data storage
- ✨ Community posts, routes, and team features
- ✨ Achievement system and coin shop
- ✨ PWA support and offline functionality
- ✨ Android Capacitor wrapper
- ✨ Chinese/English bilingual support

**Improvements**:
- 🎨 Beautiful dark theme UI
- ⚡ Optimized map loading performance
- 📱 Responsive layout adaptation
- 🔒 Basic security rules

---

## 🤝 Contributing

Contributions, issues, and feature requests are welcome!

### Reporting Issues

Submit issues on [GitHub Issues](https://github.com/YOUR_USERNAME/BESV/issues), please include:
- Detailed problem description
- Steps to reproduce
- Browser and device information
- Screenshots or error logs

### Submitting Code

1. Fork this repository
2. Create feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Open Pull Request

---

## 📄 License

This project is proprietary software, copyright by BESV. Unauthorized copying, distribution, or modification is prohibited.

---

## 👥 Team

- **Development**: BESV Technology Team
- **Design**: BESV Design Studio
- **Product**: BESV Product Management

---

## 📞 Contact

- **Website**: [https://besv.com](https://besv.com)
- **App**: [https://besv-rideverse.web.app](https://besv-rideverse.web.app)
- **Email**: support@besv.com

---

## 🙏 Acknowledgments

- [AMap Open Platform](https://lbs.amap.com/) - Map services
- [Firebase](https://firebase.google.com/) - Backend services
- [Capacitor](https://capacitorjs.com/) - Native wrapper
- BESV electric bicycle user community - Valuable feedback

---

<div align="center">

**Make Every Ride Enjoyable**

Made with ❤️ by BESV Team

</div>
