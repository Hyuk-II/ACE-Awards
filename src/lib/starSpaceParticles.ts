// 메인 화면 3차원 별 공간의 별 배치 (three.js 없이 숫자 배열만).
// 카메라는 원점에서 -z 쪽을 본다. 별은 카메라 앞 상자(가로 ±spreadX, 세로 ±spreadY, 깊이 0~SPACE_DEPTH)에 고르게 퍼지고,
// 셰이더가 시간에 따라 카메라 쪽으로 흘려보낸다 (지나간 별은 맨 뒤에서 다시 나온다).
// 색은 넣지 않고 밝기와 크기만 다르다. 몇십 개만 십자 빛이 나는 밝은 별이다.

import { seededRandom } from "./seededRandom";

/** 별이 퍼진 깊이 (월드 단위) */
export const SPACE_DEPTH = 40;
/** 별 공간의 세로 반폭 (가로 반폭은 화면 비율을 곱한다) */
export const SPACE_HALF_HEIGHT = 14;
/** 십자 빛이 나는 별의 비율 */
export const FLARE_RATIO = 0.012;

export type StarSpaceParticles = {
  count: number;
  /** z는 -SPACE_DEPTH ~ 0 */
  positions: Float32Array;
  /** 점 크기 (월드 단위, 멀수록 작게 보인다) */
  sizes: Float32Array;
  /** 밝기 0~1 */
  brightness: Float32Array;
  /** 반짝임 위상 0~1 */
  phases: Float32Array;
  /** 십자 빛 세기 (대부분 0) */
  flares: Float32Array;
};

export function buildStarSpace({
  count,
  aspect,
  seed = 2026,
}: {
  count: number;
  /** 화면 가로/세로. 가로 반폭을 정한다 */
  aspect: number;
  seed?: number;
}): StarSpaceParticles {
  const rnd = seededRandom(seed);
  const halfW = SPACE_HALF_HEIGHT * Math.min(Math.max(aspect, 0.5), 2);
  const out: StarSpaceParticles = {
    count,
    positions: new Float32Array(count * 3),
    sizes: new Float32Array(count),
    brightness: new Float32Array(count),
    phases: new Float32Array(count),
    flares: new Float32Array(count),
  };
  for (let i = 0; i < count; i++) {
    out.positions.set(
      [(rnd() * 2 - 1) * halfW, (rnd() * 2 - 1) * SPACE_HALF_HEIGHT, -rnd() * SPACE_DEPTH],
      i * 3,
    );
    const flare = rnd() < FLARE_RATIO;
    // 작은 별이 대부분이고 큰 별은 드물다
    out.sizes[i] = flare ? 0.12 + rnd() * 0.08 : 0.018 + rnd() ** 3 * 0.05;
    out.brightness[i] = flare ? 1 : 0.3 + 0.7 * rnd() ** 1.6;
    out.phases[i] = rnd();
    out.flares[i] = flare ? 0.7 + rnd() * 0.3 : 0;
  }
  return out;
}
