const stripePublishableKey = import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY;

if (!stripePublishableKey) {
  console.error('Stripe publishable key is not configured');
  alert('Payment system is not configured. Please contact support.');
}

const stripe = Stripe(stripePublishableKey);

initialize();

async function initialize() {
  const selectedPackJson = sessionStorage.getItem('selectedPack');
  
  if (!selectedPackJson) {
    alert('No pack selected. Redirecting to purchase page...');
    window.location.href = '../views/gameCurrency.html';
    return;
  }
  
  const selectedPack = JSON.parse(selectedPackJson);
  
  const fetchClientSecret = async () => {
    const response = await fetch("/api/create-checkout-session", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        priceId: selectedPack.priceId,
        packName: selectedPack.packName
      })
    });
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to create checkout session');
    }
    
    const { clientSecret } = await response.json();
    return clientSecret;
  };

  const checkout = await stripe.initEmbeddedCheckout({
    fetchClientSecret,
  });

  checkout.mount('#checkout');
}