// ---------- Telegram Bot Sozlamalari ----------
const TELEGRAM_BOT_TOKEN = '8948826699:AAFlVVi0YWWo2Rp-YrC0DFOcU-k47Habpu0';
const TELEGRAM_CHAT_ID = '5476230422';
// State (memory + localStorage)
let cart = JSON.parse(localStorage.getItem('toy_cart')) || [];
let wishlist = JSON.parse(localStorage.getItem('toy_wishlist')) || [];

// Initial render
updateCartCount();
updateWishlistCount();

// ---------- Helpers ----------
function saveCart() {
    localStorage.setItem('toy_cart', JSON.stringify(cart));
}

function saveWishlist() {
    localStorage.setItem('toy_wishlist', JSON.stringify(wishlist));
}

function updateCartCount() {
    const count = cart.reduce((sum, item) => sum + item.qty, 0);
    document.getElementById('cart-count').innerText = count;
}

function updateWishlistCount() {
    document.getElementById('wishlist-count').innerText = wishlist.length;
}

function showModal(title, text, isCart = false) {
    document.getElementById('modal-title').innerText = title;
    document.getElementById('modal-text').innerText = text;

    let checkoutBtn = document.getElementById('checkout-btn');

    if (isCart) {
        if (!checkoutBtn) {
            checkoutBtn = document.createElement('button');
            checkoutBtn.id = 'checkout-btn';
            checkoutBtn.className = 'close-modal';
            checkoutBtn.style.backgroundColor = '#10b981';
            checkoutBtn.style.marginRight = '10px';
            checkoutBtn.innerText = '🛍️ Buyurtma berish';
            checkoutBtn.onclick = sendOrderToTelegram;
            const modalContent = document.querySelector('.modal-content');
            modalContent.insertBefore(checkoutBtn, modalContent.querySelector('.close-modal'));
        } else {
            checkoutBtn.style.display = 'inline-block';
        }
    } else {
        if (checkoutBtn) {
            checkoutBtn.style.display = 'none';
        }
    }

    document.getElementById('modal').style.display = 'flex';
}

function closeModal() {
    document.getElementById('modal').style.display = 'none';
}

function scrollToSection(sectionId) {
    const el = document.getElementById(sectionId);
    if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
    }
}

// ---------- Telegram'ga Buyurtma Yuborish ----------
async function sendOrderToTelegram() {
    if (cart.length === 0) return;

    let message = `🛒 <b>Yangi Buyurtma!</b>\n\n`;
    cart.forEach((item, index) => {
        message += `${index + 1}. <b>${item.name}</b> — $${item.price.toFixed(2)} x ${item.qty} ta\n`;
    });

    const total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
    message += `\n💰 <b>Jami summa:</b> $${total.toFixed(2)}`;

    try {
        const response = await fetch(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                chat_id: TELEGRAM_CHAT_ID,
                text: message,
                parse_mode: 'HTML'
            })
        });

        if (response.ok) {
            cart = [];
            saveCart();
            updateCartCount();
            showModal('Muvaffaqiyatli! 🎉', 'Buyurtmangiz Telegram botga yuborildi!');
        } else {
            alert('Xatolik! Bot Token yoki Chat ID noto\'g\'ri kiritilgan.');
        }
    } catch (error) {
        alert('Tarmoq xatoligi! Internetni tekshiring.');
    }
}

// ---------- Cart actions ----------
function addToCart(productName, price) {
    const existing = cart.find(item => item.name === productName);
    if (existing) {
        existing.qty += 1;
    } else {
        cart.push({ name: productName, price, qty: 1 });
    }
    saveCart();
    updateCartCount();
    showModal('Added to Cart! 🛒', `${productName} ($${price.toFixed(2)}) has been successfully added to your shopping cart.`);
}

function openCart() {
    if (cart.length === 0) {
        showModal('Your Shopping Cart 🛒', 'Your cart is currently empty.');
        return;
    }

    const lines = cart.map(item => `• ${item.name} — $${item.price.toFixed(2)} x ${item.qty}`);
    const total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);

    const text =
        'Items in your cart:\n\n' +
        lines.join('\n') +
        `\n\nTotal: $${total.toFixed(2)}`;

    showModal('Your Shopping Cart 🛒', text, true);
}

// ---------- Wishlist actions ----------
function addToWishlist(productName) {
    if (!wishlist.includes(productName)) {
        wishlist.push(productName);
        saveWishlist();
        updateWishlistCount();
        showModal('Added to Wishlist! ❤️', `${productName} has been added to your favorite items.`);
    } else {
        showModal('Already in Wishlist! ❤️', `${productName} is already in your wishlist.`);
    }
}

function openWishlist() {
    if (wishlist.length === 0) {
        showModal('Your Wishlist ❤️', 'Your wishlist is currently empty.');
        return;
    }

    const text = 'Your favorite items:\n\n• ' + wishlist.join('\n• ');
    showModal('Your Wishlist ❤️', text);
}

// ---------- Category filter ----------
function filterCategory(categoryName) {
    showModal('Category Filter', `Filtering products for category: ${categoryName.toUpperCase()}`);
}

// ---------- Newsletter ----------
function subscribeNewsletter() {
    const input = document.querySelector('.newsletter-box input[type="email"]');
    const email = input ? input.value.trim() : '';

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        showModal('Invalid Email', 'Please enter a valid email address to subscribe.');
        return;
    }

    showModal('Successfully Subscribed! 🎉', 'Thank you for joining our newsletter. Special gifts are on the way!');

    if (input) input.value = '';
}

// ---------- Global / safety ----------
// Close modal when clicking outside
document.addEventListener('click', function (e) {
    const modal = document.getElementById('modal');
    if (e.target === modal) {
        closeModal();
    }
});

// Close modal with Escape key
document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
        closeModal();
    }
});

// Nav links: smooth scroll + active class
document.querySelectorAll('nav ul li a[href^="#"]').forEach(link => {
    link.addEventListener('click', function (e) {
        const id = this.getAttribute('href').slice(1);
        const target = document.getElementById(id);
        if (target) {
            e.preventDefault();
            scrollToSection(id);

            document.querySelectorAll('nav ul li a').forEach(a => a.classList.remove('active'));
            this.classList.add('active');
        }
    });
});