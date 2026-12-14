// The Neptune Line — Real-Time Train Driving Engine & Run Simulation
window.NL = window.NL || {};

NL.Engine = (function () {
  let meta = null;
  let run = null;
  let rafId = null;
  let lastTs = 0;
  let paused = false;

  let activeEvents = [];
  let eventSpawnTimer = 4.0;
  let nextEventId = 1;
  let whistleCd = 0;
  let coolantCd = 0;
  let incomeAccum = 0;
  let hudRefreshAccum = 0;
  let screen = 'title'; // 'title' | 'game'

  function logMsg(msg) {
    if (!run) return;
    run.log = run.log || [];
    run.log.unshift(msg);
    if (run.log.length > 18) run.log.length = 18;
  }

  function getStats() {
    return run ? NL.computeTrainStats(run, meta) : null;
  }

  function startLoop() {
    if (rafId) cancelAnimationFrame(rafId);
    lastTs = performance.now();
    const tick = (now) => {
      const rawDt = Math.min(0.08, Math.max(0.001, (now - lastTs) / 1000));
      lastTs = now;
      if (screen === 'game' && run) {
        if (!paused) update(rawDt);
        NL.Renderer.render(paused ? 0 : rawDt, run, activeEvents);
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
  }

  function spawnTrackEvent() {
    if (!run) return;
    const nextSt = NL.STATIONS[Math.min(NL.STATIONS.length - 1, run.stationIndex + 1)];
    const haz = (nextSt ? nextSt.hazardLevel : 1) + (run.activeGauntlet ? 1.5 : 0);
    const dims = NL.Renderer.getDimensions();
    const roll = Math.random();

    // Mix of hazards AND cozy/rewarding space moments!
    let type = 'debris';
    if (run.activeGauntlet) {
      if (roll < 0.48) type = 'debris';
      else if (roll < 0.80) type = 'flare';
      else if (roll < 0.92) type = 'cryo';
      else type = 'slipstream';
    } else {
      const dangerChance = Math.min(0.62, 0.24 + haz * 0.11);
      if (roll < dangerChance * 0.62) type = 'debris';
      else if (roll < dangerChance) type = 'flare';
      else if (roll < dangerChance + 0.14) type = 'cryo';
      else if (roll < dangerChance + 0.26) type = 'slipstream';
      else type = 'passing_train';
    }

    const st = getStats();
    const startX = dims.width + 65 + Math.round((st.radarBonus || 0) * 140);
    activeEvents.push({
      id: nextEventId++,
      type,
      x: startX,
      speedMult: type === 'passing_train' ? 2.1 : (type === 'flare' ? 1.25 : 1.05),
      isMagnetic: nextSt && (nextSt.theme === 'saturn_storm' || nextSt.theme === 'neptune' || nextSt.theme === 'proteus'),
      resolved: false,
      saluted: false,
      fade: 1.0
    });
  }

  function update(rawDt) {
    if (!run) return;
    const pace = run.pace || 1.0;
    const dt = rawDt * pace;

    if (whistleCd > 0) whistleCd = Math.max(0, whistleCd - rawDt);
    if (coolantCd > 0) coolantCd = Math.max(0, coolantCd - rawDt);

    if (run.phase !== 'transit') {
      NL.Audio.setSpeedRatio(0);
      return;
    }

    run.runTimeSec = (run.runTimeSec || 0) + rawDt;
    const st = getStats();
    const loco = NL.getLocoById(run.locoId);
    const cap = NL.getCaptainById(run.captainId);
    const cMeta = (meta.captains && meta.captains[run.captainId]) || { rank: 1 };
    const nextSt = NL.STATIONS[Math.min(NL.STATIONS.length - 1, run.stationIndex + 1)];

    // 1. Speed & Throttle Physics
    const outOfFuel = run.fuel <= 0;
    const effectiveThrottle = outOfFuel ? Math.min(run.throttle, 0.24) : run.throttle;
    const targetSpeed = st.topSpeed * effectiveThrottle;
    const accel = 44;
    if (run.speed < targetSpeed) run.speed = Math.min(targetSpeed, run.speed + accel * dt);
    else run.speed = Math.max(targetSpeed, run.speed - accel * 1.2 * dt);

    NL.Audio.setSpeedRatio(run.speed / Math.max(100, st.topSpeed));

    // Distance advancement
    const distStep = run.speed * dt * 0.44;
    run.legDist += distStep;
    run.totalMiles += distStep * 0.1;

    // 2. Fuel Burn
    if (!outOfFuel && run.throttle > 0.02) {
      const overdriveBurn = run.throttle > 1.0 ? 1.55 : 1.0;
      const fuelBurn = (0.36 + run.throttle * 0.92) * overdriveBurn / st.fuelEff;
      run.fuel = Math.max(0, run.fuel - fuelBurn * dt);
    }

    // 3. Reactor Heat & Passive Cooling
    const isOverdrive = run.throttle > 1.0;
    let heatGen = 0;
    if (run.throttle > 0.68) {
      heatGen = (run.throttle - 0.62) * (isOverdrive ? 26 : 12.5);
      if (cap.id === 'mira' && cMeta.rank >= 4 && isOverdrive) heatGen *= 0.85;
    }
    const passiveCool = run.throttle < 0.62 ? (st.coolRate * 0.48) : (st.coolRate * 0.15);
    run.heat = Math.max(0, Math.min(st.heatCap, run.heat + (heatGen - passiveCool) * dt));

    // Overheat warning & mild thermal strain if pegged at 100% heat
    if (run.heat >= st.heatCap - 0.5) {
      run.hull = Math.max(0, run.hull - 3.2 * dt);
      run.comfort = Math.max(0, run.comfort - 2.2 * dt);
      if (Math.random() < 0.06) {
        const d = NL.Renderer.getDimensions();
        NL.Renderer.addFloatText('REACTOR OVERHEAT! VENT [SPACE]', d.locoX + 95, d.trackY - 88, '#ff6448');
        NL.Renderer.triggerShake(3);
      }
    }

    // 4. Shield Recharge & Active Dome Timer
    if (run.shieldActive > 0) {
      run.shieldActive = Math.max(0, run.shieldActive - rawDt);
    } else {
      run.shield = Math.min(st.shieldCap, run.shield + st.shieldRegen * dt);
    }

    // 5. Workshop Passive Hull Regen
    if (st.hullRegen > 0 && run.hull < st.hullMax) {
      run.hull = Math.min(st.hullMax, run.hull + st.hullRegen * dt);
    }

    // 6. Car Ability Cooldowns
    (run.cars || []).forEach(c => {
      if (c.cd > 0) c.cd = Math.max(0, c.cd - dt);
    });

    // 7. Cozy Passenger Comfort & Passive Fare Tick
    const comfortDrift = (outOfFuel ? -1.4 : -0.34) + st.comfortTick * 0.42;
    const minComfort = (cap.id === 'elena' && cMeta.rank >= 5) ? 40 : 0;
    run.comfort = Math.max(minComfort, Math.min(100, run.comfort + comfortDrift * dt));

    const scenic = nextSt ? (nextSt.scenicMult || 1.0) : 1.0;
    const comfortMult = 0.55 + (run.comfort / 100) * 0.95;
    incomeAccum += st.farePerSec * scenic * comfortMult * st.tipMult * dt * 0.28;
    if (incomeAccum >= 1) {
      const whole = Math.floor(incomeAccum);
      run.credits += whole;
      incomeAccum -= whole;
    }

    // 8. Spawn & Update Track Events / Hazards
    const pct = run.legTarget > 0 ? run.legDist / run.legTarget : 0;
    if (pct < 0.88) {
      eventSpawnTimer -= dt;
      if (eventSpawnTimer <= 0) {
        spawnTrackEvent();
        const haz = (nextSt ? nextSt.hazardLevel : 1) + (run.activeGauntlet ? 1.8 : 0);
        eventSpawnTimer = Math.max(2.6, (7.6 - haz * 0.95) + Math.random() * 2.5);
      }
    }

    const dims = NL.Renderer.getDimensions();
    const noseX = dims.locoX + (dims.locoW || 240);
    for (let i = activeEvents.length - 1; i >= 0; i--) {
      const ev = activeEvents[i];
      const movePx = (145 + run.speed * 1.9) * ev.speedMult * dt;
      ev.x -= movePx;

      // Collision / Trigger Zone right at the locomotive prow!
      if (!ev.resolved && ev.x <= noseX + 16 && ev.x >= dims.locoX - 40) {
        if (ev.type === 'debris' || ev.type === 'flare') {
          ev.resolved = true;
          if (run.shieldActive > 0) {
            // CLEAN DEFLECTION!
            run.hazardsDeflected++;
            const bonus = (cap.id === 'kaelen' && cMeta.rank >= 2) ? 18 : 12;
            run.credits += bonus;
            NL.Audio.playDeflect();
            NL.Renderer.spawnImpactSparks(noseX, dims.trackY - 36, true);
            NL.Renderer.addFloatText(`DEFLECTED! +${bonus}₵`, noseX, dims.trackY - 78, '#66f5ff');
            logMsg(`Deflector prow shattered ${ev.type === 'debris' ? 'belt debris' : 'energy flare'} (+${bonus}₵).`);
          } else {
            // Direct hit!
            const rawDmg = (ev.type === 'debris' ? 14 : 11) * (1 + (nextSt.act - 1) * 0.2);
            const dmg = Math.round(rawDmg * st.armorMult);
            run.hull = Math.max(0, run.hull - dmg);
            if (ev.type === 'flare') {
              run.heat = Math.min(st.heatCap, run.heat + 22);
            }
            run.comfort = Math.max(minComfort, run.comfort - 7);
            NL.Audio.playHit();
            NL.Renderer.triggerShake(11);
            NL.Renderer.spawnImpactSparks(noseX, dims.trackY - 36, false);
            NL.Renderer.addFloatText(`HULL -${dmg}!`, noseX, dims.trackY - 78, '#ff614d');
            logMsg(`Took ${dmg} hull damage from ${ev.type === 'debris' ? 'micrometeoroid' : 'energy flare'}!`);
          }
        } else if (ev.type === 'cryo') {
          ev.resolved = true;
          run.heat = Math.max(0, run.heat - 32);
          NL.Audio.playCoolantVent();
          NL.Renderer.addFloatText('CRYO MIST -32° HEAT', noseX, dims.trackY - 76, '#90f4ff');
        } else if (ev.type === 'slipstream') {
          ev.resolved = true;
          run.legDist += 110;
          run.fuel = Math.min(st.fuelCap, run.fuel + 8);
          NL.Audio.playCoin();
          NL.Renderer.addFloatText('SLIPSTREAM! +8 FUEL', noseX, dims.trackY - 76, '#6bf5ff');
        }
      }

      if (ev.resolved) ev.fade -= dt * 3;
      if (ev.x < -180) activeEvents.splice(i, 1);
    }

    // 9. Check Hull Breach (Run End)
    if (run.hull <= 0) {
      finishRun(false);
      return;
    }

    // 10. Check Arrival at Next Station!
    if (run.legDist >= run.legTarget) {
      arriveAtNextStation();
      return;
    }

    // Periodic UI HUD sync (~10 Hz for smooth gauges without DOM thrash)
    hudRefreshAccum += rawDt;
    if (hudRefreshAccum >= 0.1) {
      hudRefreshAccum = 0;
      NL.UI.updateTransitHUD(run, meta, st, whistleCd, coolantCd);
    }
  }

  function arriveAtNextStation() {
    run.stationIndex = Math.min(NL.STATIONS.length - 1, run.stationIndex + 1);
    run.speed = 0;
    run.legDist = 0;
    run.legTarget = 0;
    activeEvents = [];

    const station = NL.STATIONS[run.stationIndex];
    const st = getStats();
    const cap = NL.getCaptainById(run.captainId);
    const cMeta = (meta.captains && meta.captains[run.captainId]) || { rank: 1 };

    NL.Audio.setAct(station.act);
    NL.Audio.playStationChime();

    // Leg arrival rewards: Gauntlet bonus, Hydroponics harvest, VIP deliveries!
    if (run.activeGauntlet) {
      const g = run.activeGauntlet;
      if (g.rewardCredits) run.credits += g.rewardCredits;
      if (g.rewardStarlight) run.starlightEarned += g.rewardStarlight;
      logMsg(`Cleared Hurdle Gauntlet! Earned +${g.rewardCredits || 0}₵ & +${g.rewardStarlight || 0}★ Starlight.`);
      run.activeGauntlet = null;
      NL.Renderer.triggerWarpFlash();
      NL.Audio.playJumpWarp();
    }

    // Base station fare payout
    const baseArrivalFare = Math.round((28 + run.passengers * 6) * (0.6 + run.comfort / 120) * st.tipMult);
    run.credits += baseArrivalFare;
    run.starlightEarned += 10 + station.act * 5;

    // Hydroponics harvest & Elena perk
    const bonusProv = st.provPerLeg + (cap.id === 'elena' && cMeta.rank >= 2 ? 2 : 0);
    if (bonusProv > 0) run.provisions += bonusProv;

    // Deliver VIPs who reached their destination!
    const remainingVips = [];
    (run.vips || []).forEach(v => {
      if (run.stationIndex >= v.destIndex) {
        const pay = (v.luxury && run.comfort >= 70) ? Math.round(v.fare * 1.45) : v.fare;
        run.credits += pay;
        run.starlightEarned += v.starlight;
        logMsg(`VIP Delivered: ${v.name} paid +${pay}₵ & +${v.starlight}★!`);
      } else {
        remainingVips.push(v);
      }
    });
    run.vips = remainingVips;

    // Refresh passenger headcount gently toward capacity
    run.passengers = Math.min(st.totalSeats, Math.max(4, Math.round(st.totalSeats * (0.65 + run.comfort / 280))));
    run.heat = Math.max(8, run.heat * 0.35);
    run.shield = st.shieldCap;

    logMsg(`Docked at ${station.name} (${station.body}). Fares collected: +${baseArrivalFare}₵.`);

    // Did we reach NEPTUNE TERMINUS?!
    if (station.isTerminus) {
      finishRun(true);
      return;
    }

    run.phase = 'station';
    NL.generateStationOffers(run, meta);
    NL.saveRun(run);
    NL.UI.renderGameView(run, meta);
  }

  function finishRun(victory) {
    run.phase = victory ? 'victory' : 'gameover';
    run.speed = 0;
    activeEvents = [];

    const cap = NL.getCaptainById(run.captainId);
    const cMeta = (meta.captains && meta.captains[run.captainId]) || { rank: 1 };
    let starlightTotal = run.starlightEarned + run.stationIndex * 12 + (victory ? 120 : 15);
    if (cap.id === 'elena' && cMeta.rank >= 4) starlightTotal = Math.round(starlightTotal * 1.15);
    if (cap.id === 'orson' && cMeta.rank >= 5) starlightTotal = Math.round(starlightTotal * 1.20);

    const xpGain = 50 + run.stationIndex * 22 + (victory ? 140 : 0) + run.hazardsDeflected * 5;
    const score = Math.round(run.totalMiles * 2 + run.credits + starlightTotal * 10 + (victory ? 2500 : 0));

    meta.starlight += starlightTotal;
    meta.totalRuns += 1;
    if (victory) meta.victories += 1;
    if (score > meta.bestScore) meta.bestScore = score;

    const rankInfo = NL.awardCaptainXP(meta, run.captainId, xpGain, run.totalMiles, victory);
    NL.saveMeta(meta);
    NL.saveRun(null); // Clear active run since finished

    if (victory) {
      NL.Audio.playStationChime();
      NL.Renderer.triggerWarpFlash();
    }

    run.summary = { victory, starlightTotal, xpGain, score, rankInfo };
    NL.UI.renderGameView(run, meta);
  }

  return {
    init() {
      meta = NL.loadMeta();
      NL.Audio.init(meta);
      NL.Renderer.init(document.getElementById('train-canvas'));
      NL.UI.init(this);
      NL.UI.renderTitle(meta, NL.loadRun());
      startLoop();
      bindKeyboard();
    },

    getMeta() { return meta; },
    getRun() { return run; },
    isPaused() { return paused; },

    toggleMute() {
      meta.muted = !meta.muted;
      NL.Audio.setMuted(meta.muted);
      NL.saveMeta(meta);
      NL.UI.syncAudioButton(meta.muted);
    },

    toggleSandboxUnlock() {
      meta.sandboxUnlockAll = !meta.sandboxUnlockAll;
      NL.saveMeta(meta);
      NL.UI.renderTitle(meta, NL.loadRun());
    },

    selectCaptain(id) {
      NL.Audio.unlock();
      NL.Audio.playClick();
      meta.selectedCaptain = id;
      NL.saveMeta(meta);
      NL.UI.renderTitle(meta, NL.loadRun());
    },

    selectLoco(id) {
      NL.Audio.unlock();
      const loco = NL.getLocoById(id);
      const unlocked = meta.sandboxUnlockAll || meta.unlockedLocos.includes(id);
      if (!unlocked) {
        if (meta.starlight >= loco.unlockCost) {
          meta.starlight -= loco.unlockCost;
          meta.unlockedLocos.push(id);
          meta.selectedLoco = id;
          NL.Audio.playStationChime();
          NL.saveMeta(meta);
        } else {
          NL.Audio.playHit();
          return;
        }
      } else {
        meta.selectedLoco = id;
        NL.Audio.playWhistle(loco.whistleNotes);
        NL.saveMeta(meta);
      }
      NL.UI.renderTitle(meta, NL.loadRun());
    },

    startNewRun() {
      NL.Audio.unlock();
      run = NL.createNewRun(meta);
      NL.saveRun(run);
      screen = 'game';
      paused = false;
      activeEvents = [];
      NL.Audio.setAct(1);
      NL.Audio.playWhistle(NL.getLocoById(run.locoId).whistleNotes);
      NL.UI.showScreen('game');
      NL.Renderer.resize();
      NL.UI.renderGameView(run, meta);
    },

    resumeSavedRun() {
      NL.Audio.unlock();
      const saved = NL.loadRun();
      if (!saved) return this.startNewRun();
      run = saved;
      screen = 'game';
      paused = false;
      activeEvents = [];
      const st = NL.STATIONS[run.stationIndex] || NL.STATIONS[0];
      NL.Audio.setAct(st.act);
      NL.UI.showScreen('game');
      NL.Renderer.resize();
      NL.UI.renderGameView(run, meta);
    },

    returnToTitle() {
      if (run && run.phase === 'station') NL.saveRun(run);
      screen = 'title';
      paused = false;
      NL.Audio.setSpeedRatio(0);
      NL.UI.showScreen('title');
      NL.UI.renderTitle(meta, NL.loadRun());
    },

    // --- CAB DRIVING ACTIONS ---
    setThrottle(val) {
      if (!run || run.phase !== 'transit') return;
      run.throttle = Math.max(0, Math.min(1.25, val));
      NL.UI.updateTransitHUD(run, meta, getStats(), whistleCd, coolantCd);
    },

    setPace(p) {
      if (!run) return;
      run.pace = p;
      NL.Audio.playClick();
      NL.UI.updateTransitHUD(run, meta, getStats(), whistleCd, coolantCd);
    },

    togglePause() {
      if (!run || run.phase !== 'transit') return;
      paused = !paused;
      NL.UI.updateTransitHUD(run, meta, getStats(), whistleCd, coolantCd);
    },

    ventCoolant() {
      if (!run || run.phase !== 'transit' || coolantCd > 0) return;
      const st = getStats();
      const ventAmount = Math.round(st.coolRate * 2.1);
      run.heat = Math.max(0, run.heat - ventAmount);
      coolantCd = 3.2;
      NL.Audio.playCoolantVent();
      const dims = NL.Renderer.getDimensions();
      NL.Renderer.spawnCoolantSteam(dims.locoX, dims.trackY);
      NL.Renderer.addFloatText(`COOLANT VENT -${ventAmount}°`, dims.locoX + 90, dims.trackY - 82, '#9cf5ff');
      NL.UI.updateTransitHUD(run, meta, st, whistleCd, coolantCd);
    },

    pulseShield() {
      if (!run || run.phase !== 'transit') return;
      const st = getStats();
      const cost = 24;
      if (run.shield < cost || run.shieldActive > 0.2) return;
      run.shield = Math.max(0, run.shield - cost);
      const upgLvl = (run.locoUpgrades && run.locoUpgrades.shield) || 0;
      run.shieldActive = 1.65 + upgLvl * 0.25;
      NL.Audio.playShieldPulse();
      NL.UI.updateTransitHUD(run, meta, st, whistleCd, coolantCd);
    },

    blowWhistle() {
      if (!run || whistleCd > 0) return;
      const loco = NL.getLocoById(run.locoId);
      const cap = NL.getCaptainById(run.captainId);
      whistleCd = 4.5;
      NL.Audio.playWhistle(loco.whistleNotes);
      const dims = NL.Renderer.getDimensions();
      NL.Renderer.triggerWhistle(dims.locoX + (dims.locoW || 220) * 0.78, dims.trackY - 56, loco.palette.trim);

      // Check if a Passing Express Train is in view to SALUTE!
      const passer = activeEvents.find(ev => ev.type === 'passing_train' && !ev.saluted && ev.x > 60 && ev.x < dims.width - 40);
      if (passer) {
        passer.saluted = true;
        run.salutesDone = (run.salutesDone || 0) + 1;
        const mult = cap.id === 'orson' ? 2 : 1;
        const cr = 26 * mult;
        const sl = 5 * mult;
        run.credits += cr;
        run.starlightEarned += sl;
        run.comfort = Math.min(100, run.comfort + 14);
        NL.Audio.playCoin();
        NL.Renderer.addFloatText(`EXPRESS SALUTE! +${cr}₵ +${sl}★`, dims.locoX + 130, dims.trackY - 96, '#ffe57f');
        logMsg(`Saluted a passing express train (+${cr}₵, +${sl}★, +14% Comfort)!`);
      } else {
        run.comfort = Math.min(100, run.comfort + 4);
        NL.Renderer.addFloatText(loco.id === 'cobalt_chicken' ? 'COBALT CHIME! +4% JOY' : 'ALL ABOARD! +4% JOY', dims.locoX + 130, dims.trackY - 82, loco.palette.trim);
      }
      NL.UI.updateTransitHUD(run, meta, getStats(), whistleCd, coolantCd);
    },

    triggerCarAbility(index) {
      if (!run || run.phase !== 'transit') return;
      const car = run.cars[index];
      if (!car || car.cd > 0) return;
      const def = NL.CAR_TYPES[car.type];
      if (!def) return;
      const st = getStats();
      const cap = NL.getCaptainById(run.captainId);
      const cMeta = (meta.captains && meta.captains[run.captainId]) || { rank: 1 };
      const lvlMult = 1 + (car.level - 1) * 0.35;
      const dims = NL.Renderer.getDimensions();
      const fxX = Math.max(90, dims.locoX - (index + 1) * 100);
      const fxY = dims.trackY - 68;

      if (car.type === 'dining') {
        if (run.provisions < 1) {
          NL.Renderer.addFloatText('NO PROVISIONS!', fxX, fxY, '#ff8066');
          NL.Audio.playHit();
          return;
        }
        run.provisions -= 1;
        const tip = Math.round(28 * lvlMult * st.tipMult);
        run.credits += tip;
        run.comfort = Math.min(100, run.comfort + 18);
        NL.Audio.playCoin();
        NL.Renderer.addFloatText(`DINNER BELL! +${tip}₵ +18%`, fxX, fxY, '#ffd27d');
      } else if (car.type === 'bar') {
        const tip = Math.round(38 * lvlMult * st.tipMult);
        run.credits += tip;
        run.comfort = Math.min(100, run.comfort + 14);
        NL.Audio.playCoin();
        NL.Renderer.addFloatText(`JAZZ SET! +${tip}₵ +14%`, fxX, fxY, '#ff94b8');
      } else if (car.type === 'sleeper') {
        run.comfort = Math.min(100, run.comfort + Math.round(12 * lvlMult));
        run.shield = Math.min(st.shieldCap, run.shield + 14);
        NL.Audio.playClick();
        NL.Renderer.addFloatText(`BERTHS DIMMED +12% JOY`, fxX, fxY, '#9ec4ff');
      } else if (car.type === 'observation') {
        const tip = Math.round(18 * lvlMult * st.tipMult);
        run.credits += tip;
        run.comfort = Math.min(100, run.comfort + 16);
        NL.Audio.playCoin();
        NL.Renderer.addFloatText(`STARGAZE! +${tip}₵ +16%`, fxX, fxY, '#7ef5ff');
      } else if (car.type === 'cargo') {
        run.fuel = Math.min(st.fuelCap, run.fuel + Math.round(12 * lvlMult));
        const tip = Math.round(22 * lvlMult);
        run.credits += tip;
        NL.Audio.playCoin();
        NL.Renderer.addFloatText(`RESERVE TAP +12 FUEL +${tip}₵`, fxX, fxY, '#ffd580');
      } else if (car.type === 'hydroponics') {
        run.provisions += 2;
        run.comfort = Math.min(100, run.comfort + 10);
        NL.Audio.playClick();
        NL.Renderer.addFloatText(`HARVEST +2 PROV +10%`, fxX, fxY, '#80f5a8');
      } else if (car.type === 'capacitor') {
        run.heat = Math.max(0, run.heat - Math.round(35 * lvlMult));
        run.shield = Math.min(st.shieldCap, run.shield + Math.round(28 * lvlMult));
        NL.Audio.playCoolantVent();
        NL.Renderer.addFloatText(`CRYO FLUSH -35° +SHIELD`, fxX, fxY, '#6bd8ff');
      } else if (car.type === 'workshop') {
        run.hull = Math.min(st.hullMax, run.hull + Math.round(14 * lvlMult));
        run.heat = Math.max(0, run.heat - 15);
        NL.Audio.playDeflect();
        NL.Renderer.addFloatText(`DRONES PATCHED +14 HULL`, fxX, fxY, '#b5e8ff');
      }

      let cd = def.cooldown;
      if (car.type === 'bar' && cap.id === 'kaelen' && cMeta.rank >= 3) cd *= 0.8;
      car.cd = cd;
      NL.UI.updateTransitHUD(run, meta, st, whistleCd, coolantCd);
    },

    // --- STATION DOCK ACTIONS ---
    buyFuel(amount) {
      if (!run || run.phase !== 'station') return;
      const st = getStats();
      const station = NL.STATIONS[run.stationIndex];
      const need = Math.max(0, st.fuelCap - run.fuel);
      const units = Math.min(amount, Math.ceil(need));
      if (units <= 0) return;
      const cost = Math.max(1, Math.round(units * station.fuelPrice * (1 - st.tollDiscount)));
      if (run.credits < cost) { NL.Audio.playHit(); return; }
      run.credits -= cost;
      run.fuel = Math.min(st.fuelCap, run.fuel + units);
      NL.Audio.playCoin();
      NL.saveRun(run);
      NL.UI.renderGameView(run, meta);
    },

    repairHull(amount) {
      if (!run || run.phase !== 'station') return;
      const st = getStats();
      const station = NL.STATIONS[run.stationIndex];
      const cap = NL.getCaptainById(run.captainId);
      const cMeta = (meta.captains && meta.captains[run.captainId]) || { rank: 1 };
      const need = Math.max(0, st.hullMax - run.hull);
      const units = Math.min(amount, Math.ceil(need));
      if (units <= 0) return;
      let disc = st.tollDiscount + (cap.id === 'mira' && cMeta.rank >= 3 ? 0.2 : 0);
      const cost = Math.max(1, Math.round(units * station.repairPrice * (1 - Math.min(0.5, disc))));
      if (run.credits < cost) { NL.Audio.playHit(); return; }
      run.credits -= cost;
      run.hull = Math.min(st.hullMax, run.hull + units);
      NL.Audio.playDeflect();
      NL.saveRun(run);
      NL.UI.renderGameView(run, meta);
    },

    buyProvisions(qty) {
      if (!run || run.phase !== 'station') return;
      const st = getStats();
      const station = NL.STATIONS[run.stationIndex];
      const cost = Math.max(1, Math.round(qty * station.provPrice * (1 - st.tollDiscount)));
      if (run.credits < cost) { NL.Audio.playHit(); return; }
      run.credits -= cost;
      run.provisions += qty;
      NL.Audio.playCoin();
      NL.saveRun(run);
      NL.UI.renderGameView(run, meta);
    },

    buyCar(carType) {
      if (!run || run.phase !== 'station') return;
      const st = getStats();
      const def = NL.CAR_TYPES[carType];
      if (!def || run.cars.length >= st.maxCars) return;
      const cost = Math.round(def.cost * (1 - st.tollDiscount * 0.5));
      if (run.credits < cost) { NL.Audio.playHit(); return; }
      run.credits -= cost;
      run.cars.push({ id: 'c_' + Date.now(), type: carType, level: 1, cd: 0 });
      if (run.stationOffers) {
        run.stationOffers.carsForSale = run.stationOffers.carsForSale.filter(id => id !== carType);
      }
      logMsg(`Coupled a new ${def.name} to your consist!`);
      NL.Audio.playStationChime();
      NL.saveRun(run);
      NL.UI.renderGameView(run, meta);
    },

    upgradeCar(index) {
      if (!run || run.phase !== 'station') return;
      const car = run.cars[index];
      if (!car || car.level >= 3) return;
      const def = NL.CAR_TYPES[car.type];
      const st = getStats();
      const cost = Math.round(def.upgradeCosts[car.level - 1] * (1 - st.tollDiscount * 0.5));
      if (run.credits < cost) { NL.Audio.playHit(); return; }
      run.credits -= cost;
      car.level += 1;
      logMsg(`Upgraded ${def.name} to Lv.${car.level}!`);
      NL.Audio.playStationChime();
      NL.saveRun(run);
      NL.UI.renderGameView(run, meta);
    },

    upgradeLoco(upgId) {
      if (!run || run.phase !== 'station') return;
      const def = NL.LOCO_UPGRADES.find(u => u.id === upgId);
      if (!def) return;
      const cur = (run.locoUpgrades && run.locoUpgrades[upgId]) || 0;
      if (cur >= def.maxLvl) return;
      const st = getStats();
      const cost = Math.round((def.baseCost + cur * def.stepCost) * (1 - st.tollDiscount * 0.5));
      if (run.credits < cost) { NL.Audio.playHit(); return; }
      run.credits -= cost;
      run.locoUpgrades[upgId] = cur + 1;
      const newSt = getStats();
      if (upgId === 'hull') run.hull = Math.min(newSt.hullMax, run.hull + 20);
      if (upgId === 'tank') run.fuel = Math.min(newSt.fuelCap, run.fuel + 25);
      if (upgId === 'shield') run.shield = newSt.shieldCap;
      logMsg(`Upgraded ${def.name} to Lv.${cur + 1}!`);
      NL.Audio.playDeflect();
      NL.saveRun(run);
      NL.UI.renderGameView(run, meta);
    },

    boardVIP(uid) {
      if (!run || run.phase !== 'station' || !run.stationOffers) return;
      if ((run.vips || []).length >= 3) return;
      const idx = run.stationOffers.vipsOffered.findIndex(v => v.uid === uid);
      if (idx < 0) return;
      const vip = run.stationOffers.vipsOffered.splice(idx, 1)[0];
      run.vips.push(vip);
      logMsg(`Boarded VIP: ${vip.name} → ${NL.STATIONS[vip.destIndex].name}.`);
      NL.Audio.playCoin();
      NL.saveRun(run);
      NL.UI.renderGameView(run, meta);
    },

    resolveEncounter(choiceIdx) {
      if (!run || run.encounterDone || !run.currentEncounter) return;
      const enc = NL.ENCOUNTERS.find(e => e.id === run.currentEncounter);
      if (!enc) return;
      const ch = enc.choices[choiceIdx];
      if (!ch) return;
      if (ch.costCredits && run.credits < ch.costCredits) {
        NL.Audio.playHit();
        return;
      }
      if (ch.costCredits) run.credits -= ch.costCredits;

      const st = getStats();
      const ef = ch.effect || {};
      if (ef.credits) run.credits = Math.max(0, run.credits + ef.credits);
      if (ef.starlight) run.starlightEarned += ef.starlight;
      if (ef.provisions) run.provisions += ef.provisions;
      if (ef.comfort) run.comfort = Math.min(100, Math.max(0, run.comfort + ef.comfort));
      if (ef.fuel) run.fuel = Math.min(st.fuelCap, Math.max(0, run.fuel + ef.fuel));
      if (ef.maxHullBonus) run.bonusMaxHull = (run.bonusMaxHull || 0) + ef.maxHullBonus;
      if (ef.hull) run.hull = Math.min(getStats().hullMax, run.hull + ef.hull);
      if (ef.shield) run.shield = Math.min(st.shieldCap, run.shield + ef.shield);
      if (ef.heat) run.heat = Math.max(0, run.heat + ef.heat);
      if (ef.checkHull) {
        const pass = (run.hull / st.hullMax) * 100 >= ef.checkHull;
        run.credits = Math.max(0, run.credits + (pass ? ef.passCredits : ef.failCredits));
        logMsg(pass ? `Inspection passed cleanly (+${ef.passCredits}₵)!` : `Inspection fine assessed (${ef.failCredits}₵).`);
      } else {
        logMsg(`Station Lounge: ${enc.title} resolved.`);
      }

      run.encounterDone = true;
      run.seenEncounters = run.seenEncounters || [];
      run.seenEncounters.push(enc.id);
      NL.Audio.playCoin();
      NL.saveRun(run);
      NL.UI.renderGameView(run, meta);
    },

    // --- DEPART STATION / TRIGGER HURDLE ---
    departStation() {
      if (!run || run.phase !== 'station') return;
      const nextIdx = run.stationIndex + 1;
      if (nextIdx >= NL.STATIONS.length) return;
      const nextSt = NL.STATIONS[nextIdx];

      if (nextSt.isHurdle && nextSt.hurdleId) {
        run.phase = 'hurdle_intro';
        NL.Audio.playStationChime();
        NL.UI.renderGameView(run, meta);
        return;
      }

      beginTransitLeg(nextSt, null);
    },

    chooseHurdleOption(optIdx) {
      if (!run || run.phase !== 'hurdle_intro') return;
      const nextSt = NL.STATIONS[run.stationIndex + 1];
      const hurdle = NL.HURDLES[nextSt.hurdleId];
      if (!hurdle) return;
      const opt = hurdle.options[optIdx];
      if (!opt) return;
      const st = getStats();

      if (opt.type === 'pay') {
        const cost = Math.round(opt.cost * (1 - st.tollDiscount));
        if (run.credits < cost) { NL.Audio.playHit(); return; }
        run.credits -= cost;
        run.comfort = Math.min(100, run.comfort + 12);
        logMsg(`Paid ${cost}₵ for safe passage across ${nextSt.name}.`);
        beginTransitLeg(nextSt, null, 0.72);
      } else if (opt.type === 'provisions') {
        if (run.provisions < opt.cost) { NL.Audio.playHit(); return; }
        run.provisions -= opt.cost;
        run.starlightEarned += opt.rewardStarlight || 0;
        logMsg(`Shared provisions to clear ${nextSt.name} cleanly (+${opt.rewardStarlight}★).`);
        beginTransitLeg(nextSt, null, 0.72);
      } else if (opt.type === 'comfort_check') {
        if (run.comfort < opt.minComfort) { NL.Audio.playHit(); return; }
        run.starlightEarned += opt.rewardStarlight || 0;
        logMsg(`Saluted the Phantom Express—smooth slipstream opened (+${opt.rewardStarlight}★)!`);
        beginTransitLeg(nextSt, null, 0.70);
      } else if (opt.type === 'fuel_check') {
        if (run.fuel < opt.cost) { NL.Audio.playHit(); return; }
        run.fuel -= opt.cost;
        run.starlightEarned += opt.rewardStarlight || 0;
        logMsg(`Engaged Cryo-Glide for the final Triton approach (+${opt.rewardStarlight}★).`);
        beginTransitLeg(nextSt, null, 0.78);
      } else {
        // Active Gauntlet!
        logMsg(`Engaged FULL GAUNTLET across ${nextSt.name}! Shields ready!`);
        beginTransitLeg(nextSt, opt, 1.0);
      }
    },

    cancelHurdleBackToStation() {
      if (!run || run.phase !== 'hurdle_intro') return;
      run.phase = 'station';
      NL.UI.renderGameView(run, meta);
    }
  };

  function beginTransitLeg(nextSt, gauntletOpt, distScale) {
    run.phase = 'transit';
    run.legDist = 0;
    run.legTarget = Math.round((nextSt.distanceFromPrev || 2000) * (distScale || 1.0));
    run.activeGauntlet = gauntletOpt || null;
    run.throttle = Math.max(0.55, run.throttle || 0.6);
    activeEvents = [];
    eventSpawnTimer = gauntletOpt ? 2.1 : 3.6;

    NL.Audio.setAct(nextSt.act);
    NL.Audio.playWhistle(NL.getLocoById(run.locoId).whistleNotes);
    const dims = NL.Renderer.getDimensions();
    NL.Renderer.triggerWhistle(dims.locoX + (dims.locoW || 220) * 0.78, dims.trackY - 56, NL.getLocoById(run.locoId).palette.trim);
    NL.UI.renderGameView(run, meta);
  }

  function bindKeyboard() {
    window.addEventListener('keydown', (e) => {
      if (screen !== 'game' || !run || run.phase !== 'transit') return;
      const k = e.key.toLowerCase();
      if (k === 'w' || k === 'arrowup') { e.preventDefault(); NL.Engine.setThrottle((run.throttle || 0) + 0.15); }
      else if (k === 's' || k === 'arrowdown') { e.preventDefault(); NL.Engine.setThrottle((run.throttle || 0) - 0.15); }
      else if (k === ' ') { e.preventDefault(); NL.Engine.ventCoolant(); }
      else if (k === 'e' || k === 'd') { e.preventDefault(); NL.Engine.pulseShield(); }
      else if (k === 'h') { e.preventDefault(); NL.Engine.blowWhistle(); }
      else if (k === 'p') { e.preventDefault(); NL.Engine.togglePause(); }
      else if (k >= '1' && k <= '8') {
        const idx = parseInt(k, 10) - 1;
        if (idx < (run.cars || []).length) NL.Engine.triggerCarAbility(idx);
      }
    });
  }
})();
