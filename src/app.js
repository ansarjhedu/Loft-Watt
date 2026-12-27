(() => {
  const $ = id => document.getElementById(id);
  const store = { get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode */ } } };

  const menu = $('menu');
  menu.addEventListener('click', () => {
    const open = menu.getAttribute('aria-expanded') !== 'true';
    menu.setAttribute('aria-expanded', open);
    $('nav').classList.toggle('open', open);
  });

  const calc = $('calc');
  if (calc) {
    const rates = JSON.parse(calc.dataset.rates);
    const money = d => d < 1 ? `${+(d * 100).toFixed(d < 0.1 ? 1 : 0)}¢` : d.toLocaleString('en-US', { style: 'currency', currency: 'USD' });
    const radios = [...calc.querySelectorAll('[name=preset]')];
    const show = () => {
      const w = +$('watts').value, p = +$('price').value, h = +$('hours').value;
      const ok = w > 0 && p > 0, hour = w / 1000 * p / 100;
      $('hours-out').textContent = h;
      $('r-hour').textContent = ok ? money(hour) : '–';
      $('r-day').textContent = ok ? money(hour * h) : '–';
      $('r-month').textContent = ok ? money(hour * h * 30) : '–';
      $('r-kwh').textContent = ok ? `${(w / 1000 * h * 30).toLocaleString('en-US', { maximumFractionDigits: 1 })} kWh` : '–';
    };
    const saved = store.get('calc');
    if (saved) {
      for (const k of 'fixed' in calc.dataset ? ['price', 'state'] : ['watts', 'price', 'state', 'hours']) if (saved[k]) $(k).value = saved[k];
      if (rates[$('state').value]) $('price').value = rates[$('state').value];
    }
    const match = () => radios.forEach(r => { r.checked = r.value === $('watts').value; });
    match();
    calc.addEventListener('input', e => {
      if (e.target.name === 'preset') $('watts').value = e.target.value;
      if (e.target.id === 'watts') match();
      if (e.target.id === 'state' && rates[e.target.value]) $('price').value = rates[e.target.value];
      if (e.target.id === 'price') $('state').value = 'own';
      show();
      store.set('calc', { watts: $('watts').value, price: $('price').value, state: $('state').value, hours: $('hours').value });
    });
    calc.addEventListener('submit', e => e.preventDefault());
    show();
  }

  const checks = $('checks');
  if (checks) {
    const boxes = [...checks.querySelectorAll('input')], saved = store.get('checks') || [];
    boxes.forEach(b => { b.checked = saved.includes(b.id); });
    checks.addEventListener('change', () => store.set('checks', boxes.filter(b => b.checked).map(b => b.id)));
  }
})();
