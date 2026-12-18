# 내 세컨브레인 (3판)

AI가 메일 · 일정 · 메신저 · 드라이브 · 깃헙 · 파일을 내 컴퓨터 폴더 한곳에 정리하고, 대시보드로 보여 줍니다. Mac과 Windows에서, Claude · ChatGPT 앱(Codex) · Hermes · Antigravity로 씁니다. 여러 AI를 함께 써도 됩니다.

- 메일 · 일정 받기와 매일 예약은 AI 하나(**수집 AI**)가 맡습니다.
- 다른 AI는 같은 폴더를 열어 찾기 · 세컨브레인에 넣기 · 파일 정리 · 점검을 합니다.

> ## AI 도구에서 여는 폴더는 `brain`이 아니라 그 위의 **작업폴더**입니다
>
> ```
> 내 작업폴더/            ← 새 대화를 열 때마다 이 폴더를 고릅니다
> ├─ AGENTS.md           무엇이 어디 있는지 적은 AI 지침(모든 AI가 함께 읽음)
> ├─ brain/              세컨브레인
> │  ├─ 목록.yaml        프로젝트(요약 포함)와 고객
> │  ├─ 파일속성.jsonl   PDF · 엑셀 · 그림의 속성
> │  ├─ 파일/            내가 넣는 파일, 확정한 문서, 나에 대한 문서, 결정.md(분류 규칙)
> │  ├─ 외부데이터/      메일 · 일정 · 메신저 · 저장소 요약
> │  └─ 설정/            커넥터, 주기, 한도, 내가 고친 값. 도구/ 안에 찾기 도구와 대시보드
> └─ output/             작업 중인 결과물
> ```
>
> Windows는 OneDrive로 동기화되는 문서 · 바탕 화면 폴더를 피해 `C:\Users\<이름>\작업폴더`처럼 만듭니다. 동기화 중에 파일이 잠기거나 사본이 생깁니다.

## 설치

### 1. 수집 AI 고르기

메일 · 캘린더 커넥터를 연결해 둔 AI, 예약 기능이 있는 데스크톱 앱이 있는 AI를 고릅니다. 설정은 이 AI에서 합니다.

| 수집 AI | 예약이 도는 조건 |
|---|---|
| Claude 데스크톱 앱(Code 탭 또는 Cowork) | 앱을 켜 두고 컴퓨터가 깨어 있을 때 |
| ChatGPT 데스크톱 앱(Codex) | 앱을 켜 두고 컴퓨터가 깨어 있을 때 |
| Hermes | 게이트웨이가 켜져 있고 컴퓨터가 깨어 있을 때. `hermes-guide.md`를 봅니다 |
| Antigravity 앱 | 앱의 자동화. 앱을 켜 둬야 하는지, Windows에서 도는지는 아직 확인하지 못했습니다 |

ChatGPT 웹 · 모바일은 내 컴퓨터의 폴더를 읽지 못해 쓸 수 없습니다.

### 2. 스킬 넣고 설정 시작

스킬은 네 개이고 저장소도 하나씩입니다. **네 폴더가 같은 스킬 폴더 안에 나란히 있어야** 합니다.

| 저장소 | 하는 일 |
|---|---|
| [my-brain-setup](https://github.com/chatdaeri/my-brain-setup) | 처음 만들기, 대시보드(mav) |
| [my-brain-daily](https://github.com/chatdaeri/my-brain-daily) | 매일 정리 |
| [my-brain-find](https://github.com/chatdaeri/my-brain-find) | 찾기 |
| [my-brain-check](https://github.com/chatdaeri/my-brain-check) | 매주 점검 |

**Claude 앱의 Code 탭 · Claude Code · ChatGPT 앱(Codex) · Antigravity**: 그 AI에서 작업폴더를 엽니다(ChatGPT 앱은 로컬 프로젝트로). 폴더가 없으면 새로 만들어 고릅니다. 아래 글을 붙여 넣고, 묻는 말에 답합니다. 인터뷰까지 30분~1시간쯤 걸립니다.

```text
아래 GitHub 저장소 4개로 세컨브레인을 만들어 줘. 이 대화에서 대시보드까지 끝내 줘.

https://github.com/chatdaeri/my-brain-setup
https://github.com/chatdaeri/my-brain-daily
https://github.com/chatdaeri/my-brain-find
https://github.com/chatdaeri/my-brain-check

1. 네 저장소를 읽고, 스킬이 무엇을 읽고 · 쓰고 · 실행하는지 3줄로 알려 줘. 이상한 점이 있으면 멈추고 말해 줘.
2. 저장소 이름 그대로 폴더 4개를 스킬 폴더에 나란히 넣어 줘. 스킬 폴더는 Claude면 ~/.claude/skills/, ChatGPT 앱(Codex)이나 Antigravity면 ~/.agents/skills/야. git clone으로 받고, git이 없으면 ZIP으로 받아 폴더 이름 끝의 -main을 떼 줘. 같은 이름이 있으면 덮지 말고 먼저 물어봐 줘.
3. my-brain-setup의 SKILL.md를 읽고 준비와 1단계부터 8단계까지 이어서 해 줘.
```

Windows에서 `~`는 `C:\Users\<이름>`입니다.

터미널에서 직접 받으려면(Claude Code 예):

```bash
mkdir -p ~/.claude/skills && cd ~/.claude/skills
for s in setup daily find check; do git clone https://github.com/chatdaeri/my-brain-$s; done
```

**Claude 앱의 Cowork**: Cowork는 내 컴퓨터의 스킬 폴더를 읽지 않습니다. 같은 앱의 Code 탭에서 하는 편이 쉽습니다. Cowork에서 쓰려면:

1. 저장소 네 개를 각각 Code → Download ZIP으로 받아 풀고, 폴더 이름 끝의 `-main`을 뗍니다.
2. 폴더를 하나씩 다시 zip으로 묶어 Claude 설정 → Capabilities(기능) → Skills에 올립니다.
3. Cowork에서 작업폴더를 고르고 "세컨브레인 만들어줘"라고 말합니다.
4. Cowork는 명령을 내 컴퓨터가 아닌 곳에서 돌립니다. 그래서 찾기 도구와 대시보드는 설정 중에 안내하는 명령으로 한 번 따로 깝니다.

**Hermes**: [hermes-guide.md](hermes-guide.md)의 순서를 따릅니다.

### 필요한 것

- 쓰는 AI의 데스크톱 앱과 유료 요금제. Claude는 Pro 이상입니다.
- Node.js LTS(무료, https://nodejs.org). 대시보드를 켜고 찾기를 빠르게 합니다. 설정을 시작할 때 설치를 안내합니다.
- 대시보드의 새로고침 · 스킬 단추를 쓰려면 이 컴퓨터의 Claude Code나 Codex 프로그램에 한 번 따로 로그인합니다. 데스크톱 앱의 로그인은 넘어가지 않습니다. 방법은 아래 "대시보드" 절에 있습니다.
- 수집 AI에 연결한 메일 · 캘린더 커넥터. 메신저 · 구글드라이브는 쓰는 것만 연결합니다. 하나도 없으면 `brain/파일/`에 파일을 넣어 씁니다.
- 깃헙 저장소도 받으려면 GitHub CLI(무료, https://cli.github.com)를 설치하고 터미널(Windows는 PowerShell)에서 `gh auth login`으로 로그인합니다. AI 설정의 GitHub 연결만으로는 커밋 · PR · 이슈를 읽지 못할 수 있습니다.

### 3. 다른 AI에도 넣기

설정이 끝날 때 쓰는 AI마다 스킬 자리를 알려 줍니다. 나중에 AI를 더하면 아무 AI에서나 "다른 AI에도 깔아줘"라고 말합니다.

| AI | 스킬 폴더 4개를 두는 자리 |
|---|---|
| Claude Code · Claude 앱의 Code 탭 | `~/.claude/skills/` |
| Claude 앱 Cowork · claude.ai | Claude 설정 → Capabilities → Skills에 스킬 폴더를 하나씩 zip으로 묶어 올림 |
| ChatGPT 앱(Codex) · Antigravity | `~/.agents/skills/`. ChatGPT Business 이상은 데스크톱 앱에 스킬 폴더를 묶은 zip을 올려 `@`로 불러도 됩니다 |
| Hermes | `<Hermes 폴더>/skills/my-brain/`. Hermes 폴더는 Mac `~/.hermes`, Windows `%LOCALAPPDATA%\hermes`입니다 |

스킬을 넣지 않은 AI도 작업폴더를 열면 `AGENTS.md`를 읽고 찾기 도구로 찾습니다.

## 매일 쓰는 법

새 대화를 열고 같은 작업폴더를 고른 뒤 말합니다.

| 스킬 | 부르는 말 | 하는 일 | 어느 AI |
|---|---|---|---|
| `my-brain-find` | ○○ 어떻게 됐어? · ○○ 자료 찾아줘 | 문서와 파일을 한 번에 찾아 근거와 함께 답함 | 모두 |
| `my-brain-daily` | 이거 세컨브레인에 넣어줘 | 대화 내용 · 메모를 `brain/파일/`에 문서로 넣음 | 모두 |
| `my-brain-daily` | 오늘 정리해줘 | 새 메일 · 일정 · 메신저 · 저장소를 요약하고, 새 파일에 속성을 붙이고, 프로젝트 요약을 다시 씀 | 수집 AI. 다른 AI는 새 파일과 요약만 함 |
| `my-brain-daily` | 새 파일 정리해줘 | `brain/파일/`에 넣은 파일에만 속성을 붙임 | 모두 |
| `my-brain-daily` | 결정 추가해줘: ○○는 □□ | 결정 문서에 규칙을 한 줄 더하고, 쌓인 자료에도 바로 적용함. 다음부터 확인 없이 분류함 | 모두 |
| `my-brain-daily` | 정리할 것에도 규칙 적용해줘 | 쌓여 있는 자료 중 규칙에 맞는 것을 한 번에 확정함 | 모두 |
| `my-brain-check` | 이번 주 점검해줘 | 빠지거나 어긋난 것을 찾아 점수를 매기고 고침. 예약이 돌지 않았는지도 봄 | 모두 |
| `my-brain-setup` | 대시보드 열어줘 · 대시보드 꺼줘 | 브라우저로 보는 대시보드를 켜고 끔 | 내 컴퓨터에서 명령을 쓰는 AI |
| `my-brain-setup` | 수집 AI 바꿔줘 | 메일 · 일정 받기와 예약을 다른 AI로 옮김. 옮길 AI에서 말함 | 새 수집 AI |
| `my-brain-setup` | 인터뷰 다시 하자 · 커넥터 다시 찾아줘 · 감시할 곳 바꿔줘 · 정리 주기 바꿔줘 · 도구 다시 깔아줘 | 처음 정한 것을 바꿈 | 커넥터 · 주기는 수집 AI |

파일은 `brain/파일/`에 넣습니다. 넣은 자리에 그대로 있습니다.

## 여러 AI를 함께 쓸 때

- 메일 · 일정은 수집 AI만 받습니다. 다른 AI에 같은 커넥터가 있어도 받지 않습니다. 같은 메일을 두 번 받거나 다른 계정의 메일이 섞이는 것을 막기 위해서입니다.
- 한 AI가 정리하는 동안(`brain/설정/정리중.json`) 다른 AI는 찾기만 하고 파일을 고치지 않습니다.
- 지침은 `AGENTS.md` 하나에 둡니다. Claude · ChatGPT 앱(Codex) · Hermes · Antigravity가 모두 이 파일을 읽습니다.

## 이미 쓰던 폴더에 만들 때

- 있던 파일은 건드리지 않고 `AGENTS.md` · `brain/` · `output/`만 더합니다.
- `AGENTS.md`가 이미 있으면 덮지 않고, 맨 아래에 덧붙여도 되는지 묻습니다.
- `CLAUDE.md`가 있으면 Claude는 그것만 읽고 `AGENTS.md`를 읽지 않습니다. 설정 스킬이 `CLAUDE.md`의 내용을 `AGENTS.md`로 옮긴 안을 보여 주고, 좋다고 하면 옮깁니다. 그다음 `CLAUDE.md`를 직접 휴지통으로 옮겨 주세요.
  - Codex · Hermes의 `AGENTS.override.md`, Hermes의 `.hermes.md` · `HERMES.md`도 같은 식으로 옮깁니다.
  - 위 폴더에 있는 `CLAUDE.md`는 다른 폴더에서도 쓰이므로, 옮길지 Claude Code의 "Project instructions" 설정을 둘 다 읽기로 바꿀지 고르게 합니다.
- Claude Code는 2.1.277 판부터 `AGENTS.md`를 읽습니다. 그보다 낮으면 업데이트합니다.

## 자동 정리

**수집 AI의 앱이 켜져 있고 컴퓨터가 깨어 있을 때만** 돕니다. 놓친 동안 온 것은 다음 정리 때 받습니다. 예약이 정리 주기보다 2시간 넘게 늦으면 대시보드의 루틴 칸에 빨간 경고가 뜹니다.

| 주기 | 어울리는 1회 한도 | 한 번에 여는 글 | 한 번에 쓰는 문서 |
|---|---|---|---|
| **매일(추천)** | 넉넉히 | 100 | 60 |
| 4시간마다 | 보통 | 50 | 30 |
| 매시간 | 가볍게 | 25 | 15 |

- 한도를 넘은 것은 다음 정리가 이어서 합니다.
- 자주 돌수록 AI 사용량이 늘어납니다. 메일은 라벨(Gmail)이나 폴더(Outlook)로 좁히는 편이 좋습니다.
- 드라이브와 깃헙은 고른 폴더와 저장소만 봅니다. 여러 프로젝트가 섞인 폴더는 자료마다 내용을 보고 나눕니다. 드라이브는 추가 · 변경 · 삭제된 파일을, 깃헙은 새 커밋 · PR · 이슈를 정리합니다.
- 예약 지시는 `작업폴더의 AGENTS.md를 먼저 읽고, 오늘 정리해줘`입니다. 예약으로 도는 작업은 지침 파일을 저절로 읽지 않을 때가 있어 지시에 적습니다.
- Windows는 설정 → 시스템 → 전원에서 절전 모드로 전환을 "안 함"으로 둡니다.
- 클라우드에서 도는 예약(Claude 루틴, ChatGPT 예약 작업 등)은 내 폴더를 쓰지 못해 쓰지 않습니다.

## 대시보드

내 컴퓨터에서만 열리는 웹 화면입니다. 설정 마지막 단계에서 켜지고 브라우저로 열립니다. 어떤 AI를 쓰든 같습니다. 설정할 때 작업폴더의 `brain/설정/도구/`(화면 `index.html` + 서버 `server.mjs`)에 깔립니다.

- 다시 열 때: AI에게 "대시보드 열어줘"라고 말하거나, 터미널에서 `node "<작업폴더>/brain/설정/도구/server.mjs"`를 실행합니다. 컴퓨터를 다시 켜면 다시 열어야 합니다.
- 끌 때: 같은 명령 끝에 `stop`을 붙입니다.
- 주소(`http://127.0.0.1:4517/`)는 이 컴퓨터에서만 열립니다. 서버는 작업폴더만 고치고, 스킬 · 예약 작업 목록은 읽기만 합니다.
- 새로고침은 화면을 다시 읽고 새 파일의 속성만 채웁니다. 메일과 일정은 받지 않습니다.
- 새 파일 채우기 · 요약 다시 쓰기 · 스킬 단추는 이 컴퓨터의 Claude Code · Codex · Hermes 가운데 하나로 돕니다. `~/.my-brain.json`의 `"AI"`에 적힌 것을 먼저 쓰고, 없으면 있는 것을 씁니다. 셋 다 없으면 AI 대화창에 붙여 넣을 말을 보여 줍니다. 이때 커넥터는 쓰지 않습니다.
- Claude Code로 돌 때 새 파일 채우기는 빠른 Haiku, 요약 다시 쓰기는 Sonnet, 스킬 단추는 내 기본 모델을 씁니다.

### 단추를 쓰려면 한 번 로그인

Claude 데스크톱 앱 · ChatGPT 앱에 로그인해 있어도, 대시보드가 부르는 Claude Code · Codex 프로그램은 따로 로그인해야 합니다. 이 컴퓨터에서 한 번만 하면 됩니다. 로그인 전에 단추를 누르면 대시보드가 이 방법을 띄웁니다.

1. PowerShell(Mac은 터미널)을 **새 창으로** 엽니다. 설치나 업데이트 전에 열어 둔 창에서는 되지 않습니다.
2. Claude Code는 `claude auth login`, Codex는 `codex login`을 실행합니다.
3. 브라우저가 열리면 데스크톱 앱과 같은 계정으로 로그인합니다.
4. 대시보드로 돌아와 다시 누릅니다.

"unknown command"가 나오면 `claude update`를 실행하고, 창을 닫았다가 새 창에서 다시 합니다.

## 새 판으로 바꿀 때

1. AI에게 "my-brain 스킬 4개를 git pull로 새 판으로 바꿔줘"라고 말합니다. ZIP으로 받았으면 다시 받아 폴더를 바꿉니다. 스킬을 넣은 자리가 여럿이면 자리마다 합니다.
2. 이어서 "도구 다시 깔아줘"라고 말합니다. 작업폴더의 찾기 도구와 대시보드가 바뀝니다.
3. 판은 스킬 제목의 `(3판)`과 같습니다. "이번 주 점검해줘"가 판이 다른 것을 알려 줍니다.

## 알아 둘 것

- 커넥터는 읽기만 합니다. 메일을 보내거나 일정을 고치지 않습니다.
- 받은 메일 · 일정 · 메신저 · 저장소 글은 요약과 링크만 저장합니다. 정리할 때 글은 쓰는 AI 모델로 보내집니다.
- 수집 AI에 연결된 계정의 자료를 받습니다. 다른 계정을 받으려면 커넥터를 그 계정으로 다시 연결합니다.
- 찾기는 내 컴퓨터의 작업폴더를 연 AI에서 됩니다. 휴대폰이나 웹 대화에서는 되지 않습니다.
- 찾기 도구(`brain/설정/도구/find.mjs`)는 읽기만 하고 인터넷에 연결하지 않습니다.
- `brain/설정/`을 지우면 내가 정한 값, 저장한 뷰, 받은 기록이 사라집니다.


