import {
  AmbientLight, BoxGeometry, CanvasTexture, CatmullRomCurve3,
  ConeGeometry, DirectionalLight, ExtrudeGeometry, Group, HemisphereLight,
  Mesh, MeshBasicMaterial, MeshStandardMaterial, OrthographicCamera, PlaneGeometry,
  Scene, Shape, SphereGeometry, TorusGeometry, TubeGeometry, Vector3, WebGLRenderer,
} from 'three';
import { makePug } from './pug.js';
import { makeRide } from './rider.js';

const TAU = Math.PI * 2;
const ball = new SphereGeometry(1, 36, 24);
const materials = {
  fur: paint('#1b1719', .81),
  ear: paint('#141116', .8),
  chin: paint('#514644', .92),
  fold: paint('#100b0d', .88),
  muzzle: paint('#292125', .85),
  nose: paint('#161015', .37),
  dark: paint('#090609', .45),
  eye: paint('#0a0708', .2),
  catchlight: new MeshBasicMaterial({ color: '#f5e1cb' }),
  knit: paint('#902634', .89),
  ribbon: paint('#b73642', .72),
  ivory: paint('#f4dccc', .93),
  gold: paint('#eab467', .38, .45),
  branch: paint('#52362e', .95),
  evergreen: paint('#223e33', .9),
  spruce: paint('#314b3a', .82),
  ginger: paint('#e57b39', .72),
};

function paint(color, roughness, metalness = 0) {
  return new MeshStandardMaterial({ color, roughness, metalness });
}

function oval(parent, material, position, size, angle = 0) {
  const shape = new Mesh(ball, material);
  shape.position.set(...position);
  shape.scale.set(...size);
  shape.rotation.z = angle;
  parent.add(shape);
  return shape;
}

function tube(parent, material, points, radius) {
  const path = new CatmullRomCurve3(points.map(point => new Vector3(...point)));
  const shape = new Mesh(new TubeGeometry(path, 26, radius, 10, false), material);
  parent.add(shape);
  return shape;
}

function collar(parent, radius, thickness, y, z, width) {
  const mesh = new Mesh(new TorusGeometry(radius, thickness, 12, 72), materials.ivory);
  mesh.rotation.x = Math.PI / 2;
  mesh.scale.x = width;
  mesh.position.set(0, y, z);
  parent.add(mesh);
}

function hat(parent, scale = 1) {
  const group = new Group();
  group.scale.setScalar(scale);
  group.rotation.z = -.13;
  parent.add(group);
  oval(group, materials.knit, [0, .07, 0], [.51, .28, .41]);
  oval(group, materials.knit, [.17, .27, -.04], [.32, .33, .28], -.53);
  oval(group, materials.knit, [.36, .44, -.045], [.27, .16, .19], -.35);
  oval(group, materials.knit, [.53, .35, -.045], [.115, .18, .16], .38);
  collar(group, .39, .09, 0, 0, 1.24);
  oval(group, materials.ivory, [.57, .28, -.02], [.113, .117, .113]);
  return group;
}

function texture(seed, directional) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 256;
  const brush = canvas.getContext('2d');
  brush.fillStyle = '#b7b7b7';
  brush.fillRect(0, 0, 256, 256);
  for (let index = 0; index < 13400; index++) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const x = seed & 255;
    const y = (seed >>> 9) & 255;
    brush.fillStyle = (seed & 256) ? '#ededed85' : '#65656566';
    brush.fillRect(x, y, directional ? 1 : 2, directional ? 2 + (seed % 4) : 2);
  }
  return new CanvasTexture(canvas);
}

function star(parent, size) {
  const shape = new Shape();
  for (let point = 0; point <= 10; point++) {
    const radius = (point % 2 === 0 ? 1 : .48) * size;
    const angle = Math.PI / 2 + point * TAU / 10;
    const x = Math.cos(angle) * radius;
    const y = Math.sin(angle) * radius;
    if (point === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  const material = new MeshStandardMaterial({ color: '#ffc36a', emissive: '#ffac44', emissiveIntensity: .65, metalness: .35, roughness: .37 });
  const topper = new Mesh(new ExtrudeGeometry(shape, { depth: .035, bevelEnabled: false, curveSegments: 1 }), material);
  parent.add(topper);
  return topper;
}

function snowJob() {
  const props = new Group();
  props.position.set(1.49, .125, -.26);
  props.scale.setScalar(.73);
  const snowman = new Group();
  snowman.position.x = -.3;
  props.add(snowman);
  oval(snowman, materials.ivory, [0, .24, 0], [.34, .27, .3]);
  oval(snowman, materials.ivory, [0, .61, 0], [.255, .28, .24]);
  oval(snowman, materials.ivory, [0, .985, .03], [.223, .231, .198]);
  oval(snowman, materials.knit, [0, .812, .035], [.24, .061, .209]);
  oval(snowman, materials.knit, [-.13, .701, .16], [.053, .16, .044], -.21);
  for (const side of [-1, 1]) {
    oval(snowman, materials.dark, [side * .078, 1.02, .203], [.026, .035, .023]);
  }
  const carrot = new Mesh(new ConeGeometry(.047, .205, 18), materials.ginger);
  carrot.rotation.z = -1.05;
  carrot.rotation.x = .55;
  carrot.position.set(.089, .972, .232);
  snowman.add(carrot);
  for (const y of [.48, .625]) oval(snowman, materials.dark, [0, y, .244], [.039, .04, .032]);
  hat(snowman, .4).position.set(-.04, 1.165, .029);
  tube(snowman, materials.branch, [[-.2, .64, 0], [-.39, .7, .03], [-.48, .79, .04]], .019);

  const arm = new Group();
  arm.position.set(.198, .669, .05);
  snowman.add(arm);
  tube(arm, materials.branch, [[0, 0, 0], [.25, .06, .06], [.38, .15, .07]], .017);
  tube(arm, materials.branch, [[.29, .075, .062], [.34, .15, .075], [.34, .20, .09]], .012);

  const tree = new Group();
  tree.position.set(.52, 0, .04);
  props.add(tree);
  oval(tree, materials.branch, [0, .14, 0], [.078, .16, .08]);
  for (let level = 0; level < 4; level++) {
    const radius = .43 - level * .09;
    const cone = new Mesh(new ConeGeometry(radius, .46, 30), level % 2 ? materials.spruce : materials.evergreen);
    cone.position.y = .37 + level * .23;
    tree.add(cone);
  }
  const bulbs = [];
  for (let index = 0; index < 13; index++) {
    const height = index * .062;
    const distance = .405 - height * .32;
    const angle = index * 1.77 + .24;
    const bulbMaterial = new MeshStandardMaterial({ color: index % 3 ? '#ffbd69' : '#c74643', emissive: index % 3 ? '#ffc274' : '#ed5751', emissiveIntensity: .6 });
    oval(tree, bulbMaterial, [Math.cos(angle) * distance, height + .212, Math.sin(angle) * distance], [.033, .035, .033]);
    bulbs.push(bulbMaterial);
  }

  const gift = new Group();
  gift.position.set(.76, .073, .39);
  props.add(gift);
  gift.add(new Mesh(new BoxGeometry(.21, .15, .17), materials.knit));
  gift.add(new Mesh(new BoxGeometry(.051, .153, .173), materials.gold));
  oval(gift, materials.gold, [-.038, .081, 0], [.063, .031, .024], -.48);
  oval(gift, materials.gold, [.038, .081, 0], [.063, .031, .024], .48);
  const topper = star(props, .122);
  return { props, snowman, arm, topper, bulbs };
}

function shadow(scaleX, scaleY, x, y, z) {
  const paper = document.createElement('canvas');
  paper.width = paper.height = 64;
  const context = paper.getContext('2d');
  const fade = context.createRadialGradient(32, 32, 1, 32, 32, 31);
  fade.addColorStop(0, 'rgba(42,19,21,.58)');
  fade.addColorStop(.52, 'rgba(42,19,21,.36)');
  fade.addColorStop(1, 'rgba(42,19,21,0)');
  context.fillStyle = fade;
  context.fillRect(0, 0, 64, 64);
  const material = new MeshBasicMaterial({ map: new CanvasTexture(paper), transparent: true, depthWrite: false });
  const patch = new Mesh(new PlaneGeometry(scaleX, scaleY), material);
  patch.rotation.x = -Math.PI / 2;
  patch.position.set(x, y, z);
  return patch;
}

function addSnow(windowElement) {
  const snow = windowElement.querySelector('.snow');
  for (let index = 0; index < 34; index++) {
    const flake = document.createElement('i');
    flake.className = 'flake';
    flake.style.cssText = `--left:${Math.random() * 100}%;--size:${1 + Math.random() * 3.8}px;--duration:${5 + Math.random() * 9}s;--delay:${-Math.random() * 13}s;--drift:${-44 + Math.random() * 87}px;--opacity:${.35 + Math.random() * .45}`;
    snow.append(flake);
  }
}

export function mountScene(windowElement) {
  const canvas = windowElement.querySelector('canvas');
  const turn = windowElement.querySelector('#turn');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' });
  renderer.setClearColor(0, 0);

  const fine = texture(7411, true);
  for (const mat of [materials.fur, materials.ear, materials.muzzle, materials.chin]) {
    mat.bumpMap = fine;
    mat.bumpScale = .034;
  }
  const felt = texture(2629, false);
  for (const mat of [materials.knit, materials.ribbon, materials.ivory]) {
    mat.bumpMap = felt;
    mat.bumpScale = .044;
  }

  const world = new Scene();
  const camera = new OrthographicCamera(-3, 3, 2.4, -2.4, .01, 50);
  world.add(new AmbientLight(0xffe6d9, .88));
  world.add(new HemisphereLight(0xffeddf, 0xa58c8a, 1.45));
  const key = new DirectionalLight(0xffd0a2, 2.85);
  key.position.set(-4, 5, 5);
  world.add(key);
  const rim = new DirectionalLight(0xf0af87, 2.4);
  rim.position.set(4, 3, -3);
  world.add(rim);

  const { dog, head, eyes, tail } = makePug({ materials, oval, tube, collar });
  dog.position.set(-.24, .014, .17);
  const { props, arm, topper, bulbs } = snowJob();
  world.add(shadow(2.37, 1.7, -.24, 0, .22), shadow(1.64, .86, 1.54, .12, -.15), props, dog);
  addSnow(windowElement);
  turn.hidden = false;
  let active = true;
  let intersects = true;
  let ended = false;
  let frame = 0;
  let spinStart = 0;
  let spinOffset = 0;
  let spinPending = true;

  function resize() {
    const { clientWidth: width, clientHeight: height } = windowElement;
    if (width <= 0 || height <= 0) return;
    const viewHeight = 3.8;
    const halfWidth = viewHeight * width / height / 2;
    camera.left = -halfWidth;
    camera.right = halfWidth;
    camera.top = viewHeight / 2;
    camera.bottom = -viewHeight / 2;
    camera.position.set(.14, 3.73, 8.6);
    camera.lookAt(.14, 1.67, .1);
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.setSize(width, height, false);
    windowElement.style.setProperty('--fall', `${height + 45}px`);
  }

  function tick(milliseconds) {
    const time = milliseconds / 1000;
    const baseAngle = -.16 + Math.sin(time * .92) * .17;
    if (spinPending) {
      spinStart = time + .19;
      spinPending = false;
    }
    const progress = Math.max(0, Math.min(1, (time - spinStart) / 2.1));
    const eased = .5 - .5 * Math.cos(Math.PI * progress);
    dog.rotation.y = baseAngle + spinOffset * (1 - eased) + TAU * eased;
    head.rotation.z = Math.sin(time * 1.4) * .041;
    head.rotation.x = Math.sin(time * 1.9) * .038;
    head.position.y = 1.51 + Math.sin(time * 2.1) * .027 + Math.sin(Math.PI * progress) * .042;
    tail.rotation.x = Math.sin(time * 6.4) * .22;
    const blink = Math.max(.07, 1 - Math.max(0, Math.cos(time * 1.43)) ** 400);
    for (const eye of eyes) eye.scale.y = blink;

    const cycle = time % 7;
    const placing = Math.min(1, cycle / 1.65);
    const rise = .5 - .5 * Math.cos(Math.PI * placing);
    topper.position.set(.08 + .44 * rise, .76 + .55 * rise, .15);
    topper.rotation.z = (1 - rise) * Math.sin(cycle * 4) * .24;
    topper.material.emissiveIntensity = .48 + rise * (.35 + Math.sin(time * 3.5) * .25);
    arm.rotation.z = .1 + Math.sin(Math.PI * Math.min(1, cycle / 2.55)) * 1.04 + Math.sin(time * 3) * .13;
    bulbs.forEach((bulb, index) => { bulb.emissiveIntensity = .5 + .42 * Math.sin(time * 1.64 + index); });

    renderer.render(world, camera);
    windowElement.classList.add('live');
    frame = requestAnimationFrame(tick);
  }

  function sync() {
    const animate = active && intersects && !document.hidden && !reduced.matches && !ended;
    windowElement.classList.toggle('still', !animate);
    if (!animate && frame) {
      cancelAnimationFrame(frame);
      frame = 0;
    }
    if (animate && !frame) {
      resize();
      frame = requestAnimationFrame(tick);
    }
    if (reduced.matches) windowElement.classList.remove('live');
  }

  turn.addEventListener('click', () => {
    const time = performance.now() / 1000;
    const baseAngle = -.16 + Math.sin(time * .92) * .17;
    spinOffset = (dog.rotation.y - baseAngle) % TAU;
    spinStart = time;
  });
  const visibility = new IntersectionObserver(([entry]) => { intersects = entry.isIntersecting; sync(); });
  visibility.observe(windowElement);
  new ResizeObserver(resize).observe(windowElement);
  document.addEventListener('visibilitychange', sync);
  reduced.addEventListener('change', sync);
  canvas.addEventListener('webglcontextlost', () => {
    ended = true;
    turn.hidden = true;
    windowElement.classList.remove('live');
    sync();
  });
  resize();
  sync();
  return { activate(value) { active = value; sync(); } };
}

export function mountRider(windowElement) {
  const canvas = windowElement.querySelector('canvas');
  const replay = windowElement.querySelector('[data-replay]');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' });
  renderer.setClearColor(0, 0);
  const world = new Scene();
  const camera = new OrthographicCamera(-3, 3, 2, -2, .01, 50);
  world.add(new HemisphereLight(0xffe6d9, 0x997478, 2.2));
  const key = new DirectionalLight(0xffd5ac, 2.8);
  key.position.set(-4, 5, 6);
  const rim = new DirectionalLight(0xffa77e, 3.2);
  rim.position.set(1, 3, -5);
  world.add(key, rim);
  const { ride, legs, rider, arm, head } = makeRide({ oval, tube });
  const ground = shadow(3.55, 1.48, .07, .008, .07);
  world.add(ground, ride);
  const dust = [];
  for (let index = 0; index < 19; index++) {
    const tint = new MeshBasicMaterial({ color: '#f5ddc9', transparent: true, depthWrite: false });
    dust.push(oval(world, tint, [0, 0, 0], [.05, .04, .05]));
  }
  addSnow(windowElement);

  let active = true;
  let intersects = true;
  let ended = false;
  let frame = 0;
  let startTime = performance.now();

  function resize() {
    const { clientWidth: width, clientHeight: height } = windowElement;
    if (!width || !height) return;
    const halfHeight = Math.max(1.63, 2.12 * height / width);
    camera.top = halfHeight;
    camera.bottom = -halfHeight;
    camera.left = -halfHeight * width / height;
    camera.right = -camera.left;
    camera.position.set(3.25, 3.08, 9.3);
    camera.lookAt(.13, 1.61, 0);
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.setSize(width, height, false);
    windowElement.style.setProperty('--fall', `${height + 45}px`);
  }

  function tick(milliseconds) {
    const time = (milliseconds - startTime) / 1000;
    const stride = TAU * time * 1.68;
    const track = Math.sin(time * 1.22);
    ride.position.x = track * .63;
    ride.position.z = Math.cos(time * 1.22) * .15;
    ride.rotation.y = Math.sin(time * 1.22 - .8) * .21 - .15;
    ride.rotation.z = Math.cos(stride) * .061;
    ride.position.y = Math.max(0, Math.sin(stride) * .21) + .043;
    ground.position.x = .07 + ride.position.x;
    ground.position.z = .07 + ride.position.z;
    for (const { upper, shin, side, end } of legs) {
      const offset = (end === -1 ? 2.38 : 0) + (side === -1 ? .79 : 0);
      upper.rotation.z = .99 * Math.cos(stride + offset) + end * .125;
      shin.rotation.z = end * Math.max(.07, .77 * Math.sin(stride + offset - .44) + .25);
    }
    rider.rotation.z = -.055 + Math.sin(stride - .58) * .105;
    rider.position.y = 1.53 + Math.sin(stride - 1.15) * .036;
    arm.rotation.z = Math.sin(stride - 1.6) * .24 + Math.sin(time * 3.2) * .21;
    head.rotation.z = Math.cos(stride - .44) * .08;
    for (let index = 0; index < dust.length; index++) {
      const age = ((Math.max(0, time) * 2.4 + index * .322) % 1);
      const mote = dust[index];
      mote.position.set(ride.position.x - .76 - age * 1.4, .062 + Math.sin(age * Math.PI) * (.21 + index % 4 * .071), ride.position.z + Math.sin(index * 2.21) * age * .73);
      mote.material.opacity = (1 - age) ** 2 * .64;
      mote.scale.setScalar((.032 + age * .061) * (.64 + (index % 5) * .08));
    }
    renderer.render(world, camera);
    windowElement.classList.add('live');
    replay.hidden = false;
    frame = requestAnimationFrame(tick);
  }

  function sync() {
    const animate = active && intersects && !ended && !document.hidden && !reduced.matches;
    windowElement.classList.toggle('still', !animate);
    if (!animate && frame) {
      cancelAnimationFrame(frame);
      frame = 0;
    }
    if (animate && !frame) {
      resize();
      frame = requestAnimationFrame(tick);
    }
    if (reduced.matches) {
      windowElement.classList.remove('live');
      replay.hidden = true;
    }
  }

  replay.addEventListener('click', () => { startTime = performance.now(); });
  new IntersectionObserver(([entry]) => { intersects = entry.isIntersecting; sync(); }).observe(windowElement);
  new ResizeObserver(resize).observe(windowElement);
  reduced.addEventListener('change', sync);
  document.addEventListener('visibilitychange', sync);
  canvas.addEventListener('webglcontextlost', () => {
    ended = true;
    replay.hidden = true;
    windowElement.classList.remove('live');
    sync();
  });
  sync();
  return { activate(value) { active = value; sync(); } };
}
