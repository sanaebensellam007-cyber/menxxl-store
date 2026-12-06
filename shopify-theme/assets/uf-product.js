/* Unfelt product page: pack picker, option chips, gallery. */
if (!customElements.get('uf-pack')) {
  class UfPack extends HTMLElement {
    connectedCallback() {
      this.variants = JSON.parse(this.querySelector('[data-uf-variants]').textContent);
      this.names = JSON.parse(this.dataset.options || '[]').filter(Boolean);
      this.sel = {};
      this.querySelectorAll('input[data-uf-opt]:checked').forEach((i) => (this.sel[i.dataset.ufOpt] = i.value));
      this.addEventListener('change', (e) => {
        const i = e.target;
        if (i.matches && i.matches('input[data-uf-opt]')) {
          this.sel[i.dataset.ufOpt] = i.value;
          this.update();
        }
      });
      this.querySelectorAll('[data-uf-pick-pack]').forEach((b) =>
        b.addEventListener('click', () => {
          const card = this.querySelector(`[data-uf-pack-card="${CSS.escape(b.dataset.ufPickPack)}"]`);
          if (!card) return;
          card.hidden = false;
          const input = card.querySelector('input');
          input.checked = true;
          this.sel[input.dataset.ufOpt] = input.value;
          b.hidden = true;
          this.update();
        })
      );
      const main = this.querySelector('[data-uf-main]');
      this.querySelectorAll('[data-uf-thumb]').forEach((t) =>
        t.addEventListener('click', () => {
          if (!main) return;
          main.removeAttribute('srcset');
          main.src = t.dataset.src;
          main.alt = t.dataset.alt || '';
          this.querySelectorAll('[data-uf-thumb]').forEach((x) => x.classList.toggle('is-on', x === t));
        })
      );
      this.update();
    }
    update() {
      const btn = this.querySelector('[data-uf-submit]');
      const label = btn.querySelector('span');
      const idInput = this.querySelector('input[name="id"]');
      const packName = this.names.find((n) => n === 'Pack');
      const card = packName && this.sel[packName] ? this.querySelector(`[data-uf-pack-card="${CSS.escape(this.sel[packName])}"]`) : null;
      const over = document.documentElement.classList.contains('uf-sale-over');
      const mix = this.querySelector('[data-uf-mix]');
      if (mix) mix.textContent = card && card.dataset.mix ? `In your pack: ${card.dataset.mix}` : '';
      const missing = this.names.filter((n) => !this.sel[n]);
      if (missing.length) {
        btn.disabled = true;
        label.textContent = `Select your ${missing[0].toLowerCase()}`;
        return;
      }
      const v = this.variants.find((x) => this.names.every((n, i) => x.o[i] === this.sel[n]));
      if (!v) {
        btn.disabled = true;
        label.textContent = 'Unavailable';
        return;
      }
      idInput.value = v.id;
      btn.disabled = !v.a;
      const total = card ? (over ? card.dataset.totalNormal : card.dataset.total) : v.p;
      label.textContent = v.a ? `Add to cart · ${total}` : 'Sold out';
      const price = this.querySelector('[data-uf-price]');
      if (price) price.textContent = v.p;
    }
  }
  customElements.define('uf-pack', UfPack);
}
