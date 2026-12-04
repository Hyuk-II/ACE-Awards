// 3차원 별 공간 화면에서 쓰는 GLSL 셰이더 (StarSpace.tsx).
// 움직임(흘러옴, 반짝임, 로고로 모임)은 모두 여기서 계산한다. CPU는 매 프레임 uniform 몇 개만 바꾼다.

/**
 * 공간의 별: 시간에 따라 카메라 쪽으로 흘러오고, 지나가면 맨 뒤에서 다시 나온다.
 * 로고가 되는 동안(uMorph) 모두 aLogo 자리로 모인다. 국을 열면 어두워진다(uDim).
 */
export const SPACE_VERTEX = /* glsl */ `
  uniform float uTime;
  uniform float uSpeed;
  uniform float uDepth;
  uniform float uScale;
  uniform float uMaxSize;
  uniform float uMorph;
  uniform float uDim;
  attribute vec3 aLogo;
  attribute float aSize;
  attribute float aBright;
  attribute float aPhase;
  attribute float aFlare;
  varying vec3 vColor;
  varying float vAlpha;
  varying float vFlare;
  varying float vSharp;
  void main() {
    float d = mod(-position.z - uTime * uSpeed, uDepth);
    vec3 p = vec3(position.xy, -d - 0.3);
    // 맨 뒤에서 나타날 때와 카메라를 지나갈 때 흐리게
    float fade = smoothstep(uDepth, uDepth * 0.8, d) * smoothstep(0.0, 1.2, d);
    p = mix(p, aLogo, uMorph);
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    float twinkle = 0.72 + 0.28 * sin(uTime * (0.7 + aPhase * 2.1) + aPhase * 6.2831);
    vAlpha = aBright * twinkle * mix(fade, 1.0, uMorph) * mix(uDim, 1.0, uMorph);
    vFlare = aFlare * (1.0 - uMorph);
    vColor = vec3(1.0);
    float size = aSize * uScale / max(-mv.z, 0.1) * mix(1.0, 0.75, uMorph);
    gl_PointSize = min(max(size, 1.5), uMaxSize);
    // 몇 px짜리 작은 별은 납작한 점으로, 큰 별일수록 가운데만 진하게
    vSharp = mix(1.2, 18.0, smoothstep(2.0, 16.0, gl_PointSize));
    gl_Position = projectionMatrix * mv;
  }
`;

/**
 * 국 별 (공간에 고정, 흘러가지 않는다). aGroup: 국 번호 0~4, 국방부 5(초록). aTodo: 꼭 쓸 사람이 있으면 1 (더 크게 맥박).
 * 고른 국은 한 번 크게 번쩍인 뒤 잦아들고(uOpen), 나머지는 어두워진다. 로고가 되는 동안은 숨는다.
 */
export const ANCHOR_VERTEX = /* glsl */ `
  uniform float uTime;
  uniform float uPix;
  uniform float uHover;
  uniform float uSel;
  uniform float uOpen;
  uniform float uMorph;
  attribute float aGroup;
  attribute float aTodo;
  attribute float aPhase;
  varying vec3 vColor;
  varying float vAlpha;
  varying float vFlare;
  varying float vSharp;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    float pulse = 0.5 + 0.5 * sin(uTime * 2.0 + aPhase * 6.2831);
    float isSel = abs(aGroup - uSel) < 0.5 ? 1.0 : 0.0;
    float isHover = abs(aGroup - uHover) < 0.5 ? 1.0 : 0.0;
    float size = (34.0 + 8.0 * pulse * (0.5 + aTodo)) * (1.0 + 0.25 * isHover);
    size *= clamp(7.5 / -mv.z, 0.6, 3.0);
    float a = 0.85 + 0.15 * pulse;
    if (uSel >= 0.0) {
      float pop = sin(clamp(uOpen * 2.0, 0.0, 1.0) * 3.14159);
      size *= mix(1.0, 1.0 + 0.8 * pop, isSel);
      a *= mix(0.2, 1.0 - 0.85 * smoothstep(0.5, 1.0, uOpen), isSel);
    }
    // 국방부(aGroup 5)는 초록 별
    vColor = aGroup > 4.5 ? vec3(0.42, 1.0, 0.6) : vec3(1.0);
    vAlpha = a * (1.0 - uMorph);
    vFlare = 1.0;
    gl_PointSize = size * uPix;
    vSharp = 18.0;
    gl_Position = projectionMatrix * mv;
  }
`;

/**
 * 국을 열었을 때 모이는 별자리의 사람 별 (화면 px 좌표, 정사영).
 * aState: 0 아직, 1 꼭 쓸 사람(옅은 금빛 맥박), 2 이미 씀(십자 빛), 3 나(흐림). aLeader 1이면 국장(가장 크고 밝음).
 * uForm 0이면 출발 자리(aStart: 국 별 둘레를 돌던 작은 별의 자리, 크기 aStartSize, 색 uStartColor)에 있고,
 * 1로 가면서 별자리 자리로 날아간다. uForm이 0보다 커지는 순간 작은 별(ORBIT_VERTEX)과 자리를 바꾼다.
 */
export const MEMBER_VERTEX = /* glsl */ `
  uniform float uTime;
  uniform float uPix;
  uniform float uForm;
  uniform vec3 uStartColor;
  attribute vec2 aStart;
  attribute float aStartSize;
  attribute float aState;
  attribute float aLeader;
  attribute float aPhase;
  varying vec3 vColor;
  varying float vAlpha;
  varying float vFlare;
  varying float vSharp;
  void main() {
    // 별마다 조금씩 늦게 출발해 부드럽게 퍼진다
    float k = clamp((uForm - aPhase * 0.35) / 0.65, 0.0, 1.0);
    k = k * k * (3.0 - 2.0 * k);
    float twinkle = 0.75 + 0.25 * sin(uTime * (1.3 + aPhase) + aPhase * 6.2831);
    vec3 c = vec3(1.0);
    float size;
    float a;
    float flare = 0.0;
    if (aState > 2.5) {
      size = 22.0;
      a = 0.6;
    } else if (aState > 1.5) {
      size = 34.0;
      a = 1.0;
      flare = 0.8 + 0.2 * twinkle;
    } else if (aState > 0.5) {
      float pulse = 0.5 + 0.5 * sin(uTime * 3.0 + aPhase * 6.2831);
      c = vec3(1.0, 0.86, 0.6);
      size = 30.0 + 8.0 * pulse;
      a = 0.75 + 0.25 * pulse;
    } else {
      size = 28.0;
      a = 0.85 * twinkle;
    }
    // 국장: 가장 크고 밝은 십자 빛. 처음부터 국장 별 자리에 있다
    if (aLeader > 0.5) {
      float beat = 0.5 + 0.5 * sin(uTime * 1.6);
      size = 64.0 + 8.0 * beat;
      a = 1.0;
      flare = 1.0;
      k = 1.0;
    }
    vec3 p = vec3(mix(aStart, position.xy, k), 0.0);
    // 출발할 때는 돌던 작은 별과 같은 크기·색·밝기
    size = mix(aStartSize, size, k);
    a = mix(0.9, a, k) * (uForm > 0.0 ? 1.0 : 0.0);
    flare *= k;
    vColor = mix(uStartColor, c, k);
    vAlpha = a;
    vFlare = flare;
    gl_PointSize = size * uPix;
    vSharp = mix(7.0, 11.0, k);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`;

/**
 * 국 별 둘레를 도는 작은 별 (국원 수만큼). 별마다 기울어진 궤도(aU, aV 평면)를 제 속도로 돈다.
 * 국 별 자리는 uCenters[aGroup]. 고른 국의 작은 별은 별자리가 퍼지기 시작하는 순간(uOpen > 0) 별자리 별과
 * 자리를 바꿔 사라지고, 나머지는 어두워진다. 궤도 계산은 StarSpace.tsx의 orbiterWorld와 같아야 한다.
 */
export const ORBIT_VERTEX = /* glsl */ `
  uniform float uTime;
  uniform float uPix;
  uniform vec3 uCenters[6];
  uniform float uSel;
  uniform float uOpen;
  uniform float uMorph;
  attribute float aGroup;
  attribute vec3 aU;
  attribute vec3 aV;
  attribute float aRadius;
  attribute float aSpeed;
  attribute float aPhase;
  varying vec3 vColor;
  varying float vAlpha;
  varying float vFlare;
  varying float vSharp;
  void main() {
    int gi = int(aGroup + 0.5);
    float th = aPhase * 6.2831 + uTime * aSpeed;
    float r = aRadius * (1.0 + 0.12 * sin(uTime * 0.9 + aPhase * 12.0));
    vec3 p = uCenters[gi] + (cos(th) * aU + sin(th) * aV) * r;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    float isSel = abs(aGroup - uSel) < 0.5 ? 1.0 : 0.0;
    float a = 0.9 + 0.1 * sin(uTime * 2.3 + aPhase * 9.0);
    if (uSel >= 0.0) a *= mix(0.25, uOpen > 0.0 ? 0.0 : 1.0, isSel);
    // 궤도 뒤쪽(국 별보다 먼 쪽)은 조금 흐리게
    a *= 0.7 + 0.3 * smoothstep(-1.0, 1.0, sin(th));
    vColor = aGroup > 4.5 ? vec3(0.55, 1.0, 0.7) : vec3(1.0);
    vAlpha = a * (1.0 - uMorph);
    vFlare = 0.0;
    gl_PointSize = 11.0 * uPix * clamp(7.5 / -mv.z, 0.6, 2.0);
    vSharp = 7.0;
    gl_Position = projectionMatrix * mv;
  }
`;

/** 별 하나: 진한 가운데 + 옅은 둘레 + 십자 빛(vFlare) */
export const STAR_FRAGMENT = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;
  varying float vFlare;
  varying float vSharp;
  void main() {
    vec2 d = gl_PointCoord - 0.5;
    float r = length(d) * 2.0;
    float core = exp(-r * r * vSharp);
    float halo = exp(-r * 5.0) * 0.35;
    float spikes = vFlare * (
      exp(-abs(d.x) * 90.0) * (1.0 - smoothstep(0.0, 0.5, abs(d.y))) +
      exp(-abs(d.y) * 90.0) * (1.0 - smoothstep(0.0, 0.5, abs(d.x)))
    ) * 0.8;
    float a = (core + halo * (0.4 + 0.6 * vFlare) + spikes) * vAlpha;
    if (a < 0.003) discard;
    gl_FragColor = vec4(vColor * (1.0 + core * 0.3), a);
  }
`;
