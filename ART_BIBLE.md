# The Neptune Line — Art Bible & Isometric Asset Architecture

## Visual Direction
- **Aesthetic:** High-resolution 90s sci-fi anime pixel art (*Galaxy Express 999* × *Cowboy Bebop* × *VA-11 Hall-A*).
- **Proportions:** Realistic adult anatomy (approx. 7–7.5 heads tall) for all main characters, passengers, and strangers. No chibi proportions.
- **Color Script:**
  - **Act I (Inner Corridor):** Deep twilight indigo shadows, warm brass/tungsten interiors, golden-violet Venus clouds, rust Mars canyon light.
  - **Act II (Gas Giant Ring):** Noir amber/ochre lamplight, methane-rain sheen, golden Saturnian ring glow, crimson/gold Jovian bands.
  - **Act III (Ice Giant Frontier):** Crisp deep cobalt-navy shadows, luminous electric-cyan auroras, silver-blue frosted glass.
- **Camera Perspective:**
  - **Stations (`assets/stations/`):** Elevated ~28°–30° isometric three-quarter view looking diagonally down the orbital rail platform alongside the docked train bay.
  - **Space Travel Vistas (`assets/travel/`):** Sweeping wide 16:9 isometric / 3/4 orbital rail vistas with planetary bodies and mag-rail viaduct curving into deep space.
  - **Car Interiors (`assets/interiors/`):** Consistent ~30° isometric cutaway view looking diagonally down the length of the carriage aisle (front-left to back-right or back-left to front-right), with wide panoramic starfield windows along the far wall and clean floor planes for placing full-body characters and modular upgrades.
  - **Modular Upgrades (`assets/upgrades/`):** Transparent PNG props rendered at the exact same ~30° isometric angle so Lv.1 → Lv.2 → Lv.3 upgrades snap cleanly onto dedicated anchor slots inside each car interior.
  - **Full-Body Characters (`assets/characters/`):** Standing 3/4 isometric view, crisp pixel-art shading, transparent PNGs standardized to `160px` canvas height (feet aligned to a consistent baseline so every captain, passenger, and stranger stands cleanly on the isometric car floors and station platforms).

---

## Folder Structure
```text
assets/
├── bg/                     # Title key art & UI backdrops
├── captains/               # 1:1 bust portraits (dialogue / HUD)
├── npcs/                   # 1:1 NPC bust portraits (encounters / hurdles)
├── trains/                 # Side-profile locomotive sprites (Tier 1–4 incl. Cobalt Chicken)
├── stations/               # Full isometric station platform backgrounds (1280×720)
├── travel/                 # Full 3/4 isometric space travel vistas (1280×720)
├── interiors/              # Isometric cutaway train car interiors (1280×720)
├── upgrades/               # Modular transparent isometric interior upgrade props
└── characters/
    ├── captains/           # Full-body realistic pixel art Captains (transparent PNG)
    ├── passengers/         # Full-body realistic pixel art Passengers (transparent PNG)
    └── strangers/          # Full-body realistic pixel art Mysterious Strangers & Bosses
```

---

## Production Waves
- **Wave 1 (Complete in this batch — 16 Core Assets across all 6 Pillars):**
  - **Stations (3):** Venus Cloudport, Titan Amber Docks, Neptune/Triton Terminus
  - **Space Travel Vistas (2):** Venus–Earth Orbital Corridor, Saturn Rings Run
  - **Car Interiors (4):** Engine Cab, Jazz Bar Car, Dining Car, Sleeper Car
  - **Modular Upgrades (3):** Bar Neon Counter & Jukebox (Lv.3), Dining Brass Ramen/Espresso Galley (Lv.3), Sleeper Cobalt Star-Berth Pod (Lv.3)
  - **Full-Body Captains (2):** Capt. Mira Vance, Capt. Kaelen "Spike" Sato
  - **Full-Body Passengers & Strangers (3):** Miles (Jazz Saxophonist), Lady Mireille (Europa Sightseer), Hooded 999 Drifter
- **Wave 2 (Planned Next):**
  - Remaining Stations: Earth Orbital Ring, Mars Redline Depot, Ceres Belt Customs, Io Sulfur Forge, Europa Ice-Lock, Ganymede Hub, Enceladus Geyser Halt, Miranda Rift, Titania Observatory, Proteus Relay
  - Remaining Space Travel Vistas: Mars Redline, Asteroid Belt Blockade, Jupiter Moons, Uranus Tilted Rings, Neptune Cobalt Aurora
  - Remaining Car Interiors: Observation Dome, Hydroponics Car, Mail & Cargo Car, Aux Capacitor Car, Drone Repair Bay
  - Remaining Modular Upgrades: Lv.1/Lv.2/Lv.3 sets for every car (24+ modular pieces)
  - Remaining Full-Body Characters: Capt. Elena Rostova, Capt. Orson Bell, Inspector Vane, Master Conductor Solis, Bounty Courier, Orbital Botanist, Off-Duty Engineer, Retired 999 Brakeman
