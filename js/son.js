"use strict";
// Tous les sons sont fabriqués sur place (WebAudio) : moteur, klaxon, cloche, pis un p'tit reel avec tapage de pieds.

const Son = (() => {
  const FORT = 1.3;
  let ctx = null, maitre, mus, mot = null, souffle, muet = false, musique = false, prochain = 0, pas16 = 0, derive = 0;
  try { muet = localStorage.getItem("monk-muet") === "1"; } catch (e) { /* pas grave */ }

  function demarre() { // toujours appelé à partir d'un toucher, sinon l'iPhone refuse
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      try { ctx = new AC(); } catch (e) { return; }
      maitre = ctx.createGain(); maitre.gain.value = muet ? 0 : FORT;
      const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 5; maitre.connect(comp); comp.connect(ctx.destination);
      mus = ctx.createGain(); mus.gain.value = 1.05; mus.connect(maitre);
      const n = ctx.sampleRate, b = (souffle = ctx.createBuffer(1, n, ctx.sampleRate)), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
      fabriqueMoteur();
    }
    if (ctx.state !== "running" && ctx.resume) ctx.resume().catch(() => {});
  }
  function fabriqueMoteur() {
    const f = ctx.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = 320; f.Q.value = 2; const g = ctx.createGain(); g.gain.value = 0; f.connect(g); g.connect(maitre);
    const o = [["sawtooth", 1, .5], ["square", .5, .34], ["triangle", 2.01, .22]].map(([t, k, v]) => { const x = ctx.createOscillator(), y = ctx.createGain(); x.type = t; x.frequency.value = 50 * k; y.gain.value = v; x.connect(y); y.connect(f); x.start(); return [x, k]; });
    const s = ctx.createBufferSource(); s.buffer = souffle; s.loop = true; const sf = ctx.createBiquadFilter(); sf.type = "bandpass"; sf.frequency.value = 1500; sf.Q.value = 3; const sg = ctx.createGain(); sg.gain.value = 0; s.connect(sf); sf.connect(sg); sg.connect(maitre); s.start();
    mot = { o, f, g, sg, sf };
  }
  // v : 0 à 1, gaz : vrai/faux, glisse : 0 à 1
  function moteur(v, gaz, glisse, marche) {
    if (!mot) return; const t = ctx.currentTime, r = v * 3.2, vitesse = Math.min(2, Math.floor(r)), tours = v < .02 ? .12 : .28 + (r - vitesse) * .5 + vitesse * .1, fq = 42 + tours * 88 + (gaz ? 7 : 0);
    for (const [x, k] of mot.o) x.frequency.setTargetAtTime(fq * k, t, .05);
    mot.f.frequency.setTargetAtTime(240 + tours * 900 + (gaz ? 260 : 0), t, .06); mot.g.gain.setTargetAtTime(marche ? (gaz ? .115 : .07) : 0, t, .08);
    mot.sg.gain.setTargetAtTime(marche ? borne((glisse - .25) * .16, 0, .1) : 0, t, .04); mot.sf.frequency.setTargetAtTime(1300 + v * 700, t, .1);
  }
  function note(fq, t0, dur, vol, type = "triangle", sortie = maitre, coupe = 0, att = .008) {
    if (!ctx) return; const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.value = fq; g.gain.setValueAtTime(.0001, t0); g.gain.linearRampToValueAtTime(vol, t0 + att); g.gain.setValueAtTime(vol * .8, t0 + Math.max(att, dur * .6)); g.gain.exponentialRampToValueAtTime(.0001, t0 + dur);
    if (coupe) { const f = ctx.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = coupe; o.connect(f); f.connect(g); } else o.connect(g); g.connect(sortie); o.start(t0); o.stop(t0 + dur + .02); return o;
  }
  function coup(fq, t0, dur, vol, q = 1.2, sortie = maitre, type = "bandpass") {
    if (!ctx) return; const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = souffle; f.type = type; f.frequency.value = fq; f.Q.value = q; g.gain.setValueAtTime(vol, t0); g.gain.exponentialRampToValueAtTime(.0001, t0 + dur); s.connect(f); f.connect(g); g.connect(sortie); s.start(t0, Math.random() * .6, dur + .02);
  }
  function boum(f0, f1, dur, vol) { const o = note(f0, T(), dur, vol, "triangle", maitre, 0, .004); o && o.frequency.exponentialRampToValueAtTime(f1, ctx.currentTime + dur); }
  const T = () => ctx.currentTime + .01, mid = (n) => 440 * Math.pow(2, (n - 69) / 12);
  const effets = {
    bip() { note(660, T(), .16, .2, "square", maitre, 1800); },
    go() { note(1046, T(), .5, .22, "square", maitre, 2400); note(1318, T(), .5, .12, "square", maitre, 2400); },
    mur(f) { const k = borne(f / 12, .35, 1); boum(190, 62, .24, .5 * k); coup(480, T(), .2, 1.5 * k, .7); coup(1900, T(), .07, .8 * k, 1); },
    bordure() { boum(150, 80, .1, .28); coup(600, T(), .06, .5, 1); },
    nid() { boum(170, 55, .2, .42); coup(700, T() + .02, .08, .7, 1); },
    cone() { coup(620, T(), .09, .5, 4); note(300, T(), .1, .12, "triangle"); },
    hop() { const o = note(380, T(), .2, .1, "triangle"); o && o.frequency.exponentialRampToValueAtTime(900, ctx.currentTime + .17); },
    corne() { const t = T(); for (const n of [196, 247, 294]) { note(n, t, .75, .085, "sawtooth", maitre, 1100, .02); note(n, t + .95, .5, .085, "sawtooth", maitre, 1100, .02); } },
    klaxon() { for (const n of [349, 440]) { note(n, T(), .26, .11, "sawtooth", maitre, 1500); note(n, T() + .34, .5, .11, "sawtooth", maitre, 1500); } },
    pouet() { for (const n of [523, 659]) note(n, T(), .2, .09, "square", maitre, 1900); },
    cloche() { const t = T(); for (const [k, v, d] of [[.5, .12, 3.2], [1, .17, 2.6], [1.19, .09, 1.9], [1.5, .07, 1.6], [2, .08, 1.3], [2.74, .04, .8]]) note(294 * k, t, d, v, "sine", maitre, 0, .004); },
    bravo() { const t = T(); [62, 66, 69, 74, 78, 81].forEach((n, i) => note(mid(n), t + i * .085, .3, .14, "square", maitre, 2600)); for (const n of [62, 66, 69, 74]) note(mid(n), t + .56, 1.1, .09, "sawtooth", maitre, 2200); for (let i = 0; i < 26; i++) coup(1900 + Math.random() * 1500, t + .5 + Math.random() * 1.3, .05, .12, 1.4); },
  };
  function joue(nom, v) { if (ctx && !muet && ctx.state === "running") effets[nom](v); }

  // ------------------------------------------------ le reel : composé pour le jeu, en ré
  const A = "74 73 74 78 81 78 74 78 79 78 76 74 73 74 76 73 74 69 66 69 74 78 81 78 79 76 73 76 74 0 74 0 74 73 74 78 81 78 74 78 79 81 83 79 78 79 81 78 76 78 79 76 73 74 76 73 74 78 76 73 74 0 74 0";
  const B = "81 0 81 83 81 78 74 78 79 0 79 81 79 76 73 76 78 81 86 81 83 81 78 74 76 78 76 74 73 69 71 73 81 0 81 83 81 78 74 78 79 0 79 81 83 81 79 76 74 78 81 78 79 76 73 76 74 78 76 73 74 0 74 0";
  const air = (A + " " + A + " " + B + " " + B).split(" ").map(Number), AC1 = [[62, 66, 69], [62, 66, 69], [62, 66, 69], [61, 64, 69], [62, 66, 69], [62, 67, 71], [61, 64, 69], [62, 66, 69]], AC2 = [[62, 66, 69], [61, 64, 69], [62, 66, 69], [61, 64, 69], [62, 66, 69], [62, 67, 71], [61, 64, 69], [62, 66, 69]], acc = [...AC1, ...AC1, ...AC2, ...AC2];
  function maj() {
    if (!ctx || !musique || ctx.state !== "running") return; const D = .128; if (prochain < ctx.currentTime - .2) prochain = ctx.currentTime + .05;
    while (prochain < ctx.currentTime + .22) {
      const i = pas16 % air.length, n = air[i], q = i % 4, t = prochain + (i % 2 ? .012 : 0), c = acc[(i >> 3) % acc.length];
      if (n) { const long = air[(i + 1) % air.length] === 0; note(mid(n), t, long ? D * 1.8 : D * .95, q === 0 ? .062 : .046, "sawtooth", mus, 2700, .012); if (i % 8 === 0) note(mid(n - 12), t, D * 1.6, .02, "sawtooth", mus, 1800, .012); }
      if (q === 2) for (const m of c) note(mid(m - 12), t, D * .8, .022, "square", mus, 1000); if (q === 0) note(mid(c[i % 8 ? 2 : 0] - 24), t, D * 1.7, .1, "triangle", mus, 700);
      if (q !== 1) coup(q === 0 ? 170 : 900, t, q === 0 ? .07 : .035, q === 0 ? .5 : q === 2 ? .16 : .22, 1.6, mus); // les pieds : tac . ta-ka
      prochain += D; pas16++;
    }
  }
  // ------------------------------------------------ la musique du survol : une pièce d'orchestre, en do majeur, à 100 à la noire
  // (rien à voir avec le reel de la course). Cordes, cuivres, arpèges, timbales, caisse claire pis cymbale, dans une salle (réverbération).
  // 8 mesures = 19,2 s, juste la durée du survol : la grosse note tombe quand la caméra plonge vers la ligne de départ.
  let surv = null, reverbe = null;
  function fabriqueReverbe() {
    const n = (ctx.sampleRate * 2.8) | 0, b = ctx.createBuffer(2, n, ctx.sampleRate);
    for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3.2) * (i < 220 ? i / 220 : 1); }
    const r = ctx.createConvolver(); r.buffer = b; return r;
  }
  function timbale(t, fq, vol, dur = 1.1, sortie) {
    const o = ctx.createOscillator(), g = ctx.createGain(), f = ctx.createBiquadFilter(); o.type = "triangle"; f.type = "lowpass"; f.frequency.value = 420;
    o.frequency.setValueAtTime(fq * 1.06, t); o.frequency.exponentialRampToValueAtTime(fq, t + .09);
    g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol, t + .006); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    o.connect(f); f.connect(g); g.connect(sortie); o.start(t); o.stop(t + dur + .05); coup(140, t, .09, vol * 1.4, 1.1, sortie);
  }
  function survol(on) {
    if (!ctx) return;
    if (surv) { const g = surv, t = ctx.currentTime; g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(g.gain.value, t); g.gain.linearRampToValueAtTime(.0001, t + .45); setTimeout(() => { try { g.disconnect(); } catch (e) { /* déjà fait */ } }, 700); surv = null; }
    if (!on || muet) return;
    const out = ctx.createGain(); out.gain.value = .0001; out.connect(maitre); surv = out;
    const sec = ctx.createGain(); sec.gain.value = 1; sec.connect(out);
    if (!reverbe) reverbe = fabriqueReverbe(); else try { reverbe.disconnect(); } catch (e) { /* rien */ }
    const hum = ctx.createGain(); hum.gain.value = .5; sec.connect(hum); hum.connect(reverbe); reverbe.connect(out);
    const t0 = ctx.currentTime + .08, N = .6, M = 4 * N, at = (b) => t0 + b * N;
    out.gain.setValueAtTime(.0001, t0 - .05); out.gain.linearRampToValueAtTime(1, t0 + .4); out.gain.setValueAtTime(1, t0 + 8 * M - .9); out.gain.linearRampToValueAtTime(.0001, t0 + 8 * M + .5);
    // les accords (mesure par mesure; la 7e : fa pis sol)
    const ACC = [[48, 52, 55, 60], [45, 52, 57, 60], [41, 48, 53, 57], [43, 50, 55, 59], [48, 55, 60, 64], [45, 52, 57, 60], [41, 48, 53, 57, 43, 50, 55, 59], [36, 48, 55, 60, 64]];
    ACC.forEach((c, m) => {
      const moities = c.length === 8 ? [c.slice(0, 4), c.slice(4)] : [c], d = M / moities.length;
      moities.forEach((acc, k) => {
        const t = at(m * 4) + k * d, fin = m === 7 ? M * 1.15 : d + .25;
        for (const n of acc) for (const dt of [-.004, .004]) note(mid(n + 12) * (1 + dt), t, fin, m < 4 ? .011 : .015, "sawtooth", sec, m < 4 ? 1200 : 1900, m === 0 ? 1.1 : .28); // cordes
        if (m > 0) for (const b of [0, 2]) if (b * N < d) note(mid(acc[0] - 12), t + b * N, N * 1.6, .11, "triangle", sec, 520, .01);         // contrebasses
        if (m < 7) for (let i = 0; i < d / (N / 2) - .01; i++) { const n = acc[(i % 4)] + 24 + (i % 8 > 3 ? 12 : 0); note(mid(n), t + i * N / 2, .26, m < 2 ? .018 : .026, i % 2 ? "triangle" : "square", sec, 3400, .004); } // arpèges
      });
    });
    // le thème, aux cuivres (deux scies un peu désaccordées), doublé à l'octave en bas à partir de la 5e mesure
    const THEME = [[2, 1, 67], [3, 1, 72], [4, 2, 76], [6, 1, 74], [7, 1, 72], [8, 1.5, 69], [9.5, .5, 72], [10, 2, 77], [12, 2, 74], [14, 1, 71], [15, 1, 74],
      [16, 3, 79], [19, .5, 76], [19.5, .5, 79], [20, 2, 81], [22, 1, 79], [23, 1, 76], [24, 1, 77], [25, 1, 76], [26, 1, 74], [27, 1, 79], [28, 4.2, 84]];
    for (const [b, d, n] of THEME) {
      const fort = b >= 16, v = fort ? .05 : .038;
      for (const dt of [-.003, .003]) note(mid(n) * (1 + dt), at(b), d * N * .98, v, "sawtooth", sec, fort ? 2600 : 2000, .05);
      if (fort) note(mid(n - 12), at(b), d * N * .98, .045, "sawtooth", sec, 1500, .05);
    }
    // timbales, caisse claire qui roule, cymbale qui monte pis le gros coup
    for (const m of [0, 2, 4, 6]) timbale(at(m * 4), mid(36), .3, 1.2, sec);
    for (const b of [14.5, 15, 15.25, 15.5, 15.75]) timbale(at(b), mid(43), .2, .5, sec);
    for (let i = 0; i < 32; i++) { const b = 24 + i * .125; coup(1900, at(b), .06, .05 + (i / 32) * .32, 1.4, sec); if (i % 4 === 0) timbale(at(b), mid(i < 16 ? 41 : 43), .12 + i * .006, .4, sec); }
    { const s2 = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s2.buffer = souffle; s2.loop = true; f.type = "highpass"; f.frequency.value = 5200;
      g.gain.setValueAtTime(.0001, at(24)); g.gain.exponentialRampToValueAtTime(.16, at(28) - .02); g.gain.linearRampToValueAtTime(.0001, at(28) + .05); s2.connect(f); f.connect(g); g.connect(sec); s2.start(at(24)); s2.stop(at(28) + .1); }
    timbale(at(28), mid(36), .5, 2.4, sec); timbale(at(28), mid(24), .35, 2.6, sec); coup(4800, at(28), 2.2, .42, .4, sec, "highpass"); coup(900, at(28), .5, .3, .8, sec);
  }
  // La sirène du camion de pompier : le « wail » qui monte pis qui redescend.
  let sir = null;
  function sirene(vol, t) {
    if (!ctx || ctx.state !== "running") return;
    if (!sir) {
      if (vol <= 0) return;
      const o = ctx.createOscillator(), o2 = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = ctx.createGain(), g2 = ctx.createGain();
      o.type = "sawtooth"; o2.type = "square"; f.type = "lowpass"; f.frequency.value = 2400; g.gain.value = 0; g2.gain.value = .3;
      o.connect(f); o2.connect(g2); g2.connect(f); f.connect(g); g.connect(maitre); o.start(); o2.start(); sir = { o, o2, g };
    }
    const T0 = ctx.currentTime, p = (t % 3.6) / 3.6, fq = p < .6 ? 620 + 880 * adouci(p / .6) : 1500 - 880 * adouci((p - .6) / .4);
    sir.o.frequency.setTargetAtTime(fq, T0, .02); sir.o2.frequency.setTargetAtTime(fq * 1.006, T0, .02); sir.g.gain.setTargetAtTime(muet ? 0 : vol, T0, .08);
  }
  // La sirène de police : le « yelp » rapide, plus aigu.
  let sirP = null;
  function sirenePolice(vol, t) {
    if (!ctx || ctx.state !== "running") return;
    if (!sirP) {
      if (vol <= 0) return;
      const o = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = ctx.createGain();
      o.type = "square"; f.type = "lowpass"; f.frequency.value = 2600; g.gain.value = 0; o.connect(f); f.connect(g); g.connect(maitre); o.start(); sirP = { o, g };
    }
    const T0 = ctx.currentTime, p = (t % .34) / .34, fq = 760 + 980 * Math.sin(p * Math.PI);
    sirP.o.frequency.setTargetAtTime(fq, T0, .015); sirP.g.gain.setTargetAtTime(muet ? 0 : vol, T0, .06);
  }
  // Les sacres des piétons : la voix du téléphone (français du Québec si possible), plus grave pour un gars, plus aiguë pour une fille.
  let voixFr = null, dernierMot = 0;
  const NOMS_F = /am[ée]lie|aur[ée]lie|audrey|marie|chantal|julie|sylvie|virginie|celine|c[ée]line|sandy|shelley|flo|grandma|google.*f/i, NOMS_H = /thomas|nicolas|daniel|f[ée]lix|jacques|eddy|reed|rocko|grandpa|google.*m/i;
  function choisitVoix() {
    try { const v = speechSynthesis.getVoices().filter((x) => /^fr/i.test(x.lang)); if (!v.length) return null; const ca = v.filter((x) => /CA/i.test(x.lang)); voixFr = { toutes: ca.length ? ca.concat(v.filter((x) => !/CA/i.test(x.lang))) : v }; } catch (e) { voixFr = null; }
    return voixFr;
  }
  function voix(texte, femme) {
    if (muet || !window.speechSynthesis) return;
    const t = performance.now(); if (t - dernierMot < 700) return; dernierMot = t;
    try {
      if (!voixFr) choisitVoix();
      const u = new SpeechSynthesisUtterance(texte.replace(/!+$/, "!")); u.lang = "fr-CA"; u.rate = 1.12; u.volume = 1;
      if (voixFr) { const l = voixFr.toutes, bon = l.find((x) => (femme ? NOMS_F : NOMS_H).test(x.name)); if (bon) { u.voice = bon; u.lang = bon.lang; } else { u.voice = l[0]; u.lang = l[0].lang; } u.pitch = bon ? (femme ? 1.15 : .9) : femme ? 1.45 : .55; }
      else u.pitch = femme ? 1.45 : .55;
      speechSynthesis.cancel(); speechSynthesis.speak(u);
    } catch (e) { /* pas de voix, pas grave */ }
  }
  function reveilleVoix() { try { if (window.speechSynthesis) { const u = new SpeechSynthesisUtterance(" "); u.volume = 0; speechSynthesis.speak(u); choisitVoix(); speechSynthesis.onvoiceschanged = choisitVoix; } } catch (e) { /* pas grave */ } }
  // ------------------------------------------------ le départ : une p'tite toune de violon, pis 3-2-1-GO
  // La toune dure 2 s, les trois bips tombent à 2, 3 pis 4 s, le GO à 5 s (le jeu compte pareil, DECOMPTE dans jeu.js).
  function depart() {
    if (!ctx || ctx.state !== "running") return; const t0 = ctx.currentTime + .06, D = .125;
    const air = [74, 78, 81, 86, 81, 78, 74, 78, 76, 79, 83, 88, 85, 81, 76, 73];
    air.forEach((n, i) => { const t = t0 + i * D + (i % 2 ? .01 : 0); note(mid(n), t, D * .95, i % 4 === 0 ? .075 : .055, "sawtooth", mus, 2800, .01); if (i % 4 === 0) note(mid(n - 12), t, D * 1.7, .024, "sawtooth", mus, 1800, .012); });
    [[50, 0], [50, 4], [52, 8], [45, 12]].forEach(([n, i]) => note(mid(n), t0 + i * D, D * 3.6, .12, "triangle", mus, 700));
    for (let i = 0; i < 16; i++) coup(i % 4 === 0 ? 170 : 900, t0 + i * D, i % 4 === 0 ? .07 : .035, i % 4 === 0 ? .5 : i % 2 ? .14 : .22, 1.6, mus); // les pieds
    // le décompte : la basse qui pompe en la, un roulement qui monte, pis un bip à chaque chiffre
    for (let i = 0; i < 24; i++) { const t = t0 + 2 + i * D; if (i % 2 === 0) note(mid(45), t, D * 1.6, .09, "triangle", mus, 600); coup(1400 + i * 40, t, .03, .05 + i * .012, 2, mus); }
    for (const k of [0, 1, 2]) { const t = t0 + 2 + k; note(587, t, .2, .2, "square", maitre, 1900); note(mid(62 + k * 2), t, .45, .05, "sawtooth", mus, 2200); }
    // GO : le bip aigu, l'accord de ré, pis un coup de cymbale
    const tg = t0 + 5; note(1175, tg, .55, .22, "square", maitre, 2600); for (const n of [62, 66, 69, 74, 78]) note(mid(n), tg, .7, .07, "sawtooth", mus, 2600, .01);
    coup(5200, tg, .9, .5, .6, mus, "highpass"); boum(140, 50, .35, .5);
  }
  // Les pneus qui crient (gaz pis frein en même temps) : un sifflement aigu qui tremble, par-dessus un souffle.
  let cri = null;
  function crisse(v) {
    if (!ctx || ctx.state !== "running") return; const t = ctx.currentTime;
    if (!cri) {
      const s = ctx.createBufferSource(); s.buffer = souffle; s.loop = true; const g = ctx.createGain(); g.gain.value = 0;
      for (const [fq, q, k] of [[2300, 8, 1.4], [3500, 11, 1]]) { const f = ctx.createBiquadFilter(), a = ctx.createGain(); f.type = "bandpass"; f.frequency.value = fq; f.Q.value = q; a.gain.value = k; s.connect(f); f.connect(a); a.connect(g); }
      const o = ctx.createOscillator(), of = ctx.createBiquadFilter(), og = ctx.createGain(); o.type = "sawtooth"; o.frequency.value = 1750; of.type = "bandpass"; of.frequency.value = 1900; of.Q.value = 4; og.gain.value = .09; o.connect(of); of.connect(og); og.connect(g);
      const lfo = ctx.createOscillator(), lg = ctx.createGain(); lfo.frequency.value = 23; lg.gain.value = 140; lfo.connect(lg); lg.connect(o.frequency);
      g.connect(maitre); s.start(); o.start(); lfo.start(); cri = { g, o };
    }
    cri.g.gain.setTargetAtTime(v * .55, t, .035); cri.o.frequency.setTargetAtTime(1650 + v * 380 + Math.random() * 70, t, .05);
  }
  return {
    demarre, moteur, joue, maj, sirene, sirenePolice, voix, reveilleVoix, depart, crisse, survol,
    musique(v) { musique = v; if (v && ctx) { prochain = ctx.currentTime + .1; pas16 = 0; } },
    silence(v) { muet = v; try { localStorage.setItem("monk-muet", v ? "1" : "0"); } catch (e) { /* pas grave */ } if (ctx) maitre.gain.setTargetAtTime(v ? 0 : FORT, ctx.currentTime, .03); },
    get muet() { return muet; },
    pause(v) { if (!ctx) return; if (v) ctx.suspend && ctx.suspend().catch(() => {}); else ctx.resume && ctx.resume().catch(() => {}); },
  };
})();
