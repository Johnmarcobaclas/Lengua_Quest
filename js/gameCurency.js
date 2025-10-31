const cards = document.querySelectorAll('.pack-card');

// Add event listeners to each card to redirect to checkout with price ID
cards.forEach(card => {
    card.addEventListener('click', () => {
        const priceId = card.getAttribute('data-price-id');
        const packName = card.getAttribute('data-pack-name');
        const packPrice = card.getAttribute('data-pack-price');
        
        // Store selection in sessionStorage for checkout page
        sessionStorage.setItem('selectedPack', JSON.stringify({
            priceId: priceId,
            packName: packName,
            packPrice: packPrice
        }));
        
        window.location.href = '/views/checkout.html';
    });
});



