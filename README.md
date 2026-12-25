# Longline

A 3D cargo helicopter simulator in one HTML file. Open `index.html` in a desktop browser with WebGL 2. No server, install or network connection is needed.

You start with a worn UH-60 that can only carry cargo on the hook. Take contracts, fly the load, get paid, keep the aircraft alive, and work up to a refurbished cabin, a CH-47 and armed variants.

## First flight

1. `Tab` opens the tablet. Accept "Shakedown run".
2. `I` starts the engines. Hold `Space` to climb, `Left Shift` to descend.
3. `W A S D` tilt, `Q E` turn, `H` holds a hover (or cruise at speed).
4. `F` lowers the hook. Press `G` over the crates to attach, and `G` again to release at the drop zone.

`Esc` pauses. Every key can be changed under Controls. Progress saves in the browser's local storage.

## Building

Source is in `src/`. `npm install && node build.mjs` writes `index.html`.
