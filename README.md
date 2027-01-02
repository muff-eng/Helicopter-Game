# Longline

A 3D cargo helicopter simulator in one HTML file. Open `index.html` in a desktop browser with WebGL 2. No server, install or network connection is needed.

You start with a worn UH-60 that can only carry cargo on the hook. Take contracts, fly the load, get paid, keep the aircraft alive, and work up to a refurbished cabin, a CH-47, a CH-53, an MH-60R, a V-22, an MH-6, an AH-64, the four-fan CH-180L, a C-130J Hercules, a C-17 Globemaster and armed variants.

## First flight

1. `Tab` opens the tablet. Accept "Shakedown run".
2. `I` starts the engines. Hold `Space` to climb, `Left Shift` to descend.
3. `W A S D` tilt, `Q E` turn, `H` holds a hover (or cruise at speed).
4. `F` lowers the hook. Press `G` over the crates to attach, and `G` again to release at the drop zone.

`Esc` pauses. Every key can be changed under Controls. Progress saves in the browser's local storage.

## The map

The world is 49 km on a side. Your base, Ridgeway Field, is near the middle.

| Side | Civilian airport | Military air base |
| --- | --- | --- |
| North | Northgate International | Frostline Air Base |
| East | Harrow International | Stonewall Air Base |
| South | Marlow International | Garrick Air Base |
| West | Westmark International | Holloway Air Base |

Each one has a 2,700 m runway, taxiways, a control tower, parked aircraft and its own helicopter apron with fuel and pickup pads. Air bases also sell ammunition. Roads connect all of them, and freight, charter, medical and military contracts start from each.

Farther out are five regional fields: Skarn Valley Airport in the northern mountains, Redrock Army Airfield and Mesa Regional in the western desert, Kestra Island Airport in the southern sea and Elmo Naval Air Station off the east coast. Around them lie towns, mines, camps, dirt strips and mountain stations.

**Hostile territory** is the red area in the north-east of the map. Near the border sit seven militia outposts: Camp Viper, Scorpion Fort, The Kiln, Raven Post, Jackal Strip, Cinder Gap and Wolfhead Command. Deeper in are six tougher ones: Basilisk Air Defence Sector, Mantis Radar Ridge, Hydra Airfield, Locust Depot, Kraken Island Fortress and the high command at Gorgon Citadel.

- Every contract that attacks someone on land now happens in there. Defence and resupply jobs stay at the friendly outposts along the edge.
- A warning appears when you cross the border, and a red label stays on screen while you are inside. The tablet map, cockpit maps and radar scope all mark the outposts.
- Each outpost has a garrison that fires on you inside about 600 m. Clear one for a bounty and it stays quiet for 14 hours of game time.
- Civilian and supply contracts stay outside the red area, so a pure cargo career never has to enter it. Downed aircrew rescues and air assaults do go in.

The mountains are shaped by a water-erosion simulation that runs while the game loads, so ridges, gullies and valleys drain the way real ones do.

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
| CH-53K King Stallion | 50 | 150 | 43,878 lb | 36,000 lb | 0 (5 with cannon, 8 with bombs) |
| MH-60R Seahawk | 75 | 75 | 15,170 lb | 6,620 lb | 4 |
| MH-60R Upgrade I | 100 | 75 | 16,687 lb | 6,620 lb | 5 |
| MH-60R Upgrade II, submarine hunter fit | 75 | 75 | 18,963 lb | 9,700 lb | 8 |
| MH-60R Upgrade III | 75 | 90 | 16,687 lb | 6,620 lb | 9 |
| MH-60R Upgrade III, coaxial rotor fit | 75 | 90 | 20,859 lb | 11,620 lb | 9 |
| V-22 Osprey | 125 | 20 | 35,000 lb | 12,500 lb | 2 |
| V-22 Upgrade I | 125 | 20 | 35,000 lb | 15,500 lb | 2 |
| V-22 Upgrade II | 125 | 50 | 38,500 lb | 12,500 lb | 6 |
| V-22 Upgrade III | 125 | 70 | 40,250 lb | 16,500 lb | 9 (7 without a weapon fit) |
| MH-6 Little Bird | 50 | 25 | 2,200 lb | 3,100 lb | 1 |
| MH-6 Upgrade I, AH conversion | 50 | 25 | 2,200 lb | 3,100 lb | 4 |
| MH-6 Upgrade II, special ops | 50 | 25 | 1,870 lb | 3,100 lb | 3 |
| MH-6 Upgrade III, offensive utility | 50 | 25 | 2,200 lb | 3,100 lb | 6 |
| OH-58 Kiowa | 60 | 40 | 3,829 lb | 3,000 lb | 2 |
| OH-58 Upgrade I, Charlie | 70 | 40 | 3,829 lb | 3,550 lb | 3 |
| OH-58 Upgrade II, Warrior | 60 | 40 | 4,329 lb | 3,000 lb | 5 |
| OH-58 Upgrade III, EX | 60 | 60 | 4,829 lb | 4,200 lb | 6 |
| AH-64 Apache | 100 | 250 | 23,000 lb | 11,000 lb | 10 |
| AH-64 Upgrade I, Guardian | 100 | 300 | 23,000 lb | 11,000 lb | 10 |
| AH-64 Upgrade II, Crimson | 200 | 250 | 29,000 lb | 11,000 lb | 10 |
| AH-64 Upgrade III, Shooting Star | 100 | 150 | 12,650 lb | 11,000 lb | 8 |
| RAH-66 Comanche | 100 | 100 | 7,765 lb | 10,600 lb | 10 |
| RAH-66 Upgrade I, External | 100 | 100 | 8,542 lb | 10,600 lb | 10 |
| RAH-66 Upgrade II, Naval | 100 | 125 | 8,153 lb | 10,600 lb | 10 |
| RAH-66 Upgrade III, Delta | 150 | 100 | 9,765 lb | 10,600 lb | 10 |
| CH-180L Goliath | 175 | 50 | 48,000 lb | 80,000 lb | 1 (2 with jamming pods) |
| CH-180L Upgrade I, AH conversion | 175 | 50 | 60,000 lb | 80,000 lb | 6 with a weapon fit |
| CH-180L Upgrade II, EW GROSS | 155 | 50 | 45,600 lb | 80,000 lb | 4 |
| CH-180L Upgrade III, Cruiser | 175 | 350 | 72,000 lb | 80,000 lb | 10 |
| C-130J Hercules | 500 | 250 | 88,252 lb | 46,700 lb | 0 |
| C-130J Upgrade I, Super Hercules | 500 | 200 | 86,046 lb | 52,304 lb | 0 (more with a ramp gun, Sidewinders or MOAB) |
| C-130J Upgrade II, AC-130 | 500 | 300 | 101,490 lb | 46,700 lb | 10 |
| C-130J Upgrade III, EC-130 | 500 | 200 | 90,458 lb | 28,020 lb | 4 |
| C-17 Globemaster | 400 | 200 | 277,000 lb | 170,900 lb | 0 |
| C-17 Upgrade I, Globe-sprinter | 300 | 200 | 263,150 lb | 175,172 lb | 0 |
| C-17 Upgrade II, FORT | 450 | 250 | 304,700 lb | 179,445 lb | 2 |
| C-17 Upgrade III, Offensive Conversion | 400 | 200 | 290,850 lb | 128,175 lb | 10 |

Each row is the aircraft with that one package on.

Armor absorbs damage before internals do. At zero internals the aircraft is lost. A sling load counts against payload at half its weight, up to the hook rating.

The Osprey's nacelles tilt by themselves: it hovers like a helicopter and turns into an airplane from about 45 to 110 knots. Its support rating counts only while a weapon fit is mounted.

## Buying, packages and previews

- **Buy aircraft** is its own tablet page. Sort by price, weight, payload, seats, armor, support, speed or range, filter by what the aircraft can do, and look at each one in 3D with any of its packages on.
- Packages (Upgrade I, II, III) do not stack. Buy one once, then switch to it, to another one you own, or back to the standard aircraft for free. Each package remembers its own fit and stores. The Black Hawk and Chinook are the exception: their parts work together and can each be taken off or put back.
- Saves from older versions keep everything that was bought and start with one package on.
- **Preview** shows a package, fit, piece of equipment or weapon on your aircraft, with the change in its stats, before you pay. Taking a weapon off a hardpoint is free.
- Drag to look around the aircraft and scroll to zoom. The buttons underneath put it in the air or open its doors and bays.

**Encyclopedia** on the main menu has every aircraft, ground vehicle, gun, missile and bomb in 3D with a short description, its numbers and what carries it. Guns can be test fired. Guns that share a model on different aircraft share one page, such as 12.7 mm Standard, with a button for each mount.

## The CH-180L and its magnet

The Goliath is fictional: four ducted fans, eight windows, and an 80,000 lb lifting magnet instead of a hook. The fans lean only 20 degrees, so it tops out near 110 knots.

`G` switches the magnet on and it lowers itself. Hover over the load and it pulls itself on and grabs. `G` again switches it off and lets go, and `F` and `R` move the cable as usual. Steel loads stick directly; anything else is lifted by a steel plate on slings. Battle tanks, knocked-out tanks, locomotives and forging presses are too heavy for every other aircraft.

The magnet lives in a well under the bay floor, behind sliding belly doors. It comes out when you switch it on, stays out while it holds a load, and winds itself back in when you switch it off.

Vehicles up to a battle tank also fit inside. In the transport fit, land within reach of the vehicle, wait for the ramp and press `L`: it drives in, or gets winched in if it can't drive. Press `L` again on the ground to unload. A tank contract pays the same either way.

Two extras are sold separately on the **Fit** page, under Equipment. Jamming pods go on the forward fans. JATO boosters sit under the four corners of the cargo bay and point straight down; `O` fires one of three boosts. The spent bottles drop out of their sockets as soon as a boost is over.

The 155 mm howitzer rides inside the bay and only adds drag while it is lowered. Holding fire lowers it, the mission system key (`U`) lowers or raises it by hand, and it goes back up by itself after a few seconds or near the ground.

## The C-130J Hercules

The Hercules is an airplane, so it lives at airports. Buying it parks it at the nearest one, and the hangar pages work at any of the 13 airfields with a long runway. The tablet map shows them.

- **Take off**: `I` starts the engines, hold `Space` for full power, and pull back (`S`) at the lift-off speed shown on screen. Flaps and landing gear work by themselves.
- **Fly**: `Space` and `Left Shift` move the throttle and it stays where you leave it. The nose stays where you point it. `H` holds height, heading and speed. Hold `Left Shift` with the throttle closed to open the speed brakes.
- **Land**: line up with a runway and follow the guidance on screen. After touchdown hold `Left Shift` for brakes and reverse thrust. Held longer at a standstill, it backs the aircraft up.
- **Base gear** is on the **Fit** page: an air-to-air refueling set, a MOAB that takes the whole bay, and JATO mounts (`O`), whose bottles fall off the racks when they burn out.
- **Upgrade I** adds a ramp gun from 12.7 to 46 mm, where a bigger gun leaves less bay, and a pylon under each wing for a fuel tank or two Sidewinders.
- **Upgrade II** has a forward and a rear gun mount on the left side, plus a middle one when the other two are light enough. The pylons take 4 Hellfires, 2 Mavericks, a Harpoon, a HARM or a pod that controls three drones. Fly a left-hand circle around the target, or press `Y` and let the AI pilot do it.
- **Upgrade III** carries two jamming pods. `3` switches between **Blanket**, where each pod blinds up to five targets, and **Focus**, where they work on one target until it is yours to turn on the enemy or shut down. Look at a target and fire to select it, and press `U` to jam.

## The C-17 Globemaster

The rival of the Hercules: three times its weight, more than three times its payload and four and a half times its price. It handles like the Hercules, and the takeoff, landing and hold keys are the same. The model is built to the published size: 174 ft long, 169 ft 10 in across the winglets and 55 ft 1 in tall. Give it room when you taxi and turn.

- **Bay**: 102 seats or 170,900 lb. The floor is wide enough for tracked armor and folded helicopters, and narrow vehicles such as Humvees park side by side in two lanes. `L` loads the next one until the floor or the payload is full. The side seats fold up by themselves.
- **Base gear**: a refueling pod under each wing and twelve heavy JATO bottles. Four burn per press of `O`, so there are three boosts per load.
- **Upgrade I, Globe-sprinter** has bigger engines: about 100 knots more top speed and a shorter takeoff.
- **Upgrade II, FORT** has a longer bay and cockpit, drop tanks and two weapons that run themselves. The laser turret tracks an incoming missile and burns out its seeker, so it flies wide or blows up early. The 23 mm flak turret folds out of the belly against aircraft, helicopters, drones and missiles, never against the ground. `U` holds its fire.
- **Upgrade III, Offensive Conversion** gives the bay one of three fits, and each takes all the cargo space.
  - **Drone center**: 25 UD-8 Godray drones that you fly yourself and 50 LM-44 Vesuvius munitions, both launched from any distance.
  - **Munition bay**: a front, a middle and a rear gun on the left side. Every position takes a twin 14.5 mm LR, a 27 mm rapid fire, a GAU-8, a 30 mm or a 40 mm PER. The rear one also takes 90 mm twin cannons or a 155 mm howitzer.
  - **MQ-84K**: a delta wing strike drone. `U` slides it off the ramp, rockets bring it up to speed while its wings and fins unfold, and then you fly it. Its bay holds 2 250 lb bombs and 2 Sidewinders, 4 250 lb bombs, 2 500 lb guided bombs, 6 Hellfires, 4 Mavericks or 4 Sidewinders. `U` again sends it home to the ramp, where the crew loads it again: three more loads ride in the C-17. The AI pilot flies the C-17 meanwhile.

## VIP vehicle transport

A wealthy investor buys cars that arrive at the four international airports: Audi R8s, Dodge Vipers and classic Mustang fastbacks, in different colours. Fly them to Halcyon Estate, a private airstrip and mansion in the west.

- Park on the stand and press the load key. A C-130 or a C-17 with a clear bay takes all three: they drive in one after another. The CH-180L transport fit takes two per trip.
- At the estate the load key drives them out to marked bays in front of the car gallery.
- The cars are chained down but not armored. Hard landings, steep banks and high g scratch them, and the fee drops with their condition.
- Cars stay aboard in a saved game. If you unload somewhere else, they wait there for you.

## Army vehicles

Nineteen army vehicles can ride inside the C-17, the C-130 or the CH-180L transport fit, or hang from a hook that is strong enough. Land near one and press `L`. Short ones ride two at a time: press `L` again while another waits behind the ramp. What each aircraft can move:

| Aircraft | Heaviest vehicle | How |
|---|---|---|
| Little Bird, Apache, Comanche | None | No hook, no bay |
| Kiowa with a hook | MRZR scout buggy | Hook, 2,000 lb (3,000 lb with the EX Conversion) |
| Black Hawk, Seahawk | Humvee | Hook, 9,000 lb (8,000 lb before the hook upgrade) and 6,000 lb |
| Osprey | Folded helicopter or M777 on the hook, a missile buggy in the cabin | Hook, 15,000 lb |
| Chinook | LAV or JLTV | Hook, 26,000 lb |
| Sea Stallion | Armored carrier or HIMARS | Hook, 36,000 lb |
| C-130 | Humvees, JLTV, supply truck, HIMARS, towed guns, bulldozer | Bay |
| CH-180L, C-17 | Everything, up to the Abrams | Bay, and the magnet on the CH-180L |

The C-130 takes no armor, and folded helicopters are too wide and too tall for its bay.

Once you set one down it goes to work by itself. `4` switches everyone between **Attack**, **Follow me** and **Hold here**.

| Vehicle | What it does |
| --- | --- |
| M1 Abrams | Closes in, uses cover and duels with armor |
| M3 Bradley | Stands off, stops to launch missiles, keeps its cannon busy on the move |
| Stryker | Drives up, drops its ramp and sends out a squad, then picks them up again |
| Stryker gun carrier | Fires its big gun, backs off and returns from another side |
| Gun Humvee, JLTV | Circle the target while firing |
| Missile Humvee | Picks off vehicles from far away |
| Avenger | Shoots down incoming missiles near it |
| Repair Humvee | Repairs other vehicles, and your aircraft if you land beside it |
| Ambulance | Treats wounded soldiers and brings a Stryker squad back to full strength |
| Supply truck | Speeds up artillery reloads, refuels and rearms your aircraft |
| MRZR scout buggy | Finds hidden targets and marks them for everyone |
| M270, HIMARS | Fire rockets from far back, then move before reloading |
| M109 Paladin | Digs in, fires four rounds and moves on |
| M777 and M119 howitzers | The crew sets the gun up and fires for as long as there is a target |
| Folded Black Hawk, folded Apache | The ground crew unfolds them, then they take off and join the fight |

Three contracts end in a battle: **Light armor to the fight**, **Stryker assault** and **Heavy armor to the fight**. Bring the vehicles in, then support them until the hostile column is destroyed. You are paid even if some are lost, but you keep more of the fee when they survive.

## Countermeasures

`1` drops flares, which pull heat-seeking missiles away. `2` drops chaff, which breaks radar locks and decoys radar-guided missiles. The warning on screen names the missile and the key. Counts are per aircraft and are reloaded with the other ammunition.

| Aircraft | Flares | Chaff |
| --- | --- | --- |
| UH-60 | 30 | 30 |
| CH-47 | 180 | 60 |
| CH-53 | 60 | 60 |
| MH-60R | 32 | 32 |
| V-22 | 150 | 60 |
| OH-58 Upgrades II and III | 30 | 30 |
| AH-64 | 60 | 30 |
| RAH-66 | 30 | 30 |
| CH-180L | 120 | 120 |
| C-130J | 300 | 120 |
| C-17 | 650 (900 with FORT) | 450 (600 with FORT) |
| MQ-84K | 25 | 25 |

Totals follow published dispenser fits where there are any. How a mixed load is split between flares and chaff is a choice, and the numbers for the Comanche, which never entered service, and the fictional CH-180L are estimates. The Little Bird and the first two Kiowas have no dispensers.

## Testing mode

**Testing mode** on the main menu starts a separate company with every aircraft, upgrade and ground vehicle unlocked. Your career save is not read or changed. The tablet gains a **Testing** page: repair and rearm anywhere, endless ammunition or fuel, no damage, practice targets, loads to lift, weather, time of day, and moving to any site. Every package is already owned, so you can swap them freely on the **Aircraft** page. The Hercules can be moved to any airfield with a long runway. Nothing from testing mode is saved.

## Flight sticks and HOTAS

Plug the stick in, press any button on it, then open **Flight stick** from the main or pause menu. Separate sticks, throttles and pedals work together. The game guesses a layout; **Guided setup** asks you to move each control and press a few buttons. Every axis and button can be set by hand, reversed or cleared, with a dead zone and response curve.

In assisted flight the middle of the throttle holds height, forward climbs and back descends. In manual flight the throttle is the collective and takes over once it matches the current setting. In the gunner seat the stick aims the gun. The keyboard keeps working with a stick connected: a held key overrides the stick on that axis, and a collective key or hover hold takes over from the throttle until you move the lever again. Gamepads need no setup.

## Autopilot

A $5,000 upgrade for any aircraft, on the Packages page in the hangar. It stays in with every package and fit. `5` turns it on and off.

- It flies to the tracked contract's next stop, or home when you have no contract, and climbs over the terrain on the way.
- **Helicopters** take off, fly there and land on the pad. Over a sling load or a drop zone they stop and hand you the controls. They stop short of a fight.
- **Airplanes** take off when lined up on a runway, line up at the other end, fly the approach, land and brake. They go around if the approach is bad.
- Once you have hooked up, dropped, loaded or unloaded, it counts down three seconds and flies the next leg by itself, then the next accepted contract. `5` during the countdown cancels.
- Airplanes taxi to the runway and turn round on their own.
- Moving the stick gives you the controls straight away. `H` stops a helicopter in a hover.

The simple hover and cruise hold on `H` is still free.

## Gunner seat

`Z` steps through the weapons and then to none. Guns that are not selected rest pointing straight out of their door, or straight ahead under the nose.

With a weapon aboard, `Y` puts you on the gun while an AI pilot flies. It takes off if needed, flies to the job or the nearest hostiles, and holds the aircraft so the selected weapon can bear. `W S` moves closer or farther, `Space` and `Left Shift` change height, `A D` reverses the circle, `H` marks a point to circle, `V` looks at the target, `C` switches between the gun and the outside view, and the wheel zooms. `Y` gives you the controls back.

## Weapons

`Z` selects, left click or `K` fires. Look at a target: the sight settles on it when it is inside the weapon's arc. Bombs show where they will land.

Every aircraft with hardpoints has its own list of stores, and each mount is picked separately on the **Fit** page, so the two sides never have to match. The support rating drops when a side carries no weapon. Every gun kicks: the mount slides back, the view jumps and the airframe takes the push, more for bigger calibers. Muzzle flash, tracers, smoke, recoil feel and sound are set per gun (`FIRE` in `src/12_data.js`, `VOICE` in `src/17_audio.js`), and rotary barrels spin up and coast down.

All sound is worked out in code (`src/17_audio.js`), with no recordings. Each aircraft has its own voice in `ENGV`, and its rotor beat follows the real blade count and rotor speed of the model. `ENGV` also sets each airframe's resonance, overtones, thump shape and one or two tones no other aircraft has (`sig`). Guns and explosions are built sample by sample, three takes each, a few milliseconds a frame after the first click. Direction, distance, Doppler, echo and the muffling of the cockpit are applied live, and a limiter stops loud moments from clipping.

People are sculpted in `src/14_body.js` and drawn at three levels of detail. Ground tiles, trees, power-line towers and people are only drawn where the view or the sun's shadow can show them (`Engine.sees` in `src/10_env.js`).

The Seahawk has four wing mounts, set to 4 Hellfires each at the start. Its fits add a bay machine gun, a 46 mm cannon whose rounds follow a locked target, 20 LM-44 Vesuvius munitions that pick their own targets, or torpedoes. The EWAR fit swaps the hook and cabin for a radome, a target designator and a jammer. The submarine hunter fit swaps them for a dipping sonar and 25 sonobuoys.

The Osprey starts with a twin 14.5 mm door gun on the left that takes a third of the bay. Upgrade II adds a rack of 12 Hellfires in the bay, 20 mm cannons on both sides, or a 105 mm howitzer firing out of the ramp with 24 rounds, or 40 with the external racks. Upgrade III adds a tail radar with gunpods, torpedoes with sonobuoys, or gunpods with 250 lb bombs, and keeps the whole bay and the hook.

The Little Bird carries either people or weapons, never cargo. It starts with 7.62 mm gunners on both sides, or six infantry on the outside benches. Upgrade I adds two pods of 14 rockets, two Hellfires a side, and 20 mm, twin 14.5 mm, 12.7 mm or 7.62 mm gunpods. Upgrade II makes it quieter, so hostiles notice it later and hit it less. Upgrade III adds a mine setter with 8 mines, a radar jammer pod, and lines that blast a lane through a minefield, each with 7.62 mm gunpods.

**Nose hyper gatling turret (Little Bird and every Kiowa).** A square 7.62 mm turret that fires 5,600 rounds a minute, with 8,000 rounds on the Little Bird and 12,000 on the Kiowa. The barrels spin for three quarters of a second before the first round leaves, and tapping the trigger again while they still turn cuts that wait. It costs 540 to 620 lb, speed and seats, and on the Kiowa it replaces the nose twin, the belly turret and the rear seats.

The Kiowa has a pylon on each side for a 7.62 mm, three-barrel 16.2 mm (320 RPM) or 20 mm gun pod, 7 rockets, one Hellfire, or a supply container for the pylon supply contracts. Upgrade I adds a sling hook. Upgrade II adds pairs of Hellfires, a Maverick, 30 mm pods and a twin 14.5 mm nose gun that swings 10 degrees each way. Upgrade III stretches the airframe, adds two outer pylons and two seats, or a 25 mm belly turret in place of the seats. The turret finds its own targets, fires 30 rounds, folds into the bay to reload and comes back out. `U` tells it to hold fire.

The Apache has a chin gun that follows your view and four hardpoints. Pick 4 Hellfires, a 32-rocket pod or 2 Mavericks for each one on the **Fit** page. Upgrade I puts a radar on the mast that finds hidden vehicles and high aircraft, and gives the 30 mm rounds fins that follow a locked target. Upgrade II adds four more chin guns: 50 mm semi-automatic (120 RPM), 30 mm incendiary, 27 mm (1,870 RPM) and twin 14.5 mm (400 RPM). Upgrade III swaps both engines for one jet, which pushes whenever you fly nose down or hold a cruise.

The Comanche has a left and a right weapon bay, loaded separately on the **Fit** page like the Apache's hardpoints. Each bay takes 3 Hellfires, 2 Mavericks, 1 HARM or 1 Sidewinder, or stays empty, and only the bay that is firing opens its door. It also has a three-barrel 20 mm chin gun that folds away when you are not using it. With the doors shut and no external wings, radars see it at 1,050 m instead of 3,700 m and need twice as long to lock on. HARMs only follow radars, Sidewinders only follow aircraft and drones, Harpoons only follow ships. Upgrade I bolts on wings with four pylons for 4 Hellfires, 2 Mavericks, 4 HARMs, 2 Sidewinders or 2 Harpoons each, and gives up the stealth until you take them off on the **Fit** page. Upgrade II adds armor, a rack of 30 sonobuoys and a link to drones launched by ships and ground units, which use no bay space: `U` calls them overhead, and firing sends one at your target or drops a torpedo on a submarine contact. Upgrade III adds the cruise missile.

The cruise missile drops from the belly, unfolds its wings and follows the ground to the locked target, the contract's target, or the point you aimed at, up to 50 km away. Press `U` to fly it yourself from its nose camera while the Comanche holds position. The flight controls steer, `Space` and `Shift` set the throttle, `C` changes the view, and fire detonates its 340 kg warhead. `U` again hands it back to the autopilot.

The CH-180L starts with two optional 12.7 mm gatlings at the ramp. Upgrade I adds a 155 mm howitzer that replaces the bay, lowers through the belly before it fires, moves only 5 degrees and shoves the aircraft backwards (12 rounds); a side 105 mm howitzer (36 rounds) and a side 27 mm cannon, alone or together; or a ramp rack of 48 Hellfires. Upgrade II adds the tall radome, four jamming pods and the longest radar range, with jamming that lasts twice as long. Upgrade III adds 12 vertical launch cells. Each missile splits into four munitions that chase their own targets.

**UD-8 Godray drones** (Comanche Upgrade II, AC-130 drone pods, C-17 drone center): press `U`, or select them and fire. The AI pilot circles the aircraft in a safe area while you fly each drone from its nose camera, starting about 600 m from the target. Steer with the flight keys, stick or mouse and hit the target: the drone explodes, and the next one starts on the next target. An orange marker stays on the current target, or sits at the edge of the screen and says which way to turn. Hostiles are outlined in red, even behind trees and hills. `K` or a click detonates early, `U` returns to the aircraft, and drones that have not exploded are not used up.

`U` works the mission system: it jams radars in a radar fit and drops a sonobuoy in a submarine hunter fit, and on a Comanche or a Hercules with drone pods it starts a UD-8 Godray, or on the Comanche takes over a flying cruise missile. `F` lowers the dipping sonar.

The C-17's munition bay fires sideways like the AC-130: fly a left-hand circle, or press `Y` and let the AI pilot fly it. The 40 mm PER fires 90 rounds a minute, reaches further than any other gun and does great damage, but only when it hits directly. The 155 mm howitzer pushes the whole aircraft sideways and has the largest blast of any gun.

## Radar, naval and strike contracts

| Contract | Needs | Job |
| --- | --- | --- |
| AWACS support | Radar fit | Circle a battlefield and tag targets for friendly armor and infantry |
| SAM strike | Radar fit or jammer pod | Stay low, jam the radars, pop up and destroy each site |
| Jamming escort | Radar fit or jammer pod | Cover a transport past radar sites |
| Overdue trawler | Radar fit | Check radar contacts at sea until you find the right boat |
| ASW strike | Submarine hunter | Find and sink submarines before they reach the carrier group |
| Fast-boat defence | Support 4 | Sink attack boats running at the carrier |
| Column strike | Support 8 | Break up a convoy driving out of a militia outpost |
| Sea rescue | Rescue hoist | Hoist survivors from a life raft |
| Mechanized assault | Osprey Upgrade I | Carry a missile buggy and its infantry to the front, then support their attack |
| Battalion airlift, Emplacement support | Osprey Upgrade I | Move large troop groups, or a gun on the hook with its crew in the cabin |
| Tiltrotor express, Same-hour parts | Osprey | Urgent freight on a clock only a tiltrotor can beat |
| Special operations raid | Little Bird Upgrade II | Fly operators in quietly, stand off while they set a charge, pick them up and bring them home |
| Road denial | Mine setter | Lay mines on a road before a hostile column arrives |
| Minefield breach | Mine clearing lines | Clear a lane so friendly armor can cross |
| Forest hunt | Apache Upgrade I or Comanche | Find vehicles hidden under the trees with the mast radar and destroy them |
| High intercept | Apache Upgrade I or Comanche | Shoot down recon drones circling far overhead before they finish |
| Ghost reconnaissance, Coastal radar survey | Comanche without wings | Photograph radar sites without letting one lock on |
| Corvette strike | Support 8 | Sink missile corvettes before they reach the carrier group |
| Drone strike command, Ship-launched drone strike | Comanche Upgrade II | Fly UD-8 Godray drones into hostile positions, with a bonus for each drone kill |
| Linked submarine hunt | Comanche Upgrade II | Find submarines and have ship drones drop the torpedoes |
| Bunker breaker, Command ship strike | Comanche cruise missile bay | Break a target only the cruise missile can hurt |
| Cruise missile trials | Comanche cruise missile bay | Fly the missile by hand through gates and into a target |
| Tanker track | Hercules refueling set or C-17 | Fly a steady track while helicopters take fuel from your hoses |
| Tunnel complex strike | MOAB | Collapse a tunnel system nothing else can reach |
| Gunship raid, Armor park raid, Overwatch orbit, Road interdiction | AC-130 | Circle and work the side guns |
| Radar seizure | EC-130 | Take over an air defence site and hold it until ground troops arrive |
| Fleet blackout | EC-130 | Blind a group of warships while they are attacked |
| Strike package escort, Air defense suppression | EC-130 | Keep radars blind for friendly aircraft |
| Airborne command post | EC-130 | Direct a ground battle from above |
| Light armor to the fight, Stryker assault, Heavy armor to the fight | C-17, CH-180L, and the C-130 for the light one | Bring army vehicles to an airfield under threat, then support their attack |
| Armored platoon, Stryker brigade, folded helicopter and convoy airlifts, Abrams rapid deployment | C-17 | Load several vehicles in one flight and drive them out at the other end |
| Battalion deployment, Theater resupply, Outsize freight charter, Data center move, Regional evacuation | C-17 | Loads that only the biggest bay can take |
| Contested airlift | C-17 FORT | Fly armor past missile sites and attack drones and let the turrets deal with them |
| Stand-off drone raid, Long-range armor hunt | C-17 drone center | Strike from far outside their reach |
| Unmanned air defense strike, Delta wing strike | C-17 with the MQ-84K | Fly the drone in while the Globemaster stays away |
| Mothership fire support | C-17 munition bay | Circle and work the side guns |
| VIP vehicle transport | C-17, C-130, CH-180L | Fly collector cars from an international airport to a private airstrip |

## Work made for each aircraft

Some customers ask for an aircraft by name. The contract board lists that work first, under *Made for the ...*, and always holds a few jobs the aircraft on the flight line can do in its present fit.

| Aircraft | Contracts |
| --- | --- |
| Black Hawk | Rooftop and dockside shuttles, winter feed, ski-lift towers, buoy placement, fire crew rappel, downed aircrew rescue, air assault by rope |
| Chinook | Mountain huts, snow groomers, relief airdrops, flood evacuation, container bridge, artillery raid |
| Sea Stallion | Mine sweeping tow, downed helicopter and fighter jet recovery, armored vehicle lift, heavy airdrops, seed and fertilizer |
| Seahawk | Vertical replenishment, ship to shore medevac, boarding team, plus buoys, fire crews and mine sweeping |
| Osprey | Parachute assault, carrier onboard delivery, disaster medical team, remote test range run |
| Little Bird | Power line inspection, elk herd count, stranded hikers, surgeon shuttle, film crews, rope technicians, rooftop team insertion |
| Kiowa | Artillery spotting, convoy scout, trail crew shuttle, rapid response drop, plus inspections and herd counts |
| Apache | Convoy overwatch, drone swarm defence, armor park strike, target designation |
| Comanche | Ghost reconnaissance, coastal radar survey, radar hunt, silent armor strike, drone interception, corvette strike, drone strike command, submarine hunt, bunker breaker, command ship strike, missile trials |
| CH-180L | Mass evacuation, relief megadrop, field hospital move, whole house move, rescue submersible rush, rocket stage transfer, tracked and wheeled armor airlift, folded helicopter transport |
| Hercules | Airport freight, machinery and vehicle airlift, shift change, hospital transfer and evacuation flights, battalion rotation, relief and container airdrops, mass parachute drop, airtanker attacks, Humvee rotation, HIMARS rapid move, gun battery and truck company airlifts |

How the new kinds of work are flown:

- **Airdrops**: fly over the smoke and press the cargo key (`G`) to push a bundle out. The closer it lands, the better the fee. For paratroopers the same key is the green light.
- **Rope teams**: hover 8 to 30 m over the mark and hold still while they slide down.
- **Inspections and herd counts**: pass each point low and slow until the camera is done. Herds bolt if you crowd them.
- **Artillery spotting**: stand off, point the nose at a position and hold it in clear view. The guns do the rest.
- **Convoys**: fly ahead of the trucks and clear each ambush. They stop short of any you leave.
- **Mine sweeping**: tow the sled low past every mine and stay high enough to clear the blast.
- **Evacuations**: several pickups, then one drop-off. You need seats for everyone at once.

The carrier CVN Resolute sits off Port Calder. It has landing pads, fuel, ammunition and its own cargo runs.

## Cargo bay contracts

These need a cabin, so refurbish the Black Hawk interior first.

| Standing | Contracts |
| --- | --- |
| From the start | Backcountry post round, Window glass delivery, Fresh catch express, Workshop exchange, Hatchery run |
| Local Contractor | Payroll run, Clinic supply round, Museum transfer, Survey camp exchange, Mess hall exchange |
| Established and up | Outpost supply round, Avionics exchange, Relay station refit, Bulk bay freight, Winter relief round, Field workshop exchange |

Rounds visit several places and pay at each stop. Exchanges bring a second load back. Fragile freight breaks in hard banks, sharp pull-ups and heavy landings.

## Daily contracts

The whole board is replaced every midnight in game time. Contracts you accepted stay yours, and offers you take are topped up during the day.

## Site-404 (spoiler)

A containment facility sits in the far north-west corner of the map and is on no chart. Land on its helipad to put it on your map and open contracts for the Foundation: containment crates, specimen tanks, cells and vaults, breach supplies, task force transport and a few cover stories. At most three are on the board at a time.

The setting (the SCP Foundation, Mobile Task Forces, object classes and emblem) comes from the [SCP Wiki](https://scp-wiki.wikidot.com) community and is used under [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/). The Site-404 material in `06_sites_xscp.js` and `18_zscp.js` is shared under the same license.

## Building

Source is in `src/`. `npm install && node build.mjs` writes `index.html`.
