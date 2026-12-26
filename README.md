# 🔍 위작 감별사 (Forgery Museum)

적외선, 자외선, 돋보기, 비스듬한 빛으로 그림의 숨은 층을 비춰 보고 진품과 위작을 가려내는 관찰·추리 게임입니다. API 키 없이 끝까지 플레이할 수 있습니다.

**바로 플레이:** https://djai32521.github.io/Forgery_Museum/
**데모 모드(AI 감정사와 화가 대화를 사전 준비된 예시로 체험):** https://djai32521.github.io/Forgery_Museum/?demo

![위작 감별사 게임 화면](docs/game_ko.png)

> 화가, 그림, 미술관, 인물은 모두 지어낸 것입니다. 그림은 외부 이미지 없이 코드가 붓질을 쌓아 그립니다.

## 주요 기능

| 기능 | 설명 |
|---|---|
| 🔦 다섯 가지 도구 | 돋보기, 적외선, 자외선, 뒷면, 비스듬한 빛. 렌즈를 대는 곳만 다른 층이 드러납니다 |
| ⏱️ 감정 시간 | 시간은 도구를 비추는 동안에만 흐르고, 도구마다 빠르기가 다릅니다. 무엇을 먼저 볼지 골라야 합니다 |
| 🗂️ 증거판과 근거 | 단서를 사진으로 채집하고 진품·위작·판정 보류를 내립니다. 가장 확실한 근거까지 맞혀야 만점입니다 |
| 🎭 위작 수법 여덟 가지 | 시대에 없던 밑그림과 안료, 나중에 쓴 서명, 그려 넣은 균열, 베낀 밑선, 뒤집힌 빗금, 라벨과 스테이플 |
| 🪤 함정 아홉 가지 | 복원 자국, 다시 쓴 캔버스, 다시 고정한 못처럼 수상해 보이지만 위작의 증거는 아닌 흔적 |
| 🦋 사건 여덟 건과 결말 | 위작마다 숨은 나방 표시를 모아 위작범을 지목합니다. 다시 하면 정답이 바뀔 수 있습니다 |
| 🔨 무한 경매 | 끝없이 바뀌는 그림. 세 번 틀리면 끝나고 최고 기록이 남습니다 |
| 🤖 AI 감정사 | 키가 있으면 Gemini가 층 이미지 다섯 장을 보고 판정과 의심스러운 곳을 답합니다. 가상의 화가와 대화도 할 수 있습니다 |

## 플레이 방법

1. **첫 감정 시작**을 누르고 그림 위를 문질러 적외선으로 밑그림을 봅니다.
2. 수상한 곳에 렌즈 가운데를 맞추고 채집합니다. 아무것도 없는 곳을 채집하면 3초를 잃습니다.
3. 왼쪽 사건 파일의 제작 연도, 화가의 손, 복원 기록과 견주어 봅니다.
4. **판정하기**에서 답과 결정적 근거 하나를 고릅니다.

| 조작 | 마우스 | 터치 | 키보드 |
|---|---|---|---|
| 렌즈 이동 | 그림 위에서 움직이기 | 그림을 문지르기(렌즈가 손가락 위에 뜸) | 방향키 |
| 증거 채집 | 클릭 | 증거 채집 버튼 | Space |
| 도구 바꾸기 | 도구 버튼 | 도구 버튼 | 1~5 |
| 판정하기 | 버튼 | 버튼 | Enter |

별 세 개: 판정 정확 / 근거까지 정확 / 시간 35% 이상 남김.

## 감정 원리와 출처

| 게임 속 규칙 | 참고한 공개 자료 |
|---|---|
| 적외선은 물감 아래 밑그림을, 자외선은 바니시와 덧칠을, 비스듬한 빛은 표면의 높낮이를 보여 준다 | [캐나다 보존연구소(CCI) Notes: 회화 조사 기법](https://www.canada.ca/en/conservation-institute/services/conservation-preservation-publications/canadian-conservation-institute-notes/condition-reporting-paintings-examination-techniques.html) |
| 자유롭게 고쳐 그린 밑그림은 베낀 그림이 아니라는 근거가 된다 | [내셔널 갤러리(런던): 적외선 조사](https://nationalgallery.org.uk/research/research-resources/studying-raphael/studying-raphael-infrared-examination) |
| 아연백은 1834년에 수채 물감으로 상품화됐고 유화용은 1840년대에 자리 잡았다 | [WebExhibits: Zinc white](https://webexhibits.org/pigments/indiv/history/zincwhite.html) |
| 캔버스 고정이 못에서 스테이플로 바뀐 것은 1940년대 이후다. 라벨은 그림의 이력을 알려 준다 | [Christie's: 그림 뒷면 보는 법](https://www.christies.com.cn/features/what-to-look-for-on-the-back-of-a-painting-12542-3.aspx) |
| 왼손잡이와 오른손잡이의 빗금은 대개 방향이 다르다 | [Getty: One Way to Spot a Forgery](https://www.getty.edu/news/renaissance-left-handed-drawing-Leonardo-da-Vinci-forgery) |
| 진짜 균열과 만든 균열은 모양이 다를 수 있다 | [균열 형태 연구(2022)](https://pmc.ncbi.nlm.nih.gov/articles/PMC9333328/) |

**게임용 단순화:** 실제 감정은 한 가지 단서로 결론을 내리지 않습니다. 여러 조사와 성분 분석, 소장 기록을 함께 봅니다. 게임에서는 단서 하나를 '결정적 근거'로 정했고, 층의 색과 밝기, 균열 모양, 조사에 드는 시간, 맞춤표는 놀이에 맞게 만들었습니다. 이 게임으로 실제 작품을 감정할 수 없습니다.

## Gemini API 키 (선택)

[Google AI Studio](https://aistudio.google.com/apikey)에서 키를 만들어 앱의 **API 키** 창에 붙여 넣습니다. 키는 이 브라우저의 localStorage에만 저장되고 Google Gemini API로만 전송됩니다. 기본 모델은 `gemini-4-neon`이며 창에서 바꿀 수 있습니다.

## 로컬 실행

```bash
git clone https://github.com/djai32521/Forgery_Museum.git
cd Forgery_Museum
npx serve .        # 또는 python -m http.server 8080
```

## 파일 구조

```
index.html   화면 구조와 메타 정보
paint.js     장면 여섯 개와 붓질 엔진(색 + 물감 두께)
layers.js    균열·서명·자외선 마스크·적외선 밑그림·뒷면, 단서의 자리
gl.js        렌즈 셰이더: 도구마다 다른 빛 계산, 증거 사진 찍기
logic.js     화가, 사건, 단서의 뜻, 채점, 경매 생성, 용의자
app.js       화면 흐름, 입력, 판정, AI 감정사, 화가와 대화
core.js      공통: 언어, Gemini REST 호출, 키 대화상자, WebAudio 효과음
i18n.js      한국어/영어 문구
styles.css   화면 모양(데스크톱, 세로·가로 휴대폰)
```

## 라이선스

MIT. 외부 라이브러리는 없고, 제목 글꼴 Gowun Batang(SIL OFL)만 Google Fonts에서 불러옵니다.

---

**Forgery Museum** is an observation and deduction game. Move infrared, ultraviolet, raking light and a loupe over a painting to reveal its hidden layers, collect evidence, and decide whether it is genuine, a fake, or impossible to tell. Every painter and picture is invented and painted by code. Eight cases with an ending, plus an endless auction. Works without an API key; with one, Gemini gives a second opinion from the same five layers. Korean and English. Methods are simplified for play and cannot authenticate real art.
