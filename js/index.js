import { onAuthStateChange } from './auth.js';

document.addEventListener('DOMContentLoaded', function() {
  onAuthStateChange((user) => {
    if (user) {
      window.location.href = '/views/admin_dashboard.html';
    }
  });

  // Download button handler
  const downloadBtn = document.getElementById('downloadBtn');
  if (downloadBtn) {
    downloadBtn.addEventListener('click', function(e) {
      e.preventDefault();
      
      // You can replace this URL with your actual game download link
      const downloadUrl = '/downloads/LenguaQuest-Setup.exe'; // or .zip, .dmg, etc.
      
      // Create a temporary anchor element to trigger download
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.download = 'LenguaQuest-Game.exe'; // The filename for the download
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      // Optional: Show a message
      alert('Download started! Thank you for choosing Lengua Quest!');
    });
  }

  const navLinks = document.querySelectorAll('.nav-links a[href^="#"]');
  navLinks.forEach(link => {
    link.addEventListener('click', function(e) {
      e.preventDefault();
      const targetId = this.getAttribute('href').substring(1);
      const targetElement = document.getElementById(targetId);
      
      if (targetElement) {
        targetElement.scrollIntoView({
          behavior: 'smooth',
          block: 'start'
        });
      }
    });
  });

  const serviceCards = document.querySelectorAll('.service-card');
  serviceCards.forEach(card => {
    card.addEventListener('mouseenter', function() {
      this.style.transform = 'translateY(-10px) scale(1.02)';
      this.style.boxShadow = '0 10px 25px rgba(110, 195, 247, 0.3)';
    });
    
    card.addEventListener('mouseleave', function() {
      this.style.transform = 'translateY(-5px)';
      this.style.boxShadow = '0 4px 8px rgba(0,0,0,0.1)';
    });
  });
});