import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

/**
 * The new church in 3D, measured off public/images/building-floorplan.jpg.
 * Plan points are pixels on that drawing (2352 wide); P turns them into feet.
 * Heights are read by eye off building-render.jpg, so they are approximate.
 */
type Pt = [number, number];
const FT = 0.12;
const P = ([x, y]: Pt, h = 0) => new THREE.Vector3((x - 1180) * FT, h, (y - 750) * FT);

export type View = "outside" | "above" | "sanctuary" | "hall";
const VIEWS: Record<View, { eye: [number, number, number]; look: [number, number, number]; cut: boolean }> = {
  outside: { eye: [290, 2130, 40], look: [860, 800, 20], cut: false },
  above: { eye: [1120, 1700, 190], look: [1180, 770, 0], cut: true },
  sanctuary: { eye: [490, 905, 44], look: [490, 400, 0], cut: true },
  hall: { eye: [800, 420, 46], look: [1420, 770, 0], cut: true },
};
const CUT = 9, WHOLE = 90;

const TABLES: Pt[] = [
  [1225, 520], [1298, 555], [1372, 590], [1446, 626], [1190, 594], [1263, 629], [1336, 664], [1410, 700], [1153, 668], [1227, 704], [1300, 739], [1374, 774], [1191, 778], [1264, 813],
  [1562, 683], [1636, 718], [1709, 754], [1783, 789], [1857, 825], [1526, 756], [1600, 792], [1673, 828], [1747, 863], [1821, 898], [1490, 831], [1564, 866], [1638, 902], [1711, 938], [1785, 973], [1528, 940], [1602, 976], [1675, 1011], [1749, 1047],
  [1963, 877], [2036, 912], [2110, 948], [1927, 950], [2001, 986], [2074, 1022], [1891, 1025], [1965, 1060], [2038, 1096], [1855, 1099], [1929, 1134], [2003, 1170],
];
/** Pews facing the platform: y, then the ends of the left and right rows. */
const ROWS = [
  [288, 388, 470, 510, 578], [312, 347, 470, 510, 633], [337, 306, 470, 510, 673], [361, 279, 470, 510, 701], [386, 279, 470, 510, 701], [410, 279, 470, 510, 701], [435, 279, 470, 510, 701], [459, 279, 470, 510, 701],
  [484, 374, 470, 510, 701], [508, 374, 470, 510, 701], [533, 374, 470, 510, 687], [557, 374, 470, 510, 620],
];
/** Pews and choir seats at the sides: x, then the two ends. */
const SIDES = [
  [237, 235, 330], [262, 225, 318], [287, 210, 305], [311, 200, 293], [336, 188, 282], [360, 178, 270], [385, 178, 242],
  [595, 178, 242], [619, 178, 270], [644, 188, 282], [668, 200, 293], [693, 210, 305], [717, 225, 318], [741, 237, 275],
];
const INNER: [Pt, Pt][] = [
  [[291, 607], [425, 607]], [[555, 607], [690, 607]], [[355, 174], [625, 174]], [[387, 607], [387, 718]], [[595, 607], [595, 718]],
  [[935, 487], [1065, 548]], [[1152, 432], [1115, 512]], [[910, 530], [768, 830]], [[1040, 597], [1020, 637]], [[1020, 637], [932, 655]], [[932, 655], [900, 720]], [[900, 720], [985, 760]],
];

/** Small fixed pseudo-random numbers, so the trees stand in the same place each time. */
const spread = (i: number) => { const v = Math.sin(i * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };

export function createScene(host: HTMLElement, reducedMotion: boolean) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.localClippingEnabled = true;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.92;
  const canvas = renderer.domElement;
  canvas.style.display = "block";
  host.append(canvas);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color("#A9D3F2");
  scene.fog = new THREE.Fog("#CFE5F4", 380, 1000);
  scene.add(new THREE.HemisphereLight("#EAF5FF", "#8B8466", 2));
  const sun = new THREE.DirectionalLight("#FFF1D6", 3);
  sun.position.set(-120, 170, 130);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = 0.3;
  Object.assign(sun.shadow.camera, { left: -170, right: 170, top: 130, bottom: -130, near: 20, far: 480 });
  scene.add(sun);

  const disposables: { dispose(): void }[] = [];
  const keep = <T extends { dispose(): void }>(x: T) => { disposables.push(x); return x; };
  const cut = new THREE.Plane(new THREE.Vector3(0, -1, 0), WHOLE);
  const mat = (color: string, o: THREE.MeshStandardMaterialParameters = {}) => keep(new THREE.MeshStandardMaterial({ color, roughness: 0.85, ...o }));
  const shell = { clippingPlanes: [cut], clipShadows: true, side: THREE.DoubleSide };
  const wall = mat("#A7A7AB", { ...shell, flatShading: true });
  const roof = mat("#E0CF86", { ...shell, flatShading: true, roughness: 0.55 });
  const black = mat("#26262A", shell);
  const frame = mat("#A67F1E", shell);
  const glass = mat("#F3CB62", { ...shell, transparent: true, opacity: 0.62, roughness: 0.15, metalness: 0.25 });
  const line = keep(new THREE.LineBasicMaterial({ color: "#85858B", clippingPlanes: [cut] }));
  const seam = keep(new THREE.LineBasicMaterial({ color: "#B7A55C", clippingPlanes: [cut] }));
  const floor = mat("#EFE6DA"), carpet = mat("#8E2323"), wood = mat("#8A5A34"), cloth = mat("#FFFFFF"), chair = mat("#C9962E"), inner = mat("#F6F1EA");

  const mesh = (g: THREE.BufferGeometry, m: THREE.Material, cast = true) => {
    const x = new THREE.Mesh(keep(g), m);
    x.castShadow = cast; x.receiveShadow = true;
    scene.add(x);
    return x;
  };
  const faces = (tris: THREE.Vector3[], m: THREE.Material) => {
    const g = new THREE.BufferGeometry().setFromPoints(tris);
    g.computeVertexNormals();
    return mesh(g, m);
  };
  const lines = (pts: THREE.Vector3[], m: THREE.Material) => scene.add(new THREE.LineSegments(keep(new THREE.BufferGeometry().setFromPoints(pts)), m));

  /** A convex part of a building under one flat roof slope. Edges listed in `open` get no wall;
   *  those in `high` start above the cut, where the part below stands inside another building. */
  const block = (pts: [number, number, number][], open: number[] = [], high: number[] = []) => {
    const top = pts.map(([x, y, h]) => P([x, y], h)), low = pts.map(([x, y]) => P([x, y]));
    const walls: THREE.Vector3[] = [], boards: THREE.Vector3[] = [];
    pts.forEach((_, i) => {
      if (open.includes(i)) return;
      const j = (i + 1) % pts.length, base = high.includes(i) ? CUT + 3 : 0;
      low[i].y = low[j].y = base;
      walls.push(low[i].clone(), low[j].clone(), top[j], low[i].clone(), top[j], top[i]);
      // Siding: a line every two feet, stopped where the roof slopes below it.
      const [a, b] = [top[i].y, top[j].y];
      const out = new THREE.Vector3(low[j].z - low[i].z, 0, low[i].x - low[j].x).normalize().multiplyScalar(0.06);
      for (let h = base + 2; h < Math.max(a, b); h += 2) {
        let t0 = 0, t1 = 1;
        if (a !== b) { const t = (h - a) / (b - a); if (a < b) t0 = Math.max(0, t); else t1 = Math.min(1, t); }
        for (const side of [1, -1]) for (const t of [t0, t1]) boards.push(low[i].clone().lerp(low[j], t).setY(h).addScaledVector(out, side));
      }
    });
    faces(walls, wall);
    lines(boards, line);
    const tris: THREE.Vector3[] = [];
    for (let i = 1; i < top.length - 1; i++) tris.push(top[0], top[i], top[i + 1]);
    faces(tris.map((v) => v.clone().setY(v.y + 0.15)), roof);
  };
  /** Raised lines down a roof slope, from points along the top to points along the bottom. */
  const seams = (a: [number, number, number], b: [number, number, number], c: [number, number, number], d: [number, number, number], n: number) => {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= n; i++) pts.push(P([a[0], a[1]], a[2] + 0.35).lerp(P([b[0], b[1]], b[2] + 0.35), i / n), P([c[0], c[1]], c[2] + 0.35).lerp(P([d[0], d[1]], d[2] + 0.35), i / n));
    lines(pts, seam);
  };
  const slab = (pts: Pt[], topY: number, depth: number, m: THREE.Material, cast = false) => {
    const s = new THREE.Shape(pts.map((p) => { const v = P(p); return new THREE.Vector2(v.x, v.z); }));
    const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false });
    g.rotateX(Math.PI / 2); g.translate(0, topY, 0);
    return mesh(g, m, cast);
  };
  const bar = (a: THREE.Vector3, b: THREE.Vector3, w: number, h: number, m: THREE.Material) => {
    const x = mesh(new THREE.BoxGeometry(a.distanceTo(b), h, w), m);
    x.position.copy(a).lerp(b, 0.5);
    x.rotation.y = -Math.atan2(b.z - a.z, b.x - a.x);
    return x;
  };
  /** A glazed stretch of wall standing just outside it, with upright bars. */
  const glazed = (a: Pt, b: Pt, y0: number, y1: number, bays: number) => {
    const A = P(a), B = P(b), mid = (y0 + y1) / 2;
    bar(A.clone().setY(mid), B.clone().setY(mid), 0.5, y1 - y0, glass).castShadow = false;
    for (let i = 0; i <= bays; i++) { const p = mesh(new THREE.BoxGeometry(0.45, y1 - y0, 0.8), frame); p.position.copy(A).lerp(B, i / bays).setY(mid); p.rotation.y = -Math.atan2(B.z - A.z, B.x - A.x); }
    for (const y of [y0, y0 + (y1 - y0) * 0.66, y1]) bar(A.clone().setY(y), B.clone().setY(y), 0.8, 0.45, frame);
  };

  // Ground, road, paving
  const grass = mesh(new THREE.CircleGeometry(1400, 48), mat("#86AE58"), false); grass.rotation.x = -Math.PI / 2; grass.position.y = -0.5;
  slab([[-3000, 1420], [5400, 1420], [5400, 1720], [-3000, 1720]], -0.2, 0.2, mat("#55555A"));
  slab([[330, 800], [380, 1240], [520, 1400], [1180, 1400], [1290, 1290], [1120, 960], [1007, 772], [714, 700], [585, 800]], 0, 0.4, mat("#D9D6D0"));

  // Sanctuary: the ridge joins the two widest corners of the plan
  const RIDGE = 42, EAVE = 15;
  block([[122, 282, RIDGE], [398, 845, EAVE], [585, 845, EAVE], [858, 282, RIDGE]], [3]);
  block([[858, 282, RIDGE], [490, 102, 19], [122, 282, RIDGE]], [2]);
  seams([122, 282, RIDGE], [858, 282, RIDGE], [398, 845, EAVE], [585, 845, EAVE], 18);
  const slope = (y: number) => RIDGE + ((y - 282) / (845 - 282)) * (EAVE - RIDGE);
  for (const [x0, x1] of [[330, 445], [520, 635]]) {
    block([[x0, 400, slope(400) + 0.6], [x0, 560, slope(400) - 1.5], [x1, 560, slope(400) - 1.5], [x1, 400, slope(400) + 0.6]], [3], [0, 1, 2]);
    glazed([x0 + 6, 563], [x1 - 6, 563], slope(560) + 0.6, slope(400) - 2.2, 3);
  }
  glazed([404, 850], [579, 850], 0.4, 12.5, 6);
  glazed([592, 843], [640, 744], 0.4, 12.5, 3);

  // Banquet hall: a lower lobby roof rising from the front, and the long hall behind it
  block([[714, 778, 25.6], [785, 930, 15], [932, 930, 15], [1007, 772, 26], [1095, 600, 38], [800, 600, 38]], [], [3, 4]);
  seams([800, 600, 38], [1095, 600, 38], [785, 930, 15], [932, 930, 15], 12);
  block([[905, 690, 32.4], [905, 790, 31.6], [985, 790, 31.6], [985, 690, 32.4]], [3], [0, 1, 2]);
  glazed([910, 793], [980, 793], 25.5, 31, 2);
  glazed([791, 935], [926, 935], 0.4, 12.5, 5);
  glazed([708, 780], [779, 932], 0.4, 12.5, 4);
  // Its front wall starts where the lobby ends, so the lobby opens into the hall.
  block([[1007, 774, 13], [2074, 1290, 13], [2156, 1119, 25], [853, 489, 25], [771, 660, 13]], [2, 4]);
  block([[853, 489, 25], [2156, 1119, 25], [2238, 948, 13], [935, 318, 13]], [0]);
  seams([853, 489, 25], [2156, 1119, 25], [771, 660, 13], [2074, 1290, 13], 52);
  seams([853, 489, 25], [2156, 1119, 25], [935, 318, 13], [2238, 948, 13], 52);
  const along = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  for (const t of [0.31, 0.42, 0.53, 0.64, 0.75, 0.87]) {
    glazed(along([769, 664], [2072, 1294], t), along([769, 664], [2072, 1294], t + 0.03), 3.5, 8.5, 2);
    glazed(along([937, 314], [2240, 944], t), along([937, 314], [2240, 944], t + 0.03), 3.5, 8.5, 2);
  }

  // Entrance canopy, its posts, and the cross on the last one
  slab([[398, 845], [468, 995], [815, 1168], [940, 930], [785, 930], [714, 778], [585, 845]], 15.6, 1.8, black, true);
  for (const p of [[480, 985], [640, 1066]] as Pt[]) { const x = mesh(new THREE.BoxGeometry(1.9, 14, 1.9), black); x.position.copy(P(p, 7)); }
  const cross = mat("#26262A");
  const post = mesh(new THREE.BoxGeometry(2.4, 62, 2.4), cross); post.position.copy(P([815, 1152], 31));
  const arm = mesh(new THREE.BoxGeometry(18, 2.4, 2.4), cross); arm.position.copy(P([815, 1152], 51));

  // Inside
  slab([[490, 106], [852, 284], [583, 842], [400, 842], [128, 284]], 0.25, 0.3, floor);
  slab([[300, 230], [690, 230], [740, 330], [690, 590], [290, 590], [235, 330]], 0.35, 0.1, carpet);
  slab([[414, 176], [562, 176], [562, 240], [414, 240]], 2.4, 2.2, wood);
  slab([[714, 776], [787, 927], [930, 927], [1006, 776], [2072, 1286], [2233, 949], [937, 322]], 0.25, 0.3, floor);
  for (const [a, b] of INNER) bar(P(a, 4.5), P(b, 4.5), 0.7, 8.6, inner);
  const place = (g: THREE.BufferGeometry, m: THREE.Material, at: { p: THREE.Vector3; turn?: number; w?: number }[]) => {
    const x = new THREE.InstancedMesh(keep(g), m, at.length), o = new THREE.Object3D();
    at.forEach((a, i) => { o.position.copy(a.p); o.rotation.y = a.turn ?? 0; o.scale.set(a.w ?? 1, 1, 1); o.updateMatrix(); x.setMatrixAt(i, o.matrix); });
    x.castShadow = x.receiveShadow = true;
    x.frustumCulled = false;
    scene.add(x); disposables.push(x);
  };
  const pews = [
    ...ROWS.flatMap(([y, a, b, c, d]) => [[a, b], [c, d]].map(([l, r]) => ({ p: P([(l + r) / 2, y]), w: (r - l) * FT, turn: 0 }))),
    ...SIDES.map(([x, a, b]) => ({ p: P([x, (a + b) / 2]), w: (b - a) * FT, turn: x < 490 ? Math.PI / 2 : -Math.PI / 2 })),
  ];
  place(new THREE.BoxGeometry(1, 0.35, 1.5).translate(0, 1.6, 0), wood, pews);
  place(new THREE.BoxGeometry(1, 2.9, 0.3).translate(0, 1.6, 0.8), wood, pews);
  place(new THREE.CylinderGeometry(2.7, 2.7, 2.4, 28).translate(0, 1.5, 0), cloth, TABLES.map((t) => ({ p: P(t) })));
  place(new THREE.BoxGeometry(1.2, 2.6, 1.1).translate(0, 1.4, 3.6), chair, TABLES.flatMap((t) => Array.from({ length: 10 }, (_, i) => ({ p: P(t), turn: (i / 10) * Math.PI * 2 }))));

  // Trees round the edges, never in front of the entrance
  const trees = Array.from({ length: 90 }, (_, i) => {
    const back = i < 62;
    const p: Pt = back ? [-500 + spread(i) * 3500, -520 + spread(i + 200) * 480] : [i % 2 ? 2420 + spread(i) * 900 : -620 + spread(i) * 560, 100 + spread(i + 200) * 1150];
    return { p: P(p), size: 0.75 + spread(i + 400) * 0.7 };
  });
  const leaf = (g: THREE.BufferGeometry, m: THREE.Material) => {
    const x = new THREE.InstancedMesh(keep(g), m, trees.length), o = new THREE.Object3D();
    trees.forEach((t, i) => { o.position.copy(t.p); o.rotation.y = i; o.scale.setScalar(t.size); o.updateMatrix(); x.setMatrixAt(i, o.matrix); });
    x.castShadow = true; x.frustumCulled = false; scene.add(x); disposables.push(x);
  };
  leaf(new THREE.CylinderGeometry(0.8, 1.2, 12, 6).translate(0, 6, 0), mat("#6B4B33"));
  leaf(new THREE.IcosahedronGeometry(10, 1).scale(1, 1.15, 1).translate(0, 20, 0), mat("#4F8740", { flatShading: true }));
  leaf(new THREE.IcosahedronGeometry(7, 1).translate(5, 15, 3), mat("#649C4B", { flatShading: true }));

  const camera = new THREE.PerspectiveCamera(42, 1, 1, 1600);
  const controls = new OrbitControls(camera, canvas);
  Object.assign(controls, { enableDamping: !reducedMotion, dampingFactor: 0.08, maxPolarAngle: 1.5, minDistance: 30, maxDistance: 430, enablePan: false });
  // A finger moving up or down still scrolls the page; sideways turns the church.
  canvas.style.touchAction = "pan-y";
  // The wheel scrolls the page too; it zooms only as a trackpad pinch or with Ctrl.
  const wheel = (e: WheelEvent) => { controls.enableZoom = e.ctrlKey || e.metaKey; };
  const down = () => { controls.enableZoom = true; };
  host.addEventListener("wheel", wheel, { capture: true, passive: true });
  host.addEventListener("pointerdown", down, true);

  let view: View = "outside", frameId = 0, awakeUntil = 0;
  let move: { t0: number; eye: THREE.Vector3; look: THREE.Vector3; toEye: THREE.Vector3; toLook: THREE.Vector3; cut: number; toCut: number } | null = null;

  const goal = (v: View) => {
    const { eye, look, cut: isCut } = VIEWS[v];
    const toLook = P([look[0], look[1]], look[2]), toEye = P([eye[0], eye[1]], eye[2]);
    // Stand further back on tall, narrow screens.
    toEye.sub(toLook).multiplyScalar(Math.min(2, Math.max(1, (v === "above" ? 1.75 : 1.45) / camera.aspect))).clampLength(30, 420).add(toLook);
    return { toEye, toLook, toCut: isCut ? CUT : WHOLE };
  };
  const tick = (now: number) => {
    frameId = 0;
    if (move) {
      const t = reducedMotion ? 1 : Math.min(1, (now - move.t0) / 1400), k = t * t * (3 - 2 * t);
      camera.position.lerpVectors(move.eye, move.toEye, k);
      controls.target.lerpVectors(move.look, move.toLook, k);
      // Start the slice just above the ridge, so it is seen moving from the first moment.
      cut.constant = t === 1 ? move.toCut : THREE.MathUtils.lerp(Math.min(move.cut, 46), Math.min(move.toCut, 46), k);
      renderer.shadowMap.needsUpdate = true;
      if (t === 1) move = null;
      awakeUntil = now + 300;
    }
    controls.update();
    renderer.render(scene, camera);
    if (move || now < awakeUntil) wake();
  };
  function wake() { if (!frameId) frameId = requestAnimationFrame(tick); }
  controls.addEventListener("start", () => { move = null; });
  controls.addEventListener("change", () => { awakeUntil = performance.now() + 300; wake(); });

  const show = (v: View) => {
    view = v;
    move = { t0: performance.now(), eye: camera.position.clone(), look: controls.target.clone(), cut: cut.constant, ...goal(v) };
    wake();
  };
  /** Buttons for people who do not drag: turn by an angle, or come closer. */
  const nudge = (turn: number, closer: number) => {
    const o = camera.position.clone().sub(controls.target).applyAxisAngle(new THREE.Vector3(0, 1, 0), turn).multiplyScalar(closer).clampLength(30, 430);
    move = { t0: performance.now(), eye: camera.position.clone(), look: controls.target.clone(), toEye: o.add(controls.target), toLook: controls.target.clone(), cut: cut.constant, toCut: VIEWS[view].cut ? CUT : WHOLE };
    wake();
  };

  const resize = new ResizeObserver(() => {
    const { clientWidth: w, clientHeight: h } = host;
    if (!w || !h) return;
    camera.aspect = w / h; camera.updateProjectionMatrix();
    renderer.setSize(w, h);
    wake();
  });
  camera.aspect = host.clientWidth / Math.max(1, host.clientHeight);
  const first = goal("outside");
  camera.position.copy(first.toEye).add(new THREE.Vector3(-60, 50, 60)); controls.target.copy(first.toLook);
  resize.observe(host);
  show("outside");

  return {
    show, nudge,
    dispose() {
      cancelAnimationFrame(frameId);
      resize.disconnect(); controls.dispose();
      host.removeEventListener("wheel", wheel, true); host.removeEventListener("pointerdown", down, true);
      disposables.forEach((d) => d.dispose());
      renderer.dispose(); canvas.remove();
    },
  };
}
