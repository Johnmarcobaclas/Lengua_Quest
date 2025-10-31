import { loginUser, resetPassword } from './auth.js';

const loginForm = document.getElementById('loginForm');
const forgotPasswordLink = document.getElementById('forgotPassword');
const messageElement = document.getElementById('loginMessage');

document.addEventListener('DOMContentLoaded', function() {
  if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      
      const email = document.getElementById('email').value.trim();
      const password = document.getElementById('password').value.trim();
      
      if (!email || !password) {
        messageElement.textContent = 'Please fill in all fields.';
        messageElement.className = 'message error';
        return;
      }
      
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        messageElement.textContent = 'Please enter a valid email address.';
        messageElement.className = 'message error';
        return;
      }
      
      await loginUser(email, password);
    });
  }
  
  if (forgotPasswordLink) {
    forgotPasswordLink.addEventListener('click', async (e) => {
      e.preventDefault();
      
      const email = document.getElementById('email').value.trim();
      
      if (!email) {
        messageElement.textContent = 'Please enter your email address first.';
        messageElement.className = 'message error';
        return;
      }
      
      const result = await resetPassword(email);
      messageElement.textContent = result.message;
      messageElement.className = result.success ? 'message success' : 'message error';
    });
  }
  
  const inputs = document.querySelectorAll('input');
  inputs.forEach(input => {
    input.addEventListener('focus', function() {
      this.parentElement.style.transform = 'translateX(10px)';
    });
    
    input.addEventListener('blur', function() {
      this.parentElement.style.transform = 'translateX(0)';
    });
    
    input.addEventListener('input', function() {
      if (messageElement.textContent) {
        messageElement.textContent = '';
      }
    });
  });
});