## Context
The repository currently contains OpenSpec planning artifacts but no runtime application. The first implementation change should create a stable, modern frontend baseline for browser-only 3D rendering.

## Goals / Non-Goals
- Goals:
  - Establish a maintainable client-only Three.js architecture.
  - Prioritize fast developer feedback and simple static deployment.
  - Keep initial setup minimal while enabling future 3D feature growth.
- Non-Goals:
  - Implement advanced 3D interactions, networking, or backend integration.
  - Add complex state management or SSR/edge rendering in this first change.

## Decisions
- Decision: Use Vite as the build and dev server toolchain.
  - Rationale: Fast startup/HMR, straightforward static builds, and strong modern frontend defaults.
- Decision: Use TypeScript for code authoring.
  - Rationale: Better maintainability for 3D math/data structures and safer refactoring as the project grows.
- Decision: Use React Three Fiber for scene composition.
  - Rationale: Declarative scene structure and better composability for UI + 3D integration in a client-only app.
- Decision: Serve models/textures from `public/` for phase one.
  - Rationale: Simplest asset strategy before introducing asset pipelines.
- Decision: Start with unit/smoke tests only.
  - Rationale: Provides baseline confidence without over-committing to heavy test infrastructure too early.

## Risks / Trade-offs
- React Three Fiber adds an abstraction layer over raw Three.js APIs.
  - Mitigation: Keep initial scene simple and isolate lower-level Three.js code in dedicated utilities when needed.
- Public-folder asset management can become unwieldy at scale.
  - Mitigation: Revisit asset pipeline strategy in a dedicated follow-up change.
- TypeScript setup adds initial configuration overhead.
  - Mitigation: Use Vite defaults and avoid custom build complexity in phase one.

## Migration Plan
1. Implement baseline scaffold and scripts.
2. Validate dev and build workflows on a clean environment.
3. Add minimal test/lint coverage.
4. Use this foundation as the prerequisite for future capability proposals.

## Open Questions
- None at proposal stage after architecture selection:
  - Language: TypeScript
  - Rendering layer: React Three Fiber
  - Bundler: Vite
  - Asset strategy: static `public/`
  - Test baseline: unit/smoke
