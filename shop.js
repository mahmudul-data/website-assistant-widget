// Lamps are drawn here: [name, price, stand, shade colour, shade path]
const LAMPS = [
  ['Moss', 89, 'M100 230V120', '#7FB77E', 'M55 122L75 55H125L145 122Z'], ['Orbit', 124, 'M100 230V128', '#F28C6A', 'M50 85A50 50 0 0 1 150 85A50 50 0 0 1 50 85Z'],
  ['Heron', 98, 'M70 230V80Q70 45 105 45', '#8FB8E8', 'M95 40L150 62L128 108L78 86Z'], ['Pebble', 64, 'M100 230V185', '#E8C1D8', 'M45 150Q45 90 100 90T155 150Q155 188 100 188T45 150Z'],
  ['Fold', 76, 'M100 230V130', '#F4DE8A', 'M60 130L70 60L85 72L100 56L115 72L130 60L140 130Z'], ['Column', 112, 'M100 230V205', '#C9BEEA', 'M70 205V65Q70 48 100 48T130 65V205Z']];
const list = document.getElementById('lamps');
LAMPS.forEach(([name, price, stand, colour, shade], i) => {
  const li = document.createElement('li');
  li.innerHTML = `<button aria-pressed="${i % 4 === 1 || i === 3}" style="--c:${colour}"><svg viewBox="0 0 200 260" aria-hidden="true"><circle class="glow" cx="100" cy="100" r="98"/><path d="${stand}" fill="none" stroke="#D9D4EC" stroke-width="7" stroke-linecap="round"/><path d="M60 236Q60 226 72 226H128Q140 226 140 236V240H60Z" fill="#D9D4EC"/><path class="shade" d="${shade}"/></svg><span><b>${name}</b><i>$${price}</i></span></button>`;
  const b = li.firstChild;
  b.onclick = () => b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true');
  list.append(li);
});
document.querySelectorAll('.try button').forEach(b => { b.onclick = () => { const a = document.querySelector('faq-assistant'); a.toggle(true); a.ask(b.textContent); }; });
