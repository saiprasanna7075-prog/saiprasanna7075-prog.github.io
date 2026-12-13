# SAI — THE DIGITAL UNIVERSE

> **"I Don't Just Write Code. I Create Worlds."**  
> Interactive 3D WebGL Digital Museum & Personal Portfolio for **Sai Prasanna Anjaneyulu** (`AI Developer | 3D Artist | Creative Technologist`).

## Approved 3D Museum Exhibits (Verified from GitHub)
1. **AgriShield AI** (`agrishield-ai`) — Agricultural landscape with crops and scanning drone.
2. **NeuroML Studio** (`neuroml-studio`) — Animated neural network brain & ML laboratory.
3. **Fall Detection** (`fall-detection`) — Humanoid robot with pose-estimation skeleton.
4. **Smart Predictive Maintenance AI** (`smart-predictive-maintenance-ai`) — Industrial CNC milling machine digital twin.
5. **Hostel Management System** (`hostel-management-system`) — Interactive 3D multi-story hostel building.
6. **AI Answer Auditor** (`ai-answer-auditor`) — AI verification core with orbiting documents.

## Single Source of Truth
- [`src/config/projects.config.ts`](src/config/projects.config.ts) holds strictly the 6 approved, verified repositories (`APPROVED_REPO_SLUGS`) with zero placeholder or fictional projects.
- [`src/services/github.ts`](src/services/github.ts) syncs live metadata from `https://api.github.com/users/saiprasanna7075-prog/repos?per_page=100` with `sessionStorage` caching and verified fallback data.
- Place optional Blender-exported `.glb` files in `public/models/` and map `glbPath` in `projects.config.ts`.

## Local Development & Build
```bash
npm install
npm run dev
npm run build
```
