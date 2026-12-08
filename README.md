# WebRTC Chat
![CI](https://github.com/ntomic7/WebRTC-Chat/actions/workflows/ci.yml/badge.svg)


A video chat app with a text chat. People create a new room or join one using an invite link.
Video, audio, and text messages go directly between their browsers using WebRTC.

The server runs on a free plan that sleeps when idle, so the first visit can take
up to a minute to wake up.

**Live demo:** [webrtc-chat.nataliatomic77.workers.dev](https://webrtc-chat.nataliatomic77.workers.dev)

![A call with two people](docs/web-rtc.png)

## Features

- Video and audio calls in rooms, with one connection per person (mesh)
- Text chat over WebRTC data channels, so messages never touch the server
- Invite links, random room ids, and display names
- Mute and camera buttons, status messages for connection problems
- Calls work across different networks: a TURN relay is used when no direct path exists
- Responsive layout that works on phones

## Tech stack

- **Client:** Svelte 5, TypeScript, Vite
- **Server:** Node.js, TypeScript, WebSockets
- **Tests:** Vitest (unit and integration), Playwright (end-to-end)
- **CI:** GitHub Actions
- **Analytics:** PostHog, optional and off by default (see Telemetry)
- **Packaging:** Docker 
- **Hosting:** Render (server), Cloudflare (client) 
- **TURN relay:** Metered (hosted, free plan)


## Run it locally

Start the server (port 8080 by default, set the PORT environment variable to change it):
```bash
cd server
npm install
npx tsx src/server.ts
```

Start the client in a second terminal:

```bash
cd client
npm install
npm run dev
```

Open the address that Vite prints, start a call, and open the invite link in
a second tab or browser. The client connects to `ws://localhost:8080` by default.
To use another server, set `VITE_WS_URL` in `client/.env`.

To use the server in Docker instead, you need Docker Desktop running.
```
cd server
docker build -t webrtc-server .
docker run --rm -p 8080:8080 webrtc-server
```

## Tests

Three levels:

- **Unit tests** check message validation.
- **Integration tests** start the real server and connect real WebSocket clients.
- **End-to-end tests** (Playwright) open two or three browser windows with a fake
  camera and microphone, and check that people can connect, chat and leave, and that
  an unknown room is rejected.

Unit and integration tests:

```bash
cd server
npm test
```

End-to-end tests, from the repo root (install the client and server first):

```bash
npm install
npx playwright install chromium
npm run test:e2e
```

Playwright starts the server (port 8081) and the client (port 5173) itself, so nothing
needs to be running. The fake camera means these tests check the connection and the
chat, not the video quality.

GitHub Actions runs the server tests, the client build and the end-to-end tests on every push.

## Telemetry

The app can send usage data to PostHog. It is off unless the settings below are
provided, so local runs and tests send nothing. The live demo has it switched on.

- **Sent:** event names and counts (call started, joined, left, message sent with the
  number of people in the room, room created or closed, connection failures), and
  error reports with stack traces. Source maps are uploaded to PostHog during the
  client build, so the traces show the original file names.
- **Not sent:** chat text, names, room ids, video or audio. Click autocapture and
  session recording are switched off.

To enable it, set `VITE_POSTHOG_KEY` and `VITE_POSTHOG_HOST` when building the client,
and `POSTHOG_KEY` and `POSTHOG_HOST` for the server. To upload source maps, the client
build also needs `POSTHOG_API_KEY` and `POSTHOG_PROJECT_ID`.

## Deployment

Both hosts deploy automatically from main.

- **Client (Cloudflare):** build command `npm run build`, run in `client`. It needs
  the build variables `VITE_WS_URL` (the server's `wss://` address) and
  `VITE_TURN_CREDENTIALS_URL`, plus the PostHog ones listed under Telemetry.
- **Server (Render):** a Docker service with root directory `server`. It reads `PORT`.

## Project structure
```
server/ signaling server (createServer.ts, validate.ts), its tests and a Dockerfile
client/ Svelte app (components in src/lib/components, call and chat logic in src/lib)
shared/ Client and Server message types used by both
e2e/    Playwright end-to-end tests
.github/workflows/ci.yml    CI pipeline
```

## Design notes

- **Signaling:** the server only relays offers, answers and candidates. It checks that
  sender and receiver are in the same room, and it sets the `from` field itself
  instead of trusting the client.
- **Who calls whom:** the person who joins last sends an offer to everyone already in
  the room, so two people never send offers to each other at the same time.
- **Connections:** every person connects directly to every other person. That's simple and
  keeps video off the server, but it only works for small rooms (about 4 or 5 people).
- **Connectivity:** browsers first try a direct connection. If that fails (strict
  firewalls, some mobile networks), the media is relayed through a TURN server. It's
  still encrypted, and the relay only carries traffic when it has to.
- **Rooms:** they live in server memory and exist only while someone is inside. A
  join request says whether it creates a room, and an unknown room id is rejected.
- **Validation:** the server checks the shape and length of every incoming message,
  limits the message size, and ignores anything invalid, so one bad message can't
  crash it.
- **Message order:** the client handles server messages one at a time, in order, so a
  network candidate is never applied before the offer it belongs to.
- **Tests:** unit tests cover message validation, integration tests start the real
  server and connect real WebSocket clients, and end-to-end tests drive real browsers.

## Known limitations

- **Free server:** the server sleeps after 15 minutes without traffic, and rooms are lost
  when it restarts.
- **One server instance only:** rooms are kept in that process's memory.
- **Connections don't scale:** only small rooms are possible. An SFU (a media server) would be the next step.
- **Rooms have no passwords:** anyone with the invite link can join.
- **Relay quota:** the free TURN plan has a monthly data limit. When it runs out, calls
    between networks that need the relay can fail, while direct connections keep working.
