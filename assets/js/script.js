
/* =============================================
   BOOKING STATE — all selections stored here
============================================= */
const booking = {
  service:   null,
  price:     null,
  location:  null,
  locAddr:   null,
  date:      null,
  dateIdx:   null,
  time:      null,
  payment:   'Bank Transfer'
};

/* Simulated pre-booked slots per date index (0 = today) */
const takenSlots = {
  0: ['9:00 AM', '10:30 AM', '2:00 PM'],
  2: ['9:30 AM', '11:00 AM', '3:00 PM'],
  4: ['1:00 PM', '4:00 PM'],
  6: ['10:00 AM', '2:30 PM', '5:00 PM']
};

const allSlots = [
  '9:00 AM','9:30 AM','10:00 AM','10:30 AM',
  '11:00 AM','11:30 AM','12:00 PM','1:00 PM',
  '1:30 PM','2:00 PM','2:30 PM','3:00 PM',
  '3:30 PM','4:00 PM','4:30 PM','5:00 PM'
];

const DAYS   = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

/* =============================================
   LOADER
============================================= */
window.addEventListener('load', () => {
  setTimeout(() => {
    document.getElementById('loader').classList.add('out');
    /* Show sticky bar after hero has been visible for a moment */
    setTimeout(() => {
      document.getElementById('sticky-bar').classList.add('up');
    }, 2200);
  }, 1700);
});

/* =============================================
   NAV — add scrolled class
============================================= */
const navbar = document.getElementById('navbar');
window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 70);
}, { passive: true });

/* =============================================
   SCROLL REVEAL
============================================= */
const revealObserver = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.classList.add('visible');
    }
  });
}, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

/* =============================================
   LIGHTBOX
============================================= */
function openLightbox(src) {
  document.getElementById('lightbox-img').src = src;
  document.getElementById('lightbox').classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeLightbox() {
  document.getElementById('lightbox').classList.remove('open');
  document.body.style.overflow = '';
}

document.getElementById('lightbox').addEventListener('click', function(e) {
  if (e.target === this) closeLightbox();
});

document.addEventListener('keydown', e => {
  if (e.key === 'Escape') closeLightbox();
});

/* =============================================
   BOOKING: Service picker
============================================= */
function pickService(el) {
  document.querySelectorAll('.svc-tile').forEach(t => t.classList.remove('chosen'));
  el.classList.add('chosen');
  booking.service = el.dataset.svc;
  booking.price   = el.dataset.price;
}

/* =============================================
   BOOKING: Location picker
============================================= */
function pickLocation(el) {
  document.querySelectorAll('.loc-tile').forEach(t => t.classList.remove('chosen'));
  el.classList.add('chosen');
  booking.location = el.dataset.loc;
  booking.locAddr  = el.dataset.addr;
}

/* =============================================
   BOOKING: Generate 14-day date grid
============================================= */
function buildDateGrid() {
  const grid  = document.getElementById('date-grid');
  const today = new Date();
  grid.innerHTML = '';

  for (let i = 0; i < 14; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() + i);

    const tile = document.createElement('div');
    tile.className = 'date-tile' + (i === 0 ? '' : '');
    tile.dataset.idx  = i;
    tile.dataset.label = `${DAYS[d.getDay()]} ${d.getDate()} ${MONTHS[d.getMonth()]}`;

    tile.innerHTML = `
      <span class="dt-day">${DAYS[d.getDay()]}</span>
      <span class="dt-num">${d.getDate()}</span>`;

    tile.addEventListener('click', () => {
      document.querySelectorAll('.date-tile').forEach(t => t.classList.remove('chosen'));
      tile.classList.add('chosen');
      booking.date    = tile.dataset.label;
      booking.dateIdx = parseInt(tile.dataset.idx);
      buildTimeGrid(booking.dateIdx);
    });

    grid.appendChild(tile);
  }
}

/* =============================================
   BOOKING: Generate time slots
============================================= */
function buildTimeGrid(dayIdx) {
  const grid   = document.getElementById('time-grid');
  const taken  = takenSlots[dayIdx] || [];
  grid.innerHTML = '';

  allSlots.forEach(slot => {
    const tile = document.createElement('div');
    tile.className = 'time-tile' + (taken.includes(slot) ? ' taken' : '');
    tile.textContent = slot;

    if (!taken.includes(slot)) {
      tile.addEventListener('click', () => {
        document.querySelectorAll('.time-tile:not(.taken)').forEach(t => t.classList.remove('chosen'));
        tile.classList.add('chosen');
        booking.time = slot;
      });
    }

    grid.appendChild(tile);
  });
}

/* =============================================
   BOOKING: Payment picker
============================================= */
function pickPay(el) {
  document.querySelectorAll('.pay-tile').forEach(t => t.classList.remove('chosen'));
  el.classList.add('chosen');
  booking.payment = el.querySelector('.pay-name').textContent;
}

/* =============================================
   BOOKING: Step navigation
============================================= */
function nextStep(to) {

  /* Validation per step */
  const from = getCurrentStep();

  if (from === 1 && to === 2 && !booking.service) {
    alert('Please select a service to continue.'); return;
  }
  if (from === 2 && to === 3 && !booking.location) {
    alert('Please choose a branch location to continue.'); return;
  }
  if (from === 3 && to === 4 && !booking.date) {
    alert('Please select a date to continue.'); return;
  }
  if (from === 4 && to === 5 && !booking.time) {
    alert('Please select a time slot to continue.'); return;
  }

  /* Build dynamic grids when entering relevant steps */
  if (to === 3) buildDateGrid();
  if (to === 4 && booking.dateIdx != null) buildTimeGrid(booking.dateIdx);
  if (to === 5) populateSummary();

  /* Switch panels */
  document.querySelectorAll('.step').forEach(s => s.classList.remove('active'));
  document.getElementById(`step-${to}`).classList.add('active');

  /* Update progress */
  updateProgress(to);

  /* Scroll to top of booking */
  document.getElementById('booking').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function getCurrentStep() {
  for (let i = 1; i <= 5; i++) {
    if (document.getElementById(`step-${i}`).classList.contains('active')) return i;
  }
  return 1;
}

function updateProgress(active) {
  for (let i = 1; i <= 5; i++) {
    const dot  = document.getElementById(`dot-${i}`);
    dot.classList.remove('active', 'done');
    if (i < active)  dot.classList.add('done');
    if (i === active) dot.classList.add('active');
  }
  for (let i = 1; i <= 4; i++) {
    document.getElementById(`line-${i}`)
      .classList.toggle('done', i < active);
  }
}

/* =============================================
   BOOKING: Populate confirmation summary
============================================= */
function populateSummary() {
  document.getElementById('conf-svc').textContent   = booking.service  || '—';
  document.getElementById('conf-loc').textContent   = booking.locAddr  || '—';
  document.getElementById('conf-date').textContent  = booking.date     || '—';
  document.getElementById('conf-time').textContent  = booking.time     || '—';
  document.getElementById('conf-price').textContent = booking.price    || '—';
}

/* =============================================
   BOOKING: Final confirmation
============================================= */
function confirmBooking() {
  const name  = document.getElementById('f-name').value.trim();
  const phone = document.getElementById('f-phone').value.trim();

  if (!name || !phone) {
    alert('Please enter your name and phone number.'); return;
  }

  /* Lock the slot in simulation */
  const idx = booking.dateIdx ?? 0;
  if (!takenSlots[idx]) takenSlots[idx] = [];
  if (booking.time) takenSlots[idx].push(booking.time);

  /* Generate booking reference */
  const ref = 'BW-' + (Math.floor(1000 + Math.random() * 9000));

  /* Hide form, show success */
  document.getElementById('prog-track').style.display  = 'none';
  document.getElementById('booking-form').style.display = 'none';
  document.getElementById('success-ref').textContent    = `Booking Ref: #${ref}`;

  const success = document.getElementById('booking-success');
  success.classList.add('show');
  success.scrollIntoView({ behavior: 'smooth', block: 'center' });
}
