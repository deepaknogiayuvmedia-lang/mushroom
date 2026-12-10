# Forest Fungi™

A single-page scroll story about white button mushrooms. One fixed stage holds the crate and 16 mushrooms across all eight chapters. GSAP ScrollTrigger directly controls the rise, spread and return in both directions.

## Run locally

```sh
node serve.mjs
```

Open [the local preview](http://127.0.0.1:4173/). The server defaults to port 4173 and accepts a `PORT` environment variable.

Open [debug mode](http://127.0.0.1:4173/?debug=1) to see progress, phase, renderer, object and asset status, canvas and stage size, and jump controls. Reduced-motion mode keeps the photographic layers in their packed pose.

## Artwork and media

The asset audit found older editorial mushroom images, a composite crate image, and vendored Three.js, GSAP and ScrollTrigger. There were no basket or mushroom GLB/GLTF files and no isolated crate or button mushroom photos. The current renderer uses eight generated photographic WebP assets under `assets/images/story/`: six isolated mushroom views and separate rear and front crate layers. The crate front masks the mushroom stems as they settle into the crate.

The header, hero and finale use the supplied logo at `assets/images/brand/forest-fungi-logo.png`, configured in `data/brand.json`.

The Farm Diaries section links to the supplied Instagram profile. Populate `data/instagram-posts.json` with approved entries only, using `approved: true`, a profile post or reel URL, an approved image or reel poster under `assets/images/farm/`, alternative text and the approved caption. Include verified brand contact details in the footer once provided.

## Enable the continuous 3D scene

The two required GLB models were unavailable. Install the approved assets and set these paths in `data/scene-assets.json`.

| Key | Path |
| --- | --- |
| `basket` | `assets/models/wooden-basket.glb` |
| `mushroom` | `assets/models/white-button-mushroom.glb` |
| `variants` | Optional array of mushroom variant paths |
| `hdr` | Optional `assets/hdr/natural-studio.hdr` |

Use Y-up models with PBR textures and an open rectangular basket. Calibrate the mushroom pack in `js/mushroom-arrangement.js` to the basket's actual interior, and validate the trajectory and gill pose with the chosen models. The optional HDR loader uses jsDelivr. A missing model configuration or unavailable WebGL uses the animated photographic stage. Missing model paths are left empty so the browser makes no model requests by default.

`js/scroll-config.js` defines the phase keyframes. `js/scroll-animation.js` samples those poses for both renderers on progress changes and resize. Both renderers restore the exact opening transforms at the end.

Educational references are linked alongside the corresponding sections.
