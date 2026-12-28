// Maquette locale de Three.js r128 : SEULEMENT pour tester sans internet.
// Elle imite le petit bout d'API que le jeu utilise (memes noms, memes maths, meme eclairage Lambert).
// Le vrai jeu charge le vrai Three.js; ce fichier-ci n'est jamais publie.
(function () {
  const T = { REVISION: "128-maquette" };
  Object.assign(T, {
    FrontSide: 0, BackSide: 1, DoubleSide: 2, RGBADepthPacking: 3201, BasicDepthPacking: 3200, RepeatWrapping: 1000, ClampToEdgeWrapping: 1001, MirroredRepeatWrapping: 1002,
    NearestFilter: 1003, LinearFilter: 1006, LinearMipmapLinearFilter: 1008, LinearMipMapLinearFilter: 1008,
    BasicShadowMap: 0, PCFShadowMap: 1, PCFSoftShadowMap: 2, LinearEncoding: 3000, sRGBEncoding: 3001,
    DynamicDrawUsage: 35048, StaticDrawUsage: 35044, NormalBlending: 1, AdditiveBlending: 2,
  });

  class Vector3 {
    constructor(x = 0, y = 0, z = 0) { this.x = x; this.y = y; this.z = z; }
    set(x, y, z) { this.x = x; this.y = y; this.z = z; return this; }
    setScalar(s) { return this.set(s, s, s); }
    copy(v) { return this.set(v.x, v.y, v.z); }
    clone() { return new Vector3(this.x, this.y, this.z); }
    add(v) { this.x += v.x; this.y += v.y; this.z += v.z; return this; }
    sub(v) { this.x -= v.x; this.y -= v.y; this.z -= v.z; return this; }
    subVectors(a, b) { return this.set(a.x - b.x, a.y - b.y, a.z - b.z); }
    multiplyScalar(s) { this.x *= s; this.y *= s; this.z *= s; return this; }
    length() { return Math.hypot(this.x, this.y, this.z); }
    normalize() { return this.multiplyScalar(1 / (this.length() || 1)); }
    cross(b) { const a = this; return this.crossVectors(a, b); }
    crossVectors(a, b) { const ax = a.x, ay = a.y, az = a.z, bx = b.x, by = b.y, bz = b.z; return this.set(ay * bz - az * by, az * bx - ax * bz, ax * by - ay * bx); }
    dot(v) { return this.x * v.x + this.y * v.y + this.z * v.z; }
    applyMatrix4(m) {
      const e = m.elements, x = this.x, y = this.y, z = this.z, w = 1 / (e[3] * x + e[7] * y + e[11] * z + e[15]);
      return this.set((e[0] * x + e[4] * y + e[8] * z + e[12]) * w, (e[1] * x + e[5] * y + e[9] * z + e[13]) * w, (e[2] * x + e[6] * y + e[10] * z + e[14]) * w);
    }
    project(cam) { return this.applyMatrix4(cam.matrixWorldInverse).applyMatrix4(cam.projectionMatrix); }
  }
  class Euler {
    constructor(x = 0, y = 0, z = 0, order = "XYZ") { this.x = x; this.y = y; this.z = z; this.order = order; }
    set(x, y, z, order) { this.x = x; this.y = y; this.z = z; if (order) this.order = order; return this; }
  }
  class Quaternion {
    constructor(x = 0, y = 0, z = 0, w = 1) { this.x = x; this.y = y; this.z = z; this.w = w; }
    set(x, y, z, w) { this.x = x; this.y = y; this.z = z; this.w = w; return this; }
    setFromEuler(e) {
      const c1 = Math.cos(e.x / 2), c2 = Math.cos(e.y / 2), c3 = Math.cos(e.z / 2), s1 = Math.sin(e.x / 2), s2 = Math.sin(e.y / 2), s3 = Math.sin(e.z / 2);
      if (e.order === "XYZ") return this.set(s1 * c2 * c3 + c1 * s2 * s3, c1 * s2 * c3 - s1 * c2 * s3, c1 * c2 * s3 + s1 * s2 * c3, c1 * c2 * c3 - s1 * s2 * s3);
      if (e.order === "YXZ") return this.set(s1 * c2 * c3 + c1 * s2 * s3, c1 * s2 * c3 - s1 * c2 * s3, c1 * c2 * s3 - s1 * s2 * c3, c1 * c2 * c3 + s1 * s2 * s3);
      throw Error("maquette: ordre Euler " + e.order);
    }
  }
  class Matrix4 {
    constructor() { this.elements = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]; }
    identity() { this.elements = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]; return this; }
    copy(m) { this.elements = Array.from(m.elements); return this; }
    compose(p, q, s) {
      const x = q.x, y = q.y, z = q.z, w = q.w, x2 = x + x, y2 = y + y, z2 = z + z, xx = x * x2, xy = x * y2, xz = x * z2, yy = y * y2, yz = y * z2, zz = z * z2, wx = w * x2, wy = w * y2, wz = w * z2;
      this.elements = [(1 - (yy + zz)) * s.x, (xy + wz) * s.x, (xz - wy) * s.x, 0, (xy - wz) * s.y, (1 - (xx + zz)) * s.y, (yz + wx) * s.y, 0, (xz + wy) * s.z, (yz - wx) * s.z, (1 - (xx + yy)) * s.z, 0, p.x, p.y, p.z, 1];
      return this;
    }
    multiplyMatrices(a, b) {
      const A = a.elements, B = b.elements, r = new Array(16);
      for (let c = 0; c < 4; c++) for (let l = 0; l < 4; l++) r[c * 4 + l] = A[l] * B[c * 4] + A[4 + l] * B[c * 4 + 1] + A[8 + l] * B[c * 4 + 2] + A[12 + l] * B[c * 4 + 3];
      this.elements = r; return this;
    }
    makePerspective(fov, aspect, n, f) {
      const t = n * Math.tan(fov * Math.PI / 360), h = t, w = t * aspect;
      this.elements = [n / w, 0, 0, 0, 0, n / h, 0, 0, 0, 0, -(f + n) / (f - n), -1, 0, 0, -2 * f * n / (f - n), 0]; return this;
    }
    makeOrtho(l, r, t, b, n, f) {
      this.elements = [2 / (r - l), 0, 0, 0, 0, 2 / (t - b), 0, 0, 0, 0, -2 / (f - n), 0, -(r + l) / (r - l), -(t + b) / (t - b), -(f + n) / (f - n), 1]; return this;
    }
    lookAtFull(eye, target, up) {       // matrice monde d'une camera
      const z = new Vector3().subVectors(eye, target).normalize();
      let x = new Vector3().crossVectors(up, z); if (x.length() < 1e-6) { z.x += 1e-4; z.normalize(); x = new Vector3().crossVectors(up, z); } x.normalize();
      const y = new Vector3().crossVectors(z, x);
      this.elements = [x.x, x.y, x.z, 0, y.x, y.y, y.z, 0, z.x, z.y, z.z, 0, eye.x, eye.y, eye.z, 1]; return this;
    }
    invert() {
      const m = this.elements, r = new Array(16), s = [];
      const a = m;
      const b00 = a[0] * a[5] - a[1] * a[4], b01 = a[0] * a[6] - a[2] * a[4], b02 = a[0] * a[7] - a[3] * a[4], b03 = a[1] * a[6] - a[2] * a[5], b04 = a[1] * a[7] - a[3] * a[5], b05 = a[2] * a[7] - a[3] * a[6];
      const b06 = a[8] * a[13] - a[9] * a[12], b07 = a[8] * a[14] - a[10] * a[12], b08 = a[8] * a[15] - a[11] * a[12], b09 = a[9] * a[14] - a[10] * a[13], b10 = a[9] * a[15] - a[11] * a[13], b11 = a[10] * a[15] - a[11] * a[14];
      const d = 1 / (b00 * b11 - b01 * b10 + b02 * b09 + b03 * b08 - b04 * b07 + b05 * b06);
      this.elements = [(a[5] * b11 - a[6] * b10 + a[7] * b09) * d, (a[2] * b10 - a[1] * b11 - a[3] * b09) * d, (a[13] * b05 - a[14] * b04 + a[15] * b03) * d, (a[10] * b04 - a[9] * b05 - a[11] * b03) * d,
        (a[6] * b08 - a[4] * b11 - a[7] * b07) * d, (a[0] * b11 - a[2] * b08 + a[3] * b07) * d, (a[14] * b02 - a[12] * b05 - a[15] * b01) * d, (a[8] * b05 - a[10] * b02 + a[11] * b01) * d,
        (a[4] * b10 - a[5] * b08 + a[7] * b06) * d, (a[1] * b08 - a[0] * b10 - a[3] * b06) * d, (a[12] * b04 - a[13] * b02 + a[15] * b00) * d, (a[9] * b02 - a[8] * b04 - a[11] * b00) * d,
        (a[5] * b07 - a[4] * b09 - a[6] * b06) * d, (a[0] * b09 - a[1] * b07 + a[2] * b06) * d, (a[13] * b01 - a[12] * b03 - a[14] * b00) * d, (a[8] * b03 - a[9] * b01 + a[10] * b00) * d];
      return this;
    }
  }
  class Color {
    constructor(r, g, b) { this.r = this.g = this.b = 1; if (g !== undefined) this.setRGB(r, g, b); else if (r !== undefined) this.set(r); }
    set(v) { if (v instanceof Color) return this.copy(v); if (typeof v === "number") return this.setHex(v); if (/^#[0-9a-f]{6}$/i.test(v)) return this.setHex(parseInt(v.slice(1), 16)); throw Error("maquette: couleur " + v); }
    setHex(h) { this.r = (h >> 16 & 255) / 255; this.g = (h >> 8 & 255) / 255; this.b = (h & 255) / 255; return this; }
    setRGB(r, g, b) { this.r = r; this.g = g; this.b = b; return this; }
    copy(c) { return this.setRGB(c.r, c.g, c.b); }
    clone() { return new Color(this.r, this.g, this.b); }
    lerp(c, t) { this.r += (c.r - this.r) * t; this.g += (c.g - this.g) * t; this.b += (c.b - this.b) * t; return this; }
    multiplyScalar(s) { this.r *= s; this.g *= s; this.b *= s; return this; }
  }
  let uid = 0;
  class Object3D {
    constructor() {
      this.id = ++uid; this.type = "Object3D"; this.name = ""; this.parent = null; this.children = []; this.position = new Vector3(); this.rotation = new Euler(); this.scale = new Vector3(1, 1, 1); this.up = new Vector3(0, 1, 0);
      this.matrix = new Matrix4(); this.matrixWorld = new Matrix4(); this.matrixAutoUpdate = true; this.visible = true; this.castShadow = false; this.receiveShadow = false; this.frustumCulled = true; this.renderOrder = 0; this.userData = {};
    }
    add(...o) { for (const e of o) { if (e.parent) e.parent.remove(e); e.parent = this; this.children.push(e); } return this; }
    remove(...o) { for (const e of o) { const i = this.children.indexOf(e); if (i >= 0) { this.children.splice(i, 1); e.parent = null; } } return this; }
    updateMatrix() { this.matrix.compose(this.position, new Quaternion().setFromEuler(this.rotation), this.scale); }
    updateMatrixWorld() { if (this.matrixAutoUpdate) this.updateMatrix(); if (this.parent) this.matrixWorld.multiplyMatrices(this.parent.matrixWorld, this.matrix); else this.matrixWorld.copy(this.matrix); for (const c of this.children) c.updateMatrixWorld(); }
    traverse(f) { f(this); for (const c of this.children) c.traverse(f); }
  }
  class Group extends Object3D { constructor() { super(); this.type = "Group"; } }
  class Scene extends Object3D { constructor() { super(); this.type = "Scene"; this.fog = null; this.background = null; } }
  class Fog { constructor(c, near = 1, far = 1000) { this.color = new Color(c); this.near = near; this.far = far; } }
  class PerspectiveCamera extends Object3D {
    constructor(fov = 50, aspect = 1, near = .1, far = 2000) { super(); this.fov = fov; this.aspect = aspect; this.near = near; this.far = far; this.projectionMatrix = new Matrix4(); this.matrixWorldInverse = new Matrix4(); this.look = null; this.updateProjectionMatrix(); }
    updateProjectionMatrix() { this.projectionMatrix.makePerspective(this.fov, this.aspect, this.near, this.far); }
    lookAt(x, y, z) { this.look = x instanceof Vector3 ? x.clone() : new Vector3(x, y, z); this.lookUp = this.up.clone(); this.lookEye = this.position.clone(); }
    updateMatrix() { if (!this.look) return super.updateMatrix(); const d = new Vector3().subVectors(this.look, this.lookEye); this.matrix.lookAtFull(this.position, this.position.clone().add(d), this.lookUp); }
    updateMatrixWorld() { super.updateMatrixWorld(); this.matrixWorldInverse.copy(this.matrixWorld).invert(); }
  }
  class BufferAttribute { constructor(array, itemSize, normalized = false) { this.array = array; this.itemSize = itemSize; this.normalized = normalized; this.count = array.length / itemSize; this.version = 0; this.usage = 35044; } set needsUpdate(v) { if (v) this.version++; } setUsage(u) { this.usage = u; return this; } }
  class BufferGeometry {
    constructor() { this.attributes = {}; this.index = null; this.boundingSphere = null; }
    setAttribute(n, a) { if (!(a instanceof BufferAttribute)) throw Error("maquette: BufferAttribute attendu"); this.attributes[n] = a; return this; }
    getAttribute(n) { return this.attributes[n]; }
    setIndex(i) { if (!(i instanceof BufferAttribute)) throw Error("maquette: index BufferAttribute attendu"); this.index = i; return this; }
    computeBoundingSphere() {
      const p = this.attributes.position.array; let a = [1e9, 1e9, 1e9], b = [-1e9, -1e9, -1e9];
      for (let i = 0; i < p.length; i += 3) for (let k = 0; k < 3; k++) { a[k] = Math.min(a[k], p[i + k]); b[k] = Math.max(b[k], p[i + k]); }
      const c = new Vector3((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); let r = 0;
      for (let i = 0; i < p.length; i += 3) r = Math.max(r, Math.hypot(p[i] - c.x, p[i + 1] - c.y, p[i + 2] - c.z));
      this.boundingSphere = { center: c, radius: r };
    }
    dispose() { }
  }
  // Géométries de base (comme r128 : des BufferGeometry), pour les petites pièces du jeu.
  function geoDe(P, Nn, U, I) { const g = new BufferGeometry(); g.setAttribute("position", new BufferAttribute(new Float32Array(P), 3)); g.setAttribute("normal", new BufferAttribute(new Float32Array(Nn), 3)); g.setAttribute("uv", new BufferAttribute(new Float32Array(U), 2)); g.setIndex(new BufferAttribute(new Uint16Array(I), 1)); return g; }
  class PlaneGeometry extends BufferGeometry { constructor(w = 1, h = 1) { super(); const g = geoDe([-w / 2, -h / 2, 0, w / 2, -h / 2, 0, w / 2, h / 2, 0, -w / 2, h / 2, 0], [0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1], [0, 0, 1, 0, 1, 1, 0, 1], [0, 1, 2, 0, 2, 3]); this.attributes = g.attributes; this.index = g.index; } }
  class CircleGeometry extends BufferGeometry { constructor(r = 1, n = 8) { super(); const P = [0, 0, 0], Nn = [0, 0, 1], U = [.5, .5], I = []; for (let i = 0; i <= n; i++) { const a = (i / n) * Math.PI * 2; P.push(Math.cos(a) * r, Math.sin(a) * r, 0); Nn.push(0, 0, 1); U.push(.5 + Math.cos(a) / 2, .5 + Math.sin(a) / 2); if (i) I.push(0, i, i + 1); } const g = geoDe(P, Nn, U, I); this.attributes = g.attributes; this.index = g.index; } }
  class BoxGeometry extends BufferGeometry { constructor(w = 1, h = 1, d = 1) { super(); const P = [], Nn = [], U = [], I = [], F = [[[1, 0, 0], [0, 0, -1], [0, 1, 0]], [[-1, 0, 0], [0, 0, 1], [0, 1, 0]], [[0, 1, 0], [1, 0, 0], [0, 0, -1]], [[0, -1, 0], [1, 0, 0], [0, 0, 1]], [[0, 0, 1], [1, 0, 0], [0, 1, 0]], [[0, 0, -1], [-1, 0, 0], [0, 1, 0]]], S = [w / 2, h / 2, d / 2];
      for (const [n, u, v] of F) { const b = P.length / 3; for (const [a, c] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { for (let k = 0; k < 3; k++) P.push((n[k] + u[k] * a + v[k] * c) * S[k]); Nn.push(...n); U.push((a + 1) / 2, (c + 1) / 2); } I.push(b, b + 1, b + 2, b, b + 2, b + 3); }
      const g = geoDe(P, Nn, U, I); this.attributes = g.attributes; this.index = g.index; } }
  class TorusGeometry extends BufferGeometry { constructor(R = 1, r = .4, rs = 8, ts = 6) { super(); const P = [], Nn = [], U = [], I = [];
      for (let j = 0; j <= rs; j++) for (let i = 0; i <= ts; i++) { const u = (i / ts) * Math.PI * 2, v = (j / rs) * Math.PI * 2, cx = Math.cos(u) * R, cy = Math.sin(u) * R; const x = (R + r * Math.cos(v)) * Math.cos(u), y = (R + r * Math.cos(v)) * Math.sin(u), z = r * Math.sin(v); P.push(x, y, z); const nx = x - cx, ny = y - cy, nz = z, l = Math.hypot(nx, ny, nz) || 1; Nn.push(nx / l, ny / l, nz / l); U.push(i / ts, j / rs); }
      for (let j = 1; j <= rs; j++) for (let i = 1; i <= ts; i++) { const a = (ts + 1) * j + i - 1, b = (ts + 1) * (j - 1) + i - 1, c = (ts + 1) * (j - 1) + i, d = (ts + 1) * j + i; I.push(a, b, d, b, c, d); }
      const g = geoDe(P, Nn, U, I); this.attributes = g.attributes; this.index = g.index; } }
  const COMMUN = ["color", "map", "vertexColors", "transparent", "opacity", "side", "alphaTest", "depthWrite", "depthTest", "fog", "polygonOffset", "polygonOffsetFactor", "polygonOffsetUnits", "name", "blending", "toneMapped"];
  class Material { constructor(p, ok) { this.color = new Color(0xffffff); this.map = null; this.vertexColors = false; this.transparent = false; this.opacity = 1; this.side = 0; this.alphaTest = 0; this.depthWrite = true; this.depthTest = true; this.fog = true; this.polygonOffset = false; this.polygonOffsetFactor = 0; this.polygonOffsetUnits = 0; this.blending = 1; this.emissive = null; for (const k in p) { if (!ok.includes(k)) throw Error("maquette: propriete de materiau inconnue " + k); if (p[k] === undefined) throw Error("maquette: " + k + " indefini"); if (k === "color" || k === "emissive") this[k] = new Color(p[k]); else this[k] = p[k]; } } dispose() { } }
  class MeshLambertMaterial extends Material { constructor(p = {}) { super(p, [...COMMUN, "emissive", "emissiveIntensity"]); this.lambert = true; } }
  class MeshDepthMaterial extends Material { constructor(p = {}) { const q = Object.assign({}, p); delete q.depthPacking; super(q, COMMUN); this.depthPacking = p.depthPacking || 3200; this.lambert = false; } } // (l'ombre de la maquette prend déjà le map + alphaTest du matériau)
  class MeshBasicMaterial extends Material { constructor(p = {}) { super(p, COMMUN); this.lambert = false; } }
  const STD = [...COMMUN, "emissive", "emissiveIntensity", "roughness", "metalness", "envMap", "envMapIntensity", "flatShading"];
  class MeshStandardMaterial extends Material { constructor(p = {}) { const q = Object.assign({ roughness: 1, metalness: 0, envMapIntensity: 1 }, p); super(q, STD); this.lambert = true; this.std = true; this.clearcoat = 0; this.emissive = this.emissive || new Color(0); if (this.emissiveIntensity === undefined) this.emissiveIntensity = 1; } }
  class MeshPhysicalMaterial extends Material { constructor(p = {}) { const q = Object.assign({ roughness: 1, metalness: 0, envMapIntensity: 1, clearcoat: 0, clearcoatRoughness: 0 }, p); super(q, [...STD, "clearcoat", "clearcoatRoughness", "reflectivity"]); this.lambert = true; this.std = true; this.emissive = this.emissive || new Color(0); if (this.emissiveIntensity === undefined) this.emissiveIntensity = 1; } }
  class PMREMGenerator { constructor(r) { this.r = r; } compileEquirectangularShader() { } fromScene() { return { texture: new Texture(null) }; } dispose() { } }
  class Mesh extends Object3D { constructor(g, m) { super(); if (!(g instanceof BufferGeometry) || !(m instanceof Material)) throw Error("maquette: Mesh(geometrie, materiau)"); this.type = "Mesh"; this.isMesh = true; this.geometry = g; this.material = m; } }
  class InstancedMesh extends Mesh {
    constructor(g, m, n) { super(g, m); this.isInstancedMesh = true; this.instanceMatrix = new BufferAttribute(new Float32Array(n * 16), 16); this.instanceColor = null; this.count = n; this.frustumCulled = false; }
    setMatrixAt(i, m) { this.instanceMatrix.array.set(m.elements, i * 16); }
    setColorAt(i, c) { if (!this.instanceColor) this.instanceColor = new BufferAttribute(new Float32Array(this.instanceMatrix.count * 3), 3); this.instanceColor.array[i * 3] = c.r; this.instanceColor.array[i * 3 + 1] = c.g; this.instanceColor.array[i * 3 + 2] = c.b; }
  }
  class Texture { constructor(img) { this.image = img; this.wrapS = this.wrapT = 1001; this.magFilter = 1006; this.minFilter = 1008; this.anisotropy = 1; this.repeat = { x: 1, y: 1, set(a, b) { this.x = a; this.y = b; } }; this.offset = { x: 0, y: 0, set(a, b) { this.x = a; this.y = b; } }; this.generateMipmaps = true; this.flipY = true; this.version = 0; this.encoding = 3000; } set needsUpdate(v) { if (v) this.version++; } dispose() { } }
  class CanvasTexture extends Texture { constructor(c) { super(c); this.needsUpdate = true; } }
  class Light extends Object3D { constructor(c, i = 1) { super(); this.isLight = true; this.color = new Color(c); this.intensity = i; } }
  class AmbientLight extends Light { constructor(c, i) { super(c, i); this.type = "AmbientLight"; } }
  class HemisphereLight extends Light { constructor(s, g, i) { super(s, i); this.type = "HemisphereLight"; this.groundColor = new Color(g); this.position.set(0, 1, 0); } }
  class DirectionalLight extends Light {
    constructor(c, i) { super(c, i); this.type = "DirectionalLight"; this.position.set(0, 1, 0); this.target = new Object3D(); this.shadow = { mapSize: { x: 512, y: 512, set(a, b) { this.x = a; this.y = b; } }, bias: 0, normalBias: 0, radius: 1, camera: { left: -5, right: 5, top: 5, bottom: -5, near: .5, far: 500, updateProjectionMatrix() { } } }; }
  }

  // ------------------------------------------------------------------ rendu WebGL2
  const VS = `#version 300 es
precision highp float;
in vec3 position; in vec3 normal; in vec2 uv; in vec3 color; in mat4 instanceMatrix; in vec3 instanceColor;
uniform mat4 uM,uV,uP,uS; uniform vec3 uSky,uGnd,uAmb,uDirC,uDir; uniform vec4 uUv; uniform float uNB; uniform bool uVC,uI,uIC,uLam,uOmb;
out vec2 vUv; out vec3 vC,vInd,vDirF,vIndB,vDirB,vN,vW; out float vFog; out vec4 vSh;
void main(){ mat4 M=uI?uM*instanceMatrix:uM; vec4 w=M*vec4(position,1.); mat3 n3=mat3(M); vec3 sc=vec3(dot(n3[0],n3[0]),dot(n3[1],n3[1]),dot(n3[2],n3[2])); vec3 N=normalize(n3*(normal/max(sc,vec3(1e-9)))); vN=N; vW=w.xyz;
 if(uOmb){ gl_Position=uP*uV*w; return; }
 vUv=uv*uUv.xy+uUv.zw; vC=vec3(1.); if(uVC) vC*=color; if(uIC) vC*=instanceColor;
 if(uLam){ vInd=uAmb+mix(uGnd,uSky,.5*N.y+.5); vDirF=uDirC*max(dot(N,uDir),0.); vIndB=uAmb+mix(uGnd,uSky,-.5*N.y+.5); vDirB=uDirC*max(dot(-N,uDir),0.);} else { vInd=vIndB=vec3(1.); vDirF=vDirB=vec3(0.);}
 vec4 mv=uV*w; vFog=-mv.z; vSh=uS*vec4(w.xyz+N*uNB,1.); gl_Position=uP*mv; }`;
  const FS = `#version 300 es
precision highp float; precision highp sampler2DShadow;
in vec2 vUv; in vec3 vC,vInd,vDirF,vIndB,vDirB,vN,vW; in float vFog; in vec4 vSh; uniform sampler2D uMap; uniform sampler2DShadow uSM; uniform bool uTex,uFogOn,uRec,uOmb,uStd,uAv; uniform vec3 uCol,uFogC,uEm,uCam,uDir2,uDirC2; uniform float uOp,uAT,uFn,uFf,uBias,uRough,uMetal,uClear,uEnvI,uIrr; out vec4 o;
vec3 ciel(vec3 R){ float t=R.y; vec3 c=t>0.?mix(vec3(.86,.92,.96),vec3(.45,.68,.9),smoothstep(0.,.7,t)):mix(vec3(.5,.5,.53),vec3(.32,.32,.35),smoothstep(0.,-.4,t)); return c; }
void main(){ if(uOmb && !uTex){ o=vec4(1.); return; }
 vec4 d=vec4(uCol,uOp); if(uTex) d*=texture(uMap,vUv); if(d.a<uAT) discard; if(uOmb){ o=vec4(1.); return; } d.rgb*=vC;
 float sh=1.; if(uRec){ vec3 s=vSh.xyz/vSh.w*.5+.5; s.z+=uBias; if(all(greaterThan(s.xy,vec2(0.)))&&all(lessThan(s.xy,vec2(1.)))&&s.z<1.){ sh=0.; vec2 t=1./vec2(textureSize(uSM,0)); for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++) sh+=texture(uSM,vec3(s.xy+vec2(i,j)*t,s.z)); sh/=9.; } }
 vec3 L=(gl_FrontFacing||uAv)?vInd+vDirF*sh:vIndB+vDirB*sh; vec3 c=d.rgb*L+uEm;
 if(uStd){ vec3 N=normalize(gl_FrontFacing?vN:-vN), V=normalize(uCam-vW), R=reflect(-V,N); float nv=max(dot(N,V),0.), fr=pow(1.-nv,5.);
  vec3 F0=mix(vec3(.04),d.rgb,uMetal), F=F0+(1.-F0)*fr, env=ciel(R)*uEnvI; vec3 H=normalize(uDir2+V);
  float g=1.-uRough; vec3 spec=env*F*mix(.25,1.,g*g)+uDirC2*sh*pow(max(dot(N,H),0.),mix(8.,600.,g*g))*F*g*2.;
  vec3 cc=uClear*(env*(.04+.96*fr)+uDirC2*sh*pow(max(dot(N,H),0.),900.)*.6);
  vec3 irr=mix(vec3(.4,.4,.43),vec3(.74,.83,.93),.5*N.y+.5)*uIrr;
  c=d.rgb*(1.-uMetal)*(L+irr)+spec+cc+uEm; } if(uFogOn) c=mix(c,uFogC,smoothstep(uFn,uFf,vFog)); o=vec4(c,d.a); }`;
  class WebGLRenderer {
    constructor(p = {}) {
      this.domElement = p.canvas || document.createElement("canvas");
      const gl = this.gl = this.domElement.getContext("webgl2", { antialias: !!p.antialias, alpha: !!p.alpha, preserveDrawingBuffer: true, stencil: true });
      if (!gl) throw Error("pas de WebGL2");
      this.shadowMap = { enabled: false, type: 1, autoUpdate: true, needsUpdate: false }; this.info = { render: { calls: 0, triangles: 0 } }; this.pr = 1; this.clear = new Color(0); this.outputEncoding = 3000;
      this.capabilities = { getMaxAnisotropy: () => 8, isWebGL2: true, maxTextureSize: 4096 };
      const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(x)); return x; };
      const P = this.prog = gl.createProgram(); gl.attachShader(P, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(P, sh(gl.FRAGMENT_SHADER, FS));
      ["position", "normal", "uv", "color", "instanceMatrix"].forEach((n, i) => gl.bindAttribLocation(P, i, n)); gl.bindAttribLocation(P, 8, "instanceColor"); gl.linkProgram(P);
      if (!gl.getProgramParameter(P, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(P));
      this.u = {}; for (let i = 0, n = gl.getProgramParameter(P, gl.ACTIVE_UNIFORMS); i < n; i++) { const a = gl.getActiveUniform(P, i).name; this.u[a] = gl.getUniformLocation(P, a); }
      gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL);
    }
    setPixelRatio(r) { this.pr = r; this._t(); } getPixelRatio() { return this.pr; }
    setSize(w, h, style) { this.w = w; this.h = h; if (style !== false) { this.domElement.style.width = w + "px"; this.domElement.style.height = h + "px"; } this._t(); } // comme le vrai r128
    _t() { if (this.w) { this.domElement.width = Math.floor(this.w * this.pr); this.domElement.height = Math.floor(this.h * this.pr); } }
    setClearColor(c) { this.clear.set(c); } dispose() { }
    _buf(a, cible) { const gl = this.gl; if (!a._b) { a._b = gl.createBuffer(); a._v = -1; } if (a._v !== a.version) { gl.bindBuffer(cible, a._b); gl.bufferData(cible, a.array, gl.DYNAMIC_DRAW); a._v = a.version; } gl.bindBuffer(cible, a._b); }
    _tex(t) {
      const gl = this.gl; if (!t._t) { t._t = gl.createTexture(); t._v = -1; } gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t._t);
      if (t._v !== t.version) { t._v = t.version; gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, t.flipY); const mm = t.mipmaps && t.mipmaps.length ? t.mipmaps : null; if (mm) mm.forEach((im, i) => gl.texImage2D(gl.TEXTURE_2D, i, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im)); else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, t.image); const w = { 1000: gl.REPEAT, 1001: gl.CLAMP_TO_EDGE, 1002: gl.MIRRORED_REPEAT }, f = { 1003: gl.NEAREST, 1006: gl.LINEAR, 1008: gl.LINEAR_MIPMAP_LINEAR }; gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, w[t.wrapS]); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, w[t.wrapT]); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, f[t.magFilter]); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, f[t.minFilter]); if (t.generateMipmaps && !mm) gl.generateMipmap(gl.TEXTURE_2D); const e = gl.getExtension("EXT_texture_filter_anisotropic"); if (e) gl.texParameterf(gl.TEXTURE_2D, e.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, t.anisotropy)); }
    }
    _dessine(o, ombre) {
      const gl = this.gl, u = this.u, g = o.geometry, m = o.material, inst = !!o.isInstancedMesh;
      if (inst && !o.count) return;
      gl.uniformMatrix4fv(u.uM, false, o.matrixWorld.elements); gl.uniform1i(u.uI, inst); gl.uniform1i(u.uOmb, ombre);
      const A = g.attributes, at = (i, a, n) => { if (a) { this._buf(a, gl.ARRAY_BUFFER); gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, a.array instanceof Float32Array ? gl.FLOAT : gl.UNSIGNED_BYTE, a.normalized, 0, 0); gl.vertexAttribDivisor(i, 0); } else { gl.disableVertexAttribArray(i); gl.vertexAttrib3f(i, 0, 0, 0); } };
      at(0, A.position, 3); at(1, A.normal, 3); at(2, A.uv, 2); at(3, m.vertexColors ? A.color : null, 3);
      if (m.vertexColors && !A.color) throw Error("maquette: vertexColors sans attribut color");
      if (m.map && !A.uv) throw Error("maquette: map sans uv");
      if (inst) { this._buf(o.instanceMatrix, gl.ARRAY_BUFFER); for (let i = 0; i < 4; i++) { gl.enableVertexAttribArray(4 + i); gl.vertexAttribPointer(4 + i, 4, gl.FLOAT, false, 64, i * 16); gl.vertexAttribDivisor(4 + i, 1); } } else for (let i = 0; i < 4; i++) gl.disableVertexAttribArray(4 + i);
      if (inst && o.instanceColor) { this._buf(o.instanceColor, gl.ARRAY_BUFFER); gl.enableVertexAttribArray(8); gl.vertexAttribPointer(8, 3, gl.FLOAT, false, 0, 0); gl.vertexAttribDivisor(8, 1); } else gl.disableVertexAttribArray(8);
      const tex = !!m.map && (!ombre || m.alphaTest > 0); gl.uniform1i(u.uTex, tex); if (tex) this._tex(m.map);
      const r = m.map ? [m.map.repeat.x, m.map.repeat.y, m.map.offset.x, m.map.offset.y] : [1, 1, 0, 0]; gl.uniform4fv(u.uUv, r);
      gl.uniform3f(u.uCol, m.color.r, m.color.g, m.color.b); gl.uniform1f(u.uOp, m.opacity); gl.uniform1f(u.uAT, m.alphaTest);
      if (!ombre) { gl.uniform1i(u.uVC, !!m.vertexColors); gl.uniform1i(u.uIC, !!(inst && o.instanceColor)); gl.uniform1i(u.uLam, m.lambert); gl.uniform1i(u.uAv, !!(m.userData && m.userData.lumiereAvant)); const e = m.emissive, ei = m.emissiveIntensity === undefined ? 1 : m.emissiveIntensity; gl.uniform3f(u.uEm, e ? e.r * ei : 0, e ? e.g * ei : 0, e ? e.b * ei : 0);
        gl.uniform1i(u.uStd, !!m.std); if (m.std) { gl.uniform1f(u.uRough, m.roughness); gl.uniform1f(u.uMetal, m.metalness); gl.uniform1f(u.uClear, m.clearcoat || 0); gl.uniform1f(u.uEnvI, m.envMap ? m.envMapIntensity : .35); gl.uniform1f(u.uIrr, m.envMap ? m.envMapIntensity : 0); } gl.uniform1i(u.uFogOn, !!(this.sc.fog && m.fog)); gl.uniform1i(u.uRec, !!(o.receiveShadow && m.lambert && this.sun && this.shadowMap.enabled)); }
      const side = ombre ? [1, 0, 2][m.side] : m.side; if (side === 2) gl.disable(gl.CULL_FACE); else { gl.enable(gl.CULL_FACE); gl.cullFace(side === 0 ? gl.BACK : gl.FRONT); }
      if (!ombre) { if (m.transparent) { gl.enable(gl.BLEND); if (m.blending === 2) gl.blendFunc(gl.SRC_ALPHA, gl.ONE); else gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA); } else gl.disable(gl.BLEND); gl.depthMask(m.depthWrite); if (m.depthTest) gl.enable(gl.DEPTH_TEST); else gl.disable(gl.DEPTH_TEST); if (m.polygonOffset) { gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(m.polygonOffsetFactor, m.polygonOffsetUnits); } else gl.disable(gl.POLYGON_OFFSET_FILL); }
      const n = g.index ? g.index.count : A.position.count;
      if (g.index) { if (!g._ib) { g._ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, g._ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, g.index.array, gl.STATIC_DRAW); } gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, g._ib); const ty = g.index.array instanceof Uint32Array ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT; inst ? gl.drawElementsInstanced(gl.TRIANGLES, n, ty, 0, o.count) : gl.drawElements(gl.TRIANGLES, n, ty, 0); }
      else inst ? gl.drawArraysInstanced(gl.TRIANGLES, 0, n, o.count) : gl.drawArrays(gl.TRIANGLES, 0, n);
      this.info.render.calls++; this.info.render.triangles += n / 3 * (inst ? o.count : 1);
    }
    render(sc, cam) {
      const gl = this.gl, u = this.u; this.sc = sc; this.info.render.calls = this.info.render.triangles = 0; sc.updateMatrixWorld(); if (!cam.parent) cam.updateMatrixWorld();
      const L = [], lum = []; const va = o => { if (!o.visible) return; if (o.isMesh) L.push(o); if (o.isLight) lum.push(o); o.children.forEach(va); }; va(sc);
      gl.useProgram(this.prog); let amb = [0, 0, 0], sky = [0, 0, 0], gnd = [0, 0, 0], dc = [0, 0, 0], dd = [0, 1, 0]; this.sun = null;
      for (const l of lum) { const c = [l.color.r * l.intensity, l.color.g * l.intensity, l.color.b * l.intensity]; if (l.type === "AmbientLight") amb = c; if (l.type === "HemisphereLight") { sky = c; gnd = [l.groundColor.r * l.intensity, l.groundColor.g * l.intensity, l.groundColor.b * l.intensity]; } if (l.type === "DirectionalLight") { dc = c; l.target.updateMatrixWorld(); const a = l.matrixWorld.elements, b = l.target.matrixWorld.elements, v = new Vector3(a[12] - b[12], a[13] - b[13], a[14] - b[14]).normalize(); dd = [v.x, v.y, v.z]; if (l.castShadow) this.sun = l; } }
      gl.uniform3fv(u.uAmb, amb); gl.uniform3fv(u.uSky, sky); gl.uniform3fv(u.uGnd, gnd); gl.uniform3fv(u.uDirC, dc); gl.uniform3fv(u.uDir, dd); gl.uniform1i(u.uMap, 0); gl.uniform1i(u.uSM, 1);
      gl.uniform3fv(u.uDir2, dd); gl.uniform3fv(u.uDirC2, dc); { const ce = cam.matrixWorld.elements; gl.uniform3f(u.uCam, ce[12], ce[13], ce[14]); }
      const plans = m => { const e = m.elements, r = []; for (const [i, s] of [[0, 1], [0, -1], [1, 1], [1, -1], [2, 1], [2, -1]]) { const p = [e[3] + s * e[i], e[7] + s * e[4 + i], e[11] + s * e[8 + i], e[15] + s * e[12 + i]], l = Math.hypot(p[0], p[1], p[2]); r.push(p.map(x => x / l)); } return r; };
      const vis = (o, pl) => { if (!o.frustumCulled) return true; const g = o.geometry; if (!g.boundingSphere) g.computeBoundingSphere(); const c = g.boundingSphere.center.clone().applyMatrix4(o.matrixWorld), e = o.matrixWorld.elements, s = Math.max(Math.hypot(e[0], e[1], e[2]), Math.hypot(e[4], e[5], e[6]), Math.hypot(e[8], e[9], e[10])); return pl.every(p => p[0] * c.x + p[1] * c.y + p[2] * c.z + p[3] > -g.boundingSphere.radius * s); };
      if (this.sun && this.shadowMap.enabled && (this.shadowMap.autoUpdate || this.shadowMap.needsUpdate)) {
        this.shadowMap.needsUpdate = false; const s = this.sun.shadow, S = s.mapSize.x;
        if (!this.fb || this.fbS !== S) { this.fbS = S; this.sm = gl.createTexture(); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, this.sm); gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT24, S, S, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null); for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL]]) gl.texParameteri(gl.TEXTURE_2D, a, b); this.fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, this.fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, this.sm, 0); }
        const a = this.sun.matrixWorld.elements, b = this.sun.target.matrixWorld.elements, cw = new Matrix4().lookAtFull(new Vector3(a[12], a[13], a[14]), new Vector3(b[12], b[13], b[14]), new Vector3(0, 1, 0)), vi = new Matrix4().copy(cw).invert(), pr = new Matrix4().makeOrtho(s.camera.left, s.camera.right, s.camera.top, s.camera.bottom, s.camera.near, s.camera.far);
        this.smM = new Matrix4().multiplyMatrices(pr, vi); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, null); gl.bindFramebuffer(gl.FRAMEBUFFER, this.fb); gl.viewport(0, 0, S, S); gl.colorMask(false, false, false, false); gl.depthMask(true); gl.enable(gl.DEPTH_TEST); gl.disable(gl.POLYGON_OFFSET_FILL); gl.clear(gl.DEPTH_BUFFER_BIT); gl.uniformMatrix4fv(u.uV, false, vi.elements); gl.uniformMatrix4fv(u.uP, false, pr.elements); const pl = plans(this.smM); for (const o of L) if (o.castShadow && vis(o, pl)) this._dessine(o, true);
        gl.colorMask(true, true, true, true); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      }
      if (this.sm) { gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, this.sm); gl.uniformMatrix4fv(u.uS, false, this.smM.elements); gl.uniform1f(u.uBias, this.sun ? this.sun.shadow.bias : 0); gl.uniform1f(u.uNB, this.sun ? this.sun.shadow.normalBias : 0); } else gl.uniformMatrix4fv(u.uS, false, new Matrix4().elements);
      this.info.render.ombres = this.info.render.calls;
      const bg = sc.background || this.clear; gl.viewport(0, 0, this.domElement.width, this.domElement.height); gl.depthMask(true); gl.clearColor(bg.r, bg.g, bg.b, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.uniformMatrix4fv(u.uV, false, cam.matrixWorldInverse.elements); gl.uniformMatrix4fv(u.uP, false, cam.projectionMatrix.elements); if (sc.fog) { gl.uniform3f(u.uFogC, sc.fog.color.r, sc.fog.color.g, sc.fog.color.b); gl.uniform1f(u.uFn, sc.fog.near); gl.uniform1f(u.uFf, sc.fog.far); }
      const VP = new Matrix4().multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse), pl = plans(VP), O = [], TR = [];
      for (const o of L) if (vis(o, pl)) { const v = new Vector3(o.matrixWorld.elements[12], o.matrixWorld.elements[13], o.matrixWorld.elements[14]).applyMatrix4(VP); o._z = v.z; (o.material.transparent ? TR : O).push(o); }
      O.sort((a, b) => a.renderOrder - b.renderOrder || a._z - b._z); TR.sort((a, b) => a.renderOrder - b.renderOrder || b._z - a._z || a.id - b.id);
      for (const o of O) this._dessine(o, false); for (const o of TR) this._dessine(o, false); gl.depthMask(true);
      const er = gl.getError(); if (er) console.error("GL", er);
    }
  }
  Object.assign(T, { MeshDepthMaterial, Vector3, Euler, Quaternion, Matrix4, Color, Object3D, Group, Scene, Fog, PerspectiveCamera, BufferAttribute, BufferGeometry, PlaneGeometry, CircleGeometry, BoxGeometry, TorusGeometry, MeshLambertMaterial, MeshBasicMaterial, MeshStandardMaterial, MeshPhysicalMaterial, PMREMGenerator, Mesh, InstancedMesh, Texture, CanvasTexture, AmbientLight, HemisphereLight, DirectionalLight, WebGLRenderer });
  window.THREE = new Proxy(T, { get(o, k) { if (!(k in o)) throw Error("maquette: THREE." + String(k) + " n'existe pas dans la maquette"); return o[k]; } });
})();
