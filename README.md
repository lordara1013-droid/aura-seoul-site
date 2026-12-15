# AURA SEOUL 웹사이트

아우라서울 첫 체험 클래스 안내·예약 사이트입니다. 한국어·영어·일본어·중국어(간체·번체) 5개 언어로 되어 있습니다.
빌드 과정이 없는 HTML/CSS/JavaScript 사이트라서 파일을 고치면 바로 반영됩니다.

| 주소 | 파일 |
|---|---|
| `/` 한국어 | `index.html` |
| `/en/` 영어 | `en/index.html` |
| `/ja/` 일본어 | `ja/index.html` |
| `/zh-hans/` 중국어 간체 | `zh-hans/index.html` |
| `/zh-hant/` 중국어 번체 | `zh-hant/index.html` |
| `/terms.html` 이용약관 | `terms.html` |
| `/privacy.html` 개인정보처리방침 | `privacy.html` |

```
assets/
  css/style.css   디자인 전체 (모든 페이지 공통)
  js/main.js      동작: 첫 화면 슬라이드, Cal.com 예약 탭, 비포·애프터 비교, 오시는 길 영상
  img/            사진 (파일명으로 용도 구분)
```

---

## 1. 올리기 (GitHub Pages)

`lordara1013-droid/aura-seoul-site` 저장소의 **main** 브랜치에서 GitHub Pages로 배포됩니다.
`main`에 파일이 올라가면 1~2분 뒤 자동으로 다시 배포됩니다.

- 배포 주소: https://lordara1013-droid.github.io/aura-seoul-site/
- 저장소 → **Settings → Pages** 에서 브랜치가 `main`, 폴더가 `/ (root)` 인지 확인합니다.
- 잘못 고쳤을 때는 GitHub 커밋 기록에서 이전 커밋으로 되돌리면(Revert) 다시 배포됩니다.

## 2. 예약·결제 (Cal.com)

- 예약 화면은 Cal.com 인라인 위젯입니다. `#reserve` 안의 `1DAY` 탭은 `cal.com/auraseoul/aura-1day`,
  `3DAY` 탭은 `cal.com/auraseoul/aura-3day` 를 불러옵니다.
- 클래스 카드의 "예약하기" 버튼(`data-program`)을 누르면 해당 탭이 선택된 채 예약 화면으로 이동합니다.
- 위젯이 뜨지 않으면 예약 화면 아래에 Cal.com 직접 링크와 전화번호(010-4037-5989)가 대신 나옵니다.
- **결제는 Cal.com 안의 Stripe 앱이 처리합니다.** Cal.com 이벤트(`aura-1day` $20 / `aura-3day` $30)에
  Stripe 결제가 연결되어 있어야 참가비가 청구됩니다. 연결 여부는 Cal.com에서 확인하세요.
- 예약 확정·변경·취소 안내 메일은 Cal.com이 손님에게 보냅니다.
- 3DAY는 첫 수업일만 예약되고, 나머지 2일(첫 수업일부터 2주 안)은 확인 전화로 정합니다.

## 3. 내용 고치기

AI 도구로 고치실 때는 이 저장소를 열고 원하는 내용을 말하면 됩니다. 함께 지켜 주세요.

- **다섯 언어를 함께 고치기**: 가격·선물·주소·전화번호처럼 사실이 바뀌면 `index.html`, `en/index.html`, `ja/index.html`, `zh-hans/index.html`, `zh-hant/index.html` 다섯 파일을 모두 고쳐야 합니다.
- **디자인**은 `assets/css/style.css` 한 곳만 고치면 모든 페이지에 반영됩니다.
- **사진 교체**는 `assets/img/` 에 같은 이름으로 덮어쓰면 됩니다.
- **파일 경로는 상대 경로**입니다(`assets/...`, `en/`·`ja/`·`zh-hans/`·`zh-hant/` 페이지에서는 `../assets/...`). 맨 앞에 `/` 를 붙이면 Pages 주소에서 깨집니다.
- **Cal.com 위젯의 `data-cal-link`, 탭 버튼(`#tab-1day`·`#tab-3day`), `.cal-fallback` 은 지우지 마세요.** 지우면 예약 화면이 뜨지 않습니다.
- 오시는 길 영상은 유튜브 비공개(unlisted) 영상을 `index.html`/`en`/`ja` 의 `#routeVideo` iframe에 넣어 두었습니다. 영상을 바꾸면 iframe 주소의 영상 ID를 바꿉니다.

AI 도구용 작업 규칙은 `AGENTS.md` 에 정리해 두었습니다.

## 4. 공개 전에 남은 것

- [x] 푸터 대표자·운영 법인 정보 (Riman TheAlice LLC / 안도겸)
- [x] 이용약관·개인정보처리방침 페이지 연결
- [x] Cal.com 예약 인라인 연동 (1DAY / 3DAY)
- [ ] **고객 후기** 3개(현재 "샘플" 문구와 별점) — 실제 후기로 바꾸거나 영역을 빼기
- [ ] **비포·애프터 사진**의 게시 동의 확인
- [ ] ⚠️ **Stripe 결제가 Cal.com에 연결되기 전에는 이 사이트 링크를 손님에게 공유하지 마세요.** 지금은 결제 단계 없이 예약이 확정됩니다.
- [ ] Cal.com 이벤트에 **Stripe 결제 연결·금액 확인**, 장소를 `Cal Video` → 체험장 주소로 변경, 전화번호 질문 추가
- [ ] 영어·일본어 문구의 원어민 검수
- [ ] **검색 노출 차단 해제**: 지금은 링크를 아는 사람만 보도록 검색엔진 노출을 막아 두었습니다. 정식 공개 때
      `index.html`·`en/index.html`·`ja/index.html`·`zh-hans/index.html`·`zh-hant/index.html`·`terms.html`·`privacy.html` 의 `<meta name="robots" ...>` 줄과
      `_headers` 파일을 지웁니다. (`_headers` 는 Netlify 전용 파일이라 GitHub Pages에서는 동작하지 않습니다.)
- [ ] `theauraseoul.com` 연결: 저장소 → Settings → Pages → Custom domain 에 도메인을 넣고,
      Porkbun DNS를 GitHub Pages 주소로 바꿉니다.

## 5. 내 컴퓨터에서 미리 보기

```bash
python3 -m http.server 8000
```

브라우저에서 http://localhost:8000 을 엽니다. Cal.com 위젯과 유튜브 영상은 인터넷이 연결되어 있으면 미리보기에서도 뜹니다.

---

원본: Framer 사이트(https://streamlined-building-192790.framer.app)의 3개 언어 화면을 2026년 12월 3일에 HTML로 옮겼습니다.
2026년 12월 16일: Cal.com 예약·결제 인라인 연동, 푸터 법인 정보, 이용약관·개인정보처리방침 페이지 추가, GitHub Pages 배포.
