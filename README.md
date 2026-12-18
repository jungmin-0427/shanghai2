# 상하이콕

상하이 여행 장소를 검색하고 중국어 주소를 복사하거나 고덕지도로 이동하는 웹사이트와 토스 미니앱입니다.

## 토스 미니앱 빌드 및 제출

- Node.js 24 이상에서 `npm ci`를 실행합니다. SDK 3.13의 번들 도구가 Node.js 24를 요구합니다.
- `npm run dev`: 일반 Next.js 개발 서버를 실행합니다.
- `npm run build`: 토스용 정적 사이트를 `dist`에 만들고 `shanghaikok.ait`를 생성합니다.
- `npx next build`: Vercel용 웹사이트 빌드입니다. Vercel도 이 명령을 사용합니다.
- 앱인토스 콘솔의 `shanghaikok` 앱에서 버전을 등록하고 `.ait` 파일을 업로드합니다. QR로 토스앱에서 확인한 뒤 검토를 요청합니다.
- CLI 토큰이 설정되어 있다면 `npm run deploy`로 번들을 업로드할 수도 있습니다. 업로드와 심사 요청은 별도 단계입니다.

토스 빌드는 `TOSS_BUILD=1`로 웹사이트 빌드와 구분합니다. 토스 번들에서는 PWA 서비스워커 등록과 Google 광고/분석 스크립트를 실행하지 않습니다. 페이지 이동도 일반 HTML 링크로 처리하여 정적 호스트에서 Next.js RSC 사전 로딩 경로가 404를 반환하고 본문이 비는 문제를 방지합니다. 일반 웹사이트에서는 Next.js 페이지 이동과 PWA를 유지하고 `/serwist/sw.js`에 루트 scope 허용 헤더를 제공합니다.

서버 전용 경로의 정적 변환은 `scripts/build-toss.mjs`가 임시 적용하고 성공·실패 시 원복합니다. 치환 대상이 달라지면 빌드를 실패시켜 잘못된 번들이 제출되지 않게 합니다.

하단 탭과 날씨·환율 시트는 공통 `--app-safe-bottom`을 사용합니다. Android 토스 번들에서는 네이티브 호스트가 이미 확보한 시스템 내비게이션 영역을 CSS에서 중복 추가하지 않도록 0으로 설정합니다. iOS와 일반 웹사이트는 기존 CSS 안전 영역을 유지합니다. Android inset 48px 및 iOS inset 34px를 모사한 브라우저 검증에서 탭바 패딩은 각각 0px/34px, 높이는 63px/97px였습니다. 실제 기기에서는 새 버전 QR로 확인해야 합니다.

## 심사 전 기능 점검

- 장소명·지역·중국어 주소 검색을 지원합니다. `홍차오` 검색에 해당 지역의 식당도 포함됩니다.
- 날씨 날짜는 상하이 시간대를 사용하며 월말·연말·윤년을 처리합니다. 네트워크 오류는 안내와 재시도 버튼을 표시하고, 저장소 차단·손상된 캐시가 네트워크 요청을 막지 않습니다.
- 날씨·환율 요청은 10초 후 중단합니다. 환율은 유효한 양수만 사용하고, 새로고침 시 마지막으로 입력한 통화를 기준으로 계산값을 갱신합니다.
- 토스에서는 공유 SDK로 장소 링크를 만들고, 웹에서는 기존 `/places?place=<id>` 링크를 사용합니다. 링크를 열면 해당 장소의 카드가 표시되고, 유효하지 않은 ID는 탐색으로 돌아갈 수 있습니다.
- `npm test`로 공유 URL과 장소 ID, 인기 장소 20곳의 POI 연결을 포함한 회귀 테스트를 실행합니다.
- 브라우저에서 네트워크 503 후 재시도, 저장소 접근 차단, 손상된 캐시, 잘못된 환율 거부, 환율 200→250 갱신 시 10위안 환산액 2,000→2,500원, 공유 링크 복사를 검증했습니다. 이때 모사 응답은 QA 서버에서만 주입하며 제출 번들에는 포함되지 않습니다.

이번 변경 파일의 lint, TypeScript 검사, 토스/웹사이트 빌드와 정적 번들의 홈·탐색·지역 필터·검색·환율 계산기를 검증했습니다. 전체 lint에는 기존 `set-state-in-effect` 및 JSX 따옴표 오류가 남아 있습니다. 실제 기기에서 고덕지도 전환과 토스앱 실행은 별도로 확인해야 합니다.

### 토스 장소 공유 및 주소 실기기 확인

앱인토스 콘솔에 테스트 번들을 등록한 뒤, 권한이 있는 iOS와 Android 토스 앱에서 같은 버전의 QR을 엽니다.

1. 홈과 검색 결과에서 장소를 공유한 뒤 상대 기기에서 링크를 엽니다. 공유한 장소가 표시되고 ‘장소 탐색하기’로 목록에 들어갈 수 있어야 합니다.
2. 콘솔에서 복사한 테스트 딥링크에 `&place=unknown`을 붙여 엽니다. 장소를 찾을 수 없다는 안내를 확인하고 탐색을 엽니다.
3. 고덕지도가 설치된 기기에서 지도 버튼을 누르고 지점명과 주소를 확인합니다. 미설치 기기와 열기 실패 상황에서도 ‘기사님께 보여주기’와 주소 복사를 사용할 수 있어야 합니다.
4. ‘기사님께 보여주기’에서 중국어 이름과 주소가 크게 보이는지 확인하고, ‘장소명·주소 복사’를 눌러 두 줄을 붙여 넣습니다. 클립보드 쓰기를 거부해도 주소와 오류 안내가 화면에 남아야 합니다.

---

This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
