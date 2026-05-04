/* script.js */
const State = {
  users: [],
  currentUser: JSON.parse(localStorage.getItem('farmingo_session')) || null,
  bookings: [],
  equipment: [],
  filters: { q: '', type: 'All' },
  fallbackImage: "https://images.unsplash.com/photo-1592982537447-6f2a6a0a7b6c?w=600&q=80"
};

const API = {
  delay: (ms) => new Promise(res => setTimeout(res, ms)),
  async fetchEquipment() {
    await this.delay(500);
    try {
      const response = await fetch('http://localhost:3000/api/equipment');
      if (!response.ok) throw new Error('Network error');
      const data = await response.json();
      return data;
    } catch (error) {
      console.error(error);
      UI.showToast("Failed to load data. Use local server.", "error");
      return [];
    }
  },

  async createBooking(bookingData) {
    try {
      const response = await fetch('http://localhost:3000/api/bookings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(bookingData),
      });
      if (!response.ok) throw new Error('Network error');
      return await response.json();
    } catch (error) {
      console.error(error);
      throw error;
    }
  },

  async getUserBookings(userId) {
    try {
      const response = await fetch(`http://localhost:3000/api/bookings/user/${userId}`);
      if (!response.ok) throw new Error('Network error');
      return await response.json();
    } catch (error) {
      console.error(error);
      return [];
    }
  },

  async login(credentials) {
    try {
      const response = await fetch('http://localhost:3000/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(credentials),
      });
      if (!response.ok) throw new Error('Network error');
      return await response.json();
    } catch (error) {
      console.error(error);
      throw error;
    }
  },

  async register(userData) {
    try {
      const response = await fetch('http://localhost:3000/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(userData),
      });
      if (!response.ok) throw new Error('Network error');
      return await response.json();
    } catch (error) {
      console.error(error);
      throw error;
    }
  }
};

const UI = {
  init() {
    this.injectSharedLayout();
    this.checkSession();
    this.attachGlobalListeners();
    this.routePage();
  },

  injectSharedLayout() {
    const navPlaceholder = document.getElementById('navbar-placeholder');
    if(navPlaceholder) {
      navPlaceholder.innerHTML = `
        <nav class="navbar">
          <div class="nav-container">
            <a href="index.html" class="nav-brand"><i class="fas fa-leaf"></i> Farmingo</a>
            <div class="nav-links">
              <a href="index.html">Home</a>
              <a href="bookings.html">My Bookings</a>
              <a href="about.html">About</a>
              <a href="contact.html">Contact</a>
              <a href="support.html">Support</a>
            </div>
            <div class="nav-auth" id="authContainer"></div>
          </div>
        </nav>
        <div class="modal" id="authModal">
          <div class="modal-content sm">
            <div class="modal-header">
              <h2>Sign In / Register</h2>
              <button class="close-btn" data-action="closeModal"><i class="fas fa-times"></i></button>
            </div>
            <form id="authForm">
              <div class="form-group">
                <label>Full Name</label>
                <input type="text" id="authName" class="form-control" required minlength="3" placeholder="E.g., Rahul Verma">
              </div>
              <div class="form-group">
                <label>Password</label>
                <input type="password" id="authPass" class="form-control" required minlength="6" placeholder="Min 6 characters">
              </div>
              <button type="submit" class="btn btn-primary w-100" id="authSubmitBtn">
                <span>Continue</span>
                <div class="btn-spinner hidden"></div>
              </button>
              <p style="font-size:0.8rem; color:var(--text-muted); margin-top:10px; text-align:center;">If you don't have an account, one will be created.</p>
            </form>
          </div>
        </div>
      `;
    }

    const footerPlaceholder = document.getElementById('footer-placeholder');
    if(footerPlaceholder) {
      footerPlaceholder.innerHTML = `
        <footer class="footer">
          <div class="footer-container">
            <div class="footer-brand">
              <h3><i class="fas fa-leaf"></i> Farmingo</h3>
              <p>Reliable agricultural equipment rentals for modern farmers.</p>
            </div>
            <div class="footer-links">
              <a href="support.html">Support</a>
              <a href="terms.html">Terms of Service</a>
              <a href="contact.html">Contact Us</a>
            </div>
          </div>
        </footer>
      `;
    }
  },

  checkSession() {
    const container = document.getElementById('authContainer');
    if(!container) return;
    if (State.currentUser) {
      container.innerHTML = `
        <span style="font-weight:600; margin-right:10px;">Hi, ${State.currentUser.name.split(' ')[0]}</span>
        <button class="btn btn-outline" data-action="logout">Log Out</button>
      `;
    } else {
      container.innerHTML = `<button class="btn btn-primary" data-action="openModal" data-target="authModal">Sign In</button>`;
    }
  },

  showToast(message, type = 'success') {
    let container = document.getElementById('toastContainer');
    if(!container) {
      container = document.createElement('div');
      container.id = 'toastContainer';
      container.className = 'toast-container';
      document.body.appendChild(container);
    }
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `<i class="fas fa-${type === 'success' ? 'check-circle' : 'exclamation-triangle'}"></i> ${message}`;
    container.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = '0';
      setTimeout(() => toast.remove(), 300);
    }, 3000);
  },

  openModal(id) {
    const modal = document.getElementById(id);
    if(modal) {
      modal.classList.add('active');
      document.body.style.overflow = 'hidden';
    }
  },

  closeModal() {
    document.querySelectorAll('.modal').forEach(m => m.classList.remove('active'));
    document.body.style.overflow = '';
  },

  toggleBtnState(btnId, isLoading) {
    const btn = document.getElementById(btnId);
    if(!btn) return;
    if(isLoading) {
      btn.disabled = true;
      btn.querySelector('span')?.classList.add('hidden');
      btn.querySelector('.btn-spinner')?.classList.remove('hidden');
    } else {
      btn.disabled = false;
      btn.querySelector('span')?.classList.remove('hidden');
      btn.querySelector('.btn-spinner')?.classList.add('hidden');
    }
  },

  routePage() {
    const page = document.body.dataset.page;
    if (page === 'home') this.initHome();
    if (page === 'bookings') this.initBookings();
    if (page === 'support') this.initSupport();
  },

  async initHome() {
    document.getElementById('globalLoader')?.classList.add('active');
    State.equipment = await API.fetchEquipment();
    this.renderFilters();
    this.renderGrid();
    document.getElementById('globalLoader')?.classList.remove('active');

    document.getElementById('searchInput')?.addEventListener('input', (e) => {
      State.filters.q = e.target.value;
      this.renderGrid();
    });
  },

  initBookings() {
    if (!State.currentUser) {
      document.getElementById('bookingsList').innerHTML = `<div class="page-content" style="text-align:center;"><h3>Please Sign In to view your bookings</h3><button class="btn btn-primary mt-3" data-action="openModal" data-target="authModal">Sign In</button></div>`;
      return;
    }

    // Load bookings from API
    API.getUserBookings(State.currentUser.id).then(bookings => {
      const container = document.getElementById('bookingsList');
      
      if (bookings.length === 0) {
        container.innerHTML = `<div class="page-content" style="text-align:center;"><h3>No bookings found</h3><a href="index.html" class="btn btn-primary mt-3">Browse Equipment</a></div>`;
        return;
      }

      container.innerHTML = bookings.map(b => `
        <div class="booking-item">
          <div class="booking-details">
            <h3>${b.equipmentId ? 'Equipment' : 'Unknown Equipment'}</h3>
            <p><i class="fas fa-calendar-alt"></i> ${new Date(b.startDate).toLocaleDateString()} to ${new Date(b.endDate).toLocaleDateString()}</p>
            <p><i class="fas fa-hashtag"></i> Booking ID: ${b._id}</p>
          </div>
          <div class="booking-price">₹${b.totalPrice.toLocaleString('en-IN')}</div>
        </div>
      `).join('');
    }).catch(error => {
      console.error('Error loading bookings:', error);
      document.getElementById('bookingsList').innerHTML = `<div class="page-content" style="text-align:center;"><h3>Error loading bookings</h3></div>`;
    });
  },

  initSupport() {
    document.querySelectorAll('.faq-question').forEach(q => {
      q.addEventListener('click', () => {
        const item = q.parentElement;
        item.classList.toggle('active');
      });
    });
  },

  renderFilters() {
    const filterBar = document.getElementById('filterBar');
    if(!filterBar) return;
    const types = ['All', ...new Set(State.equipment.map(item => item.type))];
    filterBar.innerHTML = types.map(t => `
      <button class="filter-btn ${State.filters.type === t ? 'active' : ''}" data-action="filter" data-val="${t}">${t}</button>
    `).join('');
  },

  renderGrid() {
    const grid = document.getElementById('equipmentGrid');
    if(!grid) return;
    const filtered = State.equipment.filter(item => {
      const typeMatch = State.filters.type === 'All' || item.type === State.filters.type;
      const searchMatch = item.name.toLowerCase().includes(State.filters.q.toLowerCase()) || 
                          item.location.toLowerCase().includes(State.filters.q.toLowerCase());
      return typeMatch && searchMatch;
    });

    if (filtered.length === 0) {
      grid.innerHTML = `<div style="grid-column: 1/-1; text-align:center; padding: 4rem 0; color:var(--text-muted);">
        <h3>No equipment found</h3><p>Try tweaking your search.</p></div>`;
      return;
    }

    grid.innerHTML = filtered.map(item => `
      <div class="card" data-action="viewDetail" data-id="${item._id}">
        <div class="card-img-wrap">
          <span class="badge badge-rating"><i class="fas fa-star"></i> ${item.rating}</span>
          ${item.available ? '' : `<span class="badge badge-unavailable">Unavailable</span>`}
          <img src="${item.image}" alt="${item.name}" onerror="this.onerror=null;this.src='${State.fallbackImage}';">
        </div>
        <div class="card-body">
          <div class="card-meta"><span>${item.type}</span><span><i class="fas fa-map-marker-alt"></i> ${item.location}</span></div>
          <h3 class="card-title">${item.name}</h3>
          <div class="card-price">₹${item.price.toLocaleString('en-IN')} <span>/ day</span></div>
        </div>
      </div>
    `).join('');
  },

  renderDetail(id) {
    const item = State.equipment.find(i => i._id === id);
    if (!item) return;

    const today = new Date().toISOString().split('T')[0];
    const specsHtml = item.specs.map(spec => `<div class="spec-item"><span class="spec-label">${spec.label}</span><span class="spec-value">${spec.value}</span></div>`).join('');

    const html = `
      <div class="detail-layout">
        <div>
          <img src="${item.image}" alt="${item.name}" class="detail-image" onerror="this.onerror=null;this.src='${State.fallbackImage}';">
        </div>
        <div class="detail-info">
          <div style="display:flex; justify-content:space-between; align-items:flex-start;">
            <h2>${item.name}</h2>
            <button class="close-btn" data-action="closeModal" style="margin-top:-5px;"><i class="fas fa-times"></i></button>
          </div>
          <div style="display:flex; gap:15px; margin: 10px 0; color:var(--text-muted); font-size:0.9rem;">
            <span><i class="fas fa-star" style="color:#d97706;"></i> ${item.rating} (${item.reviews} reviews)</span>
            <span><i class="fas fa-map-marker-alt"></i> ${item.location}</span>
          </div>
          <p style="margin-top:1rem; line-height:1.6;">${item.description}</p>
          <div class="specs-grid">${specsHtml}</div>
          <div class="booking-card">
            <h3>₹${item.price.toLocaleString('en-IN')} <span style="font-size:1rem; font-weight:normal; color:var(--text-muted)">/ day</span></h3>
            ${item.available ? `
              <form id="bookingForm" data-id="${item._id}" data-price="${item.price}" data-name="${item.name}" style="margin-top:1.5rem;">
                <div class="form-grid">
                  <div class="form-group"><label>Start Date</label><input type="date" id="bookStart" class="form-control" min="${today}" required></div>
                  <div class="form-group"><label>End Date</label><input type="date" id="bookEnd" class="form-control" min="${today}" required></div>
                </div>
                <div id="priceBreakdown" style="margin: 1rem 0; font-size: 0.9rem; display:none;">
                  <div style="display:flex; justify-content:space-between; margin-bottom:5px;"><span id="calcDays">₹0 x 0 days</span><span id="calcSubtotal">₹0</span></div>
                  <div style="display:flex; justify-content:space-between; font-weight:700; font-size:1.1rem; border-top:1px solid var(--border); padding-top:10px;"><span>Total</span><span id="calcTotal">₹0</span></div>
                </div>
                <button type="submit" class="btn btn-primary w-100" id="bookSubmitBtn"><span>Request Booking</span><div class="btn-spinner hidden"></div></button>
              </form>
            ` : `<div style="padding:1rem; background:#fee2e2; color:#ef4444; border-radius:8px; margin-top:1rem; text-align:center; font-weight:600;">Currently Unavailable</div>`}
          </div>
        </div>
      </div>
    `;

    document.getElementById('detailModalBody').innerHTML = html;
    this.openModal('detailModal');

    const form = document.getElementById('bookingForm');
    if(form) {
      form.addEventListener('change', Handlers.calculatePrice);
      form.addEventListener('submit', Handlers.handleBooking);
    }
  },

  attachGlobalListeners() {
    document.addEventListener('click', (e) => {
      const target = e.target.closest('[data-action]');
      if (!target) {
        if (e.target.classList.contains('modal')) this.closeModal();
        return;
      }
      const action = target.dataset.action;
      switch (action) {
        case 'openModal': this.openModal(target.dataset.target); break;
        case 'closeModal': this.closeModal(); break;
        case 'filter': State.filters.type = target.dataset.val; this.renderFilters(); this.renderGrid(); break;
        case 'viewDetail': this.renderDetail(target.dataset.id); break;
        case 'logout': Handlers.logout(); break;
      }
    });

    const authForm = document.getElementById('authForm');
    if(authForm) authForm.addEventListener('submit', Handlers.handleAuth);

    const contactForm = document.getElementById('contactForm');
    if(contactForm) contactForm.addEventListener('submit', Handlers.handleContact);
  }
};

const Handlers = {
  async handleAuth(e) {
    e.preventDefault();
    const name = document.getElementById('authName').value.trim();
    const pass = document.getElementById('authPass').value;
    
    UI.toggleBtnState('authSubmitBtn', true);
    await API.delay(800);
    
    try {
      // Try to login first
      const response = await API.login({ email: name, password: pass });
      State.currentUser = { id: response.user.id, name: response.user.name };
      localStorage.setItem('farmingo_session', JSON.stringify(State.currentUser));
      UI.showToast(`Welcome back, ${name}!`, 'success');
    } catch (error) {
      console.error('Login failed, trying register:', error);
      // If login fails, try to register
      try {
        const response = await API.register({ name, email: name, password: pass });
        State.currentUser = { id: response.user.id, name: response.user.name };
        localStorage.setItem('farmingo_session', JSON.stringify(State.currentUser));
        UI.showToast(`Welcome, ${name}!`, 'success');
      } catch (registerError) {
        console.error('Register failed:', registerError);
        UI.showToast("Authentication failed", "error");
        UI.toggleBtnState('authSubmitBtn', false);
        return;
      }
    }

    UI.toggleBtnState('authSubmitBtn', false);
    UI.closeModal();
    UI.checkSession();
    if(document.body.dataset.page === 'bookings') UI.initBookings();
  },

  logout() {
    State.currentUser = null;
    localStorage.removeItem('farmingo_session');
    UI.checkSession();
    UI.showToast('Logged out successfully', 'success');
    if(document.body.dataset.page === 'bookings') UI.initBookings();
  },

  calculatePrice() {
    const start = document.getElementById('bookStart').value;
    const end = document.getElementById('bookEnd').value;
    const breakdown = document.getElementById('priceBreakdown');
    const submitBtn = document.getElementById('bookSubmitBtn');

    if (start && end) {
      if (end <= start) {
        breakdown.style.display = 'none';
        submitBtn.disabled = true;
        return;
      }
      const form = document.getElementById('bookingForm');
      const price = Number.parseInt(form.dataset.price, 10);
      const days = Math.round((new Date(end) - new Date(start)) / (1000 * 60 * 60 * 24));
      const total = price * days;

      document.getElementById('calcDays').textContent = `₹${price.toLocaleString('en-IN')} x ${days} days`;
      document.getElementById('calcSubtotal').textContent = `₹${total.toLocaleString('en-IN')}`;
      document.getElementById('calcTotal').textContent = `₹${total.toLocaleString('en-IN')}`;
      
      breakdown.style.display = 'block';
      submitBtn.disabled = false;
    }
  },

  async handleBooking(e) {
    e.preventDefault();
    if (!State.currentUser) {
      UI.closeModal();
      UI.openModal('authModal');
      UI.showToast('Please sign in to book equipment', 'error');
      return;
    }

    const start = document.getElementById('bookStart').value;
    const end = document.getElementById('bookEnd').value;
    const eqId = e.target.dataset.id;
    const price = Number.parseInt(e.target.dataset.price, 10);
    const days = Math.round((new Date(end) - new Date(start)) / (1000 * 60 * 60 * 24));

    if (!start || !end || end <= start) {
      return UI.showToast('Invalid date selection', 'error');
    }

    UI.toggleBtnState('bookSubmitBtn', true);
    await API.delay(1000);

    try {
      const bookingData = {
        userId: State.currentUser.id,
        equipmentId: eqId,
        startDate: start,
        endDate: end,
        totalPrice: price * days
      };

      await API.createBooking(bookingData);

      UI.toggleBtnState('bookSubmitBtn', false);
      UI.closeModal();
      UI.showToast('Booking confirmed! View it in My Bookings.', 'success');
    } catch (error) {
      console.error('Booking failed:', error);
      UI.showToast('Booking failed. Please try again.', 'error');
      UI.toggleBtnState('bookSubmitBtn', false);
    }
  },

  handleContact(e) {
    e.preventDefault();
    const btn = document.getElementById('contactSubmitBtn');
    btn.disabled = true;
    btn.innerHTML = 'Sending...';
    setTimeout(() => {
      UI.showToast('Message sent successfully! We will get back to you soon.', 'success');
      e.target.reset();
      btn.disabled = false;
      btn.innerHTML = 'Send Message';
    }, 1000);
  }
};

document.addEventListener('DOMContentLoaded', () => { UI.init(); });