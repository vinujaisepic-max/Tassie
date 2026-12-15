// Act I: realistic 3D solar system -> Earth -> Australia -> Tasmania (Three.js).
// "stage" 0..3 is the scroll step. The camera eases toward it, so it can be retargeted mid-flight.
import { useEffect, useRef } from "react";
import * as THREE from "three";

interface Props {
  stage: number;
  reducedMotion: boolean;
  onReady: () => void;
}

const D2R = Math.PI / 180;
const TEX = "/textures/";

// Unit vector for a lat/lon on a standard three.js sphere (texture lon 0 faces +x).
const normal = (lat: number, lon: number) =>
  new THREE.Vector3(Math.cos(lat * D2R) * Math.cos(lon * D2R), Math.sin(lat * D2R), -Math.cos(lat * D2R) * Math.sin(lon * D2R));

// Earth sits where the Sun lights Australia (sub-solar point at lat 0, lon 140E).
const EARTH_POS = normal(0, 140).multiplyScalar(-18);

interface Rig { lat: number; lon: number; dist: number; k: number }
const RIGS: Rig[] = [
  { lat: 12, lon: 70, dist: 7, k: 0 },       // stage 1: Earth
  { lat: -22, lon: 134, dist: 3.4, k: 0.6 }, // stage 2: Australia
  { lat: -42, lon: 146.5, dist: 1.5, k: 1 }, // stage 3: Tasmania
];

const smooth = (t: number) => t * t * (3 - 2 * t);

function rigPose(r: Rig) {
  const n = normal(r.lat, r.lon);
  return {
    pos: EARTH_POS.clone().addScaledVector(n, r.dist),
    target: EARTH_POS.clone().addScaledVector(n, r.k),
  };
}

function poseAt(s: number, aspect: number) {
  const f = aspect >= 1.2 ? 1 : Math.min(2.2, 1.2 / aspect);
  const start = { pos: new THREE.Vector3(-42, 64, -72).multiplyScalar(f), target: new THREE.Vector3() };
  if (s <= 1) {
    const a = rigPose(RIGS[0]);
    const e = smooth(Math.max(0, s));
    return { pos: start.pos.lerp(a.pos, e), target: start.target.lerp(a.target, e) };
  }
  const i = s <= 2 ? 0 : 1;
  const t = smooth(s <= 2 ? s - 1 : Math.min(1, s - 2));
  const A = RIGS[i], B = RIGS[i + 1];
  return rigPose({
    lat: A.lat + (B.lat - A.lat) * t,
    lon: A.lon + (B.lon - A.lon) * t,
    dist: A.dist + (B.dist - A.dist) * t,
    k: A.k + (B.k - A.k) * t,
  });
}

interface PlanetDef { name: string; r: number; orbit: number; angle: number; tex: string; ring?: boolean }
const PLANETS: PlanetDef[] = [
  { name: "mercury", r: 0.45, orbit: 9, angle: 0.6, tex: "mercury.jpg" },
  { name: "venus", r: 0.9, orbit: 13, angle: 2.2, tex: "venus.jpg" },
  { name: "earth", r: 1, orbit: 18, angle: 0, tex: "earth.jpg" },
  { name: "mars", r: 0.6, orbit: 23, angle: 4.0, tex: "mars.jpg" },
  { name: "jupiter", r: 2.8, orbit: 32, angle: 5.4, tex: "jupiter.jpg" },
  { name: "saturn", r: 2.3, orbit: 42, angle: 1.1, tex: "saturn.jpg", ring: true },
  { name: "uranus", r: 1.6, orbit: 51, angle: 3.3, tex: "uranus.jpg" },
  { name: "neptune", r: 1.5, orbit: 59, angle: 0.2, tex: "neptune.jpg" },
];

function glowTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const g = c.getContext("2d")!;
  const grad = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  grad.addColorStop(0, "rgba(255,230,170,1)");
  grad.addColorStop(0.25, "rgba(255,170,70,0.55)");
  grad.addColorStop(1, "rgba(255,120,30,0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, 256, 256);
  return new THREE.CanvasTexture(c);
}

export default function SpaceCanvas({ stage, reducedMotion, onReady }: Props) {
  const hostRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef(stage);
  const reducedRef = useRef(reducedMotion);
  stageRef.current = stage;
  reducedRef.current = reducedMotion;

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    let disposed = false;
    let raf = 0;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x05070b);
    renderer.domElement.style.cssText = "width:100%;height:100%;display:block";
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, 1, 0.01, 3000);

    const size = () => {
      const w = host.clientWidth || window.innerWidth;
      const h = host.clientHeight || window.innerHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    size();
    window.addEventListener("resize", size);

    const loader = new THREE.TextureLoader();
    const load = (file: string) =>
      new Promise<THREE.Texture>((res, rej) =>
        loader.load(TEX + file, (t) => {
          t.colorSpace = THREE.SRGBColorSpace;
          t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
          res(t);
        }, undefined, rej),
      );

    const bodies: { mesh: THREE.Object3D; def: PlanetDef; angle: number }[] = [];
    let ringMesh: THREE.Object3D | null = null;

    (async () => {
      const files = ["stars.jpg", "sun.jpg", "saturn_ring.png", ...PLANETS.map((p) => p.tex)];
      const tex = Object.fromEntries(await Promise.all(files.map(async (f) => [f, await load(f)])));
      if (disposed) return;

      // Stars
      const stars = new THREE.Mesh(
        new THREE.SphereGeometry(1500, 48, 32),
        new THREE.MeshBasicMaterial({ map: tex["stars.jpg"], side: THREE.BackSide, color: new THREE.Color(1.35, 1.35, 1.35), toneMapped: false, depthWrite: false }),
      );
      scene.add(stars);

      // Sun + light
      const sun = new THREE.Mesh(new THREE.SphereGeometry(4, 48, 32), new THREE.MeshBasicMaterial({ map: tex["sun.jpg"] }));
      scene.add(sun);
      const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture(), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
      glow.scale.set(26, 26, 1);
      scene.add(glow);
      scene.add(new THREE.PointLight(0xfff1dc, 3.4, 0, 0));
      scene.add(new THREE.AmbientLight(0x8899bb, 0.12));

      // Planets + orbit lines
      for (const def of PLANETS) {
        const mesh = new THREE.Mesh(
          new THREE.SphereGeometry(def.r, 64, 48),
          new THREE.MeshLambertMaterial({ map: tex[def.tex] }),
        );
        if (def.name === "earth") {
          mesh.position.copy(EARTH_POS);
          const atmo = new THREE.Mesh(
            new THREE.SphereGeometry(def.r * 1.035, 64, 48),
            new THREE.ShaderMaterial({
              transparent: true, side: THREE.BackSide, blending: THREE.AdditiveBlending, depthWrite: false,
              vertexShader: "varying vec3 vN;void main(){vN=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}",
              fragmentShader: "varying vec3 vN;void main(){float i=pow(max(0.0,0.72-dot(vN,vec3(0.0,0.0,1.0))),3.0);gl_FragColor=vec4(0.35,0.62,1.0,1.0)*i*1.6;}",
            }),
          );
          atmo.position.copy(EARTH_POS);
          scene.add(atmo);
        }
        if (def.ring) {
          const inner = def.r * 1.25, outer = def.r * 2.3;
          const rg = new THREE.RingGeometry(inner, outer, 128, 1);
          const p = rg.attributes.position;
          const uv = rg.attributes.uv;
          for (let i = 0; i < p.count; i++) {
            const r = Math.hypot(p.getX(i), p.getY(i));
            uv.setXY(i, (r - inner) / (outer - inner), 0.5);
          }
          const ring = new THREE.Mesh(rg, new THREE.MeshBasicMaterial({ map: tex["saturn_ring.png"], side: THREE.DoubleSide, transparent: true, depthWrite: false }));
          ring.rotation.x = Math.PI / 2;
          const holder = new THREE.Group();
          holder.rotation.z = 0.47;
          holder.add(ring);
          mesh.add(holder);
          ringMesh = holder;
        }
        scene.add(mesh);
        bodies.push({ mesh, def, angle: def.name === "earth" ? 0 : def.angle });

        const pts: THREE.Vector3[] = [];
        for (let i = 0; i <= 160; i++) {
          const a = (i / 160) * Math.PI * 2;
          pts.push(new THREE.Vector3(Math.cos(a) * def.orbit, 0, Math.sin(a) * def.orbit));
        }
        scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0x9fb4c8, transparent: true, opacity: 0.16 })));
      }
      void ringMesh;

      let cur = reducedRef.current ? stageRef.current : 0;
      let last = performance.now();
      const frame = (now: number) => {
        if (disposed) return;
        const dt = Math.min(0.1, (now - last) / 1000);
        last = now;
        cur += (stageRef.current - cur) * (1 - Math.exp(-dt * (reducedRef.current ? 200 : 2.4)));
        for (const b of bodies) {
          if (b.def.name !== "earth") {
            b.angle += dt * (0.25 / b.def.orbit);
            b.mesh.position.set(Math.cos(b.angle) * b.def.orbit, 0, Math.sin(b.angle) * b.def.orbit);
            b.mesh.rotation.y += dt * 0.15;
          }
        }
        sun.rotation.y += dt * 0.03;
        const pose = poseAt(cur, camera.aspect);
        camera.position.copy(pose.pos);
        camera.lookAt(pose.target);
        renderer.render(scene, camera);
        renderer.domElement.dataset.stage = cur.toFixed(2);
        raf = requestAnimationFrame(frame);
      };
      raf = requestAnimationFrame(frame);
      onReady();
    })().catch((e) => console.warn("Space scene failed to load:", e));

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", size);
      scene.traverse((o) => {
        const m = o as THREE.Mesh;
        m.geometry?.dispose?.();
        const mat = m.material as THREE.Material | THREE.Material[] | undefined;
        (Array.isArray(mat) ? mat : mat ? [mat] : []).forEach((x) => x.dispose());
      });
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return <div ref={hostRef} style={{ position: "absolute", inset: 0 }} />;
}
