## ADDED Requirements
### Requirement: Turn-Based Chess Clock
The system SHALL provide two countdown timers and enforce turn-based active clock behavior during gameplay.

#### Scenario: Game starts and first clock runs
- **WHEN** a game is started
- **THEN** the active side's timer begins decreasing and the inactive side's timer remains paused

#### Scenario: Turn changes after legal move
- **WHEN** a legal move is accepted
- **THEN** the active timer switches to the opponent and the previous player's timer stops

### Requirement: Clock Control Actions
The system SHALL provide start, stop, and reset controls for the game clock.

#### Scenario: Clock is stopped
- **WHEN** a player or system action pauses the game
- **THEN** both timers stop decrementing until resumed

#### Scenario: Clock timeout ends game
- **WHEN** one player's timer reaches zero
- **THEN** the system marks that player as timed out and ends the game with the opponent as winner
