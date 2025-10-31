// Initialize countdown and redirect timer
let countdownSeconds = 5;
let countdownInterval = null;

initialize();

async function initialize() {
  const queryString = window.location.search;
  const urlParams = new URLSearchParams(queryString);
  const sessionId = urlParams.get('session_id');
  
  // Show loading state
  document.getElementById('loading').classList.remove('hidden');
  
  try {
    const response = await fetch(`/api/session-status?session_id=${sessionId}`);
    const session = await response.json();

    if (session.status == 'open') {
      // Payment still pending, redirect back to checkout
      window.location.replace('../views/checkout.html');
    } else if (session.status == 'complete') {
      // Payment successful
      document.getElementById('loading').classList.add('hidden');
      document.getElementById('success').classList.remove('hidden');
      document.getElementById('customer-email').textContent = session.customer_email;
      
      // Clear session storage
      sessionStorage.removeItem('selectedPack');
      
      // Start countdown timer for redirect
      startCountdown();
    } else {
      // Unknown status or error
      showError();
    }
  } catch (error) {
    console.error('Error verifying payment:', error);
    showError();
  }
}

function startCountdown() {
  const countdownElement = document.getElementById('countdown');
  const progressBar = document.getElementById('progress-bar');
  
  // Update initial progress bar
  progressBar.style.width = '0%';
  
  countdownInterval = setInterval(() => {
    countdownSeconds--;
    
    if (countdownElement) {
      countdownElement.textContent = countdownSeconds;
    }
    
    // Update progress bar (inverse progress - fills as time decreases)
    const progressPercent = ((5 - countdownSeconds) / 5) * 100;
    if (progressBar) {
      progressBar.style.width = `${progressPercent}%`;
    }
    
    if (countdownSeconds <= 0) {
      clearInterval(countdownInterval);
      // Redirect to admin dashboard
      window.location.href = '../views/admin_dashboard.html';
    }
  }, 1000);
}

function showError() {
  document.getElementById('loading').classList.add('hidden');
  document.getElementById('success').classList.add('hidden');
  document.getElementById('error').classList.remove('hidden');
}

// Clean up interval if user navigates away before countdown completes
window.addEventListener('beforeunload', () => {
  if (countdownInterval) {
    clearInterval(countdownInterval);
  }
});