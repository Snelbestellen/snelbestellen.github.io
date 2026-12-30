const NUMMER = '31610382016';

// ===== PRIJZEN (in euro) =====
// Pas hier aan. Elk bedrag mag, bijv. 35 of 12.50. Zet null als je de prijs liever via WhatsApp geeft.
const PRIJZEN = {
  'AirPods':         { 'Pro 3': 34.99 },
  'Shirt':           { 'Volwassen': 24.99, 'Kids': 24.99 },
  'Trainingspak':    { 'Volwassen': 49.99, 'Kids': 49.99 }
};
// ===== KERSTDEAL =====
// Kerstsfeer staat aan tot en met 25 december. De lagere prijzen gelden van 10 t/m vrijdag 25 december.
// Daarna gaat alles vanzelf terug naar normaal; je hoeft niks terug te zetten.
const KERST = { van: '2026-12-10', totEnMet: '2026-12-25', korting: { 'AirPods': 5, 'Shirt': 2.5 } };
const KERST_NU = new Date();
const KERSTSFEER = KERST_NU < new Date(KERST.totEnMet + 'T23:59:59');
const KERSTDEAL = KERSTSFEER && KERST_NU >= new Date(KERST.van + 'T00:00:00');
const NORMALE_PRIJZEN = JSON.parse(JSON.stringify(PRIJZEN));
if (KERSTDEAL) for (const p in PRIJZEN) for (const k in PRIJZEN[p])
  if (typeof PRIJZEN[p][k] === 'number') PRIJZEN[p][k] = Math.round((PRIJZEN[p][k] - (KERST.korting[p] || 0)) * 100) / 100;

const BEDRUKKING = 5;   // extra per shirt met naam en nummer
const SEIZOEN = '26/27';   // wordt achter een gekozen club gezet
const CLUBS = ['Ajax', 'PSV', 'Feyenoord', 'AZ', 'FC Twente', 'FC Utrecht', 'Nederland', 'Real Madrid', 'FC Barcelona', 'Atletico Madrid',
  'Manchester United', 'Manchester City', 'Liverpool', 'Arsenal', 'Chelsea', 'Tottenham', 'Bayern Munchen', 'Borussia Dortmund', 'PSG',
  'Juventus', 'AC Milan', 'Inter', 'AS Roma', 'Napoli', 'Benfica', 'FC Porto', 'Galatasaray', 'Fenerbahce', 'Al Nassr', 'Inter Miami',
  'Marokko', 'Turkije', 'Brazilie', 'Argentinie', 'Portugal', 'Frankrijk', 'Duitsland', 'Spanje', 'Engeland', 'Belgie', 'Italie'];

const euro = n => '€' + (Number.isInteger(n) ? n : n.toFixed(2).replace('.', ','));
const rond = n => Math.round(n * 100) / 100;
const aantalVan = v => Math.min(Math.max(parseInt(v.Aantal, 10) || 1, 1), 20);
function prijsVan(p, v, tabel = PRIJZEN) {
  const t = tabel[p] || {};
  let stuk = p === 'AirPods' ? t[v.Model] : p === 'Shirt' || p === 'Trainingspak' ? t[v.Maat === 'Kids' ? 'Kids' : 'Volwassen'] : null;
  if (p === 'Shirt' && typeof stuk === 'number' && metBedruk(v)) stuk = rond(stuk + BEDRUKKING);
  if (typeof stuk !== 'number' || !(stuk >= 0)) return null;
  const n = aantalVan(v);
  return { stuk, n, totaal: rond(stuk * n) };
}
const WA = document.querySelector('.zweef svg').outerHTML;
const MAND_ICOON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 4h2.2l2.4 11.2a1.6 1.6 0 0 0 1.6 1.3h8.4a1.6 1.6 0 0 0 1.6-1.2L21 8H6.3"/><circle cx="9.5" cy="20" r="1.4"/><circle cx="17.5" cy="20" r="1.4"/></svg>';
const naamVeld = document.getElementById('naam');
const $ = id => document.getElementById(id);
const opslag = {
  get(k, d) { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
};
try { naamVeld.value = localStorage.getItem('naam') || ''; } catch (e) {}

const waLink = tekst => 'https://wa.me/' + NUMMER + '?text=' + encodeURIComponent(tekst);
// Invoer opschonen: geen enters of opmaaktekens, zodat niemand de vorm van het bericht kan namaken.
const schoon = (s, max) => String(s || '').replace(/[\r\n\t*_~`#<>{}\[\]\\()]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max);
const naam = () => schoon(naamVeld.value, 40);
// Kort bestelnummer, zodat je in de chat makkelijk naar een bestelling verwijst.
const nieuweCode = () => Array.from({ length: 4 }, () => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[Math.floor(Math.random() * 32)]).join('');
let CODE = nieuweCode();

// Geen emoji: WhatsApp op pc maakt daar via een link vraagtekens van.
function waarden(kaart) {
  const v = {};
  kaart.querySelectorAll('[data-veld]').forEach(el => {
    const aan = el.classList.contains('opties') ? (el.querySelector('.aan') || {}) : null;
    v[el.dataset.veld] = schoon(aan ? (aan.dataset && aan.dataset.waarde) || aan.textContent : el.value, 40);
  });
  if (!metBedruk(v)) { delete v['Bedruk naam']; delete v['Bedruk nummer']; }
  return v;
}
const metBedruk = v => /^Met/.test(v.Bedrukking || '');
function bedrukTekst(v) {
  if (!metBedruk(v)) return '';
  const n = (v['Bedruk naam'] || '').toUpperCase(), nr = (v['Bedruk nummer'] || '').replace(/\D/g, '').slice(0, 2);
  return ' - bedrukking: ' + (n || 'naam nog doorgeven') + (nr ? ' nr ' + nr : ' - nummer nog doorgeven');
}
function samenvatting(p, v) {
  const n = aantalVan(v);
  if (p === 'AirPods') return n + 'x AirPods ' + (v.Model || '');
  if (p === 'Shirt') return n + 'x ' + (v['Club/seizoen'] || 'Shirt - club nog doorgeven') + ' ' + ({ Thuis: 'thuisshirt', Uit: 'uitshirt', Third: 'third shirt' }[v.Type] || 'shirt') + ' - maat ' + (v.Maat || '?') + bedrukTekst(v);
  if (p === 'Trainingspak') return n + 'x Trainingspak ' + (v['Club/seizoen'] || '(club nog doorgeven)') + (v.Kleur ? ' - kleur ' + v.Kleur : '') + ' - maat ' + (v.Maat || '?');
  return p;
}
const regelVan = it => samenvatting(it.p, it.v).replace(/\s+/g, ' ').trim();

// ===== Winkelmandje =====
let mandje = opslag.get('mandje', []).filter(it => it && PRIJZEN[it.p] && it.v).slice(0, 20);
const sleutelVan = it => it.p + '|' + JSON.stringify(Object.assign({}, it.v, { Aantal: '' }));
function mandTotaal() {
  let som = 0, zonder = 0;
  mandje.forEach(it => { const pr = prijsVan(it.p, it.v); if (pr) som += pr.totaal; else zonder++; });
  return { som: rond(som), zonder, stuks: mandje.reduce((n, it) => n + aantalVan(it.v), 0) };
}
function bericht() {
  if (!mandje.length) return '';
  const tot = mandTotaal(), regels = ['*BESTELLING #' + CODE + '*', ''];
  if (mandje.length === 1) {
    const it = mandje[0], pr = prijsVan(it.p, it.v);
    regels.push('*' + regelVan(it) + '*');
    if (pr) regels.push('Prijs: ' + euro(pr.totaal) + (pr.n > 1 ? ' - ' + pr.n + 'x ' + euro(pr.stuk) : ''));
  } else {
    mandje.forEach(it => { const pr = prijsVan(it.p, it.v); regels.push('*' + regelVan(it) + '*' + (pr ? ' (' + euro(pr.totaal) + ')' : '')); });
    regels.push('Totaal: ' + euro(tot.som) + (tot.zonder ? ' + prijs via WhatsApp' : ''));
  }
  regels.push('', 'Naam: ' + (naam() || '-'), '');
  regels.push(tot.zonder ? 'Hoi! Ik wil dit graag bestellen. Wat kost het en wanneer kan ik het hebben?' : 'Hoi! Ik wil dit graag bestellen. Wanneer kan ik het hebben?');
  return regels.join('\n');
}
function bewaarMand() { opslag.set('mandje', mandje); }
function inMandje(kaart) {
  const it = { p: kaart.dataset.product, v: waarden(kaart) };
  const al = mandje.find(x => sleutelVan(x) === sleutelVan(it));
  if (al) al.v.Aantal = String(Math.min(aantalVan(al.v) + aantalVan(it.v), 20));
  else { if (mandje.length >= 20) return toast('Je mandje zit vol'); mandje.push(it); }
  bewaarMand(); bijwerken();
  const knop = kaart.querySelector('.toevoegen');
  knop.classList.add('gelukt'); knop.querySelector('.tekst').textContent = 'Toegevoegd!';
  setTimeout(() => { knop.classList.remove('gelukt'); toonPrijzen(); }, 1300);
  const balk = $('mandbalk'); balk.classList.remove('pof'); void balk.offsetWidth; balk.classList.add('pof');
  toast('Toegevoegd aan je mandje');
}
function tekenMand() {
  const tot = mandTotaal(), leeg = !mandje.length;
  $('mandbalk').hidden = leeg;
  document.body.classList.toggle('met-mand', !leeg);
  $('mandaantal').textContent = tot.stuks + (tot.stuks === 1 ? ' product' : ' producten');
  $('mandtotaal').textContent = euro(tot.som) + (tot.zonder ? ' +' : '');
  const lijst = $('mandlijst');
  lijst.textContent = '';
  if (leeg) { lijst.innerHTML = '<p class="mand-leeg">Je mandje is leeg.</p>'; }
  mandje.forEach((it, i) => {
    const pr = prijsVan(it.p, it.v), rij = document.createElement('div');
    rij.className = 'mand-item';
    const tekst = document.createElement('div'); tekst.className = 'mand-tekst';
    const b = document.createElement('b'); b.textContent = regelVan(it).replace(/^\d+x /, '');
    const s = document.createElement('span'); s.textContent = pr ? euro(pr.totaal) + (pr.n > 1 ? ' (' + pr.n + ' x ' + euro(pr.stuk) + ')' : '') : 'prijs via WhatsApp';
    tekst.append(b, s);
    const st = document.createElement('div'); st.className = 'mand-stap';
    st.innerHTML = '<button type="button" data-min="' + i + '" aria-label="Minder">&minus;</button><span>' + aantalVan(it.v) + '</span><button type="button" data-plus="' + i + '" aria-label="Meer">+</button>';
    const x = document.createElement('button'); x.type = 'button'; x.className = 'mand-weg'; x.dataset.weg = i; x.setAttribute('aria-label', 'Verwijderen'); x.innerHTML = '&times;';
    rij.append(tekst, st, x); lijst.append(rij);
  });
  $('mandsom').textContent = euro(tot.som) + (tot.zonder ? ' + prijs via WhatsApp' : '');
  const bk = $('mandbestel');
  bk.querySelector('.tekst').textContent = 'Bestel via WhatsApp · ' + euro(tot.som);
  bk.classList.toggle('uit', leeg);
  const tekstNu = bericht();
  bk.href = leeg ? '#' : waLink(tekstNu);
  if (!leeg) voorbereiden(tekstNu);
}
function openMand() { $('mandpaneel').hidden = false; $('mandscherm').hidden = false; document.body.classList.add('mand-open'); $('mandnaam').value = naamVeld.value; }
function sluitMand() { $('mandpaneel').hidden = true; $('mandscherm').hidden = true; document.body.classList.remove('mand-open'); }

// Kerstsfeer: sneeuw, melding bovenaan en "Kerstdeal"-labels
if (KERSTSFEER) {
  document.body.classList.add('kerst');
  const sneeuw = document.createElement('div'); sneeuw.className = 'sneeuw'; sneeuw.setAttribute('aria-hidden', 'true');
  for (let i = 0; i < 40; i++) {
    const v = document.createElement('i');
    v.style.left = (Math.random() * 100) + '%';
    v.style.animationDuration = (8 + Math.random() * 10) + 's';
    v.style.animationDelay = (-Math.random() * 18) + 's';
    v.style.width = v.style.height = (3 + Math.random() * 5) + 'px';
    v.style.opacity = (.3 + Math.random() * .5).toFixed(2);
    sneeuw.append(v);
  }
  document.body.prepend(sneeuw);
  const balk = document.createElement('div'); balk.className = 'kerstbalk';
  balk.textContent = KERSTDEAL ? '🎄 Kerstdeal: alles goedkoper t/m vr 25 december. Wees snel!' : '🎄 Kerstdeals vanaf vrijdag 11 december: alles goedkoper!';
  const h1 = document.querySelector('.hero h1'); if (h1) h1.before(balk);
  if (KERSTDEAL) document.querySelectorAll('.deal').forEach(d => d.textContent = 'Kerstdeal');
}

// Prijzen op de kaarten zetten
function toonPrijzen() {
  document.querySelectorAll('.product').forEach(kaart => {
    const p = kaart.dataset.product, pr = prijsVan(p, waarden(kaart));
    const vak = kaart.querySelector('.prijs'), knop = kaart.querySelector('.toevoegen');
    const oud = KERSTDEAL ? prijsVan(p, waarden(kaart), NORMALE_PRIJZEN) : null;
    const doorgestreept = pr && oud && oud.totaal > pr.totaal ? '<s class="oud">' + euro(oud.totaal) + '</s> ' : '';
    if (vak) vak.innerHTML = pr ? doorgestreept + euro(pr.totaal) + (pr.n > 1 ? ' <small>' + pr.n + ' x ' + euro(pr.stuk) + '</small>' : '') : '<small>Prijs via WhatsApp</small>';
    if (knop && !knop.classList.contains('gelukt')) knop.querySelector('.tekst').textContent = 'In mandje' + (pr ? ' · ' + euro(pr.totaal) : '');
  });
}

// Elke bestelling gaat ook versleuteld naar de Bestellingen-app (via ntfy.sh). Alleen die app kan hem lezen.
const K = window.KOPPELING || null;
const b64 = buf => btoa(String.fromCharCode(...new Uint8Array(buf)));
const vanB64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
let pubSleutel = null, ecSleutel = null;
async function versleutel(tekst) {
  if (!pubSleutel) pubSleutel = await crypto.subtle.importKey('spki', vanB64(K.pub), { name: 'RSA-OAEP', hash: 'SHA-256' }, false, ['encrypt']);
  const aes = await crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, true, ['encrypt']);
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const d = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, aes, new TextEncoder().encode(tekst));
  const k = await crypto.subtle.encrypt({ name: 'RSA-OAEP' }, pubSleutel, await crypto.subtle.exportKey('raw', aes));
  const uit = { k: b64(k), iv: b64(iv), d: b64(d) };
  // Tweede kopie voor de live-pagina op je telefoon (korte EC-sleutel).
  if (K.ecpub) {
    if (!ecSleutel) ecSleutel = await crypto.subtle.importKey('raw', vanB64(K.ecpub), { name: 'ECDH', namedCurve: 'P-256' }, false, []);
    const eph = await crypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveKey']);
    const gedeeld = await crypto.subtle.deriveKey({ name: 'ECDH', public: ecSleutel }, eph.privateKey, { name: 'AES-GCM', length: 256 }, false, ['encrypt']);
    const iv2 = crypto.getRandomValues(new Uint8Array(12));
    uit.e = b64(await crypto.subtle.exportKey('raw', eph.publicKey));
    uit.iv2 = b64(iv2);
    uit.d2 = b64(await crypto.subtle.encrypt({ name: 'AES-GCM', iv: iv2 }, gedeeld, new TextEncoder().encode(tekst)));
  }
  return JSON.stringify(uit);
}
let klaar = null;   // { tekst, body }: vooraf versleuteld, zodat de klik meteen kan versturen
function voorbereiden(tekst) {
  if (!K || !window.crypto || !crypto.subtle) return;
  if (klaar && klaar.tekst === tekst) return;
  const item = { tekst, body: null };
  klaar = item;
  versleutel(tekst).then(b => { item.body = b; }).catch(() => {});
}
// Rem: hoogstens 5 bestellingen per 10 minuten vanaf hetzelfde apparaat naar je app/telefoon.
function magVersturen() {
  try {
    const nu = Date.now(), l = JSON.parse(localStorage.getItem('verstuurd') || '[]').filter(t => nu - t < 600e3);
    if (l.length >= 5) return false;
    l.push(nu); localStorage.setItem('verstuurd', JSON.stringify(l));
  } catch (e) {}
  return true;
}
function verstuur() {
  const tekst = bericht();
  if (K && magVersturen()) {
    const post = body => fetch(K.url + '/' + K.topic, { method: 'POST', body, keepalive: true }).catch(() => {});
    if (klaar && klaar.tekst === tekst && klaar.body) post(klaar.body);
    else versleutel(tekst).then(post).catch(() => {});
    // Pushmelding: bewust weinig info, alleen dat er een bestelling is.
    if (K.meld) {
      fetch(K.url, { method: 'POST', keepalive: true, body: JSON.stringify({
        topic: K.meld, title: 'Snelbestellen', message: 'Nieuwe bestelling #' + CODE + ' - kijk in je app of WhatsApp', priority: 4
      }) }).catch(() => {});
    }
  }
  // Na het versturen: mandje leeg en een nieuwe code voor de volgende bestelling
  setTimeout(() => { mandje = []; bewaarMand(); CODE = nieuweCode(); sluitMand(); bijwerken(); toast('Je bestelling staat klaar in WhatsApp'); }, 1500);
}

function bijwerken() {
  document.querySelectorAll('.bedruk').forEach(b => { b.hidden = !metBedruk(waarden(b.closest('.product'))); });
  toonPrijzen();
  tekenMand();
  const vraag = 'Hoi! Ik heb een vraag over een bestelling.' + (naam() ? '\nNaam: ' + naam() : '');
  document.querySelectorAll('.wa-vraag').forEach(a => a.href = waLink(vraag));
}

let toastTimer;
function toast(t) { const el = $('toast'); el.textContent = t; el.classList.add('aan'); clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove('aan'), 2200); }

document.querySelectorAll('.opties').forEach(groep => {
  groep.addEventListener('click', e => {
    const knop = e.target.closest('button');
    if (!knop) return;
    groep.querySelectorAll('button').forEach(b => b.classList.toggle('aan', b === knop));
    bijwerken();
  });
});
document.querySelectorAll('.toevoegen').forEach(knop => {
  knop.innerHTML = MAND_ICOON + '<span class="tekst"></span>';
  knop.addEventListener('click', () => inMandje(knop.closest('.product')));
});
document.querySelectorAll('.stepper').forEach(st => st.addEventListener('click', e => {
  const b = e.target.closest('[data-stap]'); if (!b) return;
  const inp = st.querySelector('input');
  inp.value = Math.min(Math.max((parseInt(inp.value, 10) || 1) + +b.dataset.stap, 1), 20);
  bijwerken();
}));
// Mandje: openen, aantallen, verwijderen, bestellen
$('mandbestel').insertAdjacentHTML('afterbegin', WA);
$('mandopen').addEventListener('click', openMand);
$('manddicht').addEventListener('click', sluitMand);
$('mandscherm').addEventListener('click', sluitMand);
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('mandpaneel').hidden) sluitMand(); });
$('mandlijst').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  const i = +(b.dataset.min ?? b.dataset.plus ?? b.dataset.weg), it = mandje[i]; if (!it) return;
  if ('weg' in b.dataset) mandje.splice(i, 1);
  else { const n = aantalVan(it.v) + ('plus' in b.dataset ? 1 : -1); if (n < 1) mandje.splice(i, 1); else it.v.Aantal = String(Math.min(n, 20)); }
  bewaarMand(); bijwerken();
  if (!mandje.length) sluitMand();
});
$('mandbestel').addEventListener('click', e => {
  if (!mandje.length) { e.preventDefault(); return; }
  if (!naam()) {   // eerst naam invullen
    e.preventDefault();
    const blok = $('mandnaamblok');
    blok.classList.remove('fout'); void blok.offsetWidth; blok.classList.add('fout');
    $('mandnaam').focus();
    return;
  }
  verstuur();
});
$('mandnaam').addEventListener('input', () => { naamVeld.value = $('mandnaam').value; naamVeld.dispatchEvent(new Event('input', { bubbles: true })); $('mandnaamblok').classList.remove('fout'); });

// Clubsuggesties bij het shirt
const vlak = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
[['s-club', 'clubsugg'], ['t-club', 'tclubsugg']].forEach(([veldId, suggId]) => {
const clubVeld = $(veldId), sugg = $(suggId);
function toonClubs() {
  const q = vlak(clubVeld.value.trim());
  const l = q ? CLUBS.filter(c => vlak(c).startsWith(q)).concat(CLUBS.filter(c => !vlak(c).startsWith(q) && vlak(c).includes(q))).slice(0, 6) : [];
  sugg.textContent = '';
  if (!l.length || /\d/.test(q) || l.some(c => vlak(c) === q)) { sugg.hidden = true; return; }
  l.forEach(c => { const b = document.createElement('button'); b.type = 'button'; b.textContent = c; b.dataset.club = c; sugg.append(b); });
  sugg.hidden = false;
}
clubVeld.addEventListener('input', toonClubs);
clubVeld.addEventListener('focus', toonClubs);
clubVeld.addEventListener('blur', () => setTimeout(() => { sugg.hidden = true; }, 180));
sugg.addEventListener('mousedown', e => e.preventDefault());
sugg.addEventListener('click', e => {
  const b = e.target.closest('[data-club]'); if (!b) return;
  clubVeld.value = b.dataset.club + ' ' + SEIZOEN; sugg.hidden = true; bijwerken();
});
});

// Deel met een vriend
const DEEL_URL = 'https://snelbestellen.github.io/', DEEL_TEKST = 'Bestel hier AirPods, voetbalshirts en trainingspakken:';
$('deelwa').href = 'https://wa.me/?text=' + encodeURIComponent(DEEL_TEKST + ' ' + DEEL_URL);
$('deelknop').addEventListener('click', async () => {
  if (navigator.share) { try { await navigator.share({ title: 'Snelbestellen', text: DEEL_TEKST, url: DEEL_URL }); } catch (e) {} return; }
  try { await navigator.clipboard.writeText(DEEL_URL); toast('Link gekopieerd! Plak hem in Snap of WhatsApp'); } catch (e) { toast(DEEL_URL); }
});

document.addEventListener('input', e => { if (e.target.closest('.product, #naamblok')) bijwerken(); });
document.addEventListener('change', e => { if (e.target.closest('.product')) bijwerken(); });
function naamStatus() {
  const blok = $('naamblok');
  blok.classList.toggle('ok', naam().length >= 2);
  if (naam()) { blok.classList.remove('fout'); $('naamfout').classList.remove('aan'); }
  if (document.activeElement !== $('mandnaam')) $('mandnaam').value = naamVeld.value;
}
naamVeld.addEventListener('input', () => { try { localStorage.setItem('naam', naam()); } catch (e) {} naamStatus(); bijwerken(); });
naamStatus();

bijwerken();
