# OPERATION: ISLAND — Military Island 3D prototype

A browser-based third-person multiplayer arena prototype built with Three.js, Express and Socket.IO.

## Run locally (Windows)
1. Install Node.js LTS from https://nodejs.org/.
2. Extract this folder.
3. Open Command Prompt in this folder.
4. Run `npm install`
5. Run `npm start`
6. Open http://localhost:3000
7. Open a second browser window/device on the same server and use the same room code.

## Controls
- WASD: move
- Mouse: aim / rotate camera (click the game to lock pointer)
- Left click: fire visual tracer
- Shift: sprint
- Esc: release mouse

## Deploy
Push these files to a GitHub repository, then create a Render Web Service from that repository. Build command: `npm install`; start command: `npm start`. The server binds to `0.0.0.0` and supports Socket.IO WebSockets.

## Important prototype limitations
This is an early visual/gameplay prototype. The soldier is a procedural placeholder mesh, not a finished scanned/rigged character. Shots are visual tracers only; there is no authoritative hit detection, health, respawn, score, matchmaking, anti-cheat, or production-grade netcode. Replace placeholder geometry with licensed rigged character/environment assets and implement server-authoritative combat before public release or CrazyGames submission. Three.js and Socket.IO are loaded from CDNs, so the browser needs internet access.
