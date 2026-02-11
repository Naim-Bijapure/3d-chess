## ADDED Requirements
### Requirement: 1:1 Peer Session Establishment
The system SHALL allow two players to establish a direct peer-to-peer chess session through a signaling-assisted WebRTC connection flow.

#### Scenario: Host and joiner connect successfully
- **WHEN** one user creates a session and another user joins using valid connection details
- **THEN** both clients reach a connected state and can exchange gameplay messages

#### Scenario: Connection loss is surfaced
- **WHEN** an established peer connection drops unexpectedly
- **THEN** both clients surface a disconnected state and stop accepting new move submissions until reconnection or restart

### Requirement: Deterministic Move Synchronization
The system SHALL synchronize legal moves between peers so both clients maintain equivalent board state.

#### Scenario: Move is received in order
- **WHEN** a valid move payload is received with the expected sequence index
- **THEN** the receiving client applies the move and updates local board state to match

#### Scenario: Invalid or malformed payload is received
- **WHEN** a move or session message fails schema validation
- **THEN** the client rejects the payload and does not mutate game state
