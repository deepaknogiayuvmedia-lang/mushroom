# Forest Fungi™

A static, responsive field guide to fungi with a scroll-driven oyster mushroom growth sequence.

## Run locally

From this directory, run `node serve.mjs` and open [http://127.0.0.1:4173](http://127.0.0.1:4173). The site uses HTTP to load ES modules and JSON. Fonts, animation libraries and site media are bundled locally.

For static hosting, deploy `index.html`, `css/`, `js/`, `data/` and `assets/`. Set the Open Graph image to its absolute URL on the final domain. The message form validates locally and prepares a copyable draft for Instagram.

## Update brand content

- **Logo** — Save the original as `assets/images/brand/forest-fungi-logo.webp`, then set `logo` in `data/brand.json` to that path. The header, opening screen, story and footer load the same image at its original aspect ratio.
- **Founder** — In `data/brand.json`, supply an approved `founder` object with `approved: true`, `bio`, and optional `image` and `alt`.
- **Farm Diaries** — Add entries to `data/instagram-posts.json` using the provided schema. Set `approved: true` after approval, supply the original Instagram post or reel URL, add a caption and category, and provide authorized local media or set `embed: true` for a click-to-load Instagram embed.
- **Species** — `data/mushrooms.json` contains seven educational profiles. To enable the optional Three.js viewer, provide a licensed GLB under `assets/models/` and add `"model": {"src":"assets/models/example.glb"}` to its species entry. For Draco-compressed models, also include a local decoder directory and set `dracoDecoder` to that directory with a trailing slash. The photograph remains available as the default display.
- **Growth media** — `data/growth-media.json` lists the three reference stills and the 112 WebP frames extracted from Robert Fisher’s oyster mushroom time-lapse. The stills document separate examples. The sequence shows fruiting only.

The original logo, authorized Instagram archive, founder material and Forest Fungi facility photos were absent from the supplied files. The supplied Instagram profile could not be inspected. The site uses the brand name as text until the approved logo is added. The walkthrough identifies its illustration and names the separate farm shown in the USDA reference photographs.

## Media and educational credits

See [asset manifest](assets/manifest.json) for production assets, open-license references and generated image prompts. Reference JPEGs were resized and encoded as WebP. The time-lapse was sampled at six frames per second and resized for scroll playback.

- [ICAR-IIHR Mushroom Research Laboratory](https://mushroom.iihr.res.in/) and [mushroom production technologies](https://mushroom.iihr.res.in/wp-content/uploads/2025/10/Mushroom-production-technologies.pdf)
- [Penn State Extension mushroom resources](https://extension.psu.edu/forage-and-food-crops/mushrooms) and [Agaricus production guide](https://extension.psu.edu/basic-procedures-for-agaricus-mushroom-growing)
- [Cordyceps militaris cultivation research review](https://pmc.ncbi.nlm.nih.gov/articles/PMC8621325/)
- [USDA FoodData Central, raw oyster mushrooms](https://fdc.nal.usda.gov/food-details/168580/nutrients)
- [Penn State Extension saffron guide](https://extension.psu.edu/saffron-a-tale-of-red-gold-and-how-to-produce-your-own)
