## Context

The app currently has a minimal R3F foundation scene. This change introduces the first product-level experience: playable chess in 3D with direct peer sessions and turn-based clocks.

## Goals / Non-Goals

- Goals:
  - Deliver a usable 3D chess board and pieces with legal move enforcement.
  - Support 1:1 peer gameplay over WebRTC with low-latency move exchange.
  - Support game clocks that switch active side after each legal move.
- Non-Goals:
  - Matchmaking ladders, accounts, or persistent backend storage.
  - AI opponents or analysis engines.
  - Anti-cheat guarantees beyond deterministic move validation on both peers.

## Decisions

- Decision: Use `chess.js` for authoritative legal move validation and game state progression.
  - Rationale: mature and widely adopted rules engine with TypeScript support.
- Decision: Use `peerjs` for P2P transport over WebRTC data channels.
  - Rationale: fastest path to reliable browser P2P session setup with manageable complexity.
- Decision: Use `zustand` as the single client-side game/session state store.
  - Rationale: minimal API surface and good fit for composable game state slices.
- Decision: Use `zod` to validate inbound peer messages.
  - Rationale: improves runtime safety for untrusted network payloads.
- Decision: Use `@react-three/drei` loaders/helpers for model and interaction ergonomics.
  - Rationale: faster implementation and cleaner scene code now that Node runtime supports latest ecosystem requirements.

## Risks / Trade-offs

- P2P connectivity may fail behind strict NAT/firewalls.
  - Mitigation: define reconnect/failure UX and keep signaling configuration explicit.
- Desync risk between peers during packet loss/reorder.
  - Mitigation: include move sequence numbers and FEN reconciliation checks.
- 3D interaction complexity can delay multiplayer reliability.
  - Mitigation: phase implementation so rules/network correctness is validated before polish.

## Architecture Outline

- Rendering/UI:
  - R3F scene graph with board mesh and piece meshes loaded from GLTF assets.
  - Chessboard coordinates map to world positions through a deterministic board mapper.
- Game core:
  - `chess.js` instance as move legality source and PGN/FEN serializer.
  - Local actions produce deterministic move events (`from`, `to`, promotion, moveIndex).
- Networking:
  - `peerjs` channel exchanges typed events (`session-join`, `move`, `clock-sync`, `resign`, `draw-offer`, `heartbeat`).
  - `zod` schemas validate each inbound payload before state mutation.
- Clock:
  - Turn-based timers with active-side decrement loop and configurable presets.
  - Clock transitions on accepted moves only.

## Open Questions

- Should v1 include increment/delay time controls or fixed countdown only?
- Should session join be manual ID exchange only, or include invite URL encoding?
