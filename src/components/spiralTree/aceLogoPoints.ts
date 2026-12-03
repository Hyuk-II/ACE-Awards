// ACE 로고 이스터에그: 학생회 로고 이미지(public/ace-logo-mark.png)에서 점 자리를 뽑는다

const LOGO_URL = "/ace-logo-mark.png";
/** 로고 가로 폭(월드 단위)과 가운데 높이 */
const LOGO_WIDTH = 3.8;
const LOGO_CENTER_Y = 2.7;

/** 로고의 불투명한 픽셀 중 count개를 골라 [x, y, z] 배열로 돌려준다 */
export async function loadAceLogoPoints(count: number): Promise<Float32Array> {
  const img = new Image();
  img.src = LOGO_URL;
  await img.decode();
  const w = 160;
  const h = Math.round((img.height / img.width) * w);
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const g = c.getContext("2d")!;
  g.drawImage(img, 0, 0, w, h);
  const data = g.getImageData(0, 0, w, h).data;
  const filled: [number, number][] = [];
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) if (data[(y * w + x) * 4 + 3] > 128) filled.push([x, y]);
  }
  const scale = LOGO_WIDTH / w;
  const out = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const [x, y] = filled[Math.floor(Math.random() * filled.length)];
    out[i * 3] = (x + Math.random() - w / 2) * scale;
    out[i * 3 + 1] = LOGO_CENTER_Y + (h / 2 - y - Math.random()) * scale;
    out[i * 3 + 2] = 0.6 + (Math.random() - 0.5) * 0.15;
  }
  return out;
}
