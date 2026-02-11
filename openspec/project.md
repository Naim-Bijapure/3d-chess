# Project Context

## Purpose

This repository is an OpenSpec-driven scaffold for building and iterating on a Three.js test project. The immediate goal is to define capabilities through change proposals first, then implement them after approval so project behavior stays documented and traceable.

## Tech Stack

- OpenSpec CLI for spec-driven workflow (`openspec/*` source of truth)
- Frontend runtime: Vite + React + TypeScript
- 3D stack: `three`, `@react-three/fiber`, `@react-three/drei`
- Gameplay/rules stack: `chess.js`
- Networking stack: `peerjs` (WebRTC data channels via signaling)
- State and validation: `zustand`, `zod`
- Local Node target for modern toolchain compatibility: Node.js `>=22`

## Project Conventions

### Code Style

- Prefer simple, readable code over premature abstractions
- Use descriptive names for files, functions, and capabilities
- Keep modules focused on one responsibility
- Add linting/formatting tooling in the first implementation-oriented change proposal

### Architecture Patterns

- Follow OpenSpec three-stage lifecycle: propose -> implement -> archive
- Prefer incremental, small changes that can be validated quickly
- Keep capability boundaries explicit in `openspec/specs/<capability>/spec.md`
- For client-side rendering, use React Three Fiber composition over a Vite TypeScript frontend baseline

### Testing Strategy

- No test framework is configured yet
- Each implementation change should define required test coverage in `tasks.md`
- Add automated test tooling (unit/integration/e2e as appropriate) in an early foundational change

### Git Workflow

- Work in short-lived feature branches per OpenSpec change-id where possible
- Link code changes to one approved OpenSpec proposal
- Use clear, verb-led commit messages (e.g., `add:`, `update:`, `fix:` style)
- Avoid implementation before proposal approval

## Domain Context

The project is building a 3D chess experience with direct 1:1 online play. Core domain behavior centers on legal chess moves, synchronized board state over peer connections, and turn-based time controls.

## Important Constraints

- This repository currently contains no runtime application code
- Proposal approval is required before implementation work
- Keep initial scope small and reversible while foundational decisions are still being made
- Prefer minimal dependencies until concrete requirements justify them

## External Dependencies

- OpenSpec CLI is the active dependency for planning and validation
- WebRTC signaling service is required for peer connection setup in multiplayer mode
