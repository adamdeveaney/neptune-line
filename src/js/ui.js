// The Neptune Line — Tactile Retro-Sci-Fi UI Controller (Hangar, Cab Console, Station Dock, Hurdles)
window.NL = window.NL || {};

NL.UI = (function () {
  let eng = null;
  let activeStationTab = 'services'; // 'services' | 'yard' | 'passengers' | 'lounge'
  let activeViewMode = 'auto'; // 'auto' | 'track' | 'iso_station' | 'cab' | 'bar' | 'dining' | 'sleeper'
  let lastPhase = null;

  const ISO_STATION_ART = {
    venus: 'assets/stations/venus_cloudport_iso.png',
    earth: 'assets/stations/venus_cloudport_iso.png',
    mars: 'assets/stations/venus_cloudport_iso.png',
    ceres_hurdle: 'assets/stations/venus_cloudport_iso.png',
    io: 'assets/stations/titan_docks_iso.png',
    europa: 'assets/stations/titan_docks_iso.png',
    ganymede: 'assets/stations/titan_docks_iso.png',
    titan: 'assets/stations/titan_docks_iso.png',
    enceladus: 'assets/stations/titan_docks_iso.png',
    cassini_hurdle: 'assets/stations/titan_docks_iso.png',
    miranda: 'assets/stations/neptune_terminus_iso.png',
    titania: 'assets/stations/neptune_terminus_iso.png',
    proteus: 'assets/stations/neptune_terminus_iso.png',
    triton_terminus: 'assets/stations/neptune_terminus_iso.png'
  };

  const ISO_INTERIOR_ART = {
    cab:     { bg: 'assets/interiors/engine_cab_iso.png', label: 'Locomotive Engineer’s Cab · Iso Cutaway' },
    bar:     { bg: 'assets/interiors/bar_car_iso.png',    upgrade: 'assets/upgrades/bar_neon_counter_lv3.png',    label: 'Jazz Bar Car · Iso Cutaway' },
    dining:  { bg: 'assets/interiors/dining_car_iso.png', upgrade: 'assets/upgrades/dining_ramen_galley_lv3.png', label: 'Dining Car · Iso Cutaway' },
    sleeper: { bg: 'assets/interiors/sleeper_car_iso.png',upgrade: 'assets/upgrades/sleeper_star_berth_lv3.png',  label: 'Sleeper Car · Iso Cutaway' }
  };

  function getCaptainFullSprite(capId) {
    if (capId === 'kaelen') return 'assets/characters/captains/kaelen_full.png';
    return 'assets/characters/captains/mira_full.png';
  }

  function $(id) { return document.getElementById(id); }

  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  return {
    init(engineRef) {
      eng = engineRef;
    },

    showScreen(name) {
      $('screen-title').classList.toggle('hidden', name !== 'title');
      $('screen-game').classList.toggle('hidden', name !== 'game');
    },

    syncAudioButton(muted) {
      const btn = $('btn-mute');
      if (btn) btn.textContent = muted ? '🔇 Muted' : '🎵 Jazz On';
    },

    // --- TITLE & HANGAR SCREEN ---
    renderTitle(meta, savedRun) {
      $('title-starlight').textContent = `★ ${meta.starlight} Guild Starlight`;
      $('title-stats').textContent = `Runs: ${meta.totalRuns} · Terminus Reached: ${meta.victories} · Best Score: ${meta.bestScore}`;

      // Resume button if active run exists
      const resumeWrap = $('resume-wrap');
      if (savedRun && savedRun.phase === 'station') {
        const st = NL.STATIONS[savedRun.stationIndex] || NL.STATIONS[0];
        const loco = NL.getLocoById(savedRun.locoId);
        resumeWrap.innerHTML = `<button class="btn btn-gold btn-lg" onclick="NL.Engine.resumeSavedRun()">▶ Resume Run · ${esc(loco.name)} at ${esc(st.name)}</button>`;
        resumeWrap.classList.remove('hidden');
      } else {
        resumeWrap.innerHTML = '';
        resumeWrap.classList.add('hidden');
      }

      // Sandbox Test-Drive toggle (lets players unlock & spin The Cobalt Chicken anytime if they want!)
      $('btn-sandbox').textContent = meta.sandboxUnlockAll ? '🔓 Free-Play Hangar: ON' : '🔒 Free-Play Hangar: OFF';
      $('btn-sandbox').classList.toggle('btn-cyan', meta.sandboxUnlockAll);

      // Captain Cards (Persistent XP & Ranks!)
      const capGrid = $('captain-grid');
      capGrid.innerHTML = NL.CAPTAINS.map(c => {
        const cm = (meta.captains && meta.captains[c.id]) || { xp: 0, rank: 1, runs: 0, victories: 0, totalMiles: 0 };
        const nextXp = NL.xpForNextRank(cm.rank);
        const xpPct = cm.rank >= 5 ? 100 : Math.min(100, Math.round((cm.xp / nextXp) * 100));
        const selected = meta.selectedCaptain === c.id;
        return `
          <div class="card captain-card ${selected ? 'selected' : ''}" onclick="NL.Engine.selectCaptain('${c.id}')">
            <div class="cap-top">
              <img class="portrait" src="${c.portrait}" alt="${esc(c.name)}">
              <div class="cap-meta">
                <div class="cap-name">${esc(c.name)}</div>
                <div class="cap-title">${esc(c.title)}</div>
                <div class="rank-row">
                  <span class="badge badge-gold">RANK ${cm.rank}</span>
                  <span class="tiny-muted">${cm.totalMiles} km · ${cm.victories}★</span>
                </div>
                <div class="mini-bar"><div class="mini-bar-fill gold" style="width:${xpPct}%"></div></div>
              </div>
            </div>
            <div class="cap-quote">${esc(c.quote)}</div>
            <div class="cap-perk"><strong>${esc(c.perkTitle)}:</strong> ${esc(c.perkDesc)}</div>
          </div>
        `;
      }).join('');

      // Locomotive Hangar Cards (Tier 1 -> Tier 4 THE COBALT CHICKEN!)
      const locoGrid = $('loco-grid');
      locoGrid.innerHTML = NL.LOCOMOTIVES.map(l => {
        const unlocked = meta.sandboxUnlockAll || meta.unlockedLocos.includes(l.id);
        const selected = meta.selectedLoco === l.id;
        const canBuy = !unlocked && meta.starlight >= l.unlockCost;
        const isCobalt = l.id === 'cobalt_chicken';
        return `
          <div class="card loco-card ${selected ? 'selected' : ''} ${isCobalt ? 'cobalt-card' : ''} ${!unlocked ? 'locked' : ''}" onclick="NL.Engine.selectLoco('${l.id}')">
            <div class="loco-head">
              <div>
                <span class="tier-tag ${isCobalt ? 'cobalt-tag' : ''}">TIER ${l.tier}${isCobalt ? ' · APEX' : ''}</span>
                <span class="loco-name">${esc(l.name)}</span>
              </div>
              <div class="loco-status">
                ${selected ? '<span class="badge badge-cyan">EQUIPPED</span>' :
                  unlocked ? '<span class="badge">READY</span>' :
                  `<span class="badge ${canBuy ? 'badge-gold' : 'badge-locked'}">★ ${l.unlockCost} ${canBuy ? 'UNLOCK' : 'LOCKED'}</span>`}
              </div>
            </div>
            <div class="loco-sprite-box">
              <img src="${l.sprite}" alt="${esc(l.name)}">
            </div>
            <div class="loco-desc">${esc(l.desc)}</div>
            <div class="loco-stats">
              <span>⚡${l.stats.topSpeed}</span>
              <span>🛡️${l.stats.hullMax}</span>
              <span>⛽${l.stats.fuelCap}</span>
              <span>🚃${l.stats.maxCars} Cars</span>
            </div>
          </div>
        `;
      }).join('');
    },

    // --- MAIN GAME VIEW ---
    setViewMode(mode) {
      activeViewMode = mode;
      NL.Audio.playClick();
      const run = eng.getRun();
      const meta = eng.getMeta();
      if (run) this.renderIsoViewport(run);
    },

    renderIsoViewport(run) {
      const station = NL.STATIONS[run.stationIndex] || NL.STATIONS[0];
      const switcher = $('view-switcher');
      const isoEl = $('iso-overlay');
      if (!switcher || !isoEl) return;

      // Reset default mode cleanly when phase switches between Station <-> Transit
      if (lastPhase !== run.phase) {
        lastPhase = run.phase;
        activeViewMode = run.phase === 'station' ? 'iso_station' : 'track';
      }

      const mode = activeViewMode === 'auto'
        ? (run.phase === 'station' ? 'iso_station' : 'track')
        : activeViewMode;

      // Build dynamic camera pills for Side Track, Iso Station (when docked), Engine Cab, and coupled interior cars!
      const pills = [];
      if (run.phase === 'station') {
        pills.push({ id: 'iso_station', label: '🏛️ Iso Station' });
      }
      pills.push({ id: 'track', label: '🚆 Side Track' });
      pills.push({ id: 'cab', label: '🎛️ Cab' });
      ['bar', 'dining', 'sleeper'].forEach(ct => {
        if ((run.cars || []).some(c => c.type === ct)) {
          const def = NL.CAR_TYPES[ct];
          pills.push({ id: ct, label: `${def.icon} ${def.short}` });
        }
      });

      switcher.innerHTML = pills.map(p =>
        `<button class="view-pill ${mode === p.id ? 'active' : ''}" onclick="NL.UI.setViewMode('${p.id}')">${p.label}</button>`
      ).join('');

      if (mode === 'track') {
        isoEl.classList.add('hidden');
        return;
      }

      isoEl.classList.remove('hidden');
      const bgEl = $('iso-bg');
      const upgEl = $('iso-upgrade');
      const charsEl = $('iso-chars');
      const capEl = $('iso-caption');

      const capSprite = getCaptainFullSprite(run.captainId);

      if (mode === 'iso_station') {
        bgEl.src = ISO_STATION_ART[station.id] || 'assets/stations/venus_cloudport_iso.png';
        upgEl.classList.add('hidden');
        // Show Captain + platform passengers/stranger standing on the isometric concourse!
        const visitor = station.act === 1
          ? 'assets/characters/passengers/tourist_full.png'
          : station.act === 2
          ? 'assets/characters/passengers/jazzman_full.png'
          : 'assets/characters/strangers/hooded_drifter_full.png';
        charsEl.innerHTML = `
          <img class="iso-char" src="${capSprite}" style="left:21%;bottom:9%;height:43%" alt="Captain">
          <img class="iso-char" src="${visitor}" style="left:36%;bottom:16%;height:38%" alt="Traveler">
          ${!run.encounterDone ? `<img class="iso-char" src="assets/characters/strangers/hooded_drifter_full.png" style="left:46%;bottom:26%;height:32%;opacity:0.95" alt="Stranger">` : ''}
        `;
        capEl.textContent = `${station.name.toUpperCase()} · ISOMETRIC PLATFORM VIEW`;
      } else {
        const info = ISO_INTERIOR_ART[mode] || ISO_INTERIOR_ART.cab;
        bgEl.src = info.bg;
        const carObj = (run.cars || []).find(c => c.type === mode);
        const showUpgrade = !!(info.upgrade && carObj && carObj.level >= 2);
        upgEl.classList.toggle('hidden', !showUpgrade);
        if (showUpgrade) upgEl.src = info.upgrade;

        // Place full-body characters inside the isometric room!
        if (mode === 'cab') {
          charsEl.innerHTML = `<img class="iso-char" src="${capSprite}" style="left:45%;bottom:22%;height:38%" alt="Captain">`;
        } else if (mode === 'bar') {
          charsEl.innerHTML = `
            <img class="iso-char" src="${capSprite}" style="left:37%;bottom:30%;height:35%" alt="Captain">
            <img class="iso-char" src="assets/characters/passengers/jazzman_full.png" style="left:55%;bottom:22%;height:35%" alt="Miles">
          `;
        } else if (mode === 'dining') {
          charsEl.innerHTML = `
            <img class="iso-char" src="${capSprite}" style="left:42%;bottom:26%;height:35%" alt="Captain">
            <img class="iso-char" src="assets/characters/passengers/tourist_full.png" style="left:52%;bottom:34%;height:32%" alt="Lady Mireille">
          `;
        } else {
          charsEl.innerHTML = `
            <img class="iso-char" src="${capSprite}" style="left:42%;bottom:26%;height:35%" alt="Captain">
            <img class="iso-char" src="assets/characters/strangers/hooded_drifter_full.png" style="left:56%;bottom:34%;height:32%" alt="Stranger">
          `;
        }
        const lvlTxt = carObj ? ` · Lv.${carObj.level}${showUpgrade ? ' (MODULAR UPGRADE INSTALLED)' : ' (Upgrade to Lv.2+ for Modular Prop)'}` : '';
        capEl.textContent = `${info.label.toUpperCase()}${lvlTxt}`;
      }
    },

    renderGameView(run, meta) {
      this.syncAudioButton(meta.muted);
      const st = NL.computeTrainStats(run, meta);
      const station = NL.STATIONS[run.stationIndex] || NL.STATIONS[0];
      const nextSt = NL.STATIONS[Math.min(NL.STATIONS.length - 1, run.stationIndex + 1)];

      // 1. Top Sol Route Bar & Isometric Viewport Switcher
      this.renderRouteBar(run);
      this.renderIsoViewport(run);

      // 2. Toggle Cab vs Station Dock vs Hurdle vs End Screen
      $('cab-console').classList.toggle('hidden', run.phase !== 'transit');
      $('leg-progress-overlay').classList.toggle('hidden', run.phase !== 'transit');
      $('station-panel').classList.toggle('hidden', run.phase !== 'station');
      $('modal-overlay').classList.toggle('hidden', !['hurdle_intro', 'victory', 'gameover'].includes(run.phase));

      if (run.phase === 'transit') {
        this.renderCarStrip(run);
        this.updateTransitHUD(run, meta, st, 0, 0);
      } else if (run.phase === 'station') {
        this.renderStationDock(run, meta, st, station, nextSt);
      } else if (run.phase === 'hurdle_intro') {
        this.renderHurdleModal(run, st, nextSt);
      } else if (run.phase === 'victory' || run.phase === 'gameover') {
        this.renderEndModal(run, meta);
      }
    },

    renderRouteBar(run) {
      const st = NL.STATIONS[run.stationIndex] || NL.STATIONS[0];
      const cap = NL.getCaptainById(run.captainId);
      const loco = NL.getLocoById(run.locoId);

      $('hud-act-label').textContent = `${st.actName} · ${loco.name}`;
      $('hud-credits').textContent = `₵ ${Math.floor(run.credits)}`;
      $('hud-provisions').textContent = `🍜 ${run.provisions}`;
      $('hud-comfort').textContent = `☺ ${Math.round(run.comfort)}%`;
      $('hud-starlight').textContent = `★ +${run.starlightEarned}`;
      $('hud-cap-mini').src = cap.portrait;

      // Render Sol System Node Dots (Venus -> Earth -> Mars -> Belt | Io..Enceladus -> Storm | Miranda..Neptune)
      const nodesEl = $('route-nodes');
      nodesEl.innerHTML = NL.STATIONS.map((node, idx) => {
        const cls = idx < run.stationIndex ? 'done' : idx === run.stationIndex ? 'current' : '';
        const hurdleCls = node.isHurdle ? 'hurdle' : '';
        const actBreak = (idx === 4 || idx === 10) ? '<span class="act-sep">⚡</span>' : '';
        return `${actBreak}<span class="rnode ${cls} ${hurdleCls}" title="${esc(node.name)} (${esc(node.body)})"></span>`;
      }).join('');
    },

    renderCarStrip(run) {
      const strip = $('car-strip');
      strip.innerHTML = (run.cars || []).map((car, idx) => {
        const def = NL.CAR_TYPES[car.type];
        return `
          <button class="car-btn" id="car-btn-${idx}" onclick="NL.Engine.triggerCarAbility(${idx})" title="${esc(def.abilityDesc)}">
            <div class="car-btn-top">
              <span>${def.icon} ${esc(def.short)} <small>Lv${car.level}</small></span>
              <span class="keycap">${idx + 1}</span>
            </div>
            <div class="car-btn-sub" id="car-cd-${idx}">${esc(def.abilityName)}</div>
          </button>
        `;
      }).join('');
    },

    updateTransitHUD(run, meta, st, whistleCd, coolantCd) {
      if (!run || run.phase !== 'transit') return;
      const nextSt = NL.STATIONS[Math.min(NL.STATIONS.length - 1, run.stationIndex + 1)];
      const pct = run.legTarget > 0 ? Math.min(100, Math.round((run.legDist / run.legTarget) * 100)) : 0;

      $('hud-credits').textContent = `₵ ${Math.floor(run.credits)}`;
      $('hud-provisions').textContent = `🍜 ${run.provisions}`;
      $('hud-comfort').textContent = `☺ ${Math.round(run.comfort)}%`;
      $('hud-starlight').textContent = `★ +${run.starlightEarned}`;

      $('leg-dest-label').textContent = `${run.activeGauntlet ? '⚠ GAUNTLET → ' : 'BOUND FOR '}${nextSt.name.toUpperCase()} (${pct}%)`;
      $('leg-progress-fill').style.width = `${pct}%`;

      // Gauges
      const speedPct = Math.min(100, Math.round((run.speed / (st.topSpeed * 1.25)) * 100));
      const heatPct = Math.min(100, Math.round((run.heat / st.heatCap) * 100));
      const fuelPct = Math.min(100, Math.round((run.fuel / st.fuelCap) * 100));
      const hullPct = Math.min(100, Math.round((run.hull / st.hullMax) * 100));
      const shdPct  = Math.min(100, Math.round((run.shield / st.shieldCap) * 100));

      $('val-speed').textContent = `${Math.round(run.speed)} km/s`;
      $('bar-speed').style.width = `${speedPct}%`;

      $('val-heat').textContent = `${Math.round(run.heat)}° / ${st.heatCap}°`;
      $('bar-heat').style.width = `${heatPct}%`;
      $('bar-heat').className = `gauge-fill ${heatPct > 78 ? 'danger' : heatPct > 55 ? 'warn' : 'heat'}`;

      $('val-fuel').textContent = `${Math.round(run.fuel)} / ${st.fuelCap}`;
      $('bar-fuel').style.width = `${fuelPct}%`;
      $('bar-fuel').className = `gauge-fill ${fuelPct < 20 ? 'danger' : 'fuel'}`;

      $('val-hull').textContent = `${Math.round(run.hull)} / ${st.hullMax}`;
      $('bar-hull').style.width = `${hullPct}%`;
      $('bar-hull').className = `gauge-fill ${hullPct < 30 ? 'danger' : 'hull'}`;

      $('val-shield').textContent = run.shieldActive > 0 ? 'ACTIVE!' : `${Math.round(run.shield)} / ${st.shieldCap}`;
      $('bar-shield').style.width = `${shdPct}%`;

      // Throttle slider & readout
      const slider = $('throttle-slider');
      if (slider && document.activeElement !== slider) {
        slider.value = Math.round(run.throttle * 100);
      }
      const modeName = run.throttle <= 0.05 ? 'IDLE' : run.throttle < 0.72 ? 'CRUISE' : run.throttle <= 1.0 ? 'BURN' : 'OVERDRIVE!';
      $('throttle-readout').textContent = `${Math.round(run.throttle * 100)}% · ${modeName}`;
      $('throttle-readout').className = `throttle-mode ${run.throttle > 1.0 ? 'overdrive' : ''}`;

      // Action button states
      const btnVent = $('btn-vent');
      btnVent.disabled = coolantCd > 0;
      btnVent.innerHTML = coolantCd > 0 ? `❄️ Cooling (${coolantCd.toFixed(1)}s)` : `❄️ Vent Coolant <span class="keycap">Space</span>`;

      const btnShd = $('btn-shield');
      btnShd.disabled = run.shield < 24 || run.shieldActive > 0.2;
      btnShd.classList.toggle('pulsing', run.shieldActive > 0);

      const btnWh = $('btn-whistle');
      btnWh.disabled = whistleCd > 0;

      $('btn-pace').textContent = run.pace > 1.1 ? '⏩ Pace: 1.5×' : '⏱ Pace: 1×';
      $('btn-pause').textContent = eng.isPaused() ? '▶ Resume [P]' : '⏸ Pause [P]';

      // Car ability cooldowns
      (run.cars || []).forEach((car, idx) => {
        const b = $(`car-btn-${idx}`);
        const cdEl = $(`car-cd-${idx}`);
        if (!b || !cdEl) return;
        const def = NL.CAR_TYPES[car.type];
        const ready = car.cd <= 0;
        b.classList.toggle('ready', ready);
        b.disabled = !ready;
        cdEl.textContent = ready ? def.abilityName : `${Math.ceil(car.cd)}s`;
      });

      // Latest cab log line
      $('cab-log-line').textContent = (run.log && run.log[0]) || 'Cruising smoothly along the Sol mag-rails.';
    },

    // --- STATION DOCK OVERLAY ---
    setStationTab(tab) {
      activeStationTab = tab;
      NL.Audio.playClick();
      const run = eng.getRun();
      const meta = eng.getMeta();
      if (run) this.renderGameView(run, meta);
    },

    renderStationDock(run, meta, st, station, nextSt) {
      const cap = NL.getCaptainById(run.captainId);
      const cMeta = (meta.captains && meta.captains[run.captainId]) || { rank: 1 };
      const fuelNeed = Math.ceil(Math.max(0, st.fuelCap - run.fuel));
      const hullNeed = Math.ceil(Math.max(0, st.hullMax - run.hull));
      const fuelCost15 = Math.max(1, Math.round(Math.min(15, fuelNeed) * station.fuelPrice * (1 - st.tollDiscount)));
      const fuelCostAll = Math.max(1, Math.round(fuelNeed * station.fuelPrice * (1 - st.tollDiscount)));
      const repDisc = Math.min(0.5, st.tollDiscount + (cap.id === 'mira' && cMeta.rank >= 3 ? 0.2 : 0));
      const hullCost20 = Math.max(1, Math.round(Math.min(20, hullNeed) * station.repairPrice * (1 - repDisc)));
      const hullCostAll = Math.max(1, Math.round(hullNeed * station.repairPrice * (1 - repDisc)));
      const provCost3 = Math.max(1, Math.round(3 * station.provPrice * (1 - st.tollDiscount)));

      const loungeBadge = !run.encounterDone ? '<span class="dot-alert"></span>' : '';

      const panel = $('station-panel');
      let tabContent = '';

      if (activeStationTab === 'services') {
        tabContent = `
          <div class="station-grid-2">
            <div class="subpanel">
              <h4>⛽ Refuel & Maintenance</h4>
              <div class="stat-line"><span>Fuel Tank</span><strong>${Math.round(run.fuel)} / ${st.fuelCap}</strong></div>
              <div class="btn-row">
                <button class="btn" ${fuelNeed <= 0 || run.credits < fuelCost15 ? 'disabled' : ''} onclick="NL.Engine.buyFuel(15)">${fuelNeed <= 0 ? 'Tank Full' : `+15 Fuel (${fuelCost15}₵)`}</button>
                <button class="btn btn-cyan" ${fuelNeed <= 0 || run.credits < fuelCostAll ? 'disabled' : ''} onclick="NL.Engine.buyFuel(${fuelNeed})">${fuelNeed <= 0 ? '100% Fueled' : `Fill Tank (${fuelCostAll}₵)`}</button>
              </div>

              <div class="stat-line" style="margin-top:10px"><span>Hull Integrity</span><strong>${Math.round(run.hull)} / ${st.hullMax}</strong></div>
              <div class="btn-row">
                <button class="btn" ${hullNeed <= 0 || run.credits < hullCost20 ? 'disabled' : ''} onclick="NL.Engine.repairHull(20)">${hullNeed <= 0 ? 'Hull Intact' : `+20 Hull (${hullCost20}₵)`}</button>
                <button class="btn btn-cyan" ${hullNeed <= 0 || run.credits < hullCostAll ? 'disabled' : ''} onclick="NL.Engine.repairHull(${hullNeed})">${hullNeed <= 0 ? '100% Hull' : `Full Repair (${hullCostAll}₵)`}</button>
              </div>

              <div class="stat-line" style="margin-top:10px"><span>Dining Provisions</span><strong>🍜 ${run.provisions} crates</strong></div>
              <div class="btn-row">
                <button class="btn" ${run.credits < provCost3 ? 'disabled' : ''} onclick="NL.Engine.buyProvisions(3)">Buy +3 Provisions (${provCost3}₵)</button>
              </div>
            </div>

            <div class="subpanel">
              <h4>🔧 Locomotive Upgrades (${esc(NL.getLocoById(run.locoId).name)})</h4>
              <div class="upg-list">
                ${NL.LOCO_UPGRADES.map(u => {
                  const cur = (run.locoUpgrades && run.locoUpgrades[u.id]) || 0;
                  const maxed = cur >= u.maxLvl;
                  const cost = Math.round((u.baseCost + cur * u.stepCost) * (1 - st.tollDiscount * 0.5));
                  return `
                    <div class="upg-row">
                      <div>
                        <div class="upg-name">${u.icon} ${esc(u.name)} <span class="badge">Lv.${cur}/${u.maxLvl}</span></div>
                        <div class="tiny-muted">${esc(u.desc)}</div>
                      </div>
                      <button class="btn btn-sm ${!maxed && run.credits >= cost ? 'btn-gold' : ''}" ${maxed || run.credits < cost ? 'disabled' : ''} onclick="NL.Engine.upgradeLoco('${u.id}')">
                        ${maxed ? 'MAX' : `${cost}₵`}
                      </button>
                    </div>
                  `;
                }).join('')}
              </div>
            </div>
          </div>
        `;
      } else if (activeStationTab === 'yard') {
        const carsForSale = (run.stationOffers && run.stationOffers.carsForSale) || [];
        tabContent = `
          <div class="station-grid-2">
            <div class="subpanel">
              <h4>🚃 Your Coupled Consist (${run.cars.length} / ${st.maxCars} Cars)</h4>
              <div class="tiny-muted" style="margin-bottom:8px">Tip: Dining Cars boost adjacent cars’ fares by +20%!</div>
              <div class="upg-list">
                ${run.cars.map((car, idx) => {
                  const def = NL.CAR_TYPES[car.type];
                  const maxed = car.level >= 3;
                  const cost = maxed ? 0 : Math.round(def.upgradeCosts[car.level - 1] * (1 - st.tollDiscount * 0.5));
                  return `
                    <div class="upg-row">
                      <div>
                        <div class="upg-name">${def.icon} ${esc(def.name)} <span class="badge badge-gold">Lv.${car.level}</span></div>
                        <div class="tiny-muted">${esc(def.abilityName)}: ${esc(def.abilityDesc)}</div>
                      </div>
                      <button class="btn btn-sm ${!maxed && run.credits >= cost ? 'btn-gold' : ''}" ${maxed || run.credits < cost ? 'disabled' : ''} onclick="NL.Engine.upgradeCar(${idx})">
                        ${maxed ? 'MAX' : `Upgr ${cost}₵`}
                      </button>
                    </div>
                  `;
                }).join('')}
              </div>
            </div>

            <div class="subpanel">
              <h4>🏗️ Couple New Cars at ${esc(station.name)}</h4>
              ${run.cars.length >= st.maxCars ? '<div class="tiny-muted">Consist at max capacity for this locomotive. Upgrade existing cars!</div>' : ''}
              <div class="upg-list">
                ${carsForSale.length ? carsForSale.map(cid => {
                  const def = NL.CAR_TYPES[cid];
                  const cost = Math.round(def.cost * (1 - st.tollDiscount * 0.5));
                  const dis = run.cars.length >= st.maxCars || run.credits < cost;
                  return `
                    <div class="upg-row">
                      <div>
                        <div class="upg-name">${def.icon} ${esc(def.name)}</div>
                        <div class="tiny-muted">${esc(def.desc)}</div>
                      </div>
                      <button class="btn btn-sm ${!dis ? 'btn-cyan' : ''}" ${dis ? 'disabled' : ''} onclick="NL.Engine.buyCar('${cid}')">
                        Couple ${cost}₵
                      </button>
                    </div>
                  `;
                }).join('') : '<div class="tiny-muted">Rail yard stock cleared at this stop.</div>'}
              </div>
            </div>
          </div>
        `;
      } else if (activeStationTab === 'passengers') {
        const offers = (run.stationOffers && run.stationOffers.vipsOffered) || [];
        tabContent = `
          <div class="station-grid-2">
            <div class="subpanel">
              <h4>🎫 VIP Travelers & Contracts Aboard (${run.vips.length} / 3)</h4>
              ${run.vips.length ? `<div class="upg-list">${run.vips.map(v => `
                <div class="upg-row">
                  <div>
                    <div class="upg-name">${esc(v.name)} <span class="badge">${esc(v.role)}</span></div>
                    <div class="tiny-muted">Dest: <strong>${esc(NL.STATIONS[v.destIndex].name)}</strong> · ${esc(v.perk)}</div>
                  </div>
                  <div class="badge badge-gold">+${v.fare}₵ · +${v.starlight}★</div>
                </div>
              `).join('')}</div>` : '<div class="tiny-muted">No VIPs aboard yet. Invite travelers from the platform!</div>'}
            </div>

            <div class="subpanel">
              <h4>🧳 Waiting on Platform</h4>
              <div class="upg-list">
                ${offers.length ? offers.map(v => `
                  <div class="upg-row">
                    <div>
                      <div class="upg-name">${esc(v.name)} <span class="badge">${esc(v.role)}</span></div>
                      <div class="tiny-muted">→ ${esc(NL.STATIONS[v.destIndex].name)} · ${esc(v.perk)}</div>
                    </div>
                    <button class="btn btn-sm btn-cyan" ${run.vips.length >= 3 ? 'disabled' : ''} onclick="NL.Engine.boardVIP('${v.uid}')">
                      Board (+${v.fare}₵)
                    </button>
                  </div>
                `).join('') : '<div class="tiny-muted">Platform cleared for boarding.</div>'}
              </div>
            </div>
          </div>
        `;
      } else if (activeStationTab === 'lounge') {
        const enc = NL.ENCOUNTERS.find(e => e.id === run.currentEncounter);
        if (!enc || run.encounterDone) {
          tabContent = `
            <div class="lounge-done">
              <p>The brass lamps hum softly in the ${esc(station.name)} lounge. All local business is settled—whenever you're ready, pull the throttle for ${esc(nextSt.name)}.</p>
            </div>
          `;
        } else {
          tabContent = `
            <div class="lounge-box">
              <img class="portrait-lg" src="${enc.portrait}" alt="${esc(enc.speaker)}">
              <div class="lounge-body">
                <div class="lounge-speaker">${esc(enc.speaker)} · <span class="tiny-muted">${esc(enc.title)}</span></div>
                <p class="lounge-text">${esc(enc.text)}</p>
                <div class="choice-col">
                  ${enc.choices.map((ch, idx) => {
                    const cantAfford = ch.costCredits && run.credits < ch.costCredits;
                    return `<button class="btn btn-choice" ${cantAfford ? 'disabled' : ''} onclick="NL.Engine.resolveEncounter(${idx})">${esc(ch.label)}</button>`;
                  }).join('')}
                </div>
              </div>
            </div>
          `;
        }
      }

      const nextLabel = nextSt.isHurdle
        ? `⚡ Approach ${nextSt.name} (ACT ${nextSt.act} HURDLE)`
        : `🚆 Depart → ${nextSt.name} (${nextSt.distanceFromPrev} km)`;

      panel.innerHTML = `
        <div class="station-header">
          <div>
            <div class="station-name">${esc(station.name)} <span class="station-body">· ${esc(station.body)}</span></div>
            <div class="station-tagline">${esc(station.tagline)}</div>
          </div>
          <div class="station-depart-wrap">
            <button class="btn ${nextSt.isHurdle ? 'btn-warn' : 'btn-gold'} btn-depart" onclick="NL.Engine.departStation()">
              ${esc(nextLabel)}
            </button>
          </div>
        </div>
        <div class="station-tabs">
          <button class="tab-btn ${activeStationTab === 'services' ? 'active' : ''}" onclick="NL.UI.setStationTab('services')">⛽ Depot & Upgrades</button>
          <button class="tab-btn ${activeStationTab === 'yard' ? 'active' : ''}" onclick="NL.UI.setStationTab('yard')">🚃 Train Cars (${run.cars.length}/${st.maxCars})</button>
          <button class="tab-btn ${activeStationTab === 'passengers' ? 'active' : ''}" onclick="NL.UI.setStationTab('passengers')">🎫 VIPs (${run.vips.length}/3)</button>
          <button class="tab-btn ${activeStationTab === 'lounge' ? 'active' : ''}" onclick="NL.UI.setStationTab('lounge')">🍸 Station Lounge ${loungeBadge}</button>
        </div>
        <div class="station-content">${tabContent}</div>
      `;
    },

    // --- ACT HURDLE MODAL ---
    renderHurdleModal(run, st, nextSt) {
      const hurdle = NL.HURDLES[nextSt.hurdleId];
      if (!hurdle) return;
      $('modal-box').innerHTML = `
        <div class="hurdle-tag">${esc(hurdle.title)}</div>
        <div class="lounge-box">
          <img class="portrait-lg" src="${hurdle.portrait}" alt="${esc(hurdle.speaker)}">
          <div class="lounge-body">
            <div class="lounge-speaker">${esc(hurdle.speaker)}</div>
            <p class="lounge-text">${esc(hurdle.intro)}</p>
          </div>
        </div>
        <div class="choice-col" style="margin-top:14px">
          ${hurdle.options.map((opt, idx) => {
            let disabled = false;
            let extra = '';
            if (opt.type === 'pay') {
              const cost = Math.round(opt.cost * (1 - st.tollDiscount));
              disabled = run.credits < cost;
              extra = ` [Cost: ${cost}₵]`;
            } else if (opt.type === 'provisions') {
              disabled = run.provisions < opt.cost;
              extra = ` [Have: ${run.provisions}/${opt.cost}]`;
            } else if (opt.type === 'comfort_check') {
              disabled = run.comfort < opt.minComfort;
              extra = ` [Comfort: ${Math.round(run.comfort)}%/${opt.minComfort}%]`;
            } else if (opt.type === 'fuel_check') {
              disabled = run.fuel < opt.cost;
              extra = ` [Fuel: ${Math.round(run.fuel)}/${opt.cost}]`;
            }
            return `
              <button class="btn btn-choice ${opt.type === 'gauntlet' ? 'btn-warn' : ''}" ${disabled ? 'disabled' : ''} onclick="NL.Engine.chooseHurdleOption(${idx})">
                <strong>${esc(opt.label)}${esc(extra)}</strong>
                <div class="tiny-muted">${esc(opt.desc)}</div>
              </button>
            `;
          }).join('')}
        </div>
        <div style="margin-top:12px;text-align:right">
          <button class="btn btn-sm" onclick="NL.Engine.cancelHurdleBackToStation()">← Back to Station Prep</button>
        </div>
      `;
    },

    // --- VICTORY / RUN END SUMMARY MODAL ---
    renderEndModal(run, meta) {
      const s = run.summary || { victory: false, starlightTotal: 0, xpGain: 0, score: 0, rankInfo: { rank: 1, rankedUp: false } };
      const cap = NL.getCaptainById(run.captainId);
      const loco = NL.getLocoById(run.locoId);
      const reached = NL.STATIONS[run.stationIndex] || NL.STATIONS[0];
      const nextUnlock = NL.LOCOMOTIVES.find(l => !meta.unlockedLocos.includes(l.id));

      $('modal-box').innerHTML = `
        <div class="end-banner ${s.victory ? 'victory' : 'defeat'}">
          ${s.victory ? '✨ NEPTUNE TERMINUS REACHED ✨' : '⚠️ RUN ENDED IN DEEP SPACE'}
        </div>
        <div class="lounge-box">
          <img class="portrait-lg" src="${s.victory ? 'assets/npcs/guildmaster.png' : cap.portrait}" alt="Summary">
          <div class="lounge-body">
            <div class="lounge-speaker">${s.victory ? 'Master Conductor Solis' : esc(cap.name)}</div>
            <p class="lounge-text">
              ${s.victory
                ? `"Welcome to Triton Lighthouse aboard the ${esc(loco.name)}. The Sol Rail Guild records your passage—and the Cobalt horizon awaits your next departure."`
                : `"Hull gave out near ${esc(reached.name)}, but the Guild tug hauled us home. Every mile teaches the engine something new."`}
            </p>
          </div>
        </div>
        <div class="summary-grid">
          <div class="sum-cell"><span>Farthest Stop</span><strong>${esc(reached.name)}</strong></div>
          <div class="sum-cell"><span>Distance Logged</span><strong>${Math.round(run.totalMiles)} km</strong></div>
          <div class="sum-cell"><span>Hazards Deflected</span><strong>${run.hazardsDeflected}</strong></div>
          <div class="sum-cell"><span>Guild Starlight</span><strong class="gold-txt">+${s.starlightTotal} ★ (Total: ${meta.starlight}★)</strong></div>
          <div class="sum-cell"><span>Captain XP</span><strong>+${s.xpGain} XP · Rank ${s.rankInfo.rank}${s.rankInfo.rankedUp ? ' ⬆ UP!' : ''}</strong></div>
          <div class="sum-cell"><span>Final Run Score</span><strong class="cyan-txt">${s.score}</strong></div>
        </div>
        ${nextUnlock ? `<div class="tiny-muted" style="margin-top:10px;text-align:center">Next Hangar Unlock: <strong>${esc(nextUnlock.name)}</strong> (${meta.starlight} / ${nextUnlock.unlockCost} ★)</div>` : '<div class="cyan-txt" style="margin-top:10px;text-align:center">All Locomotives Unlocked — including The Cobalt Chicken!</div>'}
        <div style="margin-top:16px;display:flex;gap:10px;justify-content:center">
          <button class="btn btn-gold btn-lg" onclick="NL.Engine.returnToTitle()">Return to Hangar</button>
          <button class="btn btn-cyan btn-lg" onclick="NL.Engine.startNewRun()">Launch Again</button>
        </div>
      `;
    }
  };
})();
