import { db, collection, onSnapshot, doc } from './firebase-config.js';

document.addEventListener('DOMContentLoaded', () => {
    const header = document.getElementById('main-header');
    const destinationGrid = document.getElementById('destination-grid');
    const filterButtons = document.querySelectorAll('.filter-btn');
    const searchInput = document.getElementById('dest-search');

    let allTours = [];

    // --- Firebase Live Listener ---
    function initToursListener() {
        const toursCol = collection(db, 'tours');
        onSnapshot(toursCol, (snapshot) => {
            allTours = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            }));
            
            // If database is empty, we might want to alert or show defaults
            // But usually we just render what we have
            renderTours(allTours);
        });
    }

    // --- Dynamic Rendering ---
    function renderTours(filteredTours) {
        if (!destinationGrid) return;
        
        destinationGrid.innerHTML = '';
        
        if (filteredTours.length === 0) {
            destinationGrid.innerHTML = '<p style="text-align:center; width:100%; grid-column: 1/-1; color: var(--text-muted);">No packages found matching your criteria.</p>';
            return;
        }

        filteredTours.forEach(tour => {
            const card = document.createElement('div');
            card.className = 'exp-card reveal active';
            card.innerHTML = `
                <img src="${tour.image}" alt="${tour.title}">
                <div class="exp-overlay">
                    <span class="category-tag">${tour.category}</span>
                    <h3>${tour.title}</h3>
                    <p>${tour.location} | From ${tour.price}</p>
                    <button class="btn-sm view-details" data-id="${tour.id}">View Details</button>
                </div>
            `;
            destinationGrid.appendChild(card);
        });

        document.querySelectorAll('.view-details').forEach(btn => {
            btn.addEventListener('click', () => openModal(btn.dataset.id));
        });
    }

    // --- Search & Filter ---
    if (filterButtons.length > 0) {
        filterButtons.forEach(btn => {
            btn.addEventListener('click', () => {
                filterButtons.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                const category = btn.dataset.filter;
                const filtered = category === 'all' ? allTours : allTours.filter(t => t.category === category);
                renderTours(filtered);
            });
        });
    }

    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            const term = e.target.value.toLowerCase();
            const filtered = allTours.filter(t => 
                t.title.toLowerCase().includes(term) || 
                t.location.toLowerCase().includes(term)
            );
            renderTours(filtered);
        });
    }

    // --- Modal Logic ---
    const modal = document.getElementById('tour-modal');
    const modalContent = document.getElementById('modal-details');
    const closeModal = document.querySelector('.close-modal');

    function openModal(id) {
        const tour = allTours.find(t => t.id == id);
        if (!tour) return;

        const galleryHTML = tour.gallery ? tour.gallery.map(img => `
            <div class="gallery-item-small">
                <img src="${img}" alt="Gallery image">
            </div>
        `).join('') : '';

        const inclusionsHTML = tour.inclusions ? tour.inclusions.map(item => `<li><i class="fas fa-check"></i> ${item}</li>`).join('') : '';
        const exclusionsHTML = tour.exclusions ? tour.exclusions.map(item => `<li><i class="fas fa-times"></i> ${item}</li>`).join('') : '';

        modalContent.innerHTML = `
            <div class="modal-grid">
                <div class="modal-media">
                    <img src="${tour.image}" alt="${tour.title}" class="main-modal-img" id="main-modal-img">
                    <div class="modal-gallery-thumbs">
                        ${galleryHTML}
                    </div>
                </div>
                <div class="modal-info">
                    <span class="category-tag">${tour.category}</span>
                    <h2>${tour.title}</h2>
                    <p class="tour-meta"><i class="fas fa-map-marker-alt"></i> ${tour.location} | <i class="fas fa-clock"></i> ${tour.duration}</p>
                    <div class="modal-tabs">
                        <div class="modal-tab active" data-content="desc">Overview</div>
                        <div class="modal-tab" data-content="details">Inclusions</div>
                    </div>
                    <div id="modal-tab-desc" class="modal-tab-content active">
                        <p class="tour-desc">${tour.description}</p>
                    </div>
                    <div id="modal-tab-details" class="modal-tab-content">
                        <div class="details-grid">
                            <div class="detail-col">
                                <h4>What's Included</h4>
                                <ul class="check-list">${inclusionsHTML || '<li>Contact us for details</li>'}</ul>
                            </div>
                            <div class="detail-col">
                                <h4>What's Excluded</h4>
                                <ul class="cross-list">${exclusionsHTML || '<li>Personal expenses</li>'}</ul>
                            </div>
                        </div>
                    </div>
                    <h3 class="tour-price">${tour.price} <span class="per-person">pp sharing</span></h3>
                    <div class="modal-actions">
                        <button class="btn book-package" data-tour="${tour.title}">Book This Package</button>
                    </div>
                </div>
            </div>
        `;
        modal.style.display = 'block';
        document.body.style.overflow = 'hidden';

        // Thumbnail switcher
        document.querySelectorAll('.gallery-item-small img').forEach(img => {
            img.addEventListener('click', () => {
                document.getElementById('main-modal-img').src = img.src;
            });
        });

        // Tab switcher
        document.querySelectorAll('.modal-tab').forEach(tab => {
            tab.addEventListener('click', () => {
                document.querySelectorAll('.modal-tab, .modal-tab-content').forEach(el => el.classList.remove('active'));
                tab.classList.add('active');
                document.getElementById(`modal-tab-${tab.dataset.content}`).classList.add('active');
            });
        });

        modal.querySelector('.book-package').addEventListener('click', function() {
            window.location.href = `#contact`;
            document.querySelector('#contact-form select').value = tour.location.toLowerCase().includes('mara') ? 'mara' : 
                                                                  tour.location.toLowerCase().includes('diani') ? 'diani' : 
                                                                  tour.location.toLowerCase().includes('amboseli') ? 'amboseli' : 'other';
            document.getElementById('trip-desc').value = `I am interested in the ${tour.title} package.`;
            modal.style.display = 'none';
            document.body.style.overflow = 'auto';
        });
    }

    if (closeModal) {
        closeModal.onclick = () => {
            modal.style.display = 'none';
            document.body.style.overflow = 'auto';
        }
    }

    window.onclick = (event) => {
        if (event.target == modal) {
            modal.style.display = 'none';
            document.body.style.overflow = 'auto';
        }
    }

    // --- Banner Logic ---
    function initBannerListener() {
        const bannerEl = document.getElementById('announcement-banner');
        if (!bannerEl) return;

        onSnapshot(doc(db, 'settings', 'offers'), (snapshot) => {
            if (snapshot.exists()) {
                const data = snapshot.data();
                if (data.active) {
                    bannerEl.innerText = data.text;
                    bannerEl.classList.add('active');
                    document.body.classList.add('has-banner');
                    if (data.color) bannerEl.style.backgroundColor = data.color;
                } else {
                    bannerEl.classList.remove('active');
                    document.body.classList.remove('has-banner');
                }
            }
        });
    }

    // --- Initialization ---
    initToursListener();
    initBannerListener();

    // Sticky Header
    window.addEventListener('scroll', () => {
        if (window.scrollY > 100) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    });

    // Reveal on Scroll
    const revealOnScroll = () => {
        document.querySelectorAll('.reveal').forEach(el => {
            const elementTop = el.getBoundingClientRect().top;
            const elementVisible = 150;
            if (elementTop < window.innerHeight - elementVisible) {
                el.classList.add('active');
            }
        });
    };

    window.addEventListener('scroll', revealOnScroll);
    revealOnScroll();

    // Smooth Scroll
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            if (targetId === '#') return;
            
            const targetElement = document.querySelector(targetId);
            if (targetElement) {
                window.scrollTo({
                    top: targetElement.offsetTop - 80,
                    behavior: 'smooth'
                });
            }
        });
    });

    // --- Form Submission (Firestore Powered) ---
    const contactForm = document.getElementById('contact-form');
    if (contactForm) {
        contactForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const btn = contactForm.querySelector('.btn');
            const formData = {
                fullName: contactForm.querySelector('input[type="text"]').value,
                email: contactForm.querySelector('input[type="email"]').value,
                destination: contactForm.querySelector('select').value,
                message: contactForm.querySelector('textarea').value,
                status: 'new',
                createdAt: new Date().toISOString()
            };

            btn.innerText = 'Sending...';
            btn.disabled = true;

            try {
                const { addDoc, collection } = await import('./firebase-config.js');
                await addDoc(collection(db, 'bookings'), formData);
                
                btn.innerText = 'Sent!';
                contactForm.reset();
                document.getElementById('success-modal').style.display = 'block';
                
                setTimeout(() => {
                    btn.innerText = 'Send Inquiry';
                    btn.disabled = false;
                }, 3000);
            } catch (err) {
                console.error("Booking error:", err);
                btn.innerText = 'Error! Try again';
                btn.style.background = '#e74c3c';
                btn.disabled = false;
            }
        });
    }
    // --- FAQ Accordion ---
    document.querySelectorAll('.faq-question').forEach(q => {
        q.addEventListener('click', () => {
            const item = q.parentElement;
            item.classList.toggle('active');
        });
    });

    // --- Gallery Modal ---
    const galleryModal = document.getElementById('gallery-modal');
    const openGalleryBtn = document.getElementById('open-gallery-btn');
    const closeGallery = document.querySelector('.close-gallery');

    if (openGalleryBtn) {
        openGalleryBtn.onclick = () => {
            galleryModal.style.display = 'block';
            document.body.style.overflow = 'hidden';
        };
    }

    if (closeGallery) {
        closeGallery.onclick = () => {
            galleryModal.style.display = 'none';
            document.body.style.overflow = 'auto';
        };
    }

    window.addEventListener('click', (event) => {
        if (event.target == galleryModal) {
            galleryModal.style.display = 'none';
            document.body.style.overflow = 'auto';
        }
    });

    // --- Newsletter Submission ---
    const newsletterForm = document.getElementById('newsletter-form');
    if (newsletterForm) {
        newsletterForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const email = newsletterForm.querySelector('input').value;
            const btn = newsletterForm.querySelector('.btn');
            
            btn.innerText = 'Subscribing...';
            btn.disabled = true;

            try {
                const { addDoc, collection } = await import('./firebase-config.js');
                await addDoc(collection(db, 'subscribers'), {
                    email,
                    subscribedAt: new Date().toISOString()
                });
                
                btn.innerText = 'Welcome!';
                newsletterForm.reset();
                setTimeout(() => {
                    btn.innerText = 'Subscribe';
                    btn.disabled = false;
                }, 3000);
            } catch (err) {
                console.error("Newsletter error:", err);
                btn.innerText = 'Error';
                btn.disabled = false;
            }
        });
    }

    // --- Mobile Menu Toggle ---
    const mobileToggle = document.getElementById('mobile-toggle');
    const navMenu = document.getElementById('nav-menu');

    if (mobileToggle) {
        mobileToggle.addEventListener('click', () => {
            navMenu.classList.toggle('active');
            const icon = mobileToggle.querySelector('i');
            icon.classList.toggle('fa-bars');
            icon.classList.toggle('fa-times');
        });
    }

    // Close menu when clicking a link
    document.querySelectorAll('#nav-menu a').forEach(link => {
        link.addEventListener('click', () => {
            navMenu.classList.remove('active');
            const icon = mobileToggle.querySelector('i');
            icon.classList.add('fa-bars');
            icon.classList.remove('fa-times');
        });
    });
});
