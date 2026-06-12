# 🌱 Lumen — a quiet garden

An atmospheric, interactive plant-growing simulator. Moody lighting, drifting
mist, fireflies, floating pollen, and procedurally-grown plants that bend
toward the light. Pure HTML + Canvas — **no build step, no dependencies.**

## Run it

Just open `index.html` in any modern browser. That's it.

```bash
# or serve it locally
python3 -m http.server 8000   # then visit http://localhost:8000
```

## How to play

| Action | What it does |
| --- | --- |
| **Move the cursor** | Moves the sun/moon. Plants grow *toward* the light (phototropism) and leaves catch a rim of light. |
| **💧 Water** | Click the soil to water nearby plants — moisture fuels growth. Sends out ripples and splashes. |
| **🌱 Seed** | Click to plant a new sprout. Each one has a unique stem color, leaf shape, and flower hue. |
| **✂ Prune** | Click a branch to snip it (and shed a few petals). |
| **Light** slider | Shifts the lighting from cool moonlight to warm golden hour. |
| **Time flow** slider | Speeds up or slows the day/night cycle. Watch the sky, stars, and fireflies respond. |
| **🍃 Breeze** | A gust that sways the plants and scatters petals. |
| **✦ New garden** | Start fresh. |

## What's happening under the hood

- **Procedural plants** — recursive branching with organic curvature, easing-based
  growth, unfurling leaves, and blooming flowers that release pollen.
- **Phototropism** — branches subtly steer toward the cursor light as they grow.
- **Living moisture model** — soil dries over time; watering and sunlight drive each
  plant's *vigor*, which gates how fast it grows.
- **Dynamic day/night** — a multi-keyframe sky gradient, stars that fade in at night,
  fireflies that brighten in the dark, and a sun/moon disk with volumetric glow.
- **Atmosphere** — layered drifting mist (rendered behind *and* in front of the plants
  for depth), floating pollen, falling petals, and a soft vignette tie it together.

Built as a single self-contained file so you can drop it anywhere.
