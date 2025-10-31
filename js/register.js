import { registerUser } from './auth.js';

const registerForm = document.getElementById('registerForm');
const messageElement = document.getElementById('registerMessage');

function checkPasswordStrength(password) {
  let strength = 0;
  let feedback = [];
  
  if (password.length >= 8) strength++;
  else feedback.push('at least 8 characters');
  
  if (/[a-z]/.test(password)) strength++;
  else feedback.push('lowercase letter');
  
  if (/[A-Z]/.test(password)) strength++;
  else feedback.push('uppercase letter');
  
  if (/[0-9]/.test(password)) strength++;
  else feedback.push('number');
  
  if (/[^A-Za-z0-9]/.test(password)) strength++;
  else feedback.push('special character');
  
  return { strength, feedback };
}

function displayPasswordStrength(password, element) {
  const { strength, feedback } = checkPasswordStrength(password);
  
  if (!element) return;
  
  if (password.length === 0) {
    element.textContent = '';
    return;
  }
  
  let strengthText = '';
  let strengthClass = '';
  
  if (strength < 2) {
    strengthText = 'Weak';
    strengthClass = 'weak';
  } else if (strength < 4) {
    strengthText = 'Medium';
    strengthClass = 'medium';
  } else {
    strengthText = 'Strong';
    strengthClass = 'strong';
  }
  
  element.textContent = `Password strength: ${strengthText}`;
  element.className = `password-strength ${strengthClass}`;
  
  if (feedback.length > 0 && strength < 4) {
    element.textContent += ` (Add: ${feedback.join(', ')})`;
  }
}

document.addEventListener('DOMContentLoaded', function() {
  const passwordInput = document.getElementById('password');
  if (passwordInput) {
    const strengthIndicator = document.createElement('div');
    strengthIndicator.className = 'password-strength';
    passwordInput.parentElement.appendChild(strengthIndicator);
    
    passwordInput.addEventListener('input', function() {
      displayPasswordStrength(this.value, strengthIndicator);
    });
  }
  
  if (registerForm) {
    registerForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      
      const username = document.getElementById('username').value.trim();
      const email = document.getElementById('email').value.trim();
      const password = document.getElementById('password').value.trim();
      const confirmPassword = document.getElementById('confirmPassword').value.trim();
      
      if (!username || !email || !password || !confirmPassword) {
        messageElement.textContent = 'Please fill in all fields.';
        messageElement.className = 'message error';
        return;
      }
      
      if (username.length < 3) {
        messageElement.textContent = 'Username must be at least 3 characters long.';
        messageElement.className = 'message error';
        return;
      }
      
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        messageElement.textContent = 'Please enter a valid email address.';
        messageElement.className = 'message error';
        return;
      }
      
      const { strength } = checkPasswordStrength(password);
      if (strength < 2) {
        messageElement.textContent = 'Password is too weak. Please choose a stronger password.';
        messageElement.className = 'message error';
        return;
      }
      
      if (password !== confirmPassword) {
        messageElement.textContent = 'Passwords do not match.';
        messageElement.className = 'message error';
        return;
      }
      
      await registerUser(email, password, username);
    });
  }
  
  const inputs = document.querySelectorAll('input');
  inputs.forEach(input => {
    input.addEventListener('focus', function() {
      this.style.borderColor = '#007bff';
    });
    
    input.addEventListener('blur', function() {
      this.style.borderColor = '#ccc';
    });
    
    input.addEventListener('input', function() {
      if (messageElement.textContent && !messageElement.classList.contains('success')) {
        messageElement.textContent = '';
      }
    });
  });
  
  const links = document.querySelectorAll('.header .nav-link');
  const currentPage = window.location.pathname.split('/').pop();
  links.forEach(link => {
    const linkHref = link.getAttribute('href').split('/').pop();
    if (linkHref === currentPage) {
      link.classList.add('active');
    }
  });
});