// The Neptune Line — Persistent Roguelite Meta-Profile & Active Run State
window.NL = window.NL || {};

(function () {
  const META_KEY = 'neptune_line_meta_v1';
  const RUN_KEY  = 'neptune_line_run_v1';

  function defaultMeta() {
    const captains = {};
    NL.CAPTAINS.forEach(c => {
      captains[c.id] = { xp: 0, rank: 1, runs: 0, victories: 0, totalMiles: 0 };
    });
    return {
      starlight: 40, // Friendly starter Guild Starlight
      unlockedLocos: ['iron_comet'],
      sandboxUnlockAll: false, // Optional toggle so players can test-drive The Cobalt Chicken anytime
      selectedCaptain: 'mira',
      selectedLoco: 'iron_comet',
      captains,
      totalRuns: 0,
      victories: 0,
      bestScore: 0,
      muted: false,
      volume: 0.55
    };
  }

  NL.loadMeta = function () {
    try {
      const raw = localStorage.getItem(META_KEY);
      if (!raw) return defaultMeta();
      const parsed = JSON.parse(raw);
      const base = defaultMeta();
      const merged = Object.assign(base, parsed);
      merged.captains = Object.assign(base.captains, parsed.captains || {});
      return merged;
    } catch (e) {
      return defaultMeta();
    }
  };

  NL.saveMeta = function (meta) {
    try { localStorage.setItem(META_KEY, JSON.stringify(meta)); } catch (e) {}
  };

  NL.saveRun = function (run) {
    try {
      if (!run) localStorage.removeItem(RUN_KEY);
      else localStorage.setItem(RUN_KEY, JSON.stringify(run));
    } catch (e) {}
  };

  NL.loadRun = function () {
    try {
      const raw = localStorage.getItem(RUN_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  };

  NL.xpForNextRank = function (rank) {
    return rank * 120;
  };

  NL.awardCaptainXP = function (meta, captainId, xpGain, milesGain, victory) {
    const c = meta.captains[captainId] || { xp: 0, rank: 1, runs: 0, victories: 0, totalMiles: 0 };
    c.xp += Math.round(xpGain);
    c.totalMiles += Math.round(milesGain);
    c.runs += 1;
    if (victory) c.victories += 1;
    let rankedUp = false;
    while (c.rank < 5 && c.xp >= NL.xpForNextRank(c.rank)) {
      c.xp -= NL.xpForNextRank(c.rank);
      c.rank += 1;
      rankedUp = true;
    }
    meta.captains[captainId] = c;
    return { rank: c.rank, rankedUp };
  };

  NL.getCaptainById = function (id) {
    return NL.CAPTAINS.find(c => c.id === id) || NL.CAPTAINS[0];
  };

  NL.getLocoById = function (id) {
    return NL.LOCOMOTIVES.find(l => l.id === id) || NL.LOCOMOTIVES[0];
  };

  // Compute all derived train capabilities from Locomotive + Upgrades + Coupled Cars + Captain Rank + VIPs
  NL.computeTrainStats = function (run, meta) {
    const loco = NL.getLocoById(run.locoId);
    const cap  = NL.getCaptainById(run.captainId);
    const cMeta = (meta && meta.captains && meta.captains[run.captainId]) || { rank: 1 };
    const rank = cMeta.rank || 1;
    const upg = run.locoUpgrades || { engine: 0, cooling: 0, shield: 0, hull: 0, tank: 0 };

    let topSpeed = (loco.stats.topSpeed + upg.engine * 12) * cap.bonuses.speedMult;
    let heatCap  = (loco.stats.heatCap + upg.cooling * 18) * cap.bonuses.heatCapMult;
    let coolRate = (loco.stats.coolRate * (1 + upg.cooling * 0.20)) * cap.bonuses.coolMult;
    let fuelCap  = loco.stats.fuelCap + upg.tank * 30;
    let fuelEff  = loco.stats.fuelEff * (1 + upg.engine * 0.08) * cap.bonuses.fuelMult;
    let hullMax  = loco.stats.hullMax + upg.hull * 22 + (run.bonusMaxHull || 0);
    let shieldCap = loco.stats.shieldCap + upg.shield * 22;
    let maxCars  = loco.stats.maxCars;
    let shieldRegen = 4.2 + upg.shield * 0.8;
    let hullRegen = 0;
    let totalSeats = 2; // Cab jump-seats
    let farePerSec = 0.6;
    let comfortTick = 0;
    let radarBonus = 0;
    let tipMult = cap.bonuses.tipMult + (loco.tipBonus || 0);
    let armorMult = 1 - (loco.armorBonus || 0);
    let tollDiscount = cap.bonuses.tollDiscount || 0;
    let provPerLeg = 0;

    // Captain Rank passive perks
    if (cap.id === 'mira') {
      if (rank >= 2) coolRate *= 1.10;
      if (rank >= 5) hullMax += 15;
    } else if (cap.id === 'orson') {
      if (rank >= 2) fuelEff *= 1.15;
      if (rank >= 3) radarBonus += 0.25;
      if (rank >= 4) maxCars += 1;
    }

    // Cars contribution
    (run.cars || []).forEach((car, idx) => {
      const def = NL.CAR_TYPES[car.type];
      if (!def) return;
      const st = def.statsPerLevel[(car.level || 1) - 1] || def.statsPerLevel[0];
      totalSeats += st.seats || 0;
      let carFare = st.farePerSec || 0;
      // Synergy: Dining Car boosts adjacent cars' fare by +20%!
      const prevCar = run.cars[idx - 1];
      const nextCar = run.cars[idx + 1];
      if ((prevCar && prevCar.type === 'dining') || (nextCar && nextCar.type === 'dining')) {
        carFare *= 1.20;
      }
      if (cap.id === 'elena' && rank >= 3 && (car.type === 'dining' || car.type === 'sleeper')) {
        carFare *= 1.20;
      }
      farePerSec += carFare;
      comfortTick += st.comfortTick || 0;
      radarBonus += st.radarBonus || 0;
      fuelCap += st.fuelBonus || 0;
      topSpeed += st.speedBonus || 0;
      heatCap += st.heatBonus || 0;
      shieldRegen += st.shieldRegen || 0;
      hullRegen += st.hullRegen || 0;
      provPerLeg += st.provPerLeg || 0;
    });

    // VIP aboard perks
    (run.vips || []).forEach(v => {
      if (v.comfortBonus) comfortTick += v.comfortBonus;
      if (v.coolBonus) coolRate *= (1 + v.coolBonus);
      if (v.speedBonus) topSpeed += v.speedBonus;
      if (v.tipBonus) tipMult += v.tipBonus;
      if (v.radarBonus) radarBonus += v.radarBonus;
    });

    return {
      topSpeed: Math.round(topSpeed),
      heatCap: Math.round(heatCap),
      coolRate,
      fuelCap: Math.round(fuelCap),
      fuelEff,
      hullMax: Math.round(hullMax),
      shieldCap: Math.round(shieldCap),
      maxCars,
      shieldRegen,
      hullRegen,
      totalSeats,
      farePerSec,
      comfortTick,
      radarBonus: Math.min(0.85, radarBonus),
      tipMult,
      armorMult,
      tollDiscount,
      provPerLeg
    };
  };

  NL.createNewRun = function (meta) {
    const cap = NL.getCaptainById(meta.selectedCaptain);
    const loco = NL.getLocoById(meta.selectedLoco);
    const cMeta = (meta.captains && meta.captains[cap.id]) || { rank: 1 };
    const startCars = [
      { id: 'c1', type: 'sleeper', level: 1, cd: 0 },
      { id: 'c2', type: 'dining', level: 1, cd: 0 }
    ];
    if (cap.startingCar && cap.startingCar !== 'sleeper' && cap.startingCar !== 'dining') {
      startCars.push({ id: 'c3', type: cap.startingCar, level: 1, cd: 0 });
    }

    const startCredits = 95 + (cap.id === 'kaelen' && cMeta.rank >= 5 ? 60 : 0);

    const run = {
      captainId: cap.id,
      locoId: loco.id,
      stationIndex: 0, // Start docked at Venus Cloudport
      phase: 'station', // 'station' | 'transit' | 'hurdle_intro' | 'gameover' | 'victory'
      credits: startCredits,
      starlightEarned: 0,
      provisions: 6,
      comfort: 82, // 0..100
      passengers: 6,
      cars: startCars,
      locoUpgrades: { engine: 0, cooling: 0, shield: 0, hull: 0, tank: 0 },
      bonusMaxHull: 0,
      vips: [],
      stationOffers: null,
      encounterDone: false,
      currentEncounter: null,
      seenEncounters: [],
      // Driving telemetry
      throttle: 0.55, // 0..1.25 (above 1.0 = Overdrive)
      speed: 0,
      heat: 12,
      fuel: 0,
      hull: 0,
      shield: 0,
      shieldActive: 0, // timer > 0 means shield pulse is flared up!
      legDist: 0,
      legTarget: 0,
      totalMiles: 0,
      hazardsDeflected: 0,
      salutesDone: 0,
      activeGauntlet: null,
      pace: 1.0, // 1.0 Cozy or 1.5 Brisk
      runTimeSec: 0,
      log: ['Boarded at Venus Cloudport. Next stop: Earth Orbital Ring.']
    };

    const st = NL.computeTrainStats(run, meta);
    run.fuel = st.fuelCap;
    run.hull = st.hullMax;
    run.shield = st.shieldCap;
    run.passengers = Math.min(st.totalSeats, 6);
    NL.generateStationOffers(run, meta);
    return run;
  };

  NL.generateStationOffers = function (run, meta) {
    const station = NL.STATIONS[run.stationIndex];
    // Pick 3 random car types to offer at this station's rail yard
    const allCarIds = Object.keys(NL.CAR_TYPES);
    const shuffled = allCarIds.slice().sort(() => Math.random() - 0.5);
    const carsForSale = shuffled.slice(0, 3);

    // Pick 2-3 VIP passengers looking to board (scaled by Act)
    const vipPool = NL.VIP_POOL.slice().sort(() => Math.random() - 0.5);
    const actMult = station.act === 1 ? 1.0 : station.act === 2 ? 1.35 : 1.75;
    const vipsOffered = vipPool.slice(0, 3).map((v, idx) => ({
      ...v,
      uid: 'vip_' + run.stationIndex + '_' + idx + '_' + Math.floor(Math.random() * 999),
      fare: Math.round(v.fare * actMult),
      starlight: Math.round(v.starlight * (station.act === 3 ? 1.4 : 1.0)),
      destIndex: Math.min(NL.STATIONS.length - 1, run.stationIndex + v.legs)
    }));

    // Pick 1 unseen encounter appropriate for this act
    const eligible = NL.ENCOUNTERS.filter(e =>
      e.acts.includes(station.act) && !(run.seenEncounters || []).includes(e.id)
    );
    const pool = eligible.length ? eligible : NL.ENCOUNTERS.filter(e => e.acts.includes(station.act));
    const enc = pool[Math.floor(Math.random() * pool.length)] || NL.ENCOUNTERS[0];

    run.stationOffers = { carsForSale, vipsOffered };
    run.currentEncounter = enc ? enc.id : null;
    run.encounterDone = false;
  };
})();
