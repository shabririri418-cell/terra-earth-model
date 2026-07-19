import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import * as Astronomy from 'astronomy-engine';

const EARTH_RADIUS_KM = 6371;
const EARTH_RADIUS = 1.62;
const UNITS_PER_KM = EARTH_RADIUS / EARTH_RADIUS_KM;
const AU_TO_UNITS = Astronomy.KM_PER_AU * UNITS_PER_KM;
const DAY_MS = 86400000;
const Y_AXIS = new THREE.Vector3(0, 1, 0);
const SYSTEM_CAMERA_DISTANCE = AU_TO_UNITS * 160;

const BODY_DEFS = {
  sun: { name: '太阳', english: 'SUN', body: Astronomy.Body.Sun, radiusKm: 695700, rotationHours: 609.12, kind: 'sun', color: 0xf0b75e },
  mercury: { name: '水星', english: 'MERCURY', body: Astronomy.Body.Mercury, radiusKm: 2439.7, rotationHours: 1407.6, texture: 'assets/previews/mercury-surface-preview.jpg', highTexture: 'assets/mercury-surface-8k.jpg', color: 0xb6aaa0, textureOffset: Math.PI },
  venus: { name: '金星', english: 'VENUS', body: Astronomy.Body.Venus, radiusKm: 6051.8, rotationHours: -5832.5, texture: 'assets/previews/venus-surface-preview.jpg', highTexture: 'assets/venus-surface-8k.jpg', color: 0xd8b47c, textureOffset: Math.PI },
  earth: { name: '地球', english: 'EARTH', body: Astronomy.Body.Earth, radiusKm: EARTH_RADIUS_KM, rotationHours: 23.9345, kind: 'earth', color: 0x59c7bf, textureOffset: -1.58 },
  moon: { name: '月球', english: 'MOON', body: Astronomy.Body.Moon, radiusKm: 1737.4, rotationHours: 655.728, kind: 'moon', color: 0xb8c8c9 },
  mars: { name: '火星', english: 'MARS', body: Astronomy.Body.Mars, radiusKm: 3389.5, rotationHours: 24.6229, texture: 'assets/previews/mars-surface-preview.jpg', highTexture: 'assets/mars-surface-8k.jpg', color: 0xc66f50, textureOffset: Math.PI },
  jupiter: { name: '木星', english: 'JUPITER', body: Astronomy.Body.Jupiter, radiusKm: 69911, rotationHours: 9.925, texture: 'assets/previews/jupiter-surface-preview.jpg', highTexture: 'assets/jupiter-surface-8k.jpg', color: 0xd4aa7d, textureOffset: Math.PI },
  saturn: { name: '土星', english: 'SATURN', body: Astronomy.Body.Saturn, radiusKm: 58232, rotationHours: 10.656, texture: 'assets/previews/saturn-surface-preview.jpg', highTexture: 'assets/saturn-surface-8k.jpg', color: 0xd6c18c, textureOffset: Math.PI },
  uranus: { name: '天王星', english: 'URANUS', body: Astronomy.Body.Uranus, radiusKm: 25362, rotationHours: -17.24, texture: 'assets/previews/uranus-surface-preview.jpg', highTexture: 'assets/uranus-surface-2k.jpg', color: 0x8fcad0, textureOffset: Math.PI },
  neptune: { name: '海王星', english: 'NEPTUNE', body: Astronomy.Body.Neptune, radiusKm: 24622, rotationHours: 16.11, texture: 'assets/previews/neptune-surface-preview.jpg', highTexture: 'assets/neptune-surface-2k.jpg', color: 0x557fc4, textureOffset: Math.PI },
  pluto: { name: '冥王星', english: 'PLUTO', body: Astronomy.Body.Pluto, radiusKm: 1188.3, rotationHours: -153.2928, texture: 'assets/previews/pluto-surface-preview.jpg?v=pluto2', highTexture: 'assets/pluto-surface-6k.jpg?v=pluto2', color: 0xb79577, textureOffset: Math.PI }
};

const PLANET_KEYS = ['mercury', 'venus', 'earth', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune', 'pluto'];
const BODY_KEYS = ['sun', 'mercury', 'venus', 'earth', 'moon', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune', 'pluto'];

const sceneEl = document.getElementById('scene');
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, logarithmicDepthBuffer: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(sceneEl.clientWidth, sceneEl.clientHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.08;
sceneEl.prepend(renderer.domElement);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(34, sceneEl.clientWidth / sceneEl.clientHeight, 0.01, AU_TO_UNITS * 340);
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.055;
controls.enablePan = true;

scene.add(new THREE.HemisphereLight(0xb8d4df, 0x1b2730, 1.7));
scene.add(new THREE.AmbientLight(0x718994, 0.62));
const modelRoot = new THREE.Group();
scene.add(modelRoot);
const sunlight = new THREE.PointLight(0xfff2d7, 4.2, 0, 0);
modelRoot.add(sunlight);

function addStars() {
  const points = [];
  for (let i = 0; i < 2200; i += 1) {
    const radius = AU_TO_UNITS * (135 + Math.random() * 35);
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    points.push(radius * Math.sin(phi) * Math.cos(theta), radius * Math.cos(phi), radius * Math.sin(phi) * Math.sin(theta));
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(points, 3));
  scene.add(new THREE.Points(geometry, new THREE.PointsMaterial({ color: 0xa9c8d6, size: 1.05, sizeAttenuation: false, transparent: true, opacity: 0.52 })));
}
addStars();

const manager = new THREE.LoadingManager(() => document.getElementById('loading').classList.add('is-hidden'));
const loader = new THREE.TextureLoader(manager);
const lazyLoader = new THREE.TextureLoader();
const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();
const textureRoot = 'https://threejs.org/examples/textures/planets/';

function configureTexture(texture, color = true) {
  texture.colorSpace = color ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  texture.anisotropy = maxAnisotropy;
  return texture;
}

const earthMap = configureTexture(loader.load('assets/earth-surface-8k.jpg'));
const elevationMap = configureTexture(loader.load('assets/earth-elevation-8k.jpg'), false);
const normalMap = configureTexture(loader.load(`${textureRoot}earth_normal_2048.jpg`), false);
const specularMap = configureTexture(loader.load(`${textureRoot}earth_specular_2048.jpg`), false);
const cloudMap = configureTexture(loader.load(`${textureRoot}earth_clouds_1024.png`));
const moonMap = configureTexture(loader.load('assets/moon-surface-8k.jpg'));
const sunMap = configureTexture(loader.load('assets/sun-surface-8k.jpg'));
const ringMap = configureTexture(loader.load('assets/saturn-ring-2k.png'));

const anchors = new Map();
const visuals = new Map();
const meshes = new Map();
const materials = new Map();
const previewTextures = new Map();
for (const key of BODY_KEYS) {
  const anchor = new THREE.Group();
  const visual = new THREE.Group();
  anchor.add(visual);
  modelRoot.add(anchor);
  anchors.set(key, anchor);
  visuals.set(key, visual);
}

const earthMaterial = new THREE.MeshPhongMaterial({
  map: earthMap, displacementMap: elevationMap, displacementScale: 0.075, displacementBias: -0.004,
  normalMap, normalScale: new THREE.Vector2(0.72, 0.72), specularMap,
  specular: new THREE.Color(0x75bde0), shininess: 24,
  emissive: new THREE.Color(0x28373d), emissiveMap: earthMap, emissiveIntensity: 0.2
});
const earth = new THREE.Mesh(new THREE.SphereGeometry(EARTH_RADIUS, 384, 256), earthMaterial);
visuals.get('earth').add(earth);
meshes.set('earth', earth);
materials.set('earth', earthMaterial);

const cloudMaterial = new THREE.MeshPhongMaterial({ map: cloudMap, transparent: true, opacity: 0.38, depthWrite: false, blending: THREE.AdditiveBlending });
const clouds = new THREE.Mesh(new THREE.SphereGeometry(EARTH_RADIUS * 1.012, 144, 96), cloudMaterial);
visuals.get('earth').add(clouds);
const atmosphereMaterial = new THREE.ShaderMaterial({
  vertexShader: `#include <common>\n#include <logdepthbuf_pars_vertex>\nvarying vec3 vNormal;\nvoid main(){\n  vNormal=normalize(normalMatrix*normal);\n  gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);\n  #include <logdepthbuf_vertex>\n}`,
  fragmentShader: `#include <common>\n#include <logdepthbuf_pars_fragment>\nvarying vec3 vNormal;\nvoid main(){\n  #include <logdepthbuf_fragment>\n  float edge=pow(max(0.0,0.72-dot(vNormal,vec3(0.0,0.0,1.0))),2.5);\n  gl_FragColor=vec4(0.18,0.58,0.92,edge*0.7);\n}`,
  blending: THREE.AdditiveBlending, side: THREE.BackSide, transparent: true, depthWrite: false
});
visuals.get('earth').add(new THREE.Mesh(new THREE.SphereGeometry(EARTH_RADIUS * 1.086, 96, 64), atmosphereMaterial));

const moonMaterial = new THREE.ShaderMaterial({
  uniforms: { uMap: { value: moonMap }, uSunDirection: { value: new THREE.Vector3(1, 0, 0) } },
  vertexShader: `#include <common>\n#include <logdepthbuf_pars_vertex>\nuniform sampler2D uMap;\nvarying vec2 vUv;\nvarying vec3 vWorldNormal;\nvoid main(){\n  vUv=uv;\n  float height=texture2D(uMap,uv).r;\n  vec3 displaced=position+normal*(height-0.42)*0.018;\n  vWorldNormal=normalize(mat3(modelMatrix)*normal);\n  gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(displaced,1.0);\n  #include <logdepthbuf_vertex>\n}`,
  fragmentShader: `#include <common>\n#include <logdepthbuf_pars_fragment>\nuniform sampler2D uMap;\nuniform vec3 uSunDirection;\nvarying vec2 vUv;\nvarying vec3 vWorldNormal;\nvoid main(){\n  #include <logdepthbuf_fragment>\n  vec3 albedo=texture2D(uMap,vUv).rgb;\n  float light=max(dot(normalize(vWorldNormal),normalize(uSunDirection)),0.0);\n  gl_FragColor=vec4(albedo*(0.13+light*1.08),1.0);\n  #include <tonemapping_fragment>\n  #include <colorspace_fragment>\n}`
});
const moonRadius = BODY_DEFS.moon.radiusKm * UNITS_PER_KM;
const moon = new THREE.Mesh(new THREE.SphereGeometry(moonRadius, 192, 128), moonMaterial);
visuals.get('moon').add(moon);
meshes.set('moon', moon);
materials.set('moon', moonMaterial);

const sunRadius = BODY_DEFS.sun.radiusKm * UNITS_PER_KM;
const sunMaterial = new THREE.MeshBasicMaterial({ map: sunMap, color: 0xfff4dc, toneMapped: false });
const sun = new THREE.Mesh(new THREE.SphereGeometry(sunRadius, 256, 192), sunMaterial);
visuals.get('sun').add(sun);
meshes.set('sun', sun);
materials.set('sun', sunMaterial);
const coronaMaterial = new THREE.ShaderMaterial({
  vertexShader: `#include <common>\n#include <logdepthbuf_pars_vertex>\nvarying vec3 vNormal;\nvoid main(){\n  vNormal=normalize(normalMatrix*normal);\n  gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);\n  #include <logdepthbuf_vertex>\n}`,
  fragmentShader: `#include <common>\n#include <logdepthbuf_pars_fragment>\nvarying vec3 vNormal;\nvoid main(){\n  #include <logdepthbuf_fragment>\n  float edge=pow(max(0.0,0.68-dot(vNormal,vec3(0.0,0.0,1.0))),2.4);\n  gl_FragColor=vec4(1.0,0.46,0.08,edge*0.36);\n}`,
  blending: THREE.AdditiveBlending, side: THREE.BackSide, transparent: true, depthWrite: false, toneMapped: false
});
visuals.get('sun').add(new THREE.Mesh(new THREE.SphereGeometry(sunRadius * 1.035, 128, 96), coronaMaterial));

for (const key of PLANET_KEYS.filter(item => item !== 'earth')) {
  const def = BODY_DEFS[key];
  const map = configureTexture(loader.load(def.texture));
  previewTextures.set(key, map);
  const material = new THREE.MeshPhongMaterial({
    map, shininess: key === 'venus' ? 5 : 8,
    specular: new THREE.Color(key === 'jupiter' || key === 'saturn' ? 0x514b42 : 0x34383a),
    emissive: new THREE.Color(def.color).multiplyScalar(0.16), emissiveMap: map, emissiveIntensity: 0.24
  });
  const radius = def.radiusKm * UNITS_PER_KM;
  const segments = radius > EARTH_RADIUS * 4 ? [256, 160] : [192, 128];
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(radius, segments[0], segments[1]), material);
  visuals.get(key).add(mesh);
  meshes.set(key, mesh);
  materials.set(key, material);
}

function createSaturnRings() {
  const radius = BODY_DEFS.saturn.radiusKm * UNITS_PER_KM;
  const inner = radius * 1.23;
  const outer = radius * 2.32;
  const geometry = new THREE.RingGeometry(inner, outer, 320, 1);
  const positions = geometry.attributes.position;
  const uv = geometry.attributes.uv;
  for (let i = 0; i < positions.count; i += 1) {
    const radial = Math.hypot(positions.getX(i), positions.getY(i));
    uv.setXY(i, THREE.MathUtils.clamp((radial - inner) / (outer - inner), 0, 1), 0.5);
  }
  const material = new THREE.MeshBasicMaterial({ map: ringMap, alphaMap: ringMap, transparent: true, opacity: 0.92, side: THREE.DoubleSide, depthWrite: false, toneMapped: false });
  const rings = new THREE.Mesh(geometry, material);
  rings.rotation.x = Math.PI / 2;
  visuals.get('saturn').add(rings);
}
createSaturnRings();

function eqjVectorToScene(vector) {
  return new THREE.Vector3(vector.x, vector.z, -vector.y).multiplyScalar(AU_TO_UNITS);
}

function eqjDirectionToScene(vector) {
  return new THREE.Vector3(vector.x, vector.z, -vector.y).normalize();
}

const orbitLines = new Map();
const orbitGroup = new THREE.Group();
modelRoot.add(orbitGroup);
for (const key of PLANET_KEYS) {
  const def = BODY_DEFS[key];
  const material = new THREE.LineBasicMaterial({ color: def.color, transparent: true, opacity: key === 'earth' ? 0.52 : 0.28, depthWrite: false });
  const line = new THREE.LineLoop(new THREE.BufferGeometry(), material);
  orbitGroup.add(line);
  orbitLines.set(key, line);
}
const moonOrbitLine = new THREE.LineLoop(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: BODY_DEFS.moon.color, transparent: true, opacity: 0.55, depthWrite: false }));
anchors.get('earth').add(moonOrbitLine);

function rebuildPlanetOrbits(date) {
  for (const key of PLANET_KEYS) {
    const def = BODY_DEFS[key];
    const periodDays = Astronomy.PlanetOrbitalPeriod(def.body);
    const samples = periodDays > 20000 ? 720 : periodDays > 3000 ? 560 : 420;
    const center = date.getTime();
    const points = [];
    for (let i = 0; i < samples; i += 1) {
      const sample = new Date(center + (i / samples - 0.5) * periodDays * DAY_MS);
      points.push(eqjVectorToScene(Astronomy.HelioVector(def.body, sample)));
    }
    const line = orbitLines.get(key);
    line.geometry.dispose();
    line.geometry = new THREE.BufferGeometry().setFromPoints(points);
  }
}

function rebuildMoonOrbit(date) {
  const periodDays = 27.321661;
  const center = date.getTime();
  const points = [];
  for (let i = 0; i < 256; i += 1) {
    const sample = new Date(center + (i / 256 - 0.5) * periodDays * DAY_MS);
    points.push(eqjVectorToScene(Astronomy.GeoVector(Astronomy.Body.Moon, sample, false)));
  }
  moonOrbitLine.geometry.dispose();
  moonOrbitLine.geometry = new THREE.BufferGeometry().setFromPoints(points);
}

const simulation = { timeMs: Date.now(), scale: 1, lastNonZeroScale: 1, orbitEpochYear: null, moonOrbitYear: null };

function ensureOrbitGeometry(date, force = false) {
  const year = date.getUTCFullYear();
  if (force || simulation.orbitEpochYear === null || Math.abs(year - simulation.orbitEpochYear) >= 25) {
    rebuildPlanetOrbits(date);
    simulation.orbitEpochYear = year;
  }
  if (force || simulation.moonOrbitYear !== year) {
    rebuildMoonOrbit(date);
    simulation.moonOrbitYear = year;
  }
}

function normalizeDegrees(value) {
  return ((value + 180) % 360 + 360) % 360 - 180;
}

function earthFixedPosition(vector, date) {
  const distance = Math.hypot(vector.x, vector.y, vector.z);
  const rightAscension = Math.atan2(vector.y, vector.x);
  const declination = Math.asin(vector.z / distance);
  return {
    latitude: THREE.MathUtils.radToDeg(declination),
    longitude: normalizeDegrees(THREE.MathUtils.radToDeg(rightAscension) - Astronomy.SiderealTime(date) * 15)
  };
}

function formatCoordinate(value, positive, negative) {
  return `${Math.abs(value).toFixed(1)}°${value >= 0 ? positive : negative}`;
}

function formatUtc(date) {
  return `${date.toISOString().slice(0, 10)} ${date.toISOString().slice(11, 19)} UTC`;
}

function formatInputUtc(date) {
  return date.toISOString().slice(0, 19);
}

function parseUtcInput(value) {
  const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2}))?$/.exec(value);
  if (!match) return null;
  const [, year, month, day, hour, minute, second = '0'] = match;
  const date = new Date(Date.UTC(Number(year), Number(month) - 1, Number(day), Number(hour), Number(minute), Number(second)));
  const valid = date.getUTCFullYear() === Number(year)
    && date.getUTCMonth() === Number(month) - 1
    && date.getUTCDate() === Number(day)
    && date.getUTCHours() === Number(hour)
    && date.getUTCMinutes() === Number(minute)
    && date.getUTCSeconds() === Number(second);
  return valid ? date : null;
}

function formatDistance(km) {
  if (km >= 1000000000) return `${(km / 1000000000).toFixed(2)} B km`;
  if (km >= 1000000) return `${(km / 1000000).toFixed(2)} M km`;
  return `${Math.round(km).toLocaleString('zh-CN')} km`;
}

function formatPeriod(days) {
  if (!Number.isFinite(days)) return '—';
  if (days >= 365.25) return `${(days / 365.25).toFixed(days > 30000 ? 1 : 2)} 年`;
  return `${days.toLocaleString('zh-CN', { maximumFractionDigits: 2 })} 天`;
}

function formatRotation(hours) {
  const retrograde = hours < 0;
  const value = Math.abs(hours);
  const text = value >= 48 ? `${(value / 24).toFixed(2)} 天` : `${value.toFixed(2)} 小时`;
  return retrograde ? `${text} · 逆行` : text;
}

const celestialState = {
  positions: new Map(),
  moonDistanceKm: 384400,
  sunDistanceKm: Astronomy.KM_PER_AU
};

function applyRotationAxis(key, date) {
  if (key === 'earth' || key === 'moon') return;
  const def = BODY_DEFS[key];
  const axis = Astronomy.RotationAxis(def.body, date);
  const visual = visuals.get(key);
  visual.quaternion.setFromUnitVectors(Y_AXIS, eqjDirectionToScene(axis.north));
  meshes.get(key).rotation.y = THREE.MathUtils.degToRad(axis.spin) + (def.textureOffset || 0);
}

function updateCelestialState(date, forceOrbitUpdate = false) {
  for (const key of PLANET_KEYS) {
    const position = eqjVectorToScene(Astronomy.HelioVector(BODY_DEFS[key].body, date));
    anchors.get(key).position.copy(position);
    celestialState.positions.set(key, position.clone());
  }
  anchors.get('sun').position.set(0, 0, 0);
  celestialState.positions.set('sun', new THREE.Vector3());

  const earthPosition = anchors.get('earth').position;
  const moonGeoVector = Astronomy.GeoVector(Astronomy.Body.Moon, date, false);
  const moonPosition = earthPosition.clone().add(eqjVectorToScene(moonGeoVector));
  anchors.get('moon').position.copy(moonPosition);
  celestialState.positions.set('moon', moonPosition.clone());
  celestialState.moonDistanceKm = moonGeoVector.Length() * Astronomy.KM_PER_AU;
  celestialState.sunDistanceKm = Astronomy.GeoVector(Astronomy.Body.Sun, date, true).Length() * Astronomy.KM_PER_AU;

  earth.rotation.y = BODY_DEFS.earth.textureOffset + THREE.MathUtils.degToRad(Astronomy.SiderealTime(date) * 15);
  clouds.rotation.y = earth.rotation.y + date.getTime() / DAY_MS * 0.018;
  for (const key of BODY_KEYS) applyRotationAxis(key, date);

  const libration = Astronomy.Libration(date);
  modelRoot.updateWorldMatrix(true, true);
  anchors.get('moon').lookAt(anchors.get('earth').getWorldPosition(new THREE.Vector3()));
  moon.rotation.set(
    THREE.MathUtils.degToRad(-libration.elat),
    THREE.MathUtils.degToRad(180 + libration.elon),
    0
  );

  const sunGeoVector = Astronomy.GeoVector(Astronomy.Body.Sun, date, true);
  const sunFixed = earthFixedPosition(sunGeoVector, date);
  const moonFixed = earthFixedPosition(moonGeoVector, date);
  document.getElementById('sunReadout').textContent = `直射 ${formatCoordinate(sunFixed.latitude, 'N', 'S')} ${formatCoordinate(sunFixed.longitude, 'E', 'W')}`;
  document.getElementById('moonReadout').textContent = `月下点 ${formatCoordinate(moonFixed.latitude, 'N', 'S')} ${formatCoordinate(moonFixed.longitude, 'E', 'W')}`;
  document.getElementById('simulationTime').textContent = formatUtc(date);
  updateSelectedMetrics();
  ensureOrbitGeometry(date, forceOrbitUpdate);
}

let autoRotate = false;
let activeViewMode = 'earth';
let cameraTransition = null;
let activeHighTexture = null;
let activeHighKey = null;
let textureRequest = 0;

function objectWorldPosition(key) {
  if (key === 'system') return anchors.get('sun').getWorldPosition(new THREE.Vector3());
  return anchors.get(key).getWorldPosition(new THREE.Vector3());
}

function bodyDistanceKm(key) {
  if (key === 'sun') return 0;
  if (key === 'moon') return celestialState.moonDistanceKm;
  return celestialState.positions.get(key)?.length() / UNITS_PER_KM || 0;
}

function updateSelectedMetrics() {
  const key = activeViewMode;
  if (!document.getElementById('metricLabel1')) return;
  if (key === 'system') {
    document.getElementById('metricLabel1').textContent = '模型范围';
    document.getElementById('metricValue1').textContent = '至冥王星轨道';
    document.getElementById('metricLabel2').textContent = '天体数量';
    document.getElementById('metricValue2').textContent = '太阳 + 10 天体';
    document.getElementById('metricLabel3').textContent = '尺度';
    document.getElementById('metricValue3').textContent = '尺寸/距离同尺度';
    document.getElementById('metricLabel4').textContent = '星历中心';
    document.getElementById('metricValue4').textContent = '日心 J2000';
    return;
  }
  const def = BODY_DEFS[key];
  const orbitalDays = key === 'sun' ? NaN : key === 'moon' ? 27.321661 : Astronomy.PlanetOrbitalPeriod(def.body);
  document.getElementById('metricLabel1').textContent = '直径';
  document.getElementById('metricValue1').textContent = `${Math.round(def.radiusKm * 2).toLocaleString('zh-CN')} km`;
  document.getElementById('metricLabel2').textContent = key === 'moon' ? '当前地月距离' : '当前日心距离';
  document.getElementById('metricValue2').textContent = key === 'sun' ? '0 km' : formatDistance(bodyDistanceKm(key));
  document.getElementById('metricLabel3').textContent = key === 'moon' ? '绕地周期' : '公转周期';
  document.getElementById('metricValue3').textContent = key === 'sun' ? '银河系中心约 2.3 亿年' : formatPeriod(orbitalDays);
  document.getElementById('metricLabel4').textContent = '自转周期';
  document.getElementById('metricValue4').textContent = formatRotation(def.rotationHours);
}

function updateViewControls(mode) {
  document.getElementById('bodyTarget').value = mode;
  if (mode === 'system') {
    document.getElementById('locationReadout').textContent = 'SOLAR SYSTEM / TRUE SCALE';
    document.getElementById('surfaceLabel').textContent = 'MODEL';
    document.getElementById('surfaceValue').textContent = 'SUN TO PLUTO';
    document.getElementById('scaleLabel').textContent = '10 AU';
    document.getElementById('sceneCaption').textContent = '真实半径 · 真实距离 · 日心星历';
  } else {
    const def = BODY_DEFS[mode];
    document.getElementById('locationReadout').textContent = `${def.english} / TRUE SCALE`;
    document.getElementById('surfaceLabel').textContent = 'DIAMETER';
    document.getElementById('surfaceValue').textContent = `${Math.round(def.radiusKm * 2).toLocaleString('zh-CN')} km`;
    document.getElementById('scaleLabel').textContent = formatDistance(def.radiusKm * 0.65);
    document.getElementById('sceneCaption').textContent = '拖拽旋转 · 滚轮缩放 · 右键平移';
  }
  updateSelectedMetrics();
}

function releaseHighTexture() {
  textureRequest += 1;
  if (!activeHighKey || !activeHighTexture) return;
  const material = materials.get(activeHighKey);
  const preview = previewTextures.get(activeHighKey);
  material.map = preview;
  material.emissiveMap = preview;
  material.needsUpdate = true;
  activeHighTexture.dispose();
  activeHighTexture = null;
  activeHighKey = null;
}

function loadHighTexture(key) {
  releaseHighTexture();
  const def = BODY_DEFS[key];
  if (!def?.highTexture || !previewTextures.has(key)) return;
  const request = textureRequest;
  document.getElementById('textureStatus').textContent = '高精度纹理加载中';
  lazyLoader.load(def.highTexture, texture => {
    if (request !== textureRequest || activeViewMode !== key) {
      texture.dispose();
      return;
    }
    configureTexture(texture);
    const material = materials.get(key);
    material.map = texture;
    material.emissiveMap = texture;
    material.needsUpdate = true;
    activeHighTexture = texture;
    activeHighKey = key;
    document.getElementById('textureStatus').textContent = `${texture.image.width.toLocaleString('zh-CN')} × ${texture.image.height.toLocaleString('zh-CN')}`;
  }, undefined, () => {
    if (request === textureRequest) document.getElementById('textureStatus').textContent = '预览纹理';
  });
}

function setViewMode(mode) {
  if (mode !== 'system' && !BODY_DEFS[mode]) return;
  activeViewMode = mode;
  updateViewControls(mode);
  if (mode === 'system') {
    releaseHighTexture();
    document.getElementById('textureStatus').textContent = '按需加载';
  } else if (BODY_DEFS[mode].highTexture) {
    loadHighTexture(mode);
  } else {
    releaseHighTexture();
    document.getElementById('textureStatus').textContent = mode === 'earth' || mode === 'moon' ? '8,192 × 4,096' : '4,096 × 2,048';
  }

  modelRoot.updateWorldMatrix(true, true);
  const target = objectWorldPosition(mode);
  let direction;
  let distance;
  let minDistance;
  if (mode === 'system') {
    direction = new THREE.Vector3(0, 0.34, 1).normalize();
    distance = SYSTEM_CAMERA_DISTANCE;
    minDistance = AU_TO_UNITS * 0.25;
  } else {
    const radius = BODY_DEFS[mode].radiusKm * UNITS_PER_KM;
    if (mode === 'sun' || mode === 'moon') direction = objectWorldPosition('earth').sub(target).normalize();
    else direction = objectWorldPosition('sun').sub(target).normalize();
    if (direction.lengthSq() < 1e-8) direction = new THREE.Vector3(0, 0, 1);
    if (mode === 'saturn') {
      const axis = Astronomy.RotationAxis(Astronomy.Body.Saturn, new Date(simulation.timeMs));
      direction.addScaledVector(eqjDirectionToScene(axis.north), 0.42).normalize();
    }
    distance = mode === 'saturn' ? radius * 5.7 : Math.max(radius * 3.55, 1.15);
    minDistance = mode === 'saturn' ? radius * 2.38 : Math.max(radius * 1.06, 0.04);
  }
  cameraTransition = {
    elapsed: 0,
    duration: 1.05,
    fromPosition: camera.position.clone(),
    fromTarget: controls.target.clone(),
    toPosition: target.clone().addScaledVector(direction, distance),
    toTarget: target
  };
  controls.minDistance = minDistance;
  controls.maxDistance = AU_TO_UNITS * 180;
}

function updatePlaybackUi() {
  const paused = simulation.scale === 0;
  const button = document.getElementById('playPause');
  button.textContent = paused ? '▶' : 'Ⅱ';
  button.title = paused ? '继续时间' : '暂停时间';
  button.setAttribute('aria-label', paused ? '继续时间' : '暂停时间');
  button.classList.toggle('is-active', paused);
}

function setTimeScale(value) {
  const scale = Number(value);
  if (!Number.isFinite(scale) || scale < 0) return;
  simulation.scale = scale;
  if (scale > 0) simulation.lastNonZeroScale = scale;
  updatePlaybackUi();
}

document.getElementById('bodyTarget').addEventListener('change', event => setViewMode(event.target.value));
document.getElementById('terrainToggle').addEventListener('change', event => {
  const strength = Number(document.getElementById('reliefRange').value) / 100;
  earthMaterial.normalScale.setScalar(event.target.checked ? strength * 0.72 : 0);
  earthMaterial.displacementScale = event.target.checked ? strength * 0.075 : 0;
});
document.getElementById('oceanToggle').addEventListener('change', event => {
  earthMaterial.specularMap = event.target.checked ? specularMap : null;
  earthMaterial.needsUpdate = true;
});
document.getElementById('cloudToggle').addEventListener('change', event => { clouds.visible = event.target.checked; });
document.getElementById('moonToggle').addEventListener('change', event => {
  anchors.get('moon').visible = event.target.checked;
  moonOrbitLine.visible = event.target.checked && document.getElementById('orbitToggle').checked;
  if (!event.target.checked && activeViewMode === 'moon') setViewMode('earth');
});
document.getElementById('sunToggle').addEventListener('change', event => {
  anchors.get('sun').visible = event.target.checked;
  if (!event.target.checked && activeViewMode === 'sun') setViewMode('earth');
});
document.getElementById('planetToggle').addEventListener('change', event => {
  for (const key of PLANET_KEYS.filter(item => item !== 'earth')) anchors.get(key).visible = event.target.checked;
  if (!event.target.checked && PLANET_KEYS.includes(activeViewMode) && activeViewMode !== 'earth') setViewMode('earth');
});
document.getElementById('orbitToggle').addEventListener('change', event => {
  orbitGroup.visible = event.target.checked;
  moonOrbitLine.visible = event.target.checked && anchors.get('moon').visible;
});
document.getElementById('reliefRange').addEventListener('input', event => {
  const value = Number(event.target.value);
  document.getElementById('reliefValue').textContent = `${value}%`;
  if (document.getElementById('terrainToggle').checked) {
    earthMaterial.normalScale.setScalar(value / 140);
    earthMaterial.displacementScale = value / 100 * 0.075;
  }
});

document.getElementById('resetView').addEventListener('click', () => {
  modelRoot.rotation.set(0, 0, 0);
  setViewMode(activeViewMode);
});
document.getElementById('toggleAuto').addEventListener('click', event => {
  autoRotate = !autoRotate;
  event.currentTarget.classList.toggle('is-active', autoRotate);
});
document.getElementById('timeScale').addEventListener('change', event => setTimeScale(event.target.value));
document.getElementById('playPause').addEventListener('click', () => {
  if (simulation.scale === 0) {
    simulation.scale = simulation.lastNonZeroScale || 1;
    document.getElementById('timeScale').value = String(simulation.scale);
  } else {
    simulation.lastNonZeroScale = simulation.scale;
    simulation.scale = 0;
  }
  updatePlaybackUi();
});
document.getElementById('resetNow').addEventListener('click', () => {
  simulation.timeMs = Date.now();
  simulation.scale = 1;
  simulation.lastNonZeroScale = 1;
  document.getElementById('timeScale').value = '1';
  document.getElementById('simulationDateTime').value = formatInputUtc(new Date(simulation.timeMs));
  updatePlaybackUi();
  updateCelestialState(new Date(simulation.timeMs), true);
});

function applySimulationTime() {
  const input = document.getElementById('simulationDateTime');
  const date = parseUtcInput(input.value);
  if (!date) {
    input.setCustomValidity('请输入有效的 UTC 日期和时间');
    input.reportValidity();
    return;
  }
  input.setCustomValidity('');
  if (simulation.scale > 0) simulation.lastNonZeroScale = simulation.scale;
  simulation.scale = 0;
  simulation.timeMs = date.getTime();
  input.value = formatInputUtc(date);
  updatePlaybackUi();
  updateCelestialState(date, true);
  input.blur();
}

document.getElementById('applyTime').addEventListener('click', applySimulationTime);
document.getElementById('simulationDateTime').addEventListener('keydown', event => {
  if (event.key === 'Enter') applySimulationTime();
});

function resize() {
  const width = sceneEl.clientWidth;
  const height = sceneEl.clientHeight;
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
  renderer.setSize(width, height);
}
window.addEventListener('resize', resize);

const labelLayer = document.getElementById('bodyLabels');
const bodyLabels = new Map();
for (const key of BODY_KEYS) {
  const label = document.createElement('div');
  label.className = `body-label body-label-${key}`;
  label.setAttribute('aria-hidden', 'true');
  label.innerHTML = `<span>${BODY_DEFS[key].english}</span><strong>${BODY_DEFS[key].name}</strong>`;
  labelLayer.append(label);
  bodyLabels.set(key, label);
}

const projectedPosition = new THREE.Vector3();
const cameraDirection = new THREE.Vector3();
const directionToBody = new THREE.Vector3();
const systemLabelOffsets = {
  sun: [8, 58],
  mercury: [-112, -70],
  venus: [-112, -34],
  earth: [-112, 2],
  moon: [-112, 38],
  mars: [34, -62],
  jupiter: [80, -5]
};

function updateBodyLabel(key) {
  const label = bodyLabels.get(key);
  const anchor = anchors.get(key);
  const allowed = anchor.visible
    && activeViewMode !== key
    && (activeViewMode === 'system' || key === 'sun' || key === 'earth' || key === 'moon');
  if (!allowed) {
    label.classList.remove('is-visible');
    return;
  }
  anchor.getWorldPosition(projectedPosition);
  camera.getWorldDirection(cameraDirection);
  directionToBody.copy(projectedPosition).sub(camera.position);
  const inFront = directionToBody.dot(cameraDirection) > 0;
  projectedPosition.project(camera);
  const visible = inFront
    && projectedPosition.z > -1
    && projectedPosition.z < 1
    && Math.abs(projectedPosition.x) < 1.04
    && Math.abs(projectedPosition.y) < 1.04;
  label.classList.toggle('is-visible', visible);
  if (!visible) return;
  const offset = activeViewMode === 'system' ? systemLabelOffsets[key] || [0, 0] : [0, 0];
  const x = (projectedPosition.x * 0.5 + 0.5) * sceneEl.clientWidth + offset[0];
  const y = 58 + (-projectedPosition.y * 0.5 + 0.5) * sceneEl.clientHeight + offset[1];
  label.style.left = `${THREE.MathUtils.clamp(x, 12, sceneEl.clientWidth - 92)}px`;
  label.style.top = `${THREE.MathUtils.clamp(y, 70, sceneEl.clientHeight + 44)}px`;
  label.style.transform = y < 128 ? 'translate(10px,12px)' : 'translate(10px,-100%)';
}

updateCelestialState(new Date(simulation.timeMs), true);
document.getElementById('simulationDateTime').value = formatInputUtc(new Date(simulation.timeMs));
setViewMode('earth');
updatePlaybackUi();

const clock = new THREE.Clock();
const trackedTarget = new THREE.Vector3();
const targetDelta = new THREE.Vector3();
const moonWorld = new THREE.Vector3();
const sunWorld = new THREE.Vector3();
let celestialAccumulator = 0;

function animate() {
  requestAnimationFrame(animate);
  const delta = Math.min(clock.getDelta(), 0.05);
  simulation.timeMs += delta * 1000 * simulation.scale;
  celestialAccumulator += delta;

  if (celestialAccumulator >= 0.05) {
    updateCelestialState(new Date(simulation.timeMs));
    celestialAccumulator = 0;
  }

  if (autoRotate) modelRoot.rotation.y += delta * 0.11;
  modelRoot.updateWorldMatrix(true, true);
  anchors.get('moon').getWorldPosition(moonWorld);
  anchors.get('sun').getWorldPosition(sunWorld);
  moonMaterial.uniforms.uSunDirection.value.copy(sunWorld).sub(moonWorld).normalize();

  if (cameraTransition) {
    cameraTransition.elapsed += delta;
    const progress = Math.min(cameraTransition.elapsed / cameraTransition.duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    camera.position.lerpVectors(cameraTransition.fromPosition, cameraTransition.toPosition, eased);
    controls.target.lerpVectors(cameraTransition.fromTarget, cameraTransition.toTarget, eased);
    if (progress === 1) cameraTransition = null;
  } else if (activeViewMode !== 'system') {
    trackedTarget.copy(objectWorldPosition(activeViewMode));
    targetDelta.copy(trackedTarget).sub(controls.target);
    controls.target.add(targetDelta);
    camera.position.add(targetDelta);
  }

  controls.update();
  for (const key of BODY_KEYS) updateBodyLabel(key);
  renderer.render(scene, camera);
}
animate();
