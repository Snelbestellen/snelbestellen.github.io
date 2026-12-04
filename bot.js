// Vraagbot rechtsonder. Werkt helemaal in de browser, zonder server of AI-sleutel.
// Hij antwoordt alleen met info van deze site (producten, prijzen, bestellen) en niks persoonlijks.
(function () {
  const P = typeof PRIJZEN !== 'undefined' ? PRIJZEN : {};
  const BD = typeof BEDRUKKING !== 'undefined' ? BEDRUKKING : 5;
  const eur = n => typeof n === 'number' ? '€' + (Number.isInteger(n) ? n : n.toFixed(2).replace('.', ',')) : 'prijs via WhatsApp';
  const pAir = (P['AirPods'] || {})['Pro 3'], pShirt = (P['Shirt'] || {})['Volwassen'], pKids = (P['Shirt'] || {})['Kids'], pSpot = (P['Spotify Premium'] || {})['12 maanden'];
  const VERZEND = 5;   // verzendkosten shirt / AirPods
  const WA_URL = 'https://wa.me/31610382016?text=' + encodeURIComponent('Hoi! Ik heb een vraag.');

  // Knoppen die de bot onder een antwoord kan zetten
  const naar = (tekst, i) => ({ tekst, doe: () => { sluit(); const k = document.querySelectorAll('.product')[i]; if (k) { k.scrollIntoView({ behavior: 'smooth', block: 'center' }); k.classList.add('licht'); setTimeout(() => k.classList.remove('licht'), 1600); } } });
  const WA = { tekst: 'Vraag het via WhatsApp', url: WA_URL };
  const AIR = naar('Bekijk AirPods', 0), SHIRT = naar('Bekijk shirts', 1), SPOT = naar('Bekijk Spotify', 2);

  // Kennis: woorden die erbij horen + antwoord. Hoe meer woorden kloppen, hoe beter.
  const ONDERWERPEN = [
    { id: 'prijzen', w: ['prijs', 'prijzen', 'kost', 'kosten', 'hoe duur', 'euro', 'hoeveel', 'bedrag', 'tarief'],
      a: () => `Dit zijn de prijzen:\n• AirPods Pro 3: ${eur(pAir)}\n• Voetbalshirt: ${eur(pShirt)}${pKids !== pShirt ? ' (kids ' + eur(pKids) + ')' : ''}, met naam en nummer + ${eur(BD)}\n• Spotify Premium 1 jaar: ${eur(pSpot)}\nVerzenden van een shirt of AirPods kost ${eur(VERZEND)}. Wil je iets bestellen? Kies het hieronder!`, k: [AIR, SHIRT, SPOT] },
    { id: 'airpods', w: ['airpod', 'airpods', 'oortje', 'oortjes', 'oordop', 'oordopjes', 'earbuds', 'koptelefoon', 'pro 3', 'pro3', 'apple'],
      a: () => `De AirPods Pro 3 kosten ${eur(pAir)}. Ze zijn draadloos, met oplaadcase en nieuw in de doos. Wil je er meer? Dat kan met de + knop.`, k: [AIR] },
    { id: 'andere-airpods', prio: true, w: ['pro 2', 'pro2', 'airpods 4', 'airpods 3', 'airpods 2', 'max', 'ander model', 'andere modellen', 'welke modellen'],
      a: () => 'Op de site heb ik alleen de AirPods Pro 3. Zoek je een ander model? Stuur me gerust een WhatsApp, dan kijk ik even mee!', k: [AIR, WA] },
    { id: 'shirts', w: ['shirt', 'shirts', 'voetbal', 'club', 'clubs', 'thuis', 'uit', 'third', 'ajax', 'psv', 'feyenoord', 'real', 'barca', 'barcelona', 'madrid', 'city', 'united', 'liverpool', 'arsenal', 'chelsea', 'bayern', 'psg', 'juventus', 'milan', 'inter', 'dortmund', 'oranje', 'nederlands elftal', 'seizoen'],
      a: () => `Leuk! Voetbalshirts kosten ${eur(pShirt)}. Het zijn fan-versies, van alle clubs, thuis, uit of third en ook in kindermaten. Vul bij "Club en seizoen" in welk shirt je wilt, bijvoorbeeld Ajax 26/27.`, k: [SHIRT] },
    { id: 'maten', w: ['maat', 'maten', 'kids', 'kind', 'kinder', 'kindermaat', 'small', 'medium', 'large', 'xl', 'xxl', 'groot', 'klein'],
      a: () => `De shirts zijn er in Kids, S, M, L, XL en XXL. Kids kost ook ${eur(pKids)}. Twijfel je over de maat? Zet het er gewoon bij in WhatsApp, dan denk ik mee.`, k: [SHIRT] },
    { id: 'bedrukking', w: ['bedruk', 'bedrukking', 'bedrukt', 'naam op', 'nummer', 'rugnummer', 'letters', 'opdruk', 'print', 'eigen naam', 'met naam', 'naam erop', 'naam er op', 'erop', 'bedrukken'],
      a: () => `Zeker! Naam en nummer erop kost ${eur(BD)} extra per shirt, dus dan betaal je ${eur(Math.round((pShirt + BD) * 100) / 100)} voor het shirt. Kies bij het shirt "Met naam en nummer" en vul in wat je wilt.`, k: [SHIRT] },
    { id: 'anc', prio: true, w: ['noise', 'cancel', 'canceling', 'cancelling', 'anc', 'ruisonderdrukking', 'ruis', 'geluid weg', 'geluid tegenhouden', 'buitengeluid', 'geluiddempend', 'geluidsdempend', 'dempen', 'dempend'],
      a: () => 'Goeie vraag! Nee, deze AirPods hebben geen noise cancelling. Ze zijn wel draadloos, met oplaadcase en nieuw in de doos.', k: [AIR] },
    { id: 'bedruk-kwaliteit', prio: true, w: ['letters', 'cijfers', 'eraf', 'er af', 'afgaan', 'af gaan', 'loslaten', 'los laten', 'los', 'gaat los', 'gaan los', 'laten los', 'afbladderen', 'bladderen', 'scheuren', 'slijt', 'vervaag', 'vervagen', 'blijft zitten', 'blijven zitten', 'goede kwaliteit', 'stevig'],
      a: () => 'Nee hoor, de letters en cijfers gaan er niet snel af. De bedrukking blijft gewoon mooi zitten.', k: [SHIRT] },
    { id: 'spotify', w: ['spotify', 'premium', 'muziek', 'abonnement', 'abbo', 'abo', 'reclame', 'offline'],
      a: () => `Spotify Premium (Individual) voor 1 jaar kost ${eur(pSpot)}. Je krijgt het gewoon op je eigen account. Geen reclame, offline luisteren en nummers overslaan zoveel je wilt!`, k: [SPOT] },
    { id: 'spotify-soort', prio: true, w: ['family', 'familie', 'duo', 'student', 'maand', '1 maand', 'per maand', 'maandelijks', 'half jaar', '3 maanden', '6 maanden'],
      a: () => 'Spotify heb ik alleen als Premium Individual voor 1 jaar. Zoek je iets anders? Stuur me gerust een WhatsApp.', k: [SPOT, WA] },
    { id: 'bestellen', w: ['mandje', 'winkelmand', 'winkelmandje', 'meerdere producten', 'bestel', 'bestellen', 'hoe werkt', 'kopen', 'koop', 'order', 'hoe moet', 'stappen', 'aanvragen'],
      a: () => 'Bestellen is zo gedaan:\n1. Kies je producten en druk op In mandje.\n2. Open je mandje onderaan en vul je naam in.\n3. Druk op Bestel via WhatsApp en verstuur het bericht.\nDaarna spreken we samen de rest af!', k: [] },
    { id: 'betalen', w: ['betaal', 'betalen', 'betaling', 'tikkie', 'betaalverzoek', 'contant', 'cash', 'pin', 'ideal', 'vooruit', 'meteen betalen', 'direct betalen', 'gelijk betalen', 'aanbetaling'],
      a: () => 'Je hoeft niet meteen te betalen, geen zorgen! Met de knop stuur je alleen je bestelling. We spreken eerst samen alles af in WhatsApp, en pas als jij akkoord bent betaal je, bijvoorbeeld met een betaalverzoek of contant bij ophalen.', k: [] },
    { id: 'levertijd', w: ['lever', 'levertijd', 'wanneer', 'hoe snel', 'hoe lang', 'snel', 'dagen', 'week', 'binnen', 'voorraad', 'op voorraad'],
      a: () => 'Wat op voorraad is kan vaak al dezelfde week. Is iets niet op voorraad, dan hoor je de levertijd meteen als je bestelt.', k: [] },
    { id: 'ophalen', w: ['ophalen', 'ophaal', 'verzend', 'verzenden', 'verzonden', 'verstuur', 'opgestuurd', 'gestuurd', 'opsturen', 'sturen', 'bezorg', 'bezorgen', 'post', 'thuis bezorgd', 'langskomen', 'waar', 'verzendkosten', 'porto', 'bezorgkosten', 'verzendkost'],
      a: () => `Allebei kan! Je kunt het ophalen of laten verzenden. Verzenden van een shirt of AirPods kost ${eur(VERZEND)}. Spotify krijg je online, daar betaal je geen verzendkosten voor. De rest spreken we samen af in WhatsApp.`, k: [] },
    { id: 'annuleren', w: ['annuleer', 'annuleren', 'wijzig', 'wijzigen', 'aanpassen', 'veranderen', 'toch niet'],
      a: () => 'Geen probleem! Je bestelling is pas definitief als je in WhatsApp akkoord geeft, dus tot die tijd kun je alles nog aanpassen of annuleren.', k: [WA] },
    // ---- AirPods ----
    { id: 'batterij', prio: true, w: ['batterij', 'accu', 'batterijduur', 'opladen', 'oplaad', 'gaat mee', 'gaan mee', 'hoeveel uur', 'uur', 'leeg'],
      a: () => 'De batterij gaat ongeveer 4,5 tot 6 uur mee, met de oplaadcase erbij. Lekker lang luisteren dus!', k: [AIR] },
    { id: 'android', prio: true, w: ['android', 'samsung', 'xiaomi', 'oneplus', 'pixel', 'huawei', 'oppo', 'motorola', 'bluetooth', 'bleutooth', 'blutooth', 'iphone', 'werkt met', 'werken met', 'verbinden', 'koppelen', 'laptop', 'windows'],
      a: () => 'Ja hoor, ze werken ook met Android! Je verbindt ze gewoon via Bluetooth.', k: [AIR] },
    { id: 'water', prio: true, w: ['water', 'waterdicht', 'waterproof', 'waterbestendig', 'zweet', 'zweetbestendig', 'sport', 'sporten', 'regen', 'douche', 'douchen', 'zwemmen', 'nat'],
      a: () => 'Ja, ze kunnen tegen zweet en een beetje water, dus sporten is geen probleem. Ga er alleen niet mee douchen of zwemmen.', k: [AIR] },
    { id: 'findmy', prio: true, w: ['zoek mijn', 'find my', 'findmy', 'kwijt', 'terugvinden', 'opsporen', 'locatie', 'zoeken'],
      a: () => 'Ja, je kunt ze vinden met Zoek mijn (Find My). De locatie is alleen niet altijd heel precies.', k: [AIR] },
    // ---- Shirts ----
    { id: 'fanversie', prio: true, w: ['fan', 'fanversie', 'fan versie', 'speler', 'spelers', 'spelersversie', 'player', 'authentic', 'match', 'welke versie'],
      a: () => 'Het zijn fan-versies van de shirts.', k: [SHIRT] },
    { id: 'wassen', prio: true, w: ['was', 'wassen', 'wasmachine', 'graden', 'droger', 'strijken', 'onderhoud'],
      a: () => 'Goeie vraag! Keer het shirt binnenstebuiten en was het daarna gewoon zoals je normaal een voetbalshirt wast.', k: [] },
    { id: 'tenue', prio: true, w: ['broek', 'broekje', 'short', 'shorts', 'tenue', 'sokken', 'kousen', 'set', 'compleet', 'heel tenue'],
      a: () => 'Ja, dat kan! Een broekje of een heel tenue kan er ook bij. Stuur me via WhatsApp wat je wilt, dan regel ik het.', k: [WA] },
    { id: 'retro', prio: true, w: ['retro', 'oud seizoen', 'oude seizoen', 'oudere', 'ouder', 'vintage', 'klassiek', 'vorig seizoen', 'vorige seizoen', 'oude shirt', 'oud shirt'],
      a: () => 'Ja, dat kan! Oudere seizoenen en retro-shirts kan ik ook regelen. Stuur me via WhatsApp welk shirt je zoekt.', k: [WA] },
    // ---- Spotify ----
    { id: 'garantie', prio: true, w: ['garantie', 'kapot', 'defect', 'werkt niet', 'doet het niet'],
      a: () => 'Op Spotify zit garantie: stopt het binnen een half jaar met werken, dan lossen we het samen op. Heb je een probleem met iets anders? Stuur me gerust een WhatsApp, dan kijken we samen.', k: [WA] },
    { id: 'spotify-account', prio: true, nodig: 'spotify', w: ['eigen account', 'mijn account', 'nieuw account', 'nieuwe account', 'account', 'inloggen', 'login', 'playlist', 'playlists'],
      a: () => 'Ja, je krijgt Premium gewoon op je eigen account. Lekker makkelijk!', k: [SPOT] },
    { id: 'spotify-stopt', prio: true, nodig: 'spotify', w: ['stopt', 'gestopt', 'werkt niet', 'doet het niet', 'kapot', 'probleem', 'storing', 'vervalt', 'verloopt', 'garantie'],
      a: () => 'Normaal werkt het gewoon een heel jaar. Stopt het binnen een half jaar toch, dan valt het onder de garantie. Stuur me dan even een WhatsApp, dan lossen we het samen op!', k: [WA] },
    { id: 'spotify-snel', prio: true, nodig: 'spotify', w: ['hoe snel', 'wanneer', 'hoe lang duurt', 'duurt', 'na betalen', 'zelfde dag'],
      a: () => 'Snel! Spotify heb je binnen een paar uur na het betalen.', k: [SPOT] },
    // ---- Algemeen ----
    { id: 'ruilen', prio: true, w: ['ruil', 'ruilen', 'omruilen', 'terugsturen', 'retour', 'past niet', 'te klein', 'te groot', 'andere maat', 'verkeerde maat', 'geld terug'],
      a: () => 'Past een shirt niet goed? Dan kun je het meestal ruilen voor een andere maat. Dat kan alleen niet als je een speciaal shirt hebt besteld dat ik niet in andere maten heb. Stuur me een WhatsApp, dan kijken we het samen na.', k: [WA] },
    { id: 'korting', prio: true, w: ['korting', 'discount', 'goedkoper', 'goedkoop', 'meer stuks', 'meerdere', 'bundel', 'samen kopen', 'meer tegelijk', 'met vrienden', 'afdingen', 'actie'],
      a: () => 'Leuk dat je meer wilt! Koop je er meer tegelijk, dan kan er korting op. Dat bespreken we samen in WhatsApp.', k: [WA] },
    { id: 'contact', w: ['contact', 'whatsapp', 'appen', 'bellen', 'nummer bellen', 'telefoon', 'mensen', 'mens', 'medewerker', 'iemand spreken'],
      a: () => 'Je kunt me altijd een WhatsApp sturen, dan krijg je snel antwoord!', k: [WA] },
    { id: 'code', w: ['code', 'bestelnummer', 'bestelcode', '#'],
      a: () => 'Elke bestelling krijgt een korte code, zoals #AB12. Die staat bovenaan je WhatsApp-bericht, zo vinden we je bestelling snel terug.', k: [] },
  ];
  // Persoonlijk of niet over de winkel: daar zegt de bot niks over.
  const PRIVE = ['wie ben', 'wie zit', 'hoe heet', 'je naam', 'jouw naam', 'eigenaar', 'je adres', 'jouw adres', 'woon', 'waar woon', 'leeftijd', 'hoe oud', 'school', 'instagram', 'snap', 'tiktok', 'insta', 'foto van', 'privé', 'prive', 'achternaam', 'bsn', 'rekeningnummer', 'iban'];
  const BEGROET = ['hoi', 'hallo', 'hey', 'hee', 'hi', 'goedemorgen', 'goedemiddag', 'goedenavond', 'yo', 'heey'];
  const DANK = ['dank', 'bedankt', 'thanks', 'thnx', 'top', 'oke', 'oké', 'ok', 'chill', 'nice', 'super'];

  const norm = s => ' ' + String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9#\s]/g, ' ').replace(/\s+/g, ' ').trim() + ' ';
  const heeft = (t, w) => w.length <= 3 ? t.includes(' ' + w + ' ') : t.includes(w);
  // Tikfouten: 'koring' telt als 'korting'. Alleen voor woorden die zelf geen bekend woord zijn.
  const BEKEND = new Set(ONDERWERPEN.flatMap(o => o.w).filter(w => !w.includes(' ')));
  function afstand(a, b) {   // telt ook omgedraaide letters (shrit -> shirt) als 1 fout
    const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
    for (let j = 1; j <= b.length; j++) d[0][j] = j;
    for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) {
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
    }
    return d[a.length][b.length];
  }
  const bijna = (woorden, w) => !w.includes(' ') && w.length >= 4 && woorden.some(x => x.length >= 4 && !BEKEND.has(x) && Math.abs(x.length - w.length) <= 2 && afstand(x, w) <= (w.length >= 7 ? 2 : 1));

  let laatsteProduct = null;
  function antwoord(vraag) {
    const t = norm(vraag), woorden = t.trim().split(' ');
    if (PRIVE.some(w => heeft(t, w))) return { a: 'Daar kan ik helaas niks over vertellen. Maar over de producten, prijzen en bestellen help ik je graag!', k: [] };
    const overSpotify = /spotify|premium|abonnement| abo | abbo /.test(t) ;
    const scores = ONDERWERPEN.map(o => { if (o.nodig === 'spotify' && !overSpotify) return { o, s: 0 }; const s = o.w.reduce((n, w) => n + (heeft(t, w) ? (w.length > 5 ? 2 : 1) : bijna(woorden, w) ? 1 : 0), 0); return { o, s: s && o.prio ? s + 5 : s }; }).filter(x => x.s > 0).sort((a, b) => b.s - a.s);
    const prod = ['airpods', 'shirts', 'spotify'].find(id => scores.some(x => x.o.id === id));
    if (prod) laatsteProduct = prod;
    if (scores.length && scores[0].o.prio) return los(scores[0].o);
    const prijsVraag = scores.some(x => x.o.id === 'prijzen');
    if (scores.some(x => x.o.id === 'bedrukking')) return los(ONDERWERPEN.find(o => o.id === 'bedrukking'));
    // "wat kost een shirt" -> het antwoord van dat product, niet de hele lijst
    if (prijsVraag && prod && !scores[0].o.prio) return los(ONDERWERPEN.find(o => o.id === prod));
    if (prijsVraag && !prod && laatsteProduct && / (dat|die|het|ze|deze|dit) /.test(t)) return los(ONDERWERPEN.find(o => o.id === laatsteProduct));
    if (scores.length) {
      const best = scores[0];
      // Twee onderwerpen even sterk en verschillend? Geef ze allebei.
      const tweede = scores[1] && scores[1].s === best.s && !['prijzen'].includes(scores[1].o.id) ? scores[1] : null;
      if (tweede) { const a = los(best.o), b = los(tweede.o); return { a: a.a + '\n\n' + b.a, k: [...a.k, ...b.k].filter((x, i, l) => l.indexOf(x) === i).slice(0, 3) }; }
      return los(best.o);
    }
    if (BEGROET.some(w => heeft(t, w))) return { a: 'Hoi! Leuk dat je er bent. Waar kan ik je mee helpen? Vraag gerust iets over AirPods, voetbalshirts, Spotify, prijzen of bestellen.', k: [] };
    if (DANK.some(w => heeft(t, w))) return { a: 'Graag gedaan! Heb je nog een vraag? Stel hem gerust.', k: [] };
    return { a: 'Hmm, daar weet ik helaas geen antwoord op. Ik help je graag met AirPods, voetbalshirts, Spotify, prijzen, bestellen, betalen en levertijd. Voor de rest kun je me gewoon even WhatsAppen!', k: [WA] };
  }
  const los = o => ({ a: o.a(), k: o.k });

  // ---------- Scherm ----------
  const ICOON = '<svg viewBox="0 0 24 24" fill="#fff"><path d="M12 3C6.5 3 2 6.8 2 11.5c0 2.5 1.3 4.8 3.4 6.3L4.6 21a.6.6 0 0 0 .9.6l3.6-2.2c.9.2 1.9.3 2.9.3 5.5 0 10-3.8 10-8.5S17.5 3 12 3zm-4.5 9.8a1.3 1.3 0 1 1 0-2.6 1.3 1.3 0 0 1 0 2.6zm4.5 0a1.3 1.3 0 1 1 0-2.6 1.3 1.3 0 0 1 0 2.6zm4.5 0a1.3 1.3 0 1 1 0-2.6 1.3 1.3 0 0 1 0 2.6z"/></svg>';
  const KRUIS = '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>';
  const knop = document.createElement('button');
  knop.className = 'bot-knop'; knop.type = 'button'; knop.setAttribute('aria-label', 'Stel een vraag'); knop.innerHTML = ICOON + '<span class="bot-stip"></span>';
  const paneel = document.createElement('div');
  paneel.className = 'bot-paneel'; paneel.hidden = true; paneel.setAttribute('role', 'dialog'); paneel.setAttribute('aria-label', 'Vragen');
  paneel.innerHTML = `
    <div class="bot-kop"><div class="bot-av">${ICOON}</div><div><b>Vraag het hier</b><span>Antwoord meteen</span></div><button type="button" class="bot-dicht" aria-label="Sluiten">${KRUIS}</button></div>
    <div class="bot-lijst" aria-live="polite"></div>
    <div class="bot-chips"></div>
    <form class="bot-vorm"><input maxlength="200" placeholder="Typ je vraag..." aria-label="Je vraag" autocomplete="off"><button type="submit" aria-label="Versturen"><svg viewBox="0 0 24 24" fill="#062b14"><path d="M3.4 20.4 21 12 3.4 3.6 3.4 10l12.6 2-12.6 2z"/></svg></button></form>`;
  document.body.append(knop, paneel);
  const lijst = paneel.querySelector('.bot-lijst'), chips = paneel.querySelector('.bot-chips'), vorm = paneel.querySelector('.bot-vorm'), veld = vorm.querySelector('input');

  function bubbel(tekst, van, knoppen) {
    const b = document.createElement('div');
    b.className = 'bot-msg ' + van;
    tekst.split('\n').forEach((r, i) => { if (i) b.append(document.createElement('br')); b.append(document.createTextNode(r)); });
    if (knoppen && knoppen.length) {
      const rij = document.createElement('div'); rij.className = 'bot-acties';
      knoppen.forEach(k => {
        const el = document.createElement(k.url ? 'a' : 'button');
        el.textContent = k.tekst;
        if (k.url) { el.href = k.url; el.target = '_blank'; el.rel = 'noopener'; } else { el.type = 'button'; el.onclick = k.doe; }
        rij.append(el);
      });
      b.append(rij);
    }
    lijst.append(b); lijst.scrollTop = lijst.scrollHeight;
  }
  function botZegt(r) {
    const typt = document.createElement('div'); typt.className = 'bot-msg bot typt'; typt.innerHTML = '<i></i><i></i><i></i>';
    lijst.append(typt); lijst.scrollTop = lijst.scrollHeight;
    setTimeout(() => { typt.remove(); bubbel(r.a, 'bot', r.k); }, 450 + Math.min(r.a.length * 4, 700));
  }
  function vraag(tekst) {
    tekst = String(tekst || '').trim().slice(0, 200);
    if (!tekst) return;
    bubbel(tekst, 'ik');
    botZegt(antwoord(tekst));
  }
  ['Prijzen', 'Hoe bestel ik?', 'Moet ik meteen betalen?', 'Levertijd', 'Bedrukking'].forEach(c => {
    const b = document.createElement('button'); b.type = 'button'; b.textContent = c; b.onclick = () => vraag(c); chips.append(b);
  });
  let begroet = false;
  function open() {
    paneel.hidden = false; knop.classList.add('open'); knop.innerHTML = KRUIS;
    if (!begroet) { begroet = true; botZegt({ a: 'Hoi! Ik help je graag met al je vragen over AirPods, voetbalshirts, Spotify, prijzen en bestellen. Waar kan ik je mee helpen?', k: [] }); }
    if (matchMedia('(min-width:700px)').matches) setTimeout(() => veld.focus(), 50);
  }
  function sluit() { paneel.hidden = true; knop.classList.remove('open'); knop.innerHTML = ICOON; }
  knop.onclick = () => paneel.hidden ? open() : sluit();
  paneel.querySelector('.bot-dicht').onclick = sluit;
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !paneel.hidden) sluit(); });
  vorm.onsubmit = e => { e.preventDefault(); vraag(veld.value); veld.value = ''; };

})();
