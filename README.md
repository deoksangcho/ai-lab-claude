# AI 실습 스튜디오

> 강의 실습 파트를 한 화면에서 편하게 따라갈 수 있는 정적 사이트.
> 한 번 클릭으로 프롬프트를 복사하고, 해당 챕터에 맞는 Gemini / NotebookLM 새 탭을 동시에 엽니다.

## 핵심 동작

각 챕터의 큰 버튼 하나를 누르면:
1. 프롬프트가 클립보드에 **자동 복사**
2. 동시에 **Gemini 또는 NotebookLM 새 탭이 열림**
3. 수강생은 새 탭에서 `Ctrl+V`만 누르면 끝

## 로컬에서 실행하기

```bash
python -m http.server 8000
```
브라우저로 `http://localhost:8000` 접속.

> `index.html`을 `file://`로 직접 열면 `fetch()`가 막혀서 챕터 목록이 안 보입니다. 반드시 위처럼 로컬 서버를 띄워 주세요.

## 강의 정보 한 곳에서 바꾸기

다른 강의에서 재사용할 때는 **`assets/site-config.js` 한 파일만 편집**하면 헤더·푸터·`<title>`이 자동으로 갱신됩니다.

```js
window.SITE_CONFIG = {
  programTitle: "수원역량강화",            // 헤더 큰 글씨 1줄
  appSubtitle: "AI 실습 스튜디오",          // 헤더 큰 글씨 2줄
  date: "2026.05.18",                      // 헤더 우상단 1줄
  weekday: "月",                            // 헤더 우상단 2줄 (요일/회차 등, 비워도 됨)
  lectureFile: "AI 역량강화 일반.pdf",      // 홈에 다운로드 버튼으로 자동 노출 ("" 로 두면 숨김)
  lectureLabel: "강의안 PDF 다운받기",
  footerNote: ""                            // 푸터 좌측 텍스트 (빈 칸 가능)
};
```

각 챕터의 `<title>` 태그에는 강의명을 적지 않습니다. JS가 `programTitle appSubtitle`을 suffix로 자동 부착합니다.

## 챕터 추가하는 법

자세한 절차는 [CLAUDE.md](CLAUDE.md). 요약하면:

1. `chapters/` 안의 챕터 HTML 하나를 복사해서 새 슬러그로 저장
2. 내부의 챕터 번호·제목·프롬프트·결과 예시·트러블슈팅만 갈아끼움
3. `data/chapters.json`에 항목 추가
4. 챕터 네비게이션 prev/next 갱신

## 폴더 구조

```
.
├── index.html                  # 챕터 목록 (홈)
├── assets/
│   ├── site-config.js          # ★ 강의별로 편집하는 한 파일
│   ├── style.css               # 공통 스타일
│   └── chapter.js              # 복사 + 새 창 열기, 진행도 저장, site-config 주입
├── chapters/
│   ├── 01-custom-settings.html
│   ├── 02-prompt-making.html
│   ├── …
│   └── 11-facility.html
├── data/
│   └── chapters.json           # 챕터 목록·순서
├── AI 역량강화 일반.pdf         # 강의안 (Git에도 같이 올라감)
├── CLAUDE.md                   # Claude Code 작업 지침
├── README.md                   # 이 파일
└── vercel.json
```

## GitHub에 올리기

이 프로젝트는 강의안 PDF·이미지·예시 자료까지 같은 저장소에 같이 올려 배포한다는 전제로 구성돼 있습니다.

```bash
git init
git add .
git commit -m "init: AI 실습 스튜디오"
git branch -M main
git remote add origin <YOUR_REPO_URL>
git push -u origin main
```

용량 큰 PDF·이미지를 보관하려면 GitHub LFS를 고려하세요. 그 외의 자료(이미지, 샘플 엑셀 등)는 `chapters/` 또는 별도 폴더에 그대로 넣으면 됩니다 — JS·CSS가 정적이라 빌드 단계 없이 그대로 호스팅됩니다.

### Vercel 배포

```bash
npm i -g vercel
vercel
```

또는 GitHub에 푸시한 뒤 [vercel.com](https://vercel.com)에서 import.

### GitHub Pages 배포

`Settings → Pages → Source` 에서 `main` 브랜치의 `/` 폴더를 지정하면 끝.

## 디자인 톤

차분한 종이결 에디토리얼 + 잉크 + 도장 적색. 보라 그라데이션이나 시스템 폰트(Inter, Roboto) 같은 제네릭 AI 디자인은 의도적으로 피했습니다. 자세한 가이드는 [CLAUDE.md](CLAUDE.md) 참고.
