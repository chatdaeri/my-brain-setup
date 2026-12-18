# Hermes로 쓰기

Hermes Agent에서 세컨브레인을 만들고 매일 정리합니다. Hermes v0.22.3의 공식 문서(Working with Skills · Cron Troubleshooting · Windows Native)와 Google Workspace 공식 문서를 기준으로 썼습니다.

## 필요한 것

- Hermes Agent
  - Mac: 터미널에서 `curl -fsSL https://hermes-agent.nousresearch.com/install.sh | bash`를 실행한 뒤 `hermes setup`을 실행합니다.
  - Windows 10 · 11: PowerShell에서 `iex (irm https://raw.githubusercontent.com/NousResearch/hermes-agent/main/scripts/install.ps1)`을 실행합니다. 관리자 권한은 필요 없습니다. 설치 뒤 PowerShell 창을 새로 열고 `hermes setup`을 실행합니다.
- Node.js LTS(무료, https://nodejs.org): 대시보드와 찾기에 씁니다.

Hermes가 설정 · 스킬 · 예약을 두는 폴더(아래 "Hermes 폴더")는 Mac이 `~/.hermes`, Windows가 `%LOCALAPPDATA%\hermes`입니다. `hermes config path`가 알려 주는 파일이 든 폴더입니다.

## 1. 설치

1. 작업폴더를 만들고 그 안에서 Hermes를 엽니다. Windows는 OneDrive와 동기화되는 문서 · 바탕 화면 폴더를 피해 `C:\Users\<이름>\작업폴더`에 만듭니다.

   Mac:

   ```
   mkdir -p ~/작업폴더
   cd ~/작업폴더
   hermes
   ```

   Windows(PowerShell):

   ```
   mkdir $HOME\작업폴더
   cd $HOME\작업폴더
   hermes
   ```

2. 아래 글을 붙여 넣습니다.

   ```text
   아래 GitHub 저장소 4개로 세컨브레인을 만들 준비를 해 줘.

   https://github.com/chatdaeri/my-brain-setup
   https://github.com/chatdaeri/my-brain-daily
   https://github.com/chatdaeri/my-brain-find
   https://github.com/chatdaeri/my-brain-check

   1. 네 저장소를 읽고, 스킬이 무엇을 읽고 · 쓰고 · 실행하는지 3줄로 알려 줘. 이상한 점이 있으면 멈추고 말해 줘.
   2. hermes config path로 Hermes 폴더를 알아낸 뒤, 저장소 이름 그대로 폴더 4개를 그 안의 skills/my-brain/ 폴더에 나란히 넣어 줘. 같은 이름이 있으면 덮지 말고 먼저 물어봐 줘.
   ```

3. 끝나면 `/reset`으로 새 대화를 열고 `/my-brain-setup`을 입력합니다. 묻는 말에 답하면 메일 연결부터 대시보드까지 이어서 합니다.
   - 새로 넣은 스킬은 새 대화부터 보입니다.
   - Hermes는 스킬 설명의 앞부분만 보므로 처음에는 이름으로 부르는 편이 확실합니다.

## 2. 메일 · 캘린더 · 드라이브

설정할 때 연결된 것이 없으면 [hermes/google-connect.md](hermes/google-connect.md)의 순서를 안내합니다. Google이 운영하는 공식 MCP 서버에 읽기 권한으로만 연결합니다. 다른 서비스도 MCP 서버로 연결하면 같은 방식으로 찾습니다. 깃헙은 `gh`로 읽습니다.

## 3. 매일 쓰는 법

README의 "매일 쓰는 법"과 같습니다. 터미널에서 작업폴더로 들어가 `hermes`를 열고 말합니다. 스킬이 불리지 않으면 이름을 앞에 붙입니다: `/my-brain-daily 오늘 정리해줘`, `/my-brain-find 겨울 포스터 어떻게 됐어?`

## 4. 자동 정리

설정 마지막 단계에서 Hermes 예약 "세컨브레인 정리"를 만듭니다.

- 예약은 Hermes 게이트웨이(예약을 돌리는 상시 프로그램)가 켜져 있어야 돕니다. `hermes gateway install`을 한 번 실행하면 로그인할 때 함께 켜집니다. Windows에서는 작업 스케줄러에 "로그인할 때 시작"으로 등록됩니다.
- 컴퓨터가 잠자기에 들어가면 돌지 않습니다. 정리 시각에 컴퓨터가 켜져 있게 둡니다.
- 확인: `hermes cron list`, 지난 실행 기록: `hermes cron runs <번호>`

## 5. 대시보드

README의 "대시보드"와 같습니다. 설정할 때 작업폴더의 `brain/설정/도구/`에 깔리고, 여는 명령은 `node "<작업폴더>/brain/설정/도구/server.mjs"`입니다. Windows PowerShell 예: `node "$HOME\작업폴더\brain\설정\도구\server.mjs"`.

- 새 파일 채우기는 Hermes에 파일 · 터미널 도구만 주고 돌립니다. 메일 커넥터는 쓰지 않습니다.
- 스킬 단추는 Hermes의 평소 도구 설정대로 돌립니다.
- 확인 없이 도는 실행(`--yolo`)은 대시보드가 막습니다. Hermes가 위험한 명령 앞에서 확인을 기다리면 멈추고, 터미널에서 이어 갈 명령(`hermes --resume <번호>`)을 보여 줍니다.

## 막힐 때

| 보이는 것 | 할 일 |
|---|---|
| 대시보드의 "AI 모델에 닿지 못했습니다" | 인터넷 연결을 확인하고, `hermes`를 열어 아무 말이나 보내 답이 오는지 봅니다 |
| 예약이 돌지 않음 | `hermes gateway status`로 게이트웨이가 켜져 있는지 봅니다. 꺼져 있으면 `hermes gateway start` |
| Windows에서 `hermes`를 찾을 수 없음 | PowerShell 창을 새로 엽니다. 그래도 없으면 `& "$env:LOCALAPPDATA\hermes\bin\hermes.exe"`로 엽니다 |
