# SAI — THE DIGITAL UNIVERSE

> **"I Don't Just Write Code. I Create Worlds."**  
> Interactive 3D WebGL Digital Museum & Personal Portfolio for **Sai Prasanna Anjaneyulu** (`AI Developer | 3D Artist | Creative Technologist`).

## Highlights
- **Cinematic Particle Portal:** Metallic particle assembly spelling **SAI PRASANNA ANJANEYULU** over a rotating neural brain & mechanical gyroscope sculpture, with a GSAP portal transition into the museum.
- **11 Interactive 3D Project Sculptures:** Dedicated procedural 3D exhibits with unique active animations, orbit inspection, and holographic detail drawers:
  1. ECG Noise Classification Using SVD (Anatomical Heart + ECG + SVD bars)
  2. Elder Fall Detection (Articulated Robot + Pose Skeleton)
  3. Wine Quality Prediction (Bottle & Glass + Molecules + ML Graphs)
  4. CareBridge AI (Medical Capsule + Digital Heart + Laser Scan)
  5. ResilienceNet AI (Rotating Earth + Drones + Satellites)
  6. Rainwater Micro Power Generator (Transparent Hydro Turbine + Energy Sparks)
  7. Polymer Property Prediction (Vibrating Polymer Chain + Spectrum Rings)
  8. Farmers Advisory (Botanical Plant + Leaf Scanner + NDVI)
  9. Career Assistance Platform (Metallic Briefcase + Floating Resumes)
  10. Protein-Protein Interaction Network (Folded Protein Universe)
  11. Academic Exam Result Management (Graduation Cap + Digital Books + Transcripts)
- **About & Skills Galaxy:** Interactive 3D cyber-sculpture and a 10-planet orbiting Skills Galaxy.
- **Live GitHub REST API Integration:** Automatically fetches public repositories from `github.com/saiprasanna7075-prog` with `sessionStorage` caching and graceful fallback.
- **Performance & Accessibility:** `Low`, `Medium`, `High`, and `Ultra 4K` quality presets, Reduced-Motion mode, optional muted-by-default Web Audio synth, and a lightweight 2D fallback mode.

## Customizing Projects & Blender GLB Models
1. Edit [`src/config/projects.config.ts`](src/config/projects.config.ts) to map `repoSlug`, `liveDemoUrl`, or a custom Blender `.glb` asset path (`glbPath: '/models/my-model.glb'`).
2. Place exported Blender `.glb` files inside `public/models/`.
3. Edit [`src/config/profile.config.ts`](src/config/profile.config.ts) to add your LinkedIn and Resume URLs.

## Local Development
```bash
npm install
npm run dev
```

## Production Build & GitHub Pages
```bash
npm run build
```
Push to `main` to trigger `.github/workflows/deploy.yml` for automated GitHub Pages deployment.
