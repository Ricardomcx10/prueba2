import * as THREE from 'https://esm.sh/three@0.165.0';
import { EffectComposer } from 'https://esm.sh/three@0.165.0/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'https://esm.sh/three@0.165.0/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'https://esm.sh/three@0.165.0/examples/jsm/postprocessing/UnrealBloomPass.js';

const canvas = document.getElementById('bg-canvas');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
renderer.setPixelRatio(Math.min(devicePixelRatio, window.innerWidth < 768 ? 1 : 1.5));
renderer.setSize(innerWidth, innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.2;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x03030b);
scene.fog = new THREE.FogExp2(0x03030b, 0.028);

const camera = new THREE.PerspectiveCamera(75, innerWidth / innerHeight, 0.1, 200);

// Mouse parallax
let mx = 0, my = 0;
document.addEventListener('mousemove', e => { mx = (e.clientX / innerWidth - 0.5) * 2; my = (e.clientY / innerHeight - 0.5) * 2; });
document.addEventListener('touchmove', e => { mx = (e.touches[0].clientX / innerWidth - 0.5) * 2; my = (e.touches[0].clientY / innerHeight - 0.5) * 2; }, { passive: true });

const CYAN = 0x00dfd8, PINK = 0xff0080, VIOLET = 0x8a2be2;
const COLS = [CYAN, PINK, VIOLET];
const TUNNEL = 180;

// --- NEON RINGS ---
const ringGeo = new THREE.TorusGeometry(3.5, 0.025, 8, 80);
const rings = [];
for (let i = 0; i < 50; i++) {
  const col = COLS[i % 3];
  const mat = new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 4, transparent: true, opacity: 0.75 });
  const r = new THREE.Mesh(ringGeo, mat);
  r.position.set((Math.random() - 0.5) * 2, (Math.random() - 0.5) * 2, -i * (TUNNEL / 50));
  r.rotation.z = Math.random() * Math.PI;
  rings.push(r); scene.add(r);
}

// --- CRYSTAL FRAGMENTS ---
const octGeo = new THREE.OctahedronGeometry(0.22, 0);
const crystals = [];
for (let i = 0; i < 80; i++) {
  const mat = new THREE.MeshPhysicalMaterial({ color: 0xffffff, transmission: 0.98, roughness: 0.08, ior: 1.5, thickness: 0.4, transparent: true, opacity: 0.85 });
  const c = new THREE.Mesh(octGeo, mat);
  c.position.set((Math.random() - 0.5) * 9, (Math.random() - 0.5) * 7, -Math.random() * TUNNEL);
  c.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI);
  const s = Math.random() * 0.5 + 0.1; c.scale.setScalar(s);
  crystals.push(c); scene.add(c);
}

// --- HELIX STRANDS ---
function makeHelix(phaseOffset, color) {
  const pts = [];
  for (let i = 0; i < 300; i++) {
    const t = i / 300, a = t * Math.PI * 24 + phaseOffset;
    pts.push(new THREE.Vector3(Math.cos(a) * 2.2, Math.sin(a) * 2.2, -t * TUNNEL));
  }
  const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts),
    new THREE.LineBasicMaterial({ color, opacity: 0.45, transparent: true }));
  scene.add(line); return line;
}
makeHelix(0, CYAN); makeHelix(Math.PI, PINK); makeHelix(Math.PI / 2, VIOLET);

// --- PARTICLE FIELD ---
const pCount = 400, pPos = new Float32Array(pCount * 3);
for (let i = 0; i < pCount; i++) {
  pPos[i * 3] = (Math.random() - 0.5) * 12;
  pPos[i * 3 + 1] = (Math.random() - 0.5) * 10;
  pPos[i * 3 + 2] = -Math.random() * TUNNEL;
}
const pGeo = new THREE.BufferGeometry(); pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
scene.add(new THREE.Points(pGeo, new THREE.PointsMaterial({ color: CYAN, size: 0.04, transparent: true, opacity: 0.6 })));

// --- LIGHTS ---
scene.add(new THREE.AmbientLight(0x111133, 1.5));
const lA = new THREE.PointLight(CYAN, 6, 25); scene.add(lA);
const lB = new THREE.PointLight(PINK, 6, 25); scene.add(lB);

// --- POST-PROCESSING ---
const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), 1.8, 0.5, 0.82);
composer.addPass(bloom);

// --- WARP ---
window._warpSpeed = 1; window._warpTarget = 1;
setTimeout(() => { window._warpTarget = 1; }, 800);

// --- ANIMATE ---
let camZ = 0; const SPEED = 0.14;
const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);
  const t = clock.getElapsedTime();
  if (window._warpSpeed !== undefined) window._warpSpeed += (window._warpTarget - window._warpSpeed) * 0.04;
  const spd = (window._warpSpeed || 1) * SPEED;

  camZ -= spd; camera.position.z = camZ;
  camera.position.x += (mx * 1.2 - camera.position.x) * 0.04;
  camera.position.y += (-my * 0.9 - camera.position.y) * 0.04;
  camera.lookAt(camera.position.x * 0.4, camera.position.y * 0.4, camZ - 12);

  rings.forEach((r, i) => {
    if (r.position.z > camZ + 5) r.position.z -= TUNNEL;
    r.rotation.z += 0.004 + i * 0.0001;
  });
  crystals.forEach(c => {
    if (c.position.z > camZ + 5) { c.position.z -= TUNNEL; c.position.x = (Math.random() - 0.5) * 9; c.position.y = (Math.random() - 0.5) * 7; }
    c.rotation.x += 0.009; c.rotation.y += 0.006;
  });
  lA.position.set(Math.sin(t * 0.5) * 6, Math.cos(t * 0.3) * 4, camZ - 6);
  lB.position.set(Math.cos(t * 0.4) * 6, Math.sin(t * 0.6) * 4, camZ - 12);

  composer.render();
}
animate();

window.addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight); composer.setSize(innerWidth, innerHeight);
});
