import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const sceneEl = document.getElementById('scene');
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(sceneEl.clientWidth, sceneEl.clientHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;
sceneEl.prepend(renderer.domElement);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(34, sceneEl.clientWidth / sceneEl.clientHeight, 0.1, 100);
camera.position.set(0, 0.25, 5.15);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.055;
controls.minDistance = 1.82;
controls.maxDistance = 8;
controls.enablePan = true;

scene.add(new THREE.HemisphereLight(0xb8d4df, 0x1b2730, 2.05));
scene.add(new THREE.AmbientLight(0x7f98a3, 0.72));
const sunlight = new THREE.DirectionalLight(0xfff4dc, 2.75);

const globe = new THREE.Group();
globe.rotation.z = -23.4 * Math.PI / 180;
scene.add(globe);
globe.add(sunlight);
globe.add(sunlight.target);

function addStars() {
  const points = [];
  for (let i = 0; i < 900; i += 1) {
    const r = 22 + Math.random() * 20;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    points.push(r * Math.sin(phi) * Math.cos(theta), r * Math.cos(phi), r * Math.sin(phi) * Math.sin(theta));
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(points, 3));
  scene.add(new THREE.Points(geometry, new THREE.PointsMaterial({ color: 0xa9c8d6, size: 0.025, transparent: true, opacity: 0.55 })));
}
addStars();

const manager = new THREE.LoadingManager(() => document.getElementById('loading').classList.add('is-hidden'));
const loader = new THREE.TextureLoader(manager);
const textureRoot = 'https://threejs.org/examples/textures/planets/';
const earthMap = loader.load('assets/earth-surface-8k.jpg');
const elevationMap = loader.load('assets/earth-elevation-8k.jpg');
const normalMap = loader.load(`${textureRoot}earth_normal_2048.jpg`);
const specularMap = loader.load(`${textureRoot}earth_specular_2048.jpg`);
const cloudMap = loader.load(`${textureRoot}earth_clouds_1024.png`);
[earthMap, elevationMap, normalMap, specularMap, cloudMap].forEach(texture => { texture.colorSpace = texture === earthMap || texture === cloudMap ? THREE.SRGBColorSpace : THREE.NoColorSpace; texture.anisotropy = renderer.capabilities.getMaxAnisotropy(); });

const earthGeometry = new THREE.SphereGeometry(1.62, 384, 256);
const earthMaterial = new THREE.MeshPhongMaterial({
  map: earthMap,
  displacementMap: elevationMap,
  displacementScale: 0.075,
  displacementBias: -0.004,
  normalMap,
  normalScale: new THREE.Vector2(0.72, 0.72),
  specularMap,
  specular: new THREE.Color(0x75bde0),
  shininess: 24,
  emissive: new THREE.Color(0x28373d),
  emissiveMap: earthMap,
  emissiveIntensity: 0.2
});
const earth = new THREE.Mesh(earthGeometry, earthMaterial);
earth.rotation.y = -1.58;
globe.add(earth);

function updateSunPosition() {
  const now = new Date();
  const yearStart = Date.UTC(now.getUTCFullYear(), 0, 0);
  const day = (now.getTime() - yearStart) / 86400000;
  const utcHour = now.getUTCHours() + now.getUTCMinutes() / 60 + now.getUTCSeconds() / 3600;
  const gamma = 2 * Math.PI / 365 * (day - 1 + (utcHour - 12) / 24);
  const equationOfTime = 229.18 * (0.000075 + 0.001868 * Math.cos(gamma) - 0.032077 * Math.sin(gamma) - 0.014615 * Math.cos(2 * gamma) - 0.040849 * Math.sin(2 * gamma));
  const declination = 0.006918 - 0.399912 * Math.cos(gamma) + 0.070257 * Math.sin(gamma) - 0.006758 * Math.cos(2 * gamma) + 0.000907 * Math.sin(2 * gamma) - 0.002697 * Math.cos(3 * gamma) + 0.00148 * Math.sin(3 * gamma);
  let longitude = (720 - utcHour * 60 - equationOfTime) / 4;
  longitude = ((longitude + 180) % 360 + 360) % 360 - 180;
  const latitude = THREE.MathUtils.radToDeg(declination);
  const lat = THREE.MathUtils.degToRad(latitude);
  const lon = THREE.MathUtils.degToRad(longitude);
  const sunVector = new THREE.Vector3(Math.cos(lat) * Math.cos(lon), Math.sin(lat), -Math.cos(lat) * Math.sin(lon));
  sunVector.applyAxisAngle(new THREE.Vector3(0, 1, 0), earth.rotation.y).multiplyScalar(8);
  sunlight.position.copy(sunVector);
  sunlight.target.position.set(0, 0, 0);
  const latLabel = `${Math.abs(latitude).toFixed(1)}°${latitude >= 0 ? 'N' : 'S'}`;
  const lonLabel = `${Math.abs(longitude).toFixed(1)}°${longitude >= 0 ? 'E' : 'W'}`;
  document.getElementById('sunReadout').textContent = `直射 ${latLabel} ${lonLabel} · ${String(now.getUTCHours()).padStart(2, '0')}:${String(now.getUTCMinutes()).padStart(2, '0')} UTC`;
}
updateSunPosition();
setInterval(updateSunPosition, 60000);

const cloudMaterial = new THREE.MeshPhongMaterial({ map: cloudMap, transparent: true, opacity: 0.38, depthWrite: false, blending: THREE.AdditiveBlending });
const clouds = new THREE.Mesh(new THREE.SphereGeometry(1.64, 144, 96), cloudMaterial);
clouds.rotation.y = -1.58;
globe.add(clouds);

const atmosphereMaterial = new THREE.ShaderMaterial({
  vertexShader: `varying vec3 vNormal; void main(){vNormal=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`,
  fragmentShader: `varying vec3 vNormal; void main(){float edge=pow(0.72-dot(vNormal,vec3(0.0,0.0,1.0)),2.5);gl_FragColor=vec4(0.18,0.58,0.92,edge*0.7);}`,
  blending: THREE.AdditiveBlending,
  side: THREE.BackSide,
  transparent: true,
  depthWrite: false
});
scene.add(new THREE.Mesh(new THREE.SphereGeometry(1.76, 96, 64), atmosphereMaterial));

let autoRotate = false;
let targetRotation = { x: 0, y: 0 };
let easingToLocation = false;

function focusLocation(button) {
  const lat = Number(button.dataset.lat);
  const lon = Number(button.dataset.lon);
  document.querySelectorAll('.location-button').forEach(item => item.classList.toggle('active', item === button));
  document.getElementById('locationReadout').textContent = `${button.dataset.name} / ${Math.abs(lat)}°${lat >= 0 ? 'N' : 'S'} ${Math.abs(lon)}°${lon >= 0 ? 'E' : 'W'}`;
  targetRotation = { x: lat * Math.PI / 180 * 0.72, y: -lon * Math.PI / 180 };
  easingToLocation = true;
}

document.querySelectorAll('.location-button').forEach(button => button.addEventListener('click', () => focusLocation(button)));

document.getElementById('terrainToggle').addEventListener('change', event => {
  const strength = Number(document.getElementById('reliefRange').value) / 100;
  earthMaterial.normalScale.setScalar(event.target.checked ? strength * 0.72 : 0);
  earthMaterial.displacementScale = event.target.checked ? strength * 0.075 : 0;
});
document.getElementById('oceanToggle').addEventListener('change', event => { earthMaterial.specularMap = event.target.checked ? specularMap : null; earthMaterial.needsUpdate = true; });
document.getElementById('cloudToggle').addEventListener('change', event => { clouds.visible = event.target.checked; });
document.getElementById('reliefRange').addEventListener('input', event => {
  const value = Number(event.target.value);
  document.getElementById('reliefValue').textContent = `${value}%`;
  if (document.getElementById('terrainToggle').checked) {
    earthMaterial.normalScale.setScalar(value / 140);
    earthMaterial.displacementScale = value / 100 * 0.075;
  }
});

document.getElementById('resetView').addEventListener('click', () => {
  camera.position.set(0, 0.25, 5.15);
  controls.target.set(0, 0, 0);
  globe.rotation.x = 0;
  globe.rotation.y = 0;
  easingToLocation = false;
  document.getElementById('locationReadout').textContent = 'GLOBAL / 0°';
  document.querySelectorAll('.location-button').forEach(item => item.classList.remove('active'));
  controls.update();
});
document.getElementById('toggleAuto').addEventListener('click', event => {
  autoRotate = !autoRotate;
  easingToLocation = false;
  event.currentTarget.classList.toggle('is-active', autoRotate);
});

function resize() {
  const width = sceneEl.clientWidth;
  const height = sceneEl.clientHeight;
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
  renderer.setSize(width, height);
}
window.addEventListener('resize', resize);

const clock = new THREE.Clock();
function animate() {
  requestAnimationFrame(animate);
  const delta = clock.getDelta();
  if (autoRotate) globe.rotation.y += delta * 0.11;
  if (easingToLocation) {
    globe.rotation.x += (targetRotation.x - globe.rotation.x) * 0.045;
    globe.rotation.y += (targetRotation.y - globe.rotation.y) * 0.045;
    if (Math.abs(targetRotation.x - globe.rotation.x) + Math.abs(targetRotation.y - globe.rotation.y) < 0.002) easingToLocation = false;
  }
  clouds.rotation.y += delta * 0.018;
  controls.update();
  renderer.render(scene, camera);
}
animate();
