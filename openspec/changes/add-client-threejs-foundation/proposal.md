# Change: Add Client-Side Three.js Foundation

## Why
The repository currently has no runtime application code. A foundational, modern client-side setup is required so future 3D features can be implemented on a stable and predictable base.

## What Changes
- Add a browser-only project foundation using Vite, TypeScript, and React Three Fiber.
- Define a baseline application structure with a rendered 3D scene entry point and static asset loading from `public/`.
- Establish baseline quality tooling with lint/format conventions and unit/smoke test setup appropriate for a client-only app.
- Define build and run behavior for local development and production static deployment.

## Impact
- Affected specs: `threejs-foundation` (new capability)
- Affected code: initial frontend app structure, build config, and test/tooling configuration
- Dependencies introduced: `three`, `@react-three/fiber`, `@react-three/drei` (if needed), Vite, TypeScript, and test/lint tooling
