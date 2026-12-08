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
  theme.css             공용 디자인 시스템: 다크/라이트 토큰, 배경 효과, 플로팅 헤더, 테마 토글, 버튼, 등장 모션, 푸터 (세 페이지 공통)
  project.css           상세 페이지 공용 스타일
  modal.css             프로젝트 모달(인터랙티브 토폴로지) 스타일
js/
  theme.js              라이트/다크 전환(localStorage 저장, 첫 방문 OS 설정), 헤더 스크롤 블러, 모바일 메뉴
  project.js            상세 페이지: 스크롤 등장, 목차 활성화
  topology-data.js      모달용 장비·링크·시나리오 데이터 (발표 자료 기준)
  modal.js              모달 동작: 노드 선택, 하이라이트, 패킷 시나리오, 필터, 장애 재현, 모바일 시트
images/
  topology-pkt.jpg      기업 네트워크 토폴로지 (발표 자료 캡처)
  topology-ad.jpg       AD 토폴로지 (발표 자료 캡처)
```
- index.html의 페이지 전용 CSS·JS는 파일 안에 인라인으로 들어 있다. 공용 토큰과 헤더는 css/theme.css.
- 각 페이지 <head>의 짧은 인라인 스크립트가 첫 렌더 전에 data-theme를 정해 깜빡임을 막는다.
- 프로젝트 카드 클릭 → 모달(분할형: 왼쪽 SVG 토폴로지, 오른쪽 설명 패널, 아래 콘솔).
  모달 하단 "전체 상세 페이지 보기"로 project-*.html 이동. Ctrl/⌘ 클릭은 상세 페이지로 바로 이동.
- 모달 내용을 고치려면 js/topology-data.js만 수정하면 된다.

## 디자인 시스템
- 컨셉: Premium Dark Tech / NOC(네트워크 관제실). 링크 상태등, 흐르는 패킷, CLI 출력
- 다크(기본) + 라이트 모드. 색은 반드시 css/theme.css의 토큰(var(--…))으로 쓴다. 고정 색 금지
- 다크: --bg #070B14 / --sf #0D1422 / --line 반투명 흰색 8% / --ink #E8EEF7 / --mut #8B9AB2
  --pri #22D3EE (시안) / --pri2 #3B82F6 (블루) / --ok #34D399 / --warn #FBBF24 / --bad #F87171
- 라이트: --bg #F4F6FA / --sf #FFFFFF / --line #E2E8F0 / --ink #0F172A / --mut #53627A
  --pri #0369A1 / --pri2 #2563EB / --ok #047857 / --warn #B45309 / --bad #DC2626
- 터미널·CLI 블록(--term-*)은 두 모드 모두 어두운 콘솔로 유지
- 배경: 고정 레이어 .amb (Glow 2 + Grid + 흐린 빛 3). transform/opacity만 애니메이션, 모바일·동작 줄이기에서는 정지
- 모션 토큰: --ease, --t1 .2s / --t2 .35s / --t3 .7s
- 간격 4px 단위, 최대 너비 1200px, 카드 radius 12~16px(--r, --r-lg), 버튼 10px, 태그 999px
- 기술 수준을 퍼센트 막대로 표시하지 않고, "사용 프로젝트"로 연결한다
- 임시 값은 `.placeholder`(노란 점선) 또는 `.todo`로 화면에 표시한다

## 콘텐츠
프로젝트:
1. 기업 네트워크 인프라 구축 — Cisco Packet Tracer, 본사·지사, VLAN · OSPF · HSRP · NAT · IPsec VPN · ACL, KISA 점검 15항목 (완료, 2026년 10월 발표)
2. Active Directory 기반 인프라 구축 — Windows Server 2022, 부모·자식 도메인, DC 이중화, 백업, KISA 11항목, PowerShell 자동화, 트러블슈팅 4건 (완료)
3. Linux · Docker · AWS 웹서버 운영 (진행 중, 내용 추후 추가 — 모달 없음)

자격증: 네트워크관리사 2급 (취득) / 리눅스마스터 2급, CCNA (준비 중)

정한 표기: AD 보조 DC는 IP 관리대장의 HQ-CORE-01로 쓰고, 패널에 "토폴로지 그림에는 HQ-DC-02로 표기"를 함께 적었다.

## 아직 채워야 할 것 (화면에 노란 점선으로 표시됨)
- 한 줄 소개 확정, 자기소개, 이메일(현재 woojin.lee@example.com 임시), GitHub, 이력서 PDF
- 두 프로젝트: 수행 기간, 개인/팀 여부, 검증 동영상, 배운 점
- 기업 네트워크: 트러블슈팅, .pkt 파일, 프로젝트 관리대장, 보안점검 보고서
- AD: OU 구조 · DNS/DHCP 캡처, PowerShell 스크립트 코드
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
- [x] 폴더 정리: Astro 뼈대 · 시안 삭제, HTML 방식으로 확정
- [x] 디자인 전면 개선: 라이트/다크 모드, 배경 효과, 플로팅 헤더, 카드·섹션 정리 (2026-12-08)
- [ ] 임시 값 채우기
- [ ] 도메인·호스팅 결정 → AWS 구성 → GitHub Actions 배포

## 아직 사용자에게 답을 못 받은 질문
- 도메인 보유 여부와 원하는 이름
- 호스팅 방식 확정 (A: AWS 정적 호스팅 추천 / B: EC2+Docker+Nginx / C: Vercel 등)
- AWS 계정 보유 여부
- GitHub 저장소 공개 여부 (공개 추천)
