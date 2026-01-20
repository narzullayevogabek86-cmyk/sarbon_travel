
// Using global variables from db.js

// --- Global State ---
const getStoredTours = () => {
    const customTours = JSON.parse(localStorage.getItem('customTours')) || [];
    return [...tourPackages, ...customTours];
};

let currentPackages = getStoredTours();
const filterState = {
    searchQuery: '',
    priceMax: Infinity,
    sortBy: 'popularity'
};

// --- DOM Elements ---
const heroWrapper = document.getElementById('hero-swiper-wrapper');
const packagesGrid = document.getElementById('packages-grid');
const pkgCountDisplay = document.getElementById('pkg-count');
const searchInput = document.getElementById('package-search');
const priceRangeInput = document.getElementById('price-range');
const priceDisplay = document.getElementById('price-display');
const sortSelect = document.getElementById('sort-select');
const bookingModal = document.getElementById('booking-modal');
const bookingPackageIdInput = document.getElementById('booking-package-id');
const loginModal = document.getElementById('login-modal');
const authBtn = document.getElementById('auth-btn');
const userDropdown = document.getElementById('user-dropdown');
const userMenuContent = document.getElementById('user-menu-content');
const userEmailDisplay = document.getElementById('user-email-display');
const detailsModal = document.getElementById('details-modal');
const detailsTitle = document.getElementById('details-title');
const detailsContent = document.getElementById('details-content');
const detailsLoading = document.getElementById('details-loading');

// --- Initialization ---
function init() {
    renderHeroSlides();
    initHeroSwiper();

    // Initialize filter inputs
    if (priceRangeInput && priceDisplay) {
        const [minPrice, maxPrice] = getPriceRange();
        priceRangeInput.max = maxPrice;
        priceRangeInput.value = maxPrice;
        priceDisplay.textContent = new Intl.NumberFormat('uz-UZ').format(maxPrice) + ' UZS';
        filterState.priceMax = maxPrice;
    }

    renderPackages(currentPackages);
    setupEventListeners();
    checkAuth();
}

// --- Hero Slider ---
function renderHeroSlides() {
    if (!heroWrapper) return; // Guard clause
    heroWrapper.innerHTML = heroSlides.map(slide => `
        <div class="swiper-slide relative w-full h-full">
            <div class="absolute inset-0 bg-cover bg-center bg-no-repeat" style="background-image: url('${slide.imageUrl}')">
                <div class="absolute inset-0 bg-gradient-to-r from-black/60 via-black/40 to-transparent"></div>
            </div>
            <div class="relative h-full flex items-center container-custom">
                <div class="max-w-3xl px-4 sm:px-6 lg:px-8 animate-slide-up">
                    <h1 class="text-3xl md:text-5xl lg:text-7xl font-display font-bold text-white mb-6 leading-tight">${slide.titleUz}</h1>
                    <p class="text-xl md:text-2xl text-white/90 mb-8 font-light">${slide.subtitleUz}</p>
                    <a href="${slide.ctaLink}" class="btn btn-accent btn-lg group">
                        ${slide.ctaTextUz}
                        <span class="ml-2">→</span>
                    </a>
                </div>
            </div>
        </div>
    `).join('');
}

function initHeroSwiper() {
    if (!document.querySelector(".mySwiper")) return; // Guard clause
    new Swiper(".mySwiper", {
        loop: true,
        effect: "fade",
        speed: 1000,
        autoplay: {
            delay: 5000,
            disableOnInteraction: false,
        },
        pagination: {
            el: ".swiper-pagination",
            clickable: true,
        },
        navigation: {
            nextEl: ".swiper-button-next",
            prevEl: ".swiper-button-prev",
        },
    });
}

// --- Packages Rendering ---
// --- Theme Management ---
function initTheme() {
    if (localStorage.getItem('color-theme') === 'dark' || (!('color-theme' in localStorage) && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
        document.documentElement.classList.add('dark');
        document.getElementById('theme-toggle-light-icon')?.classList.remove('hidden');
        document.getElementById('theme-toggle-dark-icon')?.classList.add('hidden');
    } else {
        document.documentElement.classList.remove('dark');
        document.getElementById('theme-toggle-light-icon')?.classList.add('hidden');
        document.getElementById('theme-toggle-dark-icon')?.classList.remove('hidden');
    }
}

window.toggleTheme = function () {
    if (localStorage.getItem('color-theme')) {
        if (localStorage.getItem('color-theme') === 'light') {
            document.documentElement.classList.add('dark');
            localStorage.setItem('color-theme', 'dark');
        } else {
            document.documentElement.classList.remove('dark');
            localStorage.setItem('color-theme', 'light');
        }
    } else {
        if (document.documentElement.classList.contains('dark')) {
            document.documentElement.classList.remove('dark');
            localStorage.setItem('color-theme', 'light');
        } else {
            document.documentElement.classList.add('dark');
            localStorage.setItem('color-theme', 'dark');
        }
    }
    initTheme();
};

document.addEventListener('DOMContentLoaded', initTheme);

function renderPackages(packages) {
    if (!packagesGrid) return;
    if (packages.length === 0) {
        packagesGrid.innerHTML = `
            <div class="col-span-full text-center py-20">
                <div class="text-2xl font-bold text-gray-900 mb-2 dark:text-white">Hech narsa topilmadi</div>
                <p class="text-gray-600 dark:text-gray-400">Qidiruv so'rovingizni o'zgartirib ko'ring.</p>
            </div>
        `;
        if (pkgCountDisplay) pkgCountDisplay.textContent = '0';
        return;
    }

    if (pkgCountDisplay) pkgCountDisplay.textContent = packages.length;
    packagesGrid.innerHTML = packages.map(pkg => `
        <div class="card group flex flex-col h-full overflow-hidden dark:bg-gray-900 dark:border dark:border-gray-800">
            <div class="relative h-64 overflow-hidden cursor-pointer" onclick="window.openDetailsModal('${pkg.id}')">
                <img src="${pkg.imageUrl}" onerror="this.onerror=null;this.src='https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?w=800&q=80';" alt="${pkg.title}" class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110">
                <div class="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors flex items-center justify-center">
                    <span class="opacity-0 group-hover:opacity-100 bg-white/90 backdrop-blur text-gray-900 px-4 py-2 rounded-full font-medium transform translate-y-4 group-hover:translate-y-0 transition-all duration-300">
                        Batafsil
                    </span>
                </div>
                <div class="absolute top-4 right-4 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full text-sm font-semibold text-gray-900">
                    ⭐ ${pkg.rating} (${pkg.reviewCount})
                </div>
            </div>
            <div class="p-6 flex flex-col flex-grow">
                <div class="flex items-center text-sm text-primary-600 font-medium mb-2 dark:text-primary-400">
                    <svg class="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path></svg>
                    ${pkg.city}, ${pkg.country}
                </div>
                <h3 class="text-xl font-bold text-gray-900 mb-2 line-clamp-2 cursor-pointer hover:text-primary-600 transition-colors dark:text-white dark:hover:text-primary-400" onclick="window.openDetailsModal('${pkg.id}')">${pkg.titleUz}</h3>
                <div class="flex items-center text-gray-500 text-sm mb-4 dark:text-gray-400">
                    <svg class="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                    ${pkg.duration} kun
                </div>
                <div class="mt-auto flex items-center justify-between pt-4 border-t border-gray-100 dark:border-gray-800">
                    <div>
                        <span class="text-gray-400 text-sm line-through block">${new Intl.NumberFormat('uz-UZ').format(pkg.originalPrice || pkg.price * 1.2)} UZS</span>
                        <span class="text-2xl font-bold text-primary-600 dark:text-primary-400">${new Intl.NumberFormat('uz-UZ').format(pkg.price)}</span>
                        <span class="text-xs text-gray-500 dark:text-gray-400">UZS</span>
                    </div>
                    <button onclick="window.openBookingModal('${pkg.id}')" class="btn btn-primary btn-sm">Bron qilish</button>
                </div>
            </div>
        </div>
    `).join('');
}

// --- Filter Logic ---
function setupEventListeners() {
    if (searchInput) searchInput.addEventListener('input', (e) => {
        filterState.searchQuery = e.target.value.toLowerCase();
        applyFilters();
    });

    if (priceRangeInput) priceRangeInput.addEventListener('input', (e) => {
        const val = parseInt(e.target.value);
        filterState.priceMax = val;
        if (priceDisplay) priceDisplay.textContent = new Intl.NumberFormat('uz-UZ').format(val) + ' UZS';
        applyFilters();
    });

    if (sortSelect) sortSelect.addEventListener('change', (e) => {
        filterState.sortBy = e.target.value;
        applyFilters();
    });
}

function applyFilters() {
    let result = getStoredTours().filter(pkg => {
        const matchesSearch = pkg.titleUz.toLowerCase().includes(filterState.searchQuery) ||
            pkg.city.toLowerCase().includes(filterState.searchQuery) ||
            pkg.country.toLowerCase().includes(filterState.searchQuery);
        const matchesPrice = pkg.price <= filterState.priceMax;

        return matchesSearch && matchesPrice;
    });

    // Sorting
    if (filterState.sortBy === 'price-asc') result.sort((a, b) => a.price - b.price);
    else if (filterState.sortBy === 'price-desc') result.sort((a, b) => b.price - a.price);
    else if (filterState.sortBy === 'duration') result.sort((a, b) => a.duration - b.duration);
    else if (filterState.sortBy === 'popularity') result.sort((a, b) => b.reviewCount - a.reviewCount);

    renderPackages(result);
}

// --- Global helper to reset filters ---
window.resetFilters = () => {
    searchInput.value = '';
    const [min, max] = getPriceRange();
    priceRangeInput.value = max;
    priceDisplay.textContent = new Intl.NumberFormat('uz-UZ').format(max) + ' UZS';
    sortSelect.value = 'popularity';

    filterState.searchQuery = '';
    filterState.priceMax = max;
    filterState.sortBy = 'popularity';

    renderPackages(getStoredTours());
};

// --- Booking Modal Logic ---
// --- Booking Modal Logic ---

// Global variable to track current booking context
let currentBookingState = {
    basePrice: 0,
    transferPrice: 0,
    insurancePrice: 0,
    guests: 1
};

window.openBookingModal = (pkgId) => {
    const modal = document.getElementById('booking-modal');
    if (!modal) return;

    // Get Item Details
    const item = pkgId ? window.findItemById(pkgId) : null;
    if (!item) {
        console.error("Item not found for id:", pkgId);
        return;
    }

    // Set prices from DB or defaults
    const transferPrice = (item.addOns && item.addOns.transfer && item.addOns.transfer.price)
        ? item.addOns.transfer.price
        : (item.addOns && item.addOns.transfer ? 200000 : 0); // 0 if not available? User said "expensive", so maybe 0 if not defined. Stick to DB or safe default.

    const insurancePrice = (item.addOns && item.addOns.insurance && item.addOns.insurance.price)
        ? item.addOns.insurance.price
        : (item.addOns && item.addOns.insurance ? 150000 : 0);

    // Update state
    currentBookingState = {
        basePrice: item.price || 0,
        transferPrice: transferPrice,
        insurancePrice: insurancePrice,
        guests: 1
    };

    // Construct Modal HTML with Glass Design (Dark/Premium)
    const formattedPrice = new Intl.NumberFormat('uz-UZ').format(item.price);
    const formattedTransfer = new Intl.NumberFormat('uz-UZ').format(transferPrice);
    const formattedInsurance = new Intl.NumberFormat('uz-UZ').format(insurancePrice);

    modal.innerHTML = `
        <div class="absolute inset-0 bg-black/60 backdrop-blur-sm" onclick="closeBookingModal()"></div>
        <div class="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-full max-w-lg p-4">
            <div class="relative bg-white/10 backdrop-blur-md border border-white/20 rounded-3xl p-8 shadow-2xl overflow-y-auto max-h-[90vh]">
                
                <!-- Close Button -->
                <button onclick="closeBookingModal()" class="absolute top-4 right-4 text-white/70 hover:text-white mb-4">
                    <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
                    </svg>
                </button>

                <!-- Title & Summary -->
                <h3 class="text-2xl font-bold text-white mb-6 font-display">Bron qilish</h3>
                
                <div class="flex gap-4 items-start mb-6 p-4 bg-white/5 rounded-xl border border-white/10">
                    <div class="w-20 h-20 rounded-lg overflow-hidden flex-shrink-0">
                        <img src="${item.imageUrl}" class="w-full h-full object-cover">
                    </div>
                    <div>
                        <h4 class="font-bold text-white text-lg leading-tight">${item.titleUz || item.title}</h4>
                        <div class="text-primary-400 font-bold mt-1">${formattedPrice} UZS</div>
                    </div>
                </div>

                <!-- Form -->
                <form onsubmit="handleBookingSubmit(event)" class="space-y-5">
                    <input type="hidden" id="booking-package-id" value="${pkgId}">
                    
                    <div class="space-y-1">
                        <label class="text-white/80 text-sm ml-1">Ism familiyangiz</label>
                        <input type="text" required 
                            class="w-full bg-transparent border-b border-white/30 py-2 px-1 text-white placeholder-white/30 focus:outline-none focus:border-white transition-colors"
                            placeholder="Abdulla Qodiriy">
                    </div>

                    <div class="space-y-1">
                        <label class="text-white/80 text-sm ml-1">Telefon raqam</label>
                        <input type="tel" required 
                            class="w-full bg-transparent border-b border-white/30 py-2 px-1 text-white placeholder-white/30 focus:outline-none focus:border-white transition-colors"
                            placeholder="+998 90 123 45 67">
                    </div>

                    <div class="space-y-1">
                        <label class="text-white/80 text-sm ml-1">Mehmonlar soni</label>
                        <input type="number" min="1" value="1" id="guest-count" onchange="updateBookingTotal(this.value)"
                            class="w-full bg-transparent border-b border-white/30 py-2 px-1 text-white placeholder-white/30 focus:outline-none focus:border-white transition-colors">
                    </div>

                    <!-- Add-ons -->
                    <div class="space-y-3 mt-4">
                        <p class="text-white font-bold text-sm">Qo'shimcha xizmatlar</p>
                        
                        ${item.addOns && item.addOns.transfer && item.addOns.transfer.available ? `
                        <label class="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/10 cursor-pointer hover:bg-white/10 transition-colors">
                            <div class="flex items-center">
                                <input type="checkbox" id="addon-transfer" onchange="updateBookingTotal()" class="w-5 h-5 rounded border-gray-300 text-primary-600 focus:ring-primary-500 bg-white/80">
                                <div class="ml-3">
                                    <div class="text-white font-medium">Transfer xizmati</div>
                                    <div class="text-white/50 text-xs">Aeroportdan kutib olish</div>
                                </div>
                            </div>
                            <div class="text-primary-300 font-bold text-sm">+${formattedTransfer}</div>
                        </label>` : ''}

                        ${item.addOns && item.addOns.insurance && item.addOns.insurance.available ? `
                        <label class="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/10 cursor-pointer hover:bg-white/10 transition-colors">
                            <div class="flex items-center">
                                <input type="checkbox" id="addon-insurance" onchange="updateBookingTotal()" class="w-5 h-5 rounded border-gray-300 text-primary-600 focus:ring-primary-500 bg-white/80">
                                <div class="ml-3">
                                    <div class="text-white font-medium">Sayohat sug'urtasi</div>
                                    <div class="text-white/50 text-xs">Tibbiy sug'urta</div>
                                </div>
                            </div>
                            <div class="text-primary-300 font-bold text-sm">+${formattedInsurance}</div>
                        </label>` : ''}
                    </div>

                    <!-- Total Price -->
                    <div class="pt-4 mt-6 border-t border-white/10 flex justify-between items-center">
                        <span class="text-white/80">Jami summa:</span>
                        <span id="total-price-display" class="text-2xl font-bold text-white">${formattedPrice} UZS</span>
                    </div>

                    <button type="submit" 
                        class="w-full bg-white text-gray-900 font-bold py-4 rounded-xl hover:bg-gray-100 transition-all transform hover:-translate-y-0.5 shadow-lg mt-4 text-lg">
                        Bron qilish
                    </button>
                </form>
            </div>
        </div>
    `;

    modal.classList.remove('hidden');
    modal.style.display = 'block';
    document.body.style.overflow = 'hidden';
};

window.closeBookingModal = () => {
    const modal = document.getElementById('booking-modal');
    if (modal) {
        modal.classList.add('hidden');
        modal.style.display = 'none';
        document.body.style.overflow = '';
    }
};

window.updateBookingTotal = (guestsVal) => {
    // If guestsVal is passed (from input onchange), update state
    if (guestsVal) currentBookingState.guests = parseInt(guestsVal) || 1;
    // Else check DOM (fallback)
    else {
        const guestInput = document.getElementById('guest-count');
        if (guestInput) currentBookingState.guests = parseInt(guestInput.value) || 1;
    }

    let total = currentBookingState.basePrice * currentBookingState.guests;

    const transferCheck = document.getElementById('addon-transfer');
    if (transferCheck && transferCheck.checked) {
        // Assume transfer is per group (once) or per person? 
        // Usually transfer price given in DB (200k-300k) is likely per car. 
        // But for simplicity/logic let's assume it's additive per booking instance (flat fee).
        // If the user wants per person logic, they should specify. 
        // Given 300,000 UZS, it's likely a taxi ride. So flat fee makes sense.
        // Wait, earlier code had no logic. 
        // Let's add it as a flat fee.
        total += currentBookingState.transferPrice;
    }

    const insuranceCheck = document.getElementById('addon-insurance');
    if (insuranceCheck && insuranceCheck.checked) {
        // Insurance is definitely per person.
        total += (currentBookingState.insurancePrice * currentBookingState.guests);
    }

    const priceDisplay = document.getElementById('total-price-display');
    if (priceDisplay) {
        priceDisplay.innerText = new Intl.NumberFormat('uz-UZ').format(total) + ' UZS';
    }
};

window.handleBookingSubmit = (e) => {
    e.preventDefault();
    const btn = e.target.querySelector('button[type="submit"]');
    const originalText = btn.innerText;
    const form = e.target;

    btn.disabled = true;
    btn.innerText = 'Yuborilmoqda...';

    setTimeout(() => {
        const pkgId = document.getElementById('booking-package-id').value;
        const name = form.querySelector('input[type="text"]').value;
        const phone = form.querySelector('input[type="tel"]').value;
        const guests = document.getElementById('guest-count').value || '1';

        const transferCheck = document.getElementById('addon-transfer');
        const insuranceCheck = document.getElementById('addon-insurance');

        // Determine item details
        let pkg = window.findItemById ? window.findItemById(pkgId) : null;
        const pkgName = pkg ? (pkg.titleUz || pkg.title) : 'Noma\'lum xizmat';

        const newBooking = {
            id: 'bk-' + Date.now(),
            date: new Date().toISOString(),
            status: 'new',
            customerName: name,
            customerPhone: phone,
            guests: guests,
            tourName: pkgName,
            tourId: pkgId,
            type: pkg ? (pkg.type || 'tour') : 'other',
            addOns: {
                transfer: transferCheck ? transferCheck.checked : false,
                insurance: insuranceCheck ? insuranceCheck.checked : false
            },
            totalPrice: document.getElementById('total-price-display').innerText
        };

        // Save to LocalStorage
        const bookings = JSON.parse(localStorage.getItem('allBookings')) || [];
        bookings.unshift(newBooking);
        localStorage.setItem('allBookings', JSON.stringify(bookings));

        // Alert
        alert("Buyurtmangiz qabul qilindi! Admin panelda ko'rishingiz mumkin.");

        window.closeBookingModal();
        btn.disabled = false;
        btn.innerText = originalText;
    }, 1000);
};

// --- Login Modal Logic ---
window.checkAuth = () => {
    const user = localStorage.getItem('currentUser');
    const userEmail = localStorage.getItem('currentUserEmail');
    const userRole = localStorage.getItem('userRole');
    const iconContainer = document.getElementById('user-icon-container');

    if (user) {
        if (authBtn) authBtn.classList.add('hidden');
        if (userDropdown) userDropdown.classList.remove('hidden');
        if (userEmail && userEmailDisplay) {
            userEmailDisplay.innerText = userEmail;
        } else if (userEmailDisplay) {
            userEmailDisplay.innerText = user; // Fallback to name if email not present
        }

        if (iconContainer) {
            if (userRole === 'admin') {
                iconContainer.innerHTML = '<span class="font-bold text-sm text-primary-700">Admin</span>';
                iconContainer.classList.remove('w-10', 'rounded-full');
                iconContainer.classList.add('px-3', 'rounded-lg', 'w-auto');
            } else {
                iconContainer.innerHTML = `
                    <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path>
                    </svg>
                `;
                iconContainer.classList.add('w-10', 'rounded-full');
                iconContainer.classList.remove('px-3', 'rounded-lg', 'w-auto');
            }
        }
    } else {
        if (authBtn) authBtn.classList.remove('hidden');
        if (userDropdown) userDropdown.classList.add('hidden');
    }
};

window.toggleUserMenu = () => {
    if (localStorage.getItem('userRole') === 'admin') {
        window.location.href = 'admin/index.html';
    } else {
        if (userMenuContent) userMenuContent.classList.toggle('hidden');
    }
};

// Close dropdown when clicking outside
document.addEventListener('click', (e) => {
    if (userDropdown && userMenuContent && !userDropdown.contains(e.target)) {
        userMenuContent.classList.add('hidden');
    }
});

window.logout = () => {
    if (true) { // confirm removed as per request
        localStorage.removeItem('currentUser');
        localStorage.removeItem('currentUserEmail');
        localStorage.removeItem('userRole'); // Clear role
        checkAuth();
        if (userMenuContent) userMenuContent.classList.add('hidden'); // Close menu
    }
};

window.openLoginModal = () => {
    loginModal.classList.remove('hidden');
    loginModal.style.display = 'block';
    document.body.style.overflow = 'hidden';
};

window.closeLoginModal = () => {
    loginModal.classList.add('hidden');
    loginModal.style.display = 'none';
    document.body.style.overflow = '';
};

window.handleLoginSubmit = (e) => {
    e.preventDefault();
    const btn = e.target.querySelector('button[type="submit"]');
    const originalText = btn.innerText;

    btn.disabled = true;
    btn.innerText = 'Kirish...';

    setTimeout(() => {
        setTimeout(() => {
            const username = e.target.querySelector('input[type="text"]').value;
            const password = e.target.querySelector('input[type="password"]').value;
            const errorMsg = document.getElementById('login-error-msg');

            // Reset error
            if (errorMsg) errorMsg.classList.add('hidden');

            if (username.toLowerCase() === 'admin' && password === '123456') { // Password check added
                localStorage.setItem('userRole', 'admin');
                localStorage.setItem('userLoggedIn', 'true');
                localStorage.setItem('userName', 'Admin');
                localStorage.setItem('currentUser', 'Admin');
                localStorage.setItem('currentUserEmail', 'admin@sarbon.uz');

                console.log("Admin paneliga xush kelibsiz!");
                window.location.href = 'admin/index.html';
            } else if (username.toLowerCase() === 'admin') {
                if (errorMsg) {
                    errorMsg.innerText = "Admin paroli noto'g'ri!";
                    errorMsg.classList.remove('hidden');

                    // Shake animation
                    const formDiv = document.querySelector('#login-modal > div > div');
                    formDiv.classList.add('animate-pulse'); // Simple visual feedback
                    setTimeout(() => formDiv.classList.remove('animate-pulse'), 500);
                }
                btn.disabled = false;
                btn.innerText = originalText;
                return;
            } else {
                // Normal user login logic (can keep or leave as is)
                localStorage.removeItem('userRole');
                localStorage.setItem('currentUser', username);
                localStorage.setItem('currentUserEmail', username + '@mail.uz');

                console.log("Xush kelibsiz, " + username + "!");
                checkAuth();
                window.closeLoginModal();
                e.target.reset();
            }

            btn.disabled = false;
            btn.innerText = originalText;
        }, 1000);
    }, 1000);
};

window.handleRegisterSubmit = (e) => {
    e.preventDefault();
    const btn = e.target.querySelector('button[type="submit"]');
    const originalText = btn.innerText;

    btn.disabled = true;
    btn.innerText = 'Ro\'yxatdan o\'tilmoqda...';

    setTimeout(() => {
        setTimeout(() => {
            const name = e.target.querySelector('input[type="text"]').value;
            const email = e.target.querySelector('input[type="email"]').value;

            localStorage.setItem('currentUser', name);
            localStorage.setItem('currentUserEmail', email);

            console.log("Muvaffaqiyatli ro'yxatdan o'tdingiz! Xush kelibsiz.");
            checkAuth();
            window.closeLoginModal();
            e.target.reset();
            btn.disabled = false;
            btn.innerText = originalText;
        }, 1000);
    }, 1000);
};

window.toggleAuthMode = (mode) => {
    const loginForm = document.getElementById('login-form-content');
    const registerForm = document.getElementById('register-form-content');

    if (mode === 'register') {
        loginForm.classList.add('hidden');
        registerForm.classList.remove('hidden');
    } else {
        registerForm.classList.add('hidden');
        loginForm.classList.remove('hidden');
    }
};

// --- AI Details Modal Logic ---
const API_KEY = 'AIzaSyCMYpbo80ftxzgYo9dbbs4qguKEuqvNbQI';
const API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent';

window.openDetailsModal = async (pkgId) => {
    // Show Modal
    detailsModal.classList.remove('hidden');
    detailsModal.style.display = 'block';

    // Reset State
    detailsLoading.classList.remove('hidden');
    detailsContent.classList.add('hidden');
    document.body.style.overflow = 'hidden';

    // Find Package
    let pkg = null;
    if (window.findItemById) {
        pkg = window.findItemById(pkgId);
    } else if (window.getAllItems) {
        pkg = window.getAllItems().find(p => String(p.id) === String(pkgId));
    }

    if (!pkg && typeof currentPackages !== 'undefined') {
        pkg = currentPackages.find(p => String(p.id) === String(pkgId));
    }

    if (!pkg) {
        closeDetailsModal();
        return;
    }

    detailsTitle.innerText = pkg.titleUz;

    // Call AI
    try {
        const prompt = `
            Siz "Sarbon Travel" kompaniyasining AI yordamchisisiz. 
            Mijozga quyidagi sayohat turi haqida qiziqarli, jozibali va batafsil ma'lumot berishingiz kerak.
            Sayohatni sotib olishga undaydigan uslubda yozing.
            
            Ma'lumotlar:
            Nomi: ${pkg.titleUz}
            Shahar: ${pkg.city}
            Davlat: ${pkg.country}
            Narxi: ${new Intl.NumberFormat('uz-UZ').format(pkg.price)} SO'M
            Davomiyligi: ${pkg.duration} kun
            
            Qo'shimcha ma'lumot (agar bo'lsa): ${pkg.descriptionUz}
            
            Ushbu ma'lumotlardan foydalanib, 2-3 ta abzasdan iborat chiroyli reklama matni yozing. 
            Matn ichida emoji lardan foydalaning.
        `;

        const response = await fetch(`${API_URL}?key=${API_KEY}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                contents: [{ parts: [{ text: prompt }] }]
            })
        });

        if (!response.ok) throw new Error('API Error');

        const data = await response.json();
        const aiText = data.candidates[0].content.parts[0].text;

        // Display Content
        // Convert newlines to breaks and simple formatting
        detailsContent.innerHTML = aiText.replace(/\n/g, '<br>').replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');

        detailsLoading.classList.add('hidden');
        detailsContent.classList.remove('hidden');

    } catch (e) {
        console.error(e);
        // Fallback if AI fails: Show static data nicely without error text
        detailsContent.innerHTML = `
            <p class="text-lg">${pkg.descriptionUz}</p>
            <div class="mt-6 p-4 bg-white/10 rounded-xl">
                <h4 class="font-bold text-xl mb-3 border-b border-white/20 pb-2">Diqqatga sazovor joylar:</h4>
                <ul class="space-y-2">
                    ${pkg.highlightsUz.map(h => `<li class="flex items-center"><span class="mr-2">✨</span> ${h}</li>`).join('')}
                </ul>
            </div>
            <div class="mt-4 p-4 bg-white/5 rounded-xl flex items-center justify-between">
                <div>
                    <span class="block text-sm text-white/60">Davomiyligi</span>
                    <span class="font-bold text-lg">${pkg.duration} kun</span>
                </div>
                <div>
                    <span class="block text-sm text-white/60">Narxi</span>
                    <span class="font-bold text-lg text-green-300">${new Intl.NumberFormat('uz-UZ').format(pkg.price)} SO'M</span>
                </div>
            </div>
        `;
        detailsLoading.classList.add('hidden');
        detailsContent.classList.remove('hidden');
    }
};

window.closeDetailsModal = () => {
    detailsModal.classList.add('hidden');
    detailsModal.style.display = 'none';
    document.body.style.overflow = '';
};

// Start
init();

// --- GENERIC HELPER FOR SUB-PAGES ---
window.getAllItems = () => {
    // Combine all data sources from db.js (assuming they are globally available)
    const tours = getStoredTours();
    const flights = (typeof flightOffers !== 'undefined') ? flightOffers : [];
    const hotels = (typeof hotelOffers !== 'undefined') ? hotelOffers : [];
    const visas = (typeof visaServices !== 'undefined') ? visaServices : [];
    const insurance = (typeof insurancePackages !== 'undefined') ? insurancePackages : [];
    const transfers = (typeof transferServices !== 'undefined') ? transferServices : [];

    return [...tours, ...flights, ...hotels, ...visas, ...insurance, ...transfers];
};

window.findItemById = (id) => {
    return window.getAllItems().find(item => String(item.id) === String(id));
};

window.renderItems = (containerId, items) => {
    const container = document.getElementById(containerId);
    if (!container) return;

    if (items.length === 0) {
        container.innerHTML = `
            <div class="col-span-full text-center py-20">
                <div class="text-2xl font-bold text-gray-900 mb-2 dark:text-white">Hech narsa topilmadi</div>
            </div>
        `;
        return;
    }

    container.innerHTML = items.map(item => `
        <div class="card group flex flex-col h-full overflow-hidden dark:bg-gray-900 dark:border dark:border-gray-800">
            <div class="relative h-64 overflow-hidden cursor-pointer" onclick="window.openDetailsModal('${item.id}')">
                <img src="${item.imageUrl}" onerror="this.onerror=null;this.src='https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?w=800&q=80';" alt="${item.titleUz || item.title}" class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110">
                <div class="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors flex items-center justify-center">
                    <span class="opacity-0 group-hover:opacity-100 bg-white/90 backdrop-blur text-gray-900 px-4 py-2 rounded-full font-medium transform translate-y-4 group-hover:translate-y-0 transition-all duration-300">
                        Batafsil
                    </span>
                </div>
            </div>
            <div class="p-6 flex flex-col flex-grow">
                ${item.type === 'flight' ? `
                    <div class="flex items-center text-sm text-primary-600 font-medium mb-2 dark:text-primary-400">
                        ✈️ ${item.airline}
                    </div>
                ` : item.type === 'hotel' ? `
                     <div class="flex items-center text-sm text-primary-600 font-medium mb-2 dark:text-primary-400">
                         🏨 ${item.location} (${item.stars}★)
                     </div>
                ` : ''}
                
                <h3 class="text-xl font-bold text-gray-900 mb-2 line-clamp-2 cursor-pointer hover:text-primary-600 transition-colors dark:text-white dark:hover:text-primary-400" onclick="window.openDetailsModal('${item.id}')">${item.titleUz || item.title}</h3>
                
                ${item.duration ? `
                    <div class="flex items-center text-gray-500 text-sm mb-4 dark:text-gray-400">
                        <svg class="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                        ${item.duration} ${typeof item.duration === 'number' ? 'kun' : ''}
                    </div>
                ` : ''}
                 
                 ${item.highlightsUz ? `
                    <div class="mb-4">
                        <ul class="text-sm text-gray-600 dark:text-gray-400 list-disc list-inside">
                            ${item.highlightsUz.slice(0, 2).map(h => `<li>${h}</li>`).join('')}
                        </ul>
                    </div>
                 ` : ''}

                <div class="mt-auto flex items-center justify-between pt-4 border-t border-gray-100 dark:border-gray-800">
                    <div>
                        <span class="text-2xl font-bold text-primary-600 dark:text-primary-400">${new Intl.NumberFormat('uz-UZ').format(item.price)}</span>
                        <span class="text-xs text-gray-500 dark:text-gray-400">UZS</span>
                    </div>
                    <button onclick="window.openBookingModal('${item.id}')" class="btn btn-primary btn-sm">Bron qilish</button>
                </div>
            </div>
        </div>
    `).join('');
};

// --- Updated Booking Submit to use getAllItems ---
window.handleBookingSubmit = (e) => {
    e.preventDefault();
    const btn = e.target.querySelector('button[type="submit"]');
    const originalText = btn.innerText;
    const form = e.target;

    btn.disabled = true;
    btn.innerText = 'Yuborilmoqda...';

    setTimeout(() => {
        // Create Booking Object
        const name = form.querySelector('input[type="text"]').value;
        const phone = form.querySelector('input[type="tel"]').value;
        const guests = form.querySelector('input[type="number"]').value;
        const pkgId = document.getElementById('booking-package-id').value;

        // Find package details from ALL items
        const pkg = window.findItemById(pkgId);
        const pkgName = pkg ? (pkg.titleUz || pkg.title) : 'Noma\'lum xizmat';
        const type = pkg ? (pkg.type || 'tour') : 'other';

        const newBooking = {
            id: 'bk-' + Date.now(),
            date: new Date().toISOString(),
            status: 'new', // new, confirmed, cancelled
            customerName: name,
            customerPhone: phone,
            guests: guests,
            tourName: pkgName, // Keeping key as 'tourName' for compatibility, but stores any service name
            tourId: pkgId,
            type: type,
            addOns: {
                transfer: form.querySelector('input[name="addon_transfer"]')?.checked || false,
                insurance: form.querySelector('input[name="addon_insurance"]')?.checked || false
            }
        };

        // Save to LocalStorage
        const bookings = JSON.parse(localStorage.getItem('allBookings')) || [];
        bookings.unshift(newBooking); // Add to top
        localStorage.setItem('allBookings', JSON.stringify(bookings));

        console.log("Buyurtmangiz muvaffaqiyatli qabul qilindi! Tez orada siz bilan bog'lanamiz.");
        window.closeBookingModal();
        e.target.reset();
        btn.disabled = false;
        btn.innerText = originalText;
    }, 1000);
};

// --- Updated Open Details to use getAllItems ---
window.openDetailsModal = async (pkgId) => {
    // Show Modal
    if (detailsModal) {
        detailsModal.classList.remove('hidden');
        detailsModal.style.display = 'block';
    }

    // Reset State
    if (detailsLoading) detailsLoading.classList.remove('hidden');
    if (detailsContent) detailsContent.classList.add('hidden');
    document.body.style.overflow = 'hidden';

    // Find Item from ALL items
    const pkg = window.findItemById(pkgId);
    if (!pkg) {
        window.closeDetailsModal();
        return;
    }

    if (detailsTitle) detailsTitle.innerText = pkg.titleUz || pkg.title;

    // Call AI
    try {
        const itemType = pkg.type === 'flight' ? 'Aviachipta' :
            pkg.type === 'hotel' ? 'Mehmonxona' :
                pkg.type === 'visa' ? 'Viza xizmati' :
                    pkg.type === 'insurance' ? 'Sayohat sug\'urtasi' :
                        pkg.type === 'transfer' ? 'Transfer xizmati' : 'Tur paketi';

        const prompt = `
            Siz "Sarbon Travel" kompaniyasining AI yordamchisisiz. 
            Mijozga quyidagi ${itemType} haqida qiziqarli, jozibali va batafsil ma'lumot berishingiz kerak.
            Sotib olishga undaydigan uslubda yozing.
            
            Ma'lumotlar:
            Nomi: ${pkg.titleUz || pkg.title}
            Narxi: ${new Intl.NumberFormat('uz-UZ').format(pkg.price)} SO'M
            ${pkg.city ? `Shahar: ${pkg.city}` : ''}
            ${pkg.duration ? `Davomiyligi: ${pkg.duration} ${typeof pkg.duration === 'number' ? 'kun' : ''}` : ''}
            ${pkg.airline ? `Aviakompaniya: ${pkg.airline}` : ''}
            ${pkg.stars ? `Yulduzlar: ${pkg.stars}*` : ''}
            
            Qo'shimcha ma'lumot: ${pkg.descriptionUz || ''}
            
            Ushbu ma'lumotlardan foydalanib, 2-3 ta abzasdan iborat chiroyli reklama matni yozing. 
            Matn ichida emoji lardan foydalaning.
        `;

        const response = await fetch(`${API_URL}?key=${API_KEY}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                contents: [{ parts: [{ text: prompt }] }]
            })
        });

        if (!response.ok) throw new Error('API Error');

        const data = await response.json();
        const aiText = data.candidates[0].content.parts[0].text;

        if (detailsContent) {
            detailsContent.innerHTML = aiText.replace(/\n/g, '<br>').replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
            detailsLoading.classList.add('hidden');
            detailsContent.classList.remove('hidden');
        }

    } catch (e) {
        console.error(e);
        // Fallback
        if (detailsContent) {
            detailsContent.innerHTML = `
                <p class="text-lg">${pkg.descriptionUz || ''}</p>
                <div class="mt-6 p-4 bg-white/10 rounded-xl">
                    <h4 class="font-bold text-xl mb-3 border-b border-white/20 pb-2">Xususiyatlari:</h4>
                    <ul class="space-y-2">
                        ${(pkg.highlightsUz || []).map(h => `<li class="flex items-center"><span class="mr-2">✨</span> ${h}</li>`).join('')}
                    </ul>
                </div>
                <div class="mt-4 p-4 bg-white/5 rounded-xl flex items-center justify-between">
                     <div>
                        <span class="block text-sm text-white/60">Xizmat turi</span>
                        <span class="font-bold text-lg capitalize">${pkg.type || 'Tur'}</span>
                    </div>
                    <div>
                        <span class="block text-sm text-white/60">Narxi</span>
                        <span class="font-bold text-lg text-green-300">${new Intl.NumberFormat('uz-UZ').format(pkg.price)} SO'M</span>
                    </div>
                </div>
            `;
            detailsLoading.classList.add('hidden');
            detailsContent.classList.remove('hidden');
        }
    }
};

// --- Mobile Menu Logic ---
window.toggleMobileMenu = () => {
    const menu = document.getElementById('mobile-menu');
    if (menu) {
        if (menu.classList.contains('translate-x-full')) {
            menu.classList.remove('translate-x-full');
            document.body.style.overflow = 'hidden';

            // Sync theme icons in mobile menu
            const isDark = document.documentElement.classList.contains('dark');
            const sun = document.getElementById('mobile-theme-sun');
            const moon = document.getElementById('mobile-theme-moon');
            if (sun && moon) {
                if (isDark) {
                    sun.classList.remove('hidden');
                    moon.classList.add('hidden');
                } else {
                    sun.classList.add('hidden');
                    moon.classList.remove('hidden');
                }
            }
        } else {
            menu.classList.add('translate-x-full');
            document.body.style.overflow = '';
        }
    }
};
