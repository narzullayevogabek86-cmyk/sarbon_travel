// Admin Authentication Logic
// Check Admin Auth
if (localStorage.getItem('userRole') !== 'admin') {
    window.location.href = '../index.html';
}

function logoutAdmin() {
    // Clear Admin Session
    localStorage.removeItem('userLoggedIn');
    localStorage.removeItem('userRole');
    localStorage.removeItem('userName');

    // Clear Main Site Session (to ensure full logout)
    localStorage.removeItem('currentUser');
    localStorage.removeItem('currentUserEmail');

    window.location.href = '../index.html';
}

let editingTourId = null;

async function handleTourSubmit(e) {
    e.preventDefault();

    const imageInput = document.getElementById('imageInput');
    const imageUrlInput = document.getElementById('imageUrl');
    let finalImageUrl = imageUrlInput.value;

    // Handle File Upload
    if (imageInput.files && imageInput.files[0]) {
        try {
            finalImageUrl = await resizeImage(imageInput.files[0]);
        } catch (err) {
            console.error("Rasmni qayta ishlashda xatolik bo'ldi.");
            console.error(err);
            return;
        }
    }

    if (!finalImageUrl) {
        console.warn("Iltimos, rasm yuklang yoki URL manzilini kiriting!");
        return;
    }

    const titleVal = document.getElementById('titleUz').value;
    const cityVal = document.getElementById('city').value;
    const countryVal = document.getElementById('country').value;
    const priceVal = parseInt(document.getElementById('price').value);
    const durationVal = parseInt(document.getElementById('duration').value);

    // Get existing custom tours
    let customTours = JSON.parse(localStorage.getItem('customTours')) || [];

    if (editingTourId) {
        // UPDATE EXISTING TOUR
        const tourIndex = customTours.findIndex(t => String(t.id) === String(editingTourId));
        if (tourIndex > -1) {
            customTours[tourIndex] = {
                ...customTours[tourIndex],
                title: titleVal,
                titleUz: titleVal,
                city: cityVal,
                country: countryVal,
                price: priceVal,
                originalPrice: priceVal * 1.2,
                duration: durationVal,
                imageUrl: finalImageUrl,
                images: [finalImageUrl]
            };
            console.log('Tur muvaffaqiyatli yangilandi!');
        }
        editingTourId = null;
        document.getElementById('submit-btn').innerText = "+ Turni Saqlash";
        document.getElementById('form-title').innerText = "Yangi Tur Qo'shish";
    } else {
        // CREATE NEW TOUR
        const newTour = {
            id: 'pkg-' + Date.now(),
            title: titleVal,
            titleUz: titleVal,
            city: cityVal,
            country: countryVal,
            price: priceVal,
            originalPrice: priceVal * 1.2,
            duration: durationVal,
            imageUrl: finalImageUrl,
            images: [finalImageUrl],
            rating: 5.0,
            reviewCount: 0,
            description: 'Yangi qo\'shilgan maxsus tur paketi.',
            descriptionUz: 'Yangi qo\'shilgan maxsus tur paketi.',
            availability: 'available',
            highlights: [],
            highlightsUz: [],
            itinerary: [],
            includedServices: {
                flight: true,
                hotel: true,
                meals: true,
                transport: true
            }
        };
        customTours.push(newTour);
        console.log('Tur muvaffaqiyatli qo\'shildi!');
    }

    try {
        // Save back
        localStorage.setItem('customTours', JSON.stringify(customTours));
        console.log('Tur muvaffaqiyatli saqlandi!');
    } catch (e) {
        if (e.name === 'QuotaExceededError' || e.code === 22) {
            console.error("Diqqat: Xotira to'lib qoldi! Iltimos, ba'zi eskroq turlarni o'chiring yoki kichikroq rasm yuklang.");
        } else {
            console.error("Saqlashda xatolik: " + e.message);
        }
        console.error(e);
        return; // Don't reset if failed
    }

    e.target.reset();
    document.getElementById('imageInput').value = "";
    renderAdminTours();
}

function renderAdminTours() {
    const listBody = document.getElementById('admin-tours-list');
    const noToursMsg = document.getElementById('no-tours-msg');
    const customTours = JSON.parse(localStorage.getItem('customTours')) || [];

    if (customTours.length === 0) {
        listBody.innerHTML = '';
        noToursMsg.classList.remove('hidden');
        return;
    }

    noToursMsg.classList.add('hidden');
    listBody.innerHTML = customTours.map((tour, index) => `
        <tr class="hover:bg-gray-50 transition-colors">
            <td class="p-3">
                <img src="${tour.imageUrl}" alt="${tour.titleUz}" class="w-16 h-12 object-cover rounded-md border border-gray-200">
            </td>
            <td class="p-3">
                <div class="font-medium text-gray-900">${tour.titleUz}</div>
                <div class="text-xs text-gray-500">${tour.city}, ${tour.country}</div>
            </td>
            <td class="p-3 font-mono text-sm text-gray-600">
                ${new Intl.NumberFormat('uz-UZ').format(tour.price)} UZS
            </td>
            <td class="p-3">
                <button onclick="editTour('${tour.id}')" class="text-blue-500 hover:text-blue-700 bg-blue-50 hover:bg-blue-100 p-2 rounded-lg transition-colors mr-2" title="Tahrirlash">
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path>
                    </svg>
                </button>
                <button onclick="deleteTour('${tour.id}')" class="text-red-500 hover:text-red-700 bg-red-50 hover:bg-red-100 p-2 rounded-lg transition-colors" title="O'chirish">
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path>
                    </svg>
                </button>
            </td>
        </tr>
    `).join('');
}

function editTour(tourId) {
    const customTours = JSON.parse(localStorage.getItem('customTours')) || [];
    const tour = customTours.find(t => String(t.id) === String(tourId));

    if (!tour) return;

    // Populate Form
    document.getElementById('titleUz').value = tour.titleUz;
    document.getElementById('city').value = tour.city;
    document.getElementById('country').value = tour.country;
    document.getElementById('price').value = tour.price;
    document.getElementById('duration').value = tour.duration;
    document.getElementById('imageUrl').value = tour.imageUrl;

    // Set Edit Mode
    editingTourId = tourId;
    document.getElementById('submit-btn').innerText = "🔄 Turni Yangilash";
    document.getElementById('form-title').innerText = "Turni Tahrirlash";

    // Scroll to top
    document.querySelector('main').scrollTo({ top: 0, behavior: 'smooth' });
}

function deleteTour(tourId) {
    // if (!confirm("Ushbu turni o'chirib tashlashni xohlaysizmi?")) return;

    let customTours = JSON.parse(localStorage.getItem('customTours')) || [];
    const initialLength = customTours.length;
    customTours = customTours.filter(t => String(t.id) !== String(tourId));

    if (customTours.length === initialLength) {
        console.error("Xatolik: Tur topilmadi.");
        return;
    }

    localStorage.setItem('customTours', JSON.stringify(customTours));
    renderAdminTours();
    console.log("Tur o'chirildi.");
}

// Initial render
renderAdminTours();

// Image resizing helper to save space (LocalStorage has 5MB limit)
function resizeImage(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (event) => {
            const img = new Image();
            img.onload = () => {
                const canvas = document.createElement('canvas');
                const MAX_WIDTH = 800; // Resize to max 800px width

                let width = img.width;
                let height = img.height;

                if (width > MAX_WIDTH) {
                    height *= MAX_WIDTH / width;
                    width = MAX_WIDTH;
                }

                canvas.width = width;
                canvas.height = height;

                const ctx = canvas.getContext('2d');
                ctx.drawImage(img, 0, 0, width, height);

                // Compress to JPEG with 0.7 quality
                const dataUrl = canvas.toDataURL('image/jpeg', 0.7);
                resolve(dataUrl);
            };
            img.onerror = reject;
            img.src = event.target.result;
        };
        reader.onerror = reject;
        reader.readAsDataURL(file);
    });
}

// --- New Features for Tab Switching and Bookings ---

function switchTab(tab) {
    const toursSection = document.getElementById('tours-section');
    const bookingsSection = document.getElementById('bookings-section');
    const formSection = document.querySelector('div.bg-white.rounded-xl.shadow-md.p-6.mb-8'); // Add Tour Form wrapper // Wait, the structure in index.html is: 
    // H1 -> Add Form -> ID:tours-section (contains Manage Tours) -> ID:bookings-section
    // So if I want to hide the Add Form too, I should probably have wrapped H1+Form+Tours in one big div or just hide them individually.
    // Let's check index.html from step 99.
    // I wrapped "Manage Tours Section" div in <div id="tours-section">. 
    // But the "Add New Tour Form" is ABOVE that div. 
    // So hiding 'tours-section' ONLY hides the table, not the form.
    // I should hide the form explicitly. It doesn't have an ID, but it's the first div.bg-white...

    // Better strategy: I'll target specific elements.
    const addTourForm = document.querySelector('h2#form-title').closest('div'); // The form container
    const toursTable = document.getElementById('tours-section');

    const navTours = document.getElementById('nav-tours');
    const navBookings = document.getElementById('nav-bookings');

    if (tab === 'tours') {
        addTourForm.classList.remove('hidden');
        toursTable.classList.remove('hidden');
        bookingsSection.classList.add('hidden');

        navTours.classList.add('bg-primary-600', 'text-white');
        navTours.classList.remove('text-slate-400', 'hover:bg-slate-800');

        navBookings.classList.remove('bg-primary-600', 'text-white');
        navBookings.classList.add('text-slate-400', 'hover:bg-slate-800');
    } else {
        addTourForm.classList.add('hidden');
        toursTable.classList.add('hidden');
        bookingsSection.classList.remove('hidden');

        navTours.classList.remove('bg-primary-600', 'text-white');
        navTours.classList.add('text-slate-400', 'hover:bg-slate-800');

        navBookings.classList.add('bg-primary-600', 'text-white');
        navBookings.classList.remove('text-slate-400', 'hover:bg-slate-800');

        renderBookings();
    }
}

function renderBookings() {
    const listBody = document.getElementById('bookings-list');
    const noMsg = document.getElementById('no-bookings-msg');
    const bookings = JSON.parse(localStorage.getItem('allBookings')) || [];

    if (bookings.length === 0) {
        listBody.innerHTML = '';
        noMsg.classList.remove('hidden');
        return;
    }

    noMsg.classList.add('hidden');
    listBody.innerHTML = bookings.map(bk => {
        let statusColor = 'bg-yellow-100 text-yellow-800';
        if (bk.status === 'confirmed') statusColor = 'bg-green-100 text-green-800';
        if (bk.status === 'cancelled') statusColor = 'bg-red-100 text-red-800';

        // Translate status
        const statusText = {
            'new': 'Yangi',
            'confirmed': 'Tasdiqlandi',
            'cancelled': 'Bekor qilindi'
        }[bk.status] || bk.status;

        return `
        <tr class="hover:bg-gray-50 transition-colors">
            <td class="p-3">
                <div class="font-medium text-gray-900">${bk.customerName}</div>
                <div class="text-xs text-gray-500">${bk.guests} mehmon</div>
            </td>
            <td class="p-3 text-sm text-gray-600">
                <a href="tel:${bk.customerPhone}" class="hover:text-blue-600">${bk.customerPhone}</a>
            </td>
            <td class="p-3">
                <div class="text-sm font-medium text-gray-900">${bk.tourName}</div>
            </td>
            <td class="p-3 text-xs text-gray-500">
                ${new Date(bk.date).toLocaleString('uz-UZ')}
            </td>
            <td class="p-3">
                <span class="px-2 py-1 text-xs font-semibold rounded-full ${statusColor}">
                    ${statusText}
                </span>
            </td>
            <td class="p-3">
                <select onchange="updateBookingStatus('${bk.id}', this.value)" class="text-xs border rounded p-1 outline-none focus:ring-1 focus:ring-primary-600">
                    <option value="" disabled selected>O'zgartirish...</option>
                    <option value="confirmed">Tasdiqlash</option>
                    <option value="cancelled">Bekor qilish</option>
                    <option value="new">Yangi qilish</option>
                </select>
            </td>
        </tr>
    `}).join('');
}

function updateBookingStatus(id, newStatus) {
    const bookings = JSON.parse(localStorage.getItem('allBookings')) || [];
    const idx = bookings.findIndex(b => b.id === id);
    if (idx > -1) {
        bookings[idx].status = newStatus;
        localStorage.setItem('allBookings', JSON.stringify(bookings));
        renderBookings();
        console.log("Buyurtma holati o'zgartirildi.");
    }
}

// Mobile Sidebar Logic
function toggleAdminSidebar() {
    const sidebar = document.getElementById('admin-sidebar');
    const overlay = document.getElementById('sidebar-overlay');

    if (sidebar && overlay) {
        if (sidebar.classList.contains('-translate-x-full')) {
            // Open
            sidebar.classList.remove('-translate-x-full');
            overlay.classList.remove('hidden');
            document.body.style.overflow = 'hidden';
        } else {
            // Close
            sidebar.classList.add('-translate-x-full');
            overlay.classList.add('hidden');
            document.body.style.overflow = '';
        }
    }
}
