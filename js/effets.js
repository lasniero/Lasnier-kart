"use strict";
// Les p'tits extras : cônes orange qu'on peut varger, bouffées de poussière, confettis de l'arrivée.

class Cones {
  constructor(scene, places) {
    const f = new Forge(), o = teinte("#ff6a1a"), b = teinte("#ffffff"), n = teinte("#2b2d47");
    f.boite(-.27, 0, -.27, .27, .06, .27, n, { haut: o });
    f.tour(0, 0, 0, [[.21, .06, o], [.165, .26, o]], 12, o); f.tour(0, 0, 0, [[.165, .26], [.125, .42]], 12, b); f.tour(0, 0, 0, [[.125, .42], [.1, .53]], 12, o); f.tour(0, 0, 0, [[.1, .53], [.075, .63]], 12, b); f.tour(0, 0, 0, [[.075, .63], [.045, .76], [0, .77]], 12, o);
    this.liste = places.map((p) => ({ x0: p.x, z0: p.z }));
    this.m = new THREE.InstancedMesh(f.geometrie(false), new THREE.MeshLambertMaterial({ vertexColors: true }), this.liste.length);
    this.m.frustumCulled = false; this.m.castShadow = true; scene.add(this.m);
    this.M = new THREE.Matrix4(); this.V = new THREE.Vector3(); this.Q = new THREE.Quaternion(); this.E = new THREE.Euler(); this.U = new THREE.Vector3(1, 1, 1);
    this.remets();
  }
  remets() { for (const c of this.liste) { c.x = c.x0; c.z = c.z0; const q = Trajet.projette(c.x, c.z); c.sol = Ville.sousRoues(q.s, q.lat).h; c.y = c.sol; c.vx = c.vy = c.vz = c.rx = c.rz = c.ry = c.wx = c.wz = 0; c.vole = false; c.couche = false; } this.ecris(); }
  ecris() { this.liste.forEach((c, i) => { this.V.set(c.x, c.y, c.z); this.E.set(c.rx, c.ry, c.rz, "YXZ"); this.M.compose(this.V, this.Q.setFromEuler(this.E), this.U); this.m.setMatrixAt(i, this.M); }); this.m.instanceMatrix.needsUpdate = true; }
  maj(dt, kart, evenement) {
    let bouge = false;
    for (const c of this.liste) {
      const dx = c.x - kart.x, dz = c.z - kart.z, d = Math.hypot(dx, dz), v = Math.hypot(kart.vx, kart.vz);
      if (d < .95 && v > .8 && c.y < .7) {
        const k = .75 + Math.random() * .5; c.vx = kart.vx * k + (dx / (d || 1)) * (1.5 + v * .22); c.vz = kart.vz * k + (dz / (d || 1)) * (1.5 + v * .22); c.vy = 2.4 + v * .24; c.wx = (Math.random() - .3) * 14; c.wz = (Math.random() - .5) * 16;
        c.x += (dx / (d || 1)) * (.97 - d); c.z += (dz / (d || 1)) * (.97 - d); if (!c.vole) evenement("cone", v); c.vole = true;
      }
      if (!c.vole) continue;
      bouge = true; c.vy -= 17 * dt; c.x += c.vx * dt; c.y += c.vy * dt; c.z += c.vz * dt; c.rx += c.wx * dt; c.rz += c.wz * dt;
      Obstacles.degage(c.x, c.z, .24, (nx, nz, p) => { c.x += nx * p; c.z += nz * p; const q = c.vx * nx + c.vz * nz; if (q < 0) { c.vx -= nx * q * 1.5; c.vz -= nz * q * 1.5; } });
      const sol = c.sol + .17; // couché sur le côté
      if (c.y < sol) { c.y = sol; if (c.vy < -1.6) { c.vy *= -.38; c.wx *= .6; c.wz *= .6; } else c.vy = 0; const g = Math.exp(-dt * 3.4); c.vx *= g; c.vz *= g; c.wx *= g; c.wz *= g; c.rx += (Math.PI / 2 * Math.sign(Math.sin(c.rx) || 1) - Math.atan2(Math.sin(c.rx), Math.cos(c.rx))) * Math.min(1, dt * 6); if (Math.hypot(c.vx, c.vz) < .12 && c.vy === 0) c.vole = false; }
    }
    if (bouge) this.ecris();
  }
}

class Bouffees {
  constructor(scene, n = 36) {
    const f = new Forge(); f.boule(0, 0, 0, 1, 1, 1, teinte("#f2ead8"), BLANC, 7, 5);
    this.p = Array.from({ length: n }, () => ({ v: 0 })); this.i = 0; this.m = new THREE.InstancedMesh(f.geometrie(false), new THREE.MeshLambertMaterial({ vertexColors: true }), n); this.m.frustumCulled = false; scene.add(this.m); this.c = new THREE.Color(); for (let i = 0; i < n; i++) this.m.setColorAt(i, this.c); this.maj(0);
  }
  souffle(x, y, z, vx, vz, t, col) { const i = this.i++ % this.p.length, p = this.p[i]; Object.assign(p, { x, y, z, vx: vx + (Math.random() - .5), vz: vz + (Math.random() - .5), vy: .7 + Math.random() * .8, v: 1, d: 1.7 + Math.random(), t }); this.c.set(col); this.m.setColorAt(i, this.c); this.m.instanceColor.needsUpdate = true; }
  maj(dt) {
    const e = this.m.instanceMatrix.array; e.fill(0);
    this.p.forEach((p, i) => { if (p.v <= 0) return; p.v -= dt * p.d; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; const k = Math.max(0, p.t * Math.sin(Math.min(1, (1 - p.v) * 1.15 + .12) * Math.PI)), o = i * 16; e[o] = e[o + 5] = e[o + 10] = k; e[o + 12] = p.x; e[o + 13] = p.y; e[o + 14] = p.z; e[o + 15] = 1; });
    this.m.instanceMatrix.needsUpdate = true;
  }
}

// La boucane des pneus (gaz pis frein en même temps) : des bouffées gris pâle qui grossissent en montant, pis qui fondent.
class Boucane {
  constructor(scene, n = 90) {
    const f = new Forge(); f.boule(0, 0, 0, 1, 1, 1, teinte("#e9e9ee"), BLANC, 8, 6);
    this.p = Array.from({ length: n }, () => ({ v: 0 })); this.i = 0; this.m = new THREE.InstancedMesh(f.geometrie(false), new THREE.MeshLambertMaterial({ vertexColors: true }), n); this.m.frustumCulled = false; scene.add(this.m);
    this.c = new THREE.Color(); for (let i = 0; i < n; i++) { const g = .8 + Math.random() * .14; this.c.setRGB(g, g, Math.min(1, g + .025)); this.m.setColorAt(i, this.c); } this.maj(0);
  }
  souffle(x, y, z, vx, vz, force) { const p = this.p[this.i++ % this.p.length]; Object.assign(p, { x: x + (Math.random() - .5) * .2, y, z: z + (Math.random() - .5) * .2, vx: vx + (Math.random() - .5) * 1.4, vz: vz + (Math.random() - .5) * 1.4, vy: .6 + Math.random() * .8, v: 1, d: .95 + Math.random() * .4, t: .1 + force * .1 }); }
  maj(dt) {
    const e = this.m.instanceMatrix.array; e.fill(0); const fr = Math.exp(-dt * 1.8);
    this.p.forEach((p, i) => { if (p.v <= 0) return; p.v -= dt * p.d; p.vx *= fr; p.vz *= fr; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; const a = 1 - p.v, k = Math.max(0, p.t * (.6 + a * 1.9) * Math.min(1, p.v * 3)), o = i * 16; e[o] = e[o + 5] = e[o + 10] = k; e[o + 12] = p.x; e[o + 13] = p.y + k * .4; e[o + 14] = p.z; e[o + 15] = 1; });
    this.m.instanceMatrix.needsUpdate = true;
  }
}

// La boucane du muffler : un panache en continu, pas des boules. Des centaines de petites bouffées molles (des ronds au bord flou,
// toujours face à la caméra) qui sortent sans arrêt, se chevauchent, grossissent, pâlissent pis s'effilochent en montant : ça fait
// une traînée, plus épaisse pis plus longue à fond de train. Gris foncé, pas noire, pis à peu près deux fois moins qu'avant
// (demandes de déc. 2026 : « en continu », pis ensuite « moins de fumée et moins noire »).
class Echappement {
  constructor(scene, n = 640) {
    this.n = n; this.p = Array.from({ length: n }, () => ({ v: 0 })); this.i = 0; this.acc = {}; this.der = {}; this.cam = null;
    const [c, g] = toile(64, 64), d = g.createRadialGradient(32, 32, 0, 32, 32, 31); d.addColorStop(0, "rgba(255,255,255,1)"); d.addColorStop(.4, "rgba(255,255,255,.7)"); d.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = d; g.fillRect(0, 0, 64, 64);
    const f = new Forge(); f.quad([-.5, -.5, 0], [.5, -.5, 0], [.5, .5, 0], [-.5, .5, 0], BLANC, [0, 0, 1, 1]);
    this.m = new THREE.InstancedMesh(f.geometrie(true), new THREE.MeshBasicMaterial({ map: textureDe(c, false, 1), vertexColors: true, transparent: true, opacity: .62, depthWrite: false }), n);
    this.m.frustumCulled = false; this.m.renderOrder = 2; this.c = new THREE.Color(); for (let i = 0; i < n; i++) this.m.setColorAt(i, this.c.setRGB(.26, .26, .27)); scene.add(this.m); this.maj(0); this.oriente();
  }
  // id : la source (le kart, un coureur); la boucane sort à (x, y, z) avec la vitesse (vx, vy, vz); force : 0 au ralenti, 1 à fond de train
  emet(id, x, y, z, vx, vy, vz, force, dt, debit = 1, taille = 1) { // debit : combien de bouffées (1 = d'habitude); taille : leur grosseur
    const a = (this.acc[id] || 0) + dt * (24 + force * 32) * debit, n = Math.min(12, Math.floor(a)), d = this.der[id]; this.acc[id] = a - Math.floor(a); this.der[id] = [x, y, z];
    const suit = d && Math.hypot(d[0] - x, d[2] - z) < 2.5; // entre deux images, on étale les bouffées sur le chemin du muffler : pas de trous
    for (let j = 0; j < n; j++) {
      const t = suit ? (j + 1) / n : 1, p = this.p[this.i++ % this.n];
      p.x = suit ? d[0] + (x - d[0]) * t : x; p.y = suit ? d[1] + (y - d[1]) * t : y; p.z = suit ? d[2] + (z - d[2]) * t : z;
      p.vx = vx + (Math.random() - .5) * .4; p.vy = vy + Math.random() * .25; p.vz = vz + (Math.random() - .5) * .4;
      p.v = 1 - (1 - t) * dt * .7; p.d = 1 / (1.2 + force * .7); p.t0 = (.11 + force * .05) * taille; p.t1 = (.68 + force * .52 + Math.random() * .18) * taille; p.g0 = .24 + Math.random() * .05;
    }
  }
  maj(dt) { // la physique pis la couleur; l'orientation des ronds se fait juste avant de dessiner (oriente)
    const fr = Math.exp(-dt * .6), fy = Math.exp(-dt * .7), P = this.p, C = this.m.instanceColor ? this.m.instanceColor.array : null;
    for (let i = 0; i < this.n; i++) {
      const p = P[i]; if (p.v <= 0) continue;
      p.v -= dt * p.d; p.vx *= fr; p.vz *= fr; p.vy = p.vy * fy + dt * .18; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
      if (C) { const a = 1 - Math.max(0, p.v), g = p.g0 + a * a * .3; C[i * 3] = g; C[i * 3 + 1] = g; C[i * 3 + 2] = g * 1.04; } // gris foncé en sortant, plus pâle en se dissipant
    }
    if (C) this.m.instanceColor.needsUpdate = true;
  }
  // chaque rond fait face à la caméra telle qu'elle est pour cette image-ci (appelé juste avant de dessiner)
  oriente() {
    const e = this.m.instanceMatrix.array, m = this.cam ? this.cam.matrixWorld.elements : [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0], P = this.p;
    const rx = m[0], ry = m[1], rz = m[2], ux = m[4], uy = m[5], uz = m[6], bx = m[8], by = m[9], bz = m[10]; // la droite, le haut pis l'arrière de la caméra
    for (let i = 0; i < this.n; i++) {
      const p = P[i], o = i * 16;
      if (p.v <= 0) { if (!p.vide) { for (let k = 0; k < 16; k++) e[o + k] = 0; p.vide = true; } continue; }
      p.vide = false; const a = 1 - p.v; let k = (p.t0 + (p.t1 - p.t0) * Math.sqrt(a)) * Math.min(1, p.v * 3.2); // grossit, pis s'effiloche à la fin
      if (this.cam) { const dx = p.x - m[12], dy = p.y - m[13], dz = p.z - m[14]; k *= borne((Math.sqrt(dx * dx + dy * dy + dz * dz) - 1.6) / 3, 0, 1); } // proche de la caméra, elle s'efface : la boucane cache jamais la vue
      e[o] = rx * k; e[o + 1] = ry * k; e[o + 2] = rz * k; e[o + 3] = 0; e[o + 4] = ux * k; e[o + 5] = uy * k; e[o + 6] = uz * k; e[o + 7] = 0; e[o + 8] = bx * k; e[o + 9] = by * k; e[o + 10] = bz * k; e[o + 11] = 0;
      e[o + 12] = p.x; e[o + 13] = p.y; e[o + 14] = p.z; e[o + 15] = 1;
    }
    this.m.instanceMatrix.needsUpdate = true;
  }
}

class Confettis {
  constructor(scene, n = 170) {
    const f = new Forge(); f.quad([-.09, -.06, 0], [.09, -.06, 0], [.09, .06, 0], [-.09, .06, 0], BLANC);
    this.n = n; this.p = []; this.actif = false; this.m = new THREE.InstancedMesh(f.geometrie(false), new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide }), n); this.m.frustumCulled = false; this.m.visible = false; scene.add(this.m);
    const c = new THREE.Color(), q = ["#ff5fa0", "#ffd034", "#3d8ff0", "#34c08a", "#ff7a3c", "#ffffff", "#9a5cf0"]; for (let i = 0; i < n; i++) { c.set(q[i % 7]); this.m.setColorAt(i, c); }
    this.M = new THREE.Matrix4(); this.V = new THREE.Vector3(); this.Q = new THREE.Quaternion(); this.E = new THREE.Euler(); this.U = new THREE.Vector3(1, 1, 1);
  }
  lance(x, z) { this.actif = true; this.m.visible = true; this.x = x; this.z = z; this.p = Array.from({ length: this.n }, () => ({ x: x + (Math.random() - .5) * 15, y: 4 + Math.random() * 9, z: z + (Math.random() - .5) * 15, v: 1.2 + Math.random() * 1.3, a: Math.random() * 6, b: Math.random() * 6, w: 3 + Math.random() * 6 })); }
  arrete() { this.actif = false; this.m.visible = false; }
  maj(dt, x, z) {
    if (!this.actif) return;
    this.p.forEach((p, i) => { p.y -= p.v * dt; p.a += p.w * dt; p.x += Math.sin(p.a * .5 + p.b) * dt * .8; if (p.y < .1) { p.y = 9 + Math.random() * 3; p.x = x + (Math.random() - .5) * 15; p.z = z + (Math.random() - .5) * 15; } this.V.set(p.x, p.y, p.z); this.E.set(p.a, p.b, p.a * .7); this.M.compose(this.V, this.Q.setFromEuler(this.E), this.U); this.m.setMatrixAt(i, this.M); });
    this.m.instanceMatrix.needsUpdate = true;
  }
}
