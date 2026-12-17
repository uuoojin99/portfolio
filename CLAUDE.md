# 이우진 포트폴리오 웹사이트 — 프로젝트 컨텍스트

## 개요
- 주인: 이우진 (Woojin Lee), 네트워크 인프라 엔지니어 취업 준비생
- 목적: 수행한 프로젝트·실습을 정리하고, 기술 역량, 문제 해결 과정, 실무 이해도를 보여주는 개인 포트폴리오
- Claude의 역할: 시니어 프론트엔드 개발자 겸 UI/UX 디자이너

## 작업 원칙 (반드시 지킬 것)
1. 불명확한 정보가 있으면 작업 전에 먼저 질문한다.
2. 기존 코드를 수정할 때는 기존 기능이 유지되는지 확인하고, 확인 결과를 알려준다.
3. 큰 작업은 바로 코드를 쓰지 말고 계획을 먼저 제안한다.
4. 사실이 아닌 경력·수치·결과를 지어내지 않는다. 임시 값은 임시라고 표시한다.
5. 프로젝트 내용은 발표 자료(PKT 프로젝트, Windows AD 프로젝트)에 있는 것만 쓴다.
   자료 안의 오류·표기 차이는 사용자가 나중에 고칠 예정이므로 임의로 고치지 않는다.

## 기술 스택 (2026-12-08 결정)
- 빌드 도구 없는 정적 HTML / CSS / JavaScript. 설치 없이 index.html을 브라우저로 바로 연다.
- Astro로 옮기는 것은 프로젝트가 늘어날 때 다시 검토한다 (기존 Astro 뼈대는 삭제함).
- 폰트: Pretendard (본문), JetBrains Mono (CLI·코드·IP 전용) — CDN
- 애니메이션: CSS, IntersectionObserver, 인라인 SVG, requestAnimationFrame (라이브러리 없음)
- 접근성: prefers-reduced-motion이면 애니메이션 최소화, 포커스 표시, 44px 터치 영역, 모달 포커스 순환

## 폴더 구조
```
index.html              메인 한 페이지: 소개 · About · 프로젝트 · 기술 · 자격증 · 연락
project-network.html    기업 네트워크 프로젝트 전체 상세 페이지
project-ad.html         Active Directory 프로젝트 전체 상세 페이지
favicon.svg
css/
  project.css           상세 페이지 공용 스타일
  modal.css             프로젝트 모달(인터랙티브 토폴로지) 스타일
js/
  project.js            상세 페이지: 스크롤 등장, 목차 활성화
  topology-data.js      모달용 장비·링크·시나리오 데이터 (발표 자료 기준) + deck(발표 자료 쪽수·목차)
  modal.js              모달 동작: 노드 선택, 하이라이트, 패킷 시나리오, 필터, 장애 재현, 모바일 시트, 발표 자료 탭(슬라이드 뷰어)
images/
  topology-pkt.jpg      기업 네트워크 토폴로지 (발표 자료 캡처)
  topology-ad.jpg       AD 토폴로지 (발표 자료 캡처)
  ad-ou-structure.jpg   AD 도메인 · OU 구조 (발표 자료 03장 캡처)
  ad-dns-dhcp.jpg       AD DNS · DHCP (발표 자료 04장 캡처)
  slides/pkt, slides/ad  발표 자료 PDF 각 쪽 이미지 01.webp~ (1600×900, q74) + 썸네일 01-t.webp (320×180)
                        PDF를 바꾸면 다시 변환: pdftoppm -png -scale-to-x 1600 -scale-to-y 900 → WebP. 쪽수가 바뀌면 topology-data.js의 deck.pages·chapters와 카드의 'N쪽'도 고칠 것
media/                  검증 영상 (웹용 압축본, 1600px · 소리 없음) + 같은 이름의 미리보기 .jpg
  pkt-01~03-*.mp4       기업 네트워크: 외부 IP 차단, ACL, VPN 핑 → project-network.html 07 검증
  ad-01~04-*.mp4        AD: 폴더 리디렉션, 웹서버 AD 연동 (04 기능 구현), 일일점검, 계정 생성·GPO (06 자동화)
downloads/              첨부 자료 다운로드
  pkt-project.pkt       Packet Tracer 파일
  pkt-presentation.pdf  기업 네트워크 발표 자료 (28쪽의 Notion 링크만 제거)
  ad-presentation.pdf   AD 발표 자료
```
- 영상·첨부 자료 (2026-12-16): 원본 영상·pptx는 저장소에 넣지 않는다. 영상은 ffmpeg로 압축해서 media/에 넣는다
  (예: -an -vf "scale='min(1600,iw)':-2,fps=30" -c:v libx264 -crf 26 -movflags +faststart). 자동 재생 없음, preload="none".
  pptx 원본은 배포하지 않는다 (슬라이드 노트에 VPN 키). Notion 링크(관리대장·보안점검 보고서)는 사용자 요청으로 넣지 않는다.
- index.html의 디자인 CSS·JS는 파일 안에 인라인으로 들어 있다 (승인된 Home 시안을 이어받음).
- 프로젝트 카드 (2026-12-16 변경): 카드 전체 링크 대신 버튼 3개 — [토폴로지 체험] [발표 자료 N쪽] [상세 페이지 →](무채색 주 버튼). 미니 토폴로지 그림을 눌러도 토폴로지가 열린다.
- 모달 하나에 탭 두 개: 토폴로지(분할형: 왼쪽 SVG 토폴로지, 오른쪽 설명 패널, 아래 콘솔) | 발표 자료(슬라이드 뷰어: 목차 선택, 썸네일 띠, ← → · Home/End 키, 모바일 스와이프, PDF 받기, 마지막 쪽 뒤에 상세 페이지 안내 카드).
  상세 페이지로 가는 길: 모달 머리글의 "상세 페이지 보기 →" 버튼(항상 보임) + 하단 "전체 상세 페이지 보기" + 발표 자료 끝 카드.
  Ctrl/⌘ 클릭은 링크 주소로 바로 이동(토폴로지·상세 → 상세 페이지, 발표 자료 → PDF). 주소 #project-network-deck-12 처럼 쪽까지 바로 열 수 있다.
  토폴로지 탭의 ← →는 프로젝트 전환, 발표 자료 탭의 ← →는 쪽 넘기기.
- 모달 내용을 고치려면 js/topology-data.js만 수정하면 된다.

## 디자인 시스템
- 컨셉: NOC(네트워크 관제실). 링크 상태등, 흐르는 패킷, CLI 출력
- 다크 테마 기본 + 라이트 모드 (헤더의 전환 버튼, 2026-12-08 추가)
  - 라이트 색은 css/theme.css에서 html[data-theme=light]일 때만 덮어쓴다. 다크 CSS는 건드리지 않는다.
  - 선택은 localStorage 'theme'에 저장, 첫 방문(저장값 없음)은 다크 모드 (2026-12-10 변경, OS 설정 무시). 각 페이지 <head>의 인라인 스크립트가 깜빡임을 막고, js/theme.js가 버튼을 다룬다.
  - 새 색을 하드코딩하면 theme.css에 라이트용 덮어쓰기도 함께 추가할 것
- 배경 신호 효과 (2026-12-08, 영역당 40개 · 처음부터 채움): 히어로와 상세 페이지 상단의 그리드 선을 따라 빛줄기가 천천히 흐르고, 지나간 선이 잠깐 밝아졌다 사라진다.
  css/signal.css + js/signal.js. 그리드 간격 44px과 맞춰야 한다. 760px 이하와 동작 줄이기 설정에서는 멈춘다.
- 백본 회선 + 섹션 포트 (2026-12-16, index.html 전용): 히어로 아래 왼쪽 여백의 세로 회선이 About~연락 섹션을 잇고, 섹션 제목·프로젝트 카드마다 포트 LED가 있다.
  스크롤한 만큼 회선이 시안으로 채워지고 지나간 포트가 켜진다(완료 --ok, 진행 중 카드 --warn). css/backbone.css + js/backbone.js.
  색은 변수만 써서 라이트 덮어쓰기 없음. 760px 이하·여백 40px 미만에서는 숨기고, 동작 줄이기 설정에서는 처음부터 다 켜진 상태로 멈춘다.
- 네트워크 별자리 배경 (2026-12-17, index.html 전용): 페이지 전체 뒤 고정 캔버스에 노드가 천천히 떠다니고 160px 안의 노드끼리 선으로 이어진다. 9개 중 1개는 시안 허브.
  css/constellation.css + js/constellation.js. 색은 --pri와 테마에서 읽고 테마 전환 시 다시 읽는다. 히어로는 그대로 가리고, 기술(.sk)·연락(.ct) 배경은 반투명으로 바꿔 비치게 했다.
  760px 이하·동작 줄이기 설정에서는 정지 화면 한 장, 탭이 숨겨지면 멈춘다.
- 색상 (2026-12-08 "그래파이트 모노 + 시안 포인트"로 변경): 시안은 꼭 필요한 곳에만
  다크: --bg #16181C / --bg2 #1A1C20 / --sf #1E2126 / --line rgba(255,255,255,.1) / --ink #EDEEF0 / --mut #9A9EA6 / --pri #2BC4E0
  라이트: --bg #F7F7F8 / --sf #FFFFFF / --line #CFD2D8 / --ink #18191C / --mut #62666E / --pri #0E7C93
  주요 버튼은 무채색: --btn / --btn-ink (다크 #EDEEF0 바탕·#16181C 글자, 라이트 #18191C 바탕·흰 글자)
  --ok #34D399 (완료·Link Up) / --warn #FBBF24 (진행 중·VPN)
- 간격 4px 단위, 최대 너비 1200px. 모서리는 각지게: 모달 6px, 카드 5px, 버튼·패널 4px, 배지·태그·칩 3px (원형 LED만 50%)
- 프로젝트 영역: 한 줄에 프로젝트 하나. 카드 왼쪽에 패킷이 흐르는 미니 토폴로지(index.html 스크립트의 MT 데이터), 오른쪽에 설명
  - 세 번째(Linux · Docker · AWS)는 진행 중이라 미니 토폴로지와 모달(js/topology-data.js의 cloud, placeholder: true) 모두 "추가 예정" 자리 표시만 있다
- 기술 수준을 퍼센트 막대로 표시하지 않고, "사용 프로젝트"로 연결한다
- 임시 값은 `.placeholder`(노란 점선) 또는 `.todo`로 화면에 표시한다

## 콘텐츠
프로젝트:
1. 기업 네트워크 인프라 구축 — Cisco Packet Tracer, 본사·지사, VLAN · OSPF · HSRP · NAT · IPsec VPN · ACL, KISA 점검 15항목, 트러블슈팅 3건(2026-12-10 사용자가 직접 알려준 내용, 발표 자료에는 없음) (완료, 2026년 10월 발표)
2. Active Directory 기반 인프라 구축 — Windows Server 2022, 부모·자식 도메인, DC 이중화, 백업, KISA 11항목, PowerShell 자동화, 트러블슈팅 4건 (완료)
3. Linux · Docker · AWS 웹서버 운영 (진행 중, 내용 추후 추가 — 모달 없음)

자격증: 네트워크관리사 2급 (취득) / 리눅스마스터 2급, CCNA (준비 중)

정한 표기: AD 보조 DC는 IP 관리대장의 HQ-CORE-01로 쓰고, 패널에 "토폴로지 그림에는 HQ-DC-02로 표기"를 함께 적었다.

## 아직 채워야 할 것 (화면에 노란 점선으로 표시됨)
- 한 줄 소개 확정, 자기소개, 이메일(현재 woojin.lee@example.com 임시), GitHub, 이력서 PDF
- 두 프로젝트: 배운 점 (수행 기간·개인 프로젝트 여부는 2026-12-10 사용자 답변으로 채움: 네트워크 2026년 9월, AD 2026년 10월, 둘 다 개인)
- 기업 네트워크: 프로젝트 관리대장, 보안점검 보고서
- AD: PowerShell 스크립트 코드
- 메인 히어로 콘솔의 VLAN 이름과 IP는 연출용 예시
- 구성안 문서: https://claude.ai/artifact/7GXc8n6vr19NNnJXTsLSpm

## 배포 계획 (호스팅 방식은 아직 확정 전)
- GitHub Pages 아님. 개인 도메인으로 배포
- 추천안: Route 53 + CloudFront + S3(비공개, OAC) + ACM, GitHub Actions(OIDC)로 자동 배포
- 빌드가 없으므로 이 폴더의 파일을 그대로 S3에 올리면 된다
- 이후 3티어·클라우드 실습은 서브도메인(lab./demo.)으로 분리

## 진행 상황
- [x] 기획 제안, Home 시안
- [x] 한 페이지 사이트 (2026-12-08)
- [x] 프로젝트 상세 페이지 2개
- [x] 프로젝트 모달 · 인터랙티브 토폴로지
- [x] 메인에서 발표 자료 열람(모달 탭) · 상세 페이지 동선 강화 (2026-12-16)
- [x] 폴더 정리: Astro 뼈대 · 시안 삭제, HTML 방식으로 확정
- [ ] 임시 값 채우기
- [ ] 도메인·호스팅 결정 → AWS 구성 → GitHub Actions 배포

## 아직 사용자에게 답을 못 받은 질문
- 도메인 보유 여부와 원하는 이름
- 호스팅 방식 확정 (A: AWS 정적 호스팅 추천 / B: EC2+Docker+Nginx / C: Vercel 등)
- AWS 계정 보유 여부
- GitHub 저장소 공개 여부 (공개 추천)
