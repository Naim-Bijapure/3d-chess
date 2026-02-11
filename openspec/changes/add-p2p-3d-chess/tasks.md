# Tasks

## 1. Planning and Data Contracts

- [x] 1.1 Define peer event protocol and `zod` schemas for all inbound/outbound messages.
- [x] 1.2 Define board coordinate mapping and move event structure shared by UI and networking layers.
- [x] 1.3 Define supported time controls for v1 (default presets and custom mode behavior).

## 2. 3D Chess Gameplay

- [x] 2.1 Add 3D board and piece models with deterministic square-to-world mapping.
- [x] 2.2 Implement piece selection, legal target highlighting, and move submission flow.
- [x] 2.3 Integrate `chess.js` for legal move validation, check/checkmate detection, and game-end states.

## 3. P2P Session Layer

- [x] 3.1 Integrate `peerjs` connection lifecycle (host/join/disconnect/reconnect states).
- [x] 3.2 Implement synchronized move exchange with sequence ordering and conflict handling.
- [x] 3.3 Implement session error handling and user-visible connection status UX.

## 4. Chess Clock

- [x] 4.1 Implement two-player countdown clocks with active-side switching on accepted moves.
- [x] 4.2 Implement start/stop/reset behavior and timeout-based game result handling.
- [x] 4.3 Synchronize clock state over peer messages to keep both clients consistent.

## 5. Quality and Verification

- [x] 5.1 Add unit tests for move legality transitions, protocol validation, and timer state changes.
- [x] 5.2 Add integration tests for host/join flow and synchronized move application.
- [ ] 5.3 Validate manual two-browser P2P gameplay for move sync, disconnect handling, and timeout behavior.
- [x] 5.4 Run `npm run lint`, `npm run test`, and `npm run build` before completion.
