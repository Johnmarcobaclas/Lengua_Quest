# Lengua Quest - Language Learning Game

An educational game designed to make learning languages fun and engaging through interactive puzzles, immersive stories, and cultural challenges.

## 🚀 Features

- **User Authentication**: Secure login and registration with Firebase Auth
- **Responsive Design**: Works on desktop and mobile devices
- **Modern UI**: Clean, animated interface with custom styling
- **Password Security**: Strong password validation and strength indicators
- **Error Handling**: Comprehensive error messages and user feedback
- **Modular Architecture**: Separated CSS, JavaScript, and HTML files

## 📁 Project Structure

```
LENGUAQUEST/
├── css/
│   ├── login.css          # Login page styles
│   └── register.css       # Registration page styles
├── js/
│   ├── auth.js           # Authentication functions
│   ├── config.js         # Environment configuration
│   ├── firebase-config.js # Firebase initialization
│   ├── login.js          # Login page logic
│   ├── register.js       # Registration page logic
│   └── utils.js          # Utility functions
├── assets/               # Images and static assets
├── Log In.html          # Login page
├── Register.html        # Registration page
├── package.json         # Dependencies and scripts
├── .env                 # Environment variables (local)
├── .env.example         # Environment variables template
├── .gitignore          # Git ignore rules
└── README.md           # This file
```

## 🛠️ Setup Instructions

### 1. Firebase Configuration

1. **Create a Firebase Project**:
   - Go to [Firebase Console](https://console.firebase.google.com/)
   - Click "Add project" and follow the setup wizard
   - Enable Google Analytics (optional)

2. **Enable Authentication**:
   - In your Firebase project, go to "Authentication"
   - Click "Get started"
   - Go to "Sign-in method" tab
   - Enable "Email/Password" authentication

3. **Get Your Firebase Config**:
   - Go to Project Settings (gear icon)
   - Scroll down to "Your apps" section
   - Click on "Web app" icon (</>) 
   - Register your app with a name
   - Copy the Firebase configuration object

### 2. Environment Configuration

You have two options for configuring Firebase credentials:

#### Option A: Using config.js (Recommended for static hosting)

1. Open `js/config.js`
2. Replace the placeholder values with your actual Firebase configuration:

```javascript
const config = {
  development: {
    firebase: {
      apiKey: "your_actual_api_key",
      authDomain: "your_project_id.firebaseapp.com",
      projectId: "your_project_id",
      storageBucket: "your_project_id.appspot.com",
      messagingSenderId: "your_sender_id",
      appId: "1:your_sender_id:web:your_app_id",
      measurementId: "G-your_measurement_id"
    }
  }
  // ... production config
};
```

#### Option B: Using .env file (For Node.js environment)

1. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```

2. Fill in your Firebase credentials in the `.env` file:
   ```
   FIREBASE_API_KEY=your_actual_api_key
   FIREBASE_AUTH_DOMAIN=your_project_id.firebaseapp.com
   FIREBASE_PROJECT_ID=your_project_id
   FIREBASE_STORAGE_BUCKET=your_project_id.appspot.com
   FIREBASE_MESSAGING_SENDER_ID=your_sender_id
   FIREBASE_APP_ID=1:your_sender_id:web:your_app_id
   FIREBASE_MEASUREMENT_ID=G-your_measurement_id
   ```

### 3. Installation

#### Option A: Using a local server (Recommended)

1. **Install Node.js** (if not already installed):
   - Download from [nodejs.org](https://nodejs.org/)
   - Install the LTS version

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Start development server**:
   ```bash
   npm run serve
   ```
   This will start a local server on `http://localhost:3000`

#### Option B: Using a simple HTTP server

1. **Install http-server globally**:
   ```bash
   npm install -g http-server
   ```

2. **Start the server**:
   ```bash
   http-server . -p 3000 -o
   ```

#### Option C: Using Python (if you have Python installed)

```bash
# Python 3
python -m http.server 3000

# Python 2
python -m SimpleHTTPServer 3000
```

### 4. File Structure Setup

Make sure your assets are properly organized:

```
assets/
├── frontpage 1.png    # Background image
├── logo2.png          # Logo image
├── ss1.png           # Screenshot 1
├── ss2.png           # Screenshot 2
└── ss3.png           # Screenshot 3
```

## 🔧 Usage

### User Registration

1. Navigate to `Register.html`
2. Fill in the registration form:
   - Username (minimum 3 characters)
   - Email address
   - Password (with strength validation)
   - Confirm password
3. Click "Register"
4. Upon successful registration, you'll be redirected to the login page

### User Login

1. Navigate to `Log In.html`
2. Enter your email and password
3. Click "Login"
4. Upon successful login, you'll be redirected to the dashboard

### Password Reset

1. On the login page, click "Forgot password?"
2. Make sure your email is entered in the email field
3. Click the forgot password link
4. Check your email for reset instructions

## 🚀 Deployment

### Static Hosting (Firebase Hosting, Netlify, Vercel)

1. **Configure for production**:
   Update `js/config.js` with your production Firebase configuration

2. **Build the project** (if using build tools):
   ```bash
   npm run build
   ```

3. **Deploy to your hosting platform**:
   - **Firebase Hosting**: `firebase deploy`
   - **Netlify**: Drag and drop the folder or connect to Git
   - **Vercel**: Connect to Git repository or use CLI

### Important Security Note

When deploying to production:
- Never commit your actual Firebase credentials to version control
- Use environment variables or secure configuration management
- Enable security rules in Firebase Console
- Set up proper authentication domains in Firebase settings

## 🔐 Security Features

- **Input Validation**: Client-side and server-side validation
- **Password Strength**: Real-time password strength checking
- **Error Handling**: Secure error messages that don't leak sensitive information
- **Authentication State**: Proper session management
- **HTTPS Required**: Firebase Auth requires HTTPS in production

## 🎨 Customization

### Styling

- Modify `css/login.css` and `css/register.css` for visual changes
- Update color schemes by changing CSS custom properties
- Add animations by modifying the existing keyframe animations

### Functionality

- Extend `js/auth.js` for additional authentication features
- Add new utility functions to `js/utils.js`
- Implement user profiles, dashboard, or game features

## 🐛 Troubleshooting

### Common Issues

1. **Firebase not loading**:
   - Check your internet connection
   - Verify Firebase configuration is correct
   - Check browser console for errors

2. **Authentication not working**:
   - Ensure Email/Password is enabled in Firebase Console
   - Check that your domain is authorized in Firebase Auth settings
   - Verify Firebase configuration values

3. **CORS errors**:
   - Serve the files through a local server, not file:// protocol
   - Use http-server or similar tools

4. **Styling issues**:
   - Check that CSS files are properly linked
   - Verify image paths in CSS files
   - Check browser developer tools for missing resources

### Browser Compatibility

- Modern browsers (Chrome, Firefox, Safari, Edge)
- Mobile browsers
- Internet Explorer 11+ (with polyfills)

## 📝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🤝 Support

For support and questions:
- Create an issue in the repository
- Contact: support@lenguaquest.com

---

**Happy Learning! 🎮📚**