import {
  AmbientLight, BoxGeometry, CanvasTexture, CircleGeometry, Color, CylinderGeometry,
  DirectionalLight, Group, HemisphereLight, IcosahedronGeometry, Mesh, MeshBasicMaterial,
  MeshStandardMaterial, OrthographicCamera, PlaneGeometry, Raycaster, Scene, SphereGeometry,
  SRGBColorSpace, Vector2, Vector3, WebGLRenderer,
} from 'three';

function poster(board) {
  const canvas = document.createElement('canvas');
  canvas.width = 768;
  canvas.height = 480;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = board.background;
  ctx.fillRect(0, 0, 768, 480);
  ctx.save();
  ctx.translate(603, 205);
  for (let i = 0; i < 18; i++) {
    ctx.rotate(Math.PI / 9);
    ctx.fillStyle = board.accent;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(520, -40);
    ctx.lineTo(520, 38);
    ctx.fill();
  }
  ctx.restore();
  ctx.fillStyle = board.ink;
  ctx.fillRect(0, 382, 768, 98);
  ctx.font = 'bold 38px Arial';
  ctx.fillStyle = '#fff8f1';
  ctx.fillText(board.slogan, 34, 445);
  ctx.fillStyle = board.ink;
  ctx.font = '900 130px Arial';
  ctx.fillText(board.headline[0], 30, 169);
  ctx.fillText(board.headline[1], 30, 306);
  ctx.fillStyle = '#fff8f0';
  ctx.beginPath();
  ctx.arc(633, 200, 93, 0, 2 * Math.PI);
  ctx.fill();
  ctx.fillStyle = board.ink;
  ctx.font = 'bold 126px Arial';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(board.icon, 633, 204);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return texture;
}

export function createPark(host, boards, inspect, isPaused) {
  const renderer = new WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  host.append(renderer.domElement);

  const scene = new Scene();
  const camera = new OrthographicCamera();
  camera.position.set(4, 13, 23);
  camera.lookAt(0, .65, 0);
  scene.add(new HemisphereLight(0xfff5ff, 0xa89fbf, 2.05), new AmbientLight(0xffebe1, .4));
  const sun = new DirectionalLight(0xfff3db, 2);
  sun.position.set(-5, 9, 6);
  scene.add(sun);

  const materials = new Map();
  function solid(color) {
    if (!materials.has(color)) materials.set(color, new MeshStandardMaterial({ color, roughness: .85 }));
    return materials.get(color);
  }

  function put(geometry, material, x, y, z, parent = scene) {
    const mesh = new Mesh(geometry, material);
    mesh.position.set(x, y, z);
    parent.add(mesh);
    return mesh;
  }

  function box(w, h, d, color, x, y, z, parent) {
    return put(new BoxGeometry(w, h, d), solid(color), x, y, z, parent);
  }

  function cylinder(top, bottom, height, color, x, y, z, parent) {
    return put(new CylinderGeometry(top, bottom, height, 12), solid(color), x, y, z, parent);
  }

  const shadow = new MeshBasicMaterial({ color: 0x584278, transparent: true, opacity: .16, depthWrite: false });
  function shade(x, z, sx, sz) {
    const mesh = put(new CircleGeometry(1, 36), shadow, x, .026, z);
    mesh.rotation.x = -Math.PI / 2;
    mesh.scale.set(sx, sz, 1);
    return mesh;
  }

  box(18.6, .38, 10.6, 0xaf83c0, 0, -.59, 0);
  box(19, .43, 11, 0xe5a8c4, 0, -.23, 0);
  box(18.6, .04, 10.6, 0xa5d6b2, 0, -.005, 0);
  box(17.8, .035, 3.7, 0xf2dec3, 0, .006, .2);
  box(3.8, .035, 3.2, 0xf2dec3, 0, .007, 3.45);
  for (let i = -8; i <= 8; i++) {
    box(.025, .01, 3.69, 0xd9bda7, i * 1.02, .027, .2);
  }
  for (const z of [-.53, 1.03]) box(17.8, .01, .025, 0xd9bda7, 0, .027, z);
  for (let i = 0; i < 4; i++) box(3.78, .011, .026, 0xd9bda7, 0, .028, 2.45 + i * .72);

  function tree(x, z, scale, color) {
    shade(x + .26, z + .2, .89 * scale, .48 * scale);
    const group = new Group();
    group.position.set(x, 0, z);
    group.scale.setScalar(scale);
    scene.add(group);
    cylinder(.105, .17, 1.65, 0x896576, 0, .82, 0, group);
    put(new IcosahedronGeometry(.86, 1), solid(color), 0, 1.66, 0, group).scale.y = 1.25;
    put(new IcosahedronGeometry(.55, 1), solid(color), -.47, 1.48, .1, group);
    put(new IcosahedronGeometry(.54, 1), solid(color), .48, 1.62, -.08, group);
  }

  for (const [x, z, s, c] of [
    [-8.3, -3.7, 1.25, 0x76b99b], [-6.2, -4.5, .93, 0x86cfa7],
    [-3.1, -4.4, 1.06, 0x96cead], [2.7, -4.4, 1.22, 0x84c3a6],
    [7.5, -4.4, 1.12, 0x8ccfac], [8.3, 2.98, 1.17, 0xe6a2b9],
    [-8.1, 3.25, 1.13, 0xe5a5bf], [-6.7, 4.28, .74, 0x87c5a4],
    [6.7, 4.15, .81, 0x89caaa],
  ]) tree(x, z, s, c);

  function bench(x, z) {
    shade(x, z, .96, .39);
    for (const offset of [-.58, .58]) {
      box(.11, .49, .34, 0x575369, x + offset, .25, z);
      box(.1, .72, .1, 0x575369, x + offset, .55, z - .2);
    }
    box(1.48, .12, .52, 0xd7917c, x, .4, z);
    box(1.48, .24, .12, 0xd7917c, x, .72, z - .23);
  }
  bench(-4.7, 3.35);
  bench(4.9, 3.25);

  for (let i = 0; i < 36; i++) {
    const left = i < 18;
    const x = (left ? -1 : 1) * (2.45 + (i * 1.97 % 5.97));
    const z = 3.85 + (i * .37 % 1.19);
    const color = [0xffc479, 0xff9db7, 0xfaf2b7][i % 3];
    cylinder(.025, .045, .22, 0x65a68a, x, .11, z);
    put(new IcosahedronGeometry(.095), solid(color), x, .24, z);
  }

  const targets = [];
  const indicators = [];
  const positions = [[-5.85, -1.65], [0, -2.33], [5.85, -1.65]];
  for (const [index, board] of boards.entries()) {
    const [x, z] = positions[index];
    const stand = new Group();
    stand.position.set(x, 0, z);
    stand.rotation.y = [0.14, 0.08, -0.10][index];
    scene.add(stand);
    shade(x + .47, z + .32, 2.38, .55);
    box(4.56, .15, 1.22, 0x82749b, 0, .08, 0, stand);
    box(4.31, .11, 1.01, 0xd0a7c4, 0, .19, 0, stand);
    for (const offset of [-1.39, 1.39]) box(.18, 1.6, .2, 0x634e80, offset, .9, 0, stand);
    box(4.76, 2.99, .33, 0x5c4878, 0, 2.5, 0, stand);
    const face = put(new PlaneGeometry(4.55, 2.84), new MeshBasicMaterial({ map: poster(board) }), 0, 2.5, .17, stand);
    face.userData.board = index;
    targets.push(face);
    const indicator = put(new IcosahedronGeometry(.24), new MeshBasicMaterial({ color: new Color(board.accent) }), x, 4.35, z);
    indicators.push(indicator);
  }

  const player = new Group();
  player.position.set(0, 0, 2.95);
  scene.add(player);
  const playerShadow = shade(0, 2.95, .51, .27);
  const feet = [-.15, .15].map(x => box(.19, .17, .31, 0x48365e, x, .12, .035, player));
  cylinder(.24, .31, .44, 0x7760c3, 0, .42, 0, player);
  put(new SphereGeometry(.235, 16, 12), solid(0xeeb68c), 0, .82, .025, player);
  put(new SphereGeometry(.258, 16, 12), solid(0x5d3e66), 0, .924, -.037, player).scale.y = .64;
  for (const x of [-.079, .079]) put(new SphereGeometry(.023, 8, 8), solid(0x442c49), x, .82, .246, player);
  box(.34, .32, .15, 0xed9b75, 0, .43, -.24, player);
  for (const x of [-.31, .31]) put(new SphereGeometry(.095, 10, 8), solid(0xeeb68c), x, .43, 0, player);
  const ring = put(new CircleGeometry(.44, 32), new MeshBasicMaterial({ color: 0xfff4ee, transparent: true, opacity: .68 }), 0, .035, 2.95);
  ring.rotation.x = -Math.PI / 2;

  function resize() {
    const { clientWidth: width, clientHeight: height } = host;
    const aspect = width / Math.max(height, 1);
    const horizontal = Math.max(10.55, 5.25 * aspect);
    camera.left = -horizontal;
    camera.right = horizontal;
    camera.top = horizontal / aspect;
    camera.bottom = -camera.top;
    camera.near = .1;
    camera.far = 100;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
  }
  new ResizeObserver(resize).observe(host);
  resize();

  const ray = new Raycaster();
  const pointer = new Vector2();
  function billboardAt(event) {
    const bounds = renderer.domElement.getBoundingClientRect();
    pointer.set((event.clientX - bounds.left) / bounds.width * 2 - 1, -(event.clientY - bounds.top) / bounds.height * 2 + 1);
    ray.setFromCamera(pointer, camera);
    return ray.intersectObjects(targets)[0]?.object.userData.board;
  }
  renderer.domElement.addEventListener('pointermove', event => {
    renderer.domElement.style.cursor = billboardAt(event) === undefined ? 'default' : 'pointer';
  });
  renderer.domElement.addEventListener('click', event => {
    const board = billboardAt(event);
    if (board !== undefined) inspect(board);
  });

  const keys = new Set();
  const movement = {
    w: [0, -1], arrowup: [0, -1], a: [-1, 0], arrowleft: [-1, 0],
    s: [0, 1], arrowdown: [0, 1], d: [1, 0], arrowright: [1, 0],
  };
  const hint = document.querySelector('.hint');
  let nearby = -1;
  window.addEventListener('keydown', event => {
    if (isPaused() || event.ctrlKey || event.metaKey || event.altKey) return;
    const key = event.key.toLowerCase();
    if (Object.hasOwn(movement, key)) {
      event.preventDefault();
      keys.add(key);
    }
    if (key === 'e' && !event.repeat && nearby >= 0) inspect(nearby);
  });
  window.addEventListener('keyup', event => keys.delete(event.key.toLowerCase()));
  window.addEventListener('blur', () => keys.clear());

  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const direction = new Vector3();
  let previous = performance.now();
  renderer.setAnimationLoop(time => {
    const delta = Math.min(.05, (time - previous) / 1000);
    previous = time;
    direction.set(0, 0, 0);
    if (isPaused()) keys.clear();
    for (const key of keys) {
      const [x, z] = movement[key];
      direction.x += x;
      direction.z += z;
    }
    if (direction.lengthSq()) {
      direction.normalize();
      const x = Math.max(-8.8, Math.min(8.8, player.position.x + direction.x * delta * 4.8));
      const z = Math.max(-4.9, Math.min(4.9, player.position.z + direction.z * delta * 4.8));
      if (!positions.some(([bx, bz]) => Math.abs(x - bx) < 2.3 && Math.abs(z - bz) < .8)) {
        player.position.set(x, 0, z);
      }
      player.rotation.y = Math.atan2(direction.x, direction.z);
    }
    for (const [index, foot] of feet.entries()) {
      foot.position.z = .035 + (direction.lengthSq() && !motion.matches ? Math.sin(time / 75 + index * Math.PI) * .12 : 0);
    }
    playerShadow.position.set(player.position.x + .18, .034, player.position.z + .13);
    ring.position.set(player.position.x, .042, player.position.z);
    const nextNearby = positions.findIndex(([x, z]) => Math.hypot(player.position.x - x, player.position.z - z) < 2.1);
    if (nextNearby !== nearby) {
      nearby = nextNearby;
      hint.textContent = nearby === -1 ? '› Click a billboard to inspect it' : 'E  Inspect ' + boards[nearby].name;
    }
    if (!motion.matches) {
      for (const [index, indicator] of indicators.entries()) {
        indicator.rotation.y = time / 1050;
        indicator.position.y = 4.36 + Math.sin(time / 470 + index) * .12;
      }
    }
    renderer.render(scene, camera);
  });

  return {
    mark(index, completed) {
      indicators[index].material.color.set(completed ? 0x39a675 : boards[index].accent);
    },
    reset() {
      keys.clear();
      player.position.set(0, 0, 2.95);
      player.rotation.y = 0;
    },
  };
}
