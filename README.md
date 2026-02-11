# Three.js Client Foundation

Client-only 3D starter using Vite, TypeScript, and React Three Fiber.

## Tech Stack

- Vite for development and static production builds
- React + TypeScript for application structure
- Three.js via React Three Fiber (`@react-three/fiber`)
- Vitest + Testing Library for smoke/unit tests
- ESLint + Prettier for code quality

## Environment Assumptions

- Node.js `>=20.11` (local machine)
- No backend services required
- Static hosting target (the output of `npm run build` can be deployed to any static host)
- Static scene assets live in `public/`

## Scripts

- `npm run dev` - start local development server
- `npm run build` - type-check and build optimized static assets
- `npm run preview` - preview production build locally
- `npm run lint` - run ESLint
- `npm run test` - run Vitest in non-watch mode

## Project Structure

- `src/scene/components` - scene-specific R3F components
- `src/shared` - shared app constants and utilities
- `public/assets` - static scene metadata/configuration
- `public/textures` - static texture files

## Repository

- GitHub: [https://github.com/Naim-Bijapure/3d-chess](https://github.com/Naim-Bijapure/3d-chess)
