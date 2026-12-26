# Formwheel_Decode

ROT13, Base64, HTML, 진법 등을 인코딩하고 디코딩하는 도구.

- 실행: https://semicolonxss.github.io/Formwheel_Decode/
- 프로젝트 목록: https://semicolonxss.github.io/Formwheel/
- 진행 상태: https://semicolonxss.github.io/Formwheel_Check/

## 사용

브라우저에서 실행 링크를 여세요. 화면에 표시된 설명과 버튼으로 진행합니다. 온라인 기능은 Firebase 연결이 필요하며, 방 게임은 같은 코드로 참가합니다. 로컬 저장은 현재 브라우저에만 남습니다.

## 2026-10-08 개선

한국어·이모지·제어문자 왕복과 잘못된 UTF-8/진수 입력 테스트를 제공합니다. 잘못된 Base32 길이 및 잔여 비트를 거부합니다.

## 개발 및 검증

정적 HTML/JavaScript 프로젝트입니다. HTTP 서버로 제공하세요. Firebase 운영 설정·Rules는 이 저장소의 화면 파일만 배포해서 바뀌지 않습니다.

```sh
node scripts/check-syntax.cjs
node tests/regression.test.cjs
```

첫 검사는 JavaScript 구문과 상대경로 파일 존재를 확인합니다. 모든 앱의 실제 멀티플레이와 운영 권한을 보증하는 검사는 아닙니다.

## 데이터 및 운영 보안

공통 안내: https://semicolonxss.github.io/Formwheel/privacy.html

닉네임·답안·점수·채팅 등이 서버에 저장될 수 있습니다. 새 보안 스키마와 서버 코드는 [Formwheel/firebase-security](https://github.com/SemicolonXSS/Formwheel/tree/main/firebase-security)에 준비했습니다. 현재 운영 적용 및 기존 경로 전환이 완료되었다고 가정하지 마세요. 계정/제공자 설정, 서버 보안 검증이 필요한 항목은 Check에서 별도로 남겨둡니다.

화면 마크업은 `index.html`, 앱별 스타일과 실행 코드는 `assets/`에 분리했습니다. 공통 UI는 Formwheel 저장소의 `shared/`를 사용합니다.

## 2026-12-27 모스 변환 검증

영문(A–Z), É, 숫자, ITU-R M.1677-1의 지원 문장부호를 사용합니다. 대소문자는 대문자로 복원하며 탭·줄바꿈은 공백으로 변환됩니다. 점/선 토큰은 공백으로 구분하고, 단어 구분에는 `/`를 사용합니다. 실제 슬래시 문자는 `-..-.`입니다. 지원하지 않는 문자나 잘못된 부호는 원래 입력을 유지하고 오류로 표시하며, 자동 감지 후보에서도 제거합니다. 전문 통신 절차용 신호는 지원하지 않습니다.

참고: [ITU-R M.1677-1 International Morse code](https://www.itu.int/rec/R-REC-M.1677-1-200910-I).

추가 격리 회귀 검증:
```sh
node --test tests/morse-validation.test.cjs
node tests/morse-validation.browser.cjs
```
브라우저 검사는 Playwright Chromium 설치가 필요합니다. 실제 입력창, 변환/자동 인식 및 Tool 통합 iframe 화면을 로컬 fixture에서 검사하며 Firebase 및 외부 요청은 차단합니다.
