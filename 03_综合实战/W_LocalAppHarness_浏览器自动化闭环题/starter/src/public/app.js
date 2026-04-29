const events = [];
window.__HARNESS_EVENTS__ = events;

const state = {
  user: null,
  cartCount: 0,
  subtotal: 0,
  discount: 0,
};

function log(type, data = {}) {
  events.push({ type, data, at: new Date().toISOString() });
}

function $(selector) {
  return document.querySelector(selector);
}

function updateCart() {
  $('#cart-count').textContent = `Cart: ${state.cartCount} items`;
  $('#total').textContent = `Total: $${state.subtotal - state.discount}`;
}

$('[data-testid="open-login"]').addEventListener('click', () => {
  $('#account-panel').hidden = false;
  $('#status').textContent = 'Login form open';
  log('login.opened');
});

$('[data-testid="continue-login"]').addEventListener('click', () => {
  const name = $('#name').value.trim();
  const email = $('#email').value.trim();
  state.user = { name, email };
  $('#account-panel').hidden = true;
  $('#status').textContent = `Signed in as ${name}`;
  log('login.completed', { name, email });
});

$('#catalog-panel button').addEventListener('click', () => {
  state.cartCount += 1;
  state.subtotal += 100;
  updateCart();
  log('cart.item_added', { sku: 'lamp', subtotal: state.subtotal });
});

$('[data-testid="apply-coupon"]').addEventListener('click', () => {
  const coupon = $('#coupon').value.trim().toUpperCase();
  $('#status').textContent = 'Checking coupon...';
  log('coupon.check_started', { coupon });
  window.setTimeout(() => {
    state.discount = coupon === 'TENOFF' ? 10 : 0;
    updateCart();
    $('#status').textContent = state.discount > 0 ? 'Coupon TENOFF applied' : 'Coupon rejected';
    log('coupon.check_completed', { coupon, discount: state.discount });
  }, 260);
});

$('[data-testid="place-order"]').addEventListener('click', () => {
  $('#status').textContent = 'Submitting order...';
  log('order.submit_started');
  window.setTimeout(() => {
    const name = state.user?.name || 'guest';
    $('#confirmation').textContent = `Order confirmed for ${name}`;
    $('#status').textContent = `Order ORD-${name.toUpperCase()}-001 complete`;
    log('order.completed', { name, orderId: `ORD-${name.toUpperCase()}-001` });
  }, 220);
});

updateCart();
log('app.loaded');
