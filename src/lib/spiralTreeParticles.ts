// 나선형 입자 트리의 점 배치를 만든다 (three.js 없이 숫자 배열만).
// 화면에 그리는 쪽은 src/components/SpiralParticleTree.tsx.

export const TREE_BOTTOM = 0.55;
export const TREE_TOP = 4.6;
export const TREE_RADIUS = 2.05;
const ARM_TURNS = 4.25;

/** 높이 y에서 원뿔 겉면까지의 반지름 */
export function coneRadius(y: number) {
  const k = (y - TREE_BOTTOM) / (TREE_TOP - TREE_BOTTOM);
  return TREE_RADIUS * Math.max(0, 1 - k);
}

/** 나선 가닥 위의 한 점. t는 0(밑단) ~ 1(꼭대기) */
export function armPoint(t: number, phase: number, lift = 0): [number, number, number] {
  const y = TREE_BOTTOM + t * (TREE_TOP - TREE_BOTTOM);
  const a = phase + t * Math.PI * 2 * ARM_TURNS;
  const r = coneRadius(y) + lift;
  return [Math.cos(a) * r, y, Math.sin(a) * r];
}

/** 매번 같은 모양이 나오도록 씨앗이 있는 난수 */
function seededRandom(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Rgb = [number, number, number];
const hex = (h: string): Rgb => [
  parseInt(h.slice(1, 3), 16) / 255,
  parseInt(h.slice(3, 5), 16) / 255,
  parseInt(h.slice(5, 7), 16) / 255,
];

// 금빛 나선 + 초록 속 + 흰 반짝이
const ARM_COLORS = [hex("#ffd98a"), hex("#fff1cf"), hex("#f2c15f")];
const FILL_COLORS = [hex("#2f9a68"), hex("#5cc792"), hex("#1f6b4a")];
const SPARK_COLOR = hex("#ffffff");

export type TreeParticles = {
  count: number;
  positions: Float32Array;
  colors: Float32Array;
  /** 흩어질 때 날아갈 방향 */
  dirs: Float32Array;
  /** 점 크기 (월드 단위) */
  sizes: Float32Array;
  /** 반짝임 위상 0~1 */
  phases: Float32Array;
  /** 0~1. 트리 밝기(fill)보다 작은 점만 보인다. 나선은 작게, 속 입자는 크게 잡아 나선부터 보인다 */
  ranks: Float32Array;
};

export const ARM_COUNT = 3;

export function buildSpiralTree({
  perArm = 900,
  fill = 1300,
  sparkle = 260,
  seed = 2026,
} = {}): TreeParticles {
  const rnd = seededRandom(seed);
  const count = ARM_COUNT * perArm + fill + sparkle;
  const out: TreeParticles = {
    count,
    positions: new Float32Array(count * 3),
    colors: new Float32Array(count * 3),
    dirs: new Float32Array(count * 3),
    sizes: new Float32Array(count),
    phases: new Float32Array(count),
    ranks: new Float32Array(count),
  };
  let i = 0;
  const gauss = () => (rnd() + rnd() + rnd() - 1.5) / 1.5;
  function put(p: Rgb, c: Rgb, size: number, rank: number) {
    out.positions.set(p, i * 3);
    out.colors.set(c, i * 3);
    // 바깥 + 위로 조금, 무작위 섞기
    const len = Math.hypot(p[0], p[2]) || 1;
    out.dirs.set(
      [(p[0] / len) * 1.6 + gauss() * 1.2, gauss() * 1.4 + 0.4, (p[2] / len) * 1.6 + gauss() * 1.2],
      i * 3,
    );
    out.sizes[i] = size;
    out.phases[i] = rnd();
    out.ranks[i] = rank;
    i++;
  }

  // 나선 가닥: 밑으로 갈수록 점이 많다
  for (let arm = 0; arm < ARM_COUNT; arm++) {
    const phase = (arm / ARM_COUNT) * Math.PI * 2;
    for (let n = 0; n < perArm; n++) {
      const t = 1 - Math.sqrt(rnd());
      const [x, y, z] = armPoint(t, phase + gauss() * 0.05, gauss() * 0.06);
      put(
        [x + gauss() * 0.04, y + gauss() * 0.04, z + gauss() * 0.04],
        ARM_COLORS[arm % ARM_COLORS.length],
        0.05 + rnd() * 0.05,
        rnd() * 0.3,
      );
    }
  }
  // 속을 채우는 초록 입자: 겉면 쪽에 몰린다
  for (let n = 0; n < fill; n++) {
    const y = TREE_BOTTOM + (1 - Math.sqrt(rnd())) * (TREE_TOP - TREE_BOTTOM);
    const r = coneRadius(y) * (0.55 + 0.45 * Math.sqrt(rnd()));
    const a = rnd() * Math.PI * 2;
    put(
      [Math.cos(a) * r, y, Math.sin(a) * r],
      FILL_COLORS[Math.floor(rnd() * FILL_COLORS.length)],
      0.04 + rnd() * 0.04,
      0.3 + rnd() * 0.7,
    );
  }
  // 겉에서 반짝이는 큰 점
  for (let n = 0; n < sparkle; n++) {
    const y = TREE_BOTTOM + rnd() * (TREE_TOP - TREE_BOTTOM);
    const r = coneRadius(y) + 0.05 + rnd() * 0.25;
    const a = rnd() * Math.PI * 2;
    put(
      [Math.cos(a) * r, y, Math.sin(a) * r],
      SPARK_COLOR,
      0.08 + rnd() * 0.07,
      0.15 + rnd() * 0.85,
    );
  }
  return out;
}

export type FireworkParticles = {
  count: number;
  origins: Float32Array;
  velocities: Float32Array;
  colors: Float32Array;
  delays: Float32Array;
};

const FIREWORK_COLORS = [hex("#ffd98a"), hex("#ff5a4a"), hex("#ffffff"), hex("#7fe0b0")];

/** 별 연타 불꽃: 별 자리와 양옆에서 세 번 터진다. origin은 별 기준 상대 위치 */
export function buildFireworks({ perShell = 150, seed = 1225 } = {}): FireworkParticles {
  const rnd = seededRandom(seed);
  const shells = [
    { o: [0, 0, 0.3], delay: 0, speed: 1.5 },
    { o: [-1.2, -1.1, 0.4], delay: 0.35, speed: 1.2 },
    { o: [1.15, -0.7, 0.4], delay: 0.7, speed: 1.25 },
  ];
  const count = shells.length * perShell;
  const out: FireworkParticles = {
    count,
    origins: new Float32Array(count * 3),
    velocities: new Float32Array(count * 3),
    colors: new Float32Array(count * 3),
    delays: new Float32Array(count),
  };
  let i = 0;
  shells.forEach((s, si) => {
    const color = FIREWORK_COLORS[si % FIREWORK_COLORS.length];
    for (let n = 0; n < perShell; n++) {
      // 구 위에 고르게
      const u = rnd() * 2 - 1;
      const a = rnd() * Math.PI * 2;
      const r = Math.sqrt(1 - u * u);
      const sp = s.speed * (0.75 + rnd() * 0.25);
      out.origins.set(s.o, i * 3);
      out.velocities.set([Math.cos(a) * r * sp, u * sp, Math.sin(a) * r * sp], i * 3);
      out.colors.set(rnd() < 0.2 ? FIREWORK_COLORS[2] : color, i * 3);
      out.delays[i] = s.delay;
      i++;
    }
  });
  return out;
}
