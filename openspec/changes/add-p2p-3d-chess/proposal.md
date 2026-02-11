# Change: Add P2P 3D Chess Experience

## Why

The project foundation is complete, but there is no user-facing gameplay. We need a first full feature that combines 3D chess interaction, direct 1:1 online play, and timed gameplay to validate the intended product direction.

## What Changes

- Add a 3D chess gameplay capability with selectable pieces, legal move feedback, and board state updates.
- Add peer-to-peer 1:1 multiplayer sessions using WebRTC data channels.
- Add a chess clock with start/stop behavior linked to turn transitions.
- Standardize feature libraries for this capability:
  - 3D/UI: `three`, `@react-three/fiber`, `@react-three/drei`
  - Chess rules: `chess.js`
  - Networking: `peerjs`
  - Client state: `zustand`
  - Runtime payload validation: `zod`

## Impact

- Affected specs: `chess-3d`, `chess-p2p-session`, `chess-clock`
- Affected code: scene components, game state store, networking layer, clock state management, and test suites
- Operational note: requires peer signaling configuration for development and production environments
