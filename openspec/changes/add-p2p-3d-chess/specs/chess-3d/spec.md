## ADDED Requirements
### Requirement: 3D Chess Board and Piece Interaction
The system SHALL provide an interactive 3D chessboard with pieces that users can select and move according to legal chess rules.

#### Scenario: User selects a piece and sees legal options
- **WHEN** it is the user's turn and they select one of their own pieces
- **THEN** the system highlights legal destination squares for that selected piece

#### Scenario: User performs a legal move
- **WHEN** the user selects a legal destination square
- **THEN** the system applies the move, updates board state, and renders the new piece positions

#### Scenario: User attempts an illegal move
- **WHEN** the user attempts to move to a square not allowed by chess rules
- **THEN** the system rejects the move and keeps the board state unchanged
