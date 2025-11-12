# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a **BESV electric bicycle riding companion web application** (BESV‘L©K) - a Progressive Web App (PWA) built with vanilla JavaScript, HTML5, and CSS. It's designed for Chinese e-bike users to track rides, connect with community, and monitor their BESV electric bikes.

**Tech Stack:**
- **Frontend**: Vanilla JavaScript (ES6+), HTML5, CSS3
- **Maps**: AMap (Ø·0þ) API v2.0 with dark theme
- **Backend/Auth**: Firebase (Authentication, Firestore)
- **Hosting**: Firebase Hosting
- **GPS**: Browser Geolocation API with device orientation tracking

## Key Architecture

### 1. Core Application State (`AppState` in app.js)
Central state management object that holds:
- Ride data (distance, speed, duration, calories)
- User profile (phone, name, avatar, coins)
- GPS tracking (route points, real-time position)
- Device connection (BESV bike models)
- Community data (posts, routes, teams)
- Settings (theme, language, notifications, privacy)

### 2. Module Organization

**Main Application** (`js/app.js` - ~5700 lines):
- Application initialization and page navigation
- Ride tracking (start/pause/stop with simulation fallback)
- User authentication integration
- Community features (posts, comments, routes, teams)
- Profile management and gamification (coins, achievements, shop)
- Settings and internationalization (Chinese/English)

**Firebase Authentication** (`js/firebase-auth.js`):
- Phone-to-email conversion (e.g., `13800138000@besv.app`)
- Auto-registration on first login
- User profile management in Firestore
- Ride history cloud sync
- Error handling with Chinese messages

**GPS Tracking** (`js/gps-tracker.js`):
- `RealGPSTracker` class using Geolocation API
- High-accuracy mode with error handling
- Haversine distance calculation
- Route point collection with accuracy filtering (>50m rejected)
- Speed calculation from GPS or position delta

**Map Management** (`js/map-manager.js`):
- `MapManager` class wrapping AMap API
- Marker and polyline rendering
- Dark theme styling
- Route visualization
- Map style switching

### 3. Page Structure

The app uses a single-page architecture with these main sections:
1. **Splash Screen** ’ Auto-dismisses after 2s, checks login state
2. **Login Screen** ’ Firebase auth via phone number
3. **Main Content** (5 tabs):
   - **Ride** (`#ridePage`): Battery status, assist modes (ECO/NORMAL/SPORT/TURBO), ride controls
   - **History** (`#historyPage`): Stats, challenges, achievements, ride records from Firestore
   - **Community** (`#communityPage`): Posts, routes, teams with Firebase sync
   - **Device** (`#devicePage`): BESV bike model selection and pairing simulation
   - **Profile** (`#profilePage`): User stats, coins, shop, leaderboard, sign-in

4. **Full-Screen Riding Mode** (`#ridingScreen`):
   - Real-time map with GPS tracking
   - Device orientation-based marker rotation
   - Live ride metrics (speed, distance, duration)
   - Long-press stop button with progress indicator

### 4. Firebase Integration

**Collections:**
- `users/{uid}` - User profiles and stats
- `users/{uid}/rides/{rideId}` - Individual ride records
- `community_posts/{postId}` - User posts with likes/comments
- `community_comments/{commentId}` - Post comments
- `community_routes/{routeId}` - Shared cycling routes
- `community_teams/{teamId}` - Team recruitment posts

**Authentication Flow:**
1. Phone number converted to email format
2. Firebase Auth with email/password
3. Auto-create user profile on first login
4. Persistent session with localStorage fallback

### 5. GPS and Orientation Tracking

**Real GPS Mode:**
- Uses `navigator.geolocation.watchPosition` with high accuracy
- Filters points with accuracy < 50m
- Calculates distance using Haversine formula
- Tracks route as array of `{lat, lng, timestamp, accuracy}` points

**Device Orientation:**
- Uses `DeviceOrientationEvent` (requests permission on iOS 13+)
- Falls back to GPS heading calculation if unavailable
- Updates marker rotation for visual feedback

**Simulation Mode:**
- Activated if GPS unavailable or fails
- Speed varies by assist mode (ECO: 12-22 km/h, TURBO: 25-42 km/h)
- Realistic battery drain and calorie calculation

### 6. Internationalization (i18n)

Dual-language support (Chinese/English) via `i18n` object in app.js:
- All UI text has keys (e.g., `ride_start`, `alert_loginSuccess`)
- `switchLanguage(lang)` function updates DOM
- Language preference saved in `AppState.settings.preferences.language`

### 7. Gamification System

**Coins (‘L):**
- Earn: 10 coins/km riding, daily sign-in (10-50), achievements (50-200)
- Spend: Shop items (avatars, themes, merchandise)

**Achievements:**
- Distance-based (10km, 50km, 100km, 500km, 1000km)
- Ride count (10, 50 rides)
- Special (ECO mode, speed records, morning rides)

**Daily Sign-in:**
- 7-day cycle with increasing rewards
- Day 7 bonus: 50 coins
- Consecutive tracking with localStorage

## Common Development Commands

### Local Development
```bash
# Serve locally (uses http-server or similar)
http-server -p 8080

# Open in browser
start http://localhost:8080
```

### Firebase Deployment
```bash
# Login to Firebase
firebase login

# Deploy to hosting
firebase deploy --only hosting

# View deployment
firebase hosting:channel:deploy preview
```

### Testing
- **Map Testing**: Open `test-map.html` for isolated AMap integration tests
- **Mobile Debug**: Use `mobile-debug.html` for on-device debugging
- **GPS Testing**: Requires HTTPS or localhost; test outdoors for best accuracy

## Important Code Patterns

### Adding a New Page
1. Add HTML structure in `index.html` inside `<main class="main-content">`
2. Create corresponding CSS in `css/style.css`
3. Add navigation handler in `handleNavigation()` function
4. Update `navigateToPage()` if needed

### Adding a New Feature to Ride Tracking
1. Extend `AppState` with required properties
2. Update `updateRidingData()` for calculations
3. Modify `updateRidingScreenData()` for UI updates
4. Save to `saveGameData()` for localStorage persistence
5. Add Firebase sync in `FirebaseAuthManager.saveRideRecord()`

### Adding a New Community Feature
1. Define data structure in `MOCK_*` constants (for fallback)
2. Add Firebase methods in `CommunityManager` object
3. Create render function (e.g., `renderPosts()`)
4. Handle user interactions with event listeners
5. Update modal if needed (e.g., `postModal`, `postDetailModal`)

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

### Firebase Queries
```javascript
// Always await initPromise first
await this.initPromise;

// Get user data
const userRef = this.modules.doc(this.db, 'users', uid);
const docSnap = await this.modules.getDoc(userRef);

// Query rides
const ridesRef = this.modules.collection(this.db, 'users', uid, 'rides');
const q = this.modules.query(
    ridesRef,
    this.modules.orderBy('createdAt', 'desc'),
    this.modules.limit(20)
);
const snapshot = await this.modules.getDocs(q);
```

## Critical Configuration

**AMap API Key**: `fbf4ed385562685efe71de04e4357c1d`
- Set in `index.html` line 20-24
- Security key: Must match for API access

**Firebase Config**: `index.html` lines 1312-1322
- Project: `besv-rideverse`
- Hosting site: `besv-rideverse.web.app`
- Do not commit changes to API keys

**PWA Manifest**: `manifest.json`
- App name: "BESV‘L©K"
- Theme color: `#FF4D00` (BESV orange)
- Icons: Generated via `generate-icons.html`

## Known Limitations

1. **GPS Accuracy**: Requires outdoor use; indoor tracking uses simulation
2. **Browser Compatibility**: Best on Chrome/Edge; Safari requires iOS 14.5+ for DeviceOrientation
3. **Map SDK**: AMap API v2.0 - some plugins require async loading
4. **Firebase Rules**: Currently permissive; add security rules before production
5. **Language**: Chinese is primary; English translation is partial

## Code Style Notes

- No build tools or bundlers - vanilla JS only
- ES6+ syntax with async/await
- Event delegation for dynamic content
- Global instances: `window.mapManager`, `window.firebaseAuthManager`, `window.AppState`
- Comments in Chinese for domain logic, English for technical notes
- Emojis used extensively in logs and UI (Chinese preference)

## File Structure Reference

```
D:\BESV\
   index.html              # Main HTML (includes all modals and screens)
   css/
      style.css          # All app styling (dark theme primary)
   js/
      app.js             # Main application logic (5700+ lines)
      firebase-auth.js   # Authentication and user management
      gps-tracker.js     # Real GPS tracking with Geolocation API
      map-manager.js     # AMap wrapper and route visualization
   images/                # App icons and assets
   manifest.json          # PWA configuration
   service-worker.js      # Service worker for offline support
   firebase.json          # Firebase hosting config
   *.md                   # Documentation files
```

## Debugging Tips

**Check Firebase Connection:**
```javascript
console.log('Auth:', window.firebaseAuth);
console.log('DB:', window.firebaseDB);
console.log('User:', window.firebaseAuthManager.getCurrentUser());
```

**Check GPS Status:**
```javascript
console.log('GPS Status:', gpsTracker?.getStatus());
console.log('Route Points:', AppState.gpsRoute.length);
```

**Check Map:**
```javascript
console.log('Map Ready:', window.mapManager.isReady());
console.log('Map Center:', window.mapManager.getCenter());
```

**Enable Verbose Logging:**
All modules use console with emoji prefixes:
-  Success operations
- L Errors
-   Warnings
- = Auth events
- =ú Map events
- =Í GPS updates
- =Ž Coin transactions

## Security Considerations

- Phone numbers stored as hashed emails in Firebase Auth
- User data scoped by UID in Firestore
- API keys exposed (client-side app) - add Firebase Security Rules
- No server-side validation - implement Cloud Functions for production
- CORS configured via Firebase Hosting headers
