/* Unfelt: sale countdowns, cart drawer upgrades/add-ons/protection, free gift at the threshold. */
(function () {
  const UF = window.UF || {};
  const SECTIONS = 'cart-drawer,cart-icon-bubble';
  const pad = (n) => String(n).padStart(2, '0');

  function tick() {
    const now = Date.now();
    if (UF.saleEnd && now >= UF.saleEnd * 1000) document.documentElement.classList.add('uf-sale-over');
    document.querySelectorAll('[data-uf-clock]').forEach((el) => {
      let s = Math.max(0, Math.floor((Number(el.dataset.end) * 1000 - now) / 1000));
      const d = Math.floor(s / 86400);
      s %= 86400;
      const h = Math.floor(s / 3600);
      s %= 3600;
      const m = Math.floor(s / 60);
      el.textContent = `${d ? d + 'd ' : ''}${pad(h)}h ${pad(m)}m ${pad(s % 60)}s`;
    });
  }
  tick();
  setInterval(tick, 1000);

  const url = (k) => ((window.routes && window.routes[k]) || '/cart') + '.js';
  async function post(path, body) {
    const r = await fetch(path, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(body) });
    return r.json();
  }
  function apply(sections) {
    if (!sections) return;
    const drawer = document.querySelector('cart-drawer');
    if (drawer && sections['cart-drawer']) {
      const doc = new DOMParser().parseFromString(sections['cart-drawer'], 'text/html');
      const next = doc.querySelector('#CartDrawer');
      const cur = document.querySelector('#CartDrawer');
      if (next && cur) cur.innerHTML = next.innerHTML;
      const empty = doc.querySelector('cart-drawer.is-empty');
      drawer.classList.toggle('is-empty', !!empty);
      const overlay = drawer.querySelector('#CartDrawer-Overlay');
      if (overlay) overlay.addEventListener('click', () => drawer.close());
    }
    const bubble = document.getElementById('cart-icon-bubble');
    if (bubble && sections['cart-icon-bubble']) {
      const b = new DOMParser().parseFromString(sections['cart-icon-bubble'], 'text/html').querySelector('.shopify-section');
      if (b) bubble.innerHTML = b.innerHTML;
    }
  }
  async function sections() {
    const r = await fetch(`${(window.Shopify && Shopify.routes && Shopify.routes.root) || '/'}?sections=${SECTIONS}`);
    return r.json();
  }

  let syncing = false;
  async function syncGift() {
    if (syncing || !UF.gift || !UF.giftMin) return;
    syncing = true;
    try {
      const cart = await (await fetch(url('cart_url'))).json();
      let qual = 0;
      let gift = null;
      cart.items.forEach((i) => {
        if (i.variant_id === UF.gift) gift = i;
        else if (i.variant_id !== UF.protect) qual += i.final_line_price;
      });
      let changed = false;
      if (qual >= UF.giftMin && !gift) {
        await post(url('cart_add_url'), { items: [{ id: UF.gift, quantity: 1 }] });
        changed = true;
      } else if (gift && (qual < UF.giftMin || gift.quantity > 1)) {
        await post(url('cart_change_url'), { id: gift.key, quantity: qual < UF.giftMin ? 0 : 1 });
        changed = true;
      }
      if (changed) apply(await sections());
    } catch (e) {
      console.warn('[Unfelt] gift sync', e);
    } finally {
      syncing = false;
    }
  }

  document.addEventListener('click', async (e) => {
    const up = e.target.closest('[data-uf-upgrade]');
    const add = e.target.closest('[data-uf-add]');
    if (!up && !add) return;
    e.preventDefault();
    const btn = up || add;
    btn.disabled = true;
    btn.classList.add('is-busy');
    try {
      if (up) await post(url('cart_change_url'), { id: up.dataset.key, quantity: 0 });
      const res = await post(url('cart_add_url'), {
        items: [{ id: Number(btn.dataset.variant), quantity: Number(btn.dataset.qty || 1) }],
        sections: SECTIONS,
      });
      if (res.sections) apply(res.sections);
      else apply(await sections());
      await syncGift();
    } catch (err) {
      console.warn('[Unfelt] cart action', err);
      btn.disabled = false;
    }
  });

  document.addEventListener('change', async (e) => {
    const box = e.target.closest('[data-uf-protect]');
    if (!box) return;
    box.disabled = true;
    try {
      let res;
      if (box.checked) res = await post(url('cart_add_url'), { items: [{ id: Number(box.dataset.variant), quantity: 1 }], sections: SECTIONS });
      else res = await post(url('cart_change_url'), { id: box.dataset.key, quantity: 0, sections: SECTIONS });
      apply(res.sections || (await sections()));
    } catch (err) {
      console.warn('[Unfelt] protection', err);
      box.disabled = false;
    }
  });

  function hook() {
    if (typeof subscribe === 'function' && typeof PUB_SUB_EVENTS !== 'undefined') {
      subscribe(PUB_SUB_EVENTS.cartUpdate, () => setTimeout(syncGift, 60));
    }
    syncGift();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', hook);
  else hook();
})();
