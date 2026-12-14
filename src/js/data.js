// The Neptune Line — Core Game Data, Route, Locomotives, Cars, Captains & Encounters
window.NL = window.NL || {};

NL.CAPTAINS = [
  {
    id: 'mira',
    name: 'Capt. Mira Vance',
    title: 'Steam-to-Mag Chief Engineer',
    portrait: 'assets/captains/mira.png',
    quote: '"Give me half a tank of deuterium and a decent wrench—we’ll make Triton by sunrise."',
    perkTitle: 'Steady Boiler',
    perkDesc: '+20% Heat Capacity, +25% Coolant Vent power, and starts with a Workshop Drone Bay.',
    startingCar: 'workshop',
    bonuses: { heatCapMult: 1.20, coolMult: 1.25, speedMult: 1.0, tipMult: 1.0, fuelMult: 1.0, tollDiscount: 0 },
    rankPerks: [
      'Rank 2: +10% Reactor Cooling',
      'Rank 3: Station repairs cost 20% less',
      'Rank 4: Overdrive generates 15% less heat',
      'Rank 5: +15 Max Hull on every run'
    ]
  },
  {
    id: 'kaelen',
    name: 'Capt. Kaelen "Spike" Sato',
    title: 'Ex-Bounty Express Runner',
    portrait: 'assets/captains/kaelen.png',
    quote: '"Whatever happens, happens. Just keep the jazz spinning and the throttle north of redline."',
    perkTitle: 'Midnight Overdrive',
    perkDesc: '+14% Top Speed, +30% Bar Car tips, and starts with a Jazz Bar Car.',
    startingCar: 'bar',
    bonuses: { heatCapMult: 1.0, coolMult: 1.0, speedMult: 1.14, tipMult: 1.22, fuelMult: 1.0, tollDiscount: 0.15 },
    rankPerks: [
      'Rank 2: +15% Shield Deflection bonus credits',
      'Rank 3: Bar Car cooldown 20% faster',
      'Rank 4: +10% Top Speed in Overdrive',
      'Rank 5: Starts every run with +60₵'
    ]
  },
  {
    id: 'elena',
    name: 'Capt. Elena Rostova',
    title: 'Orbital Botanist & Host',
    portrait: 'assets/captains/elena.png',
    quote: '"Space is cold enough already. A warm meal and green leaves keep the void outside the glass."',
    perkTitle: 'Warm Hospitality',
    perkDesc: '+25% Passenger Satisfaction & Tips, slower comfort decay, and starts with a Hydroponics Car.',
    startingCar: 'hydroponics',
    bonuses: { heatCapMult: 1.0, coolMult: 1.0, speedMult: 1.0, tipMult: 1.25, fuelMult: 1.05, tollDiscount: 0 },
    rankPerks: [
      'Rank 2: +2 Free Provisions at every station',
      'Rank 3: Dining & Sleeper cars earn +20% fares',
      'Rank 4: +15% Starlight earned at run end',
      'Rank 5: Passengers never drop below 40% morale'
    ]
  },
  {
    id: 'orson',
    name: 'Capt. Orson Bell',
    title: 'Old 999 Line Veteran',
    portrait: 'assets/captains/orson.png',
    quote: '"Forty years on the outer rails, and Neptune still hums the same lonely chord."',
    perkTitle: 'Guild Pass & Horn',
    perkDesc: '-25% Station/Toll costs, double Whistle Salute rewards, and starts with an Observation Dome.',
    startingCar: 'observation',
    bonuses: { heatCapMult: 1.08, coolMult: 1.08, speedMult: 1.04, tipMult: 1.10, fuelMult: 1.12, tollDiscount: 0.25 },
    rankPerks: [
      'Rank 2: +15% Fuel Efficiency',
      'Rank 3: Radar spots hazards 25% earlier',
      'Rank 4: +1 Extra Car Slot on any locomotive',
      'Rank 5: +20% Guild Starlight on every run'
    ]
  }
];

NL.LOCOMOTIVES = [
  {
    id: 'iron_comet',
    tier: 1,
    name: 'Iron Comet Mk-IV',
    subtitle: 'Classic Orbital Steam-Mag Hybrid',
    sprite: 'assets/trains/iron_comet.png',
    unlockCost: 0,
    desc: 'Riveted charcoal iron and honest brass gauges. She rattles past Mach 4, but she never quits on a conductor.',
    stats: {
      topSpeed: 100,
      heatCap: 100,
      coolRate: 18,
      fuelCap: 120,
      fuelEff: 1.0,
      hullMax: 100,
      shieldCap: 100,
      maxCars: 5
    },
    palette: {
      body: '#323a46',
      trim: '#d69e4e',
      accent: '#ff8a3d',
      glow: '#52e5ff',
      trail: '#ff9642'
    },
    whistleNotes: [220, 277.18, 329.63] // Warm brass A-major steam chord
  },
  {
    id: 'aurelia_bullet',
    tier: 2,
    name: 'Aurelia Bullet',
    subtitle: 'Retro-Futuristic Ivory Streamliner',
    sprite: 'assets/trains/aurelia_bullet.png',
    unlockCost: 110,
    desc: 'Built for the Venus–Europa luxury circuit. Silky acceleration, panoramic glass, and passengers tip 15% more.',
    stats: {
      topSpeed: 128,
      heatCap: 115,
      coolRate: 23,
      fuelCap: 145,
      fuelEff: 1.15,
      hullMax: 110,
      shieldCap: 115,
      maxCars: 6
    },
    passive: '+15% Passenger Fares & Smooth Cruise',
    tipBonus: 0.15,
    palette: {
      body: '#dfd8c8',
      trim: '#d8a648',
      accent: '#49d8ff',
      glow: '#72f0ff',
      trail: '#ffe082'
    },
    whistleNotes: [293.66, 369.99, 440.0] // Bright D-major chime
  },
  {
    id: 'valkyrie',
    tier: 3,
    name: 'Valkyrie Freightliner',
    subtitle: 'Armored Twin-Reactor Heavy Hauler',
    sprite: 'assets/trains/valkyrie.png',
    unlockCost: 240,
    desc: 'Forged at Io for the Asteroid Belt and Saturn ring storms. Shrugs off debris and pulls a massive consist.',
    stats: {
      topSpeed: 120,
      heatCap: 145,
      coolRate: 26,
      fuelCap: 180,
      fuelEff: 1.12,
      hullMax: 155,
      shieldCap: 145,
      maxCars: 7
    },
    passive: '-25% Hazard Hull Damage & Huge Capacity',
    armorBonus: 0.25,
    palette: {
      body: '#6e242d',
      trim: '#9aa4b2',
      accent: '#ff9d3b',
      glow: '#ffae42',
      trail: '#ff6d3a'
    },
    whistleNotes: [164.81, 207.65, 246.94] // Deep resonant E-major freight horn
  },
  {
    id: 'cobalt_chicken',
    tier: 4,
    name: 'The Cobalt Chicken',
    subtitle: 'Apex Deep-Space Hyper-Express',
    sprite: 'assets/trains/cobalt_chicken.png',
    unlockCost: 420,
    desc: 'The mythical cobalt-blue crown jewel of the Sol Rail Guild. Whisper-quiet cryogenic core, blisteringly sleek hull, and an electric-blue plasma wake that turns heads from Venus to Triton.',
    stats: {
      topSpeed: 162,
      heatCap: 175,
      coolRate: 36,
      fuelCap: 220,
      fuelEff: 1.35,
      hullMax: 165,
      shieldCap: 175,
      maxCars: 8
    },
    passive: 'Apex Class: +25% Fares, +20% Shield Power, Cryo-Pulse Overdrive',
    tipBonus: 0.25,
    armorBonus: 0.20,
    palette: {
      body: '#1646a8',
      trim: '#43e8ff',
      accent: '#f5c542',
      glow: '#3ceeff',
      trail: '#2998ff'
    },
    whistleNotes: [261.63, 329.63, 392.0, 523.25, 659.25] // Shimmering Cmaj9 cobalt fanfare!
  }
];

NL.CAR_TYPES = {
  sleeper: {
    id: 'sleeper',
    name: 'Sleeper Car',
    short: 'Sleeper',
    icon: '🛏️',
    cost: 65,
    upgradeCosts: [75, 130],
    color: '#5b7db1',
    desc: 'Cozy star-view berths. Adds +4 passenger capacity per level and keeps morale steady on long legs.',
    abilityName: 'Dim Berths',
    abilityDesc: 'Restores +12% Comfort and +10% Shield charge.',
    cooldown: 16,
    statsPerLevel: [
      { seats: 4, farePerSec: 0.7, comfortTick: 0.25 },
      { seats: 7, farePerSec: 1.2, comfortTick: 0.45 },
      { seats: 10, farePerSec: 1.9, comfortTick: 0.75 }
    ]
  },
  dining: {
    id: 'dining',
    name: 'Dining Car',
    short: 'Dining',
    icon: '🍜',
    cost: 80,
    upgradeCosts: [90, 150],
    color: '#d98c4a',
    desc: 'Warm noodles, espresso, and white-linen tables. Converts provisions into hearty credits and high passenger joy.',
    abilityName: 'Dinner Bell',
    abilityDesc: 'Uses 1 Provision → +18% Comfort & instant +28₵ tips!',
    cooldown: 14,
    statsPerLevel: [
      { seats: 3, farePerSec: 1.3, comfortTick: 0.45 },
      { seats: 5, farePerSec: 2.1, comfortTick: 0.75 },
      { seats: 7, farePerSec: 3.1, comfortTick: 1.10 }
    ]
  },
  bar: {
    id: 'bar',
    name: 'Jazz Bar Car',
    short: 'Bar',
    icon: '🍸',
    cost: 95,
    upgradeCosts: [105, 175],
    color: '#b84b6a',
    desc: 'Dim brass lamps, upright bass, and Neptune-blue cocktails. Highest tips per minute and steadies nerves in storms.',
    abilityName: 'House Pour',
    abilityDesc: 'Sparks a jazz set: +38₵ tips & +14% Comfort!',
    cooldown: 18,
    statsPerLevel: [
      { seats: 3, farePerSec: 1.8, comfortTick: 0.35 },
      { seats: 5, farePerSec: 2.9, comfortTick: 0.60 },
      { seats: 7, farePerSec: 4.3, comfortTick: 0.90 }
    ]
  },
  observation: {
    id: 'observation',
    name: 'Observation Dome',
    short: 'Observ.',
    icon: '🔭',
    cost: 90,
    upgradeCosts: [100, 165],
    color: '#46a8b8',
    desc: 'Curved armored glass ceiling. Huge scenic fare bonus near gas/ice giants + spots track hazards earlier.',
    abilityName: 'Stargaze Chime',
    abilityDesc: 'Reveals & clears minor dust ahead, +16% Comfort & +18₵.',
    cooldown: 17,
    statsPerLevel: [
      { seats: 3, farePerSec: 1.1, comfortTick: 0.55, radarBonus: 0.22 },
      { seats: 5, farePerSec: 1.8, comfortTick: 0.85, radarBonus: 0.38 },
      { seats: 7, farePerSec: 2.7, comfortTick: 1.25, radarBonus: 0.55 }
    ]
  },
  cargo: {
    id: 'cargo',
    name: 'Mail & Cargo Car',
    short: 'Cargo',
    icon: '📦',
    cost: 70,
    upgradeCosts: [85, 140],
    color: '#9e7c52',
    desc: 'Armored Guild freight hold. Generates steady mail payouts every leg and boosts max Fuel storage.',
    abilityName: 'Reserve Tap',
    abilityDesc: 'Siphons +12 Fuel from auxiliary drums & +22₵ mail bonus.',
    cooldown: 22,
    statsPerLevel: [
      { seats: 0, farePerSec: 1.5, fuelBonus: 25 },
      { seats: 0, farePerSec: 2.5, fuelBonus: 45 },
      { seats: 0, farePerSec: 3.8, fuelBonus: 70 }
    ]
  },
  hydroponics: {
    id: 'hydroponics',
    name: 'Hydroponics Car',
    short: 'Hydro',
    icon: '🌿',
    cost: 85,
    upgradeCosts: [95, 155],
    color: '#4ea36b',
    desc: 'Warm sunlit greenery humming through the void. Grows free Provisions each leg and gently restores passenger calm.',
    abilityName: 'Mist Canopy',
    abilityDesc: 'Harvests +2 Provisions and restores +10% Comfort.',
    cooldown: 20,
    statsPerLevel: [
      { seats: 1, farePerSec: 0.6, comfortTick: 0.55, provPerLeg: 2 },
      { seats: 2, farePerSec: 1.1, comfortTick: 0.85, provPerLeg: 3 },
      { seats: 3, farePerSec: 1.7, comfortTick: 1.20, provPerLeg: 5 }
    ]
  },
  capacitor: {
    id: 'capacitor',
    name: 'Aux Capacitor Car',
    short: 'Capacitor',
    icon: '⚡',
    cost: 100,
    upgradeCosts: [115, 185],
    color: '#4287f5',
    desc: 'Secondary mag-coils and cryo-banks. Boosts Top Speed, Shield recharge, and Heat capacity.',
    abilityName: 'Cryo Flush',
    abilityDesc: 'Instantly dumps -35° Reactor Heat & +28 Shield!',
    cooldown: 16,
    statsPerLevel: [
      { seats: 0, speedBonus: 12, heatBonus: 20, shieldRegen: 2.2 },
      { seats: 0, speedBonus: 22, heatBonus: 38, shieldRegen: 4.0 },
      { seats: 0, speedBonus: 34, heatBonus: 60, shieldRegen: 6.2 }
    ]
  },
  workshop: {
    id: 'workshop',
    name: 'Drone Repair Bay',
    short: 'Workshop',
    icon: '🔧',
    cost: 90,
    upgradeCosts: [105, 165],
    color: '#7a8a9c',
    desc: 'Tethered spider-drones weld micro-fractures on the fly. Passively repairs Hull in transit.',
    abilityName: 'Patch Hull',
    abilityDesc: 'Dispatches drones: +14 Hull & -15° Heat.',
    cooldown: 19,
    statsPerLevel: [
      { seats: 0, hullRegen: 0.45 },
      { seats: 0, hullRegen: 0.85 },
      { seats: 0, hullRegen: 1.35 }
    ]
  }
};

NL.LOCO_UPGRADES = [
  { id: 'engine', name: 'Plasma Injectors', icon: '🔥', maxLvl: 4, baseCost: 55, stepCost: 45, desc: '+12 Top Speed & +8% Fuel Efficiency per level' },
  { id: 'cooling', name: 'Cryo-Radiator Fins', icon: '❄️', maxLvl: 4, baseCost: 50, stepCost: 40, desc: '+18 Max Heat & +20% Coolant Vent power per level' },
  { id: 'shield', name: 'Mag-Deflector Prow', icon: '🛡️', maxLvl: 4, baseCost: 55, stepCost: 45, desc: '+22 Max Shield & wider deflection window per level' },
  { id: 'hull', name: 'Composite Plating', icon: '🔩', maxLvl: 4, baseCost: 50, stepCost: 40, desc: '+22 Max Hull & immediate +20 Hull patch per level' },
  { id: 'tank', name: 'Deuterium Cryo-Tank', icon: '⛽', maxLvl: 4, baseCost: 45, stepCost: 35, desc: '+30 Max Fuel & refills +25 Fuel on upgrade' }
];

// 3-Act Sol System Route: Venus -> Earth -> Mars -> [Hurdle I: Belt] -> Jupiter Moons -> Saturn Moons -> [Hurdle II: Rings] -> Uranus Moons -> [Hurdle III: Triton Squall] -> Neptune Terminus
NL.STATIONS = [
  // ACT I — THE INNER CORRIDOR
  {
    id: 'venus',
    act: 1,
    actName: 'ACT I · THE INNER CORRIDOR',
    name: 'Venus Cloudport',
    body: 'Terraformed Venus',
    tagline: 'Floating brass docks above golden-violet cloud seas.',
    theme: 'venus',
    distanceFromPrev: 0,
    hazardLevel: 0,
    fuelPrice: 2.0,
    repairPrice: 2.2,
    provPrice: 9,
    scenicMult: 1.1,
    isStart: true
  },
  {
    id: 'earth',
    act: 1,
    actName: 'ACT I · THE INNER CORRIDOR',
    name: 'Earth Orbital Ring',
    body: 'Earth',
    tagline: 'Jazz clubs, tether elevators, and the blue marble turning below.',
    theme: 'earth',
    distanceFromPrev: 1850,
    hazardLevel: 1,
    fuelPrice: 2.1,
    repairPrice: 2.3,
    provPrice: 10,
    scenicMult: 1.25
  },
  {
    id: 'mars',
    act: 1,
    actName: 'ACT I · THE INNER CORRIDOR',
    name: 'Mars Redline Depot',
    body: 'Mars',
    tagline: 'Rust-red canyon switchyards—last warm coffee before the Belt.',
    theme: 'mars',
    distanceFromPrev: 2150,
    hazardLevel: 1.4,
    fuelPrice: 2.3,
    repairPrice: 2.2,
    provPrice: 11,
    scenicMult: 1.15
  },
  {
    id: 'ceres_hurdle',
    act: 1,
    actName: 'ACT I · MAJOR HURDLE',
    name: 'Ceres Belt Blockade',
    body: 'Asteroid Belt & Jovian Slip-Gate',
    tagline: 'Dense rockfields, Syndicate toll-cutters, and the jump-gate to Jupiter.',
    theme: 'belt',
    distanceFromPrev: 2450,
    hazardLevel: 2.3,
    fuelPrice: 2.8,
    repairPrice: 2.8,
    provPrice: 13,
    scenicMult: 1.2,
    isHurdle: true,
    hurdleId: 'belt_blockade',
    jumpText: 'ENGAGE JOVIAN SLIP-GATE → ACT II'
  },

  // ACT II — THE GAS GIANT RING
  {
    id: 'io',
    act: 2,
    actName: 'ACT II · THE GAS GIANT RING',
    name: 'Io Sulfur Forge',
    body: 'Jupiter · Io',
    tagline: 'Volcanic plumes paint the rails gold. Best rail-smiths in the system.',
    theme: 'io',
    distanceFromPrev: 2100,
    hazardLevel: 2.0,
    fuelPrice: 2.4,
    repairPrice: 1.9,
    provPrice: 13,
    scenicMult: 1.4
  },
  {
    id: 'europa',
    act: 2,
    actName: 'ACT II · THE GAS GIANT RING',
    name: 'Europa Ice-Lock',
    body: 'Jupiter · Europa',
    tagline: 'Lantern-lit glass domes above warm abyssal seas. High-rolling tourists.',
    theme: 'europa',
    distanceFromPrev: 2250,
    hazardLevel: 2.1,
    fuelPrice: 2.6,
    repairPrice: 2.5,
    provPrice: 12,
    scenicMult: 1.55
  },
  {
    id: 'ganymede',
    act: 2,
    actName: 'ACT II · THE GAS GIANT RING',
    name: 'Ganymede Hub',
    body: 'Jupiter · Ganymede',
    tagline: 'Crossroads of the outer worlds. Neon ramen stalls and transfer freight.',
    theme: 'ganymede',
    distanceFromPrev: 2350,
    hazardLevel: 2.2,
    fuelPrice: 2.5,
    repairPrice: 2.4,
    provPrice: 11,
    scenicMult: 1.45
  },
  {
    id: 'titan',
    act: 2,
    actName: 'ACT II · THE GAS GIANT RING',
    name: 'Titan Amber Docks',
    body: 'Saturn · Titan',
    tagline: 'Methane rain streaks the glass while Saturn’s rings arch overhead.',
    theme: 'titan',
    distanceFromPrev: 2650,
    hazardLevel: 2.6,
    fuelPrice: 2.4,
    repairPrice: 2.6,
    provPrice: 12,
    scenicMult: 1.75
  },
  {
    id: 'enceladus',
    act: 2,
    actName: 'ACT II · THE GAS GIANT RING',
    name: 'Enceladus Geyser Halt',
    body: 'Saturn · Enceladus',
    tagline: 'Ice geysers chill every radiator. Stock up before the Cassini Ring-Storm.',
    theme: 'enceladus',
    distanceFromPrev: 2400,
    hazardLevel: 2.7,
    fuelPrice: 2.6,
    repairPrice: 2.5,
    provPrice: 13,
    scenicMult: 1.65
  },
  {
    id: 'cassini_hurdle',
    act: 2,
    actName: 'ACT II · MAJOR HURDLE',
    name: 'Cassini Ring-Storm',
    body: 'Saturn Outer Ring & Uranian Jump-Gate',
    tagline: 'Magnetosphere lightning and the Phantom Express guard the outer jump.',
    theme: 'saturn_storm',
    distanceFromPrev: 2800,
    hazardLevel: 3.3,
    fuelPrice: 3.0,
    repairPrice: 3.0,
    provPrice: 14,
    scenicMult: 1.8,
    isHurdle: true,
    hurdleId: 'cassini_storm',
    jumpText: 'ENGAGE URANIAN JUMP-GATE → ACT III'
  },

  // ACT III — THE ICE GIANT FRONTIER
  {
    id: 'miranda',
    act: 3,
    actName: 'ACT III · THE ICE GIANT FRONTIER',
    name: 'Miranda Rift Station',
    body: 'Uranus · Miranda',
    tagline: 'Railways bolted to twenty-kilometer ice cliffs in pale cyan twilight.',
    theme: 'miranda',
    distanceFromPrev: 2550,
    hazardLevel: 3.1,
    fuelPrice: 2.9,
    repairPrice: 2.7,
    provPrice: 14,
    scenicMult: 1.85
  },
  {
    id: 'titania',
    act: 3,
    actName: 'ACT III · THE ICE GIANT FRONTIER',
    name: 'Titania Observatory',
    body: 'Uranus · Titania',
    tagline: 'Quiet astronomers listening to deep-space harmonics and old 999 songs.',
    theme: 'titania',
    distanceFromPrev: 2650,
    hazardLevel: 3.3,
    fuelPrice: 3.0,
    repairPrice: 2.8,
    provPrice: 14,
    scenicMult: 1.9
  },
  {
    id: 'proteus',
    act: 3,
    actName: 'ACT III · THE ICE GIANT FRONTIER',
    name: 'Proteus Relay',
    body: 'Neptune · Proteus',
    tagline: 'Last lantern before Neptune’s cobalt abyss. Check your shields and whistle.',
    theme: 'proteus',
    distanceFromPrev: 2750,
    hazardLevel: 3.6,
    fuelPrice: 3.1,
    repairPrice: 2.9,
    provPrice: 15,
    scenicMult: 2.0
  },
  {
    id: 'triton_terminus',
    act: 3,
    actName: 'ACT III · GRAND FINALE',
    name: 'Neptune Terminus',
    body: 'Neptune · Triton Lighthouse',
    tagline: 'The cobalt lighthouse at the edge of Sol. Every rail ends here—and begins again.',
    theme: 'neptune',
    distanceFromPrev: 3150,
    hazardLevel: 4.1,
    fuelPrice: 0,
    repairPrice: 0,
    provPrice: 0,
    scenicMult: 2.5,
    isHurdle: true,
    hurdleId: 'triton_squall',
    isTerminus: true
  }
];

NL.HURDLES = {
  belt_blockade: {
    id: 'belt_blockade',
    act: 1,
    title: 'ACT I HURDLE · CERES CUSTOMS BLOCKADE',
    speaker: 'Inspector Vane — Belt Syndicate',
    portrait: 'assets/npcs/inspector.png',
    intro: '"Hold your throttle, Conductor. No inner-system rattletrap crosses the Jovian Slip-Gate without paying Belt Tribute—or proving you can outrun our debris sweepers."',
    options: [
      {
        label: 'Pay Syndicate Toll (90₵) — Safe Gate Clearance',
        desc: 'Deducts 90₵ (reduced by Captain discount). Smooth jump to Jupiter with +10% Morale.',
        type: 'pay',
        cost: 90
      },
      {
        label: 'Redline Through the Rockfield! (Active Gauntlet)',
        desc: 'Run hot past the cutter! Keep Shields ready for debris waves—earn +85₵ & +25 Starlight on arrival.',
        type: 'gauntlet',
        rewardCredits: 85,
        rewardStarlight: 25
      },
      {
        label: 'Share Vintage Bar Stock / Provisions (3 Prov)',
        desc: 'Bribe the night-shift officer with warm food & liquor. Clears the gate cleanly (+15 Starlight).',
        type: 'provisions',
        cost: 3,
        rewardStarlight: 15
      }
    ]
  },
  cassini_storm: {
    id: 'cassini_storm',
    act: 2,
    title: 'ACT II HURDLE · THE CASSINI RING-STORM',
    speaker: 'Miles — Lounge Saxophonist',
    portrait: 'assets/npcs/jazzman.png',
    intro: '"Hear that hum on the rails? Saturn’s magnetic shear is lighting up the gap—and the old Phantom Express is pacing us on the parallel line. How are we taking the jump-gate, Cap?"',
    options: [
      {
        label: 'Ride the Magnetic Surge! (High-Intensity Storm Run)',
        desc: 'Deflect lightning & ring-ice while venting reactor heat. Big payoff: +135₵ & +40 Starlight!',
        type: 'gauntlet',
        rewardCredits: 135,
        rewardStarlight: 40
      },
      {
        label: 'Hire Ring-Pilot Escort Tug (140₵)',
        desc: 'Pay a Titan tug to dampen the magnetic wake. Milder crossing, +15% Passenger Comfort.',
        type: 'pay',
        cost: 140
      },
      {
        label: 'Salute the Phantom Express (Whistle & Steady Cruise)',
        desc: 'Requires 75%+ Passenger Comfort. The ghost locomotive opens a calm slipstream (+30 Starlight)!',
        type: 'comfort_check',
        minComfort: 75,
        rewardStarlight: 30
      }
    ]
  },
  triton_squall: {
    id: 'triton_squall',
    act: 3,
    title: 'FINALE · THE TRITON HELIOPAUSE SQUALL',
    speaker: 'Master Conductor Solis — Neptune Terminus',
    portrait: 'assets/npcs/guildmaster.png',
    intro: '"Welcome to the cobalt edge, Conductor. The Triton Lighthouse beacon is lit—bring your passengers through the final cryo-squall intact, and the Neptune Line remembers your name forever."',
    options: [
      {
        label: 'Full-Honors Final Approach! (Grand Finale Gauntlet)',
        desc: 'Brave the Heliopause waves to dock at Triton Terminus in glory! Massive +65 Starlight bonus.',
        type: 'gauntlet',
        rewardCredits: 160,
        rewardStarlight: 65
      },
      {
        label: 'Conservative Cryo-Glide (Costs 25 Fuel)',
        desc: 'Burn auxiliary reserve to hold the shield dome steady—calmer approach, +35 Starlight.',
        type: 'fuel_check',
        cost: 25,
        rewardStarlight: 35
      }
    ]
  }
};

// Short, punchy Cowboy-Bebop / GE999 style station vignettes (never a wall of text!)
NL.ENCOUNTERS = [
  {
    id: 'sax_stowaway',
    acts: [1, 2, 3],
    title: 'Midnight Saxophone on Platform 4',
    speaker: 'Miles, Wandering Musician',
    portrait: 'assets/npcs/jazzman.png',
    text: '"Missed my transfer to Europa. Let me ride in the lounge for a leg and I’ll play slow blues till the passengers forget how far home is."',
    choices: [
      { label: 'Welcome aboard, play us out (+20% Comfort, +12 Starlight)', effect: { comfort: 20, starlight: 12 } },
      { label: 'Charge half-fare (+45₵, +8% Comfort)', effect: { credits: 45, comfort: 8 } }
    ]
  },
  {
    id: 'venetian_tea',
    acts: [1],
    title: 'Cloud-Tea Merchant',
    speaker: 'Venusian Tea Broker',
    portrait: 'assets/captains/elena.png',
    text: '"Fresh saffron-leaf grown under Venusian mirrors! Smells like rain on warm brass. Take a crate before Mars dust gets into your vents."',
    choices: [
      { label: 'Buy a crate (-25₵ → +4 Provisions, +10% Comfort)', costCredits: 25, effect: { provisions: 4, comfort: 10 } },
      { label: 'Trade rail-weather notes (+18₵, +1 Provision)', effect: { credits: 18, provisions: 1 } }
    ]
  },
  {
    id: 'syndicate_audit',
    acts: [1, 2],
    title: 'Surprise Manifest Check',
    speaker: 'Inspector Vane',
    portrait: 'assets/npcs/inspector.png',
    text: '"Random safety inspection, Conductor. Your boiler pressure log looks... creative. Care to file an expedited clearance?"',
    choices: [
      { label: 'Pay minor stamp fee (-35₵ → +10 Shield, smooth sail)', costCredits: 35, effect: { shield: 20, comfort: 5 } },
      { label: 'Invite him to inspect the clean cab (+25₵ bonus if Hull > 70%, else -20₵)', effect: { checkHull: 70, passCredits: 25, failCredits: -20 } }
    ]
  },
  {
    id: 'old_engineer',
    acts: [1, 2, 3],
    title: 'Retired 999 Brakeman',
    speaker: 'Old Brakeman',
    portrait: 'assets/captains/orson.png',
    text: '"Saw a blue streak out past Saturn once—called it the Cobalt Chicken. Fastest thing on rails. Here, tighten your third injector valve."',
    choices: [
      { label: 'Listen & tune valves (+18 Fuel, +15 Hull)', effect: { fuel: 18, hull: 15 } },
      { label: 'Buy him a drink (-15₵ → +18 Starlight, +12% Comfort)', costCredits: 15, effect: { starlight: 18, comfort: 12 } }
    ]
  },
  {
    id: 'io_foundry',
    acts: [2],
    title: 'Sulfur-Forge Scrap Deal',
    speaker: 'Io Rail-Smith',
    portrait: 'assets/captains/mira.png',
    text: '"Got surplus titanium plating fresh off the volcanic smelters. Ugly as sin, tougher than a Jovian squall."',
    choices: [
      { label: 'Bolt it on (-40₵ → +35 Hull & +10 Max Hull)', costCredits: 40, effect: { hull: 35, maxHullBonus: 10 } },
      { label: 'Just grab free coolant canisters (+12 Fuel, -30° Heat)', effect: { fuel: 12, heat: -30 } }
    ]
  },
  {
    id: 'europa_diplomat',
    acts: [2],
    title: 'Sub-Ice Ocean Chocolatier',
    speaker: 'Europa Artisan',
    portrait: 'assets/captains/elena.png',
    text: '"These truffles melt if they miss the Titan express. Carry my chilled trunk and I’ll tip like an admiral."',
    choices: [
      { label: 'Stow in cryo-lock (+65₵, +2 Provisions)', effect: { credits: 65, provisions: 2 } },
      { label: 'Share samples with passengers (+25% Comfort, +14 Starlight)', effect: { comfort: 25, starlight: 14 } }
    ]
  },
  {
    id: 'titan_noir',
    acts: [2],
    title: 'Rain on the Amber Glass',
    speaker: 'Drifter in a Wet Trenchcoat',
    portrait: 'assets/captains/kaelen.png',
    text: '"No questions, Cap. Just a quiet berth out past the rings and a double whiskey. I pay in Guild Starlight and hard coin."',
    choices: [
      { label: 'Slide him a key (+55₵, +16 Starlight)', effect: { credits: 55, starlight: 16 } },
      { label: 'Decline politely & top off fuel (+24 Fuel)', effect: { fuel: 24 } }
    ]
  },
  {
    id: 'uranus_whisper',
    acts: [3],
    title: 'The Deep-Space Radio Choir',
    speaker: 'Titania Astronomer',
    portrait: 'assets/npcs/guildmaster.png',
    text: '"Listen—Neptune’s magnetosphere sings in C-major when a train crosses Uranus. Record the signal for Triton Terminus."',
    choices: [
      { label: 'Patch it into the train PA (+22% Comfort, +22 Starlight)', effect: { comfort: 22, starlight: 22 } },
      { label: 'Sync shields to the frequency (+30 Hull, +25 Fuel)', effect: { hull: 30, fuel: 25 } }
    ]
  },
  {
    id: 'bounty_tip',
    acts: [1, 2, 3],
    title: 'Overdue Guild Mail Sack',
    speaker: 'Harbor Dispatcher',
    portrait: 'assets/captains/kaelen.png',
    text: '"Three bags of love letters and synth-records missed the last freighter. Toss ’em in your cab for an instant courier bonus."',
    choices: [
      { label: 'Haul the mail (+55₵, +8 Starlight)', effect: { credits: 55, starlight: 8 } },
      { label: 'Take fuel vouchers instead (+28 Fuel, +15₵)', effect: { fuel: 28, credits: 15 } }
    ]
  },
  {
    id: 'cryo_springs',
    acts: [2, 3],
    title: 'Enceladus Ice-Tea & Hot Springs',
    speaker: 'Station Host',
    portrait: 'assets/captains/elena.png',
    text: '"Ten minutes on the steam-deck and your crew will feel human again. First kettle’s on the house."',
    choices: [
      { label: 'Rest the whole consist (+24% Comfort, +18 Hull)', effect: { comfort: 24, hull: 18 } },
      { label: 'Pack cryo-provisions (+4 Provisions, +18 Fuel)', effect: { provisions: 4, fuel: 18 } }
    ]
  }
];

// Boardable VIP Passengers / Contracts offered at stations
NL.VIP_POOL = [
  { name: 'Renzo (Jazz Bassist)', role: 'Musician', fare: 55, starlight: 8, legs: 2, perk: 'Boosts Comfort while aboard', comfortBonus: 0.25 },
  { name: 'Dr. Lin (Cryo-Biologist)', role: 'Scientist', fare: 70, starlight: 12, legs: 2, perk: '+10% Cooling efficiency aboard', coolBonus: 0.10 },
  { name: 'Sora (Bounty Courier)', role: 'Courier', fare: 85, starlight: 10, legs: 2, perk: '+8 Top Speed while aboard', speedBonus: 8 },
  { name: 'Lady Mireille', role: 'Sightseer', fare: 110, starlight: 14, legs: 3, perk: 'Huge payout if Comfort ≥ 70%', luxury: true },
  { name: 'Guild Mail Trunk', role: 'Priority Mail', fare: 65, starlight: 6, legs: 1, perk: 'Quick 1-stop delivery payout' },
  { name: 'Master Chef Kenji', role: 'Chef', fare: 60, starlight: 10, legs: 2, perk: 'Saves Provisions & boosts tips', tipBonus: 0.15 },
  { name: 'Old Rail Cartographer', role: 'Navigator', fare: 75, starlight: 15, legs: 3, perk: 'Extended hazard radar while aboard', radarBonus: 0.25 },
  { name: 'Cobalt Guild Envoy', role: 'VIP', fare: 135, starlight: 22, legs: 3, perk: 'Prestigious Guild Starlight bonus!' }
];

// Planetary sky/visual color palettes for our hi-res pixel canvas renderer
NL.THEMES = {
  venus:        { skyTop: '#160d26', skyMid: '#3a1d42', skyBot: '#8f4c46', planetMain: '#e8a258', planetBand: '#c96d44', planetGlow: 'rgba(255,180,100,0.28)', railColor: '#ffcf70', cloudTint: 'rgba(240,170,115,0.22)', hasRings: false, planetSize: 210 },
  earth:        { skyTop: '#070e22', skyMid: '#10244a', skyBot: '#1d4570', planetMain: '#2b78c7', planetBand: '#4ab57c', planetGlow: 'rgba(95,195,255,0.30)', railColor: '#66e4ff', cloudTint: 'rgba(200,235,255,0.16)', hasRings: false, planetSize: 220 },
  mars:         { skyTop: '#140a14', skyMid: '#36181c', skyBot: '#6b2c24', planetMain: '#c95c38', planetBand: '#8c3522', planetGlow: 'rgba(235,115,75,0.25)', railColor: '#ff9452', cloudTint: 'rgba(220,120,80,0.14)', hasRings: false, planetSize: 195 },
  belt:         { skyTop: '#080912', skyMid: '#181a2b', skyBot: '#292434', planetMain: '#635c66', planetBand: '#47424a', planetGlow: 'rgba(255,160,80,0.16)', railColor: '#ffaa44', cloudTint: 'rgba(170,145,130,0.10)', hasRings: false, planetSize: 80, asteroids: true },
  io:           { skyTop: '#120a1c', skyMid: '#2c1928', skyBot: '#5c3322', planetMain: '#e0b343', planetBand: '#b85c27', planetGlow: 'rgba(255,190,70,0.28)', railColor: '#ffc84a', cloudTint: 'rgba(255,180,85,0.16)', hasRings: false, planetSize: 255, jupiterBg: true },
  europa:       { skyTop: '#060c1f', skyMid: '#122242', skyBot: '#27446b', planetMain: '#bfd8eb', planetBand: '#7d9db8', planetGlow: 'rgba(140,215,255,0.28)', railColor: '#7be8ff', cloudTint: 'rgba(170,225,255,0.15)', hasRings: false, planetSize: 240, jupiterBg: true },
  ganymede:     { skyTop: '#090d1f', skyMid: '#1a2240', skyBot: '#333b5e', planetMain: '#a69c92', planetBand: '#786e65', planetGlow: 'rgba(180,190,230,0.22)', railColor: '#7fd4ff', cloudTint: 'rgba(190,200,240,0.13)', hasRings: false, planetSize: 235, jupiterBg: true },
  titan:        { skyTop: '#110c14', skyMid: '#30211c', skyBot: '#614126', planetMain: '#d99e4e', planetBand: '#ad7332', planetGlow: 'rgba(245,185,95,0.28)', railColor: '#ffd06b', cloudTint: 'rgba(235,175,90,0.18)', hasRings: true, ringColor: 'rgba(235,205,150,0.55)', planetSize: 210 },
  enceladus:    { skyTop: '#070d1e', skyMid: '#152745', skyBot: '#2c4c73', planetMain: '#d7ecfa', planetBand: '#99c4e0', planetGlow: 'rgba(165,230,255,0.32)', railColor: '#88f2ff', cloudTint: 'rgba(195,240,255,0.18)', hasRings: true, ringColor: 'rgba(210,235,255,0.52)', planetSize: 205 },
  saturn_storm: { skyTop: '#0b081a', skyMid: '#24183d', skyBot: '#4a2b59', planetMain: '#d4ae72', planetBand: '#a37b49', planetGlow: 'rgba(195,120,255,0.32)', railColor: '#e08aff', cloudTint: 'rgba(195,130,255,0.16)', hasRings: true, ringColor: 'rgba(235,195,255,0.55)', planetSize: 235, storm: true },
  miranda:      { skyTop: '#050d1a', skyMid: '#0d263b', skyBot: '#18445e', planetMain: '#7ad7e3', planetBand: '#4fa8b8', planetGlow: 'rgba(110,230,245,0.28)', railColor: '#66f5ff', cloudTint: 'rgba(120,235,245,0.14)', hasRings: true, ringColor: 'rgba(155,240,255,0.35)', planetSize: 215, tiltedRings: true },
  titania:      { skyTop: '#060b1c', skyMid: '#102042', skyBot: '#1c3966', planetMain: '#8dc2d9', planetBand: '#5e8fa8', planetGlow: 'rgba(130,210,255,0.28)', railColor: '#7ae8ff', cloudTint: 'rgba(140,215,255,0.14)', hasRings: true, ringColor: 'rgba(160,225,255,0.32)', planetSize: 210, tiltedRings: true },
  proteus:      { skyTop: '#040818', skyMid: '#0b1840', skyBot: '#152d6e', planetMain: '#2864d6', planetBand: '#1a44a8', planetGlow: 'rgba(65,145,255,0.34)', railColor: '#48b8ff', cloudTint: 'rgba(85,165,255,0.16)', hasRings: false, planetSize: 230 },
  neptune:      { skyTop: '#030614', skyMid: '#081847', skyBot: '#113285', planetMain: '#1f5ce0', planetBand: '#3d8bff', planetGlow: 'rgba(60,180,255,0.42)', railColor: '#3ceeff', cloudTint: 'rgba(70,210,255,0.20)', hasRings: false, planetSize: 270, aurora: true }
};
