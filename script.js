const USERS_KEY = 'pasta_allahuaki_users_v1';
const SESSION_KEY = 'pasta_allahuaki_session_v1';
const STORAGE_KEY = 'pasta_allahuaki_reservations_v1';
const ORDERS_KEY = 'pasta_allahuaki_orders_v1';

const MENU_ITEMS = [
  { id: 1, name: 'Tagliolini al Tartufo Nero', price: 165, category: 'trufa', label: 'Trufas & Selección Imperial', img: 'https://images.unsplash.com/photo-1551183053-bf91a1d81141?auto=format&fit=crop&w=400&q=80' },
  { id: 2, name: "Linguine all'Astice Royale", price: 240, category: 'mar', label: 'Frutti di Mare', img: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=400&q=80' },
  { id: 3, name: 'Ravioli di Foie Gras', price: 185, category: 'rellenas', label: 'Pastas Rellenas & Carnes', img: 'https://assets.tmecosys.com/image/upload/t_web_rdp_recipe_584x480_1_5x/img/recipe/ras/Assets/EBD4E797-1AE6-4ED3-967C-B36F83B2F37A/Derivates/05CB7D8E-979E-464E-AF25-CCF6FED71A16.jpg' },
  { id: 4, name: 'Pappardelle al Ragù di Wagyu', price: 260, category: 'rellenas', label: 'Pastas Rellenas & Carnes', img: 'https://images.unsplash.com/photo-1608897013039-887f21d8c804?auto=format&fit=crop&w=400&q=80' },
  { id: 5, name: 'Spaghetti al Caviale Beluga', price: 380, category: 'trufa', label: 'Trufas & Selección Imperial', img: 'https://images.unsplash.com/photo-1579684947550-22e945225d9a?auto=format&fit=crop&w=400&q=80' },
  { id: 6, name: "Tortellini d'Oro & Zafferano", price: 230, category: 'mar', label: 'Frutti di Mare', img: 'https://images.unsplash.com/photo-1546549032-9571cd6b27df?auto=format&fit=crop&w=400&q=80' },
  { id: 7, name: 'Fettuccine Carbonara Imperiale', price: 145, category: 'trufa', label: 'Trufas & Selección Imperial', img: 'https://images.unsplash.com/photo-1612874742237-6526221588e3?auto=format&fit=crop&w=400&q=80' },
  { id: 8, name: 'Gnocchi al Tartufo Bianco', price: 320, category: 'trufa', label: 'Trufas & Selección Imperial', img: 'https://images.unsplash.com/photo-1551183053-bf91a1d81141?auto=format&fit=crop&w=400&q=80' },
  { id: 9, name: 'Agnolotti al Barolo & Filetto', price: 195, category: 'rellenas', label: 'Pastas Rellenas & Carnes', img: 'https://sp-ao.shortpixel.ai/client/to_auto,q_glossy,ret_img,w_768,h_1024/https://www.italiankitchenconfessions.com/wp-content/uploads/2025/11/Barolo-Braised-Beef-Agnolotti-del-Plin-Piedmontese-Filled-Pasta_plate-1-768x1024.webp' },
  { id: 10, name: 'Bucatini Cacio e Pepe con Riccio', price: 180, category: 'mar', label: 'Frutti di Mare', img: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=400&q=80' },
  { id: 11, name: "Cannelloni all'Anatra & Pinoli", price: 170, category: 'rellenas', label: 'Pastas Rellenas & Carnes', img: 'https://images.unsplash.com/photo-1608897013039-887f21d8c804?auto=format&fit=crop&w=400&q=80' },
  { id: 12, name: 'Orecchiette al Pistacchio e Granchio', price: 210, category: 'mar', label: 'Frutti di Mare', img: 'https://images.unsplash.com/photo-1546549032-9571cd6b27df?auto=format&fit=crop&w=400&q=80' }
];

let currentUser = null;
let pendingAction = null;
let orderCart = [];
let kdsFilter = 'activos';

const authModal = document.getElementById('auth-modal');
const authContextMsg = document.getElementById('auth-context-msg');
const authNavArea = document.getElementById('auth-nav-area');
const toastEl = document.getElementById('toast-notification');

function showToast(message) {
  toastEl.textContent = message;
  toastEl.classList.add('show');
  setTimeout(() => {
    toastEl.classList.remove('show');
  }, 3200);
}

function getUsers() {
  try {
    return JSON.parse(localStorage.getItem(USERS_KEY)) || [];
  } catch (e) {
    return [];
  }
}

function saveUsers(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

function loadSession() {
  try {
    currentUser = JSON.parse(localStorage.getItem(SESSION_KEY)) || null;
  } catch (e) {
    currentUser = null;
  }
  renderAuthNav();
  prefillUserForms();
}

function setSession(user) {
  currentUser = user;
  if (user) {
    localStorage.setItem(SESSION_KEY, JSON.stringify(user));
  } else {
    localStorage.removeItem(SESSION_KEY);
  }
  renderAuthNav();
  prefillUserForms();
}

function renderAuthNav() {
  if (!currentUser) {
    authNavArea.innerHTML = `
      <button type="button" class="btn-auth-nav" id="btn-open-auth">
        <i class="fa-regular fa-user"></i>
        <span>Acceder</span>
      </button>
    `;
    document.getElementById('btn-open-auth').addEventListener('click', () => {
      openAuthModal('Regístrate o inicia sesión para interactuar con Pasta allaHuaki.');
    });
  } else {
    authNavArea.innerHTML = `
      <div class="user-pill">
        <i class="fa-solid fa-crown" style="color: #d4af37; font-size: 0.75rem;"></i>
        <strong>${currentUser.name.split(' ')[0]}</strong>
        <span class="user-role-tag">${currentUser.role}</span>
        <button type="button" class="btn-logout" id="btn-logout" title="Cerrar sesión">
          <i class="fa-solid fa-right-from-bracket"></i>
        </button>
      </div>
    `;
    document.getElementById('btn-logout').addEventListener('click', () => {
      setSession(null);
      showToast('Sesión cerrada.');
      cambiarPestana('inicio');
    });
  }
}

function prefillUserForms() {
  if (!currentUser) return;
  const orderStaff = document.getElementById('order-staff');
  const custName = document.getElementById('customer-name');
  const custPhone = document.getElementById('customer-phone');
  const contactName = document.getElementById('contact-name');
  const contactEmail = document.getElementById('contact-email');
  const contactPhone = document.getElementById('contact-phone');

  if (orderStaff && !orderStaff.value) orderStaff.value = `${currentUser.name} (${currentUser.role})`;
  if (custName && !custName.value) custName.value = currentUser.name;
  if (custPhone && !custPhone.value) custPhone.value = currentUser.phone;
  if (contactName && !contactName.value) contactName.value = currentUser.name;
  if (contactEmail && !contactEmail.value) contactEmail.value = currentUser.email;
  if (contactPhone && !contactPhone.value) contactPhone.value = currentUser.phone;
}

function openAuthModal(reasonText, callbackAfterAuth = null) {
  pendingAction = callbackAfterAuth;
  authContextMsg.textContent = reasonText || 'Regístrate o inicia sesión para interactuar con Pasta allaHuaki.';
  document.getElementById('reg-error').textContent = '';
  document.getElementById('login-error').textContent = '';
  authModal.classList.add('open');
}

function requireAuth(reasonText, actionFn) {
  if (currentUser) {
    actionFn();
  } else {
    openAuthModal(reasonText, actionFn);
  }
}

document.querySelectorAll('.auth-tab-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.auth-tab-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const mode = btn.dataset.authMode;
    document.getElementById('register-form').style.display = mode === 'register' ? 'block' : 'none';
    document.getElementById('login-form').style.display = mode === 'login' ? 'block' : 'none';
  });
});

document.getElementById('close-auth').addEventListener('click', () => {
  authModal.classList.remove('open');
  pendingAction = null;
});

authModal.addEventListener('click', (e) => {
  if (e.target === authModal) {
    authModal.classList.remove('open');
    pendingAction = null;
  }
});

document.getElementById('register-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const name = document.getElementById('reg-name').value.trim();
  const email = document.getElementById('reg-email').value.trim().toLowerCase();
  const phone = document.getElementById('reg-phone').value.trim();
  const role = document.getElementById('reg-role').value;
  const pass = document.getElementById('reg-pass').value;
  const errorEl = document.getElementById('reg-error');

  const users = getUsers();
  if (users.some(u => u.email === email)) {
    errorEl.textContent = 'Este correo ya está registrado. Inicia sesión.';
    return;
  }

  const newUser = { name, email, phone, role, pass };
  users.push(newUser);
  saveUsers(users);
  setSession(newUser);

  authModal.classList.remove('open');
  e.target.reset();
  showToast(`Bienvenido/a ${newUser.name} (${newUser.role})`);

  if (typeof pendingAction === 'function') {
    const fn = pendingAction;
    pendingAction = null;
    fn();
  }
});

document.getElementById('login-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const email = document.getElementById('login-email').value.trim().toLowerCase();
  const pass = document.getElementById('login-pass').value;
  const errorEl = document.getElementById('login-error');

  const users = getUsers();
  const found = users.find(u => u.email === email && u.pass === pass);
  if (!found) {
    errorEl.textContent = 'Correo o contraseña incorrectos.';
    return;
  }

  setSession(found);
  authModal.classList.remove('open');
  e.target.reset();
  showToast(`Sesión iniciada como ${found.name} (${found.role})`);

  if (typeof pendingAction === 'function') {
    const fn = pendingAction;
    pendingAction = null;
    fn();
  }
});

const hamburger = document.getElementById('hamburger');
const navMenu = document.getElementById('nav-menu');
const disparadoresTab = document.querySelectorAll('[data-tab]');
const vistas = document.querySelectorAll('.vista-pestana');
const enlacesNav = document.querySelectorAll('.nav-link');

hamburger.addEventListener('click', () => {
  navMenu.classList.toggle('active');
});

function cambiarPestana(nombreTab) {
  const ejecutarCambio = () => {
    vistas.forEach(vista => vista.classList.remove('activa'));

    const vistaObjetivo = document.getElementById('vista-' + nombreTab);
    if (vistaObjetivo) {
      vistaObjetivo.classList.add('activa');
    }

    enlacesNav.forEach(link => {
      if (link.getAttribute('data-tab') === nombreTab) {
        link.classList.add('active');
      } else {
        link.classList.remove('active');
      }
    });

    if (nombreTab === 'pedidos' && currentUser && currentUser.role === 'Chef') {
      switchOrderSubView('cocina');
    }

    navMenu.classList.remove('active');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (nombreTab === 'pedidos' || nombreTab === 'reservas') {
    requireAuth('Debes registrarte o iniciar sesión para acceder a pedidos y reservas.', ejecutarCambio);
  } else {
    ejecutarCambio();
  }
}

disparadoresTab.forEach(elemento => {
  elemento.addEventListener('click', (e) => {
    e.preventDefault();
    const destino = elemento.getAttribute('data-tab');
    cambiarPestana(destino);
  });
});

const botonesFiltro = document.querySelectorAll('.navegacion-menu a');
const tarjetas = document.querySelectorAll('.tarjeta-comida');

botonesFiltro.forEach(boton => {
  boton.addEventListener('click', (e) => {
    e.preventDefault();
    botonesFiltro.forEach(b => b.classList.remove('activo'));
    boton.classList.add('activo');

    const filtro = boton.getAttribute('data-filtro');
    tarjetas.forEach(tarjeta => {
      if (filtro === 'todos' || tarjeta.getAttribute('data-categoria') === filtro) {
        tarjeta.style.display = 'flex';
      } else {
        tarjeta.style.display = 'none';
      }
    });
  });
});

const contactForm = document.getElementById('contact-form');
if (contactForm) {
  contactForm.addEventListener('submit', (e) => {
    e.preventDefault();
    requireAuth('Regístrate o inicia sesión para enviar una consulta al equipo de Concierge.', () => {
      showToast('Consulta enviada. Nuestro equipo de Concierge responderá a la brevedad.');
      contactForm.reset();
      prefillUserForms();
    });
  });
}

function loadOrders() {
  try {
    const saved = localStorage.getItem(ORDERS_KEY);
    if (saved) return JSON.parse(saved);
  } catch (e) {
    console.warn(e);
  }
  return [
    {
      code: 'CMD-104',
      table: 'M-02 (Terraza VIP)',
      priority: 'VIP',
      staff: 'Lorenzo (Mesero)',
      status: 'preparando',
      createdAt: '21:15',
      generalNotes: 'Servir ambos platos al mismo tiempo',
      items: [
        { name: 'Tagliolini al Tartufo Nero', qty: 1, price: 165, note: 'Extra trufa laminada' },
        { name: "Linguine all'Astice Royale", qty: 1, price: 240, note: '' }
      ]
    }
  ];
}

let ordersList = loadOrders();

function saveOrders() {
  localStorage.setItem(ORDERS_KEY, JSON.stringify(ordersList));
  updateKitchenBadges();
}

function updateKitchenBadges() {
  const activeCount = ordersList.filter(o => o.status !== 'entregado').length;
  document.getElementById('nav-kitchen-badge').textContent = activeCount;
  document.getElementById('kds-active-count').textContent = activeCount;
}

function addToOrderCart(dishName, price) {
  requireAuth('Inicia sesión o regístrate para agregar platos y enviar comandas al chef.', () => {
    const existing = orderCart.find(item => item.name === dishName);
    if (existing) {
      existing.qty += 1;
    } else {
      orderCart.push({ name: dishName, price: Number(price), qty: 1, note: '' });
    }
    renderOrderCart();
    showToast(`+1 ${dishName} añadido a la comanda`);
  });
}

document.querySelectorAll('.btn-add-order').forEach(btn => {
  btn.addEventListener('click', () => {
    addToOrderCart(btn.dataset.dish, btn.dataset.price);
  });
});

function renderQuickDishes(filterCat = 'todos') {
  const grid = document.getElementById('quick-dishes-grid');
  const filtered = filterCat === 'todos'
    ? MENU_ITEMS
    : MENU_ITEMS.filter(item => item.category === filterCat);

  grid.innerHTML = filtered.map(item => `
    <div class="quick-dish-card">
      <div class="quick-dish-top">
        <img src="${item.img}" alt="${item.name}">
        <div>
          <span>${item.label}</span>
          <h4>${item.name}</h4>
        </div>
      </div>
      <div class="quick-dish-bottom">
        <span class="quick-dish-price">$${item.price} USD</span>
        <button type="button" class="btn-quick-add" data-name="${item.name}" data-price="${item.price}">
          + Añadir
        </button>
      </div>
    </div>
  `).join('');

  grid.querySelectorAll('.btn-quick-add').forEach(btn => {
    btn.addEventListener('click', () => {
      addToOrderCart(btn.dataset.name, btn.dataset.price);
    });
  });
}

document.getElementById('order-cat-filter').addEventListener('change', (e) => {
  renderQuickDishes(e.target.value);
});

function renderOrderCart() {
  const container = document.getElementById('order-cart-list');
  const sendBtn = document.getElementById('btn-send-to-chef');

  if (orderCart.length === 0) {
    container.innerHTML = `<p class="placeholder-text">Aún no has agregado platos a la comanda.</p>`;
    document.getElementById('order-subtotal').textContent = '$0 USD';
    document.getElementById('order-service').textContent = '$0 USD';
    document.getElementById('order-total').textContent = '$0 USD';
    sendBtn.disabled = true;
    return;
  }

  container.innerHTML = orderCart.map((item, idx) => `
    <div class="cart-item">
      <div class="cart-item-header">
        <strong>${item.name}</strong>
        <div class="cart-item-controls">
          <button type="button" class="qty-btn" data-action="dec" data-idx="${idx}">-</button>
          <span>${item.qty}</span>
          <button type="button" class="qty-btn" data-action="inc" data-idx="${idx}">+</button>
          <span style="color: #d4af37; font-size: 0.85rem; margin-left: 6px;">$${item.price * item.qty}</span>
        </div>
      </div>
      <input type="text" class="cart-note-input" data-idx="${idx}" value="${item.note}" placeholder="Nota para este plato (ej. sin pimienta, punto al dente)...">
    </div>
  `).join('');

  container.querySelectorAll('.qty-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.idx);
      if (btn.dataset.action === 'inc') {
        orderCart[idx].qty += 1;
      } else {
        orderCart[idx].qty -= 1;
        if (orderCart[idx].qty <= 0) orderCart.splice(idx, 1);
      }
      renderOrderCart();
    });
  });

  container.querySelectorAll('.cart-note-input').forEach(input => {
    input.addEventListener('input', (e) => {
      const idx = Number(e.target.dataset.idx);
      orderCart[idx].note = e.target.value;
    });
  });

  const subtotal = orderCart.reduce((acc, item) => acc + item.price * item.qty, 0);
  const service = Math.round(subtotal * 0.1);
  const total = subtotal + service;

  document.getElementById('order-subtotal').textContent = `$${subtotal} USD`;
  document.getElementById('order-service').textContent = `$${service} USD`;
  document.getElementById('order-total').textContent = `$${total} USD`;
  sendBtn.disabled = false;
}

document.getElementById('order-dispatch-form').addEventListener('submit', (e) => {
  e.preventDefault();
  requireAuth('Debes iniciar sesión para enviar la comanda al chef.', () => {
    if (orderCart.length === 0) return;

    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');

    const newOrder = {
      code: 'CMD-' + Math.floor(100 + Math.random() * 900),
      table: document.getElementById('order-table').value,
      priority: document.getElementById('order-priority').value,
      staff: document.getElementById('order-staff').value.trim(),
      status: 'pendiente',
      createdAt: `${hh}:${mm}`,
      generalNotes: document.getElementById('order-general-notes').value.trim(),
      items: JSON.parse(JSON.stringify(orderCart))
    };

    ordersList.unshift(newOrder);
    saveOrders();

    orderCart = [];
    document.getElementById('order-general-notes').value = '';
    renderOrderCart();
    renderKdsBoard();

    showToast(`Comanda #${newOrder.code} enviada al Chef (${newOrder.table})`);
    switchOrderSubView('cocina');
  });
});

function switchOrderSubView(viewName) {
  document.querySelectorAll('.mode-tab-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.orderView === viewName);
  });
  document.getElementById('panel-terminal-pedidos').style.display = viewName === 'terminal' ? 'grid' : 'none';
  document.getElementById('panel-monitor-cocina').style.display = viewName === 'cocina' ? 'block' : 'none';
  if (viewName === 'cocina') renderKdsBoard();
}

document.querySelectorAll('.mode-tab-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    switchOrderSubView(btn.dataset.orderView);
  });
});

document.querySelectorAll('[data-kds-filter]').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('[data-kds-filter]').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    kdsFilter = btn.dataset.kdsFilter;
    renderKdsBoard();
  });
});

document.getElementById('btn-clear-delivered').addEventListener('click', () => {
  ordersList = ordersList.filter(o => o.status !== 'entregado');
  saveOrders();
  renderKdsBoard();
  showToast('Comandas entregadas archivadas.');
});

function renderKdsBoard() {
  const board = document.getElementById('kds-board');
  const filtered = ordersList.filter(order => {
    if (kdsFilter === 'activos') return order.status !== 'entregado';
    return order.status === kdsFilter;
  });

  if (filtered.length === 0) {
    board.innerHTML = `<p class="placeholder-text" style="grid-column: 1/-1; text-align: center; padding: 3rem;">No hay comandas en esta vista.</p>`;
    return;
  }

  const statusLabels = {
    pendiente: 'Pendiente',
    preparando: 'En Preparación',
    listo: 'Listo para Servir',
    entregado: 'Entregado'
  };

  board.innerHTML = filtered.map(order => {
    let actionBtnHtml = '';
    if (order.status === 'pendiente') {
      actionBtnHtml = `<button type="button" class="btn-kds-action btn-kds-cook" data-code="${order.code}" data-next="preparando">Chef: Iniciar Preparación</button>`;
    } else if (order.status === 'preparando') {
      actionBtnHtml = `<button type="button" class="btn-kds-action btn-kds-ready" data-code="${order.code}" data-next="listo">Chef: Marcar Listo</button>`;
    } else if (order.status === 'listo') {
      actionBtnHtml = `<button type="button" class="btn-kds-action btn-kds-deliver" data-code="${order.code}" data-next="entregado">Mesero: Entregado en Mesa</button>`;
    }

    return `
      <article class="kds-ticket status-${order.status}">
        <div>
          <div class="kds-ticket-head">
            <div>
              <h4>#${order.code} · ${order.table}</h4>
              <p class="kds-meta">${order.createdAt} hs · ${order.staff} · <strong>${order.priority}</strong></p>
            </div>
            <span class="kds-status-pill pill-${order.status}">${statusLabels[order.status]}</span>
          </div>

          <ul class="kds-dishes" style="margin-top: 0.9rem;">
            ${order.items.map(it => `
              <li>
                <div class="kds-dish-row">
                  <span><strong>${it.qty}x</strong> ${it.name}</span>
                  <span>$${it.price * it.qty}</span>
                </div>
                ${it.note ? `<div class="kds-dish-note">Nota: ${it.note}</div>` : ''}
              </li>
            `).join('')}
          </ul>

          ${order.generalNotes ? `<div class="kds-general-note" style="margin-top: 0.75rem;"><strong>Indicaciones:</strong> ${order.generalNotes}</div>` : ''}
        </div>

        ${actionBtnHtml ? `<div class="kds-actions">${actionBtnHtml}</div>` : ''}
      </article>
    `;
  }).join('');

  board.querySelectorAll('.btn-kds-action').forEach(btn => {
    btn.addEventListener('click', () => {
      const target = ordersList.find(o => o.code === btn.dataset.code);
      if (!target) return;
      target.status = btn.dataset.next;
      saveOrders();
      renderKdsBoard();
      showToast(`Comanda #${target.code} actualizada a: ${statusLabels[target.status]}`);
    });
  });
}

window.addEventListener('storage', (e) => {
  if (e.key === ORDERS_KEY) {
    ordersList = loadOrders();
    updateKitchenBadges();
    renderKdsBoard();
  }
});

const tablesData = [
  { id: 'M-01', zone: 'terraza', zoneLabel: 'Terraza VIP', capacity: 2, shape: 'round' },
  { id: 'M-02', zone: 'terraza', zoneLabel: 'Terraza VIP', capacity: 4, shape: 'square' },
  { id: 'M-03', zone: 'terraza', zoneLabel: 'Terraza VIP', capacity: 6, shape: 'rect' },
  { id: 'M-04', zone: 'salon', zoneLabel: 'Salón Principal', capacity: 2, shape: 'round' },
  { id: 'M-05', zone: 'salon', zoneLabel: 'Salón Principal', capacity: 4, shape: 'square' },
  { id: 'M-06', zone: 'salon', zoneLabel: 'Salón Principal', capacity: 6, shape: 'rect' },
  { id: 'M-07', zone: 'salon', zoneLabel: 'Salón Principal', capacity: 8, shape: 'rect' },
  { id: 'M-08', zone: 'privado', zoneLabel: 'Cava Privada', capacity: 6, shape: 'rect' },
  { id: 'M-09', zone: 'privado', zoneLabel: 'Cava Privada', capacity: 10, shape: 'rect' }
];

function loadReservations() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) return JSON.parse(saved);
  } catch (e) {
    console.warn(e);
  }
  return [
    {
      code: 'HUA-4821',
      tableId: 'M-01',
      zoneLabel: 'Terraza VIP',
      guests: 2,
      date: new Date().toISOString().split('T')[0],
      time: '21:00',
      name: 'Carlos Mendoza',
      phone: '+54 9 388 412-9988',
      notes: 'Mesa junto a la baranda'
    }
  ];
}

function saveReservations() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state.reservations));
}

let state = {
  selectedTableId: null,
  selectedZone: 'all',
  guests: 2,
  date: '',
  time: '21:00',
  reservations: loadReservations()
};

const tablesGrid = document.getElementById('tables-grid');
const guestsSelect = document.getElementById('guests');
const dateInput = document.getElementById('date');
const timeSlots = document.querySelectorAll('.time-btn');
const filterBtns = document.querySelectorAll('.seccion-reservas .filter-btn');
const selectedDisplay = document.getElementById('selected-table-display');
const submitBtn = document.getElementById('submit-btn');
const bookingForm = document.getElementById('booking-form');
const reservationsListEl = document.getElementById('reservations-list');

const ticketModal = document.getElementById('ticket-modal');
const listModal = document.getElementById('list-modal');
const resCountBadge = document.getElementById('reservation-count');

function initReservations() {
  const today = new Date().toISOString().split('T')[0];
  dateInput.value = today;
  dateInput.min = today;
  state.date = today;

  renderTables();
  updateSelectedSummary();
  updateReservationBadge();
  setupReservationListeners();
}

function isTableOccupied(tableId) {
  return state.reservations.some(
    res => res.tableId === tableId && res.date === state.date && res.time === state.time
  );
}

function renderTables() {
  tablesGrid.innerHTML = '';

  const filteredTables = state.selectedZone === 'all'
    ? tablesData
    : tablesData.filter(t => t.zone === state.selectedZone);

  filteredTables.forEach(table => {
    const occupied = isTableOccupied(table.id);
    const needsExtraChairs = table.capacity < state.guests;
    const isSelected = state.selectedTableId === table.id;

    if (isSelected && occupied) {
      state.selectedTableId = null;
      updateSelectedSummary();
    }

    const card = document.createElement('div');
    card.className = 'table-card';
    if (occupied) card.classList.add('occupied');
    else if (isSelected) card.classList.add('selected');

    let statusHtml = '';
    if (occupied) {
      statusHtml = `<span class="table-status-tag tag-occupied">Reservada</span>`;
    } else if (needsExtraChairs) {
      statusHtml = `<span class="table-status-tag tag-extra">+ Sillas adicionales</span>`;
    }

    card.innerHTML = `
      <span class="table-zone">${table.zoneLabel}</span>
      <div class="table-shape ${table.shape}">${table.id}</div>
      <span class="table-cap">${table.capacity} Personas</span>
      ${statusHtml}
    `;

    if (!occupied) {
      card.addEventListener('click', () => selectTable(table.id));
    }

    tablesGrid.appendChild(card);
  });
}

function selectTable(tableId) {
  state.selectedTableId = state.selectedTableId === tableId ? null : tableId;
  renderTables();
  updateSelectedSummary();
}

function updateSelectedSummary() {
  if (!state.selectedTableId) {
    selectedDisplay.classList.remove('has-selection');
    selectedDisplay.innerHTML = `<span class="placeholder-text">Selecciona una mesa en el plano</span>`;
    submitBtn.disabled = true;
    return;
  }

  const table = tablesData.find(t => t.id === state.selectedTableId);
  const extraInfo = table.capacity < state.guests
    ? `<p class="capacity-note">✦ Se añadirán sillas extra para ${state.guests} comensales.</p>`
    : '';

  selectedDisplay.classList.add('has-selection');
  selectedDisplay.innerHTML = `
    <div class="selected-summary">
      <div>
        <strong>Mesa ${table.id}</strong>
        <p style="font-size: 0.75rem; color: #9a9a9a;">${table.zoneLabel}</p>
      </div>
      <span>Capacidad base: ${table.capacity} pers.</span>
    </div>
    ${extraInfo}
  `;
  submitBtn.disabled = false;
}

function setupReservationListeners() {
  guestsSelect.addEventListener('change', (e) => {
    state.guests = parseInt(e.target.value, 10);
    renderTables();
    updateSelectedSummary();
  });

  dateInput.addEventListener('change', (e) => {
    state.date = e.target.value;
    renderTables();
  });

  timeSlots.forEach(btn => {
    btn.addEventListener('click', () => {
      timeSlots.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      state.time = btn.dataset.time;
      renderTables();
    });
  });

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      state.selectedZone = btn.dataset.zone;
      renderTables();
    });
  });

  bookingForm.addEventListener('submit', (e) => {
    e.preventDefault();
    requireAuth('Regístrate o inicia sesión para confirmar tu reserva.', () => {
      if (!state.selectedTableId) return;

      const table = tablesData.find(t => t.id === state.selectedTableId);
      const randomCode = 'HUA-' + Math.floor(1000 + Math.random() * 9000);

      const newReservation = {
        code: randomCode,
        tableId: table.id,
        zoneLabel: table.zoneLabel,
        guests: state.guests,
        date: state.date,
        time: state.time,
        name: document.getElementById('customer-name').value.trim(),
        phone: document.getElementById('customer-phone').value.trim(),
        notes: document.getElementById('notes').value.trim()
      };

      state.reservations.push(newReservation);
      saveReservations();
      showTicket(newReservation);

      state.selectedTableId = null;
      bookingForm.reset();
      guestsSelect.value = state.guests;
      dateInput.value = state.date;
      prefillUserForms();

      updateSelectedSummary();
      updateReservationBadge();
      renderTables();
    });
  });

  reservationsListEl.addEventListener('click', (e) => {
    const cancelBtn = e.target.closest('.btn-cancel');
    if (!cancelBtn) return;

    const code = cancelBtn.dataset.code;
    state.reservations = state.reservations.filter(res => res.code !== code);
    saveReservations();
    updateReservationBadge();
    renderReservationsList();
    renderTables();
  });

  document.getElementById('close-ticket').addEventListener('click', () => ticketModal.classList.remove('open'));
  document.getElementById('btn-new-booking').addEventListener('click', () => ticketModal.classList.remove('open'));

  document.getElementById('btn-view-reservations').addEventListener('click', () => {
    renderReservationsList();
    listModal.classList.add('open');
  });
  document.getElementById('close-list').addEventListener('click', () => listModal.classList.remove('open'));

  [ticketModal, listModal].forEach(modal => {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) modal.classList.remove('open');
    });
  });
}

function showTicket(res) {
  document.getElementById('ticket-code').textContent = `#${res.code}`;
  document.getElementById('ticket-details').innerHTML = `
    <div class="ticket-row"><span>Titular:</span><span>${res.name}</span></div>
    <div class="ticket-row"><span>Mesa Asignada:</span><span style="color: #d4af37;">${res.tableId} (${res.zoneLabel})</span></div>
    <div class="ticket-row"><span>Comensales:</span><span>${res.guests} ${res.guests === 1 ? 'Persona' : 'Personas'}</span></div>
    <div class="ticket-row"><span>Fecha y Hora:</span><span>${res.date} • ${res.time} hs</span></div>
    <div class="ticket-row"><span>Teléfono:</span><span>${res.phone}</span></div>
    ${res.notes ? `<div class="ticket-row"><span>Notas:</span><span>${res.notes}</span></div>` : ''}
  `;
  ticketModal.classList.add('open');
}

function updateReservationBadge() {
  resCountBadge.textContent = state.reservations.length;
}

function renderReservationsList() {
  if (state.reservations.length === 0) {
    reservationsListEl.innerHTML = `<p style="color: #9a9a9a; text-align: center; padding: 2rem;">No hay reservas registradas aún.</p>`;
    return;
  }

  reservationsListEl.innerHTML = state.reservations.map(res => `
    <div class="res-item">
      <div class="res-info">
        <h4>${res.name} — Mesa ${res.tableId} (${res.zoneLabel})</h4>
        <p>${res.date} a las ${res.time} hs • ${res.guests} personas • Cód: #${res.code}</p>
      </div>
      <button type="button" class="btn-cancel" data-code="${res.code}">Cancelar</button>
    </div>
  `).join('');
}

loadSession();
renderQuickDishes();
renderOrderCart();
updateKitchenBadges();
renderKdsBoard();
initReservations();
