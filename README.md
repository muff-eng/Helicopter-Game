# Longline

A 3D cargo helicopter simulator in one HTML file. Open `index.html` in a desktop browser with WebGL 2. No server, install or network connection is needed.

You start with a worn UH-60 that can only carry cargo on the hook. Take contracts, fly the load, get paid, keep the aircraft alive, and work up to a refurbished cabin, a CH-47, a CH-53 and armed variants.

## First flight

1. `Tab` opens the tablet. Accept "Shakedown run".
2. `I` starts the engines. Hold `Space` to climb, `Left Shift` to descend.
3. `W A S D` tilt, `Q E` turn, `H` holds a hover (or cruise at speed).
4. `F` lowers the hook. Press `G` over the crates to attach, and `G` again to release at the drop zone.

`Esc` pauses. Every key can be changed under Controls. Progress saves in the browser's local storage.

## Aircraft stats

| Aircraft | Internals | Armor | Weight | Payload | Support |
| --- | --- | --- | --- | --- | --- |
| UH-60 Black Hawk | 75 | 50 | 10,600 lb | 9,000 lb | 0 |
| UH-60 Attack Hawk | 75 | 75 | 12,500 lb | 10,350 lb | 10 |
| CH-47 Chinook | 125 | 25 | 24,578 lb | 24,000 lb | 0 |
| CH-47 gunship | 100 | 50 | 30,500 lb | 26,000 lb | 8 |
| CH-53 Sea Stallion | 50 | 100 | 23,628 lb | 16,000 lb | 0 |
| CH-53 Upgrade I | 50 | 100 | 20,084 lb | 20,000 lb | 0 |
| CH-53E Super Stallion | 50 | 110 | 33,226 lb | 36,000 lb | 0 (2 with ramp gun) |
| CH-53K King Stallion | 50 | 160 | 43,878 lb | 36,000 lb | 0 (5 with cannon, 8 with bombs) |

Armor absorbs damage before internals do. At zero internals the aircraft is lost. A sling load counts against payload at half its weight, up to the hook rating.

## Weapons

`Z` selects, left click or `K` fires. Look at a target: the sight settles on it when it is inside the weapon's arc. Bombs show where they will land.

## Building

Source is in `src/`. `npm install && node build.mjs` writes `index.html`.
