document.addEventListener('DOMContentLoaded', () => {
  const menu = document.querySelector('#menu-toggle');
  const nav = document.querySelector('#site-nav');
  if (menu && nav) {
    menu.addEventListener('click', () => {
      const open = nav.classList.toggle('open');
      menu.setAttribute('aria-expanded', String(open));
      menu.textContent = open ? 'Close' : 'Menu';
    });
  }

  const form = document.querySelector('#booking-form');
  if (!form) return;
  const room = document.querySelector('#room-type');
  const nights = document.querySelector('#nights');
  const breakfast = document.querySelector('#breakfast');
  const output = document.querySelector('#cost-output');
  const prices = { standard: 2100, deluxe: 2800, family: 3800 };
  const rupees = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });

  const calculate = () => {
    const roomPrice = prices[room.value] || prices.standard;
    const total = (roomPrice + (breakfast.value === 'yes' ? 300 : 0)) * Math.max(1, Number(nights.value) || 1);
    output.textContent = rupees.format(total);
  };
  [room, nights, breakfast].forEach((control) => control.addEventListener('change', calculate));
  nights.addEventListener('input', calculate);

  const params = new URLSearchParams(window.location.search);
  if (params.get('room') && prices[params.get('room')]) room.value = params.get('room');
  calculate();

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const isoToday = today.toISOString().split('T')[0];
  const checkIn = document.querySelector('#check-in');
  checkIn.min = isoToday;

  const rules = {
    fullName: { label: 'Full name', test: (v) => v.trim().length >= 2, message: 'Enter your full name (minimum 2 characters).' },
    phone: { label: 'Phone number', test: (v) => /^\d{10}$/.test(v.replace(/\s+/g, '')), message: 'Phone number must be exactly 10 digits.' },
    email: { label: 'Email address', test: (v) => !v || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), message: 'Enter a valid email address, or leave it blank.' },
    checkIn: { label: 'Check-in date', test: (v) => Boolean(v) && v >= isoToday, message: 'Choose a check-in date that is today or later.' },
    nights: { label: 'Number of nights', test: (v) => Number.isInteger(Number(v)) && Number(v) >= 1 && Number(v) <= 30, message: 'Number of nights must be between 1 and 30.' },
    policy: { label: 'Booking policy', test: () => document.querySelector('#policy').checked, message: 'Please accept the booking policy.' }
  };
  const errorsBox = document.querySelector('#form-errors');
  const validate = () => {
    const errors = [];
    Object.entries(rules).forEach(([key, rule]) => {
      const input = form.elements[key] || document.querySelector(`#${key}`);
      const value = input?.type === 'checkbox' ? input.checked : input?.value || '';
      const error = document.querySelector(`[data-error="${key}"]`);
      const invalid = !rule.test(value);
      if (error) error.textContent = invalid ? rule.message : '';
      if (invalid) errors.push(rule.message);
    });
    errorsBox.hidden = errors.length === 0;
    errorsBox.innerHTML = errors.length ? `<strong>Please review the following:</strong><ul>${errors.map((error) => `<li>${error}</li>`).join('')}</ul>` : '';
    return errors.length === 0;
  };
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!validate()) { form.querySelector('.field-error:not(:empty)')?.previousElementSibling?.focus(); return; }
    const name = document.querySelector('#full-name').value.trim();
    alert(`Thank you, ${name}! Your booking enquiry has been received. The Sunrise Residency team will contact you shortly.`);
    form.reset();
    nights.value = 1;
    checkIn.min = isoToday;
    calculate();
  });
  form.addEventListener('input', (event) => { if (event.target.matches('input, select, textarea')) validate(); });
});
