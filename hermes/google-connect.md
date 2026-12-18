# Hermes에 Gmail · Google 캘린더 · 드라이브 잇기 (읽기 전용)

Google이 직접 운영하는 MCP 서버(Gmail · Calendar · Drive)에 내 Google 클라이언트로 잇는다. 읽기 권한만 받고, 읽는 도구만 켠다.

근거: Google Workspace MCP 설정 안내(https://developers.google.com/workspace/guides/configure-mcp-servers), Hermes MCP 문서(Google-hosted servers, `oauth.client_id` · `tools.include`).

## 1. Google에서 클라이언트 만들기 (한 번)

1. 위 Google 안내에서 개인용 빠른 설정(Personal mode onboarding)을 연다.
2. 프로젝트를 고르거나 새로 만든다.
3. 클라이언트 이름을 적고, 리디렉션 URI에 `http://127.0.0.1:8765/callback`을 넣는다.
4. 약관에 동의하고 계속을 누른다. 내 계정에서만 쓰는 클라이언트라 Google의 앱 심사는 필요 없다.
5. Client ID와 Client Secret을 복사해 둔다. 남에게 보내거나 AI 대화에 붙여 넣지 않는다.

## 2. Hermes 설정 파일에 넣기

설정 파일을 텍스트 편집기로 연다. 먼저 터미널에서 `hermes config path`를 실행해 설정 파일의 자리를 본다(Mac은 보통 `~/.hermes/config.yaml`, Windows는 `%LOCALAPPDATA%\hermes\config.yaml`). Mac은 `open -e "<그 경로>"`, Windows는 PowerShell에서 `notepad "<그 경로>"`로 연다. 저장할 때 인코딩은 UTF-8로 둔다.

맨 아래에 아래 글을 붙여 넣고, `여기에 Client ID` · `여기에 Client Secret` 여섯 곳을 1단계의 값으로 바꾼다. 따옴표는 지우지 않는다. 파일에 `mcp_servers:` 줄이 이미 있으면 첫 줄은 빼고, 그 아래에 나머지를 같은 들여쓰기로 넣는다.

```yaml
mcp_servers:
  gmail:
    url: "https://gmailmcp.googleapis.com/mcp/v1"
    auth: oauth
    oauth:
      client_id: "여기에 Client ID"
      client_secret: "여기에 Client Secret"
      redirect_port: 8765
      scope: "https://www.googleapis.com/auth/gmail.readonly"
    tools:
      include: [search_threads, get_thread, get_message, list_labels]
  gcalendar:
    url: "https://calendarmcp.googleapis.com/mcp/v1"
    auth: oauth
    oauth:
      client_id: "여기에 Client ID"
      client_secret: "여기에 Client Secret"
      redirect_port: 8765
      scope: "https://www.googleapis.com/auth/calendar.events.readonly https://www.googleapis.com/auth/calendar.calendarlist.readonly"
    tools:
      include: [list_calendars, list_events, search_events, get_event]
  gdrive:
    url: "https://drivemcp.googleapis.com/mcp/v1"
    auth: oauth
    oauth:
      client_id: "여기에 Client ID"
      client_secret: "여기에 Client Secret"
      redirect_port: 8765
      scope: "https://www.googleapis.com/auth/drive.readonly"
    tools:
      include: [search_files, list_recent_files, get_file_metadata, read_file_content, download_file_content]
```

드라이브를 쓰지 않으면 `gdrive:`부터 끝까지 뺀다.

## 3. 로그인 (서비스마다 한 번)

Hermes 대화창이 아니라 **새 터미널**에서 하나씩 실행한다. 브라우저가 열리면 계정을 고르고 허용을 누른다. 읽기 권한만 묻는다.

```
hermes mcp login gmail
hermes mcp login gcalendar
hermes mcp login gdrive
```

`hermes mcp test gmail`처럼 서버마다 시험해 도구 목록이 나오면 된 것이다. 로그인은 저장되어 다시 묻지 않는다.

## 4. 세컨브레인 설정으로 돌아가기

작업폴더에서 Hermes를 다시 열고 "커넥터 다시 찾아줘"라고 말한다. 도구가 `mcp__gmail__search_threads`처럼 보인다.

## 막힐 때

| 보이는 것 | 할 일 |
|---|---|
| 브라우저에 `redirect_uri_mismatch` | 1단계의 리디렉션 URI가 `http://127.0.0.1:8765/callback`과 한 글자도 다르지 않은지 본다. 그래도 안 되면 URI를 `http://localhost:8765/callback`로 바꾸고, 세 서버의 `oauth:` 아래에 `redirect_host: localhost`를 더한다 |
| 도구를 부르면 401 · 403 | 읽기 권한이 빠졌다. 그 서버를 `hermes mcp login <이름>`으로 다시 로그인한다 |
| `hermes mcp list`에 서버가 없음 | 들여쓰기가 틀렸다. `mcp_servers:` 아래가 2칸, 그 아래가 4칸인지 본다 |

Outlook · Slack 같은 다른 서비스도 MCP 서버를 `mcp_servers`에 이으면 세컨브레인 설정이 같은 방식으로 찾는다. 읽는 도구만 `tools.include`에 넣는다. 깃헙은 `gh`로 읽는다.
