import {
  BoxGeometry, CapsuleGeometry, Clock, Color, DirectionalLight, Group, HemisphereLight,
  InstancedMesh, Mesh, MeshBasicMaterial, MeshStandardMaterial, Object3D, PerspectiveCamera,
  Scene, SphereGeometry, WebGLRenderer,
} from 'three';

const MAX_VISIBLE = 108;

export function createRunner(host) {
  const renderer = new WebGLRenderer({ alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.7));
  host.append(renderer.domElement);
  const scene = new Scene();
  const camera = new PerspectiveCamera(39, 1, .1, 105);
  camera.position.set(0, 10.6, 16.6);
  camera.lookAt(0, 0, -3.5);
  const sky = new HemisphereLight(0xdaf8ff, 0x243965, 2.55);
  const sun = new DirectionalLight(0xe3ffff, 2.3);
  sun.position.set(-5, 11, 6);
  scene.add(sky, sun);

  function slab(size, color, x, y, z, parent = scene, glow = false) {
    const material = glow ? new MeshBasicMaterial({ color }) : new MeshStandardMaterial({ color, roughness: .85 });
    const mesh = new Mesh(new BoxGeometry(...size), material);
    mesh.position.set(x, y, z);
    parent.add(mesh);
  }

  slab([12.6, .8, 51], 0x24466a, 0, -.61, -11);
  slab([12.2, .14, 51], 0x9ed4ef, 0, -.15, -11);
  const strips = new Group();
  scene.add(strips);
  for (let i = 0; i < 18; i++) {
    const z = 13 - i * 2.8;
    slab([12.05, .022, 2.77], i % 2 ? 0xa7cfe6 : 0xb4dced, 0, -.065, z, strips);
    slab([.09, .024, 1.42], 0xe1f9ff, 0, -.047, z, strips, true);
    for (const side of [-1, 1]) {
      slab([.17, .27, .19], 0x224c76, side * 6.02, .1, z, strips);
      slab([.11, .07, .54], side < 0 ? 0xff637c : 0x36dfff, side * 6.02, .25, z, strips, true);
    }
  }

  const threshold = new Group();
  scene.add(threshold);
  for (const side of [-1, 1]) {
    const color = side < 0 ? 0xff6684 : 0x5ae8ff;
    for (const edge of [side * .22, side * 5.65]) {
      slab([.28, 3.35, .33], 0x203857, edge, 1.64, -9, threshold);
      slab([.08, 3.16, .09], color, edge, 1.63, -8.8, threshold, true);
    }
    slab([5.58, .21, .32], color, side * 2.93, 3.25, -9, threshold, true);
    slab([5.41, .03, .54], color, side * 2.93, -.014, -8.88, threshold, true);
  }

  const bodyMaterial = new MeshStandardMaterial({ color: 0x25a9ef, roughness: .43 });
  const headMaterial = new MeshStandardMaterial({ color: 0x51d8ff, roughness: .36 });
  const darkMaterial = new MeshStandardMaterial({ color: 0x137bbf, roughness: .68 });
  const make = (shape, material) => {
    const mesh = new InstancedMesh(shape, material, MAX_VISIBLE);
    mesh.frustumCulled = false;
    scene.add(mesh);
    return mesh;
  };
  const body = make(new CapsuleGeometry(.145, .27, 3, 7), bodyMaterial);
  const head = make(new SphereGeometry(.19, 10, 7), headMaterial);
  const legL = make(new CapsuleGeometry(.061, .18, 2, 5), darkMaterial);
  const legR = make(new CapsuleGeometry(.061, .18, 2, 5), darkMaterial);
  const armL = make(new CapsuleGeometry(.052, .16, 2, 5), bodyMaterial);
  const armR = make(new CapsuleGeometry(.052, .16, 2, 5), bodyMaterial);
  const shade = make(new SphereGeometry(1, 9, 5), new MeshBasicMaterial({ color: new Color(0x628ba8) }));
  const parts = [body, head, legL, legR, armL, armR, shade];
  const pose = new Object3D();
  const formation = Array.from({ length: MAX_VISIBLE }, (_, i) => {
    const angle = i * Math.PI * (3 - Math.sqrt(5));
    const radius = Math.sqrt(i) * .26;
    return [Math.cos(angle) * radius, Math.sin(angle) * radius * 1.12];
  });
  let visible = 50;
  let target = 50;
  let side = 0;
  let active = false;
  let shift = 0;
  let stride = 0;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const clock = new Clock();

  new ResizeObserver(() => {
    const width = host.clientWidth;
    const height = Math.max(1, host.clientHeight);
    camera.aspect = width / height;
    camera.fov = camera.aspect < 1.2 ? 48 : 39;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
  }).observe(host);

  function place(part, index, x, y, z, tilt = 0, lean = 0, sx = 1, sy = 1, sz = 1) {
    pose.position.set(x, y, z);
    pose.rotation.set(tilt, 0, lean);
    pose.scale.set(sx, sy, sz);
    pose.updateMatrix();
    part.setMatrixAt(index, pose.matrix);
  }

  renderer.setAnimationLoop(() => {
    const dt = Math.min(clock.getDelta(), .06);
    if (active && !motion.matches) stride += dt;
    shift += (side * 2.25 - shift) * Math.min(1, dt * 8);
    visible += (target - visible) * Math.min(1, dt * 12);
    let count = Math.round(visible);
    if (target === 0 && visible < .5) count = 0;
    strips.position.z = (stride * 5) % 2.8;
    const forward = side && !motion.matches ? -1.05 : 0;
    for (let i = 0; i < count; i++) {
      const [baseX, baseZ] = formation[i];
      const x = baseX + shift;
      const z = baseZ + 3.5 + forward;
      const step = Math.sin(stride * 13 + i * 1.19);
      const bob = active && !motion.matches ? Math.abs(step) * .074 : 0;
      const swing = active && !motion.matches ? step * .5 : 0;
      place(shade, i, x + .06, -.028, z, 0, 0, .29, .017, .21);
      place(body, i, x, .39 + bob, z);
      place(head, i, x, .72 + bob, z - .025);
      place(legL, i, x - .087, .15 + bob, z, swing);
      place(legR, i, x + .087, .15 + bob, z, -swing);
      place(armL, i, x - .18, .405 + bob, z, -swing, -.27);
      place(armR, i, x + .18, .405 + bob, z, swing, .27);
    }
    for (const part of parts) {
      part.count = count;
      part.instanceMatrix.needsUpdate = true;
    }
    renderer.render(scene, camera);
  });

  return {
    update(population, lane = 0, running = true) {
      target = population <= 50 ? population : Math.min(MAX_VISIBLE, 50 + Math.round(Math.log2(population / 50) * 11));
      side = lane;
      active = running;
    },
  };
}
