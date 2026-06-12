# 🌱 Lumen — a quiet garden

An atmospheric **3D** plant-growing simulator. Moody lighting, layered volumetric
mist, light shafts, aurora, rain and snow, fireflies, and procedurally-grown
plants that bend toward the light in true 3D space. Pure HTML + Canvas —
**no build step, no dependencies.**

**Play it live:** https://jlkerr-crypto.github.io/My-First-Project/

## How to play

| Action | What it does |
| --- | --- |
| **Move the cursor** | You hold the sun/moon. Plants grow *toward* the light in 3D, and the camera drifts with you (parallax). |
| **💧 Water** | Click the ground to water nearby plants — moisture fuels growth. |
| **🌱 Seed** | Plant a sprout where you click — nearer or deeper into the scene. |
| **✨ Lumen** | Plant a bioluminescent seed that glows in the dark. |
| **✂ Prune** | Snip a branch (it sheds petals). |
| **Light warmth** | Cool moonlight ↔ warm golden hour. |
| **Time flow** | Speed of the day/night cycle. |
| **Mist / Wind / Glow** | Fog density, sway strength, and bloom intensity. |
| **🌧 Rain** | Rainfall that waters the garden (snow in winter). |
| **🪲 Fireflies / 🌌 Aurora / ☀ Shafts / 🎞 Grain** | Toggle atmosphere layers. |
| **🤲 Tend** | The garden quietly waters and seeds itself — screensaver mode. |
| **🍃 Breeze** | A gust that scatters petals. |
| **🌸 Season** | Cycle spring → summer → autumn → winter (palettes, vigor, weather). |
| **H** | Hide/show the control panel. |

## Under the hood

- **A real 3D world** — perspective camera with cursor parallax and idle drift,
  painter's-algorithm depth sorting, and distance fog that eats faraway detail.
- **Procedural 3D plants** — recursive cone-distributed branching, easing-based
  growth, unfurling leaves, blooming flowers, and phototropism toward the light.
- **Living moisture model** — soil dries over time; water + sunlight drive each
  plant's vigor, which gates growth speed.
- **Dynamic day/night** — multi-keyframe sky, stars and shooting stars, fireflies
  that brighten at night, volumetric sun/moon glow, light pools on the ground.
- **Atmosphere stack** — mist billboards at real depths (drifting in front of and
  behind plants), rotating volumetric light shafts, aurora ribbons, rain/snow,
  film grain, and a soft vignette.
- **Seasons** — each shifts the palette, sky tint, growth vigor, and weather;
  autumn sheds leaves, winter snows.

Built as a single self-contained `index.html` so you can drop it anywhere.
