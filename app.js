/* Mancalan – oware (abapa rules, Ghana) and kalaha, the Swedish name of the mancala game with stores.
   Engine, Kotten's search (alpha-beta), the board (SVG), the tutorial and the test hook window.__mc. */
(function () {
  'use strict';
  var RAM = window.RAM;
  var T = 260;                      /* ms per seed in the sowing animation; 0 in fast mode */

  /* ---------------- engine ---------------- */
  function nytt(v) {
    if (v === 'kalaha') return { v: 'kalaha', g: [4, 4, 4, 4, 4, 4, 0, 4, 4, 4, 4, 4, 4, 0], f: null, tur: 0, slut: false, utan: 0, vinnare: null };
    return { v: 'oware', g: [4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4], f: [0, 0], tur: 0, slut: false, utan: 0, vinnare: null };
  }
  function kopia(s) { return { v: s.v, g: s.g.slice(), f: s.f ? s.f.slice() : null, tur: s.tur, slut: s.slut, utan: s.utan, vinnare: s.vinnare }; }
  var KAL = [[0, 1, 2, 3, 4, 5], [7, 8, 9, 10, 11, 12]], OWA = [[0, 1, 2, 3, 4, 5], [6, 7, 8, 9, 10, 11]];
  function gropar(s, p) { return (s.v === 'kalaha' ? KAL : OWA)[p]; }
  function agare(s, i) { return s.v === 'kalaha' ? (i <= 6 ? 0 : 1) : (i < 6 ? 0 : 1); }
  function forrad(s, p) { return s.v === 'kalaha' ? s.g[p ? 13 : 6] : s.f[p]; }
  function sida(s, p) { var g = gropar(s, p), t = 0; for (var k = 0; k < 6; k++) t += s.g[g[k]]; return t; }

  function lagliga(s) {
    if (s.slut) return [];
    var p = s.tur, mina = gropar(s, p).filter(function (i) { return s.g[i] > 0; });
    if (s.v === 'kalaha' || sida(s, 1 - p) > 0) return mina;
    /* oware: the opponent has no seeds – you must give them some if you can */
    return mina.filter(function (i) { return s.g[i] >= (p === 0 ? 6 - i : 12 - i); });
  }
  function avsluta(s) {
    for (var p = 0; p < 2; p++) {
      gropar(s, p).forEach(function (i) {
        if (s.v === 'kalaha') s.g[p ? 13 : 6] += s.g[i]; else s.f[p] += s.g[i];
        s.g[i] = 0;
      });
    }
    s.slut = true;
  }
  function gor(s0, i) {
    var s = kopia(s0), p = s.tur, ut = { steg: [], fang: [], extra: false, fangat: 0, storslam: false, tvang: false };
    var n = s.g[i], j = i;
    s.g[i] = 0;
    if (s.v === 'kalaha') {
      var motF = p ? 6 : 13, egetF = p ? 13 : 6;
      while (n > 0) { j = (j + 1) % 14; if (j === motF) continue; s.g[j]++; n--; ut.steg.push(j); }
      if (j === egetF) ut.extra = true;
      else if (agare(s, j) === p && s.g[j] === 1 && s.g[12 - j] > 0) {
        var t = s.g[j] + s.g[12 - j];
        ut.fang = [12 - j, j]; ut.fangat = t;
        s.g[egetF] += t; s.g[j] = 0; s.g[12 - j] = 0;
      }
      if (sida(s, 0) === 0 || sida(s, 1) === 0) avsluta(s);
      else if (!ut.extra) s.tur = 1 - p;
    } else {
      while (n > 0) { j = (j + 1) % 12; if (j === i) continue; s.g[j]++; n--; ut.steg.push(j); }
      if (agare(s, j) !== p && (s.g[j] === 2 || s.g[j] === 3)) {
        var caps = [], k = j, tot = 0;
        while (agare(s, k) !== p && (s.g[k] === 2 || s.g[k] === 3)) { caps.push(k); tot += s.g[k]; k = (k + 11) % 12; }
        if (tot < sida(s, 1 - p)) { caps.forEach(function (c) { s.g[c] = 0; }); s.f[p] += tot; ut.fang = caps; ut.fangat = tot; }
        else ut.storslam = true;      /* taking every seed the opponent has is not allowed */
      }
      s.utan = ut.fangat ? 0 : s.utan + 1;
      s.tur = 1 - p;
      if (s.f[0] > 24 || s.f[1] > 24 || (s.f[0] === 24 && s.f[1] === 24)) s.slut = true;
      else if (lagliga(s).length === 0) { avsluta(s); ut.tvang = true; }
      else if (s.utan >= 80) { avsluta(s); ut.tvang = true; }   /* the last seeds only go round: each takes their own */
    }
    if (s.slut) { var a = forrad(s, 0), b = forrad(s, 1); s.vinnare = a > b ? 0 : (b > a ? 1 : -1); }
    ut.s = s;
    return ut;
  }

  /* ---------------- Kotten ---------------- */
  function varde(s) {
    var d = forrad(s, 0) - forrad(s, 1);
    if (s.slut) return d > 0 ? 1000 + d : (d < 0 ? -1000 + d : 0);
    if (s.v === 'kalaha') d += 0.25 * (sida(s, 0) - sida(s, 1));
    return d;
  }
  function sok(s, djup, a, b) {
    if (djup === 0 || s.slut) return varde(s);
    var ms = lagliga(s);
    if (!ms.length) return varde(s);
    var k, v;
    if (s.tur === 0) {
      var bast = -Infinity;
      for (k = 0; k < ms.length; k++) { v = sok(gor(s, ms[k]).s, djup - 1, a, b); if (v > bast) bast = v; if (v > a) a = v; if (a >= b) break; }
      return bast;
    }
    var minst = Infinity;
    for (k = 0; k < ms.length; k++) { v = sok(gor(s, ms[k]).s, djup - 1, a, b); if (v < minst) minst = v; if (v < b) b = v; if (a >= b) break; }
    return minst;
  }
  function kottensDrag(s, niva) {
    var ms = lagliga(s);
    if (ms.length === 1) return ms[0];
    if (niva === 0 && Math.random() < 0.6) return ms[Math.floor(Math.random() * ms.length)];
    var djup = [1, 4, 8][niva] || 4, tecken = s.tur === 0 ? 1 : -1, bast = -Infinity, val = [];
    ms.forEach(function (m) {
      var v = tecken * sok(gor(s, m).s, djup - 1, -Infinity, Infinity);
      if (v > bast + 1e-9) { bast = v; val = [m]; } else if (Math.abs(v - bast) < 1e-9) val.push(m);
    });
    return val[Math.floor(Math.random() * val.length)];
  }

  /* ---------------- board ---------------- */
  var W = 880, H = 340, R = 46;
  function plats(s, i) {
    /* landscape: player 0 bottom row left→right, player 1 top row right→left; stores at the ends */
    if (s.v === 'kalaha') {
      if (i === 6) return { x: 820, y: 170, f: 1 };
      if (i === 13) return { x: 60, y: 170, f: 1 };
      if (i < 6) return { x: 160 + 112 * i, y: 240 };
      return { x: 160 + 112 * (12 - i), y: 100 };
    }
    if (i < 6) return { x: 160 + 112 * i, y: 240 };
    return { x: 160 + 112 * (11 - i), y: 100 };
  }
  var FROFARG = ['#d9b27a', '#8f5c34', '#c7bda6', '#a8743f', '#e3cfa1', '#6f4a2c'];
  function fron(n, cx, cy, rad, seed) {
    var h = '', visa = Math.min(n, 30);
    for (var k = 0; k < visa; k++) {
      var r = rad * Math.sqrt((k + 0.6) / Math.max(visa, 7)), a = k * 2.399 + seed;
      var x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r * 0.9;
      h += '<ellipse cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" rx="11" ry="8.5" transform="rotate(' + ((k * 47 + seed * 30) % 180) + ' ' + x.toFixed(1) + ' ' + y.toFixed(1) + ')" fill="' + FROFARG[(k + seed) % FROFARG.length] + '" stroke="rgba(40,25,10,.45)" stroke-width="1.2"/>';
    }
    return h;
  }
  var namn = ['Du', 'Kotten'];
  function rita(o) {
    o = o || {};
    var s = o.s || S, g = o.g || s.g, f = o.f || s.f;
    var bord = document.getElementById('bord');
    var bw = bord.clientWidth || 800, bh = bord.clientHeight || 400;
    var staende = bh > bw * 1.15;
    function P(x, y) { return staende ? { x: y, y: W - x } : { x: x, y: y }; }
    var vb = staende ? '0 0 ' + H + ' ' + W : '0 0 ' + W + ' ' + H;
    var h = '<svg viewBox="' + vb + '" preserveAspectRatio="xMidYMid meet" role="group" aria-label="Brädet">' +
      '<defs><linearGradient id="tra" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#b9824b"/><stop offset="1" stop-color="#8b5a2f"/></linearGradient>' +
      '<radialGradient id="hal" cx=".5" cy=".4" r=".6"><stop offset="0" stop-color="#5a3519"/><stop offset="1" stop-color="#7a4b26"/></radialGradient></defs>' +
      '<rect x="2" y="2" width="' + ((staende ? H : W) - 4) + '" height="' + ((staende ? W : H) - 4) + '" rx="40" fill="url(#tra)" stroke="#6b4322" stroke-width="4"/>';
    var antal = s.v === 'kalaha' ? 14 : 12;
    var mal = o.mal || [];
    for (var i = 0; i < antal; i++) {
      var pl = plats(s, i), c = P(pl.x, pl.y);
      if (pl.f) continue;
      var n = g[i], ar = mal.indexOf(i) >= 0, ag = agare(s, i);
      h += '<g data-i="' + i + '" role="button" aria-label="Grop med ' + n + ' frön" style="cursor:pointer">' +
        '<circle cx="' + c.x + '" cy="' + c.y + '" r="' + (R + 10) + '" fill="transparent"/>' +
        '<circle cx="' + c.x + '" cy="' + c.y + '" r="' + R + '" fill="url(#hal)" stroke="' + (o.tand === i ? '#ffe58a' : 'rgba(255,240,210,.25)') + '" stroke-width="' + (o.tand === i ? 6 : 2) + '"/>' +
        (o.fang && o.fang.indexOf(i) >= 0 ? '<circle cx="' + c.x + '" cy="' + c.y + '" r="' + (R + 4) + '" fill="none" stroke="#7fe0a8" stroke-width="7"/>' : '') +
        (ar ? '<circle class="mal" cx="' + c.x + '" cy="' + c.y + '" r="' + (R + 5) + '" fill="none" stroke="#ffd447" stroke-width="7"/>' : '') +
        fron(n, c.x, c.y, R - 16, i) + '</g>';
      /* the count, outside the pit toward the player's edge */
      var lc = P(pl.x, ag === 0 ? pl.y + R + 28 : pl.y - R - 18);
      h += '<text x="' + lc.x + '" y="' + (lc.y + 8) + '" text-anchor="middle" font-size="24" font-weight="800" fill="#fff4dc">' + n + '</text>';
    }
    /* stores: player 0 at the right end, player 1 at the left end */
    for (var p = 0; p < 2; p++) {
      var sx = p === 0 ? 820 : 60, n2 = s.v === 'kalaha' ? g[p ? 13 : 6] : f[p];
      var a1 = P(sx - 40, 40), a2 = P(sx + 40, 300);
      var x0 = Math.min(a1.x, a2.x), y0 = Math.min(a1.y, a2.y), ww = Math.abs(a2.x - a1.x), hh = Math.abs(a2.y - a1.y);
      var mid = P(sx, 178), lab = P(sx, 68), dran = s.tur === p && !s.slut;
      h += '<g data-forrad="' + p + '"><rect x="' + x0 + '" y="' + y0 + '" width="' + ww + '" height="' + hh + '" rx="38" fill="url(#hal)" stroke="' + (dran ? '#ffd447' : 'rgba(255,240,210,.25)') + '" stroke-width="' + (dran ? 5 : 2) + '"/>' +
        fron(n2, mid.x, mid.y, staende ? 80 : 30, 3 + p) +
        '<text x="' + mid.x + '" y="' + (mid.y + 12) + '" text-anchor="middle" font-size="34" font-weight="900" fill="#fff" stroke="#3d2410" stroke-width="5" paint-order="stroke">' + n2 + '</text>' +
        '<text x="' + lab.x + '" y="' + (lab.y + 6) + '" text-anchor="middle" font-size="' + (namn[p].length > 6 ? 15 : 19) + '" font-weight="800" fill="#fff4dc" stroke="#3d2410" stroke-width="4" paint-order="stroke">' + namn[p] + '</text></g>';
    }
    h += '</svg>';
    bord.innerHTML = h;
  }

  /* ---------------- game flow ---------------- */
  var S = nytt('oware'), lage = 'kotten', niva = 1, upptagen = false, gen = 0, lar = null;
  function vanta(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function arMansklig(p) { return lage === 'tva' || lage === 'lar' || p === 0; }
  function prick(p) { return '<span class="prick" style="background:' + (p === 0 ? '#c8442c' : '#2f6fa8') + '"></span>'; }
  function uppdatera() {
    if (S.slut) { RAM.status('Slut!'); return; }
    if (lage === 'lar') RAM.status('Lär dig ' + (S.v === 'kalaha' ? 'kalaha' : 'oware'));
    else if (lage === 'kotten') RAM.status(S.tur === 0 ? prick(0) + 'Din tur' : prick(1) + 'Kotten tänker …');
    else RAM.status(prick(S.tur) + namn[S.tur] + ' – din tur');
    rita({ mal: !upptagen && arMansklig(S.tur) ? malen() : [] });
  }
  function malen() { return lar && lar.mal ? lar.mal : lagliga(S); }

  function klick(i) {
    if (upptagen || S.slut || !arMansklig(S.tur)) return false;
    if (lar && lar.mal && lar.mal.indexOf(i) < 0) {
      if (lar.fel) RAM.saga(lar.fel(i)); else RAM.saga('Tryck på gropen som blinkar.');
      return false;
    }
    if (agare(S, i) !== S.tur || i === 6 && S.v === 'kalaha') {
      RAM.saga(lage === 'tva' ? 'Nu är det ' + namn[S.tur] + ' som spelar. Ta en grop på din egen sida.' : 'Det där är Kottens sida. Ta en grop på din sida.');
      return false;
    }
    if (S.g[i] === 0) { RAM.saga('Den gropen är tom.'); return false; }
    if (lagliga(S).indexOf(i) < 0) { RAM.saga('Den gropen når inte fram. Du måste ge frön till den andra sidan.'); return false; }
    utfor(i);
    return true;
  }

  function utfor(i) {
    var min = gen, fore = S, r = gor(S, i), g = fore.g.slice(), f = fore.f ? fore.f.slice() : null;
    upptagen = true;
    RAM.saga('');
    if (window.__sma) window.__sma('plock');
    g[i] = 0;
    rita({ s: fore, g: g, f: f, tand: i });
    var p = fore.tur;
    var kedja = vanta(T);
    r.steg.forEach(function (j) {
      kedja = kedja.then(function () {
        if (min !== gen) return;
        g[j]++; rita({ s: fore, g: g, f: f, tand: j });
        if (window.__sma) window.__sma('plats');
        return vanta(T * 0.6);
      });
    });
    return kedja.then(function () {
      if (min !== gen) return;
      if (r.fang.length) {
        rita({ s: fore, g: g, f: f, fang: r.fang });
        if (window.__sma) window.__sma('stjarna');
        return vanta(T * 2.4);
      }
    }).then(function () {
      if (min !== gen) return;
      S = r.s; upptagen = false;
      efter(r, p);
    });
  }

  function efter(r, p) {
    var vem = lage === 'kotten' ? (p === 0 ? 'Du' : 'Jag') : namn[p];
    if (r.fangat) RAM.saga(lage === 'kotten' && p === 1 ? 'Jag tog ' + r.fangat + ' frön.' : 'Bra! ' + vem + ' tog ' + r.fangat + ' frön.');
    else if (r.extra) RAM.saga(lage === 'kotten' && p === 1 ? 'Sista fröet i mitt förråd – jag går igen.' : 'Sista fröet i förrådet – gå en gång till!');
    else if (r.storslam) RAM.saga('Det skulle ta alla frön på andra sidan. Det får man inte, så ingen fångst.');
    if (S.slut) { uppdatera(); return slutet(r); }
    if (lar) { uppdatera(); return lar.klar(r); }
    uppdatera();
    if (lage === 'kotten' && S.tur === 1) kottenSpelar();
  }

  function kottenSpelar() {
    var min = gen;
    upptagen = true; uppdatera();
    setTimeout(function () {
      if (min !== gen || S.slut) return;
      var m = kottensDrag(S, niva);
      upptagen = false;
      utfor(m);
    }, T ? 700 : 0);
  }

  function slutet(r) {
    var a = forrad(S, 0), b = forrad(S, 1), rub, txt;
    if (r && r.tvang) RAM.saga(S.v === 'oware' ? 'Nu går det inte längre. Var och en tar fröna på sin sida.' : '');
    if (S.v === 'kalaha') RAM.saga('En sida är tom. Fröna som är kvar går till förråden.');
    if (lage === 'kotten') {
      if (S.vinnare === 0) { rub = 'Du vann!'; txt = a + ' frön mot ' + b + '. Bra räknat!'; if (window.__sma) window.__sma('stjarna'); }
      else if (S.vinnare === 1) { rub = 'Kotten vann den här gången'; txt = b + ' frön mot ' + a + '. Vill du försöka igen?'; }
      else { rub = 'Oavgjort!'; txt = a + ' frön var. Lika bra båda två.'; }
    } else {
      rub = S.vinnare === -1 ? 'Oavgjort!' : namn[S.vinnare] + ' vann!';
      txt = namn[0] + ': ' + a + ' frön · ' + namn[1] + ': ' + b + ' frön.';
    }
    setTimeout(function () {
      RAM.slut({ rubrik: rub, text: txt, knappar: [{ text: 'Spela igen', huvud: true, pa: function () { RAM.starta(lage); } }] });
    }, T ? 900 : 0);
  }

  /* ---------------- tutorial ---------------- */
  function larSteg(variant) {
    if (variant === 'kalaha') return [
      { g: [4, 4, 4, 4, 4, 4, 0, 4, 4, 4, 4, 4, 4, 0], mal: [2],
        text: 'Du har de sex groparna på din sida och förrådet där det står Du. Tryck på gropen som blinkar.',
        efter: 'Fröna sås ett i taget, motsols – också i ditt förråd. Sista fröet hamnade i förrådet. Då får du gå en gång till!' },
      { g: [1, 0, 3, 3, 3, 3, 2, 4, 4, 4, 4, 5, 4, 0], mal: [0],
        text: 'Hamnar sista fröet i en tom grop på din sida, tar du det fröet och alla fröna mittemot. Prova!',
        efter: 'Du tog 6 frön till ditt förråd!' },
      { text: 'När en sida är tom är spelet slut. Fröna som är kvar går till förråden. Flest frön vinner.', sist: true }
    ];
    return [
      { g: [4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4], mal: [2],
        text: 'Du har de sex groparna på din sida. Tryck på gropen som blinkar – du tar upp alla fyra fröna.',
        efter: 'Fröna sås ett i taget i groparna efter, motsols runt brädet. Fyra frön blev fyra gropar.' },
      { g: [0, 0, 0, 0, 3, 0, 1, 2, 4, 4, 4, 4], mal: [4],
        text: 'Hamnar sista fröet hos Kotten och blir det 2 eller 3 frön där – då får du ta dem! Tryck på gropen som blinkar.',
        efter: 'Du tog 5 frön! Gropen innan räknas också, om den också fick 2 eller 3.' },
      { g: [1, 0, 0, 0, 0, 2, 0, 0, 0, 0, 0, 0], f: [20, 21], mal: [0, 5],
        fel: function () { return 'Den gropen når inte fram till Kotten. Prova den andra.'; },
        text: 'Kotten har inga frön kvar. Då måste du ge Kotten frön. Vilken grop når fram?',
        efter: 'Rätt! Man får aldrig svälta ut den andra.' },
      { text: 'Det finns 48 frön. Den som får mer än hälften – 25 frön – vinner. 24 mot 24 är oavgjort.', sist: true }
    ];
  }
  function larVisa(k) {
    var steg = larSteg(S.v), st = steg[k];
    lar = { k: k, mal: st.mal || [], fel: st.fel, klar: function () {
      RAM.coach({ steg: k + 1, av: steg.length, text: st.efter, knapp: 'Nästa', pa: function () { larVisa(k + 1); } });
      lar.mal = []; uppdatera();
    } };
    if (st.sist) {
      lar.mal = [];
      RAM.coach({ steg: k + 1, av: steg.length, text: st.text, knapp: 'Spela mot Kotten', pa: function () { RAM.starta('kotten'); } });
      RAM.saga('Nu kan du spela!');
      uppdatera();
      return;
    }
    var s = nytt(S.v); s.g = st.g.slice(); if (st.f) s.f = st.f.slice();
    S = s;
    RAM.coach({ steg: k + 1, av: steg.length, text: st.text });
    RAM.saga('');
    uppdatera();
  }

  function start(l, nv, val) {
    gen++;
    lage = l; niva = nv; upptagen = false; lar = null;
    S = nytt(val.variant === 'kalaha' ? 'kalaha' : 'oware');
    namn = lage === 'tva' ? ['Spelare 1', 'Spelare 2'] : ['Du', 'Kotten'];
    if (lage === 'lar') { larVisa(0); return; }
    RAM.saga(lage === 'kotten' ? 'Hej! Du börjar. Tryck på en grop på din sida.' : 'Spelare 1 börjar. Turas om att trycka.');
    uppdatera();
  }

  document.getElementById('bord').addEventListener('click', function (e) {
    var g = e.target.closest('[data-i]');
    if (g) klick(Number(g.getAttribute('data-i')));
  });
  window.addEventListener('resize', function () { if (!document.getElementById('spel').hidden) uppdatera(); });

  RAM.init({
    id: 'mancalan',
    info: window.SPELINFO,
    val: [{ namn: 'variant', rubrik: 'Vilket spel?', std: 'oware', alt: [['oware', 'Oware', 'Ghana'], ['kalaha', 'Kalaha', 'med förråd']] }],
    start: start,
    avbryt: function () { gen++; upptagen = false; }
  });

  /* ---------------- test hook ---------------- */
  window.__mc = {
    start: function (l, nv, variant) {
      RAM.visa('spel'); RAM.coach(null); document.getElementById('slut').hidden = true;
      start(l || 'kotten', nv == null ? 0 : nv, { variant: variant || 'oware' });
      return this.state();
    },
    state: function () {
      return { lage: lage, niva: niva, variant: S.v, g: S.g.slice(), f: S.f ? S.f.slice() : null, tur: S.tur,
        slut: S.slut, vinnare: S.vinnare, lagliga: lagliga(S), upptagen: upptagen,
        lar: lar ? { k: lar.k, mal: lar.mal } : null, slutkort: !document.getElementById('slut').hidden,
        bubbla: document.getElementById('bubbla').textContent, errs: window.__errs.slice() };
    },
    drag: function (i) { return klick(i); },
    snabb: function (on) { T = on ? 0 : 260; return T; },
    larNasta: function () { var b = document.querySelector('#coach button'); if (b && !b.hidden) b.click(); return this.state(); },
    motor: { nytt: nytt, gor: gor, lagliga: lagliga, kottensDrag: kottensDrag }
  };
})();
