# 방학 계획표 만들기

초등학생이 겨울방학 생활계획표를 만들고, 흑백 색칠 도안(A4 세로 1쪽 PDF)으로 인쇄하는 웹앱입니다. 설치, 로그인, 서버가 필요 없습니다.

## 실행

- 바로 써 보기: `index.html`을 크롬으로 엽니다.
- 학생과 함께 쓰기: 이 폴더 **안의 모든 내용**을 GitHub 저장소에 올리고 Settings → Pages에서 `main` / `/(root)`를 고릅니다.
- 자세한 방법: `docs/guide.pdf`

## 폴더

| 위치 | 내용 |
|---|---|
| `js/core.js` | 벡터 경로 계산, 그림 도구, SVG 출력 |
| `js/stickers/` | 스티커 221종(분류별 파일) |
| `js/text.js`, `js/fonts/` | 글자 배치와 글꼴 윤곽선 데이터 |
| `js/clock.js`, `js/memo.js` | 24시간 생활계획표, 작성 항목·이름표·손그림 |
| `js/forms.js` | 동그라미가 아닌 계획표 9가지(줄, 연필, 아파트, 다이어리, 메모지, 길, 기차, 일주일, 달력) |
| `js/shapes.js`, `js/character.js` | 상자·도형·테두리·배경, 캐릭터 조합 |
| `js/templates.js` | 도안 22종 |
| `js/output.js` | PDF·PNG·인쇄 |
| `js/editor.js`, `panels.js`, `inspector.js`, `store.js`, `app.js` | 편집기, 메뉴, 저장 |

빌드 과정이 없어 파일을 고치면 바로 반영됩니다. 여름방학 등 다른 활동으로 넓히려면 `templates.js`에 도안을, `stickers/`에 그림을 더하면 됩니다. 편집기와 출력 코드는 그대로 쓸 수 있습니다.

## 학년

주소 뒤에 `?grade=1`부터 `?grade=6`까지 붙이면 그 학년에 맞는 도안으로 열립니다.

## 라이선스

외부 자바스크립트 라이브러리는 쓰지 않습니다. 스티커와 도안은 이 프로젝트에서 직접 그렸습니다.

글꼴은 모두 SIL Open Font License 1.1이며 전문은 `LICENSES/`에 있습니다. 도안용 글꼴은 필요한 글자만 골라 윤곽선 데이터(`js/fonts/*.js`)로 바꾸었고, 화면에서는 원래 이름 대신 쉬운 이름을 씁니다.

| 앱 안 이름 | 원본 글꼴 | 만든 곳 |
|---|---|---|
| 둥근 | 나눔스퀘어라운드 ExtraBold | 네이버 |
| 한빛 | KCC한빛체 | 한국저작권위원회 |
| 손글씨 | 나눔손글씨 하나손글씨 | 네이버 |
| 몽글 | 학교안심 몽글몽글 | KERIS |
| 맑은 | 학교안심 맑은날 | KERIS |
| 지우개 | 학교안심 지우개 | KERIS |
| 꾸러기 | 학교안심 꾸러기 | KERIS |
| 게임 | Galmuri11 Bold | quiple (Lee Minseo) |
| (드문 글자) | LINE Seed KR Bold | LY Corporation |

화면 메뉴 글꼴: Pretendard
