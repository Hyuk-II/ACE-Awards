// 나선 입자 트리에서 쓰는 GLSL 셰이더 (SpiralParticleTree.tsx)

/** 트리 입자: 밝기(fill), 축하 흩어짐(burst), 국 순례 색 물결(tour), ACE 로고 변신(morph), 마지막 날 금색(gold) */
export const TREE_VERTEX = /* glsl */ `
  uniform float uTime;
  uniform float uFill;
  uniform float uBurst;
  uniform float uScale;
  uniform float uTourT;
  uniform vec3 uTourColors[5];
  uniform float uMorph;
  uniform float uLogoRot;
  uniform float uGold;
  attribute vec3 aColor;
  attribute vec3 aDir;
  attribute vec3 aLogo;
  attribute float aSize;
  attribute float aPhase;
  attribute float aRank;
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    // 로고 자리는 화면을 바라보도록 트리 회전만큼 되돌린다
    float c = cos(uLogoRot);
    float s = sin(uLogoRot);
    vec3 logo = vec3(c * aLogo.x + s * aLogo.z, aLogo.y, -s * aLogo.x + c * aLogo.z);
    vec3 p = mix(position, logo, uMorph) + aDir * uBurst * (0.3 + aRank * 0.45);
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    float show = max(1.0 - smoothstep(uFill - 0.08, uFill, aRank), uMorph);
    float twinkle = 0.62 + 0.38 * sin(uTime * (1.1 + aPhase * 2.2) + aPhase * 6.2831);
    vAlpha = (0.08 + 0.92 * show) * twinkle * (0.25 + 0.75 * max(uFill, uMorph));

    // 마지막 날: 트리 전체가 금색으로, 조금 더 밝게
    vec3 color = mix(aColor, vec3(1.0, 0.74, 0.22), uGold * 0.85);
    vAlpha *= 1.0 + 0.35 * uGold;
    // 국 순례: 아래에서 위로 다섯 국 색이 번졌다 빠진다
    if (uTourT >= 0.0) {
      float local = uTourT - (position.y - 0.55) * 0.3;
      float k = local < 0.0 ? 0.0
        : local < 0.4 ? local / 0.4
        : local < 2.2 ? 1.0
        : max(0.0, 1.0 - (local - 2.2) / 0.8);
      int idx = int(floor(aPhase * 4.999));
      color = mix(color, uTourColors[idx], k);
      vAlpha *= 1.0 + 0.6 * k;
    }
    vColor = mix(color, vec3(1.0, 0.82, 0.45), uMorph * 0.7);
    gl_PointSize = aSize * uScale / -mv.z * (0.55 + 0.45 * show);
    gl_Position = projectionMatrix * mv;
  }
`;

/** 별 연타 불꽃 */
export const FIREWORK_VERTEX = /* glsl */ `
  uniform float uT;
  uniform float uScale;
  attribute vec3 aOrigin;
  attribute vec3 aVel;
  attribute vec3 aColor;
  attribute float aDelay;
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    float t = max(uT - aDelay, 0.0);
    vec3 p = aOrigin + aVel * t * (1.0 - 0.3 * t) + vec3(0.0, -0.55 * t * t, 0.0);
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    vAlpha = uT < aDelay ? 0.0 : clamp(1.0 - t / 1.7, 0.0, 1.0);
    vColor = aColor;
    gl_PointSize = 0.09 * uScale / -mv.z;
    gl_Position = projectionMatrix * mv;
  }
`;

/** 내 빛: 내가 쓴 문구 하나당 트리에 걸린 큰 빛 하나 */
export const HUNG_LIGHT_VERTEX = /* glsl */ `
  uniform float uTime;
  uniform float uScale;
  attribute float aPhase;
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vAlpha = 0.75 + 0.25 * sin(uTime * 1.7 + aPhase * 6.2831);
    vColor = vec3(1.0, 0.93, 0.75);
    gl_PointSize = 0.2 * uScale / -mv.z;
    gl_Position = projectionMatrix * mv;
  }
`;

/** 둥글고 가장자리가 흐린 점 */
export const POINT_FRAGMENT = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = 1.0 - smoothstep(0.0, 0.5, d);
    // 색은 sRGB 값 그대로 내보낸다 (선형→sRGB 변환을 거치면 색이 바랜다)
    gl_FragColor = vec4(vColor, a * a * vAlpha);
  }
`;
