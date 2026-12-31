# 바둑

브라우저에서 두는 바둑입니다. 수읽기는 KataGo 신경망을 직접 만든 WebAssembly 엔진으로 기기 안에서 합니다. 서버가 필요 없습니다.

- 컴퓨터 10단계, 한 기기로 둘이 두기, 주소를 보내 둘이 두기 / 9, 13, 19줄 / 접바둑, 초읽기 / 한국식, 중국식 계가
- 훈수, 추천 수와 까닭, 형세 보기, 복기 분석, 기보함(SGF)
- 곁에서 가르치기(`web/coach.js`): 컴퓨터가 통과하면 끝났는지 안내, 큰 실수 알림과 무르기, 내 대국의 실수로 만든 문제, 오늘의 다섯 문제, 알맞은 단계 권하기
- 강의 140강(유단자 과정과 명국 해설 포함), 문제집, 정석과 포석 사전, 용어 사전
- 한국어, 영어, 일본어, 중국어(간체): 메뉴, 안내 글, 강의, 문제, 사전까지 모두 바뀝니다. 처음에는 기기의 언어를 따르고 옵션에서 바꿀 수 있습니다.
- 휴대폰 세로와 가로, 태블릿 세로와 가로, 컴퓨터마다 배치가 다릅니다(`web/page.html`의 배치 부분).

## 구성

- `docs/`: 완성본. GitHub Pages에서 `docs` 폴더를 고르면 됩니다.
- `web/`: 화면(`page.html`), 대국(`app.js`), 규칙과 수의 이름(`rules.js`), 엔진 연결과 난이도(`brain.js`), 강의(`learn.js`), 기보(`sgf.js`), 주소로 두기(`together.js`, `net.js`)
- `web/lang.js`: 말 바꾸기. 한국어 글이 열쇠이고 화면 글은 `web/lang/*.js`, 강의는 `course/lang/*.json`에서 찾습니다. 글을 고치거나 더하면 `node tools/uikeys.js`와 `node tools/strings.js`로 빠진 번역을 확인합니다.
- `engine/`: 엔진. `nn.h` 신경망 추론, `engine.c` 탐색과 셈, `solve.h` 사활과 돌 잡기 풀이기. `sh build.sh`로 빌드합니다(clang, wasm-ld). `net.bin`은 `pack_net.py`로 줄인 신경망입니다.
- `course/course.txt`: 강의 원고. `node course/build_course.js`가 글에 적힌 답과 수순을 규칙과 풀이기로 검사합니다.
- `course/more.txt`, `dan.txt`(유단자 과정), `games.txt`(명국 해설): 덧붙인 강의 원고, `terms.txt`: 용어 사전, `games.json`: 명국의 수순(수만 담고 다른 사람의 해설은 넣지 않음). `tools/demo.js`: 시범 대국, `tools/tree.js`: 정석 갈래
- `tools/gen.c`, `gen.js`: 긴 사활 짓기. `tools/mine19.js`: 프로 대국에서 19줄 문제 뽑기. `tools/games.js`, `review.js`: 명국 묶기와 엔진 훑기
- `tools/`: 문제 뽑기(`mine.js`, `mine2.js`, `pack.js`), 정석 확인(`joseki.js`). `python3 build.py`: 합치기

'다음 한 수', '끝내기', 정석 사전의 이어지는 수순은 엔진의 판단입니다. 나머지 문제는 풀이기가 정해진 범위 안에서 모든 수를 읽어 답이 하나임을 확인했습니다.

## 시험

`node test/engine.js`, `node test/levels.js 20`, `node tools/play.js`(모든 풀이 문제를 끝까지 두어 봄), `python3 test/coach.py`(통과 안내, 실수 알림, 내 실수 문제, 오늘의 문제), `python3 test/ui.py`, `python3 test/shapes.py`, `python3 test/learn.py`, `python3 test/lang.py`(말마다 모든 화면에 옮기지 않은 글이 없는지), `python3 test/together.py`(먼저 `node test/fake_broker.js`)

## 라이선스

MIT. 신경망은 [KataGo](https://github.com/lightvector/KataGo) g170 b6c96(https://katagoarchive.org)입니다. QR 코드는 Kazuhiko Arase의 qrcode-generator(MIT), 서명은 Paul Miller의 noble-secp256k1(MIT)을 씁니다.
