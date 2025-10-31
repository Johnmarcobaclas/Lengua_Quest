import { auth, db } from './firebase-config.js';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  sendPasswordResetEmail,
  updateProfile
} from 'firebase/auth';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';

export async function loginUser(email, password) {
  const submitButton = document.querySelector('.login-btn');
  const messageElement = document.getElementById('loginMessage');
  const spinner = document.querySelector('.spinner');
  
  try {
    submitButton.disabled = true;
    if (spinner) spinner.style.display = 'inline-block';
    messageElement.textContent = '';
    
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;
    
    messageElement.textContent = 'Login successful! Redirecting...';
    messageElement.className = 'message success';
    
    setTimeout(() => {
      window.location.href = '/views/admin_dashboard.html'; 
    }, 1500);
    
    return user;
  } catch (error) {
    console.error('Login error:', error);
    let errorMessage = 'Login failed. Please try again.';
    
    switch (error.code) {
      case 'auth/user-not-found':
        errorMessage = 'No account found with this email address.';
        break;
      case 'auth/wrong-password':
        errorMessage = 'Incorrect password.';
        break;
      case 'auth/invalid-email':
        errorMessage = 'Invalid email address.';
        break;
      case 'auth/user-disabled':
        errorMessage = 'This account has been disabled.';
        break;
      case 'auth/too-many-requests':
        errorMessage = 'Too many failed attempts. Please try again later.';
        break;
      default:
        errorMessage = error.message;
    }
    
    messageElement.textContent = errorMessage;
    messageElement.className = 'message error';
  } finally {
    submitButton.disabled = false;
    if (spinner) spinner.style.display = 'none';
  }
}


export async function registerUser(email, password, username, additionalData = {}) {
  const submitButton = document.querySelector('.login-btn');
  const messageElement = document.getElementById('registerMessage');
  const spinner = document.querySelector('.spinner');
  
  try {
    submitButton.disabled = true;
    if (spinner) spinner.style.display = 'inline-block';
    messageElement.textContent = '';
    
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;
    
    await updateProfile(user, {
      displayName: username
    });

    // Save user data to Firestore
    await setDoc(doc(db, 'users', user.uid), {
      email: email,
      username: username,
      firstname: additionalData.firstname || '',
      lastname: additionalData.lastname || '',
      age: additionalData.age || null,
      crystals: 0,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });

    messageElement.textContent = 'Registration successful! Redirecting to login...';
    messageElement.className = 'message success';
    
    setTimeout(() => {
      window.location.href = '/views/login.html';
    }, 2000);
    
    return user;
  } catch (error) {
    console.error('Registration error:', error);
    let errorMessage = 'Registration failed. Please try again.';
    
    switch (error.code) {
      case 'auth/email-already-in-use':
        errorMessage = 'An account with this email already exists.';
        break;
      case 'auth/weak-password':
        errorMessage = 'Password should be at least 6 characters long.';
        break;
      case 'auth/invalid-email':
        errorMessage = 'Invalid email address.';
        break;
      default:
        errorMessage = error.message;
    }
    
    messageElement.textContent = errorMessage;
    messageElement.className = 'message error';
  } finally {
    submitButton.disabled = false;
    if (spinner) spinner.style.display = 'none';
  }
}

export async function logoutUser() {
  try {
    await signOut(auth);
    window.location.href = '../index.html';
  } catch (error) {
    console.error('Logout error:', error);
  }
}

export async function resetPassword(email) {
  try {
    await sendPasswordResetEmail(auth, email);
    return { success: true, message: 'Password reset email sent!' };
  } catch (error) {
    console.error('Password reset error:', error);
    let errorMessage = 'Failed to send password reset email.';
    
    switch (error.code) {
      case 'auth/user-not-found':
        errorMessage = 'No account found with this email address.';
        break;
      case 'auth/invalid-email':
        errorMessage = 'Invalid email address.';
        break;
      default:
        errorMessage = error.message;
    }
    
    return { success: false, message: errorMessage };
  }
}

export function onAuthStateChange(callback) {
  return onAuthStateChanged(auth, callback);
}

export function getCurrentUser() {
  return auth.currentUser;
}