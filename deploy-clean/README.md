# AI Pixel Character Prototype

대학교 과제용 AI 이미지 생성 웹 프로토타입입니다. 캐릭터 이미지를 업로드하면 Netlify Functions를 통해 OpenAI 이미지 편집 API에 요청하고, 2D 픽셀 RPG 캐릭터 결과 이미지를 보여줍니다.

## 로컬 미리보기

API 없이 화면만 확인하려면 `index.html` 파일을 브라우저로 열면 됩니다.

AI 이미지 생성까지 로컬에서 테스트하려면 `.env.example`을 참고해서 `.env` 파일을 만들고 실행합니다.

```text
OPENAI_API_KEY=본인의 OpenAI API 키
PORT=3000
```

```bash
npm start
```

브라우저에서 `http://localhost:3000`을 엽니다.

## Netlify 배포

1. GitHub에 이 프로젝트 폴더 전체를 올립니다.
2. Netlify에서 `Import a Git repository`로 해당 저장소를 연결합니다.
3. Build settings를 아래처럼 둡니다.

```text
Build command: 비워두기
Publish directory: .
Functions directory: netlify/functions
```

4. Site settings 또는 Environment variables에서 아래 환경변수를 추가합니다.

```text
OPENAI_API_KEY=본인의 OpenAI API 키
```

5. 다시 Deploy를 실행합니다.

## 배포 확인

아래 주소를 브라우저에서 열어 확인합니다.

```text
https://프로젝트이름.netlify.app/.netlify/functions/generate-character
```

`POST 요청만 사용할 수 있습니다.`가 보이면 함수 배포가 된 상태입니다.

`404`가 보이면 HTML만 배포된 상태라서 Git 연결 또는 Netlify CLI 배포가 필요합니다.

`Netlify 환경변수 OPENAI_API_KEY...`가 보이면 함수는 배포됐지만 환경변수가 빠진 상태입니다.

## 메모

- API 키는 HTML에 넣지 않고 Netlify 환경변수로만 관리합니다.
- 특정 게임을 그대로 복제하지 않고, 원본 캐릭터를 바탕으로 한 독립적인 2D 픽셀 RPG 캐릭터화를 목표로 합니다.
