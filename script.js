// Elements
const movieSelect = document.getElementById('movie');
const showtimeSelect = document.getElementById('showtime');
const ticketTypeSelect = document.getElementById('ticket-type');
const ticketsInput = document.getElementById('tickets');
const resetBtn = document.getElementById('reset-btn');
const bookBtn = document.getElementById('book-btn');
const seatingGrid = document.getElementById('seating-grid');
const summaryMovie = document.getElementById('summary-movie');
const summaryShowtime = document.getElementById('summary-showtime');
const summaryType = document.getElementById('summary-type');
const summaryCount = document.getElementById('summary-count');
const summarySeats = document.getElementById('summary-seats');
const subtotalPrice = document.getElementById('subtotal-price');
const discountAmount = document.getElementById('discount-amount');
const totalPrice = document.getElementById('total-price');
const couponCode = document.getElementById('coupon-code');
const applyCouponBtn = document.getElementById('apply-coupon');
const couponMessage = document.getElementById('coupon-message');
const paymentOptions = document.querySelectorAll('.payment-option');
const payNowBtn = document.getElementById('pay-now');
const successModal = document.getElementById('success-modal');
const closeModalBtn = document.getElementById('close-modal');
const printTicketBtn = document.getElementById('print-ticket');
const bookingIdElement = document.getElementById('booking-id');
const searchInput = document.getElementById('search-input');
const searchBtn = document.getElementById('search-btn');
const timerElement = document.getElementById('timer');
const paymentForms = document.querySelectorAll('.payment-form');

// Constants
const TICKET_PRICES = {
    normal: 200,
    premium: 350,
    vip: 500
};

const COUPONS = {
    WELCOME10: 10,
    MOVIE25: 25,
    SUMMER35: 35
};

const SEAT_ROWS = 5;
const SEAT_COLS = 8;
const TOTAL_SEATS = SEAT_ROWS * SEAT_COLS;
const PAYMENT_TIMER_DURATION = 5 * 60; // 5 minutes in seconds

// State
let selectedSeats = [];
let bookedSeats = generateBookedSeats();
let currentPrice = TICKET_PRICES.normal;
let discount = 0;
let selectedPaymentMethod = '';
let appliedCoupon = '';
let paymentTimer = null;
let timeLeft = PAYMENT_TIMER_DURATION;

// Initialize seating grid
function initializeSeating() {
    seatingGrid.innerHTML = '';
    
    for (let i = 0; i < TOTAL_SEATS; i++) {
        const seat = document.createElement('div');
        seat.classList.add('seat');
        
        const row = String.fromCharCode(65 + Math.floor(i / SEAT_COLS));
        const col = (i % SEAT_COLS) + 1;
        seat.dataset.id = `${row}${col}`;
        
        // Mark some seats as VIP (last two rows)
        if (Math.floor(i / SEAT_COLS) >= SEAT_ROWS - 2) {
            seat.classList.add('vip');
        }
        
        if (bookedSeats.includes(seat.dataset.id)) {
            seat.classList.add('booked');
        }
        
        seat.addEventListener('click', () => toggleSeat(seat));
        seatingGrid.appendChild(seat);
    }
}

// Generate some random booked seats
function generateBookedSeats() {
    const booked = [];
    for (let i = 0; i < 15; i++) {
        const row = String.fromCharCode(65 + Math.floor(Math.random() * SEAT_ROWS));
        const col = Math.floor(Math.random() * SEAT_COLS) + 1;
        booked.push(`${row}${col}`);
    }
    return booked;
}

// Toggle seat selection
function toggleSeat(seat) {
    if (seat.classList.contains('booked')) return;
    
    const seatId = seat.dataset.id;
    const maxTickets = parseInt(ticketsInput.value);
    
    if (selectedSeats.includes(seatId)) {
        // Deselect seat
        seat.classList.remove('selected');
        selectedSeats = selectedSeats.filter(id => id !== seatId);
    } else {
        // Check if maximum tickets reached
        if (selectedSeats.length >= maxTickets) {
            alert(`You can only select up to ${maxTickets} seats.`);
            return;
        }
        
        // Select seat
        seat.classList.add('selected');
        selectedSeats.push(seatId);
    }
    
    updateSummary();
}

// Update booking summary
function updateSummary() {
    const movieText = movieSelect.options[movieSelect.selectedIndex].text;
    const showtimeText = showtimeSelect.options[showtimeSelect.selectedIndex].text;
    const ticketTypeText = ticketTypeSelect.options[ticketTypeSelect.selectedIndex].text;
    
    summaryMovie.textContent = movieSelect.value ? movieText : 'None selected';
    summaryShowtime.textContent = showtimeSelect.value ? showtimeText : 'None selected';
    summaryType.textContent = ticketTypeText;
    summaryCount.textContent = ticketsInput.value;
    summarySeats.textContent = selectedSeats.length > 0 ? selectedSeats.join(', ') : 'None selected';
    
    calculateTotal();
}

// Calculate total price
function calculateTotal() {
    const ticketCount = parseInt(ticketsInput.value);
    const ticketType = ticketTypeSelect.value;
    currentPrice = TICKET_PRICES[ticketType];
    
    const subtotal = ticketCount * currentPrice;
    const discountValue = Math.round(subtotal * (discount / 100));
    const total = subtotal - discountValue;
    
    subtotalPrice.textContent = `₹${subtotal}`;
    discountAmount.textContent = `-₹${discountValue}`;
    totalPrice.textContent = `₹${total}`;
}

// Apply coupon
function applyCoupon() {
    const code = couponCode.value.trim().toUpperCase();
    
    if (!code) {
        showCouponMessage('Please enter a coupon code', 'error');
        return;
    }
    
    if (appliedCoupon === code) {
        showCouponMessage('This coupon has already been applied', 'error');
        return;
    }
    
    if (COUPONS[code]) {
        discount = COUPONS[code];
        appliedCoupon = code;
        showCouponMessage(`Coupon applied successfully! ${discount}% discount`, 'success');
        calculateTotal();
    } else {
        showCouponMessage('Invalid coupon code', 'error');
    }
}

// Show coupon message
function showCouponMessage(message, type) {
    couponMessage.textContent = message;
    couponMessage.className = 'coupon-message ' + type;
}

// Select payment method
function selectPaymentMethod(method) {
    selectedPaymentMethod = method;
    
    paymentOptions.forEach(option => {
        if (option.dataset.method === method) {
            option.classList.add('selected');
        } else {
            option.classList.remove('selected');
        }
    });
    
    // Show the corresponding payment form
    paymentForms.forEach(form => {
        if (form.id === `${method}-form`) {
            form.classList.add('active');
        } else {
            form.classList.remove('active');
        }
    });
}

// Start payment timer
function startPaymentTimer() {
    clearInterval(paymentTimer);
    timeLeft = PAYMENT_TIMER_DURATION;
    updateTimerDisplay();
    
    paymentTimer = setInterval(() => {
        timeLeft--;
        updateTimerDisplay();
        
        if (timeLeft <= 0) {
            clearInterval(paymentTimer);
            alert('Payment time has expired. Please restart your booking.');
            resetForm();
        }
    }, 1000);
}

// Update timer display
function updateTimerDisplay() {
    const minutes = Math.floor(timeLeft / 60);
    const seconds = timeLeft % 60;
    timerElement.textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    
    // Change color when time is running out
    if (timeLeft < 60) {
        timerElement.style.color = 'var(--danger)';
    } else if (timeLeft < 120) {
        timerElement.style.color = 'var(--warning)';
    } else {
        timerElement.style.color = 'var(--success)';
    }
}

// Process payment
function processPayment() {
    if (selectedSeats.length === 0) {
        alert('Please select at least one seat.');
        return;
    }
    
    if (!movieSelect.value) {
        alert('Please select a movie.');
        return;
    }
    
    if (!showtimeSelect.value) {
        alert('Please select a showtime.');
        return;
    }
    
    if (!selectedPaymentMethod) {
        alert('Please select a payment method.');
        return;
    }
    
    // Validate payment details based on selected method
    if (selectedPaymentMethod === 'credit-card') {
        const cardNumber = document.getElementById('card-number').value;
        const cardName = document.getElementById('card-name').value;
        const cardExpiry = document.getElementById('card-expiry').value;
        const cardCvv = document.getElementById('card-cvv').value;
        
        if (!cardNumber || !cardName || !cardExpiry || !cardCvv) {
            alert('Please fill all credit card details');
            return;
        }
    } else if (selectedPaymentMethod === 'paypal') {
        const paypalEmail = document.getElementById('paypal-email').value;
        const paypalPassword = document.getElementById('paypal-password').value;
        
        if (!paypalEmail || !paypalPassword) {
            alert('Please fill all PayPal details');
            return;
        }
    } else if (selectedPaymentMethod === 'upi') {
        const upiId = document.getElementById('upi-id').value;
        const upiApp = document.getElementById('upi-app').value;
        
        if (!upiId || !upiApp) {
            alert('Please fill all UPI details');
            return;
        }
    } else if (selectedPaymentMethod === 'netbanking') {
        const bankName = document.getElementById('bank-name').value;
        const userId = document.getElementById('netbanking-userid').value;
        const password = document.getElementById('netbanking-password').value;
        
        if (!bankName || !userId || !password) {
            alert('Please fill all net banking details');
            return;
        }
    }
    
    // Generate random booking ID
    const bookingId = 'CM' + Math.floor(100000 + Math.random() * 900000);
    bookingIdElement.textContent = bookingId;
    
    // Show success modal
    successModal.style.display = 'flex';
    
    // Stop the payment timer
    clearInterval(paymentTimer);
}

// Search movies
function searchMovies() {
    const searchTerm = searchInput.value.toLowerCase().trim();
    
    if (!searchTerm) {
        // Reset to all options if search is empty
        for (let i = 0; i < movieSelect.options.length; i++) {
            movieSelect.options[i].style.display = 'block';
        }
        return;
    }
    
    // Filter movie options
    for (let i = 0; i < movieSelect.options.length; i++) {
        const option = movieSelect.options[i];
        const text = option.text.toLowerCase();
        
        if (text.includes(searchTerm)) {
            option.style.display = 'block';
        } else {
            option.style.display = 'none';
        }
    }
}

// Reset form
function resetForm() {
    movieSelect.selectedIndex = 0;
    showtimeSelect.selectedIndex = 0;
    ticketTypeSelect.selectedIndex = 0;
    ticketsInput.value = 1;
    selectedSeats = [];
    discount = 0;
    appliedCoupon = '';
    couponCode.value = '';
    couponMessage.textContent = '';
    couponMessage.className = 'coupon-message';
    selectedPaymentMethod = '';
    searchInput.value = '';
    
    // Reset payment forms
    paymentForms.forEach(form => form.classList.remove('active'));
    paymentOptions.forEach(option => option.classList.remove('selected'));
    
    // Reset movie options display
    for (let i = 0; i < movieSelect.options.length; i++) {
        movieSelect.options[i].style.display = 'block';
    }
    
    // Stop the payment timer
    clearInterval(paymentTimer);
    timerElement.textContent = '05:00';
    timerElement.style.color = 'var(--success)';
    
    initializeSeating();
    updateSummary();
}

// Event listeners
movieSelect.addEventListener('change', updateSummary);
showtimeSelect.addEventListener('change', updateSummary);
ticketTypeSelect.addEventListener('change', updateSummary);
ticketsInput.addEventListener('change', function() {
    if (this.value < 1) this.value = 1;
    if (this.value > 6) this.value = 6;
    
    // If user reduces ticket count, deselect extra seats
    if (selectedSeats.length > this.value) {
        const seatsToDeselect = selectedSeats.slice(this.value);
        selectedSeats = selectedSeats.slice(0, this.value);
        
        seatsToDeselect.forEach(seatId => {
            const seatElement = document.querySelector(`.seat[data-id="${seatId}"]`);
            if (seatElement) seatElement.classList.remove('selected');
        });
    }
    
    updateSummary();
});

applyCouponBtn.addEventListener('click', applyCoupon);

paymentOptions.forEach(option => {
    option.addEventListener('click', () => {
        selectPaymentMethod(option.dataset.method);
    });
});

bookBtn.addEventListener('click', () => {
    if (selectedSeats.length === 0) {
        alert('Please select at least one seat.');
        return;
    }
    
    if (!movieSelect.value) {
        alert('Please select a movie.');
        return;
    }
    
    if (!showtimeSelect.value) {
        alert('Please select a showtime.');
        return;
    }
    
    // Start payment timer when proceeding to payment
    startPaymentTimer();
    
    // Scroll to payment section
    document.querySelector('.payment-section').scrollIntoView({ behavior: 'smooth' });
});

payNowBtn.addEventListener('click', processPayment);

resetBtn.addEventListener('click', resetForm);

closeModalBtn.addEventListener('click', () => {
    successModal.style.display = 'none';
    resetForm();
});

printTicketBtn.addEventListener('click', () => {
    alert('Ticket printing functionality would be implemented here.');
});

searchBtn.addEventListener('click', searchMovies);
searchInput.addEventListener('keyup', (e) => {
    if (e.key === 'Enter') {
        searchMovies();
    }
});

// Initialize
initializeSeating();
updateSummary();

// Set up example VIP seats
setTimeout(() => {
    const vipSeats = document.querySelectorAll('.seat.vip');
    vipSeats.forEach(seat => {
        if (!seat.classList.contains('booked')) {
            seat.style.backgroundColor = '#f59e0b';
        }
    });
}, 100);