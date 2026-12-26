// Video perkenalan. Semua gerak dihitung dari waktu t, jadi tiap gambar bisa difoto satu per satu dan hasilnya selalu sama.
import * as T from 'three';
import { RoundedBoxGeometry } from '/three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { r, env, O, R, M, tex, F, cyl, lat } from '/objek.js';

const L = 1080, H = 1920;
document.getElementById('wadah').append(r.domElement);
const jepit = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ruas = (t, a, d) => jepit((t - a) / d), campur = (a, b, p) => a + (b - a) * p;
const keluar = p => 1 - (1 - p) ** 3, halus = p => p * p * (3 - 2 * p), masuk = p => p ** 3;
/** Datang dengan pantulan kecil. */
const pegas = p => (p <= 0 ? 0 : p >= 1 ? 1 : 1 - Math.exp(-6.2 * p) * Math.cos(9.5 * p) * (1 - p * .15));
const muat = a => new Promise((ya, tdk) => { const i = new Image(); i.onload = () => ya(i); i.onerror = () => tdk(new Error(a)); i.src = a; });

// ---------- panggung. 1 satuan = 100 px pada z = 0 ----------
const kamera = new T.PerspectiveCamera(24, L / H, 1, 200); kamera.position.z = H / 200 / Math.tan(12 * Math.PI / 180);
const X = x => (x - L / 2) / 100, Y = y => (H / 2 - y) / 100;
const panggung = new T.Scene(); panggung.environment = env;
const kunci = new T.DirectionalLight(0xffffff, 2.2); kunci.position.set(-6, 9, 10); const isiL = new T.DirectionalLight(0xffc9a8, 1); isiL.position.set(8, 1, -4); panggung.add(kunci, isiL);
const kelompok = () => new T.Group();
/** Benda warung, ditaruh di tengah dan sisi terpanjangnya 1. */
const benda = k => { const o = O[k](); o.rotation.set(...(R[k] ?? [.16, -.3, 0])); const g = kelompok(); g.add(o); const b = new T.Box3().setFromObject(g), c = b.getCenter(new T.Vector3()), s = b.getSize(new T.Vector3()), l = kelompok(); g.position.sub(c); l.add(g); l.scale.setScalar(1 / Math.max(s.x, s.y)); const w = kelompok(); w.add(l); return w; };
const taruh = (o, x, y, z, s, rx = 0, ry = 0, rz = 0) => { o.position.set(X(x), Y(y), z); o.scale.setScalar(Math.max(1e-4, s / 100)); o.rotation.set(rx, ry, rz); };
const kabut = tex(256, 256, (x, w) => { const g = x.createRadialGradient(128, 128, 0, 128, 128, 128); g.addColorStop(0, '#000'); g.addColorStop(.35, '#0009'); g.addColorStop(1, '#0000'); x.fillStyle = g; x.fillRect(0, 0, w, w); });
const bayang = (w, h, a = .35) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: kabut, transparent: true, opacity: a, color: 0x3a0a06, depthWrite: false })); m.renderOrder = -1; return m; };
const sinar = tex(256, 256, (x, w) => { const g = x.createRadialGradient(128, 128, 0, 128, 128, 128); g.addColorStop(0, '#ffe9b8'); g.addColorStop(.25, '#ffb45a88'); g.addColorStop(1, '#ff7a2000'); x.fillStyle = g; x.fillRect(0, 0, w, w); });

/** Kartu datar yang melayang, digambar di kanvas. */
function kartu(w, h, gambar, { bulat = 40, warna = '#fff', bay = .32 } = {}) {
  const P = 2, m = 60, c = document.createElement('canvas'); c.width = (w + m * 2) * P; c.height = (h + m * 2) * P;
  const x = c.getContext('2d'), t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8;
  const g = kelompok(), mat = new T.MeshBasicMaterial({ map: t, transparent: true, toneMapped: false, depthWrite: false }), k = new T.Mesh(new T.PlaneGeometry((w + m * 2) / 100, (h + m * 2) / 100), mat); k.renderOrder = 5; g.add(k);
  let dulu; g.lukis = nilai => { if (nilai === dulu && dulu !== undefined) return; dulu = nilai; x.setTransform(P, 0, 0, P, 0, 0); x.clearRect(0, 0, w + m * 2, h + m * 2); x.translate(m, m); x.textBaseline = 'alphabetic'; x.textAlign = 'left';
    x.save(); x.shadowColor = `rgba(70,10,5,${bay})`; x.shadowBlur = 44 * P; x.shadowOffsetY = 20 * P; x.fillStyle = warna; x.beginPath(); x.roundRect(0, 0, w, h, bulat); x.fill(); x.restore(); gambar(x, w, h, nilai); t.needsUpdate = true; };
  g.lukis(0); g.pudar = a => { mat.opacity = a; g.visible = a > .004; }; return g;
}
const tulis = (x, s, t, a, b, w = '#1b0d0c', tebal = 600, rata = 'left') => { x.font = `${tebal} ${s}px HG`; x.fillStyle = w; x.textAlign = rata; x.letterSpacing = `${-s * .02}px`; x.fillText(t, a, b); };

// ---------- HP ----------
const NAMA = ['j0', 'j1', 'j2', 'j3', 'b0', 'b1', 'selesai', 'kasbon', 'pulsa', 'beranda', 'laporan'], layar = {};
await Promise.all([...NAMA.map(async n => { layar[n] = await muat(`/layar/${n}.png`); }), document.fonts.load('600 40px HG'), document.fonts.load('700 40px Tulis')]);
const titik = await (await fetch('/layar/titik.json')).json();
const contoh = document.createElement('canvas').getContext('2d', { willReadFrequently: true }); const atas = {}; contoh.canvas.width = 1082; contoh.canvas.height = 8;
for (const n of NAMA) { contoh.drawImage(layar[n], 0, 0); atas[n] = [...contoh.getImageData(540, 3, 1, 1).data]; }
const bulatan = (w, h, q) => { const s = new T.Shape(), x = -w / 2, y = -h / 2; s.moveTo(x + q, y); s.lineTo(x + w - q, y); s.quadraticCurveTo(x + w, y, x + w, y + q); s.lineTo(x + w, y + h - q); s.quadraticCurveTo(x + w, y + h, x + w - q, y + h); s.lineTo(x + q, y + h); s.quadraticCurveTo(x, y + h, x, y + h - q); s.lineTo(x, y + q); s.quadraticCurveTo(x, y, x + q, y); return s; };
const LW = 412, LS = 42, LH = 860 + LS, PW = 4.9, PH = PW * LH / LW;
function hp() {
  const g = kelompok(), G = new T.ExtrudeGeometry(bulatan(PW + .16, PH + .16, .66), { depth: .3, bevelEnabled: true, bevelThickness: .09, bevelSize: .09, bevelSegments: 8, curveSegments: 24 }); G.translate(0, 0, -.39);
  g.add(new T.Mesh(G, M(0x2a1a18, { metalness: .75, roughness: .28 })));
  const muka = new T.Mesh(new T.ShapeGeometry(bulatan(PW + .2, PH + .2, .66), 24), new T.MeshBasicMaterial({ color: 0x080404, toneMapped: false })); muka.position.z = .004; g.add(muka);
  const c = document.createElement('canvas'); c.width = LW * 2; c.height = LH * 2; const x = c.getContext('2d'), t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 16;
  const SG = new T.ShapeGeometry(bulatan(PW, PH, .56), 24), p = SG.attributes.position, u = SG.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / PW + .5, p.getY(i) / PH + .5);
  const kaca = new T.Mesh(SG, new T.MeshBasicMaterial({ map: t, toneMapped: false })); kaca.position.z = .012; g.add(kaca);
  for (const [y, h] of [[2.2, 1], [.9, .55]]) { const k = new T.Mesh(new RoundedBoxGeometry(.09, h, .16, 4, .04), M(0x3a2624, { metalness: .7 })); k.position.set(PW / 2 + .19, y, -.24); g.add(k); }
  const satu = (n, dy = 0, a = 1) => { x.globalAlpha = a; const [q, w, e] = atas[n]; x.fillStyle = `rgb(${q},${w},${e})`; x.fillRect(0, dy, LW, LS + 1); x.drawImage(layar[n], 0, LS + dy, LW, 860);
    const gelap = q * .3 + w * .59 + e * .11 < 150; tulis(x, 15, '09.14', 26, 28 + dy, gelap ? '#fff' : '#1b0d0c', 600); x.strokeStyle = x.fillStyle; x.lineWidth = 1.5; x.beginPath(); x.roundRect(LW - 50, 16 + dy, 22, 12, 4); x.stroke(); x.beginPath(); x.roundRect(LW - 48, 18 + dy, 14, 8, 2); x.fill(); x.globalAlpha = 1; };
  /** urut: [[waktu, layar, cara], ...]; ketuk: [[waktu, x, y], ...] */
  g.main = (lt, urut, ketuk = []) => { x.setTransform(2, 0, 0, 2, 0, 0); let i = 0; while (urut[i + 1] && urut[i + 1][0] <= lt) i++; const [t0, n, cara] = urut[i], a = urut[i - 1]?.[1], p = a ? ruas(lt, t0, cara === 'pudar' ? .14 : .34) : 1;
    if (p < 1 && cara === 'pudar') { satu(a); satu(n, 0, p); } else if (p < 1) { satu(a, -LH * .25 * keluar(p)); satu(n, LH * (1 - keluar(p))); } else satu(n);
    x.fillStyle = '#080404'; x.beginPath(); x.arc(LW / 2, 21, 8, 0, 7); x.fill();
    for (const [tk, kx, ky] of ketuk) { const q = ruas(lt, tk - .1, .55); if (q > 0 && q < 1) { x.beginPath(); x.arc(kx, ky + LS, 14 + 46 * keluar(q), 0, 7); x.fillStyle = `rgba(27,13,12,${.34 * (1 - q)})`; x.fill(); } }
    t.needsUpdate = true; };
  const b = bayang(PW * 1.9, 2.4, .5); b.position.set(0, -PH / 2 - .55, -1.2); g.add(b); g.bay = b;
  return g;
}

// ---------- warung ----------
function warung() {
  const g = kelompok(), kayu = M(0xa8683a, { roughness: .7, clearcoat: .1 }), tembok = M(0xf0dcc4, { roughness: .85, clearcoat: 0 }), kotak = (w, h, d, x, y, z, m, q = .04) => { const k = new T.Mesh(new RoundedBoxGeometry(w, h, d, 4, q), m); k.position.set(x, y, z); g.add(k); return k; };
  kotak(9.4, .3, 4.6, 0, -.15, .3, M(0x7c5a4c, { roughness: .8, clearcoat: .1 }), .1);
  kotak(8.4, 5.6, .2, 0, 2.8, -1.5, tembok); kotak(.2, 5, 2.6, -4.2, 2.5, -.2, tembok); kotak(.2, 5, 2.6, 4.2, 2.5, -.2, tembok);
  const rak = [['mi', 'mikuah', 'kopi', 'biskuit', 'susu', 'mi', 'kerupuk'], ['minyak', 'kecap', 'teh', 'rokok', 'sampo', 'sabun', 'susu']];
  rak.forEach((b, i) => { const y = 1.95 + i * 1.5; kotak(7.9, .12, 1, 0, y, -.95, kayu); b.forEach((k, j) => { const o = benda(k); o.scale.setScalar(1.12); o.position.set(-3.3 + j * 1.1, y + .62, -.85); g.add(o); }); });
  // meja depan
  kotak(8.6, 1.5, 1.1, 0, .75, 1.35, M(0xc3151d, { roughness: .35 }), .1); kotak(8.9, .16, 1.4, 0, 1.56, 1.35, kayu, .05);
  const tb = new T.Mesh(new T.PlaneGeometry(6.4, .8), new T.MeshBasicMaterial({ map: tex(1280, 160, (x, w, h) => F(x, 108, 'SEMBAKO  ROKOK  PULSA', w / 2, h / 2 + 4, '#ffe3cf', 1240)), transparent: true })); tb.position.set(0, .78, 1.915); g.add(tb);
  for (const [k, x, s] of [['telur', -3.3, 1.05], ['kerupuk', 3.35, 1.25]]) { const o = benda(k); o.scale.setScalar(s); o.position.set(x, 1.64 + s / 2, 1.4); g.add(o); }
  for (const [k, x, s] of [['gas', -4.0, 1.5], ['galon', 4.0, 1.7]]) { const o = benda(k); o.scale.setScalar(s); o.position.set(x, s / 2, 2.55); g.add(o); }
  // terpal bergaris
  const terpal = kelompok(), n = 10, w = 9 / n; for (let i = 0; i < n; i++) { const m = M(i % 2 ? 0xfff6ec : 0xd92a22, { roughness: .55, clearcoat: .15 }), a = new T.Mesh(new T.BoxGeometry(w, .1, 2.5), m); a.position.set(-4.5 + w * (i + .5), 0, 0); terpal.add(a); const s = new T.Mesh(new T.CylinderGeometry(w / 2, w / 2, .1, 32, 1, false, -Math.PI / 2, Math.PI), m); s.rotation.x = Math.PI / 2; s.position.set(a.position.x, -.02, 1.22); s.rotation.set(Math.PI / 2 - .5, 0, 0); terpal.add(s); }
  terpal.position.set(0, 5.35, 1.35); terpal.rotation.x = .5; g.add(terpal);
  const papan = new T.Mesh(new RoundedBoxGeometry(6.4, 1.35, .25, 6, .12), M(0xfff6ec, { roughness: .4 })); papan.position.set(0, 6.62, .2); for (const x of [-2.3, 2.3]) kotak(.16, 1.3, .16, x, 5.85, .15, M(0x5a4038)); g.add(papan);
  const nyala = new T.MeshBasicMaterial({ toneMapped: false, map: tex(1280, 260, (x, w, h) => { x.fillStyle = '#fff6ec'; x.fillRect(0, 0, w, h); F(x, 118, 'WARUNG BU SITTI', w / 2, h * .36, '#c3151d', 1160); F(x, 74, 'BUKA 24 JAM', w / 2, h * .78, '#1b0d0c', 900); }) }), pt = new T.Mesh(new T.PlaneGeometry(6.1, 1.24), nyala); pt.position.set(0, 6.62, .335); g.add(pt);
  const bola = new T.MeshBasicMaterial({ color: 0xfff1cf, toneMapped: false }), lampu = [], cahaya = []; for (const x of [-2.2, 2.2]) { const b = new T.Mesh(new T.SphereGeometry(.17, 24, 24), bola); b.position.set(x, 4.35, .9); g.add(b); const k = new T.Mesh(new T.CylinderGeometry(.015, .015, .8), M(0x222222)); k.position.set(x, 4.85, .9); g.add(k); const s = new T.Sprite(new T.SpriteMaterial({ map: sinar, blending: T.AdditiveBlending, transparent: true, depthWrite: false })); s.position.set(x, 4.35, 1); s.scale.setScalar(4.4); g.add(s); lampu.push(s); const p = new T.PointLight(0xffb566, 30, 14, 1.7); p.position.set(x, 4.1, 1.4); g.add(p); cahaya.push(p); }
  const b = bayang(15, 5, .55); b.rotation.x = -Math.PI / 2; b.position.set(0, -.31, .6); g.add(b);
  g.terang = a => { lampu.forEach(s => { s.material.opacity = a * .75; }); cahaya.forEach(p => { p.intensity = 34 * a; }); bola.color.setRGB(campur(.12, 1, a), campur(.09, .93, a), campur(.08, .78, a)); nyala.color.setScalar(campur(.16, 1, a)); panggung.environmentIntensity = campur(.12, .5, a); kunci.intensity = campur(.15, .9, a); };
  return g;
}

// ---------- buku kasbon ----------
function buku() {
  const g = kelompok(), w = 4.7, h = 6.3, d = .62;
  const isi = new T.Mesh(new T.BoxGeometry(w - .18, h - .22, d - .12), M(0xf4ead6, { roughness: .9, clearcoat: 0 })); isi.position.x = .06; g.add(isi);
  const kulit = tex(940, 1260, (x, w, h) => { x.fillStyle = '#7b1a1f'; x.fillRect(0, 0, w, h); for (let i = 0; i < 420; i++) { x.fillStyle = ['#8e252a', '#69141a', '#a4433c'][i % 3]; x.globalAlpha = .55; x.beginPath(); x.ellipse((i * 137.5) % w, (i * 211.3) % h, 8 + i % 26, 5 + i % 13, i, 0, 7); x.fill(); } x.globalAlpha = 1; x.fillStyle = '#1b0d0c'; x.fillRect(0, 0, 105, h);
    x.save(); x.translate(w * .56, h * .3); x.rotate(-.03); x.fillStyle = '#fff8ea'; x.beginPath(); x.roundRect(-290, -130, 580, 260, 14); x.fill(); x.strokeStyle = '#c3151d'; x.lineWidth = 5; x.strokeRect(-272, -112, 544, 224); x.fillStyle = '#1f2a63'; x.font = '700 150px Tulis'; x.fillText('KASBON', 0, 8); x.restore();
    x.strokeStyle = '#3b1206'; for (const [a, l] of [[.5, 15], [.24, 34]]) { x.globalAlpha = a; x.lineWidth = l; x.beginPath(); x.arc(w * .68, h * .75, 150, .3, 6.1); x.stroke(); } x.globalAlpha = 1; });
  for (const s of [1, -1]) { const k = new T.Mesh(new RoundedBoxGeometry(w, h, .07, 3, .03), M(0x7b1a1f, { roughness: .75, clearcoat: .1 })); k.position.z = s * d / 2; g.add(k); }
  const m = new T.Mesh(new T.PlaneGeometry(w - .04, h - .04), M(0xffffff, { map: kulit, roughness: .7, clearcoat: .15 })); m.position.z = d / 2 + .04; g.add(m);
  const pg = new T.Mesh(new T.BoxGeometry(.09, h, d), M(0x1b0d0c, { roughness: .8 })); pg.position.x = -w / 2 + .03; g.add(pg);
  // kertas catatan yang menyembul
  for (const [x, y, r, t] of [[1.5, 2.5, -.12, 'Pak RT 42rb'], [2.0, -.6, .1, 'Dedi ??']]) { const k = new T.Mesh(new T.PlaneGeometry(2.4, 1.5), new T.MeshStandardMaterial({ side: T.DoubleSide, roughness: .9, map: tex(480, 300, (x, w, h) => { x.fillStyle = '#ffe58a'; x.fillRect(0, 0, w, h); x.fillStyle = '#1f2a63'; x.font = '700 84px Tulis'; x.fillText(t, w / 2 + 20, h * .42); }) })); k.position.set(x + .9, y + .3, 0); k.rotation.z = r; g.add(k); }
  return g;
}
const tanya = () => { const g = kelompok(), m = M(0xe2352a, { roughness: .25, clearcoat: 1 }), k = new T.CatmullRomCurve3([[-.62, .62], [-.45, 1.12], [.05, 1.32], [.58, 1.05], [.62, .5], [.22, .1], [0, -.22], [0, -.55]].map(p => new T.Vector3(...p, 0))); g.add(new T.Mesh(new T.TubeGeometry(k, 90, .23, 24), m)); for (const [x, y] of [[-.62, .62], [0, -.55]]) { const b = new T.Mesh(new T.SphereGeometry(.23, 24, 24), m); b.position.set(x, y, 0); g.add(b); } const b = new T.Mesh(new T.SphereGeometry(.29, 32, 32), m); b.position.set(0, -1.15, 0); g.add(b); g.children.forEach(c => { c.position.y -= .05; }); const w = kelompok(); w.add(g); return w; };
const cangkir = () => { const g = kelompok(), putih = M(0xfffaf2, { roughness: .25, clearcoat: 1, side: T.DoubleSide }), hijau = M(0x0b7a43, { roughness: .3, clearcoat: 1 }), gelang = (q, y, t) => { const k = new T.Mesh(new T.TorusGeometry(q, t, 16, 80), hijau); k.rotation.x = Math.PI / 2; k.position.y = y; g.add(k); };
  g.add(lat([[0, -.8], [.5, -.8], [.62, -.7], [.68, 0], [.7, .72]], putih)); gelang(.7, .73, .045); g.add(cyl(.67, .67, .02, .55, M(0x3a1808, { roughness: .12, clearcoat: 1 })));
  const t = new T.Mesh(new T.TorusGeometry(.34, .075, 16, 48), putih); t.position.set(.78, .02, 0); g.add(t); g.add(cyl(1.08, .8, .1, -.86, putih)); gelang(1.08, -.81, .04); return g; };
const lambang = () => { const g = kelompok(), G = new T.ExtrudeGeometry(bulatan(3.9, 3.9, .98), { depth: .55, bevelEnabled: true, bevelThickness: .12, bevelSize: .1, bevelSegments: 10, curveSegments: 30 }); G.center(); g.add(new T.Mesh(G, M(0xfff8f3, { roughness: .22, clearcoat: 1 }))); const m = new T.Mesh(new T.PlaneGeometry(4.1, 4.1), new T.MeshBasicMaterial({ transparent: true, toneMapped: false, map: tex(1024, 1024, (x, w) => { x.translate(w * .15, w * .15); x.scale(w * .7 / 100, w * .7 / 100); x.fillStyle = '#d62d20'; for (const d of ['M20 8H80L92 29A14 13 0 0 1 64 29A14 13 0 0 1 36 29A14 13 0 0 1 8 29Z', 'M17 49H41V62L59 49H88L62 69L89 92H59L41 76V92H17Z']) x.fill(new Path2D(d)); }) })); m.position.z = .4; g.add(m); return g; };

// ---------- adegan ----------
const SEMUA = ['mi', 'kopi', 'minyak', 'telur', 'sabun', 'gas', 'kecap', 'rokok', 'beras', 'sampo', 'galon', 'susu', 'teh', 'biskuit', 'kerupuk', 'mikuah', 'gula'];
const bunyi = []; // [waktu, jenis], dipakai pembuat suara
const HPX = 540, HPY = 1205;
const B = 60 / 111.94; // satu ketukan musik. Panjang tiap adegan kelipatan ketukan, jadi gambar berganti pas di ketukannya
// cap: [mulai, selesai, baris, kapan kotak sorot mulai diketik]. Waktunya mengikuti suara orangnya (lihat BARIS di suara.py)
const adegan = [
  { d: 6 * B, bg: 'gelap', cap: [[0, 6 * B, [['Warung', 'Madura', 'itu'], ['*buka 24 jam']], 1.7]], bunyi: [[0, 'jangkrik'], [.5, 'listrik'], [1.2, 'listrik'], [1.47, 'listrik'], [1.65, 'nyala']],
    buat() { this.w = warung(); return [this.w]; },
    gerak(t) { const k = t < .5 ? .08 : t < .57 ? .6 : t < 1.2 ? .1 : t < 1.3 ? .8 : t < 1.47 ? .12 : t < 1.53 ? .9 : t < 1.65 ? .3 : 1; this.w.terang(k); taruh(this.w, 555, 1500, 0, campur(82, 92, keluar(ruas(t, 0, 3))), .16, campur(-.62, -.3, keluar(ruas(t, 0, 3))), 0); } },
  { d: 5 * B, bg: 'gelap', cap: [[0, 5 * B, [['Harga', 'ratusan', 'barang'], ['*dihafal semua']], 1.23]], bunyi: SEMUA.slice(0, 9).map((_, i) => [.05 + i * .13, 'letup']),
    buat() { this.b = SEMUA.slice(0, 9).map(benda); this.l = this.b.map(() => kartu(150, 72, (x, w, h) => tulis(x, 44, 'Rp ?', w / 2, 52, '#fff', 650, 'center'), { bulat: 24, warna: '#e2352a', bay: .5 })); return [...this.b, ...this.l]; },
    gerak(t) { this.b.forEach((o, i) => { const x = 235 + i % 3 * 305, y = 840 + (i / 3 | 0) * 325, p = pegas(ruas(t, .05 + i * .13, .6)), g = Math.sin(t * 2.4 + i * 1.7); taruh(o, x, y + g * 9, 0, 235 * p, 0, g * .18 + (1 - p) * 2, g * .05); const l = this.l[i]; taruh(l, x + 74, y + 98 + g * 9, 1.6, 100 * pegas(ruas(t, .35 + i * .13, .5)), 0, 0, -.12 + g * .05); }); } },
  { d: 9 * B, bg: 'terang', cap: [[0, 2.4, [['Kasbonnya', 'dicatat'], ['di', '*buku ini']], 1.72], [2.45, 9 * B, [['yang', 'sekarang'], ['*entah di mana']], 3.6]], bunyi: [[.1, 'buk'], [.7, 'kertas'], [2.45, 'jatuh'], [3.55, 'heran'], [3.7, 'heran'], [3.85, 'heran']],
    buat() { this.b = buku(); this.s = bayang(8, 1.6, .4); this.q = [0, 1, 2].map(tanya); return [this.s, this.b, ...this.q]; },
    gerak(t) { const p = pegas(ruas(t, 0, .8)), j = masuk(ruas(t, 2.45, .55)); taruh(this.b, 540 + j * 210, 1150 - 40 * (1 - p) + j * 1500, 0, 100 * campur(.6, 1, p), -.1, campur(-1.4, -.42 + Math.sin(t * 1.5) * .09, p) - j * 1.2, -.06 + j * 1.3); taruh(this.s, 560, 1560, -1.4, 100 * p); this.s.material.opacity = .4 * (1 - j);
      this.q.forEach((o, i) => { const k = pegas(ruas(t, 3.5 + i * .15, .6)); taruh(o, 540 + (i - 1) * 285, 1130 + (i === 1 ? -50 : 40) + Math.sin(t * 3 + i) * 12, 0, [125, 185, 125][i] * k, 0, Math.sin(t * 2 + i) * .35, (i - 1) * -.16); }); } },
  { d: 6 * B, bg: 'terang', cap: [[0, 6 * B, [['Untungnya', 'berapa?'], ['*Kira-kira', 'ada']], 1.4]], bunyi: [[.05, 'koin'], [1.45, 'kertas'], [6 * B - 1, 'naik']],
    buat() { this.k = benda('koin'); this.s = bayang(7, 1.4, .35); this.c = kartu(560, 250, (x, w) => { x.fillStyle = '#ecdccf'; for (let i = 0; i < 3; i++) x.fillRect(34, 78 + i * 62, w - 68, 3); x.font = '700 74px Tulis'; x.fillStyle = '#1f2a63'; x.fillText('untung bulan ini', 44, 70); x.fillStyle = '#c3151d'; x.font = '700 96px Tulis'; x.fillText('± sekian lah', 44, 176); }, { bulat: 12, warna: '#fffaf0' }); return [this.s, this.k, this.c]; },
    gerak(t) { const p = pegas(ruas(t, 0, .7)); taruh(this.k, 500, 1040, 0, 560 * p, 0, Math.sin(t * 2.2) * .22, Math.sin(t * 5) * .025); taruh(this.s, 500, 1330, -2, 100 * p); taruh(this.c, 620, 1385, 2.4, 100 * pegas(ruas(t, 1.45, .6)), 0, 0, -.07 + Math.sin(t * 2) * .015); } },
  { d: 8 * B, bg: 'merah', cap: [[.3, 2.1, [['Kenalin,'], ['*Kaswar']], 1.1], [2.14, 8 * B, [['Kasir', 'warung,'], ['cukup', 'dari', '*HP']], 3.45]], bunyi: [[0, 'buka'], [1.12, 'laci']],
    buat() { this.l = lambang(); this.b = SEMUA.slice(0, 12).map(benda); this.s = bayang(9, 1.8, .45); return [this.s, this.l, ...this.b]; },
    gerak(t) { const p = pegas(ruas(t, .1, 1)); taruh(this.l, 540, 1170 + Math.sin(t * 1.8) * 10, 1, 118 * p, .06, campur(-3.6, Math.sin(t * 1.3) * .32 - .12, keluar(ruas(t, .1, 1.1))), 0); taruh(this.s, 540, 1540, -3, 100 * p);
      this.b.forEach((o, i) => { const a = i / 12 * Math.PI * 2 + t * .42, q = keluar(ruas(t, .3 + i * .02, .8)), z = Math.sin(a) * 5 * q; taruh(o, 540 + Math.cos(a) * 440 * q, 1150 + Math.sin(a) * 330 * q, z * .5, 190 * q, 0, Math.sin(t * 1.8 + i * 1.3) * .5, Math.sin(t * 2 + i) * .15); }); } },
  { d: 8 * B, bg: 'gelap', cap: [[0, 8 * B, [['Ketuk', 'barangnya,'], ['*langsung kehitung']], .95]], bunyi: [[0, 'wus'], [2 * B, 'masukbarang'], [3 * B, 'masukbarang'], [5 * B, 'masukbarang'], [7 * B, 'ketuk']],
    buat() { this.h = hp(); this.b = ['kopi', 'mi', 'minyak'].map(benda); return [this.h, ...this.b]; },
    gerak(t) { const p = pegas(ruas(t, 0, .9)); this.h.main(t, [[0, 'j0'], [2 * B, 'j1', 'pudar'], [3 * B, 'j2', 'pudar'], [5 * B, 'j3', 'pudar'], [7 * B + .1, 'b0', 'naik']], [[2 * B, ...titik.j1], [3 * B, ...titik.j2], [5 * B, 78, 406], [7 * B, ...titik.bayar]]);
      const ry = campur(1.2, -.3 + Math.sin(t * .9) * .16, p); taruh(this.h, HPX, HPY + (1 - p) * 700, 0, 100, .03, ry, .02);
      this.b.forEach((o, i) => { const m = [2 * B, 3 * B, 5 * B][i], q = ruas(t, m, .75), k = keluar(q), [tx, ty] = [[150, 880], [925, 1040], [150, 1400]][i], sx = [370, 520, 370][i], sy = [1330, 1330, 1050][i]; taruh(o, campur(sx, tx, k), campur(sy, ty, k) - Math.sin(q * Math.PI) * 90 + Math.sin(t * 2 + i) * 10, 2.6, 250 * pegas(q) * (t < m ? 0 : 1), 0, (1 - k) * 3 + Math.sin(t * 1.6 + i) * .3, [.12, -.14, .1][i]); }); } },
  { d: 6 * B, terus: true, bg: 'gelap', cap: [[0, 6 * B, [['Kembaliannya'], ['*sudah dihitung']], .83]], bunyi: [[B, 'ketuk'], [2 * B, 'ketuk'], [1.2, 'laci'], [1.35, 'letup'], [1.5, 'letup'], [1.65, 'letup'], [1.9, 'koin'], [2.15, 'cetak']],
    buat() { this.h = hp(); const uang = (n, w) => kartu(300, 150, (x, W, h) => { x.strokeStyle = '#ffffff66'; x.lineWidth = 4; x.beginPath(); x.roundRect(12, 12, W - 24, h - 24, 14); x.stroke(); x.fillStyle = '#ffffff40'; x.beginPath(); x.arc(W * .77, h / 2, 40, 0, 7); x.fill(); tulis(x, 66, n, 34, h / 2 + 23, '#fff', 700); }, { bulat: 22, warna: w }); this.u = [uang('20rb', '#3f9a5b'), uang('5rb', '#b57a3c'), uang('1rb', '#8b9038')]; this.k = benda('koin'); return [this.h, ...this.u, this.k]; },
    gerak(t) { this.h.main(t, [[0, 'b0'], [B, 'b1', 'pudar'], [2 * B + .1, 'selesai', 'naik']], [[B, ...titik.b1], [2 * B, 206, 812]]); taruh(this.h, HPX, HPY, 0, 100, .03, campur(-.395, .3, halus(ruas(t, 0, 2.6))), .02);
      this.u.forEach((o, i) => { const m = 1.35 + i * .15, q = ruas(t, m, .7), k = keluar(q), [tx, ty] = [[165, 1010], [905, 1190], [175, 1400]][i]; taruh(o, campur(540, tx, k), campur(1000, ty, k) + Math.sin(t * 2.2 + i) * 9, 3, 88 * pegas(q), 0, Math.sin(t * 1.7 + i) * .3, [-.16, .13, .1][i]); o.pudar(q > 0 ? 1 : 0); }); taruh(this.k, 900, 1500, 3, 210 * pegas(ruas(t, 1.8, .7)), 0, t, 0); } },
  { d: 8 * B, bg: 'terang', cap: [[0, 8 * B, [['Kasbon', 'tinggal'], ['*ditagih lewat WA']], 1.3]], bunyi: [[0, 'wus'], [2 * B, 'ketuk'], [1.25, 'kirim'], [2.85, 'balas']],
    buat() { this.h = hp(); const pesan = (w, h, baris, warna, jam) => kartu(w, h, (x) => { baris.forEach((b, i) => tulis(x, 38, b, 34, 62 + i * 50, '#1b0d0c', 500)); tulis(x, 26, jam, w - 30, h - 22, '#5f6b5c', 500, 'right'); }, { bulat: 34, warna });
      this.a = pesan(690, 226, ['Halo Bu Tini, ini dari Warung', 'Bu Sitti. Mau mengingatkan', 'kasbonnya Rp84.500 ya.'], '#d9f7c8', '09.14'); this.b = pesan(520, 152, ['Oh iya, nanti sore ya'], '#ffffff', '09.15'); return [this.h, this.a, this.b]; },
    gerak(t) { const p = pegas(ruas(t, 0, .9)); this.h.main(t, [[0, 'kasbon']], [[2 * B, ...titik.wa]]); taruh(this.h, HPX, HPY + (1 - p) * 700, 0, 100, .03, campur(-1.2, .26 - ruas(t, 0, 8 * B) * .3, p), -.02);
      const q = ruas(t, 1.25, .7), k = keluar(q); taruh(this.a, campur(540, 620, k), campur(1020, 1190, k), 3.4, 100 * pegas(q), 0, -.08, .025); const n = ruas(t, 2.85, .6); taruh(this.b, 390, 1440, 3.6, 100 * pegas(n), 0, .08, -.03); } },
  { d: 6 * B, terus: true, bg: 'terang', cap: [[0, 6 * B, [['Stok', 'mau', 'habis?'], ['*Ketahuan duluan']], .98]], bunyi: [[.12, 'geser'], [.7, 'letup'], [.95, 'letup'], [1.2, 'letup']],
    buat() { this.h = hp(); this.b = ['gas', 'galon', 'gula'].map(benda); this.l = ['Habis', 'Sisa 4', 'Sisa 6'].map((s, i) => kartu(i ? 190 : 180, 78, (x, w) => tulis(x, 42, s, w / 2, 53, '#fff', 650, 'center'), { bulat: 26, warna: i ? '#1b0d0c' : '#e2352a' })); return [this.h, ...this.b, ...this.l]; },
    gerak(t) { this.h.main(t, [[0, 'kasbon'], [.12, 'beranda', 'naik']]); taruh(this.h, HPX, HPY, 0, 100, .03, campur(-.04, -.28, halus(ruas(t, 0, 2.8))), -.01);
      this.b.forEach((o, i) => { const q = ruas(t, .7 + i * .25, .7), k = keluar(q), [tx, ty] = [[170, 960], [915, 1180], [170, 1420]][i], g = Math.sin(t * 2 + i * 2) * 10; taruh(o, campur(540, tx, k), ty + g, 3, 270 * pegas(q), 0, (1 - k) * 2 + Math.sin(t * 1.4 + i) * .25, 0); taruh(this.l[i], tx + (i === 1 ? -30 : 30), ty + 138 + g, 4.2, 100 * pegas(ruas(t, .9 + i * .25, .5)), 0, 0, [-.08, .07, -.05][i]); }); } },
  { d: 6 * B, bg: 'gelap', cap: [[0, 6 * B, [['Pulsa', 'dan', 'token'], ['*ikut kecatat']], 1]], bunyi: [[0, 'wus'], [.55, 'listrik'], [1.25, 'koin'], [.55, 'letup'], [.75, 'letup'], [.95, 'letup']],
    buat() { this.h = hp(); this.b = ['token', 'pulsa', 'data'].map(benda); this.c = kartu(440, 130, (x) => { tulis(x, 34, 'Untung', 32, 78, '#6b5854', 500); tulis(x, 52, 'Rp1.500', 408, 84, '#0b7a43', 650, 'right'); }); return [this.h, ...this.b, this.c]; },
    gerak(t) { const p = pegas(ruas(t, 0, .9)); this.h.main(t, [[0, 'pulsa']]); taruh(this.h, HPX, HPY + (1 - p) * 700, 0, 100, .03, campur(1.2, .28 - t * .08, p), .02);
      this.b.forEach((o, i) => { const q = ruas(t, .55 + i * .2, .7), k = keluar(q), [tx, ty] = [[920, 960], [160, 1080], [925, 1400]][i]; taruh(o, campur(540, tx, k), ty + Math.sin(t * 2 + i * 2) * 11, 3, 285 * pegas(q), 0, (1 - k) * 3 + Math.sin(t * 1.6 + i) * .35, [.08, -.1, .08][i]); }); taruh(this.c, 400, 1440, 3.8, 100 * pegas(ruas(t, 1.25, .6)), 0, .06, -.03); } },
  { d: 6 * B, terus: true, bg: 'gelap', cap: [[0, 6 * B, [['Labanya?'], ['*Kelihatan jelas']], 1.02]], bunyi: [[.15, 'geser'], [.9, 'hitung'], [4 * B, 'kring']],
    buat() { this.h = hp(); this.c = kartu(720, 250, (x, w, h, n) => { tulis(x, 40, 'Laba kotor, 7 hari', 42, 76, '#6b5854', 500); tulis(x, 122, 'Rp' + Math.round(n).toLocaleString('id-ID'), 38, 196, '#1b0d0c', 650); }, { bulat: 48 }); this.b = benda('koin'); return [this.h, this.c, this.b]; },
    gerak(t) { this.h.main(t, [[0, 'pulsa'], [.15, 'laporan', 'naik']]); taruh(this.h, HPX, HPY, 0, 100, .03, campur(.06, -.24, halus(ruas(t, 0, 3.2))), .01); const q = ruas(t, .8, .7); this.c.lukis(Math.round(236800 * keluar(ruas(t, .9, 1.15)) / 100) * 100); taruh(this.c, 540, campur(1500, 1370, keluar(q)), 3.4, 100 * pegas(q), 0, .06, -.025); taruh(this.b, 905, 1010, 3, 230 * pegas(ruas(t, 2.05, .7)), 0, Math.sin(t * 2) * .4 - .2, 0); } },
  { d: 8 * B, bg: 'gelap', cap: [[0, 8 * B, [['Warungnya', 'tetap', '24', 'jam,'], ['kasirnya', '*bisa santai']], 2.35]], bunyi: [[0, 'wus'], [.1, 'jangkrik'], [1.8, 'letup'], [2.42, 'denting']], kecil: 84,
    buat() { this.w = warung(); this.gl = cangkir(); this.h = hp(); this.h.bay.visible = false; return [this.w, this.gl, this.h]; },
    gerak(t) { this.w.terang(1); const p = keluar(ruas(t, 0, 8 * B)); taruh(this.w, 540, 1420, -2, campur(97, 92, p), .15, campur(.42, .24, p), 0); this.h.main(t, [[0, 'laporan']]); taruh(this.h, 800, 1470, 5, 36 * pegas(ruas(t, 1.8, .7)), -.12, -.45 + Math.sin(t * 1.3) * .06, .06); taruh(this.gl, 300, 1560, 5, 92 * pegas(ruas(t, 2.4, .7)), .32, -.5, 0); } },
  { d: 10 * B, bg: 'merah', cap: [], bunyi: [[0, 'buka'], [.2, 'laci'], ...SEMUA.slice(0, 10).map((_, i) => [.4 + i * .09, 'jatuhkecil'])],
    buat() { this.b = SEMUA.map(benda); return this.b; },
    gerak(t) { this.b.forEach((o, i) => { const n = [6, 6, 5], brs = i < 6 ? 0 : i < 12 ? 1 : 2, kol = i - brs * 6, y = 1700 - brs * 215 + (kol % 2) * 24, x = 120 + brs % 2 * 60 + kol * (brs === 2 ? 190 : 168) + (brs === 2 ? 40 : 0), q = ruas(t, .3 + i * .05, .7), k = pegas(q); taruh(o, x, campur(2150, y, k), -brs * 1.2, 262, 0, Math.sin(i * 2.3) * .45 + Math.sin(t * 1.4 + i) * .06, Math.sin(i * 5.1) * .22); o.visible = q > 0; }); } },
];
let t0 = 0; for (const a of adegan) { a.t = t0; t0 += a.d; a.g = kelompok(); a.g.add(...a.buat()); a.g.visible = false; panggung.add(a.g); (a.bunyi ?? []).forEach(([w, j]) => bunyi.push([a.t + w, j])); }
const TOTAL = t0;

// ---------- latar ----------
const LATAR = {
  gelap: ['radial-gradient(95% 62% at 50% 60%,#7d1519 0,#3f0c10 48%,#1c0709 100%)', []],
  terang: ['#fcf8f4', [[-180, 1180, 700, '#ff8a5c', .62], [620, -140, 640, '#ff5a3c', .55], [640, 1500, 560, '#ffc27a', .6], [-160, 150, 420, '#ffd9bd', .8]]],
  merah: ['linear-gradient(172deg,#8f0d16 0,#d62a20 36%,#ff6d38 66%,#ffb27c 100%)', [[560, -160, 620, '#ff7a45', .5], [-200, 900, 560, '#c3151d', .5]]],
};
const latar = document.getElementById('latar'), petak = [0, 1].map(() => { const d = document.createElement('div'); d.className = 'bg'; latar.append(d); return d; });
const isiLatar = (d, n) => { if (d.dataset.n === n) return; d.dataset.n = n; d.style.background = LATAR[n][0]; d.innerHTML = LATAR[n][1].map(([x, y, s, w, a]) => `<i style="left:${x}px;top:${y}px;width:${s}px;height:${s}px;background:${w};opacity:${a}"></i>`).join(''); };
{ const g = document.getElementById('grain').getContext('2d'), d = g.createImageData(540, 960); let s = 7; for (let i = 0; i < d.data.length; i += 4) { s = (s * 16807) % 2147483647; const v = s % 256; d.data.set([v, v, v, 255], i); } g.putImageData(d, 0, 0); }

// ---------- tulisan ----------
const WARNA = { gelap: ['#fff', '#ff7a48', '#2a0808', '#ffc4a3'], terang: ['#1b0d0c', '#e2352a', '#fff', '#8f0d16'], merah: ['#fff', '#fff', '#c3151d', '#ffd9c4'] };
const teks = document.getElementById('teks'), LAJU = 21, caps = [];
for (const a of adegan) for (const [m, s, baris, sorot] of a.cap) {
  const el = document.createElement('div'), [tinta, kotak, dalam, garis] = WARNA[a.bg], kata = []; el.className = 'cap'; el.style.color = tinta; if (a.kecil) el.style.fontSize = a.kecil + 'px'; let w = a === adegan[0] ? -.75 : a.t + m + .02; // tulisan pertama sudah ada sejak gambar nol
  for (const b of baris) { const d = document.createElement('div'); el.append(d); for (const k of b) { const s = document.createElement('span'); d.append(s);
    if (k[0] === '*') { w = Math.max(w, a.t + (sorot ?? 0)); s.className = 'sor'; s.style.cssText = `background:${kotak};color:${dalam};--g:${garis}`; kata.push({ s, t: w, h: k.slice(1) }); [...k.slice(1)].forEach((c, i) => c !== ' ' && bunyi.push([w + .08 + i / LAJU, 'ketik'])); w += .1 + k.length / LAJU; } else { if (k === 'kasirnya') w = Math.max(w, a.t + 1.8); s.textContent = k; kata.push({ s, t: w }); w += .17; } } }
  teks.append(el); caps.push({ el, a: a.t + m, b: a.t + s, kata });
  // kotak sorot diberi lebar penuh sejak awal, jadi tulisan di sekitarnya tidak bergeser waktu diketik
  for (const k of kata) if (k.h) { k.s.textContent = k.h; k.lebar = k.s.offsetWidth + 14; k.s.style.width = k.lebar + 'px'; }
}
const akhir = document.getElementById('akhir'), kabur = (e, p, y = 26) => { e.style.opacity = p; e.style.filter = p < 1 ? `blur(${(1 - p) * 16}px)` : 'none'; e.style.transform = p < 1 ? `translateY(${(1 - p) * y}px)` : 'none'; };
const URL_ = 'kaswar.my.id', ta = adegan.at(-1).t; [...URL_].forEach((_, i) => bunyi.push([ta + 1.95 + i / 17, 'ketik']));

window.gambar = t => {
  t = jepit(t, 0, TOTAL - 1e-4); const i = adegan.findIndex(a => t < a.t + a.d), a = adegan[i], lt = t - a.t, lalu = adegan[i - 1];
  const p = lalu && lalu.bg !== a.bg ? ruas(lt, 0, .42) : 1; isiLatar(petak[0], p < 1 ? lalu.bg : a.bg); isiLatar(petak[1], a.bg); petak[1].style.clipPath = `circle(${keluar(p) * 1250}px at 540px 1120px)`; petak[1].style.visibility = p < 1 ? 'visible' : 'hidden';
  petak.forEach(d => [...d.children].forEach((b, j) => { b.style.transform = `translate(${Math.sin(t * .8 + j * 2) * 34}px,${Math.cos(t * .7 + j) * 34}px)`; }));
  panggung.environmentIntensity = a.bg === 'gelap' ? .62 : .82; kunci.intensity = 2.1;
  adegan.forEach(b => { b.g.visible = b === a; }); a.gerak(lt);
  const sama = !!a.terus, nanti = adegan[i + 1], lanjut = !!nanti?.terus;
  if (lanjut) for (const o of a.g.children) if (o !== a.h) o.scale.multiplyScalar(Math.max(1e-4, 1 - masuk(ruas(lt, a.d - .26, .24)))); // HP-nya berlanjut, barang di sekitarnya mengecil dulu
  r.render(panggung, kamera);
  // sambung antaradegan: buram sebentar, seperti kamera mengejar fokus. HP yang sama di dua adegan tidak ikut diburamkan
  const bl = (sama || !i ? 0 : 1 - ruas(lt, 0, .22)) * 14 + (lanjut || !nanti ? 0 : ruas(lt, a.d - .16, .16)) * 16;
  r.domElement.style.filter = bl > .2 ? `blur(${bl}px)` : 'none'; r.domElement.style.opacity = lanjut || !nanti ? 1 : 1 - .55 * ruas(lt, a.d - .14, .14);
  for (const c of caps) { const ada = t >= c.a && t < c.b; c.el.style.display = ada ? '' : 'none'; if (!ada) continue; const q = ruas(t, c.b - .18, .18); c.el.style.opacity = 1 - q; c.el.style.filter = q ? `blur(${q * 14}px)` : 'none';
    for (const k of c.kata) { const e = keluar(ruas(t, k.t, k.h ? .16 : .3)); if (!k.h) { kabur(k.s, e); continue; } const n = Math.floor(jepit((t - k.t - .08) * LAJU, 0, k.h.length)), selesai = n >= k.h.length, hidup = !selesai || Math.floor(t * 2.6) % 2 === 0; k.s.style.opacity = e; k.s.style.clipPath = `inset(-12px ${(1 - keluar(jepit((t - k.t) / (.1 + k.h.length / LAJU)))) * (k.lebar - 30)}px -12px 0)`; k.s.innerHTML = `${k.h.slice(0, n) || '\u200b'}<u style="opacity:${hidup ? 1 : 0}"></u>`; } }
  const e = t - ta; akhir.style.display = e >= 0 ? '' : 'none'; if (e >= 0) { const [lg, a1, a2, a3, a4] = akhir.children; kabur(lg, keluar(ruas(e, .15, .4))); kabur(a1, keluar(ruas(e, .55, .4))); kabur(a2, keluar(ruas(e, 1.0, .35))); const n = Math.floor(jepit((e - 1.95) * 17, 0, URL_.length)); a2.innerHTML = `${URL_.slice(0, n)}<u style="display:inline-block;width:5px;height:56px;vertical-align:-8px;margin-left:5px;background:#ff7a48;opacity:${n < URL_.length || Math.floor(t * 2.6) % 2 === 0 ? 1 : 0}"></u>`; kabur(a3, keluar(ruas(e, 1.1, .4))); kabur(a4, keluar(ruas(e, 1.35, .4))); }
};
window.keterangan = { total: TOTAL, bunyi: bunyi.sort((a, b) => a[0] - b[0]), adegan: adegan.map(a => [a.t, a.bg]) };
window.gambar(Number(new URLSearchParams(location.search).get('t') ?? 0)); window.siap = 1;
