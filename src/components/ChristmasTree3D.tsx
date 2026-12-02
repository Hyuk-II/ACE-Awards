"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

// 메인 화면의 3D 크리스마스 트리 (three.js). 트리는 계속 천천히 돈다.
// 장식구 하나가 국 하나, 맨 위 별이 군바리. 장식·별·이름표를 누르면 onSelect.
// 동작 줄이기 설정이면 회전·반짝임을 멈춘다.

export type TreeItem = { id: number; label: string };

type Props = {
  ornaments: TreeItem[];
  star: TreeItem | null;
  selectedId: number | null;
  onSelect: (id: number) => void;
  /** 패널이 트리를 가리는 동안 그리기를 멈춘다 */
  paused?: boolean;
};

const ORNAMENT_COLORS = ["#c8a04b", "#b42a22", "#dfe5e1", "#e2c98a", "#8f1d16", "#f6f7f3"];
const ROTATE_SPEED = 0.22; // 초당 라디안 (한 바퀴 약 29초)

// 아래부터 위로 원뿔 층: 반지름, 높이, 가운데 높이
const TIERS = [
  { r: 2.15, h: 1.45, y: 1.05 },
  { r: 1.9, h: 1.35, y: 1.6 },
  { r: 1.62, h: 1.25, y: 2.12 },
  { r: 1.34, h: 1.15, y: 2.62 },
  { r: 1.05, h: 1.05, y: 3.1 },
  { r: 0.76, h: 0.95, y: 3.56 },
  { r: 0.48, h: 0.9, y: 4.02 },
];
// 가지 안쪽(어두움)과 바깥 끝(밝음) 색. 층마다 조금씩 다르게 섞는다
const NEEDLE_DARK = new THREE.Color("#07231a");
const NEEDLE_LIGHT = new THREE.Color("#2c6a47");
const STAR_Y = 4.95;

/** 높이 y에서 트리 겉면까지의 반지름 (그 높이를 덮는 층 중 가장 바깥) */
function surfaceRadius(y: number) {
  let r = 0;
  for (const t of TIERS) {
    const bottom = t.y - t.h / 2;
    const top = t.y + t.h / 2;
    if (y >= bottom && y <= top) r = Math.max(r, (t.r * (top - y)) / t.h);
  }
  return r;
}

function helixPoints(
  turns: number,
  from: number,
  to: number,
  phase: number,
  count: number,
  lift = 0.04,
) {
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i <= count; i++) {
    const t = i / count;
    const y = from + t * (to - from);
    const a = phase + t * Math.PI * 2 * turns;
    const r = surfaceRadius(y) + lift;
    pts.push(new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r));
  }
  return pts;
}

/** 0~1 삼각파: 가지 끝이 뾰족하게 나오도록 쓴다 */
const tri = (x: number) => 1 - Math.abs((((x % 2) + 2) % 2) - 1);

function makeTier(t: (typeof TIERS)[number], seed: number) {
  const geo = new THREE.ConeGeometry(t.r, t.h, 180, 8, true);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const colors = new Float32Array(pos.count * 3);
  const c = new THREE.Color();
  const spikes = Math.round(14 + t.r * 9); // 큰 층일수록 가지 끝이 많다
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const a = Math.atan2(z, x);
    const k = (t.h / 2 - y) / t.h; // 0(꼭대기) ~ 1(밑단)
    // 뾰족한 가지 끝: 밖으로 뻗으면서 아래로 처진다. 두 겹을 섞어 규칙적으로 보이지 않게 한다
    const spike =
      tri((a / Math.PI) * spikes + seed) * 0.75 +
      tri((a / Math.PI) * spikes * 2.3 + seed * 3) * 0.25;
    const reach = 1 + spike * 0.11 * k * k;
    const droop = spike * 0.2 * k * k * k;
    pos.setXYZ(i, x * reach, y - droop, z * reach);
    // 끝은 밝게, 안쪽과 위쪽은 어둡게, 약간의 얼룩
    const noise = Math.sin(a * 37 + y * 11 + seed * 5) * 0.08;
    c.copy(NEEDLE_DARK).lerp(
      NEEDLE_LIGHT,
      Math.min(1, Math.max(0, spike * k * 0.9 + 0.12 + noise)),
    );
    colors.set([c.r, c.g, c.b], i * 3);
  }
  geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  const mat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.88,
    metalness: 0.02,
    side: THREE.DoubleSide,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.y = t.y;
  mesh.rotation.y = seed;
  return mesh;
}

function makeStarGeometry() {
  const shape = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? 0.42 : 0.18;
    const a = Math.PI / 2 + (i * Math.PI) / 5;
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.08,
    bevelEnabled: true,
    bevelThickness: 0.04,
    bevelSize: 0.03,
    bevelSegments: 3,
  });
  geo.center();
  return geo;
}

/** 가운데서 바깥으로 흐려지는 원 텍스처 (별빛, 바닥 눈) */
function makeRadialTexture(inner: string, middle: string, outer: string) {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d")!;
  const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grad.addColorStop(0, inner);
  grad.addColorStop(0.35, middle);
  grad.addColorStop(1, outer);
  g.fillStyle = grad;
  g.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function ChristmasTree3D({ ornaments, star, selectedId, onSelect, paused = false }: Props) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const labelRefs = useRef(new Map<number, HTMLButtonElement>());
  const onSelectRef = useRef(onSelect);
  const hoverRef = useRef(false);
  const selectedRef = useRef(selectedId);
  const pausedRef = useRef(paused);
  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);
  /** 장면 안의 장식 강조를 바꾸는 함수. 장면을 만드는 effect가 채운다 */
  const highlightRef = useRef<((id: number | null) => void) | null>(null);
  useEffect(() => {
    onSelectRef.current = onSelect;
  }, [onSelect]);

  // 장면 만들기: 장식 목록이 바뀔 때만 다시 만든다
  const itemsKey = [
    ...ornaments.map((o) => `${o.id}:${o.label}`),
    star ? `star:${star.id}` : "",
  ].join("|");
  useEffect(() => {
    const wrap = wrapRef.current!;
    const canvas = canvasRef.current!;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environmentIntensity = 0.45;

    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
    camera.position.set(0, 2.9, 11.6);
    camera.lookAt(0, 2.4, 0);

    scene.add(new THREE.HemisphereLight("#e8f2ec", "#0b201b", 0.7));
    const key = new THREE.DirectionalLight("#fff1d2", 1.7);
    key.position.set(4, 7, 6);
    scene.add(key);
    const rim = new THREE.DirectionalLight("#9fd4c2", 0.6);
    rim.position.set(-5, 3, -4);
    scene.add(rim);
    const starLight = new THREE.PointLight("#ffd58a", 7, 7, 1.6);
    starLight.position.set(0, STAR_Y - 0.3, 0.6);
    scene.add(starLight);

    // 트리 아래 쌓인 눈: 가장자리가 흐려지는 원 (캔버스 끝에서 잘리지 않게 작게)
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(5, 5),
      new THREE.MeshBasicMaterial({
        map: makeRadialTexture(
          "rgba(240,245,242,0.55)",
          "rgba(240,245,242,0.18)",
          "rgba(240,245,242,0)",
        ),
        transparent: true,
        depthWrite: false,
      }),
    );
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = 0.02;
    scene.add(ground);

    // 돌아가는 트리
    const tree = new THREE.Group();
    scene.add(tree);
    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.26, 0.34, 0.9, 24),
      new THREE.MeshStandardMaterial({ color: "#4a3424", roughness: 0.95 }),
    );
    trunk.position.y = 0.3;
    tree.add(trunk);
    TIERS.forEach((t, i) => tree.add(makeTier(t, i * 1.7 + 0.3)));

    // 금박 줄장식 (나선)
    const garland = new THREE.Mesh(
      new THREE.TubeGeometry(
        new THREE.CatmullRomCurve3(helixPoints(4.2, 0.7, 4.2, 0, 300)),
        500,
        0.03,
        8,
      ),
      new THREE.MeshStandardMaterial({ color: "#c8a04b", metalness: 0.95, roughness: 0.28 }),
    );
    tree.add(garland);

    // 반짝이는 전구 두 묶음 (번갈아 밝아진다)
    const bulbGeo = new THREE.SphereGeometry(0.045, 12, 12);
    const bulbPts = helixPoints(5, 0.6, 4.3, Math.PI, 72, 0.06);
    const bulbMats = [
      new THREE.MeshStandardMaterial({
        color: "#fff1c4",
        emissive: "#ffcf6a",
        emissiveIntensity: 2,
      }),
      new THREE.MeshStandardMaterial({
        color: "#fff7e6",
        emissive: "#fff1d6",
        emissiveIntensity: 2,
      }),
    ];
    const bulbSets = bulbMats.map(
      (m) => new THREE.InstancedMesh(bulbGeo, m, Math.ceil(bulbPts.length / 2)),
    );
    const dummy = new THREE.Object3D();
    bulbPts.forEach((p, i) => {
      dummy.position.copy(p);
      dummy.updateMatrix();
      bulbSets[i % 2].setMatrixAt(Math.floor(i / 2), dummy.matrix);
    });
    bulbSets.forEach((s) => tree.add(s));

    // 국 장식구
    const meshes = new Map<number, THREE.Mesh>();
    const pickables: THREE.Object3D[] = [];
    const ballGeo = new THREE.SphereGeometry(0.25, 40, 40);
    const capGeo = new THREE.CylinderGeometry(0.06, 0.06, 0.09, 16);
    const capMat = new THREE.MeshStandardMaterial({
      color: "#d9c48f",
      metalness: 0.9,
      roughness: 0.3,
    });
    ornaments.forEach((o, i) => {
      const y = 1.15 + ((i * 0.381966 + 0.12) % 1) * 2.45;
      const a = (i / Math.max(ornaments.length, 1)) * Math.PI * 2 + 0.5;
      const r = surfaceRadius(y) + 0.2;
      const color = ORNAMENT_COLORS[i % ORNAMENT_COLORS.length];
      const ball = new THREE.Mesh(
        ballGeo,
        new THREE.MeshStandardMaterial({
          color,
          metalness: 0.7,
          roughness: 0.2,
          emissive: "#000000",
        }),
      );
      ball.position.set(Math.cos(a) * r, y, Math.sin(a) * r);
      ball.userData.id = o.id;
      const cap = new THREE.Mesh(capGeo, capMat);
      cap.position.y = 0.27;
      ball.add(cap);
      tree.add(ball);
      meshes.set(o.id, ball);
      pickables.push(ball);
    });

    // 별 (돌지 않고 앞을 본다)
    const starGroup = new THREE.Group();
    starGroup.position.set(0, STAR_Y, 0);
    scene.add(starGroup);
    let glow: THREE.Sprite | null = null;
    if (star) {
      const starMesh = new THREE.Mesh(
        makeStarGeometry(),
        new THREE.MeshStandardMaterial({
          color: "#e9cf8c",
          emissive: "#ffc65a",
          emissiveIntensity: 1.4,
          metalness: 0.6,
          roughness: 0.25,
        }),
      );
      starMesh.userData.id = star.id;
      starGroup.add(starMesh);
      meshes.set(star.id, starMesh);
      pickables.push(starMesh);
      glow = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: makeRadialTexture(
            "rgba(255,236,170,0.95)",
            "rgba(255,210,120,0.35)",
            "rgba(255,200,100,0)",
          ),
          blending: THREE.AdditiveBlending,
          depthWrite: false,
          transparent: true,
        }),
      );
      glow.scale.setScalar(1.7);
      starGroup.add(glow);
    }

    // 크기 맞추기
    function resize() {
      const w = wrap.clientWidth;
      const h = wrap.clientHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(wrap);

    // 화면 밖이면 그리지 않는다
    let visible = true;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(wrap);

    // 장식·별 누르기와 마우스 올리기
    const raycaster = new THREE.Raycaster();
    const ndc = new THREE.Vector2();
    let downAt: { x: number; y: number } | null = null;
    function pick(ev: PointerEvent) {
      const rect = canvas.getBoundingClientRect();
      ndc.set(
        ((ev.clientX - rect.left) / rect.width) * 2 - 1,
        -((ev.clientY - rect.top) / rect.height) * 2 + 1,
      );
      raycaster.setFromCamera(ndc, camera);
      const hit = raycaster.intersectObjects(pickables, false)[0];
      return hit ? (hit.object.userData.id as number) : null;
    }
    const onMove = (ev: PointerEvent) => {
      const id = pick(ev);
      canvas.style.cursor = id !== null ? "pointer" : "default";
      hoverRef.current = id !== null;
    };
    const onDown = (ev: PointerEvent) => (downAt = { x: ev.clientX, y: ev.clientY });
    const onUp = (ev: PointerEvent) => {
      if (!downAt || Math.hypot(ev.clientX - downAt.x, ev.clientY - downAt.y) > 8) return;
      const id = pick(ev);
      if (id !== null) onSelectRef.current(id);
    };
    const onLeave = () => (hoverRef.current = false);
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerdown", onDown);
    canvas.addEventListener("pointerup", onUp);
    canvas.addEventListener("pointerleave", onLeave);

    // 이름표 위치를 매 프레임 장식에 맞춘다
    const world = new THREE.Vector3();
    const toCam = new THREE.Vector3();
    const outward = new THREE.Vector3();
    function placeLabels() {
      const w = wrap.clientWidth;
      const h = wrap.clientHeight;
      for (const [id, mesh] of meshes) {
        const el = labelRefs.current.get(id);
        if (!el) continue;
        mesh.getWorldPosition(world);
        const isStar = star?.id === id;
        outward.set(world.x, 0, world.z).normalize();
        toCam.copy(camera.position).sub(world).setY(0).normalize();
        const front = isStar || outward.dot(toCam) > -0.15;
        const p = world.clone().project(camera);
        const x = (p.x * 0.5 + 0.5) * w;
        const y = (-p.y * 0.5 + 0.5) * h + (isStar ? 34 : 26);
        el.style.transform = `translate(${x}px, ${y}px) translate(-50%, 0)`;
        el.style.opacity = front ? "1" : "0.18";
        el.style.pointerEvents = front ? "auto" : "none";
        el.style.zIndex = front ? "2" : "1";
      }
    }

    // 고른 장식을 빛나게 한다
    function highlight(id: number | null) {
      for (const [mid, mesh] of meshes) {
        const mat = mesh.material as THREE.MeshStandardMaterial;
        const active = mid === id;
        if (mid === star?.id) {
          mat.emissiveIntensity = active ? 2.4 : 1.4;
          mesh.scale.setScalar(active ? 1.15 : 1);
        } else {
          mat.emissive.set(active ? mat.color : "#000000");
          mat.emissiveIntensity = active ? 0.45 : 0;
          mesh.scale.setScalar(active ? 1.2 : 1);
        }
      }
    }
    highlightRef.current = highlight;
    highlight(selectedRef.current);

    let frame = 0;
    let last = performance.now();
    let motionT = 0; // 마우스를 올린 동안 멈추는 움직임용 시간
    function tick(now: number) {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      if (visible && !pausedRef.current) {
        if (!reduceMotion) {
          // 장식·이름표에 마우스를 올린 동안에는 트리와 별을 멈춰 누르기 쉽게 한다 (전구 반짝임은 계속)
          if (!hoverRef.current) {
            motionT += dt;
            tree.rotation.y += ROTATE_SPEED * dt;
            starGroup.rotation.y = Math.sin(motionT * 0.7) * 0.35;
            starGroup.position.y = STAR_Y + Math.sin(motionT * 1.3) * 0.04;
          }
          const t = now / 1000;
          bulbMats[0].emissiveIntensity = 1.2 + Math.sin(t * 2.4) * 1.1;
          bulbMats[1].emissiveIntensity = 1.2 + Math.sin(t * 2.4 + Math.PI) * 1.1;
          if (glow) glow.scale.setScalar(1.6 + Math.sin(t * 2) * 0.18);
        }
        renderer.render(scene, camera);
        placeLabels();
      }
      frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frame);
      highlightRef.current = null;
      ro.disconnect();
      io.disconnect();
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("pointerleave", onLeave);
      scene.traverse((obj) => {
        const m = obj as THREE.Mesh;
        m.geometry?.dispose();
        const mat = m.material as THREE.Material | THREE.Material[] | undefined;
        (Array.isArray(mat) ? mat : mat ? [mat] : []).forEach((x) => {
          (x as THREE.MeshStandardMaterial).map?.dispose();
          x.dispose();
        });
      });
      scene.environment?.dispose();
      pmrem.dispose();
      renderer.dispose();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [itemsKey]);

  useEffect(() => {
    selectedRef.current = selectedId;
    highlightRef.current?.(selectedId);
  }, [selectedId]);

  const all = star ? [star, ...ornaments] : ornaments;
  return (
    <div
      ref={wrapRef}
      className="relative mx-auto aspect-[4/5] w-full max-w-[460px] select-none lg:max-w-[540px]"
    >
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" aria-hidden />
      {/* 장식 이름표: 키보드·화면 낭독기는 트리 아래 국 목록 버튼을 쓴다 */}
      {all.map((item) => (
        <button
          key={item.id}
          ref={(el) => {
            if (el) labelRefs.current.set(item.id, el);
            else labelRefs.current.delete(item.id);
          }}
          type="button"
          tabIndex={-1}
          aria-hidden
          onClick={() => onSelect(item.id)}
          onPointerEnter={() => (hoverRef.current = true)}
          onPointerLeave={() => (hoverRef.current = false)}
          className={`absolute left-0 top-0 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold shadow-[0_4px_12px_-4px_rgb(0_0_0/0.8)] transition-[background-color,opacity] duration-200 sm:text-sm ${
            item.id === selectedId
              ? "bg-gilt text-pine"
              : item.id === star?.id
                ? "bg-pine/80 text-gilt-soft ring-1 ring-gilt/60"
                : "bg-pine/80 text-snow ring-1 ring-fir-line"
          }`}
          style={{ opacity: 0 }}
        >
          {item.label}
        </button>
      ))}
    </div>
  );
}
