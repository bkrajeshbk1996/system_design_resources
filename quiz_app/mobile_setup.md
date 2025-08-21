# Mobile App Setup & Testing Guide

## Prerequisites

### For React Native Development
1. **Node.js** (v16 or higher)
2. **Expo CLI**: `npm install -g @expo/cli`
3. **Expo Go app** on your mobile device (iOS/Android)

### For Backend
1. **Python 3.8+**
2. **Required packages** (see requirements.txt)

## Setup Instructions

### Step 1: Backend Setup

1. **Navigate to the project directory**:
   ```bash
   cd quiz_app
   ```

2. **Install Python dependencies**:
   ```bash
   pip install -r requirements.txt
   ```

3. **Initialize the database**:
   ```bash
   cd backend
   python seed_questions.py
   ```

4. **Start the backend server**:
   ```bash
   python app.py
   ```
   
   The API will be available at `http://localhost:8000`

### Step 2: Mobile App Setup

1. **Navigate to mobile directory**:
   ```bash
   cd mobile
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Update API configuration**:
   - Edit `src/services/apiService.js`
   - Update `BASE_URL` to your backend server URL
   - For local development, use your computer's IP address (not localhost)
   - Example: `http://192.168.1.100:8000`

4. **Start the development server**:
   ```bash
   npx expo start
   ```

### Step 3: Run on Mobile Device

1. **Install Expo Go** from App Store (iOS) or Google Play (Android)

2. **Scan QR code** shown in terminal/browser with:
   - **iOS**: Camera app or Expo Go app
   - **Android**: Expo Go app

3. **Alternative: Use simulator**:
   - **iOS**: `npx expo run:ios` (requires Xcode)
   - **Android**: `npx expo run:android` (requires Android Studio)

## Testing the Complete System

### Automated Backend Testing

Run the comprehensive test suite:

```bash
cd quiz_app
python test_system.py
```

This will test:
- ✅ Server connectivity
- ✅ User registration/login
- ✅ Question loading for all categories
- ✅ Quiz submission and scoring
- ✅ Progress tracking
- ✅ Leaderboard functionality
- ✅ Data integrity

### Manual Mobile App Testing

#### 1. Authentication Flow
- [ ] Register a new account
- [ ] Login with existing credentials
- [ ] Logout functionality

#### 2. Quiz Functionality
- [ ] Browse categories and difficulties
- [ ] Start a quiz in each category
- [ ] Answer questions and navigate
- [ ] Submit quiz and view results
- [ ] Check detailed explanations

#### 3. Progress Tracking
- [ ] View overall progress stats
- [ ] Check category-wise progress
- [ ] Verify score calculations
- [ ] Test progress levels (Novice to Expert)

#### 4. Leaderboard
- [ ] View top users
- [ ] Check ranking updates after quiz completion
- [ ] Verify score calculations

#### 5. Offline Functionality
- [ ] Turn off internet connection
- [ ] Download questions for offline use (Settings)
- [ ] Take quizzes offline
- [ ] Check offline indicator in quiz
- [ ] Verify automatic sync when back online

#### 6. Notifications
- [ ] Enable push notifications in Settings
- [ ] Set daily reminder time
- [ ] Complete quizzes to trigger achievement notifications
- [ ] Test motivational notifications

#### 7. Settings & Preferences
- [ ] Toggle notification settings
- [ ] Download offline content
- [ ] Clear offline data
- [ ] Check sync status
- [ ] Logout from settings

## Troubleshooting

### Common Backend Issues

**Server won't start:**
- Check if Python dependencies are installed
- Verify Python version (3.8+)
- Check if port 8000 is available

**Database errors:**
- Run `python seed_questions.py` to initialize
- Check file permissions in project directory

**CORS errors:**
- Backend includes CORS middleware
- Verify mobile app API URL configuration

### Common Mobile Issues

**Cannot connect to backend:**
- Use computer's IP address, not `localhost`
- Check if backend server is running
- Verify firewall settings

**Expo app crashes:**
- Clear Expo cache: `npx expo start -c`
- Restart Expo development server
- Check console for error messages

**Dependencies issues:**
- Delete `node_modules` and run `npm install`
- Update Expo CLI: `npm install -g @expo/cli@latest`
- Check React Native version compatibility

### Network Configuration

**Find your IP address:**
- **Windows**: `ipconfig`
- **macOS/Linux**: `ifconfig` or `ip addr show`
- Use the IP address for your local network (usually 192.168.x.x)

**Update mobile app configuration:**
```javascript
// src/services/apiService.js
const BASE_URL = 'http://YOUR_IP_ADDRESS:8000';
```

## Performance Testing

### Load Testing
- Register multiple users
- Submit multiple quizzes simultaneously
- Test with large question datasets

### Mobile Performance
- Test on different device sizes
- Check memory usage during long quiz sessions
- Verify smooth animations and transitions

### Offline Performance
- Test with poor network conditions
- Verify data persistence
- Check sync performance with large amounts of offline data

## Production Considerations

### Backend Deployment
- Use production WSGI server (Gunicorn, uWSGI)
- Set up proper database (PostgreSQL, MySQL)
- Configure environment variables for secrets
- Set up proper CORS origins

### Mobile App Deployment
- Build production APK/IPA
- Configure push notification credentials
- Set production API URLs
- Test on multiple devices and OS versions

### Security
- Use HTTPS in production
- Implement proper rate limiting
- Secure JWT tokens and secrets
- Validate all user inputs

## Success Criteria

The system is ready for production when:
- ✅ All automated tests pass (>80% success rate)
- ✅ Manual testing covers all major features
- ✅ Offline functionality works reliably
- ✅ Notifications are delivered correctly
- ✅ App performs well on various devices
- ✅ Data synchronization works seamlessly
- ✅ Security measures are properly implemented
