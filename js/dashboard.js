import { onAuthStateChange, logoutUser, getCurrentUser } from './auth.js';

document.addEventListener('DOMContentLoaded', function() {
  onAuthStateChange((user) => {
    if (user) {
      displayUserInfo(user);
    } else {
      window.location.href = '/views/login.html';
    }
  });

  const logoutBtn = document.getElementById('logoutBtn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', async (e) => {
      e.preventDefault();
      
      if (confirm('Are you sure you want to logout?')) {
        await logoutUser();
      }
    });
  } 
});

function displayUserInfo(user) {
  const userWelcome = document.getElementById('userWelcome');
  if (userWelcome) {
    const displayName = user.displayName || user.email.split('@')[0];
    userWelcome.textContent = `Welcome, ${displayName}!`;
  }

  console.log('User info:', {
    uid: user.uid,
    email: user.email,
    displayName: user.displayName,
    emailVerified: user.emailVerified,
    creationTime: user.metadata.creationTime,
    lastSignInTime: user.metadata.lastSignInTime
  });
}

document.addEventListener('DOMContentLoaded', function() {
  const serviceCards = document.querySelectorAll('.service-card');
  
  serviceCards.forEach(card => {
    card.addEventListener('click', function() {
      const cardTitle = this.querySelector('h4').textContent;
      
      switch(cardTitle) {
        case 'Start Game':
          alert('Game feature coming soon! 🎮');
          break;
        case 'Profile':
          alert('Profile management coming soon! 👤');
          break;
        case 'Achievements':
          alert('Achievements system coming soon! 🏆');
          break;
        default:
          alert('Feature coming soon!');
      }
    });
    
    card.addEventListener('mouseenter', function() {
      this.style.transform = 'translateY(-5px) scale(1.02)';
      this.style.boxShadow = '0 8px 25px rgba(110, 195, 247, 0.3)';
    });
    
    card.addEventListener('mouseleave', function() {
      this.style.transform = 'translateY(-5px)';
      this.style.boxShadow = '0 4px 8px rgba(0,0,0,0.1)';
    });
  });
});