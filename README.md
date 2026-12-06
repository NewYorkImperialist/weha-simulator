# WeHa Simulator

A walkable, stylised 1:1 West Hartford, Connecticut in the browser, starting with West Hartford Center and Blue Back
Square. Fall, golden hour. Works on desktop and phones.

Unofficial fan project; not affiliated with the Town of West Hartford.

## Run it

```sh
python3 tools/serve.py 5390
# open http://127.0.0.1:5390/ (the whole town; /?data=weha is the Center-only map)
```

Desktop: click to look around, WASD to walk, Shift to run, Space to jump, scroll to zoom.
Phone: left thumb moves (push past the rim to run), right thumb looks, pinch to zoom.

Rebuild the map data (OpenStreetMap + USGS 3DEP bare-earth elevation):

```sh
python3 tools/fetch_campus.py --name weha --bbox 41.7530,-72.7550,41.7700,-72.7290 --dem usgs --grid 128
```

## Docs

- [DESIGN.md](DESIGN.md): what it should look and feel like, and the decisions so far.
- [docs/TOOLKIT.md](docs/TOOLKIT.md): the engine underneath (folder map, debug handles, budgets).

## Credits

- Built on the campus toolkit from [Stanford Simulator](https://stanfordsimulator.com) by Matthew Yu
  ([@matthewyuart](https://x.com/matthewyuart)), MIT licensed, with his permission to use code from the full game.
- Cinematic touches inspired by [GTA Times Square](https://github.com/pattssun/GTA-Times-Square) (MIT code).
- Map data © OpenStreetMap contributors (ODbL). Elevation: USGS 3DEP (public domain).
- [three.js](https://threejs.org) (MIT).
