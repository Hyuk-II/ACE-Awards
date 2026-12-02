import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // 개발 서버에 같은 와이파이의 폰·다른 기기가 내부 IP(예: 172.30.1.55)로 접속할 때
  // HMR 연결이 막혀 화면이 주기적으로 새로고침되지 않게 사설망 주소를 허용한다 (NOTES.md). 배포에는 영향 없음
  allowedDevOrigins: ["172.*.*.*", "192.168.*.*", "10.*.*.*"],
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
