/* Atmosphere 0.15.0 by Harada Moses Kiyohide (@takustaqu), https://github.com/takustaqu/atmosphere, MIT licence (LICENSE beside
   this file). The package's built dist/index.js, unchanged but for the source-map line; loaded by ../../skyatmo.js. */
// src/scenery.ts
function bounded(value, fallback, min, max) {
  return Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : fallback;
}
function placement(p, elevation, radius, maxRadius) {
  return {
    azimuth: Number.isFinite(p?.azimuth) ? p.azimuth % (2 * Math.PI) : 0,
    elevation: bounded(p?.elevation, elevation, 0, Math.PI / 2),
    radius: bounded(p?.radius, radius, 1e-3, maxRadius),
    strength: p ? bounded(p.strength, 1, 0, 1) : 0
  };
}
function resolveScenery(input) {
  if (!input) return void 0;
  return {
    lighthouse: placement(input.lighthouse, 0.075, 5e-3, 0.04),
    lights: [0, 1].map((i) => placement(input.lights?.[i], 0.025, 8e-3, 0.1)),
    clouds: [0, 1].map((i) => placement(input.clouds?.[i], 0.25, 0.16, 1))
  };
}
function copyScenery(s) {
  return s && { lighthouse: { ...s.lighthouse }, lights: s.lights.map((p) => ({ ...p })), clouds: s.clouds.map((p) => ({ ...p })) };
}
function follow(p, target, k) {
  if (target && target.strength > 0) {
    if (p.strength === 0) {
      Object.assign(p, target, { strength: 0 });
    } else {
      const delta = target.azimuth - p.azimuth;
      p.azimuth += Math.atan2(Math.sin(delta), Math.cos(delta)) * k;
      p.elevation += (target.elevation - p.elevation) * k;
      p.radius += (target.radius - p.radius) * k;
    }
  }
  p.strength += ((target?.strength ?? 0) - p.strength) * k;
  if (!target?.strength && p.strength < 1e-3) p.strength = 0;
  return p.strength > 0;
}
function followScenery(current, target, k) {
  if (!current && !target) return void 0;
  const s = current ?? resolveScenery({});
  let visible = follow(s.lighthouse, target?.lighthouse, k);
  for (let i = 0; i < 2; i++) {
    visible = follow(s.lights[i], target?.lights[i], k) || visible;
    visible = follow(s.clouds[i], target?.clouds[i], k) || visible;
  }
  return visible || target ? s : void 0;
}

// src/clouds.ts
var CLOUD_GENERA = {
  cirrus: { label: "Cirrus", alias: "Mare's tail", abbr: "Ci", level: "high", form: "filament", opacity: 0.15 },
  cirrostratus: { label: "Cirrostratus", alias: "Veil cloud", abbr: "Cs", level: "high", form: "stratiform", opacity: 0.45 },
  cirrocumulus: { label: "Cirrocumulus", alias: "Mackerel sky", abbr: "Cc", level: "high", form: "granular", opacity: 0.25 },
  altostratus: { label: "Altostratus", alias: "Grey veil", abbr: "As", level: "mid", form: "stratiform", opacity: 0.9 },
  altocumulus: { label: "Altocumulus", alias: "Sheep cloud", abbr: "Ac", level: "mid", form: "granular", opacity: 0.45 },
  nimbostratus: { label: "Nimbostratus", alias: "Rain cloud", abbr: "Ns", level: "mid", form: "stratiform", opacity: 1 },
  stratus: { label: "Stratus", alias: "Fog cloud", abbr: "St", level: "low", form: "stratiform", opacity: 0.95 },
  stratocumulus: { label: "Stratocumulus", alias: "Roll cloud", abbr: "Sc", level: "low", form: "granular", opacity: 0.75 },
  cumulus: { label: "Cumulus", alias: "Cotton cloud", abbr: "Cu", level: "low", form: "convective", opacity: 0.4 },
  cumulonimbus: { label: "Cumulonimbus", alias: "Thunderhead", abbr: "Cb", level: "low", form: "convective", opacity: 0.28 }
};
var CLOUD_GENERA_IDS = Object.keys(CLOUD_GENERA);
var clamp01 = (v) => v < 0 ? 0 : v > 1 ? 1 : v;
function ramp(x, a, b) {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
}
var DEFAULT_CB_DISTANCE = 0.65;
var DEFAULT_CB_SOFTNESS = 0.6;
var NO_FEATURES = { anvil: 0, velum: 0, lenticular: 0, distance: DEFAULT_CB_DISTANCE, softness: DEFAULT_CB_SOFTNESS };
function defaultCloudFeatures(cumulonimbus) {
  const cb = clamp01(cumulonimbus);
  return {
    anvil: ramp(cb, 0.68, 1),
    velum: ramp(cb, 0.22, 0.5) * (1 - ramp(cb, 0.68, 0.95)),
    // (nothing to do with the tower: wave clouds are the air's, and asked for)
    lenticular: 0,
    // how developed a storm is says nothing of where it stands
    distance: DEFAULT_CB_DISTANCE,
    softness: DEFAULT_CB_SOFTNESS
  };
}
var NO_CLOUDS = {
  cirrus: 0,
  cirrostratus: 0,
  cirrocumulus: 0,
  altostratus: 0,
  altocumulus: 0,
  nimbostratus: 0,
  stratus: 0,
  stratocumulus: 0,
  cumulus: 0,
  cumulonimbus: 0
};
function resolveClouds(input) {
  if (input == null) return { ...NO_CLOUDS };
  if (typeof input === "string") return { ...NO_CLOUDS, [input]: 1 };
  if (Array.isArray(input)) {
    const mix2 = { ...NO_CLOUDS };
    for (const g of input) mix2[g] = 1;
    return mix2;
  }
  const mix = { ...NO_CLOUDS };
  for (const g of CLOUD_GENERA_IDS) mix[g] = clamp01(input[g] ?? 0);
  return mix;
}
var ALOFT_GONE = 0.02;
var CUMULUS_SHOWS = 0.025;
function defaultCloudMix(cover, precipitation, convection, haze) {
  const c = clamp01(cover);
  const wet = clamp01(precipitation);
  const dry = 1 - wet;
  const aloft = 1 - ramp(c, 0.45, 0.85);
  const visibleAloft = aloft < ALOFT_GONE ? 0 : aloft;
  const stillLumpy = 1 - ramp(c, 0.5, 0.85);
  const cumulus = ramp(c, 0.02, 0.1) * Math.min(1, 0.22 + c * 0.95) * stillLumpy * dry;
  return {
    cirrus: ramp(c, 0.02, 0.45) * 0.7 * visibleAloft,
    cirrostratus: ramp(c, 0.1, 0.45) * 0.45 * visibleAloft,
    cirrocumulus: ramp(c, 0.14, 0.4) * 0.35 * visibleAloft * dry,
    altostratus: ramp(c, 0.55, 0.9) * 0.85 * dry,
    altocumulus: ramp(c, 0.22, 0.55) * 0.7 * (1 - ramp(c, 0.7, 0.95)) * dry,
    nimbostratus: wet * ramp(c, 0.5, 0.85),
    stratus: ramp(c, 0.5, 0.9) * haze * 0.9,
    stratocumulus: ramp(c, 0.3, 0.75) * 0.85 * (1 - wet * 0.7),
    cumulus: cumulus < CUMULUS_SHOWS ? 0 : cumulus,
    // Cap convection by cloud cover. Cumulonimbus is itself a cloud, so a
    // towering cumulonimbus in a sky reported as zero cloud cover is a
    // contradiction.
    cumulonimbus: clamp01(convection) * ramp(c, 0.02, 0.25)
  };
}
function aggregateCover(mix) {
  let clear = 1;
  for (const g of CLOUD_GENERA_IDS) clear *= 1 - mix[g] * CLOUD_GENERA[g].opacity;
  return clamp01(1 - clear);
}

// src/animator.ts
var DEFAULTS = {
  tau: 2.2,
  // keep translation subtle; let shape change in place (evo) carry the motion
  windBase: 6e-3,
  windGust: 0.22,
  evoBase: 0.07,
  evoGust: 0.09,
  windPerHour: 0.25,
  evoPerHour: 0.06
};
var TAU_2PI = Math.PI * 2;
var FALL_STOP = 0.25;
function copyNested(s) {
  return {
    filter: { ...s.filter, tint: [s.filter.tint[0], s.filter.tint[1], s.filter.tint[2]] },
    tone: { ...s.tone },
    polarizer: { ...s.polarizer },
    celestial: { ...s.celestial, radiant: s.celestial.radiant ? [s.celestial.radiant[0], s.celestial.radiant[1]] : null },
    lens: { ...s.lens },
    particles: { ...s.particles },
    ground: { ...s.ground },
    scenery: copyScenery(s.scenery),
    sunset: { ...s.sunset },
    sun: { ...s.sun },
    clouds: { ...s.clouds },
    features: { ...s.features }
  };
}
function lerpWrapped(from, to, k, period) {
  const half = period / 2;
  const d = (to - from + period * 1.5) % period - half;
  return (from + d * k + period) % period;
}
var StateAnimator = class {
  /** the current (interpolated) state. Pass this to renderer.render every frame */
  current;
  /**
   * Wind and shape evolution advance by integrating "speed × dt".
   * That keeps the integrated offset continuous even when the weather
   * changes and the speed changes with it, so the clouds never jump.
   */
  windOff = 41.7;
  // arbitrary seed, just to avoid starting at the origin
  evoOff = 7.3;
  opts;
  constructor(initial, options = {}) {
    this.current = { ...initial, ...copyNested(initial) };
    this.opts = { ...DEFAULTS, ...options };
  }
  get wind() {
    return this.windOff;
  }
  get evolution() {
    return this.evoOff;
  }
  /** Jump straight to the target, with no transition */
  jump(target) {
    Object.assign(this.current, target, copyNested(target));
  }
  /** Advance one frame. `dt` is in seconds */
  step(target, dt) {
    const o = this.opts;
    const c = this.current;
    const k = 1 - Math.exp(-dt / o.tau);
    const beforeTod = c.timeOfDay;
    c.timeOfDay = lerpWrapped(c.timeOfDay, target.timeOfDay, k, 24);
    const todStep = (c.timeOfDay - beforeTod + 36) % 24 - 12;
    c.sunElevation += (target.sunElevation - c.sunElevation) * k;
    c.sunAzimuth = lerpWrapped(c.sunAzimuth, target.sunAzimuth, k, TAU_2PI);
    c.moonElevation += (target.moonElevation - c.moonElevation) * k;
    c.moonAzimuth = lerpWrapped(c.moonAzimuth, target.moonAzimuth, k, TAU_2PI);
    c.moonPhase += (target.moonPhase - c.moonPhase) * k;
    c.moonEclipse += (target.moonEclipse - c.moonEclipse) * k;
    c.cloudCover += (target.cloudCover - c.cloudCover) * k;
    for (const g of CLOUD_GENERA_IDS) {
      c.clouds[g] += (target.clouds[g] - c.clouds[g]) * k;
    }
    c.features.anvil += (target.features.anvil - c.features.anvil) * k;
    c.features.velum += (target.features.velum - c.features.velum) * k;
    c.features.lenticular += (target.features.lenticular - c.features.lenticular) * k;
    c.features.distance += (target.features.distance - c.features.distance) * k;
    c.features.softness += (target.features.softness - c.features.softness) * k;
    const kStop = 1 - Math.exp(-dt / (o.tau * FALL_STOP));
    c.rain += (target.rain - c.rain) * (target.rain < c.rain ? kStop : k);
    c.snow += (target.snow - c.snow) * (target.snow < c.snow ? kStop : k);
    c.wind += (target.wind - c.wind) * k;
    c.thunder += (target.thunder - c.thunder) * k;
    c.haze += (target.haze - c.haze) * k;
    c.icePlates += (target.icePlates - c.icePlates) * k;
    const f2 = c.filter, tf = target.filter;
    f2.amount += (tf.amount - f2.amount) * k;
    f2.saturation += (tf.saturation - f2.saturation) * k;
    f2.lift += (tf.lift - f2.lift) * k;
    f2.tint = [
      f2.tint[0] + (tf.tint[0] - f2.tint[0]) * k,
      f2.tint[1] + (tf.tint[1] - f2.tint[1]) * k,
      f2.tint[2] + (tf.tint[2] - f2.tint[2]) * k
    ];
    const tn = c.tone, tt = target.tone;
    tn.exposure += (tt.exposure - tn.exposure) * k;
    tn.contrast += (tt.contrast - tn.contrast) * k;
    tn.knee += (tt.knee - tn.knee) * k;
    tn.bleach += (tt.bleach - tn.bleach) * k;
    const pz = c.polarizer, pt = target.polarizer;
    pz.strength += (pt.strength - pz.strength) * k;
    pz.saturation += (pt.saturation - pz.saturation) * k;
    pz.stopLoss += (pt.stopLoss - pz.stopLoss) * k;
    pz.angle = lerpWrapped(pz.angle, pt.angle, k, Math.PI);
    const ce = c.celestial, ct = target.celestial;
    ce.bortle += (ct.bortle - ce.bortle) * k;
    ce.milkyWay += (ct.milkyWay - ce.milkyWay) * k;
    ce.meteors += (ct.meteors - ce.meteors) * k;
    ce.aurora += (ct.aurora - ce.aurora) * k;
    ce.radiant = ct.radiant ? [ct.radiant[0], ct.radiant[1]] : null;
    c.lens.droplets += (target.lens.droplets - c.lens.droplets) * k;
    c.lens.flare += (target.lens.flare - c.lens.flare) * k;
    c.lens.vignette += (target.lens.vignette - c.lens.vignette) * k;
    c.particles.precipitation += (target.particles.precipitation - c.particles.precipitation) * k;
    c.particles.contrails += (target.particles.contrails - c.particles.contrails) * k;
    c.scenery = followScenery(c.scenery, target.scenery, k);
    c.ground.sea += (target.ground.sea - c.ground.sea) * k;
    c.ground.swell += (target.ground.swell - c.ground.swell) * k;
    c.sunset.warmth += (target.sunset.warmth - c.sunset.warmth) * k;
    c.sunset.glow += (target.sunset.glow - c.sunset.glow) * k;
    c.sun.disc += (target.sun.disc - c.sun.disc) * k;
    c.sun.glare += (target.sun.glare - c.sun.glare) * k;
    this.windOff += (o.windBase + c.wind * o.windGust) * dt + Math.abs(todStep) * o.windPerHour;
    this.evoOff += (o.evoBase + c.wind * o.evoGust) * dt + Math.abs(todStep) * o.evoPerHour;
  }
};

// src/gamut.ts
var SRGB_TO_DISPLAY_P3 = [
  0.82246197,
  0.17753803,
  0,
  0.0331942,
  0.9668058,
  0,
  0.01708263,
  0.07239744,
  0.91051993
];
var DISPLAY_P3_TO_SRGB = [
  1.22494017,
  -0.22494017,
  0,
  -0.04205696,
  1.04205696,
  0,
  -0.01963755,
  -0.07863604,
  1.0982736
];
function transferDecode(c) {
  return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}
function transferEncode(c) {
  return c <= 31308e-7 ? c * 12.92 : 1.055 * Math.pow(c, 1 / 2.4) - 0.055;
}
function convert(m, c) {
  const l = [transferDecode(c[0]), transferDecode(c[1]), transferDecode(c[2])];
  const out = [];
  for (let i = 0; i < 3; i++) {
    out.push(transferEncode(m[i * 3] * l[0] + m[i * 3 + 1] * l[1] + m[i * 3 + 2] * l[2]));
  }
  return [out[0], out[1], out[2]];
}
function srgbToDisplayP3(c) {
  return convert(SRGB_TO_DISPLAY_P3, c);
}
function displayP3ToSrgb(c) {
  return convert(DISPLAY_P3_TO_SRGB, c);
}
function glslMat3(m) {
  const col = (j) => [m[j], m[j + 3], m[j + 6]].map((v) => v.toFixed(8)).join(", ");
  return `mat3(${col(0)},
       ${col(1)},
       ${col(2)})`;
}

// src/celestial.ts
var PERSEUS = [1.05, 0.79];
var GEMINI = [0.98, 1.48];
var CELESTIAL_PRESETS = {
  "dark-sky": { label: "Dark sky", bortle: 2, milkyWay: 1, meteors: 5, radiant: null, aurora: 0 },
  rural: { label: "Rural", bortle: 4, milkyWay: 0.45, meteors: 5, radiant: null, aurora: 0 },
  suburban: { label: "Suburban", bortle: 6, milkyWay: 0, meteors: 0, radiant: null, aurora: 0 },
  city: { label: "City", bortle: 8, milkyWay: 0, meteors: 0, radiant: null, aurora: 0 },
  perseids: { label: "Perseids", bortle: 3, milkyWay: 0.75, meteors: 100, radiant: PERSEUS, aurora: 0 },
  geminids: { label: "Geminids", bortle: 3, milkyWay: 0.75, meteors: 150, radiant: GEMINI, aurora: 0 },
  // a dark northern site on an active night: the Milky Way dimmed by the glow
  aurora: { label: "Aurora", bortle: 2, milkyWay: 0.55, meteors: 5, radiant: null, aurora: 0.8 }
};
var CELESTIAL_IDS = Object.keys(CELESTIAL_PRESETS);
function isCelestialId(v) {
  return typeof v === "string" && CELESTIAL_IDS.includes(v);
}
var DEFAULT_CELESTIAL = {
  bortle: 6,
  milkyWay: 0,
  meteors: 0,
  radiant: null,
  aurora: 0
};
function milkyWayFromBortle(bortle) {
  return Math.min(1, Math.max(0, (5.5 - bortle) / 3.5));
}
function toCelestial(c) {
  return {
    bortle: c.bortle,
    milkyWay: c.milkyWay,
    meteors: c.meteors,
    radiant: c.radiant ? [c.radiant[0], c.radiant[1]] : null,
    aurora: c.aurora
  };
}
var clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
function resolveCelestial(input) {
  if (input == null) return toCelestial(DEFAULT_CELESTIAL);
  if (typeof input === "string") {
    return toCelestial(CELESTIAL_PRESETS[input] ?? DEFAULT_CELESTIAL);
  }
  const base = input.id ? CELESTIAL_PRESETS[input.id] ?? DEFAULT_CELESTIAL : DEFAULT_CELESTIAL;
  const bortle = clamp(input.bortle ?? base.bortle, 1, 9);
  return toCelestial({
    bortle,
    // Only derive when the caller neither named a preset nor gave a value —
    // a preset's Milky Way is an authored choice and shouldn't be overwritten
    milkyWay: clamp(
      input.milkyWay ?? (input.id ? base.milkyWay : milkyWayFromBortle(bortle)),
      0,
      1
    ),
    meteors: Math.max(0, input.meteors ?? base.meteors),
    radiant: input.radiant !== void 0 ? input.radiant : base.radiant,
    aurora: clamp(input.aurora ?? base.aurora, 0, 1)
  });
}

// src/filter.ts
var FILTER_PRESETS = {
  none: { label: "None", amount: 0, tint: [1, 1, 1], saturation: 1, lift: 0 },
  sepia: { label: "Sepia", amount: 1, tint: [1.07, 0.93, 0.72], saturation: 0.1, lift: 0.02 },
  mono: { label: "Monochrome", amount: 1, tint: [1, 1, 1], saturation: 0, lift: 0 },
  faded: { label: "Faded", amount: 1, tint: [1.02, 0.99, 0.94], saturation: 0.35, lift: 0.06 },
  cyanotype: { label: "Cyanotype", amount: 1, tint: [0.72, 0.9, 1.12], saturation: 0.08, lift: 0.03 },
  gold: { label: "Gold", amount: 1, tint: [1.15, 0.95, 0.6], saturation: 0.45, lift: 0.02 },
  ash: { label: "Ash", amount: 1, tint: [0.92, 0.95, 1], saturation: 0.2, lift: 0.04 }
};
var FILTER_IDS = Object.keys(FILTER_PRESETS);
function isFilterId(v) {
  return typeof v === "string" && FILTER_IDS.includes(v);
}
var NO_FILTER = FILTER_PRESETS.none;
function toFilter(f2) {
  return {
    amount: f2.amount,
    tint: [f2.tint[0], f2.tint[1], f2.tint[2]],
    saturation: f2.saturation,
    lift: f2.lift
  };
}
function resolveFilter(input) {
  if (input == null || input === false) return toFilter(NO_FILTER);
  if (input === true) return toFilter(FILTER_PRESETS.sepia);
  if (typeof input === "string") {
    return toFilter(FILTER_PRESETS[input] ?? NO_FILTER);
  }
  const base = input.id ? FILTER_PRESETS[input.id] ?? NO_FILTER : { amount: 1, tint: [1, 1, 1], saturation: 0, lift: 0 };
  return toFilter({
    amount: input.amount ?? base.amount,
    tint: input.tint ?? base.tint,
    saturation: input.saturation ?? base.saturation,
    lift: input.lift ?? base.lift
  });
}

// src/ground.ts
var GROUND_PRESETS = {
  land: { label: "Land", sea: 0, swell: 0.4 },
  sea: { label: "Sea", sea: 1, swell: 0.4 }
};
var GROUND_IDS = Object.keys(GROUND_PRESETS);
function isGroundId(v) {
  return typeof v === "string" && GROUND_IDS.includes(v);
}
var DEFAULT_GROUND = { sea: 0, swell: 0.4 };
var clamp012 = (v) => Math.min(1, Math.max(0, v));
function resolveGround(input) {
  if (input == null) return { ...DEFAULT_GROUND };
  if (typeof input === "string") {
    const p = GROUND_PRESETS[input] ?? GROUND_PRESETS.land;
    return { sea: p.sea, swell: p.swell };
  }
  return {
    // asking for ground settings at all is asking for the sea: the plain
    // ground has nothing to set
    sea: clamp012(input.sea ?? 1),
    swell: clamp012(input.swell ?? DEFAULT_GROUND.swell)
  };
}

// src/lens.ts
var DEFAULT_LENS = { droplets: 1, flare: 1, vignette: 1 };
var clamp013 = (v) => Math.min(1, Math.max(0, v));
var amount = (v, fallback) => v == null ? fallback : typeof v === "boolean" ? v ? 1 : 0 : clamp013(v);
function resolveLens(input) {
  return {
    droplets: amount(input?.droplets, DEFAULT_LENS.droplets),
    flare: amount(input?.flare, DEFAULT_LENS.flare),
    vignette: amount(input?.vignette, DEFAULT_LENS.vignette)
  };
}

// src/sundisc.ts
var TRUE_SUN_DISC = 0.53;
var CORE_FALLOFF = 900;
var SEA_FALLOFF = 400;
var CORE_GAIN = 2.2;
var CORONA_LIMB = 0.035;
var DEFAULT_SUN_DISC = 2 * Math.sqrt(Math.log(CORE_GAIN) / CORE_FALLOFF) * 180 / Math.PI;
var DEFAULT_SUN = { disc: DEFAULT_SUN_DISC, glare: 1 };
var clamp2 = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
function resolveSun(input) {
  return {
    disc: clamp2(input?.disc ?? DEFAULT_SUN.disc, 0.1, 10),
    glare: clamp2(input?.glare ?? DEFAULT_SUN.glare, 0, 1)
  };
}
function sunShape(disc) {
  const r = DEFAULT_SUN_DISC / disc;
  return [CORE_FALLOFF * r * r, SEA_FALLOFF * r * r, CORONA_LIMB / r];
}

// src/sunset.ts
var DEFAULT_SUNSET = { warmth: 1, glow: 1 };
var clamp3 = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
function resolveSunset(input) {
  return {
    warmth: clamp3(input?.warmth ?? DEFAULT_SUNSET.warmth, 0, 2),
    glow: clamp3(input?.glow ?? DEFAULT_SUNSET.glow, 0, 2)
  };
}

// src/particles.ts
var DEFAULT_PARTICLES = { precipitation: 1, contrails: 0 };
var clamp014 = (v) => Math.min(1, Math.max(0, v));
function resolveParticles(input) {
  const p = input?.precipitation;
  const c = input?.contrails;
  return {
    precipitation: p == null ? DEFAULT_PARTICLES.precipitation : typeof p === "boolean" ? p ? 1 : 0 : clamp014(p),
    contrails: c == null ? DEFAULT_PARTICLES.contrails : typeof c === "boolean" ? c ? 1 : 0 : clamp014(c)
  };
}

// src/polarizer.ts
var POLARIZER_PRESETS = {
  none: { label: "None", strength: 0, angle: 0, saturation: 0, stopLoss: 0 },
  light: { label: "Light CPL", strength: 0.45, angle: 0, saturation: 0.2, stopLoss: 0 },
  strong: { label: "Strong CPL", strength: 0.85, angle: 0, saturation: 0.4, stopLoss: 0 },
  // rotated off the darkening axis: the 90°-from-sun band brightens instead.
  // Mostly useful for seeing what the filter is actually keyed to
  crossed: { label: "Crossed CPL", strength: 0.85, angle: Math.PI / 2, saturation: 0.1, stopLoss: 0 }
};
var POLARIZER_IDS = Object.keys(POLARIZER_PRESETS);
function isPolarizerId(v) {
  return typeof v === "string" && POLARIZER_IDS.includes(v);
}
var NO_POLARIZER = POLARIZER_PRESETS.none;
function toPolarizer(p) {
  return { strength: p.strength, angle: p.angle, saturation: p.saturation, stopLoss: p.stopLoss };
}
var clamp015 = (v) => Math.min(1, Math.max(0, v));
function resolvePolarizer(input) {
  if (input == null || input === false) return toPolarizer(NO_POLARIZER);
  if (input === true) return toPolarizer(POLARIZER_PRESETS.light);
  if (typeof input === "string") return toPolarizer(POLARIZER_PRESETS[input] ?? NO_POLARIZER);
  const base = input.id ? POLARIZER_PRESETS[input.id] ?? NO_POLARIZER : NO_POLARIZER;
  return toPolarizer({
    strength: clamp015(input.strength ?? base.strength),
    // left unwrapped: the animator interpolates it along the shorter arc over π
    // (a polarizer is symmetric every 180°), and wrapping here would fight that
    angle: input.angle ?? base.angle,
    saturation: clamp015(input.saturation ?? base.saturation),
    stopLoss: clamp015(input.stopLoss ?? base.stopLoss)
  });
}

// src/sun.ts
var RAD = Math.PI / 180;
var DAY_MS = 864e5;
var J1970 = 2440588;
var J2000 = 2451545;
var OBLIQUITY = 23.4397 * RAD;
function solarPosition(date, loc) {
  const d = date.getTime() / DAY_MS - 0.5 + J1970 - J2000;
  const M = RAD * (357.5291 + 0.98560028 * d);
  const C2 = RAD * (1.9148 * Math.sin(M) + 0.02 * Math.sin(2 * M) + 3e-4 * Math.sin(3 * M));
  const L = M + C2 + RAD * 102.9372 + Math.PI;
  const dec = Math.asin(Math.sin(OBLIQUITY) * Math.sin(L));
  const ra = Math.atan2(Math.sin(L) * Math.cos(OBLIQUITY), Math.cos(L));
  return toHorizontal(ra, dec, d, loc);
}
function toHorizontal(ra, dec, d, loc) {
  const lw = RAD * -loc.longitude;
  const phi = RAD * loc.latitude;
  const H = RAD * (280.16 + 360.9856235 * d) - lw - ra;
  const elevation = Math.asin(
    Math.sin(phi) * Math.sin(dec) + Math.cos(phi) * Math.cos(dec) * Math.cos(H)
  );
  const azimuth = Math.atan2(
    Math.sin(H),
    Math.cos(H) * Math.sin(phi) - Math.tan(dec) * Math.cos(phi)
  ) + Math.PI;
  return { elevation, azimuth: (azimuth % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) };
}
function daysSinceJ2000(date) {
  return date.getTime() / DAY_MS - 0.5 + J1970 - J2000;
}
function deltaT(date) {
  const y = Math.min(Math.max(date.getUTCFullYear(), 1950), 2050);
  return y < 2e3 ? 29 + (y - 1950) * 0.68 : 64 + (y - 2e3) * 0.2;
}
function centuriesTT(date) {
  return (daysSinceJ2000(date) + deltaT(date) / 86400) / 36525;
}
var norm360 = (x) => (x % 360 + 360) % 360;
var LR_TERMS = [
  [0, 0, 1, 0, 6288774, -20905355],
  [2, 0, -1, 0, 1274027, -3699111],
  [2, 0, 0, 0, 658314, -2955968],
  [0, 0, 2, 0, 213618, -569925],
  [0, 1, 0, 0, -185116, 48888],
  [0, 0, 0, 2, -114332, -3149],
  [2, 0, -2, 0, 58793, 246158],
  [2, -1, -1, 0, 57066, -152138],
  [2, 0, 1, 0, 53322, -170733],
  [2, -1, 0, 0, 45758, -204586],
  [0, 1, -1, 0, -40923, -129620],
  [1, 0, 0, 0, -34720, 108743],
  [0, 1, 1, 0, -30383, 104755],
  [2, 0, 0, -2, 15327, 10321],
  [0, 0, 1, 2, -12528, 0],
  [0, 0, 1, -2, 10980, 79661],
  [4, 0, -1, 0, 10675, -34782],
  [0, 0, 3, 0, 10034, -23210],
  [4, 0, -2, 0, 8548, -21636],
  [2, 1, -1, 0, -7888, 24208],
  [2, 1, 0, 0, -6766, 30824],
  [1, 0, -1, 0, -5163, -8379],
  [1, 1, 0, 0, 4987, -16675],
  [2, -1, 1, 0, 4036, -12831],
  [2, 0, 2, 0, 3994, -10445],
  [4, 0, 0, 0, 3861, -11650],
  [2, 0, -3, 0, 3665, 14403],
  [0, 1, -2, 0, -2689, -7003],
  [2, 0, -1, 2, -2602, 0],
  [2, -1, -2, 0, 2390, 10056],
  [1, 0, 1, 0, -2348, 6322],
  [2, -2, 0, 0, 2236, -9884],
  [0, 1, 2, 0, -2120, 5751],
  [0, 2, 0, 0, -2069, 0],
  [2, -2, -1, 0, 2048, -4950],
  [2, 0, 1, -2, -1773, 4130],
  [2, 0, 0, 2, -1595, 0],
  [4, -1, -1, 0, 1215, -3958],
  [0, 0, 2, 2, -1110, 0],
  [3, 0, -1, 0, -892, 3258],
  [2, 1, 1, 0, -810, 2616],
  [4, -1, -2, 0, 759, -1897],
  [0, 2, -1, 0, -713, -2117],
  [2, 2, -1, 0, -700, 2354],
  [2, 1, -2, 0, 691, 0],
  [2, -1, 0, -2, 596, 0],
  [4, 0, 1, 0, 549, -1423],
  [0, 0, 4, 0, 537, -1117],
  [4, -1, 0, 0, 520, -1571],
  [1, 0, -2, 0, -487, -1739],
  [2, 0, -1, -2, 0, 8752]
];
var B_TERMS = [
  [0, 0, 0, 1, 5128122],
  [0, 0, 1, 1, 280602],
  [0, 0, 1, -1, 277693],
  [2, 0, 0, -1, 173237],
  [2, 0, -1, 1, 55413],
  [2, 0, -1, -1, 46271],
  [2, 0, 0, 1, 32573],
  [0, 0, 2, 1, 17198],
  [2, 0, 1, -1, 9266],
  [0, 0, 2, -1, 8822],
  [2, -1, 0, -1, 8216],
  [2, 0, -2, -1, 4324],
  [2, 0, 1, 1, 4200],
  [2, 1, 0, -1, -3359],
  [2, -1, -1, 1, 2463],
  [2, -1, 0, 1, 2211],
  [2, -1, -1, -1, 2065],
  [0, 1, -1, -1, -1870],
  [4, 0, -1, -1, 1828],
  [0, 1, 0, 1, -1794],
  [0, 0, 0, 3, -1749],
  [0, 1, -1, 1, -1565],
  [1, 0, 0, 1, -1491],
  [0, 1, 1, 1, -1475],
  [0, 1, 1, -1, -1410],
  [0, 1, 0, -1, -1344],
  [1, 0, 0, -1, -1335],
  [0, 0, 3, 1, 1107],
  [4, 0, 0, -1, 1021],
  [4, 0, -1, 1, 833]
];
function lunarEcliptic(date) {
  const T = centuriesTT(date);
  const T2 = T * T, T3 = T2 * T, T4 = T3 * T;
  const Lp = RAD * norm360(218.3164477 + 481267.88123421 * T - 15786e-7 * T2 + T3 / 538841 - T4 / 65194e3);
  const D = RAD * norm360(297.8501921 + 445267.1114034 * T - 18819e-7 * T2 + T3 / 545868 - T4 / 113065e3);
  const M = RAD * norm360(357.5291092 + 35999.0502909 * T - 1536e-7 * T2 + T3 / 2449e4);
  const Mp = RAD * norm360(134.9633964 + 477198.8675055 * T + 87414e-7 * T2 + T3 / 69699 - T4 / 14712e3);
  const F = RAD * norm360(93.272095 + 483202.0175233 * T - 36539e-7 * T2 - T3 / 3526e3 + T4 / 86331e4);
  const A1 = RAD * norm360(119.75 + 131.849 * T);
  const A2 = RAD * norm360(53.09 + 479264.29 * T);
  const A3 = RAD * norm360(313.45 + 481266.484 * T);
  const E = 1 - 2516e-6 * T - 74e-7 * T2;
  const eFactor = (m) => m === 0 ? 1 : Math.abs(m) === 1 ? E : E * E;
  let sl = 0, sr = 0, sb = 0;
  for (const [d, m, mp, f2, l, r] of LR_TERMS) {
    const arg = d * D + m * M + mp * Mp + f2 * F;
    const e = eFactor(m);
    sl += l * e * Math.sin(arg);
    sr += r * e * Math.cos(arg);
  }
  for (const [d, m, mp, f2, b] of B_TERMS) {
    sb += b * eFactor(m) * Math.sin(d * D + m * M + mp * Mp + f2 * F);
  }
  sl += 3958 * Math.sin(A1) + 1962 * Math.sin(Lp - F) + 318 * Math.sin(A2);
  sb += -2235 * Math.sin(Lp) + 382 * Math.sin(A3) + 175 * Math.sin(A1 - F) + 175 * Math.sin(A1 + F) + 127 * Math.sin(Lp - Mp) - 115 * Math.sin(Lp + Mp);
  return {
    longitude: RAD * norm360(Lp / RAD + sl / 1e6),
    latitude: RAD * (sb / 1e6),
    distance: 385000.56 + sr / 1e3
  };
}
function solarEcliptic(date) {
  const T = centuriesTT(date);
  const L0 = 280.46646 + 36000.76983 * T + 3032e-7 * T * T;
  const M = RAD * norm360(357.52911 + 35999.05029 * T - 1537e-7 * T * T);
  const C2 = (1.914602 - 4817e-6 * T - 14e-6 * T * T) * Math.sin(M) + (0.019993 - 101e-6 * T) * Math.sin(2 * M) + 289e-6 * Math.sin(3 * M);
  const e = 0.016708634 - 42037e-9 * T;
  const R = 1.000001018 * (1 - e * e) / (1 + e * Math.cos(M + RAD * C2));
  return { longitude: RAD * norm360(L0 + C2 - 5691611e-9 / R), distance: R };
}
function obliquityOfDate(date) {
  return RAD * (23.4392911 - 0.0130042 * centuriesTT(date));
}
function lunarPosition(date, loc) {
  const d = daysSinceJ2000(date);
  const { longitude: l, latitude: b } = lunarEcliptic(date);
  const eps = obliquityOfDate(date);
  const dec = Math.asin(
    Math.sin(b) * Math.cos(eps) + Math.cos(b) * Math.sin(eps) * Math.sin(l)
  );
  const ra = Math.atan2(
    Math.sin(l) * Math.cos(eps) - Math.tan(b) * Math.sin(eps),
    Math.cos(l)
  );
  const { elevation, azimuth } = toHorizontal(ra, dec, d, loc);
  const sun = solarPosition(date, loc);
  return { elevation, azimuth, phase: illuminatedFraction(sun, { elevation, azimuth }) };
}
function lunarEclipse(date) {
  const moon = lunarEcliptic(date);
  const sun = solarEcliptic(date);
  const cosSigma = Math.cos(moon.latitude) * Math.cos(moon.longitude - sun.longitude - Math.PI);
  const sigma = Math.acos(Math.min(Math.max(cosSigma, -1), 1)) / RAD;
  const parallax = Math.asin(6378.14 / moon.distance) / RAD;
  const sunRadius = 0.266563 / sun.distance;
  const sunParallax = 244e-5 / sun.distance;
  const moonRadius = 0.272481 * parallax;
  const umbraR = 1.02 * (0.99834 * parallax - sunRadius + sunParallax);
  const penumbraR = 1.02 * (0.99834 * parallax + sunRadius + sunParallax);
  return {
    umbra: discCovered(moonRadius, umbraR, sigma),
    penumbra: discCovered(moonRadius, penumbraR, sigma),
    magnitude: (umbraR + moonRadius - sigma) / (2 * moonRadius)
  };
}
function discCovered(r, R, d) {
  if (d >= r + R) return 0;
  if (d <= R - r) return 1;
  if (d <= r - R) return R * R / (r * r);
  const acos = (x) => Math.acos(Math.min(Math.max(x, -1), 1));
  const a = acos((d * d + r * r - R * R) / (2 * d * r));
  const b = acos((d * d + R * R - r * r) / (2 * d * R));
  const lens = r * r * a + R * R * b - 0.5 * Math.sqrt(Math.max((-d + r + R) * (d + r - R) * (d - r + R) * (d + r + R), 0));
  return Math.min(Math.max(lens / (Math.PI * r * r), 0), 1);
}
function illuminatedFraction(sun, moon) {
  const a = toVec(sun), b = toVec(moon);
  const cosE = a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  return (1 - cosE) / 2;
}
function toVec(p) {
  const ce = Math.cos(p.elevation);
  return [ce * Math.sin(p.azimuth), Math.sin(p.elevation), ce * Math.cos(p.azimuth)];
}
function nominalSolarPosition(timeOfDay) {
  const phase = (timeOfDay - 6) / 12;
  return {
    elevation: Math.asin(Math.sin(phase * Math.PI) * 0.72),
    azimuth: Math.PI / 2 + phase * Math.PI
    // east → south → west
  };
}
function nominalLunarPosition(timeOfDay) {
  return { ...nominalSolarPosition(timeOfDay + 12), phase: 1 };
}

// src/time.ts
function toDate(t) {
  if (t instanceof Date) return Number.isNaN(t.getTime()) ? null : t;
  if (typeof t === "string" && /\d{4}-\d{2}-\d{2}/.test(t)) {
    const d = new Date(t);
    return Number.isNaN(d.getTime()) ? null : d;
  }
  return null;
}
function toTimeOfDay(t) {
  if (typeof t === "number") return (t % 24 + 24) % 24;
  const d = toDate(t);
  if (d) return d.getHours() + d.getMinutes() / 60 + d.getSeconds() / 3600;
  if (typeof t === "string") {
    const m = /^(\d{1,2})(?::(\d{2}))?/.exec(t.trim());
    if (m) return ((Number(m[1]) + Number(m[2] ?? 0) / 60) % 24 + 24) % 24;
  }
  return 12;
}
function formatTod(tod) {
  const t = (tod % 24 + 24) % 24;
  const h = Math.floor(t);
  const m = Math.floor((t - h) * 60);
  return `${h}:${m.toString().padStart(2, "0")}`;
}

// src/tone.ts
var TONE_PRESETS = {
  neutral: { label: "Neutral", exposure: 0, contrast: 1, knee: 0.8, bleach: 0 },
  flat: { label: "Flat", exposure: 0.15, contrast: 0.82, knee: 0.55, bleach: 0.25 },
  punch: { label: "Punch", exposure: -0.2, contrast: 1.22, knee: 0.85, bleach: 0.1 },
  filmic: { label: "Filmic", exposure: 0.1, contrast: 1.08, knee: 0.42, bleach: 0.55 },
  blown: { label: "Blown", exposure: 0.85, contrast: 0.95, knee: 0.7, bleach: 0.4 }
};
var TONE_IDS = Object.keys(TONE_PRESETS);
function isToneId(v) {
  return typeof v === "string" && TONE_IDS.includes(v);
}
var NEUTRAL_TONE = TONE_PRESETS.neutral;
function toTone(t) {
  return { exposure: t.exposure, contrast: t.contrast, knee: t.knee, bleach: t.bleach };
}
function resolveTone(input) {
  if (input == null) return toTone(NEUTRAL_TONE);
  if (typeof input === "string") return toTone(TONE_PRESETS[input] ?? NEUTRAL_TONE);
  const base = input.id ? TONE_PRESETS[input.id] ?? NEUTRAL_TONE : NEUTRAL_TONE;
  return toTone({
    exposure: input.exposure ?? base.exposure,
    contrast: input.contrast ?? base.contrast,
    // a knee at 0 would put the shoulder on black; keep it off the floor
    knee: Math.min(0.99, Math.max(0.02, input.knee ?? base.knee)),
    bleach: Math.min(1, Math.max(0, input.bleach ?? base.bleach))
  });
}

// src/weather.ts
var WEATHER_PRESETS = {
  clear: { label: "Clear", cloudCover: 0, windSpeed: 2, visibility: 45 },
  fair: { label: "Fair", cloudCover: 0.22, windSpeed: 3, visibility: 35 },
  summer: { label: "Summer sky", cloudCover: 0.38, windSpeed: 3, visibility: 25, convection: 0.7 },
  dappled: { label: "Dappled", clouds: { altocumulus: 1, altostratus: 0.2 }, features: { lenticular: 0.8 }, windSpeed: 4, visibility: 25 },
  overcast: { label: "Overcast", cloudCover: 0.82, windSpeed: 5, visibility: 15 },
  fog: { label: "Fog", cloudCover: 0.75, windSpeed: 1, visibility: 0.6 },
  rain: { label: "Rain", cloudCover: 0.95, windSpeed: 7, visibility: 8, precipitation: 8, thunder: 0.08 },
  thunderstorm: { label: "Thunderstorm", cloudCover: 0.97, windSpeed: 12, visibility: 5, precipitation: 25, thunder: 1, convection: 0.5 },
  snow: { label: "Snow", cloudCover: 0.9, windSpeed: 3, visibility: 4, precipitation: 3, precipitationType: "snow" },
  typhoon: { label: "Typhoon", cloudCover: 1, windSpeed: 30, visibility: 6, precipitation: 40, thunder: 0.5 }
};
var WEATHER_IDS = Object.keys(WEATHER_PRESETS);
function isWeatherId(v) {
  return typeof v === "string" && WEATHER_IDS.includes(v);
}
var clamp016 = (v) => v < 0 ? 0 : v > 1 ? 1 : v;
function precipCurve(mmPerHour) {
  return clamp016(Math.pow(clamp016(mmPerHour / 30), 0.55));
}
function windCurve(mps) {
  return clamp016(Math.pow(clamp016(mps / 33), 0.8));
}
function snowCurve(mmPerHour) {
  return clamp016(Math.pow(clamp016(mmPerHour / 5), 0.6));
}
function hazeCurve(km) {
  return clamp016(Math.pow(clamp016((20 - km) / 20), 2.6));
}
function resolveWeather(input) {
  const w = typeof input === "string" ? WEATHER_PRESETS[input] ?? WEATHER_PRESETS.clear : input ?? {};
  const mm = w.precipitation ?? 0;
  const isSnow = w.precipitationType === "snow";
  const rain = isSnow ? 0 : precipCurve(mm);
  const snow = isSnow ? snowCurve(mm) : 0;
  const haze = hazeCurve(w.visibility ?? 30);
  const convection = clamp016(w.convection ?? 0);
  let clouds;
  let cloudCover;
  if (w.clouds != null) {
    clouds = resolveClouds(w.clouds);
    cloudCover = aggregateCover(clouds);
  } else {
    cloudCover = clamp016(w.cloudCover ?? 0);
    clouds = defaultCloudMix(cloudCover, Math.max(rain, snow), convection, haze);
  }
  const auto = defaultCloudFeatures(clouds.cumulonimbus);
  return {
    clouds,
    features: {
      anvil: clamp016(w.features?.anvil ?? auto.anvil),
      velum: clamp016(w.features?.velum ?? auto.velum),
      lenticular: clamp016(w.features?.lenticular ?? auto.lenticular),
      distance: clamp016(w.features?.distance ?? auto.distance),
      softness: clamp016(w.features?.softness ?? auto.softness)
    },
    cloudCover,
    rain,
    snow,
    wind: windCurve(w.windSpeed ?? 0),
    thunder: clamp016(w.thunder ?? 0),
    haze,
    icePlates: clamp016(w.icePlates ?? 0)
  };
}

// src/state.ts
var DEFAULT_CAMERA = {
  yaw: Math.PI,
  pitch: 0.46,
  fov: 0.86
};
var CUBE_FACE_CAMERAS = [
  { yaw: Math.PI / 2, pitch: 0, fov: Math.PI / 2 },
  // +X east
  { yaw: -Math.PI / 2, pitch: 0, fov: Math.PI / 2 },
  // -X west
  { yaw: 0, pitch: Math.PI / 2, fov: Math.PI / 2 },
  // +Y zenith
  { yaw: 0, pitch: -Math.PI / 2, fov: Math.PI / 2 },
  // -Y nadir
  { yaw: 0, pitch: 0, fov: Math.PI / 2 },
  // +Z north
  { yaw: Math.PI, pitch: 0, fov: Math.PI / 2 }
  // -Z south
];
var DEFAULT_CONDITIONS = {
  time: 12,
  weather: "clear"
};
function resolveConditions(c) {
  const time = c.time ?? DEFAULT_CONDITIONS.time;
  const timeOfDay = toTimeOfDay(time);
  const date = toDate(time);
  const sun = c.location && date ? solarPosition(date, c.location) : nominalSolarPosition(timeOfDay);
  const moon = c.location && date ? lunarPosition(date, c.location) : nominalLunarPosition(timeOfDay);
  const moonEclipse = c.location && date ? lunarEclipse(date).umbra : 0;
  return {
    timeOfDay,
    sunElevation: sun.elevation,
    sunAzimuth: sun.azimuth,
    moonElevation: moon.elevation,
    moonAzimuth: moon.azimuth,
    moonPhase: moon.phase,
    moonEclipse,
    ...resolveWeather(c.weather ?? DEFAULT_CONDITIONS.weather),
    filter: resolveFilter(c.filter),
    tone: resolveTone(c.tone),
    polarizer: resolvePolarizer(c.polarizer),
    celestial: resolveCelestial(c.celestial),
    lens: resolveLens(c.lens),
    particles: resolveParticles(c.particles),
    ground: resolveGround(c.ground),
    scenery: resolveScenery(c.scenery),
    sunset: resolveSunset(c.sunset),
    sun: resolveSun(c.sun)
  };
}
function resolveCamera(c) {
  return { ...DEFAULT_CAMERA, ...c };
}

// src/light.ts
var MOON_RELATIVE = 0.15;
var clamp017 = (v) => Math.min(1, Math.max(0, v));
var smoothstep = (e0, e1, x) => {
  const t = clamp017((x - e0) / (e1 - e0));
  return t * t * (3 - 2 * t);
};
var decode = (c) => c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
var encode = (c) => c <= 31308e-7 ? c * 12.92 : 1.055 * Math.pow(c, 1 / 2.4) - 0.055;
var luminance = (c) => 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
function dirFromAngles(elevation, azimuth) {
  const ce = Math.cos(elevation);
  return [ce * Math.sin(azimuth), Math.sin(elevation), ce * Math.cos(azimuth)];
}
function normalizedColor(display) {
  const lin = [decode(display[0]), decode(display[1]), decode(display[2])];
  const m = Math.max(lin[0], lin[1], lin[2], 1e-6);
  return [lin[0] / m, lin[1] / m, lin[2] / m];
}
function toView(d, cam) {
  const cy = Math.cos(cam.yaw), sy = Math.sin(cam.yaw);
  const x = d[0] * cy - d[2] * sy, z0 = d[0] * sy + d[2] * cy;
  const cp = Math.cos(cam.pitch), sp = Math.sin(cam.pitch);
  return [x, d[1] * cp - z0 * sp, d[1] * sp + z0 * cp];
}
function celestial(elevation, azimuth, cam, aspect, color, visibility, scale) {
  const direction = dirFromAngles(elevation, azimuth);
  const view = toView(direction, cam);
  const t = Math.tan(cam.fov / 2);
  const z = Math.max(view[2], 1e-4);
  return {
    direction,
    elevation,
    azimuth,
    view,
    screen: {
      x: view[0] / (z * t * aspect) * 0.5 + 0.5,
      y: 0.5 - view[1] / (z * t) * 0.5,
      inFront: view[2] > 0
    },
    color,
    visibility,
    intensity: visibility * scale
  };
}
function celestialLights(s, camera, aspect) {
  const sunY = Math.sin(s.sunElevation);
  const dayF = smoothstep(-0.17, 0.14, sunY);
  const nightF = 1 - dayF;
  const sunsetF = smoothstep(0.35, 0.02, Math.abs(sunY));
  const gloom = clamp017(Math.max(s.rain, Math.max(s.snow * 0.5, s.wind * 0.7)));
  const sunVis = smoothstep(-0.06, 0.06, sunY) * clamp017(1 - s.cloudCover * 0.75 - gloom * 0.95);
  const sunDisplay = [
    1 + (1.05 - 1) * sunsetF,
    0.98 + (0.6 - 0.98) * sunsetF,
    0.92 + (0.3 - 0.92) * sunsetF
  ];
  const sun = celestial(
    s.sunElevation,
    s.sunAzimuth,
    camera,
    aspect,
    normalizedColor(sunDisplay),
    sunVis,
    1
  );
  const moonUp = smoothstep(-0.03, 0.03, Math.sin(s.moonElevation));
  const moonVis = moonUp * clamp017(1 - s.cloudCover * 0.9 - gloom);
  const eclipse = clamp017(s.moonEclipse ?? 0);
  const moon = celestial(
    s.moonElevation,
    s.moonAzimuth,
    camera,
    aspect,
    normalizedColor([1, 0.96 - 0.5 * eclipse, 0.88 - 0.62 * eclipse]),
    moonVis,
    MOON_RELATIVE * s.moonPhase * (0.4 + 0.6 * nightF) * (1 - 0.9 * eclipse)
  );
  const key = sun.intensity <= 0 && moon.intensity <= 0 ? null : sun.intensity >= moon.intensity ? "sun" : "moon";
  return { sun, moon, key };
}
var PROBE_SUB = 4;
var PROBE_FACE = 16;
function probeLayout(cols, rows, environment) {
  cols = Math.max(1, Math.round(cols));
  rows = Math.max(1, Math.round(rows));
  const fw = cols * PROBE_SUB, fh = rows * PROBE_SUB;
  return {
    cols,
    rows,
    environment,
    width: environment ? Math.max(fw, PROBE_FACE * 6) : fw,
    height: environment ? fh + PROBE_FACE : fh,
    frameHeight: fh
  };
}
var DECODE_LUT = Array.from({ length: 256 }, (_, i) => decode(i / 255));
function sampleFromLinear(lin) {
  const l = [Math.max(0, lin[0]), Math.max(0, lin[1]), Math.max(0, lin[2])];
  return { srgb: [encode(l[0]), encode(l[1]), encode(l[2])], linear: l, luminance: luminance(l) };
}
var envTable = null;
function environmentTable() {
  if (envTable) return envTable;
  const N = PROBE_FACE;
  envTable = CUBE_FACE_CAMERAS.map((cam) => {
    const out = [];
    const cp = Math.cos(cam.pitch), sp = Math.sin(cam.pitch);
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const nx = (x + 0.5) / N * 2 - 1, ny = (y + 0.5) / N * 2 - 1;
        const len = Math.hypot(nx, ny, 1);
        const dy = (ny * cp + sp) / len;
        out.push({
          // a cube texel's solid angle falls off as it leaves the face's centre
          weight: Math.pow(1 + nx * nx + ny * ny, -1.5),
          elevation: Math.asin(Math.max(-1, Math.min(1, dy)))
        });
      }
    }
    return out;
  });
  return envTable;
}
var Acc = class {
  r = 0;
  g = 0;
  b = 0;
  w = 0;
  add(r, g, b, w) {
    this.r += r * w;
    this.g += g * w;
    this.b += b * w;
    this.w += w;
  }
  sample() {
    const w = this.w || 1;
    return sampleFromLinear([this.r / w, this.g / w, this.b / w]);
  }
};
function summarizeProbe(pixels, layout) {
  const { cols, rows, width } = layout;
  const at = (x, y) => (y * width + x) * 4;
  const cells = [];
  const all = new Acc();
  for (let r = 0; r < rows; r++) {
    const y0 = (rows - 1 - r) * PROBE_SUB;
    for (let c = 0; c < cols; c++) {
      const cell = new Acc();
      for (let y = y0; y < y0 + PROBE_SUB; y++) {
        for (let x = c * PROBE_SUB; x < (c + 1) * PROBE_SUB; x++) {
          const i = at(x, y);
          cell.add(DECODE_LUT[pixels[i]], DECODE_LUT[pixels[i + 1]], DECODE_LUT[pixels[i + 2]], 1);
        }
      }
      all.add(cell.r / cell.w, cell.g / cell.w, cell.b / cell.w, 1);
      cells.push(cell.sample());
    }
  }
  const frame = { average: all.sample(), grid: { cols, rows, cells } };
  if (!layout.environment) return { frame, environment: null };
  const table = environmentTable();
  const faces = table.map(() => new Acc());
  const sky = new Acc(), ground = new Acc(), zenith = new Acc(), horizon = new Acc();
  const ZENITH = Math.PI / 3, HORIZON = Math.PI / 12;
  const N = PROBE_FACE;
  table.forEach((texels, f2) => {
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const t = texels[y * N + x];
        const i = at(f2 * N + x, layout.frameHeight + y);
        const r = DECODE_LUT[pixels[i]], g = DECODE_LUT[pixels[i + 1]], b = DECODE_LUT[pixels[i + 2]];
        faces[f2].add(r, g, b, t.weight);
        if (t.elevation > 0) {
          sky.add(r, g, b, t.weight);
          if (t.elevation > ZENITH) zenith.add(r, g, b, t.weight);
          if (t.elevation < HORIZON) horizon.add(r, g, b, t.weight);
        } else {
          ground.add(r, g, b, t.weight);
        }
      }
    }
  });
  const [east, west, up, down, north, south] = faces.map((a) => a.sample());
  return {
    frame,
    environment: {
      sky: sky.sample(),
      ground: ground.sample(),
      zenith: zenith.sample(),
      horizon: horizon.sample(),
      directions: { east, west, up, down, north, south }
    }
  };
}
function mixSample(a, b, k) {
  return sampleFromLinear([
    a.linear[0] + (b.linear[0] - a.linear[0]) * k,
    a.linear[1] + (b.linear[1] - a.linear[1]) * k,
    a.linear[2] + (b.linear[2] - a.linear[2]) * k
  ]);
}
function mixMeasurement(from, to, k) {
  const fg = from.frame.grid, tg = to.frame.grid;
  if (fg.cols !== tg.cols || fg.rows !== tg.rows || !from.environment !== !to.environment) return to;
  const frame = {
    average: mixSample(from.frame.average, to.frame.average, k),
    grid: { cols: tg.cols, rows: tg.rows, cells: tg.cells.map((c, i) => mixSample(fg.cells[i], c, k)) }
  };
  const fe = from.environment, te = to.environment;
  if (!fe || !te) return { frame, environment: null };
  const d = (key) => mixSample(fe.directions[key], te.directions[key], k);
  return {
    frame,
    environment: {
      sky: mixSample(fe.sky, te.sky, k),
      ground: mixSample(fe.ground, te.ground, k),
      zenith: mixSample(fe.zenith, te.zenith, k),
      horizon: mixSample(fe.horizon, te.horizon, k),
      directions: {
        east: d("east"),
        west: d("west"),
        up: d("up"),
        down: d("down"),
        north: d("north"),
        south: d("south")
      }
    }
  };
}
function sampleLightGrid(grid, x, y) {
  const gx = clamp017(x) * grid.cols - 0.5, gy = clamp017(y) * grid.rows - 0.5;
  const c0 = Math.max(0, Math.min(grid.cols - 1, Math.floor(gx)));
  const r0 = Math.max(0, Math.min(grid.rows - 1, Math.floor(gy)));
  const c1 = Math.min(grid.cols - 1, c0 + 1), r1 = Math.min(grid.rows - 1, r0 + 1);
  const fx = clamp017(gx - c0), fy = clamp017(gy - r0);
  const cell = (c, r) => grid.cells[r * grid.cols + c];
  return mixSample(mixSample(cell(c0, r0), cell(c1, r0), fx), mixSample(cell(c0, r1), cell(c1, r1), fx), fy);
}
function sampleEnvironment(env, normal) {
  const len = Math.hypot(normal[0], normal[1], normal[2]) || 1;
  const x = normal[0] / len, y = normal[1] / len, z = normal[2] / len;
  const d = env.directions;
  const sx = x >= 0 ? d.east : d.west;
  const sy = y >= 0 ? d.up : d.down;
  const sz = z >= 0 ? d.north : d.south;
  const w = [x * x, y * y, z * z];
  return sampleFromLinear([0, 1, 2].map((c) => sx.linear[c] * w[0] + sy.linear[c] * w[1] + sz.linear[c] * w[2]));
}
function cameraForward(cam) {
  const cp = Math.cos(cam.pitch);
  return [cp * Math.sin(cam.yaw), Math.sin(cam.pitch), cp * Math.cos(cam.yaw)];
}

// src/governor.ts
var STEP = 1 / 32;
var WINDOW = 12;
var MIN_SAMPLES = 6;
var WARMUP = 3;
var AIM = 0.88;
var HEADROOM = 0.8;
var GROW = 1.1;
var PROBE_MS = 2e3;
var PROBE_MAX_MS = 6e4;
var FAIL_MS = 5e3;
var ResolutionGovernor = class {
  budget;
  min;
  max;
  samples = [];
  // ms of frames at the current size
  expected = 0;
  // pixels a frame at the current size has
  skip = WARMUP;
  changedAt = -Infinity;
  probeWait = PROBE_MS;
  lastProbeAt = -Infinity;
  /** the current multiplier on the configured resolution, each way */
  scale;
  constructor(o) {
    this.budget = Math.max(0.1, o.budget);
    this.max = Math.min(1, Math.max(STEP, o.max ?? 1));
    this.min = Math.min(this.max, Math.max(STEP, o.min ?? 0.5));
    this.scale = this.max;
  }
  /**
   * Fold in new measurements and return the scale to draw at.
   *
   * @param times      GPU times of finished frames, with the pixels each drew
   * @param fullPixels how many pixels a frame has at scale 1
   * @param now        a clock in ms (performance.now())
   */
  update(times, fullPixels, now) {
    const expected = fullPixels * this.scale * this.scale;
    if (Math.abs(expected - this.expected) > this.expected * 0.03) {
      this.expected = expected;
      this.samples = [];
      this.skip = WARMUP;
    }
    for (const t of times) {
      if (!(t.ms > 0) || !(t.pixels > 0)) continue;
      if (Math.abs(t.pixels - this.expected) > this.expected * 0.03) continue;
      if (this.skip > 0) {
        this.skip--;
        continue;
      }
      this.samples.push(t.ms);
    }
    if (this.samples.length > WINDOW) this.samples.splice(0, this.samples.length - WINDOW);
    if (this.samples.length < MIN_SAMPLES || fullPixels <= 0) return this.scale;
    const ms = median(this.samples);
    let next = this.scale;
    if (ms > this.budget) {
      next = Math.floor(this.scale * Math.sqrt(this.budget * AIM / ms) / STEP) * STEP;
      if (next >= this.scale) next = this.scale - STEP;
      if (now - this.lastProbeAt < FAIL_MS) {
        this.probeWait = Math.min(PROBE_MAX_MS, this.probeWait * 2);
      }
    } else if (ms < this.budget * HEADROOM && this.scale < this.max && now - this.changedAt >= this.probeWait) {
      next = Math.max(this.scale + STEP, Math.floor(this.scale * GROW / STEP) * STEP);
      this.lastProbeAt = now;
    } else if (now - this.changedAt >= 3e4) {
      this.probeWait = PROBE_MS;
    }
    next = Math.min(this.max, Math.max(this.min, next));
    if (next !== this.scale) {
      this.scale = next;
      this.changedAt = now;
      this.expected = fullPixels * next * next;
      this.samples = [];
      this.skip = WARMUP;
    }
    return this.scale;
  }
};
function median(a) {
  const s = [...a].sort((x, y) => x - y);
  const m = s.length >> 1;
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}

// src/parhelia.ts
function parhelionAzimuth(elevation, n = 1.31) {
  const s = Math.sin(elevation), c = Math.max(Math.cos(elevation), 1e-3);
  return 2 * Math.asin(Math.min(Math.sqrt(n * n - s * s) / c / 2, 1)) - Math.PI / 3;
}
var ICE_RED = 1.307;
var ICE_VIOLET = 1.317;
function parheliaShape(elevation) {
  const c = Math.cos(elevation), red = parhelionAzimuth(elevation, ICE_RED);
  const t = Math.min(Math.max((0.7 - Math.sin(elevation)) / 0.35, 0), 1);
  return [red, (parhelionAzimuth(elevation, ICE_VIOLET) - red) * c + 0.01, (2 - t) * t, c];
}
function plateNoise(u) {
  const hash = (i2) => {
    let h = Math.imul(i2 | 0, 2654435761);
    h ^= h >>> 15;
    h = Math.imul(h, 2246822519);
    h ^= h >>> 13;
    return (h >>> 0) / 4294967296;
  };
  const i = Math.floor(u), f2 = u - i, t = f2 * f2 * (3 - 2 * f2);
  return hash(i) + (hash(i + 1) - hash(i)) * t;
}
var PLATE_EVO = 100;
var PLATE_LO = 0.56;
var PLATE_HI = 0.82;
function parheliaPlates(s, evo) {
  const c = s.clouds;
  const u = evo / PLATE_EVO + s.timeOfDay * 0.37 + c.cirrus * 5.3 + c.cirrostratus * 7.1 + c.cirrocumulus * 9.7;
  const field = plateNoise(u) * 0.65 + plateNoise(u * 2.37 + 19.3) * 0.35;
  const side = (k) => {
    const t = Math.min(Math.max((field + (plateNoise(u * 1.9 + k) - 0.5) * 0.16 - PLATE_LO) / (PLATE_HI - PLATE_LO), 0), 1);
    return Math.max(t * t * (3 - 2 * t), Math.min(Math.max(s.icePlates, 0), 1));
  };
  return [side(53), side(90)];
}
function parheliaAmounts(s, evo) {
  const bright = parheliaShape(s.sunElevation)[2], [a, b] = parheliaPlates(s, evo);
  return [bright * a, bright * b];
}
function parheliaRects(s, camera, width, height, evo) {
  const [red, , bright, c] = parheliaShape(s.sunElevation);
  if (bright <= 0) return [];
  const amounts = evo === void 0 ? null : parheliaAmounts(s, evo);
  const aspect = width / Math.max(1, height);
  const t = Math.tan(camera.fov * 0.5);
  const cp = Math.cos(camera.pitch), sp = Math.sin(camera.pitch);
  const cy = Math.cos(camera.yaw), sy = Math.sin(camera.yaw);
  const out = [];
  for (const side of [-1, 1]) {
    if (amounts && amounts[side < 0 ? 0 : 1] <= 0) continue;
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    for (let j = 0; j <= 4; j++) {
      const el = s.sunElevation + (j / 2 - 1) * 0.045;
      const ce = Math.cos(el), wy = Math.sin(el);
      for (let i = 0; i <= 5; i++) {
        const az = s.sunAzimuth + side * (red + (-0.03 + 0.19 * i / 5) / c);
        const wx = ce * Math.sin(az), wz = ce * Math.cos(az);
        const dx = wx * cy - wz * sy, dzh = wx * sy + wz * cy;
        const dy = wy * cp - dzh * sp, dz = wy * sp + dzh * cp;
        if (dz <= 0.02) continue;
        const px = (dx / dz / (aspect * t) * 0.5 + 0.5) * width, py = (dy / dz / t * 0.5 + 0.5) * height;
        x0 = Math.min(x0, px);
        x1 = Math.max(x1, px);
        y0 = Math.min(y0, py);
        y1 = Math.max(y1, py);
      }
    }
    const a = Math.max(Math.floor(x0) - 2, 0), b = Math.min(Math.ceil(x1) + 2, width);
    const d = Math.max(Math.floor(y0) - 2, 0), e = Math.min(Math.ceil(y1) + 2, height);
    if (a < b && d < e) out.push([a, d, b - a, e - d]);
  }
  return out;
}

// src/features.ts
var FEATURE = {
  SCENERY: 1 << 24,
  SEA: 1,
  AURORA: 2,
  CONTRAILS: 4,
  RAYS: 8,
  HALOS: 16,
  RAINBOW: 32,
  BOLT: 64,
  /** a dark site: the deeper star grids, the Milky Way, airglow, zodiacal light */
  DARKSKY: 128,
  POLARIZER: 256,
  /** rain shafts hanging under a raining tower or deck */
  SHAFTS: 512,
  /**
   * the cumulonimbus: its towers, anvil and veil, the rain its towers drop,
   * and the small clouds' shading in front of it. The largest block in the
   * shader by far: carried by a sky without a tower, it made a fair or an
   * overcast sky's frame some two fifths longer (an M2 Max, 1080p)
   */
  CB: 1024,
  /**
   * light from behind: the cumulus's and the cumulonimbus's backlit and
   * side-lit shading, and the glow round a backlit tower's rim — only with a
   * sun that is up and not taken by an overcast, and a cloud for it to light
   */
  BACKLIT: 2048,
  /** iridescence: a thin water cloud colored near a sun that is up */
  IRIDESCENCE: 4096,
  /** a thin cloud lit through by the moon, colored by its corona */
  MOONLIT: 8192,
  /**
   * the cumulonimbus's towers ray-marched through a 3D density field instead
   * of drawn as a 2D field — {@link RendererOptions.cumulonimbus}. Not an
   * optional block like the others but a different tower: set by the option
   * (under `'auto'`, by how near the storm stands), and only alongside CB (a
   * sky without a tower shares the 2D variant)
   */
  CBVOL: 16384,
  /**
   * the parhelia: any thin ice cloud (cirrus, veil, cirrocumulus) under a sun
   * below some 45°, with its plates settled (see {@link parheliaPlates}). Apart from the veil's halo, which it would drag into every
   * sky with a wisp of cirrus
   */
  PARHELIA: 32768,
  /**
   * falling snow: its flakes and the whitening of the view behind them. A
   * large block for what it draws, and carried by a sky with no snow in it,
   * it made a fair sky's frame an eighth longer (an M2 Max, 1080p). (The bits
   * between are not features of the sky but of how a frame is drawn: see
   * {@link SPLIT_KEY} and {@link CACHE_BITS}.)
   */
  SNOW: 524288,
  /** falling rain: its streaks, and the greying of the view behind them */
  RAIN: 1048576,
  /** the cumulus slab and its fringes; absent below the layer's own gate */
  CUMULUS: 2097152,
  /** the other plane layers and lenticular banks, grouped to bound variants */
  CLOUD_LAYERS: 4194304
};
var FEATURE_DEFINES = [
  [FEATURE.SCENERY, "FEAT_SCENERY"],
  [FEATURE.SEA, "FEAT_SEA"],
  [FEATURE.AURORA, "FEAT_AURORA"],
  [FEATURE.CONTRAILS, "FEAT_CONTRAILS"],
  [FEATURE.RAYS, "FEAT_RAYS"],
  [FEATURE.HALOS, "FEAT_HALOS"],
  [FEATURE.RAINBOW, "FEAT_RAINBOW"],
  [FEATURE.BOLT, "FEAT_BOLT"],
  [FEATURE.DARKSKY, "FEAT_DARKSKY"],
  [FEATURE.POLARIZER, "FEAT_POLARIZER"],
  [FEATURE.SHAFTS, "FEAT_SHAFTS"],
  [FEATURE.CB, "FEAT_CB"],
  [FEATURE.BACKLIT, "FEAT_BACKLIT"],
  [FEATURE.IRIDESCENCE, "FEAT_IRIDESCENCE"],
  [FEATURE.MOONLIT, "FEAT_MOONLIT"],
  [FEATURE.CBVOL, "FEAT_CBVOL"],
  [FEATURE.PARHELIA, "FEAT_PARHELIA"],
  [FEATURE.SNOW, "FEAT_SNOW"],
  [FEATURE.RAIN, "FEAT_RAIN"],
  [FEATURE.CUMULUS, "FEAT_CUMULUS"],
  [FEATURE.CLOUD_LAYERS, "FEAT_CLOUD_LAYERS"]
];
var CLOUD_FEATURES = FEATURE.CUMULUS | FEATURE.CLOUD_LAYERS;
var ALL_FEATURES = 65535 | 524288 | 1048576 | CLOUD_FEATURES | FEATURE.SCENERY;
function cbModeOf(v) {
  return v === "2d" || v === "volumetric" ? v : "auto";
}
var CB_AUTO_BAND = [0.42, 0.52];
function cbVolumetricShare(distance) {
  const [lo, hi] = CB_AUTO_BAND;
  const t = Math.min(Math.max((distance - lo) / (hi - lo), 0), 1);
  return t * t * (3 - 2 * t);
}
function featureKey(s, rays = 0, cumulonimbus = "auto", evo) {
  let k = 0;
  if (s.scenery) k |= FEATURE.SCENERY;
  if (s.ground.sea > 1e-3) k |= FEATURE.SEA;
  if (s.celestial.aurora > 1e-3) k |= FEATURE.AURORA;
  if (s.particles.contrails > 1e-3) k |= FEATURE.CONTRAILS;
  if (rays > 0) k |= FEATURE.RAYS;
  if (s.clouds.cirrostratus > 1e-3) k |= FEATURE.HALOS;
  const c0 = s.clouds, sinSun = Math.sin(s.sunElevation);
  if ((c0.cirrus > 1e-3 || c0.cirrostratus > 1e-3 || c0.cirrocumulus > 1e-3) && sinSun > -0.0601 && sinSun < 0.7001 && (evo === void 0 || Math.max(...parheliaPlates(s, evo)) > 0)) {
    k |= FEATURE.PARHELIA;
  }
  if (s.snow > 1e-3) k |= FEATURE.SNOW;
  if (s.rain > 1e-3) k |= FEATURE.RAIN;
  if (s.rain > 0.01) k |= FEATURE.RAINBOW;
  if (s.thunder > 1e-3) k |= FEATURE.BOLT;
  if (s.celestial.bortle < 5.95 || s.celestial.milkyWay > 1e-3) k |= FEATURE.DARKSKY;
  if (s.polarizer.strength > 1e-3) k |= FEATURE.POLARIZER;
  if (s.rain > 0.01 || s.clouds.cumulonimbus > 0.05 && s.thunder > 1e-3) k |= FEATURE.SHAFTS;
  const c = s.clouds;
  if (c.cumulus > 0.02) k |= FEATURE.CUMULUS;
  if (c.cirrus > 1e-3 || c.cirrostratus > 1e-3 || c.cirrocumulus > 1e-3 || c.altostratus > 1e-3 || c.altocumulus > 1e-3 || c.nimbostratus > 1e-3 || c.stratus > 1e-3 || c.stratocumulus > 1e-3 || s.features.lenticular > 1e-3) k |= FEATURE.CLOUD_LAYERS;
  if (c.cumulonimbus > 1e-3) k |= FEATURE.CB;
  const vol = cumulonimbus === "volumetric" || cumulonimbus === "auto" && cbVolumetricShare(s.features.distance) >= 0.5;
  if (vol && k & FEATURE.CB) k |= FEATURE.CBVOL;
  const sunY = Math.sin(s.sunElevation);
  if (sunY > -0.0501 && s.cloudCover < 0.95 && (c.cumulus > 0.02 || c.cumulonimbus > 1e-3)) {
    k |= FEATURE.BACKLIT;
  }
  const water = c.altocumulus > 1e-3 || c.stratocumulus > 1e-3 || c.cumulus > 0.02 || c.stratus > 1e-3;
  if (sunY > -0.0201 && water) k |= FEATURE.IRIDESCENCE;
  const eclipse = Math.min(Math.max(s.moonEclipse ?? 0, 0), 1);
  if ((water || c.cirrocumulus > 1e-3) && Math.sin(s.moonElevation) > -0.0301 && sunY < 0.1401 && s.moonPhase * (1 - 0.9 * eclipse) > 0) {
    k |= FEATURE.MOONLIT;
  }
  return k;
}
function featureKeys(s, rays = 0, cumulonimbus = "auto", evo) {
  const k = featureKey(s, rays, cumulonimbus, evo);
  if (cumulonimbus !== "auto" || !(k & FEATURE.CB)) return [{ key: k, share: 1 }];
  const v = cbVolumetricShare(s.features.distance);
  if (v <= 0 || v >= 1) return [{ key: k, share: 1 }];
  return [{ key: k & ~FEATURE.CBVOL, share: 1 }, { key: k | FEATURE.CBVOL, share: v }];
}
function backlitInView(s, camera, aspect) {
  const rays = viewRays(s, camera, aspect);
  const grid = lastGrid;
  const cached2 = grid.backlit;
  if (cached2 && cached2.elevation === s.sunElevation && cached2.azimuth === s.sunAzimuth) return cached2.value;
  const smooth = (a, b, x) => {
    const t = Math.min(Math.max((x - a) / (b - a), 0), 1);
    return t * t * (3 - 2 * t);
  };
  const sun = sunDirection(s);
  const sunY = sun[1];
  const lowS = 1 - smooth(0.2, 0.55, sunY);
  const lift = smooth(0.15, 0.6, sunY);
  const gates = [[0.35 + 0.65 * lift, 0.6 + 1.05 * lowS], [0.5 + 0.5 * lift, 1 + 0.3 * smooth(0.3, 0.5, sunY)]];
  const value = gates.some(([q, reach]) => leastAngle(rays, sun, q) < reach + 0.02);
  grid.backlit = { elevation: s.sunElevation, azimuth: s.sunAzimuth, value };
  return value;
}
function iridescenceInView(s, camera, aspect) {
  const rays = viewRays(s, camera, aspect);
  const grid = lastGrid;
  const cached2 = grid.iridescence;
  if (cached2 && cached2.elevation === s.sunElevation && cached2.azimuth === s.sunAzimuth && cached2.disc === s.sun.disc) return cached2.value;
  const limb = sunShape(s.sun.disc)[2], sun = sunDirection(s);
  let near = -1;
  for (const r of rays) near = Math.max(near, r[0] * sun[0] + r[1] * sun[1] + r[2] * sun[2]);
  const value = Math.acos(Math.min(near, 1)) - gridCell(rays) < 0.3 + limb + 0.02;
  grid.iridescence = { elevation: s.sunElevation, azimuth: s.sunAzimuth, disc: s.sun.disc, value };
  return value;
}
function sunDirection(s) {
  const ce = Math.cos(s.sunElevation);
  return [ce * Math.sin(s.sunAzimuth), Math.sin(s.sunElevation), ce * Math.cos(s.sunAzimuth)];
}
var NX = 24;
var NY = 16;
var lastGrid = null;
function viewRays(s, camera, aspect) {
  const drops = s.rain > 0.05 && s.lens.droplets > 1e-3;
  const span = drops ? 1.6 : 1;
  const g = lastGrid;
  if (g && g.yaw === camera.yaw && g.pitch === camera.pitch && g.fov === camera.fov && g.aspect === aspect && g.span === span) return g.rays;
  const t = Math.tan(camera.fov * 0.5);
  const cp = Math.cos(camera.pitch), sp = Math.sin(camera.pitch);
  const cy = Math.cos(camera.yaw), sy = Math.sin(camera.yaw);
  const rays = [];
  for (let j = 0; j <= NY; j++) {
    for (let i = 0; i <= NX; i++) {
      const x = (i / NX * 2 - 1) * span * aspect * t, y = (j / NY * 2 - 1) * span * t;
      const l = Math.hypot(x, y, 1);
      const dx = x / l, dy0 = y / l, dz0 = 1 / l;
      const dy = dy0 * cp + dz0 * sp, dz = -dy0 * sp + dz0 * cp;
      rays.push([dx * cy + dz * sy, dy, -dx * sy + dz * cy]);
    }
  }
  lastGrid = { yaw: camera.yaw, pitch: camera.pitch, fov: camera.fov, aspect, span, rays, cell: -1 };
  return rays;
}
var angle = (a, b) => Math.acos(Math.min(Math.max(a[0] * b[0] + a[1] * b[1] + a[2] * b[2], -1), 1));
function cellSpan(r) {
  let cell = 0;
  for (let j = 0; j < NY; j++) {
    for (let i = 0; i < NX; i++) {
      const k = j * (NX + 1) + i;
      cell = Math.max(cell, angle(r[k], r[k + NX + 2]), angle(r[k + 1], r[k + NX + 1]));
    }
  }
  return cell;
}
function gridCell(rays) {
  if (lastGrid?.rays !== rays) return cellSpan(rays);
  if (lastGrid.cell < 0) lastGrid.cell = cellSpan(rays);
  return lastGrid.cell;
}
function leastAngle(rays, to, q) {
  const squash = (v) => {
    const l = Math.hypot(v[0], v[1] * q, v[2]);
    return [v[0] / l, v[1] * q / l, v[2] / l];
  };
  const b = squash(to);
  const r = rays.map(squash);
  let least = Infinity;
  for (const v of r) least = Math.min(least, angle(v, b));
  return least - cellSpan(r);
}
var SPLIT_KEY = 65536;
var CACHE_BUILD = 131072;
var CACHE_COMP = 262144;
var CACHE_BITS = CACHE_BUILD | CACHE_COMP;
function firstPaintKey(key) {
  if (!(key & FEATURE.CB) || key & CACHE_BITS) return key;
  return key & (FEATURE.SEA | FEATURE.AURORA | FEATURE.DARKSKY | FEATURE.POLARIZER | CLOUD_FEATURES | SPLIT_KEY);
}
var NO_ANVIL_OR_LENTICULAR = 1 << 23;

// src/noise.ts
var NOISE_SIZE = 256;
var f = Math.fround;
var K = f(0.1031);
var C = f(33.33);
var fract = (x) => f(x - Math.floor(x));
function hash12(x, y) {
  let a = fract(f(x * K));
  let b = fract(f(y * K));
  let c = a;
  const d = f(f(f(a * f(b + C)) + f(b * f(c + C))) + f(c * f(a + C)));
  a = f(a + d);
  b = f(b + d);
  c = f(c + d);
  return fract(f(f(a + b) * c));
}
var cached = null;
function noiseLattice() {
  if (cached) return cached;
  const data = new Uint8Array(NOISE_SIZE * NOISE_SIZE);
  for (let y = 0; y < NOISE_SIZE; y++) {
    for (let x = 0; x < NOISE_SIZE; x++) {
      data[y * NOISE_SIZE + x] = Math.round(hash12(x, y) * 255);
    }
  }
  cached = data;
  return data;
}
var cachedQuads = null;
function noiseQuads() {
  if (cachedQuads) return cachedQuads;
  const l = noiseLattice();
  const n = NOISE_SIZE;
  const data = new Uint8Array(n * n * 4);
  for (let y = 0; y < n; y++) {
    const y1 = (y + 1) % n;
    for (let x = 0; x < n; x++) {
      const x1 = (x + 1) % n;
      const o = (y * n + x) * 4;
      data[o] = l[y * n + x];
      data[o + 1] = l[y * n + x1];
      data[o + 2] = l[y1 * n + x];
      data[o + 3] = l[y1 * n + x1];
    }
  }
  cachedQuads = data;
  return data;
}

// src/skycache.ts
var SOFT_SLOT = 3;
var CACHE_EL0 = -0.12;
var TAU = Math.PI * 2;
var wrapPi = (a) => a - TAU * Math.floor(a / TAU + 0.5);
function viewExtent(camera, aspect, azC) {
  const t = Math.tan(camera.fov / 2);
  const cp = Math.cos(camera.pitch), sp = Math.sin(camera.pitch);
  const cy = Math.cos(camera.yaw), sy = Math.sin(camera.yaw);
  let azLo = Infinity, azHi = -Infinity, elLo = Infinity, elHi = -Infinity;
  const ray = (nx, ny) => {
    let x = nx * aspect * t, y = ny * t, z = 1;
    const n = Math.hypot(x, y, z);
    x /= n;
    y /= n;
    z /= n;
    const y2 = y * cp + z * sp, z2 = -y * sp + z * cp;
    const wx = x * cy + z2 * sy, wz = -x * sy + z2 * cy;
    const az = wrapPi(Math.atan2(wx, wz) - azC);
    const el = Math.asin(Math.max(-1, Math.min(1, y2)));
    azLo = Math.min(azLo, az);
    azHi = Math.max(azHi, az);
    elLo = Math.min(elLo, el);
    elHi = Math.max(elHi, el);
  };
  const S = 16;
  for (let i = 0; i <= S; i++) {
    const u = -1 + 2 * i / S;
    ray(u, -1);
    ray(u, 1);
    ray(-1, u);
    ray(1, u);
  }
  const inside = (py) => {
    const vy = py * cp, vz = py * sp;
    if (vz <= 0) return false;
    return Math.abs(vy / (vz * t)) <= 1;
  };
  const up = inside(1), down = inside(-1);
  if (up) elHi = Math.PI / 2;
  if (down) elLo = -Math.PI / 2;
  const full = up || down || azHi - azLo > Math.PI;
  if (full) {
    azLo = -Math.PI;
    azHi = Math.PI;
  }
  return { azLo, azHi, elLo, elHi, full };
}
function stackSignature(s) {
  const out = [];
  const SKIP = /* @__PURE__ */ new Set(["tone", "filter", "polarizer", "lens", "sun", "timeOfDay", "icePlates"]);
  const walk = (v, top) => {
    if (typeof v === "number") out.push(v);
    else if (typeof v === "boolean") out.push(v ? 1 : 0);
    else if (Array.isArray(v)) for (const x of v) walk(x, false);
    else if (v && typeof v === "object") {
      for (const k of Object.keys(v).sort()) if (!top || !SKIP.has(k)) walk(v[k], false);
    }
  };
  walk(s, true);
  return out;
}
var maxDiff = (a, b) => {
  if (a.length !== b.length) return Infinity;
  let m = 0;
  for (let i = 0; i < a.length; i++) m = Math.max(m, Math.abs(a[i] - b[i]));
  return m;
};
var LEAP_EPS = 0.25;
function stateAhead(s, prev, ahead) {
  if (typeof s === "number") {
    const d = s - prev;
    return Math.abs(d) < 1 ? s + d * ahead : s;
  }
  if (Array.isArray(s)) return s.map((x, i) => stateAhead(x, prev[i], ahead));
  if (s && typeof s === "object") {
    const o = {};
    for (const k of Object.keys(s)) o[k] = stateAhead(s[k], prev[k], ahead);
    return o;
  }
  return s;
}
var SkyCacheScheduler = class {
  region;
  density;
  frames;
  budget;
  margin;
  windRun;
  evoRun;
  motion;
  soft;
  /** the targets a slot holds: 1, or 2 with its motion (set by the renderer) */
  layers = 1;
  /** texels per radian of the maps in use (0: none yet) */
  texelsPerRad = 0;
  size = [0, 0];
  softSize = [0, 0];
  /** the elevation the panorama's maps reach to (their allocation's top) */
  top = 0;
  keys = [];
  /** where the frame stands on the schedule: the pair a, a+1 is shown while the clock runs from marks[0] to marks[1], and a+2 is to stand at marks[2] (see frame()) */
  a = 0;
  marks = [];
  /** the clock's run between keyframes, as of the last keyframe laid out */
  dC = 0;
  running = false;
  /** the soft map; whether it is what the frames are drawn from, the keyframe it is handing over to, and the a that was last seen */
  softKey = null;
  softly = true;
  handTo = null;
  lastA = 0;
  prevSig = null;
  prev = null;
  prevCam = null;
  // the clocks' and the camera's rates per frame, smoothed
  rate = { time: 0, wind: 0, evo: 0 };
  camRate = { yaw: 0, pitch: 0 };
  /** texels drawn into keyframes since the last take, for measurement */
  texelsBuilt = 0;
  constructor(o = {}) {
    this.region = o.region === "panorama" ? "panorama" : "view";
    this.density = o.density ?? 1;
    this.frames = Math.max(2, Math.round(o.frames ?? 15));
    this.budget = o.budget ?? 16e6;
    this.margin = o.margin ?? 0.12;
    this.windRun = o.windRun ?? 0.012;
    this.evoRun = o.evoRun ?? 0.025;
    this.motion = o.motion ?? true;
    this.soft = o.soft ?? 0.4;
  }
  /** forget every keyframe (a state that jumped, a view the maps cannot hold) */
  reset() {
    this.keys = [];
    this.running = false;
    this.softKey = null;
    this.softly = true;
    this.handTo = null;
  }
  /** every slot's memory, in bytes (half-float RGBA, three slots, each one target or, with its motion, two and a quarter-size morph, and the soft map's one or two) */
  get bytes() {
    const [W, H] = this.size, [w, h] = this.softSize;
    return 8 * this.layers * w * h + 3 * 8 * (W * H * this.layers + (this.layers > 1 ? Math.ceil(W / 4) * Math.ceil(H / 4) : 0));
  }
  frame(f2) {
    const N = this.frames;
    const { camera } = f2;
    const aspect = f2.width / Math.max(1, f2.height);
    const viewPx = camera.fov / Math.max(1, f2.height);
    const none = (reason) => ({ size: this.size, softSize: this.softSize, builds: [], show: null, reason });
    const step = this.prevSig ? maxDiff(f2.sig, this.prevSig) : Infinity;
    this.prevSig = f2.sig;
    const p = this.prev;
    this.prev = { ...f2.clocks };
    let jumped = !p;
    if (p) {
      const d = { time: f2.clocks.time - p.time, wind: f2.clocks.wind - p.wind, evo: f2.clocks.evo - p.evo };
      if (d.wind < 0 || d.evo < 0 || d.wind > 0.05 || d.evo > 0.05 || Math.abs(d.time) > 1) jumped = true;
      else {
        const k = this.rate.wind > 0 || this.rate.evo > 0 ? 0.2 : 1;
        this.rate.time += (d.time - this.rate.time) * k;
        this.rate.wind += (d.wind - this.rate.wind) * k;
        this.rate.evo += (d.evo - this.rate.evo) * k;
      }
    }
    const pc = this.prevCam;
    this.prevCam = { ...camera };
    if (pc) {
      const k = this.running ? 0.3 : 1;
      this.camRate.yaw += (wrapPi(camera.yaw - pc.yaw) - this.camRate.yaw) * k;
      this.camRate.pitch += (camera.pitch - pc.pitch - this.camRate.pitch) * k;
    }
    if (jumped || step > LEAP_EPS) {
      this.reset();
      return none(jumped ? "jump" : "leap");
    }
    const want = this.density / viewPx;
    const ext0 = viewExtent(camera, aspect, camera.yaw);
    const topNeed = Math.min(Math.PI / 2, ext0.elHi + 0.3);
    const azNeed = (ext0.full ? TAU : ext0.azHi - ext0.azLo) + 2 * this.margin;
    const narrow = this.region === "view" && this.size[0] > 0 && azNeed * this.texelsPerRad > this.size[0] - 4 && this.size[0] < Math.ceil(TAU * this.texelsPerRad) + 2;
    if (!this.texelsPerRad || Math.abs(want / this.texelsPerRad - 1) > 0.2 || ext0.elHi + 0.05 > this.top || narrow) {
      const top = topNeed > Math.PI / 2 - 0.35 ? Math.PI / 2 : topNeed;
      const whole2 = Math.ceil(TAU * want) + 2;
      const W2 = this.region === "view" ? Math.min(whole2, Math.ceil(azNeed * 1.4 * want) + 2) : whole2;
      const H2 = Math.ceil((top - CACHE_EL0) * want);
      if (W2 > f2.maxTexture || H2 > f2.maxTexture || W2 * H2 > this.budget) {
        this.reset();
        this.texelsPerRad = 0;
        return none("density");
      }
      this.reset();
      this.texelsPerRad = want;
      this.top = top;
      this.size = [W2, H2];
      this.softSize = [Math.max(8, Math.ceil(W2 * this.soft)), Math.max(8, Math.ceil(H2 * this.soft))];
    }
    if (this.keys.some((k) => Math.abs(k.viewPx / viewPx - 1) > 0.15)) this.reset();
    const [W, H] = this.size;
    const whole = W >= Math.ceil(TAU * this.texelsPerRad) + 2;
    const dAz = whole ? TAU / (W - 2) : 1 / this.texelsPerRad, dEl = (this.top - CACHE_EL0) / H;
    const clock = f2.clocks.wind + f2.clocks.evo;
    const rClock = this.rate.wind + this.rate.evo;
    if (!(rClock > 0) && !this.running) return none("still");
    const n = Math.min(N, this.windRun / Math.max(this.rate.wind, 1e-12), this.evoRun / Math.max(this.rate.evo, 1e-12));
    const wantC = rClock * Math.max(Math.min(4, N), n);
    if (!this.running || Math.abs(wantC / this.dC - 1) > 0.25) this.dC = wantC;
    if (!this.running) {
      this.running = true;
      this.keys = [];
      this.a = -2;
      this.marks = [clock, clock + this.dC, clock + 2 * this.dC];
      this.lastA = this.a;
    }
    while (clock >= this.marks[1] - 1e-9 * this.dC) {
      this.a++;
      this.marks = [this.marks[1], this.marks[2], this.marks[2] + this.dC];
    }
    const a = this.a;
    if (a >= 0 && !this.keys.some((k) => k.j === a + 1)) {
      this.reset();
      return none("passed");
    }
    const span = this.marks[1] - this.marks[0];
    const at = Math.min(1, Math.max(0, (clock - this.marks[0]) / span));
    const builds = [];
    const evoPerWind = this.rate.wind > 1e-9 ? this.rate.evo / this.rate.wind : 0;
    const clocksAt = (c) => {
      const dc = c - clock, r = Math.max(rClock, 1e-12);
      return {
        time: f2.clocks.time + this.rate.time / r * dc,
        wind: f2.clocks.wind + this.rate.wind / r * dc,
        evo: f2.clocks.evo + this.rate.evo / r * dc
      };
    };
    for (let j = Math.max(0, a); j <= a + 2; j++) {
      let key = this.keys.find((k) => k.j === j);
      if (!key) {
        const used = new Set(this.keys.filter((k) => k.j === a || k.j === a + 1).map((k) => k.slot));
        const slot = [0, 1, 2].find((x) => !used.has(x));
        this.keys = this.keys.filter((k) => k.slot !== slot);
        const c = this.marks[j - a];
        key = this.layout(j, slot, camera, aspect, (c - clock) / Math.max(rClock, 1e-12), c, clocksAt(c), viewPx, [W, H], dAz, dEl);
        this.keys.push(key);
      }
      const cols = key.box.c1 - key.box.c0;
      const share = j === a + 2 ? Math.min(1, at + rClock / span) : 1;
      const target = Math.max(0, Math.min(cols, Math.ceil(share * cols - 1e-6)));
      if (target > key.built) {
        const done = target === cols;
        const prev = this.keys.find((k) => k.j === j - 1 && k.built === k.box.c1 - k.box.c0) ?? null;
        builds.push({ key, c0: key.box.c0 + key.built, c1: key.box.c0 + target, step: [dAz, dEl], evoPerWind, done, prev });
        this.texelsBuilt += (target - key.built) * (key.box.r1 - key.box.r0);
        key.built = target;
      }
    }
    const holds = (k) => {
      if (!k || k.built < k.box.c1 - k.box.c0) return false;
      const e = viewExtent(camera, aspect, k.rect.azC);
      const pad = 2 * k.rect.elSpan / k.size[1];
      return e.elHi + pad <= k.cover.elHi && e.elLo - pad >= k.cover.elLo && e.azLo - pad >= k.cover.azLo && e.azHi + pad <= k.cover.azHi;
    };
    const plan = (show, reason) => ({ size: this.size, softSize: this.softSize, builds, show, reason });
    const ka = this.keys.find((k) => k.j === a), kb = this.keys.find((k) => k.j === a + 1);
    const first = a !== this.lastA;
    this.lastA = a;
    if (this.handTo !== null && a > this.handTo - 1) {
      this.handTo = null;
      if (holds(ka) && holds(kb)) this.softly = false;
    }
    if (!this.softly && holds(ka) && holds(kb)) return plan({ a: ka, b: kb, mix: at }, "ok");
    this.softly = true;
    if (!holds(this.softKey ?? void 0) || clock - this.softKey.clock > 4 * this.dC) {
      const [w, h] = this.softSize;
      const sAz = whole ? TAU / (w - 2) : W * dAz / w, sEl = (this.top - CACHE_EL0) / h;
      const k = this.layout(-1, SOFT_SLOT, camera, aspect, 0, clock, { ...f2.clocks }, viewPx, [w, h], sAz, sEl);
      this.softKey = k;
      this.handTo = null;
      k.built = k.box.c1 - k.box.c0;
      builds.push({ key: k, c0: k.box.c0, c1: k.box.c1, step: [sAz, sEl], evoPerWind, done: true, prev: null });
      this.texelsBuilt += (k.box.c1 - k.box.c0) * (k.box.r1 - k.box.r0);
    }
    const sk = this.softKey;
    if (this.handTo === null && first && holds(kb)) this.handTo = a + 1;
    if (this.handTo === a + 1 && holds(kb)) return plan({ a: sk, b: kb, mix: at }, "handover");
    this.handTo = null;
    return plan({ a: sk, b: sk, mix: 0 }, "soft");
  }
  /** a keyframe's map and the texels of it to build */
  layout(j, slot, camera, aspect, ahead, clock, clocks, viewPx, size, dAz, dEl) {
    const N = this.frames;
    const [W, H] = size;
    const row = (el) => Math.max(0, Math.min(H, Math.floor((el - CACHE_EL0) / dEl)));
    if (this.region === "panorama") {
      const rect2 = { azC: wrapPi(camera.yaw), el0: CACHE_EL0, azSpan: W * dAz, elSpan: H * dEl };
      return {
        j,
        slot,
        size,
        clock,
        rect: rect2,
        box: { c0: 0, c1: W, r0: 0, r1: H },
        cover: { azLo: -Infinity, azHi: Infinity, elLo: -Infinity, elHi: CACHE_EL0 + (H - 1) * dEl },
        clocks,
        viewPx,
        built: 0,
        morphed: 0
      };
    }
    const cam = {
      yaw: camera.yaw + this.camRate.yaw * ahead,
      pitch: Math.max(-1.5, Math.min(1.5, camera.pitch + this.camRate.pitch * ahead)),
      fov: camera.fov
    };
    const e = viewExtent(cam, aspect, cam.yaw);
    const mAz = Math.abs(this.camRate.yaw) * N * 1.25 + this.margin;
    const mEl = Math.abs(this.camRate.pitch) * N * 1.25 + this.margin;
    const azLo = e.full ? -Math.PI : Math.max(-Math.PI, e.azLo - mAz);
    const azHi = e.full ? Math.PI : Math.min(Math.PI, e.azHi + mAz);
    const elLo = Math.max(CACHE_EL0, e.elLo - mEl), elHi = Math.min(CACHE_EL0 + H * dEl, e.elHi + mEl);
    const rect = { azC: wrapPi(cam.yaw), el0: CACHE_EL0, azSpan: W * dAz, elSpan: H * dEl };
    const col = (az) => Math.max(0, Math.min(W, Math.floor(W / 2 + az / dAz)));
    const full = azHi - azLo >= TAU - 1e-6 && W * dAz > TAU;
    const box = full ? { c0: 0, c1: W, r0: row(elLo), r1: Math.min(H, row(elHi) + 1) } : { c0: col(azLo), c1: Math.min(W, col(azHi) + 1), r0: row(elLo), r1: Math.min(H, row(elHi) + 1) };
    return {
      j,
      slot,
      size,
      clock,
      rect,
      box,
      cover: {
        azLo: full ? -Infinity : (box.c0 - W / 2 + 1) * dAz,
        azHi: full ? Infinity : (box.c1 - W / 2 - 1) * dAz,
        elLo: box.r0 === 0 ? -Infinity : CACHE_EL0 + (box.r0 + 1) * dEl,
        elHi: CACHE_EL0 + (box.r1 - 1) * dEl
      },
      clocks,
      viewPx,
      built: 0,
      morphed: 0
    };
  }
};

// src/shaders/morph.ts
var MORPH_FRAG = `
precision highp float;
uniform sampler2D u_ka;
uniform sampler2D u_kb;
uniform sampler2D u_fa;
uniform sampler2D u_fb;
uniform vec4 u_mapA;
uniform vec4 u_mapB;
uniform vec4 u_boxA;
uniform vec4 u_boxB;
uniform vec2 u_texels;
uniform vec2 u_out;
uniform float u_dw;

const int K = 3;
const int G = 7;
const float SP = 1.5;

vec3 dirOn(vec4 map, vec2 uv) {
float el = map.y + uv.y * map.w, az = map.x + (uv.x - 0.5) * map.z;
float ce = cos(el);
return vec3(ce * sin(az), sin(el), ce * cos(az));
}
vec2 anglesOn(vec4 map, vec3 d) {
float a = atan(d.x, d.z) - map.x;
a -= 6.2831853 * floor(a / 6.2831853 + 0.5);
return vec2(a, asin(clamp(d.y, -1.0, 1.0)));
}
vec2 uvOn(vec4 map, vec2 ae) {
return vec2(0.5 + ae.x / map.z, (ae.y - map.y) / map.w);
}

vec3 shift(vec3 d, vec2 v, float dw) {
vec2 X = d.xz / max(d.y, 0.03) + v * dw;
if (d.y > 0.03) return normalize(vec3(X.x, 1.0, X.y));
vec2 h = normalize(X) * length(d.xz);
return vec3(h.x, d.y, h.y);
}

float sig(vec4 c) {
return dot(c.rgb, vec3(0.30, 0.55, 0.15)) + 0.5 * (1.0 - c.a);
}

void main() {
vec2 uv0 = gl_FragCoord.xy / u_out;
vec2 px = 1.0 / u_texels;

vec2 tex = vec2(u_mapB.z, u_mapB.w) / u_texels;

vec3 d0 = dirOn(u_mapB, uv0);
vec4 f0 = texture2D(u_fa, uvOn(u_mapA, anglesOn(u_mapA, d0))), f1 = texture2D(u_fb, uv0);
vec2 v = (f0.xy + f1.xy) / max(f0.z + f1.z, 1e-3);


float b[49];
float a[49];
vec2 ae[49];
for (int j = 0; j < G; j++) {
for (int i = 0; i < G; i++) {
vec2 uv = clamp(uv0 + vec2(float(i - K), float(j - K)) * SP * px, u_boxB.xz, u_boxB.yw);
b[j * G + i] = sig(texture2D(u_kb, uv));
ae[j * G + i] = clamp(anglesOn(u_mapA, shift(dirOn(u_mapB, uv), v, u_dw)), u_boxA.xz, u_boxA.yw);
a[j * G + i] = sig(texture2D(u_ka, uvOn(u_mapA, ae[j * G + i])));
}
}


float m00 = 0.0, m01 = 0.0, m11 = 0.0;
vec2 rhs = vec2(0.0);
for (int j = 1; j < G - 1; j++) {
for (int i = 1; i < G - 1; i++) {
vec2 g = vec2(b[j * G + i + 1] - b[j * G + i - 1], b[j * G + i + G] - b[j * G + i - G]) / (2.0 * SP);
m00 += g.x * g.x; m01 += g.x * g.y; m11 += g.y * g.y;
rhs += g * (b[j * G + i] - a[j * G + i]);
}
}
float det = m00 * m11 - m01 * m01;
float tr = m00 + m11;

float lmin = 0.5 * (tr - sqrt(max(tr * tr - 4.0 * det, 0.0)));
float trust = smoothstep(1e-4, 1e-3, lmin);
vec2 r = vec2(0.0);
if (trust > 0.0) {
mat2 inv = mat2(m11, -m01, -m01, m00) / det;
r = inv * rhs;
r *= min(1.0, 3.0 / max(length(r), 1e-6));

vec2 rhs2 = vec2(0.0);
for (int j = 1; j < G - 1; j++) {
for (int i = 1; i < G - 1; i++) {
vec2 g = vec2(b[j * G + i + 1] - b[j * G + i - 1], b[j * G + i + G] - b[j * G + i - G]) / (2.0 * SP);
vec2 q = clamp(ae[j * G + i] + r * tex, u_boxA.xz, u_boxA.yw);
rhs2 += g * (b[j * G + i] - sig(texture2D(u_ka, uvOn(u_mapA, q))));
}
}
r += inv * rhs2;
r *= min(1.0, 3.0 / max(length(r), 1e-6)) * trust;
}
gl_FragColor = vec4(r * tex, trust, 1.0);
}
`;

// src/storm.ts
var TURRET_SLOTS = 512;
var PROFILE_SAMPLES = 1024;
var PROFILE_ROW = 4;
var TURRET_ROWS = PROFILE_ROW + 2 * (PROFILE_SAMPLES / TURRET_SLOTS);
var TOWER_TURRETS = 40;
var SKIRT_TURRETS = 72;
var CB_LAG = 0.25;
function cbScale(d) {
  return Math.exp(0.8515 * (Math.exp(2.585 * (d - 0.65)) - 1));
}
function cbClock(evo) {
  return evo * 0.12;
}
var lattice = null;
function vnoise(x, y) {
  let l = lattice;
  if (!l) {
    const b2 = noiseLattice();
    l = lattice = new Float64Array(b2.length);
    for (let i = 0; i < b2.length; i++) l[i] = b2[i] / 255;
  }
  const ix = Math.floor(x), iy = Math.floor(y);
  let fx = x - ix, fy = y - iy;
  fx = fx * fx * (3 - 2 * fx);
  fy = fy * fy * (3 - 2 * fy);
  const x0 = ix & 255, x1 = ix + 1 & 255;
  const y0 = (iy & 255) << 8, y1 = (iy + 1 & 255) << 8;
  const a = l[y0 + x0], b = l[y0 + x1];
  const c = l[y1 + x0], d = l[y1 + x1];
  const lo = a + (b - a) * fx, hi = c + (d - c) * fx;
  return lo + (hi - lo) * fy;
}
function fbm4(x, y) {
  let s = 0, w = 0.5;
  for (let o = 0; o < 4; o++) {
    s += w * vnoise(x, y);
    x = x * 2.03 + 17.3;
    y = y * 2.03 + 9.1;
    w *= 0.5;
  }
  return s;
}
function rowCenter(id, n, seed) {
  const nI = Math.floor(n), nf = n - nI;
  const jit = (hash12(id, seed) - 0.5) * 0.4;
  return id > nI - 0.5 ? nI + nf * (0.5 + jit) : id + 0.5 + jit;
}
var smoothstep2 = (a, b, x) => {
  const t = Math.min(Math.max((x - a) / (b - a), 0), 1);
  return t * t * (3 - 2 * t);
};
function cbReach(rise) {
  return (Math.sqrt(1 + 2.4 * Math.max(rise - 1, 0)) - 1) / 1.2;
}
function cbShape(y, ceil) {
  const hs = ceil * 1.1;
  const x = y * 0.7;
  const u = 1 - Math.min(x / hs, 1);
  return hs * (1 - u * u) + 0.25 * Math.max(x - hs, 0);
}
function stormAmount(cumulonimbus, rain, snow, wind) {
  const gloom = Math.min(Math.max(Math.max(rain, Math.max(snow * 0.5, wind * 0.7)), 0), 1);
  return Math.max(cumulonimbus, 0.3) * (1 - gloom * 0.6);
}
function put(out, o, v) {
  const q = Math.round(Math.min(Math.max(v, 0), 1) * 65025);
  const hi = Math.floor(q / 255);
  out[o] = hi;
  out[o + 1] = q - hi * 255;
}
var lastLayout = null;
function turretLayout(sc) {
  if (lastLayout?.scale === sc) return lastLayout.rows;
  const rows = [[TOWER_TURRETS, 0], [SKIRT_TURRETS, 17]].map(([n0, seed]) => {
    const n = n0 * sc, nI = Math.floor(n), nf = n - nI;
    const s2 = Math.fround(seed + 3.1), s3 = Math.fround(seed + 7.7), s5 = Math.fround(seed + 5.3);
    const cells = [];
    const count = Math.min(Math.ceil(n) + 1, TURRET_SLOTS);
    for (let id = 0; id < count; id++) {
      const ak = rowCenter(id, n, seed) * 2 * Math.PI / n;
      const h2 = hash12(id, s2), h3 = hash12(id, s3), h5 = hash12(id, s5);
      const part = id > nI - 0.5, jit = (hash12(id, seed) - 0.5) * 0.4;
      cells.push({
        x: Math.sin(ak) * 0.85 * sc,
        y: Math.cos(ak) * 0.85 * sc,
        center: part ? nf * (0.5 + jit) : 0.5 + jit,
        weight: part ? smoothstep2(0, 0.6, nf) : 1,
        rate: 0.7 + 0.6 * h2,
        phase: h3 * 6.2831853,
        breadth: Math.round(h2 * 255),
        depth: Math.round(h5 * 255)
      });
    }
    return cells;
  });
  lastLayout = { scale: sc, rows };
  return rows;
}
function turretTable(distance, evo, amount2 = 0.3, out = new Uint8Array(TURRET_SLOTS * TURRET_ROWS * 4)) {
  const sc = cbScale(distance);
  const clock = cbClock(evo);
  const ox = 17.3, oy = 9.1;
  const gain = 1.05 + 1.35 * amount2, ceil = 0.44 + 0.11 * amount2;
  const skGain = 0.2 * (0.6 + 0.4 * amount2) * smoothstep2(0.02, 0.2, amount2);
  const rows = turretLayout(sc);
  for (let row = 0; row < rows.length; row++) {
    const cells = rows[row];
    const live = evo * 0.35 * (row === 0 ? 1 : 1.3);
    for (let id = 0; id < cells.length; id++) {
      const cell = cells[id];
      const qx = cell.x, qy = cell.y + clock;
      const x1 = qx * 2.03 + ox, y1 = qy * 2.03 + oy;
      const coarse = 0.5 * vnoise(qx, qy) + 0.25 * vnoise(x1, y1);
      let top;
      if (row === 0) {
        const o2 = id * 4;
        const x2 = x1 * 2.03 + ox, y2 = y1 * 2.03 + oy;
        const fine = 0.125 * vnoise(x2, y2) + 0.0625 * vnoise(x2 * 2.03 + ox, y2 * 2.03 + oy);
        const py = qy - CB_LAG, py1 = py * 2.03 + oy;
        const past = 0.5 * vnoise(qx, py) + 0.25 * vnoise(x1, py1);
        put(out, o2, coarse + fine);
        put(out, o2 + 2, past + fine);
        const rk = Math.pow(Math.max(coarse + fine - 0.42, 0) * 4.6, 1.5) * gain + 0.25;
        top = cbShape(cbReach(rk), ceil);
      } else {
        top = smoothstep2(0.35, 0.47, coarse + 0.094) * skGain;
      }
      const yk = top * (0.74 + 0.26 * (0.5 + 0.5 * Math.sin(live * cell.rate + cell.phase))) * cell.weight;
      const o = ((row + 1) * TURRET_SLOTS + id) * 4;
      put(out, o, yk * 0.5);
      put(out, o + 2, cell.center);
      const oh = (3 * TURRET_SLOTS + id) * 4 + row * 2;
      out[oh] = cell.breadth;
      out[oh + 1] = cell.depth;
    }
  }
  stormProfile(sc, clock, out);
  return out;
}
var PROFILE_NOW = new Float64Array(PROFILE_SAMPLES);
var PROFILE_DIR = new Float64Array(PROFILE_SAMPLES * 2);
for (let i = 0; i < PROFILE_SAMPLES; i++) {
  const a = i * 2 * Math.PI / PROFILE_SAMPLES;
  PROFILE_DIR[i * 2] = Math.sin(a);
  PROFILE_DIR[i * 2 + 1] = Math.cos(a);
}
function put01(out, o, v) {
  const q = Math.round(v * 65025);
  const hi = q / 255 | 0;
  out[o] = hi;
  out[o + 1] = q - hi * 255;
}
function stormProfile(sc, clock, out) {
  const n = PROFILE_SAMPLES, r = 0.85 * sc, dir = PROFILE_DIR;
  const m = PROFILE_NOW;
  for (let i = 0; i < n; i++) m[i] = fbm4(dir[i * 2] * r, dir[i * 2 + 1] * r + clock);
  const at = (i, ds) => {
    const u = i + ds;
    const j = Math.floor(u), f2 = u - j;
    const j0 = j & n - 1;
    return m[j0] + (m[j0 + 1 & n - 1] - m[j0]) * f2;
  };
  const per = n / (2 * Math.PI);
  const e1 = 0.08 / sc * per, e2 = 0.13 / sc * per;
  const rowA = PROFILE_ROW * TURRET_SLOTS, rowB = rowA + n;
  for (let i = 0; i < n; i++) {
    const now = m[i];
    let past = 0;
    if (now > 0.39 || m[i + n - 1 & n - 1] > 0.39 || m[i + 1 & n - 1] > 0.39) {
      past = fbm4(dir[i * 2] * r, dir[i * 2 + 1] * r + clock - CB_LAG);
    }
    let eroded = now;
    if (eroded > 0.42) {
      const l = at(i, -e1);
      if (l < eroded) eroded = Math.min(eroded, Math.max(l, at(i, e1)));
    }
    if (eroded > 0.42) {
      const l = at(i, -e2);
      if (l + 0.06 < eroded) eroded = Math.min(eroded, Math.max(l, at(i, e2)) + 0.06);
    }
    put01(out, (rowA + i) * 4, now);
    put01(out, (rowA + i) * 4 + 2, past);
    put01(out, (rowB + i) * 4, eroded);
  }
}
function feedsAnvil(table, distance, amount2) {
  const n = TOWER_TURRETS * cbScale(distance);
  const count = Math.min(Math.ceil(n) + 1, TURRET_SLOTS);
  const gain = 1.05 + 1.35 * amount2;
  const rise = (v) => Math.pow(Math.max(v - 0.42, 0) * 4.6, 1.5) * gain;
  for (let id = 0; id < count; id++) {
    const o = id * 4;
    const now = table[o] / 255 + table[o + 1] / 65025;
    const past = table[o + 2] / 255 + table[o + 3] / 65025;
    if (Math.max(rise(now), rise(past)) > 1.69) return true;
  }
  return false;
}

// src/shaders/sky.ts
var GAMUT_REACH = 0;
var FRAG = `




#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
precision highp sampler2D;
#else
precision mediump float;
precision mediump sampler2D;
#endif




uniform sampler2D u_noise;
uniform sampler2D u_noiseQ;
#ifdef FEAT_CB
uniform sampler2D u_turrets;
#endif

uniform vec4  u_frame;
uniform float u_aspect;
uniform float u_time;
uniform vec3  u_cam;
uniform vec2  u_sun;
uniform vec3  u_moon;
uniform float u_moonEclipse;
uniform float u_cover;
uniform vec3  u_high;
#ifdef FEAT_PARHELIA
uniform vec4  u_parhelia;
#endif
uniform vec3  u_mid;
uniform vec4  u_low;
uniform float u_rain;
uniform float u_snow;
uniform float u_wind;
uniform float u_thunder;
uniform float u_haze;
uniform float u_lent;
uniform vec4  u_cbFeat;
uniform float u_anvilFed;
#ifdef NO_ANVIL_OR_LENTICULAR
#define ANVIL_AMOUNT 0.0
#define LENT_AMOUNT 0.0
#else
#define ANVIL_AMOUNT u_cbFeat.x
#define LENT_AMOUNT u_lent
#endif
uniform float u_windOff;
uniform float u_evo;
uniform float u_filtAmt;
uniform vec3  u_filtTint;
uniform float u_filtSat;
uniform float u_filtLift;
uniform float u_p3;
uniform float u_headroom;
uniform vec4  u_tone;
uniform vec4  u_pol;
uniform vec4  u_sky;
uniform vec2  u_radiant;
uniform float u_lensDrops;
uniform vec2  u_lensFx;
uniform float u_fall;
uniform float u_snowRun;
uniform vec3 u_snowVel;
#ifdef FEAT_SCENERY
uniform vec4 u_lighthouse, u_lamp0, u_lamp1, u_bank0, u_bank1;
#endif
uniform vec2  u_sea;
uniform vec2  u_sunset;
uniform vec4  u_sunLook;
uniform float u_aurora;
uniform float u_contrails;
uniform float u_rays;
#ifdef FEAT_CBVOL
uniform float u_xfade;
#endif
#ifdef CLOUD_SPLIT
#ifdef CLOUD_CACHE






#define u_cloudMode CLOUD_CACHE
uniform vec4 u_map0;
uniform vec4 u_map1;
uniform vec3 u_mapStep;
uniform float u_mapMix;
uniform sampler2D u_clouds;
uniform sampler2D u_clouds2;
#ifdef CACHE_MOTION




uniform sampler2D u_flow;
uniform sampler2D u_flow2;
uniform vec4 u_box0;
uniform vec4 u_box1;
uniform vec2 u_mapWind;
uniform vec4 u_mapTexels;
uniform sampler2D u_morph;
uniform float u_evoPerWind;
#endif
#else
uniform float u_cloudMode;
uniform sampler2D u_clouds;
#endif
#endif









#ifdef CACHE_BUILD
#define PX_ANGLE(d) max(u_mapStep.z, max(u_mapStep.y, u_mapStep.x * sqrt(max(1.0 - (d).y * (d).y, 0.0))))
#else
#define PX_ANGLE(d) (u_cam.z / u_frame.w)
#endif

const float PI = 3.14159265;



const float FALL_REF = 0.88;













vec3 L(vec3 c) {
c = max(c, 0.0);
return mix(c / 12.92, pow((c + 0.055) / 1.055, vec3(2.4)), step(0.04045, c));
}
vec3 encodeSrgb(vec3 c) {
c = max(c, 0.0);
return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c));
}









vec3 overlay(vec3 lin, vec3 dispCol, float a) {
return L(mix(encodeSrgb(lin), dispCol, a));
}












const float SUN_LUM   = 12.0;
const float HALO_LUM  = 1.6;
const float FLASH_LUM = 6.0;
const float MOON_LUM  = 2.6;
const float STAR_LUM  = 2.5;
const float AURORA_LUM = 1.4;















vec3 tonemap(vec3 c) {
const float PIVOT = 0.18;

c = max(c, 0.0) * exp2(u_tone.x);

if (abs(u_tone.y - 1.0) > 0.001) {
c = PIVOT * pow(max(c / PIVOT, 1e-5), vec3(u_tone.y));
}

float knee = u_tone.z;




if (u_tone.w > 0.001) {
float peak = max(max(c.r, c.g), c.b);
float t = clamp((peak - knee) / max(1.0 - knee, 1e-4), 0.0, 1.0);
c = mix(c, vec3(peak), t * u_tone.w);
}



vec3 hi = max(c - knee, 0.0);
float span = max(u_headroom - knee, 1e-4);
return min(c, knee) + span * (hi / (span + hi));
}









float skyPolarization(vec3 rd, vec3 sunDir) {
float ct = dot(rd, sunDir);
return 0.75 * (1.0 - ct * ct) / (1.0 + ct * ct);
}












float polarizerTransmission(float dop, float ePhi, float aim) {
float d = sin(ePhi - aim - u_pol.y);
float t = (1.0 - dop) + 2.0 * dop * d * d;
t = mix(1.0, t, u_pol.x);
return t * mix(1.0, 0.40, u_pol.w);
}





const mat3 SRGB_TO_P3 = ${glslMat3(SRGB_TO_DISPLAY_P3)};

vec3 srgbToDisplayP3(vec3 c) {


c = max(c, 0.0);
vec3 lin = mix(c / 12.92, pow((c + 0.055) / 1.055, vec3(2.4)), step(0.04045, c));
lin = max(SRGB_TO_P3 * lin, 0.0);
return mix(lin * 12.92, 1.055 * pow(lin, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, lin));
}

float hash11(float n) { return fract(sin(n) * 43758.5453123); }
float hash12(vec2 p) {
vec3 p3 = fract(vec3(p.xyx) * 0.1031);
p3 += dot(p3, p3.yzx + 33.33);
return fract((p3.x + p3.y) * p3.z);
}

vec2 hash21(float p) {
vec3 p3 = fract(vec3(p) * vec3(0.1031, 0.1030, 0.0973));
p3 += dot(p3, p3.yzx + 33.33);
return fract((p3.xx + p3.yz) * p3.zy);
}

vec3 hash32(vec2 p) {
vec3 p3 = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
p3 += dot(p3, p3.yxz + 33.33);
return fract((p3.xxy + p3.yzz) * p3.zyx);
}


















float vnoise(vec2 p) {
vec2 i = floor(p), f = fract(p);
f = f * f * (3.0 - 2.0 * f);
return NOISE_FETCH((i + f + 0.5) * ${(1 / NOISE_SIZE).toFixed(10)}).r;
}
float fbm(vec2 p) {
float v = 0.0, a = 0.5;
for (int i = 0; i < 5; i++) {
v += a * vnoise(p);
p = p * 2.03 + vec2(17.3, 9.1);
a *= 0.5;
}
return v;
}
float fbm4(vec2 p) {
float v = 0.0, a = 0.5;
for (int i = 0; i < 4; i++) {
v += a * vnoise(p);
p = p * 2.03 + vec2(17.3, 9.1);
a *= 0.5;
}
return v;
}

float fbm2(vec2 p) {
return vnoise(p) * 0.667 + vnoise(p * 2.03 + vec2(17.3, 9.1)) * 0.333;
}


float fbmCoarse(vec2 p, out float b) {
float v = 0.0, a = 0.5;
b = 0.0;
for (int i = 0; i < 5; i++) {
float n = vnoise(p);
v += a * n;
if (i == 1) b = v;
if (i == 2) b += 2.0 * a * n;
p = p * 2.03 + vec2(17.3, 9.1);
a *= 0.5;
}
return v;
}



#ifdef FEAT_SCENERY

vec3 placementRay(vec4 p) {
return vec3(sin(p.x) * cos(p.y), sin(p.y), cos(p.x) * cos(p.y));
}

vec3 placedCloud(vec3 color, vec3 rd, vec4 p, vec3 sunDir, float day, float dusk) {
if (p.w <= 0.0 || rd.y <= 0.0) return color;
vec3 center = placementRay(p);
if (dot(center, rd) < cos(p.z * 1.25)) return color;
vec3 right = vec3(cos(p.x), 0.0, -sin(p.x));
vec2 uv = vec2(dot(rd, right), dot(rd, cross(center, right))) / sin(p.z);
uv.y *= 1.9;
float noise = fbm4(uv * 3.0 + vec2(sin(p.x) * 11.0, cos(p.x) * 7.0 + u_evo * 0.07));
float density = 1.0 - smoothstep(0.64, 1.0, length(uv) + (noise - 0.5) * 0.55);
float facing = clamp(0.55 + uv.x * dot(sunDir, right) * 0.3 + uv.y * 0.2 + (noise - 0.5) * 0.35, 0.0, 1.0);
vec3 lit = mix(vec3(0.055, 0.066, 0.10), mix(vec3(0.58, 0.63, 0.69), vec3(0.99), facing), day);
lit = mix(lit, vec3(0.79, 0.55, 0.47) * (0.65 + 0.35 * facing), dusk * 0.6);
return mix(color, lit, density * p.w * smoothstep(0.0, 0.02, rd.y));
}

float placedLight(vec3 rd, vec4 p, float water) {
if (p.w <= 0.0) return 0.0;
vec3 dir = placementRay(p);
vec3 delta = rd - dir;
float core = exp(-dot(delta, delta) / (p.z * p.z));
float reflection = 0.0;
if (water > 0.0 && rd.y < 0.0) {
dir.y = -dir.y;
delta = rd - dir;
delta.y *= 0.17;
float spread = p.z + 0.012 * u_sea.y;
reflection = exp(-dot(delta, delta) / (spread * spread))
* (0.55 + 0.3 * sin(rd.y * 370.0 + u_time * 1.8)) * water;
}
return (core + reflection) * p.w;
}

vec3 drawLighthouse(vec3 color, vec3 rd, float day, float pixelAngle) {
vec4 p = u_lighthouse;
if (p.w <= 0.001) return color;
vec2 axis = vec2(sin(p.x), cos(p.x));
float forward = dot(rd.xz, axis);
if (forward < 0.65) return color;


float h = tan(clamp(p.y, 0.006, 0.65));
vec2 q = vec2(dot(rd.xz, vec2(axis.y, -axis.x)), rd.y) / (forward * h);
float aa = max(pixelAngle / h, 0.002);
float halfWidth = mix(0.115, 0.068, clamp(q.y, 0.0, 1.0));
float shaft = max(abs(q.x) - halfWidth, max(-q.y, q.y - 0.94));
float gallery = max(abs(q.x) - 0.135, abs(q.y - 0.92) - 0.024);
float lantern = max(abs(q.x) - 0.079, abs(q.y - 1.0) - 0.07);
float roof = max(abs(q.x) + (q.y - 1.075) * 1.45 - 0.125, 1.075 - q.y);
float rock = max(abs(q.x) * 0.18 + abs(q.y) - 0.072, -q.y - 0.025);
float outline = min(min(shaft, gallery), min(min(lantern, roof), rock));
float cover = 1.0 - smoothstep(-aa, aa, outline);
vec3 stone = mix(vec3(0.046, 0.055, 0.073), vec3(0.57, 0.56, 0.52), day);
if (q.y > 0.90 || q.y < 0.06) stone *= 0.45;
color = mix(color, stone, cover * p.w);


float phase = u_time * 0.78539816;
float side = sin(phase);
float flash = pow(max(cos(phase), 0.0), 18.0);
float reach = max(0.02, 3.8 * abs(side));
float along = q.x * sign(side);
float spread = 0.046 + max(along, 0.0) * 0.045;
float beam = exp(-pow(abs(q.y - 1.0) / spread, 2.0))
* smoothstep(0.0, 0.10, along) * (1.0 - smoothstep(0.0, reach, along));
vec4 lamp = vec4(p.x, atan(h), p.z, p.w * (0.28 + 0.72 * flash));
return color + vec3(1.0, 0.86, 0.62) * (placedLight(rd, lamp, u_sea.x)
+ beam * abs(side) * p.w * (0.17 - 0.12 * day));
}
#endif

vec3 viewRay(vec2 ndc, float yaw, float pitch, float fov, float aspect) {
float t = tan(fov * 0.5);
vec3 d = normalize(vec3(ndc.x * aspect * t, ndc.y * t, 1.0));
float cp = cos(pitch), sp = sin(pitch);
d = vec3(d.x, d.y * cp + d.z * sp, -d.y * sp + d.z * cp);
float cy = cos(yaw), sy = sin(yaw);
return normalize(vec3(d.x * cy + d.z * sy, d.y, -d.x * sy + d.z * cy));
}


vec3 projectDir(vec3 d, float yaw, float pitch, float fov, float aspect) {
float cy = cos(yaw), sy = sin(yaw);
vec3 v = vec3(d.x * cy - d.z * sy, d.y, d.x * sy + d.z * cy);
float cp = cos(pitch), sp = sin(pitch);
v = vec3(v.x, v.y * cp - v.z * sp, v.y * sp + v.z * cp);
float t = tan(fov * 0.5);
float z = max(v.z, 1e-4);
return vec3(v.x / (z * t * aspect), v.y / (z * t), v.z);
}



vec2 starGrid(vec3 d) {
vec3 a = abs(d);
if (a.x >= a.y && a.x >= a.z) return d.zy / a.x + vec2(d.x > 0.0 ? 11.0 : 23.0, 0.0);
if (a.y >= a.z)               return d.xz / a.y + vec2(d.y > 0.0 ? 37.0 : 53.0, 0.0);
return d.xy / a.z + vec2(d.z > 0.0 ? 71.0 : 97.0, 0.0);
}


vec3 dirFromAngles(float elevation, float azimuth) {
float ce = cos(elevation);
return vec3(ce * sin(azimuth), sin(elevation), ce * cos(azimuth));
}













#ifdef FEAT_DARKSKY
float milkyWayBand(vec3 rd, float amt, out float bulgeOut, out float riftOut,
out float glowOut, out float baseOut) {
bulgeOut = 0.0;
riftOut = 0.0;
glowOut = 0.0;
baseOut = 0.0;
if (amt < 0.001) return 0.0;
const vec3 POLE = vec3(0.4338, 0.8073, 0.4000);
float lat = asin(clamp(dot(rd, POLE), -1.0, 1.0));



vec3 e1 = normalize(cross(POLE, vec3(0.0, 1.0, 0.0)));
vec3 e2 = cross(POLE, e1);
float lon = atan(dot(rd, e2), dot(rd, e1));






float dl = 2.0 * sin(0.5 * (lon + 2.45));
float bulge = exp(-dl * dl * 2.2);
bulgeOut = bulge;



float w = mix(1.45, 0.70, bulge);
float band = exp(-lat * lat * 30.0 * w) * 0.62 + exp(-lat * lat * 6.0 * w) * 0.38;
band *= 0.40 + 1.05 * bulge;





baseOut = band * amt;


vec2 q = vec2(lon * 2.6, lat * 7.0);
float structure = fbm4(q) * 0.62 + fbm(q * 3.4) * 0.38;
band *= 0.30 + 1.25 * structure;



if (abs(lat) < 0.45) {





float riftPath = (fbm2(vec2(lon * 1.1, 2.7)) - 0.5) * 0.24
+ (fbm2(vec2(lon * 6.3, 4.4)) - 0.5) * 0.055;
float riftHalf = 0.035 + 0.060 * fbm2(vec2(lon * 1.7, 8.9));
float rp = (lat - riftPath) / riftHalf;
float riftDepth = smoothstep(0.04, 0.50, bulge)
* (0.45 + 0.55 * fbm2(vec2(lon * 2.3, 15.1)));




riftOut = exp(-rp * rp) * riftDepth * min(amt * 2.0, 1.0);
band *= 1.0 - 0.85 * riftOut;




float laneLat = lat + (fbm2(vec2(lon * 3.1, 7.7)) - 0.5) * 0.16;
float dust = fbm(vec2(lon * 1.9, laneLat * 5.5) + 11.0);
float lanes = smoothstep(0.40, 0.66, dust) * smoothstep(0.20, 0.02, abs(laneLat));
band *= 1.0 - 0.42 * lanes;



float mott = smoothstep(0.46, 0.80, fbm(vec2(lon * 4.6 + lat * 2.2, lat * 14.0) + 31.0))
* smoothstep(0.28, 0.05, abs(lat));
band *= 1.0 - 0.50 * mott;
}




glowOut = bulge * bulge * exp(-lat * lat * 7.0) * (1.0 - 0.75 * riftOut) * amt;

return max(band, 0.0) * amt;
}
#endif





vec3 meteorOne(vec3 rd, float t, float rate, float hasRadiant, vec2 radiant, float seed) {
const float CELL = 1.2;




const float FLIGHT = 0.22;
const float BURN_IN = 0.72;
const float BURN_OUT = 1.20;
float slot = floor(t / CELL) + seed;
float p = hash11(slot * 1.37);
if (p > clamp(rate / 3600.0 * CELL, 0.0, 0.92)) return vec3(0.0);


float fb = step(0.94, hash11(slot * 23.7));

float ph = fract(t / CELL);
float travel = ph / FLIGHT;
if (travel > BURN_OUT) return vec3(0.0);

float a = hash11(slot * 3.11) * 6.2831;
float e = 0.12 + hash11(slot * 5.77) * 1.15;
vec3 origin = dirFromAngles(e, a);
vec3 dir;
if (hasRadiant > 0.5) {
vec3 rad = dirFromAngles(radiant.x, radiant.y);
vec3 away = normalize(origin - rad * dot(origin, rad));
origin = normalize(rad + away * (0.10 + hash11(slot * 7.3) * 0.35));



dir = normalize(origin - rad);
dir = normalize(dir - origin * dot(dir, origin));
} else {
vec3 up = abs(origin.y) > 0.9 ? vec3(1.0, 0.0, 0.0) : vec3(0.0, 1.0, 0.0);
vec3 rt = normalize(cross(up, origin));
vec3 uu = cross(origin, rt);
float th = hash11(slot * 9.13) * 6.2831;
dir = normalize(rt * cos(th) + uu * sin(th));
}

float along = dot(rd, dir);
float front = dot(rd, origin);
if (front < 0.45) return vec3(0.0);
float perp = length(rd - dir * along - origin * front);


float span = 0.58 + hash11(slot * 11.7) * 0.48;
float head = travel * span;
float back = head - along;
if (back < 0.0) return vec3(0.0);



float maxTrail = span * 0.88;
float trailLen = min(maxTrail, head);
if (back > trailLen) return vec3(0.0);
float u = back / max(trailLen, 1e-4);



float width = mix(0.0019, 0.0016, clamp(u, 0.0, 1.0)) * (1.0 + 1.6 * fb);
float core = exp(-(perp * perp) / (width * width));

float u01 = clamp(u, 0.0, 1.0);
float prof = smoothstep(0.0, 0.07, u01) * (1.0 - smoothstep(0.30, 1.0, u01));

prof *= exp(-(back / max(span, 1e-4) * FLIGHT) * 3.2);




float burn = 1.0 - smoothstep(BURN_IN, BURN_OUT + 0.6 * fb, travel);
burn *= burn;
float life = smoothstep(0.0, 0.035, ph) * burn;

prof = mix(prof, max(prof, exp(-(back / max(span, 1e-4) * FLIGHT) * 1.2) * 0.35), fb);

float hue = hash11(slot * 17.3);
vec3 trailCol = hue < 0.38 ? vec3(0.62, 1.00, 0.70)
: hue < 0.72 ? vec3(1.00, 0.88, 0.55)
: vec3(0.86, 0.92, 1.00);
vec3 col = mix(trailCol, vec3(1.0), (1.0 - smoothstep(0.0, 0.30, u01)) * 0.7);

return col * core * prof * life * (0.55 + 0.45 * hash11(slot * 13.9)) * (1.0 + 5.0 * fb);
}

















vec3 meteorStreak(vec3 rd, float t, float zhr, float hasRadiant, vec2 radiant) {
if (zhr < 0.01) return vec3(0.0);
const int STREAMS = 4;
vec3 total = vec3(0.0);
for (int k = 0; k < STREAMS; k++) {
float fk = float(k);

total += meteorOne(rd, t + fk * 0.31, zhr / float(STREAMS), hasRadiant, radiant, fk * 131.7);
}
return total;
}




#ifdef FEAT_AURORA











vec3 aurora(vec3 rd, float amt) {
if (amt < 0.001 || rd.y < 0.02) return vec3(0.0);
const int STEPS = 12;
const float A_LO = 1.0;
const float A_HI = 2.8;
float stand = mix(3.2, 0.3, amt);
float t = u_time;









float jitter = fract(52.9829189 * fract(0.06711056 * gl_FragCoord.x + 0.00583715 * gl_FragCoord.y)
+ floor(t * 30.0) * 0.618034);
vec3 sum = vec3(0.0);
for (int i = 0; i < STEPS; i++) {
float k = (float(i) + jitter) / float(STEPS);
float a = mix(A_LO, A_HI, k);
vec2 p = rd.xz / rd.y * a;

float wander = (fbm2(vec2(p.x * 0.22 + t * 0.012, 3.1)) - 0.5) * 2.2
+ (fbm2(vec2(p.x * 0.9 - t * 0.02, 7.7)) - 0.5) * 0.5;
float d = p.y - (stand + wander);


float w = (0.10 + 0.16 * fbm2(vec2(p.x * 0.5 + 11.0, t * 0.01))) * (1.0 + 2.2 * k);
float band = exp(-d * d / (w * w));

float d2 = p.y - (stand + 1.4 + (fbm2(vec2(p.x * 0.3 - t * 0.009, 19.0)) - 0.5) * 2.0);
float w2 = 0.25 * (1.0 + 2.2 * k);
band += 0.5 * exp(-d2 * d2 / (w2 * w2));

float ray = vnoise(vec2(p.x * 7.0 + t * 0.35, 1.3)) * 0.6
+ vnoise(vec2(p.x * 19.0 - t * 0.6, 5.1)) * 0.4;
ray = mix(ray * ray * 1.6 + 0.15, 0.75, k * 0.7);

float prof = exp(-k * 2.2);

vec3 col = mix(vec3(0.20, 1.00, 0.45), vec3(0.95, 0.25, 0.40), smoothstep(0.25, 1.0, k));
col = mix(col, vec3(0.70, 0.35, 1.00), smoothstep(0.2, 0.0, k) * amt * 0.6);
sum += col * band * ray * prof;
}



return sum * (1.0 / float(STEPS)) * amt * (0.35 + 0.65 * amt)
* min(1.0 / max(rd.y, 0.15), 3.0) * 0.35;
}
#endif

#ifdef FEAT_HALOS







vec3 iceHalo(vec3 rd, float el, vec3 sunDir, float sunAng, float sunVis,
vec3 moonDir, float moonAng, float moonVis, float nightF) {
float ice = u_high.y;
if (ice < 0.001 || rd.y < 0.0) return vec3(0.0);



vec2 vuv = rd.xz / max(rd.y, 0.03) * (3.2 * 0.5) + vec2(u_windOff * 0.3, u_windOff * 0.045);
float veil = 0.35 + 0.65 * smoothstep(0.30, 0.72, fbm4(vuv + vec2(u_evo * 0.15, 0.0)));
vec3 add = vec3(0.0);
if (sunVis > 0.0) {
float sunEl = sunDir.y;



float d = sunAng - 0.379;
float ring = smoothstep(-0.014, 0.006, d) * exp(-max(d, 0.0) * 22.0);
vec3 ringCol = mix(vec3(1.0, 0.62, 0.50), vec3(1.0, 0.96, 0.90), smoothstep(0.0, 0.035, d));
add += L(ringCol) * ring * 0.16 * sunVis;

float lowP = smoothstep(0.20, 0.02, sunEl) * smoothstep(-0.08, 0.0, sunEl);
if (lowP > 0.0) {
vec2 hs = normalize(sunDir.xz + vec2(1e-5)), hr = normalize(rd.xz + vec2(1e-5));
float dAz = acos(clamp(dot(hs, hr), -1.0, 1.0)) * sqrt(max(1.0 - rd.y * rd.y, 0.0));
float dEl = el - u_sun.x;
float column = exp(-dAz * dAz / 0.0008) * exp(-abs(dEl) * 12.0) * smoothstep(0.0, 0.02, abs(dEl));
add += L(vec3(1.0, 0.70, 0.45)) * column * 0.25 * lowP * sunVis;
}










float czaSun = smoothstep(0.04, 0.26, sunEl) * smoothstep(0.532, 0.44, sunEl);
if (czaSun > 0.0) {
vec2 hs = normalize(sunDir.xz + vec2(1e-5)), hr = normalize(rd.xz + vec2(1e-5));
float dAz = acos(clamp(dot(hs, hr), -1.0, 1.0));

float span = smoothstep(0.92, 0.55, dAz);
float c2 = 1.0 - sunEl * sunEl;
float sRed = sqrt(max(1.307 * 1.307 - c2, 0.0));
float sBlue = sqrt(max(1.317 * 1.317 - c2, 0.0));



float t = (rd.y - sRed) / max(sBlue - sRed, 1e-4);
float band = smoothstep(-0.45, 0.10, t) * (1.0 - smoothstep(0.80, 1.45, t));
vec3 czaCol = vec3(1.0, 0.25, 0.12);
czaCol = mix(czaCol, vec3(1.0, 0.85, 0.20), smoothstep(0.05, 0.30, t));
czaCol = mix(czaCol, vec3(0.30, 0.95, 0.45), smoothstep(0.30, 0.55, t));
czaCol = mix(czaCol, vec3(0.25, 0.45, 1.0), smoothstep(0.55, 0.80, t));
czaCol = mix(czaCol, vec3(0.50, 0.30, 1.0), smoothstep(0.80, 1.05, t));
add += L(czaCol) * band * span * czaSun * 0.85 * sunVis;
}
}
if (moonVis > 0.0) {





float d = moonAng - 0.379;
float ring = smoothstep(-0.035, 0.012, d) * exp(-max(d, 0.0) * 11.0);
float aureole = exp(-moonAng / 0.045) * 0.45 + exp(-moonAng / 0.24) * 0.16;



vec3 ringCol = mix(vec3(1.0, 0.50, 0.36), vec3(1.0, 0.86, 0.62), smoothstep(-0.025, 0.012, d));
ringCol = mix(ringCol, vec3(0.92, 0.95, 1.0), smoothstep(0.012, 0.05, d));
ringCol = mix(ringCol, vec3(0.70, 0.82, 1.0), smoothstep(0.05, 0.13, d));
add += (L(ringCol) * ring * 0.12 + L(vec3(0.92, 0.95, 1.0)) * aureole) * moonVis * u_moon.z * nightF;
}
return add * ice * veil;
}
#endif

#ifdef FEAT_SHAFTS







vec2 shaftGrain(float a, float y) {
vec2 d = vec2(sin(a), cos(a));
float sheets = vnoise(d * (12.0 + y * 1.6) + vec2(3.1, u_evo * 0.08));
float streaks = vnoise(d * (38.0 + y * 2.6) + vec2(0.0, u_evo * 0.20)) * 0.65
+ vnoise(d * (83.0 + y * 4.5) + vec2(5.3, 1.7 - u_evo * 0.35)) * 0.35;
return vec2(sheets, streaks);
}
#endif

#ifdef FEAT_RAINBOW



vec3 waveColor(int i) {
if (i == 0) return vec3(0.30, 0.00, 0.55) / vec3(2.95, 2.10, 1.95);
if (i == 1) return vec3(0.05, 0.10, 0.90) / vec3(2.95, 2.10, 1.95);
if (i == 2) return vec3(0.00, 0.60, 0.45) / vec3(2.95, 2.10, 1.95);
if (i == 3) return vec3(0.35, 0.90, 0.05) / vec3(2.95, 2.10, 1.95);
if (i == 4) return vec3(1.00, 0.45, 0.00) / vec3(2.95, 2.10, 1.95);
if (i == 5) return vec3(0.90, 0.05, 0.00) / vec3(2.95, 2.10, 1.95);
return vec3(0.35, 0.00, 0.00) / vec3(2.95, 2.10, 1.95);
}







vec3 bowLight(float a) {
vec3 c = vec3(0.0);
for (int i = 0; i < 7; i++) {
float f = float(i) / 6.0;
float a1 = 40.4 + f * 2.0;
float d1 = a - a1;
float p = exp(-d1 * d1 / 0.36) + (d1 < 0.0 ? 0.40 * exp(d1 / 2.5) : 0.0);
float a2 = 53.6 - f * 3.2;
float d2 = a - a2;
float q = exp(-d2 * d2 / 0.50) + (d2 > 0.0 ? 0.25 * exp(-d2 / 2.5) : 0.0);
c += waveColor(i) * (p + q * 0.40);
}
return c;
}
#endif











const float FBM_MAX = 0.96875;
vec3 cloudField(vec2 cuv, float churn, vec2 ldir, float edge, float ramp, float clear) {



vec2 q = cuv + (0.30 + churn * 0.34) * vec2(
fbm(cuv * 1.6 + u_evo),
fbm(cuv * 1.6 - u_evo * 0.8)
);





vec2 drift = vec2(u_evo * 0.33, -u_evo * 0.21);
float base = fbm(q);
float dmax = (base * 0.72 + FBM_MAX * 0.28 - 0.5) * 2.2 + 0.5;
if (dmax <= clear) return vec3(0.0, 0.0, dmax);
float detail = fbm(q * 3.3 + 17.0 + drift);
float dcomb = (base * 0.72 + detail * 0.28 - 0.5) * 2.2 + 0.5;
float den = smoothstep(edge - 0.01, edge + ramp, dcomb);
float lit = 0.0;
if (dcomb > clear) {
vec2 ql = q + ldir * 0.16;
float dl = fbm(ql) * 0.72 + fbm(ql * 3.3 + 17.0 + drift) * 0.28;

lit = clamp((dcomb - dl) * 2.5, -1.0, 1.0);
}
return vec3(den, lit, dcomb);
}




























float vnoiseHQ(vec2 p) {
vec2 i = floor(p), f = fract(p);
f = f * f * (3.0 - 2.0 * f);
vec4 q = NOISEQ_FETCH((i + 0.5) * ${(1 / NOISE_SIZE).toFixed(10)});
return mix(mix(q.x, q.y, f.x), mix(q.z, q.w, f.x), f.y);
}















float cuLump(vec2 q) {
return 0.28 + smoothstep(0.35, 0.80, vnoise(q * 0.9 + 31.7)) * 0.85;
}

const float CU_ENV = 0.45;

























vec4 cuField(vec2 cuv, float churn, vec2 ldir, float edge, float clear, bool lit, out vec2 q, out float form) {
form = 0.0;
q = cuv + (0.30 + churn * 0.34) * vec2(
fbm4(cuv * 1.6 + u_evo),
fbm4(cuv * 1.6 - u_evo * 0.8)
);
float lump = cuLump(q);
float base = fbm(q);
float fmid = (base * 0.64 + 0.47 * 0.36 - 0.5) * 2.2 + 0.5;
float dmax = mix((base * 0.64 + FBM_MAX * 0.36 - 0.5) * 2.2 + 0.5, lump, CU_ENV);
if (dmax <= clear) return vec4(dmax, 0.0, 0.47, fmid);
float inner = smoothstep(edge + 0.08, edge + 0.30, mix(fmid, lump, CU_ENV)) * 0.8;
vec2 drift = vec2(u_evo * 0.33, -u_evo * 0.21);
float fold;
float det = fbmCoarse(q * 3.3 + 17.0 + drift, fold);
float field = (base * 0.64 + mix(det, 0.47, inner) * 0.36 - 0.5) * 2.2 + 0.5;
float dcomb = mix(field, lump, CU_ENV);
if (!lit || dcomb <= clear) return vec4(dcomb, 0.0, det, field);


vec2 ql = q + ldir * 0.16;
float dl = fbm(ql) * 0.64 + mix(fbm(ql * 3.3 + 17.0 + drift), 0.47, inner) * 0.36;
float dfield = (base * 0.64 + mix(det, 0.47, inner) * 0.36) - dl;
float lumpL = cuLump(ql);
form = (fold - 0.5) * 2.3 + (lump - lumpL) * 0.8;
return vec4(dcomb, clamp(mix(dfield * 2.2, lump - lumpL, CU_ENV) * 1.2, -1.0, 1.0), det, field);
}



























#define CU_FLAT(v) (vec2((v).x + 0.38 * (v).y, (v).y))
float cuFrayBend(vec2 p) {
return vnoiseHQ(vec2(p.x * 1.05, p.y * 1.25 - u_evo * 0.014) + vec2(23.1, 88.3)) - 0.5;
}
float cuFray(float bend) {
return smoothstep(-0.08, 0.22, bend);
}
vec3 cuFibre(vec2 p, vec2 fw, float b2, bool ripple) {
vec2 u = vec2(p.x, p.y + b2 * 1.45 + 0.05 * sin(p.x * 3.3 + p.y * 1.7 + b2 * 11.0) + 0.012 * sin(p.x * 9.1 - p.y * 4.3 + b2 * 23.0));
const vec2 f0 = vec2(1.2, 17.0), f1 = vec2(2.0, 47.0), f2 = vec2(3.2, 125.0);
float h0 = smoothstep(2.0, 5.0, min(1.0 / (f0.x * fw.x), 1.0 / (f0.y * fw.y)));
float h1 = smoothstep(2.0, 5.0, min(1.0 / (f1.x * fw.x), 1.0 / (f1.y * fw.y)));
float h2 = smoothstep(2.0, 5.0, min(1.0 / (f2.x * fw.x), 1.0 / (f2.y * fw.y)));
vec3 w = vec3(0.26, 0.38, 0.46) * vec3(h0, h1, h2);
float v = 0.0;
if (h0 > 0.0) v += w.x * (vnoiseHQ(CU_FLAT(mat2(0.990, 0.139, -0.139, 0.990) * u * f0) + vec2(17.3, 9.1)) - 0.5);
if (h1 > 0.0) v += w.y * (vnoiseHQ(CU_FLAT(mat2(0.994, -0.105, 0.105, 0.994) * u * f1) + vec2(34.6, 18.2)) - 0.5);
if (h2 > 0.0) v += w.z * (vnoiseHQ(CU_FLAT(mat2(0.984, 0.176, -0.176, 0.984) * u * f2) + vec2(51.9, 27.3)) - 0.5);
v *= 0.62 / sqrt(max(dot(w, w), 0.015));



float r = 0.0;
if (ripple) {
const vec2 r0 = vec2(58.0, 5.0);
float k0 = smoothstep(2.0, 5.0, min(1.0 / (r0.x * fw.x), 1.0 / (r0.y * fw.y)));
if (k0 > 0.0) r = k0 * (vnoiseHQ(CU_FLAT(mat2(0.91, 0.42, -0.42, 0.91) * vec2(p.x + b2 * 0.7, u.y) * r0) + vec2(53.1, 29.7)) - 0.5);
}
return vec3(0.5 + v, smoothstep(0.0, 0.5, h0 + h1), 0.5 + r * 1.3);
}











float sunApart(vec3 rd, vec3 sunDir, float squash) {
vec3 a = normalize(vec3(rd.x, rd.y * squash, rd.z));
vec3 b = normalize(vec3(sunDir.x, sunDir.y * squash, sunDir.z));
return acos(clamp(dot(a, b), -1.0, 1.0));
}
float backGate(vec3 sunDir) {
return smoothstep(-0.05, 0.03, sunDir.y) * (1.0 - smoothstep(0.55, 0.95, u_cover));
}
float backlit(vec3 rd, vec3 sunDir, float squash) {
return (1.0 - smoothstep(0.26, 0.60, sunApart(rd, sunDir, squash))) * backGate(sunDir);
}




#ifdef FEAT_CB










vec4 blobPack(vec2 p, float radius) {
vec2 ip = floor(p), fp = fract(p);
float sum = 0.0;
vec3 top = vec3(0.0);
float wsum = 1e-6;
for (int j = -1; j <= 1; j++) {
for (int i = -1; i <= 1; i++) {
vec2 g = vec2(float(i), float(j));
vec2 o = vec2(hash12(ip + g), hash12(ip + g + 31.7));
float r = radius * (0.60 + 0.70 * hash12(ip + g + 7.3));
vec2 d = g + o - fp;
float q = max(1.0 - dot(d, d) / (r * r), 0.0);
sum += q * q;




float h = r * sqrt(q);
float wt = h * h;
top += vec3(-d / r, h) * wt;
wsum += wt;
}
}
return vec4(sum, top / wsum);
}






































vec4 lobeCell(vec2 c, vec2 g, vec2 fp, float radius, out vec2 d) {
vec3 h = vec3(hash12(c), hash12(c + 31.7), hash12(c + 7.3));
d = g + h.xy - fp;
float r = min(radius * (0.60 + 0.70 * h.z), 0.795);
float r2 = r * r;
float dd = dot(d, d);





if (dd >= r2 * 1.65) return vec4(0.0);

vec3 a = fract(h * vec3(41.31, 27.17, 33.71) + h.zxy * 13.7) - 0.5;
float ir = inversesqrt(dd + 1e-12);
float rho = dd * ir;
vec2 u = d * ir;

vec2 e2 = vec2(u.x * u.x - u.y * u.y, 2.0 * u.x * u.y);
vec2 e3 = vec2(e2.x * u.x - e2.y * u.y, e2.x * u.y + e2.y * u.x);
vec2 e5 = vec2(e3.x * e2.x - e3.y * e2.y, e3.x * e2.y + e3.y * e2.x);
float b = 0.12 * dot(e2, a.xy) + 0.18 * dot(e3, a.yz) + 0.10 * dot(e5, a.zx);

float db = 0.24 * dot(vec2(-e2.y, e2.x), a.xy) + 0.54 * dot(vec2(-e3.y, e3.x), a.yz)
+ 0.50 * dot(vec2(-e5.y, e5.x), a.zx);
float k2 = 0.16 * r2;
float iK = 1.0 / (dd + k2);
float sF = dd * iK;
float R = r * (1.0 + b * sF);
float iR = 1.0 / R;
float iR2 = iR * iR;
float q = 1.0 - dd * iR2;
if (q <= 0.0) return vec4(0.0);


float dRa = r * db * sF;
float dRr = r * b * 2.0 * rho * k2 * iK * iK;
vec2 gq = 2.0 * iR2 * (u * (rho - dd * dRr * iR) - vec2(-u.y, u.x) * (rho * dRa * iR));
return vec4(q, gq, R);
}



vec3 lobeNorm(float radius) {
float x = radius - 0.72;
float k = 0.7086 + 0.4381 * radius;
return vec3(k, 0.0206 + x * (0.40 + 1.78 * x), k * 3.20 / radius);
}


float lobesS(vec2 p, float radius) {
vec2 ip = floor(p), fp = fract(p);
float sum = 0.0;
for (int j = -1; j <= 1; j++) {
for (int i = -1; i <= 1; i++) {
vec2 g = vec2(float(i), float(j));
vec2 d;
float q = lobeCell(ip + g, g, fp, radius, d).x;
sum += q * q;
}
}
vec3 nm = lobeNorm(radius);
return sum * nm.x + nm.y;
}











































const float PACK_TILT = 0.55;
const float PACK_FLAT = 0.82;






void packAdd(inout vec4 acc, inout float ws, inout float mx, float sc, vec4 v, float kc) {
float s = min(sc / (3.0 * kc), 1.0);
if (sc > mx) {
float e = exp((mx - sc) / kc);
acc = acc * e + v * s;
ws = ws * e + s;
mx = sc;
} else {
float e = exp((sc - mx) / kc) * s;
acc += v * e;
ws += e;
}
}
float lobePack(vec2 p, float radius, float kc, vec2 up, out vec4 pack) {
vec2 ip = floor(p), fp = fract(p);
float sum = 0.0, mx = 0.0, ws = 1.0;
vec4 acc = vec4(0.0, 0.0, 1.0, 0.0);
for (int j = -1; j <= 1; j++) {
for (int i = -1; i <= 1; i++) {
vec2 g = vec2(float(i), float(j));
vec2 d;
vec4 l = lobeCell(ip + g, g, fp, radius, d);
sum += l.x * l.x;
if (l.x > 0.0) {
float iR = 1.0 / l.w;
packAdd(acc, ws, mx, l.w * l.x * (1.0 + PACK_TILT * clamp(-dot(d, up) * iR, -1.0, 1.0)),
vec4(-d * (iR * PACK_FLAT), (1.0 - l.x) * (1.0 - l.x), l.w * sqrt(l.x)), kc);
}
}
}
pack = acc / ws;
vec3 nm = lobeNorm(radius);
return sum * nm.x + nm.y;
}








vec3 budPack(vec2 p, float kc, vec2 up) {
vec2 ip = floor(p), fp = fract(p);
float mx = 0.0, ws = 1.0;
vec4 acc = vec4(0.0, 0.0, 1.0, 0.0);
for (int j = -1; j <= 1; j++) {
for (int i = -1; i <= 1; i++) {
vec2 g = vec2(float(i), float(j));
vec3 h = hash32(ip + g);
vec2 d = g + h.xy - fp;
float R = 0.70 + 0.30 * h.z;
float iR = 1.0 / R;
float q = 1.0 - dot(d, d) * iR * iR;
if (q > 0.0) {
packAdd(acc, ws, mx, R * q * (1.0 + PACK_TILT * clamp(-dot(d, up) * iR, -1.0, 1.0)),
vec4(-d * (iR * PACK_FLAT), (1.0 - q) * (1.0 - q), 0.0), kc);
}
}
}
return acc.xyz / ws;
}

#ifdef FEAT_CBVOL





vec3 budPackQ(vec2 p, float kc, vec2 up) {
vec2 ip = floor(p), fp = fract(p);
float mx = 0.0, ws = 1.0;
vec4 acc = vec4(0.0, 0.0, 1.0, 0.0);
for (int j = -1; j <= 1; j++) {
for (int i = -1; i <= 1; i++) {
vec2 g = vec2(float(i), float(j));
vec3 h = NOISEQ_FETCH(((ip + g) * 2.0 + 0.5) * ${(1 / NOISE_SIZE).toFixed(10)}).xyz;
vec2 d = g + h.xy - fp;
float R = 0.70 + 0.30 * h.z;
float iR = 1.0 / R;
float q = 1.0 - dot(d, d) * iR * iR;
if (q > 0.0) {
packAdd(acc, ws, mx, R * q * (1.0 + PACK_TILT * clamp(-dot(d, up) * iR, -1.0, 1.0)),
vec4(-d * (iR * PACK_FLAT), (1.0 - q) * (1.0 - q), 0.0), kc);
}
}
}
return acc.xyz / ws;
}
#endif










vec2 lobeWobble(vec2 wq) {
return (vec2(vnoise(wq * 7.0 + 3.1), vnoise(wq * 7.0 + 41.7)) - 0.5) * 0.06
+ (vec2(vnoise(wq * 15.0 + 9.3), vnoise(wq * 15.0 + 27.1)) - 0.5) * 0.03;
}















float lobeShadow(vec2 p, float radius, float h0, vec3 L) {
vec2 ip = floor(p), fp = fract(p);
float sh = 0.0;
for (int j = -1; j <= 1; j++) {
for (int i = -1; i <= 1; i++) {
vec2 g = vec2(float(i), float(j));
vec2 c = ip + g;
vec3 h = vec3(hash12(c), hash12(c + 31.7), hash12(c + 7.3));
float r = min(radius * (0.60 + 0.70 * h.z), 0.795);
vec3 oc = vec3(fp - g - h.xy, h0);
float b = dot(oc, L);
float cc = dot(oc, oc) - r * r;
float ir2 = 1.0 / (r * r);
if (b < 0.0 && cc > 0.05 * r * r) {
sh = max(sh, smoothstep(0.0, 0.45, (b * b - cc) * ir2) * smoothstep(0.05, 0.40, cc * ir2));
}
}
}
return sh;
}

#endif








float cbScale(float d) {
return exp(0.8515 * (exp(2.585 * (d - 0.65)) - 1.0));
}













float cbClock() { return u_evo * 0.12; }
const float CB_LAG = 0.25;














float cbLive() {
return smoothstep(0.0, 0.30, u_low.w);
}

#ifdef FEAT_CB


float cbReach(float rise) {
return (sqrt(1.0 + 2.4 * max(rise - 1.0, 0.0)) - 1.0) / 1.2;
}














float cbShape(float y, float ceil) {
float hs = ceil * 1.1;
float x = y * 0.70;
float u = 1.0 - min(x / hs, 1.0);
return hs * (1.0 - u * u) + 0.25 * max(x - hs, 0.0);
}


float cbUnshape(float h, float ceil) {
float hs = ceil * 1.1;
float x = h < hs ? hs * (1.0 - sqrt(max(1.0 - h / hs, 0.0))) : hs + (h - hs) * 4.0;
return x / 0.70;
}












bool cbPlateReach(vec3 rd, float cbS, float ceilN) {
if (ANVIL_AMOUNT <= 0.001 || rd.y <= 0.0) return false;
float tE = rd.y / max(length(rd.xz), 1e-4);
float D0 = sqrt(1.0 - ceilN * ceilN) / ceilN;
float elC = asin(ceilN) / cbS;
float pS = cos(elC) / (sin(elC) * cbS * D0);
float D = D0 * cbS;
float L = D0 * (0.50 + 0.75 * ANVIL_AMOUNT);
return tE * pS * (D + 0.25 * (1.5 * L + 0.3 + 0.45 * D)) > 0.80;
}
bool cbCanStand(vec3 rd, float cbS, float ceilN) {
return cbPlateReach(rd, cbS, ceilN)
|| sin(clamp(asin(clamp(rd.y, -1.0, 1.0)) * cbS, -1.5707, 1.5707)) >= 0.085;
}














































vec2 turretThrust(float id) {
vec4 t = TURRET_FETCH(vec2((id + 0.5) * ${(1 / TURRET_SLOTS).toFixed(10)}, ${(0.5 / TURRET_ROWS).toFixed(10)}));
return vec2(t.x + t.y * (1.0 / 255.0), t.z + t.w * (1.0 / 255.0));
}







vec4 cbProfileTexel(float i, float block) {
float r = floor(i * ${(1 / TURRET_SLOTS).toFixed(10)});
float x = i - r * ${TURRET_SLOTS.toFixed(1)};
float row = ${PROFILE_ROW.toFixed(1)} + block * ${(PROFILE_SAMPLES / TURRET_SLOTS).toFixed(1)} + r;
return TURRET_FETCH(vec2((x + 0.5) * ${(1 / TURRET_SLOTS).toFixed(10)}, (row + 0.5) * ${(1 / TURRET_ROWS).toFixed(10)}));
}
vec2 cbProfile(float azw, float block) {
float u = fract(azw * 0.1591549431) * ${PROFILE_SAMPLES.toFixed(1)};
float i = min(floor(u), ${(PROFILE_SAMPLES - 1).toFixed(1)});
vec4 t = mix(cbProfileTexel(i, block), cbProfileTexel(i < ${(PROFILE_SAMPLES - 1.5).toFixed(1)} ? i + 1.0 : 0.0, block), u - i);
return vec2(t.x + t.y * (1.0 / 255.0), t.z + t.w * (1.0 / 255.0));
}

float cbMass(float azw) { return cbProfile(azw, 0.0).x; }








vec4 rowTurret(float k, float n, float row, out vec2 aux) {
float m = ceil(n);
float wrap = floor((k + 0.5) / m);
float id = k - wrap * m;
float u = (id + 0.5) * ${(1 / TURRET_SLOTS).toFixed(10)};
vec4 t = TURRET_FETCH(vec2(u, (row + 0.5) * ${(1 / TURRET_ROWS).toFixed(10)}));
vec4 h = TURRET_FETCH(vec2(u, ${(3.5 / TURRET_ROWS).toFixed(10)}));
aux = row < 1.5 ? h.xy : h.zw;
return vec4(id, wrap * n + id + t.z + t.w * (1.0 / 255.0), (t.x + t.y * (1.0 / 255.0)) * 2.0, aux.x);
}



float turretStep(float sky, float kk, float c, float n, float row, float cell) {
float k = 0.6 * cell;
vec2 aux;
vec4 tr = rowTurret(kk, n, row, aux);
float R = (0.80 + 0.25 * tr.w) * cell;
float yk = tr.z;
float d = abs(c - tr.y) * cell;





float u = d / R;
float t = u < 1.0 ? yk * (1.0 - 0.5 * u * u * u) : yk * 0.5 - (d - R) * 6.0;
float hm = clamp(0.5 + 0.5 * (t - sky) / k, 0.0, 1.0);
return mix(sky, t, hm) + k * hm * (1.0 - hm) * 0.5;
}
float turretRow(float a, float n0, float row, float cosEl, float sc) {
float n = n0 * sc;
float c = mod(a, 6.2831853) * n / 6.2831853;
float ic = floor(c);
float cell = 6.2831853 / n0 * cosEl;
float sky = 0.0;
for (int j = -1; j <= 1; j++) {
sky = turretStep(sky, ic + float(j), c, n, row, cell);
}




if (fract(n) > 0.0 && (c < 1.0 || c >= floor(n) - 1.0)) {
sky = turretStep(sky, c < 1.0 ? ic - 2.0 : ic + 2.0, c, n, row, cell);
}
return sky;
}












float lobeLayer(float f, float n, float band, float dent, float lift) {
return f + max(min(n, 0.0), -dent) * (1.0 - smoothstep(0.0, 2.0 * dent, f))
+ max(n, 0.0) * 0.60 * lift * smoothstep(-band, -0.02, f);
}

#ifdef FEAT_CBVOL
































float vnoise3(vec3 p) {
vec3 i = floor(p), f = p - i;
f = f * f * (3.0 - 2.0 * f);
vec2 uv = (i.xy + vec2(113.0, 71.0) * i.z + 0.5) * ${(1 / NOISE_SIZE).toFixed(10)};
vec4 q = mix(NOISEQ_FETCH(uv), NOISEQ_FETCH(uv + vec2(113.0, 71.0) * ${(1 / NOISE_SIZE).toFixed(10)}), f.z);
return mix(mix(q.x, q.y, f.x), mix(q.z, q.w, f.x), f.y);
}






float vnoise3f(vec3 p) {
vec3 i = floor(p), f = p - i;
f = f * f * (3.0 - 2.0 * f);
vec2 uv = (i.xy + f.xy + vec2(113.0, 71.0) * i.z + 0.5) * ${(1 / NOISE_SIZE).toFixed(10)};
return mix(NOISE_FETCH(uv).r, NOISE_FETCH(uv + vec2(113.0, 71.0) * ${(1 / NOISE_SIZE).toFixed(10)}).r, f.z);
}


vec4 vnoise3d(vec3 p) {
vec3 i = floor(p), f = p - i;
vec3 u = f * f * (3.0 - 2.0 * f), du = 6.0 * f * (1.0 - f);
vec2 uv = (i.xy + vec2(113.0, 71.0) * i.z + 0.5) * ${(1 / NOISE_SIZE).toFixed(10)};
vec4 a = NOISEQ_FETCH(uv), b = NOISEQ_FETCH(uv + vec2(113.0, 71.0) * ${(1 / NOISE_SIZE).toFixed(10)});
vec4 q = mix(a, b, u.z), dq = b - a;
float x0 = mix(q.x, q.y, u.x), x1 = mix(q.z, q.w, u.x);
return vec4(mix(x0, x1, u.y),
vec3(mix(q.y - q.x, q.w - q.z, u.y), x1 - x0,
mix(mix(dq.x, dq.y, u.x), mix(dq.z, dq.w, u.x), u.y)) * du);
}


const float CBV_L0 = 0.090;

const float CBV_AMP = 0.80;

const float CBV_ZT = 0.26;
const float CBV_ZS = 0.10;

const float CBV_HEAD = 1.30;




const float CBV_BODYZ = 20.0;


const float CBV_SIGL = 110.0;
const float CBV_SIGA = 9.0;
const float CBV_SIGV = 220.0;



































vec2 g_cbA;
vec3 g_cbE0, g_cbE1;













vec3 g_cbU;
void cbLobeSetup(float fp, float lobe) {
vec2 lam = CBV_L0 * vec2(1.0, 0.5);
g_cbA = CBV_AMP * lam * smoothstep(2.0, 5.0, lam / fp) * lobe;


vec2 r = u_evo * 0.010 / lam;
g_cbE0 = vec3(0.0, -r.x, u_evo * 0.20);
g_cbE1 = vec3(-r.y, u_evo * 0.30, 0.0);
}


float cbLobeRest(float from) {
return 0.70 * (from < 0.5 ? g_cbA.x + g_cbA.y : g_cbA.y);
}

float cbLobe(float f, vec3 q, float a, float lift) {
float b = abs(2.0 * vnoise3(q) - 1.0) - 0.30;
return f + a * (b < 0.0 ? b : b * lift * smoothstep(-a, 0.0, f));
}

float cbLobeF(float f, vec3 q, float a, float lift) {
float b = abs(2.0 * vnoise3f(q) - 1.0) - 0.30;
return f + a * (b < 0.0 ? b : b * lift * smoothstep(-a, 0.0, f));
}










float cbLobes3(float f, vec3 N, float lift, float oct, float win) {
if (oct < 0.5 || abs(f) > win + 0.70 * (g_cbA.x + g_cbA.y)) return f;
vec3 p = N * (1.0 / CBV_L0);
vec3 u = g_cbU * (1.0 / CBV_L0);
f = cbLobeF(f, p + u * clamp(f, -g_cbA.x, g_cbA.x) + g_cbE0, g_cbA.x, lift);
if (oct > 1.5 && g_cbA.y > 0.0 && abs(f) < win + 0.70 * g_cbA.y) {
p = (p + u * clamp(f, -g_cbA.y, g_cbA.y)).yzx * 2.03 + vec3(17.3, 9.1, 5.7);
f = cbLobeF(f, p + g_cbE1, g_cbA.y, lift);
}
return f;
}





vec4 cbTurret(float kk, float c, float n, float row, float cell) {
vec2 aux;
vec4 tr = rowTurret(kk, n, row, aux);
return vec4((tr.y - c) * cell, tr.z, (0.80 + 0.25 * tr.w) * cell, aux.y);
}



float smaxK(float a, float b, float k) {
float h = max(k - abs(a - b), 0.0) / k;
return max(a, b) + h * h * k * 0.25;
}










vec4 g_cbT0, g_cbT1, g_cbT2, g_cbT3;
vec4 g_cbS0, g_cbS1, g_cbS2, g_cbS3;


float g_cbSkY;
vec4 g_cbP;
vec4 g_cbQ;
vec3 g_cbN, g_cbTg, g_cbRad;























const float CBV_FLARE = 0.6;


float cbFlare(float h) {
return h > 0.05 ? h - 0.025 : max(h, 0.0) * max(h, 0.0) * 10.0;
}
float cbLeanH(vec4 T) {
return 1.0 / max(2.0 * (T.y - g_cbQ.x), 0.10);
}
float cbLean(float y, vec4 T, float ref) {
float l = clamp((y - g_cbQ.x) * cbLeanH(T), 0.0, 1.0);
return ref > 0.0 ? T.z : T.z * l * l * (3.0 - 2.0 * l);
}








const float CBV_DOME = 0.40;
float cbHead(vec4 T, float ref) {
return T.w / max((T.y - ref) * (CBV_DOME / (1.0 - CBV_DOME)), T.w / CBV_HEAD);
}
float cbColumn(vec3 p, vec4 T, float ref) {
float r = T.w * (1.0 + CBV_FLARE * cbFlare(T.y - p.y));
return r - length(vec3(p.x - T.x, max(p.y - T.y, 0.0) * cbHead(T, ref), p.z - cbLean(p.y, T, ref)));
}




vec2 cbSway(float y, float x) {
return 0.035 * vec2(sin(y * 14.0 + x * 9.0 + 1.7), sin(y * 11.0 - x * 7.0 + 4.2));
}




float cbFinish(float f, vec3 p, float oct, float win) {


float ceilD = g_cbP.y - p.y;
f = mix(f, -smaxK(-f, -ceilD, 0.04), g_cbP.z);
float lift = mix(1.0, smoothstep(0.02, 0.10, ceilD), g_cbP.z);
vec3 N = g_cbN + g_cbTg * p.x + vec3(0.0, p.y, 0.0) + g_cbRad * p.z;
f = cbLobes3(f, N, lift, oct, win);

return min(f, p.y - g_cbQ.x);
}














float cbFar(float c) {
return 0.3 * smoothstep(1.3, 1.8, abs(c));
}
float cbBare(vec3 p) {


float f = (g_cbP.x - p.y - CBV_BODYZ * p.z * p.z) / sqrt(1.0 + 4.0 * CBV_BODYZ * CBV_BODYZ * p.z * p.z);
vec3 q = p;
q.xz += cbSway(p.y, p.x);



f = smaxK(f, cbColumn(q, g_cbT0, 0.0) - cbFar(g_cbT0.x * g_cbP.w), 0.05);
f = smaxK(f, cbColumn(q, g_cbT1, 0.0), 0.05);
f = smaxK(f, cbColumn(q, g_cbT2, 0.0), 0.05);
f = smaxK(f, cbColumn(q, g_cbT3, 0.0) - cbFar(g_cbT3.x * g_cbP.w), 0.05);
if (p.y < g_cbSkY) {

float iS = g_cbP.w * ${(SKIRT_TURRETS / TOWER_TURRETS).toFixed(4)};
f = smaxK(f, cbColumn(q, g_cbS0, g_cbQ.x) - cbFar(g_cbS0.x * iS), 0.03);
f = smaxK(f, cbColumn(q, g_cbS1, g_cbQ.x), 0.03);
f = smaxK(f, cbColumn(q, g_cbS2, g_cbQ.x), 0.03);
f = smaxK(f, cbColumn(q, g_cbS3, g_cbQ.x) - cbFar(g_cbS3.x * iS), 0.03);
}
return f;
}











vec2 smaxW(float a, float b, float k) {
float h = max(k - abs(a - b), 0.0) / k;
float wa = 0.5 + 0.5 * sign(a - b) * (1.0 - h);
return vec2(max(a, b) + h * h * k * 0.25, wa);
}
vec4 cbColumnG(vec3 q, vec4 T, float ref) {
float hy = q.y - T.y, hd = cbHead(T, ref);
float inv = ref > 0.0 ? 0.0 : cbLeanH(T);
float l = (q.y - g_cbQ.x) * inv;
float lc = ref > 0.0 ? 1.0 : clamp(l, 0.0, 1.0);
vec3 v = vec3(q.x - T.x, max(hy, 0.0) * hd, q.z - T.z * lc * lc * (3.0 - 2.0 * lc));
float len = max(length(v), 1e-5);
float r = T.w * (1.0 + CBV_FLARE * cbFlare(-hy));

float dl = 6.0 * T.z * lc * (1.0 - lc) * inv;
float dy = -T.w * CBV_FLARE * clamp(-hy * 20.0, 0.0, 1.0) - (v.y * (hy > 0.0 ? hd : 0.0) - v.z * dl) / len;
return vec4(r - len, -v.x / len, dy, -v.z / len);
}
vec4 cbBodyG(vec3 p) {
float s = sqrt(1.0 + 4.0 * CBV_BODYZ * CBV_BODYZ * p.z * p.z);
float nb = g_cbP.x - p.y - CBV_BODYZ * p.z * p.z;
vec3 gb = vec3(0.0, -1.0 / s, (-2.0 * CBV_BODYZ * p.z - nb * 4.0 * CBV_BODYZ * CBV_BODYZ * p.z / (s * s)) / s);

float a1 = p.y * 14.0 + p.x * 9.0 + 1.7, a2 = p.y * 11.0 - p.x * 7.0 + 4.2;
vec2 sw = 0.035 * vec2(sin(a1), sin(a2));
vec2 cs = 0.035 * vec2(cos(a1), cos(a2));
vec3 q = p + vec3(sw.x, 0.0, sw.y);


float f = nb / s, wB = 1.0;
vec3 gq = vec3(0.0);
vec4 c; vec2 m;
c = cbColumnG(q, g_cbT0, 0.0); m = smaxW(f, c.x, 0.05); f = m.x; wB *= m.y; gq = gq * m.y + c.yzw * (1.0 - m.y);
c = cbColumnG(q, g_cbT1, 0.0); m = smaxW(f, c.x, 0.05); f = m.x; wB *= m.y; gq = gq * m.y + c.yzw * (1.0 - m.y);
c = cbColumnG(q, g_cbT2, 0.0); m = smaxW(f, c.x, 0.05); f = m.x; wB *= m.y; gq = gq * m.y + c.yzw * (1.0 - m.y);
c = cbColumnG(q, g_cbT3, 0.0); m = smaxW(f, c.x, 0.05); f = m.x; wB *= m.y; gq = gq * m.y + c.yzw * (1.0 - m.y);
if (p.y < g_cbSkY) {
c = cbColumnG(q, g_cbS0, g_cbQ.x); m = smaxW(f, c.x, 0.03); f = m.x; wB *= m.y; gq = gq * m.y + c.yzw * (1.0 - m.y);
c = cbColumnG(q, g_cbS1, g_cbQ.x); m = smaxW(f, c.x, 0.03); f = m.x; wB *= m.y; gq = gq * m.y + c.yzw * (1.0 - m.y);
c = cbColumnG(q, g_cbS2, g_cbQ.x); m = smaxW(f, c.x, 0.03); f = m.x; wB *= m.y; gq = gq * m.y + c.yzw * (1.0 - m.y);
c = cbColumnG(q, g_cbS3, g_cbQ.x); m = smaxW(f, c.x, 0.03); f = m.x; wB *= m.y; gq = gq * m.y + c.yzw * (1.0 - m.y);
}

vec3 gp = vec3(gq.x * (1.0 + 9.0 * cs.x) - 7.0 * gq.z * cs.y,
gq.y + 14.0 * gq.x * cs.x + 11.0 * gq.z * cs.y,
gq.z);
return vec4(f, gp + wB * gb);
}











vec3 g_cbR0, g_cbR1, g_cbR2, g_cbR3, g_cbK0, g_cbK1, g_cbK2, g_cbK3;
float g_cbBody;


vec3 g_cbY, g_cbM;
float cbRayCol(float z, vec3 R) {
float dz = z - R.z;
return R.y - sqrt(R.x + dz * dz);
}

float cbRayBare(float z) {
float f = (g_cbBody - CBV_BODYZ * z * z) / sqrt(1.0 + 4.0 * CBV_BODYZ * CBV_BODYZ * z * z);
f = smaxK(f, cbRayCol(z, g_cbR0), 0.05);
f = smaxK(f, cbRayCol(z, g_cbR1), 0.05);
f = smaxK(f, cbRayCol(z, g_cbR2), 0.05);
f = smaxK(f, cbRayCol(z, g_cbR3), 0.05);
if (g_cbQ.w < g_cbSkY) {
f = smaxK(f, cbRayCol(z, g_cbK0), 0.03);
f = smaxK(f, cbRayCol(z, g_cbK1), 0.03);
f = smaxK(f, cbRayCol(z, g_cbK2), 0.03);
f = smaxK(f, cbRayCol(z, g_cbK3), 0.03);
}
return mix(f, -smaxK(-f, -g_cbY.x, 0.04), g_cbP.z);
}

float cbRayLobes(float f, float z) {
vec3 p = (g_cbM + g_cbRad * z) * (1.0 / CBV_L0);
vec3 u = g_cbU * (1.0 / CBV_L0);
f = cbLobeF(f, p + u * clamp(f, -g_cbA.x, g_cbA.x) + g_cbE0, g_cbA.x, g_cbY.y);
p = (p + u * clamp(f, -g_cbA.y, g_cbA.y)).yzx * 2.03 + vec3(17.3, 9.1, 5.7);
if (g_cbA.y > 0.0) f = cbLobeF(f, p + g_cbE1, g_cbA.y, g_cbY.y);
return f;
}



float cbRay(float z) {
float f = cbRayBare(z);
vec3 p = (g_cbM + g_cbRad * z) * (1.0 / CBV_L0);
vec3 u = g_cbU * (1.0 / CBV_L0);
f = cbLobe(f, p + u * clamp(f, -g_cbA.x, g_cbA.x) + g_cbE0, g_cbA.x, g_cbY.y);
if (g_cbA.y > 0.0) {
p = (p + u * clamp(f, -g_cbA.y, g_cbA.y)).yzx * 2.03 + vec3(17.3, 9.1, 5.7);
f = cbLobe(f, p + g_cbE1, g_cbA.y, g_cbY.y);
}
return f;
}














vec4 cbLobeG(vec4 F, vec4 n, vec3 g, float a, float lam) {
float s = 2.0 * n.x - 1.0;
float b = abs(s) - 0.30;



float e = max(9.0 * g_cbQ.y / lam, 0.25 * u_cbFeat.w);




vec3 gb = s * inversesqrt(s * s + e * e) * 2.0 * g * smoothstep(4.0, 10.0, lam / g_cbQ.y);
if (b < 0.0) return F + a * vec4(b, gb);
float t = clamp(F.x / a + 1.0, 0.0, 1.0);
float S = t * t * (3.0 - 2.0 * t), dS = 6.0 * t * (1.0 - t) / a;
float l = a * g_cbY.y;
return vec4(F.x + l * b * S, F.yzw + l * (S * gb + b * dS * F.yzw));
}
vec4 cbFieldG(float z, vec4 B) {

vec2 c = smaxW(-B.x, -g_cbY.x, 0.04);
vec4 F = mix(B, vec4(-c.x, B.yzw * c.y - vec3(0.0, 1.0 - c.y, 0.0)), g_cbP.z);






vec3 p = (g_cbM + g_cbRad * z) * (1.0 / CBV_L0);
vec3 u = g_cbU * (1.0 / CBV_L0);
vec3 uB = vec3(dot(g_cbU, g_cbTg), g_cbU.y, 0.0);
float sh = clamp(F.x, -g_cbA.x, g_cbA.x);
vec4 n = vnoise3d(p + u * sh + g_cbE0);
vec3 gN = n.yzw * (1.0 / CBV_L0);
vec3 gB = vec3(dot(gN, g_cbTg), gN.y, dot(gN, g_cbRad));
gB += dot(gB, uB) * F.yzw * step(abs(F.x), g_cbA.x);
F = cbLobeG(F, n, gB, g_cbA.x, CBV_L0);
if (g_cbA.y > 0.0) {
sh = clamp(F.x, -g_cbA.y, g_cbA.y);
p = (p + u * sh).yzx * 2.03 + vec3(17.3, 9.1, 5.7);
n = vnoise3d(p + g_cbE1);
gN = n.wyz * (2.03 / CBV_L0);
gB = vec3(dot(gN, g_cbTg), gN.y, dot(gN, g_cbRad));
gB += dot(gB, uB) * F.yzw * step(abs(F.x), g_cbA.y);
F = cbLobeG(F, n, gB, g_cbA.y, CBV_L0 * 0.5);
}

return F.x < g_cbY.z ? F : vec4(g_cbY.z, 0.0, 1.0, 0.0);
}















vec4 cbNear(float z, vec3 Ls, float wEs, bool fr, out vec4 B, out vec4 F) {
vec3 P = vec3(0.0, g_cbQ.w, z);
B = cbBodyG(P);
F = cbFieldG(z, B);



float sh = min(F.x, 0.0);
F.x -= sh; B.x -= sh;



F.yzw = mix(F.yzw, B.yzw, 0.5 * u_cbFeat.w);
if (fr) B.x = min(B.x, F.x);
float w2 = 0.012 + wEs;
float t0 = smoothstep(-0.002 - wEs, 0.002 + wEs, F.x + 0.005 * dot(F.yzw, Ls));
float t1 = smoothstep(-0.005 - wEs, 0.005 + wEs, F.x + 0.015 * dot(F.yzw, Ls));
float t2 = smoothstep(-w2, w2, cbFinish(B.x + 0.045 * dot(B.yzw, Ls), P + Ls * 0.045, 1.0, w2));



float u1 = smoothstep(-w2, w2, cbFinish(B.x + 0.045 * B.z, P + vec3(0.0, 0.045, 0.0), 1.0, w2));
float u3 = smoothstep(-0.006 - wEs, 0.006 + wEs, F.x + 0.006 * F.z - 0.02 * F.w);

float v1 = smoothstep(-0.003 - wEs, 0.003 + wEs, F.x + 0.010 * F.w);
return vec4(0.005 * t0 + 0.010 * t1 + 0.030 * t2, u1, u3, v1);
}

























bool cbXfadeSkip(vec3 rd, float gloom) {
if (u_low.w * (1.0 - gloom * 0.6) < 0.0009) return true;
float cbS = cbScale(u_cbFeat.z);
float ceilN = 0.44 + 0.11 * max(u_low.w, 0.30) * (1.0 - gloom * 0.6);
if (cbPlateReach(rd, cbS, ceilN)) return false;
if (!cbCanStand(rd, cbS, ceilN)) return true;
float azw = atan(rd.x, rd.z) + u_windOff * 0.15;
return cbMass(azw) < 0.195;
}
#endif






































float anvilFibre(vec2 X) {

vec2 up = vec2(0.9889, 0.1483);
float b = dot(X, up);
float l = dot(X, vec2(-up.y, up.x));



return vnoise(vec2(l * 11.0, b * 0.8 - u_evo * 0.04) + 5.0) * 0.62
+ vnoise(vec2(l * 27.0, b * 1.9 - u_evo * 0.07) + 9.0) * 0.38;
}
vec4 anvilPlate(vec2 X, float tE, float D, float gain, float L, float th0, float fib, float sc,
out float orphan) {
vec2 up = vec2(0.9889, 0.1483);
float b = dot(X, up);
float l = dot(X, vec2(-up.y, up.x));


float bil = vnoise(X * 4.3 + vec2(11.0, u_evo * 0.05)) - 0.5;
vec4 best = vec4(0.0);
float orph = 0.0;
vec2 rh = X / max(length(X), 1e-3);
vec2 tg = vec2(rh.y, -rh.x);


float sq = sqrt(max(D * D - l * l, 0.0));
float N = ${TOWER_TURRETS.toFixed(1)} * sc;
for (int k = 0; k < 2; k++) {
float s0 = -b + (k == 0 ? -sq : sq);
if (s0 > -0.6 && s0 < L * 1.5) {
vec2 Q = X + s0 * up;
float cQ = mod(atan(Q.x, Q.y) + u_windOff * 0.15, 6.2831853) * N / 6.2831853;
float ic = floor(cQ);
for (int j = -2; j <= 2; j++) {

vec2 aux;
vec4 tr = rowTurret(ic + float(j), N, 1.0, aux);
float id = tr.x;
float h2 = aux.x;
float cc = tr.y;

float rcz = id > floor(N) - 0.5 ? smoothstep(0.0, 0.6, fract(N)) : 1.0;
float ak = cc * 6.2831853 / N;



float winC = 1.0 - smoothstep(1.4, 2.4, abs(cc - cQ));



float aw = ak - u_windOff * 0.15;
vec2 T = vec2(sin(aw), cos(aw)) * D;
vec2 rel = X - T;


float s = -dot(rel, up);
vec2 lat = rel + s * up;
float la = dot(lat, tg);
float lr = dot(lat, rh);
float sp = max(s, 0.0);


float wA = (0.26 + 0.08 * h2) + 0.50 * sp;




float thf = 1.0 - 0.82 * smoothstep(0.0, 0.85 * L, s);



float wR = (wA - 0.25 * sp) * 0.30 + 0.6 * th0 * thf / tE;


float q = length(vec2(la / wA, lr / wR)) - bil * 0.55 * smoothstep(0.0, 0.5, sp)
- (fib - 0.5) * 0.50 * smoothstep(0.1 * L, 0.6 * L, sp);





float reachM = L * (0.85 + 0.30 * fib) * (0.85 + 0.30 * h2);
if (winC * rcz > 0.0 && s > -0.10 - wA && s < reachM * 1.12
&& q - abs(fib - 0.5) * 0.6 < 1.05) {

vec2 thr = turretThrust(id);
float riseC = pow(max(thr.x - 0.42, 0.0) * 4.6, 1.5) * gain;








float riseP = pow(max(thr.y - 0.42, 0.0) * 4.6, 1.5) * gain;
float fN = smoothstep(1.7, 2.3, riseC), fP = smoothstep(1.7, 2.3, riseP);
float cut = fP * (1.0 - fN);
float young = fN * (1.0 - fP);
float feedC = sqrt(max(fN, fP)) * winC * rcz;
if (feedC > 0.01) {
float reach = L * (0.85 + 0.30 * fib) * (0.85 + 0.30 * h2) * (1.0 - 0.55 * young);

float cov = feedC * smoothstep(-0.10 - wA, -0.02, s - cut * 0.35 * L) * (1.0 - smoothstep(0.35, 1.05, q + cut * (fib - 0.5) * 0.6))
* (1.0 - smoothstep(reach * 0.95, reach * 1.12, s));
float dn = thf * (1.0 - smoothstep(0.55 * reach, reach * 1.1, s)) * (1.0 - 0.6 * cut);


best += vec4(cov, cov * s, cov * dn, cov * lr / wR);
orph += cov * cut;
}
}
}
}
}
float sum = max(best.x, 1e-4);
orphan = orph / sum;
return vec4(min(best.x, 1.0), best.y / sum, best.z / sum, best.w / sum);
}
#endif









vec2 planeUV(vec3 rd, float rdY, float alt, float wind) {
return rd.xz / rdY * alt + vec2(wind, wind * 0.15);
}



vec2 planeFoot(vec3 rd, float rdY, float alt) {
vec2 hd = normalize(rd.xz + vec2(1e-5));
return PX_ANGLE(rd) * alt / rdY * sqrt(1.0 + (1.0 / (rdY * rdY) - 1.0) * hd * hd);
}







vec2 stratiform(vec2 uv, float breakup, float turb) {
vec2 q = uv + vec2(u_evo * 0.15, 0.0);
float d;
if (turb > 0.001) {

q += turb * 1.15 * vec2(fbm4(uv * 0.60 + u_evo * 0.35),
fbm4(uv * 0.60 + 9.0 - u_evo * 0.28));
float n = fbm(q);
d = mix(n, n * 0.66 + fbm(q * 2.7 + 11.0) * 0.34, turb);
} else {
d = fbm4(q);
}


return vec2(mix(1.0, smoothstep(0.34, 0.70, d), breakup),
smoothstep(0.34, 0.68, d));
}












vec2 granular(vec2 uv, float pack, float roll, float patch, vec2 ldir) {

vec2 q = uv * vec2(1.0, roll)
+ 0.7 * vec2(vnoise(uv * 0.22 + u_evo * 0.20),
vnoise(uv * 0.22 + 17.0 - u_evo * 0.16));
float n  = vnoise(q) * 0.72 + vnoise(q * 2.1 + 5.0) * 0.28;



float fineN = fbm4(q * 5.0);
n += (fineN - 0.47) * 0.17;



float e0 = 0.62 - pack * 0.24;
float cell = smoothstep(e0, e0 + 0.11, n);


if (cell <= 0.0) return vec2(0.0);



float f = fbm4(uv * 0.16 + 21.0);
cell *= smoothstep(mix(0.34, 0.02, patch), mix(0.68, 0.38, patch), f);
if (cell <= 0.0) return vec2(0.0);


vec2 ql = q + ldir * 0.35;
float nl = vnoise(ql) * 0.72 + vnoise(ql * 2.1 + 5.0) * 0.28;
float lit = (n - nl) * 4.0;



lit += (fineN - 0.47) * 1.8;
return vec2(cell, clamp(lit, -1.0, 1.0));
}









































vec4 flocks(vec2 uv, float grain, float roll, float flock, float amt, float depth, vec2 ldir, bool shaded, vec2 fw) {


float foot = length(fw) * 0.8;
float c = smoothstep(0.0, 0.75, amt);
vec2 fq = uv * flock + 21.0;
float n0 = vnoise(fq);
fq = fq * 2.03 + vec2(17.3, 9.1);
float n1 = vnoise(fq);
fq = fq * 2.03 + vec2(17.3, 9.1);
float n2 = 0.5;
float hf = 1.0 - smoothstep(0.25, 0.80, foot * flock * 4.12);
if (hf > 0.0) n2 = mix(0.5, vnoise(fq), hf);
float T = smoothstep(mix(0.40, 0.25, c), mix(0.70, 0.55, c), n0 * 0.5 + n1 * 0.25 + n2 * 0.1875);

if (T <= 0.0) return vec4(0.0);
float k = T * smoothstep(0.0, 0.25, T);


vec2 q = (uv * vec2(1.0, roll)
+ 0.7 * vec2(vnoise(uv * 0.22 + u_evo * 0.20),
vnoise(uv * 0.22 + 17.0 - u_evo * 0.16))) * grain;
float px = foot * grain;
float hc = 1.0 - smoothstep(0.25, 0.80, px * 0.55);
float h0 = 1.0 - smoothstep(0.25, 0.80, px);
float h1 = 1.0 - smoothstep(0.12, 0.32, px * 2.3);
float g = 0.5, g0 = 0.5;
vec2 q0 = mat2(0.966, 0.259, -0.259, 0.966) * q;
if (hc > 0.0) g += (vnoise(CU_FLAT(vec2(q.x * 0.13, (q.y + (n1 - 0.5) * 0.5 * grain / flock) * 0.55)) + 3.0) - 0.5) * 0.44 * hc;
if (h0 > 0.0) {
g0 = vnoise(q0);
g += (g0 - 0.5 + vnoise(mat2(0.407, 0.914, -0.914, 0.407) * q * 1.13 + 5.0) - 0.5) * 0.36 * h0;
}
if (h1 > 0.0) g += (vnoise(mat2(0.70, -0.71, 0.71, 0.70) * q * 2.3 + 9.0) - 0.5) * 0.24 * h1;



float th = mix(0.64, 0.38, T) - c * 0.06 + (n2 - 0.5) * 0.20;
float s = (1.0 - h0) * 0.20;
float puff = smoothstep(th - s, th + 0.40 + min(px * 1.6, 0.3) + s, g);


float deck = smoothstep(0.55, 0.85, u_cover);
puff = mix(puff, 0.6 * smoothstep(0.0, 0.5, T), deck);


float veil = (0.16 + 0.18 * c) * T;
float a = k * (veil + (1.0 - veil) * puff) * (1.0 - exp(-amt * depth));


float lit = 0.0;
if (shaded && h0 > 0.0 && deck < 1.0) lit = clamp((g0 - vnoise(q0 + ldir * 0.5)) * 1.6 * h0 * (1.0 - deck), -1.0, 1.0);
return vec4(a, lit, puff * k, k);
}












vec4 acSheet(vec2 uv, vec2 fw, vec2 ldir, float rdy) {
float foot = length(fw) * 0.8;
vec2 wp = uv * 0.09 + vec2(u_evo * 0.05, -u_evo * 0.04);
vec2 p = uv * 0.20 + 1.9 * vec2(vnoise(wp + 3.7), vnoise(wp + 11.3));


float D = smoothstep(0.30, 0.74, fbm4(p + 41.0)) * smoothstep(0.06, 0.28, rdy);

const float CELLS = 7.5;
vec2 q = (uv + 0.05 * vec2(vnoise(uv * 1.3 + 5.0), vnoise(uv * 1.3 + 15.0))) * CELLS;
float px = foot * CELLS;
float h0 = 1.0 - smoothstep(0.25, 0.80, px);
float h1 = 1.0 - smoothstep(0.12, 0.32, px * 2.1);
float h2 = 1.0 - smoothstep(0.12, 0.32, px * 4.4);
float g = 0.5, g0 = 0.5;
vec2 q0 = mat2(0.966, 0.259, -0.259, 0.966) * q;


float hc = 1.0 - smoothstep(0.25, 0.80, px * 0.14);
if (hc > 0.0 && h0 < 1.0) g += (vnoise(vec2(q.x * 0.10, q.y * 0.42) + 3.0) - 0.5) * 0.32 * hc * (1.0 - h0);
if (h0 > 0.0) {
g0 = vnoise(q0);
g += (g0 + vnoise(mat2(0.407, 0.914, -0.914, 0.407) * q * 1.17 + 5.0) - 1.0) * 0.46 * h0;
}
if (h1 > 0.0) g += (vnoise(mat2(0.70, -0.71, 0.71, 0.70) * q * 2.1 + 9.0) - 0.5) * 0.20 * h1;

if (h2 > 0.0) g += (vnoise(mat2(0.31, 0.95, -0.95, 0.31) * q * 4.4 + 13.0) - 0.5) * 0.08 * h2;



const float WAVES = 2.7;
float hw = 1.0 - smoothstep(0.06, 0.20, foot * WAVES * 2.0);
if (hw > 0.0) {
float bend = vnoise(uv * 0.75 + 23.0) * 1.1 + vnoise(uv * 2.3 + 37.0) * 0.28;
float rows = sin((uv.x * 0.42 + uv.y * 0.91 + bend) * WAVES * 6.2832);
float where = smoothstep(0.46, 0.72, vnoise(uv * 0.30 + 57.0));
g += rows * 0.10 * where * hw;
}



float cell = smoothstep(0.18, 0.84, g);
float a = mix(0.84 + 0.16 * cell, 0.99, smoothstep(0.1, 0.7, D));
float thick = mix(0.05 + 0.46 * (1.0 - cell), 0.90 + 0.07 * (1.0 - cell), smoothstep(0.0, 0.8, D));
float lit = 0.0;
if (h0 > 0.0) lit = clamp((g0 - vnoise(q0 + ldir * 0.5)) * 1.2 * h0 * (1.0 - D), -1.0, 1.0);
return vec4(a, lit, thick, D);
}




float filament(vec2 uv) {
float bend = fbm4(uv * vec2(0.30, 0.85)) - 0.5;
vec2 q = uv + vec2(0.0, bend * 1.5);
float f = smoothstep(0.46, 0.76, fbm(q * vec2(0.30, 3.2)));
float sparse = smoothstep(0.32, 0.62, fbm4(uv * 0.20 + 13.0));





float head = smoothstep(0.56, 0.74, fbm4(uv * 0.42 + 7.0));
float tail = smoothstep(0.42, 0.64, fbm4((uv + vec2(1.1, 0.0)) * 0.42 + 7.0));
float strands = f * sparse * (0.30 + 0.70 * max(head, tail * 0.8));

return min(strands + head * sparse * (0.45 + 0.35 * f), 1.0);
}

#ifdef FEAT_PARHELIA
















vec4 parhelia(vec3 rd, float el, float rdY, float horizonFade, vec3 sunDir, float sunVis,
vec3 cloudSun, float gloom, out float iceT) {
iceT = 1.0;
float dEl = el - u_sun.x;
if (abs(dEl) > 0.045 || sunVis <= 0.0 || rd.y <= 0.0) return vec4(0.0);
vec2 hs = normalize(sunDir.xz + vec2(1e-5)), hr = normalize(rd.xz + vec2(1e-5));

float bright = hr.x * hs.y - hr.y * hs.x > 0.0 ? u_parhelia.w : u_parhelia.z;
if (bright <= 0.0) return vec4(0.0);



float x = (acos(clamp(dot(hr, hs), -1.0, 1.0)) - u_parhelia.x) * sqrt(1.0 - sunDir.y * sunDir.y);
if (x < -0.03 || x > 0.16) return vec4(0.0);

float t = x / u_parhelia.y;

float sigma = 0.017 * (1.0 - 0.50 * smoothstep(0.0, 0.08, x));
float across = exp(-dEl * dEl / (sigma * sigma));

float tt = max(t - 0.35, 0.0);
float along = smoothstep(-0.60, 0.25, t) * mix(0.20, 1.0, exp(-tt * tt / 0.30))
* exp(-max(x - u_parhelia.y, 0.0) / 0.05) * smoothstep(0.16, 0.09, x);
if (across * along < 0.002) return vec4(0.0);



float ci = 0.0, ciP = 0.0, cc = 0.0, ccP = 0.0, veil = 0.0, sx = 0.0;
if (u_high.x > 0.001) {
vec2 uv = planeUV(rd, rdY, 3.2, u_windOff * 0.3) + vec2(u_windOff * 0.14, 0.0);
ci = filament(uv);



ciP = (ci * 0.4 + 0.6 * smoothstep(0.32, 0.62, fbm4(uv * 0.20 + 13.0))) * u_high.x;
ci *= u_high.x;
}
if (u_high.y > 0.001) {

float d = fbm4(planeUV(rd, rdY, 3.2 * 0.5, u_windOff * 0.3) + vec2(u_evo * 0.15, 0.0));
veil = u_high.y * (0.35 + 0.65 * smoothstep(0.30, 0.72, d));
sx = mix(1.0, smoothstep(0.34, 0.70, d), 0.35) * u_high.y;
}
if (u_high.z > 0.001) {
vec2 uv = planeUV(rd, rdY, 3.2 * 5.5, u_windOff * 0.3);
vec4 g = flocks(uv, 3.6, 1.0, 0.16, u_high.z, 3.0, vec2(0.0), false, planeFoot(rd, rdY, 3.2 * 5.5));
cc = g.x;

ccP = (g.z * 0.3 + g.w * 0.7) * u_high.z;
}
iceT = (1.0 - ci * 0.72 * horizonFade * (1.0 - gloom * 0.8))
* (1.0 - sx * 0.45 * horizonFade)
* (1.0 - cc * horizonFade);
float ice = 1.0 - exp(-(ciP * 8.0 + veil * 3.0 + ccP * 6.0));


float amt = across * along * ice * bright * sunVis * sqrt(horizonFade);
if (amt <= 0.0) return vec4(0.0);

vec3 hue = vec3(1.0, 0.45, 0.32);
hue = mix(hue, vec3(1.0, 0.68, 0.30), smoothstep(-0.20, 0.16, t));
hue = mix(hue, vec3(1.0, 0.92, 0.42), smoothstep(0.14, 0.42, t));
hue = mix(hue, vec3(0.80, 0.97, 0.66), smoothstep(0.40, 0.68, t));
hue = mix(hue, vec3(0.66, 0.82, 0.98), smoothstep(0.66, 0.96, t));
hue = mix(hue, vec3(0.96, 0.96, 0.98), smoothstep(0.92, 1.40, t));

return vec4(L(hue) * mix(vec3(1.0), L(cloudSun), 0.6), min(amt * 0.9, 0.8));
}
#endif










#ifdef FEAT_CB
float blobs(vec2 p, float radius) {
vec2 ip = floor(p), fp = fract(p);
float sum = 0.0;
for (int j = -1; j <= 1; j++) {
for (int i = -1; i <= 1; i++) {
vec2 g = vec2(float(i), float(j));
vec2 o = vec2(hash12(ip + g), hash12(ip + g + 31.7));
float r = radius * (0.60 + 0.70 * hash12(ip + g + 7.3));
vec2 d = g + o - fp;
float q = max(1.0 - dot(d, d) / (r * r), 0.0);
sum += q * q;
}
}
return sum;
}
#endif


float ghost(vec2 p, vec2 pos, float r, float aspect) {
float d = length((p - pos) * vec2(aspect, 1.0));
return smoothstep(r, r * 0.4, d);
}















void cloudLight(float dayF, float nightF, float sunsetF, vec3 cloudSun, float alt,
out vec3 ambient, out vec3 glow, out vec3 sun, out vec3 shade,
out vec3 moon, out vec3 leaden, out float diffuse) {

diffuse = smoothstep(0.55, 0.95, u_cover);




float sunEl = sin(u_sun.x);
float sunUp = smoothstep(-0.035 - 0.07 * alt, 0.015 - 0.015 * alt, sunEl);
ambient = mix(vec3(0.035, 0.045, 0.07), vec3(0.68, 0.73, 0.82), dayF);

glow = vec3(0.30, 0.17, 0.13) * sunsetF * (1.0 - dayF) * (1.0 - sunUp * 0.7);

sun = cloudSun * max(dayF, sunsetF * 0.9) * sunUp;

shade = (ambient + glow) * vec3(0.50, 0.54, 0.64) + vec3(0.02, 0.03, 0.05);
moon = vec3(0.10, 0.12, 0.18) * nightF;
leaden = vec3(0.09, 0.10, 0.12) + vec3(0.10) * dayF;
}




#ifdef FEAT_MOONLIT
float g_moonFwd = 0.0;
vec3 g_corona = vec3(1.0);
#endif



#ifdef FEAT_IRIDESCENCE
float g_sunFwd = 0.0;
vec3 g_sunCorona = vec3(1.0);
float g_sunLimb = 1.0;
#endif





vec3 corona(float a) {
float d = a * 57.2958;
vec3 c = vec3(0.86, 0.92, 1.0);
c = mix(c, vec3(1.10, 0.55, 0.32), smoothstep(1.3, 2.2, d) * (1.0 - smoothstep(2.6, 3.4, d)));
c = mix(c, vec3(0.50, 0.95, 0.95), smoothstep(2.8, 3.5, d) * (1.0 - smoothstep(3.8, 4.4, d)));
c = mix(c, vec3(1.05, 0.50, 0.60), smoothstep(4.0, 4.6, d) * (1.0 - smoothstep(5.0, 5.8, d)));
return mix(vec3(1.0), c, exp(-d / 6.0));
}










#ifdef FEAT_CB
vec3 overTower(vec3 c, float thin, float mask, vec3 tower, float back, vec3 glow) {
vec3 b = mix(tower * 0.92, glow, thin * thin * 0.40);
c = mix(c, b, mask * back);
return mix(c, tower, mask * (1.0 - back) * 0.35);
}
#endif


vec3 cloudColor(float den, float lit, float thick, float dayF, float nightF, float sunsetF,
float flash, float gloom, float darkMul, vec3 cloudSun, float alt) {
vec3 ambient, glow, sun, shade, moon, leaden;
float diffuse;
cloudLight(dayF, nightF, sunsetF, cloudSun, alt, ambient, glow, sun, shade, moon, leaden, diffuse);


float litE = lit * (1.0 - diffuse * 0.75);

vec3 c = ambient + glow + sun * (0.42 + 0.45 * litE);

float sh = thick * (0.62 - diffuse * 0.28) * darkMul;
sh *= 0.75 + 0.25 * (1.0 - litE);
c = mix(c, shade, clamp(sh, 0.0, 0.85));

c += moon * (0.3 + 0.4 * litE);






#if defined(FEAT_MOONLIT) || defined(FEAT_IRIDESCENCE)
float through = (1.0 - clamp(thick, 0.0, 1.0) * 0.85) * (1.0 - den * 0.45);
#endif
#ifdef FEAT_MOONLIT
c += vec3(0.80, 0.84, 0.92) * mix(g_corona, vec3(1.0), alt) * g_moonFwd * through;
#endif









#ifdef FEAT_IRIDESCENCE
float iriW = clamp(min(0.6 + 0.8 * alt, 2.0 - 2.0 * alt), 0.0, 1.0);
float sunFwd = g_sunFwd * iriW * (1.0 - gloom);
if (sunFwd > 0.0) {

float fringe = smoothstep(0.04, 0.30, den) * (1.0 - smoothstep(0.55, 0.95, den))
* (1.0 - clamp(thick, 0.0, 1.0) * 0.6);


float phase = g_sunLimb * 1.5 + (1.0 - den) * 3.4 + thick * 0.8;
float dEff = 1.5 + 4.2 * abs(fract(phase) * 2.0 - 1.0);
vec3 iri = corona(dEff / 57.2958);

iri = mix(g_sunCorona, iri, smoothstep(0.015, 0.05, g_sunLimb));





vec3 tint = iri / max(dot(iri, vec3(0.30, 0.59, 0.11)), 0.1);
tint = max(mix(vec3(1.0), tint, 2.2), 0.0);
float amt = clamp(sunFwd * fringe * through * 1.7, 0.0, 0.85);
c = mix(c, cloudSun * 0.94 * tint, amt);
}
#endif

float rim = den * (1.0 - den) * 4.0 * max(litE, 0.0) * (1.0 - diffuse);
c += cloudSun * rim * 0.35 * max(dayF, sunsetF * 0.5);

c = mix(c, leaden, gloom * 0.85);

c += flash * vec3(0.75, 0.8, 1.0) * (0.35 + den * 0.65);
return c;
}







vec3 skyBase(vec3 rd, float el, float h, vec3 sunDir, float sunEl,
float dayF, float sunsetF, inout float wide) {





vec3 dayZen  = vec3(0.10, 0.34, 0.74);
vec3 dayHor  = vec3(0.66, 0.83, 0.96);
vec3 nightZen = vec3(0.010, 0.018, 0.048);
vec3 nightHor = vec3(0.045, 0.065, 0.115);
vec3 zen = mix(nightZen, dayZen, dayF);
vec3 hor = mix(nightHor, dayHor, dayF);




vec3 disp = mix(hor, zen, 1.0 - exp(-max(el, 0.0) * 2.6));











float towardSun = clamp(dot(normalize(vec3(rd.x, 0.0, rd.z) + 1e-5),
normalize(vec3(sunDir.x, 0.0, sunDir.z) + 1e-5)), -1.0, 1.0);




float side = 0.22 * u_sunset.y + (1.0 - 0.22 * u_sunset.y) * smoothstep(-0.55, 0.85, towardSun);


float warmth = smoothstep(0.25, 0.03, sunEl) * smoothstep(-0.16, -0.05, sunEl);
if (warmth > 0.001) {

float bandTop = 0.22 + 0.30 * smoothstep(0.10, -0.03, sunEl) - 0.34 * smoothstep(-0.05, -0.15, sunEl);

bandTop *= 0.75 + 0.25 * u_sunset.x;
float y = h / max(bandTop, 0.05);
vec3 red = vec3(1.0, 0.36, 0.14), orange = vec3(1.0, 0.58, 0.22), yellow = vec3(1.0, 0.86, 0.50);
vec3 warmCol = y < 0.35 ? mix(red, orange, y / 0.35) : mix(orange, yellow, min((y - 0.35) / 0.65, 1.0));

warmCol = mix(warmCol, warmCol * vec3(1.0, 0.72, 0.55), smoothstep(0.03, -0.08, sunEl) * 0.6);
warmCol = mix(warmCol, warmCol * vec3(1.0, 0.70, 0.55), clamp(u_sunset.x - 1.0, 0.0, 1.0) * 0.6);

warmCol = mix(mix(warmCol, vec3(0.95, 0.62, 0.62), 0.5), warmCol, smoothstep(-0.3, 0.6, towardSun));
float wedge = (1.0 - smoothstep(0.45, 1.0, y)) * side * warmth;
disp = mix(disp, warmCol, min(wedge * 0.85 * u_sunset.x, 1.0));


vec3 mauve = vec3(0.60, 0.42, 0.62);
float band = smoothstep(0.6, 1.05, y) * (1.0 - smoothstep(1.3, 2.0, y)) * warmth;
disp = mix(disp, mauve, min(band * (0.12 * u_sunset.y + 0.18 * side), 1.0));
wide = max(wide, wedge * 0.5);
}










float twi = smoothstep(0.04, -0.01, sunEl) * smoothstep(-0.14, -0.06, sunEl);
float away = smoothstep(0.45, -0.55, towardSun);
float amt = twi * away;
if (amt > 0.001) {
float edge = max(-sunEl, 0.0) * max(-towardSun, 0.0);


float shadow = smoothstep(edge + 0.035, edge - 0.025, rd.y);
disp *= mix(vec3(1.0), vec3(0.72, 0.78, 0.94), shadow * amt * 0.8);


float c = edge + 0.04;
float d = (rd.y - c) / (rd.y > c ? 0.085 : 0.035);
float belt = exp(-d * d) * smoothstep(-0.02, 0.01, rd.y);

vec3 rose = mix(vec3(0.60, 0.34, 0.42), vec3(0.98, 0.62, 0.64), smoothstep(-0.08, 0.0, sunEl));
disp = mix(disp, rose, belt * amt * 0.36);
wide = max(wide, belt * amt * 0.36 * 0.5);
}
return disp;
}


vec3 skyWeather(vec3 disp, float dayF, float gloom) {

float overcastSky = smoothstep(0.5, 0.95, u_cover);
disp = mix(disp, mix(vec3(0.050, 0.055, 0.070), vec3(0.70, 0.73, 0.76), dayF), overcastSky * 0.85);

disp = mix(disp, vec3(0.16, 0.18, 0.21) * (0.25 + 0.75 * dayF), gloom * 0.75);
return disp;
}

#ifdef FEAT_SEA




vec2 waveSlope(vec2 p, vec2 k, float a, float w, float t) {
return a * k * cos(dot(k, p) - w * t);
}


vec3 waveSlopeHeight(vec2 p, vec2 k, float a, float w, float t) {
float ph = dot(k, p) - w * t;
return vec3(a * k * cos(ph), a * sin(ph));
}
#endif















#ifdef CLOUD_SPLIT
#define OVER(col, a) { float a_ = (a); cC = mix(cC, (col), a_); cT *= 1.0 - a_; }
#define CLOUD_STACK (u_cloudMode < 1.5)
#define SKY_LIGHT (u_cloudMode < 0.5 || u_cloudMode > 1.5)
#else
#define OVER(col, a) disp = mix(disp, (col), (a))
#define CLOUD_STACK true
#define SKY_LIGHT true
#endif

















#if defined(CACHE_BUILD) && defined(CACHE_MOTION)
#define OVERM(col, a, v) { float a_ = (a); cC = mix(cC, (col), a_); cT *= 1.0 - a_; vec2 v_ = (v); float k_ = (1.0 - a_) * (1.0 - a_), s_ = a_ * a_ / (0.25 + dot(v_, v_)); mvP = mvP * k_ + v_ * s_; mvW = mvW * k_ + s_; }


#define MV_PLANE(alt, k) (vec2(1.0, 0.15) * ((k) / (alt)))


#define MV_STRAT(alt, k) ((vec2(1.0, 0.15) * (k) + vec2(0.15 * u_evoPerWind, 0.0)) / (alt))



#define MV_AZ(r) ((r) * vec2(rd.z, -rd.x) / rdY)

#define MV_WOB(alt) (u_wind * 0.1 * vec2(cos(u_windOff * 10.0 + rd.y * 8.0), -0.74 * sin(u_windOff * 7.4 + rd.x * 6.0)) / (alt))
#else
#define OVERM(col, a, v) OVER(col, a)
#endif

#ifdef CLOUD_CACHE


vec2 mapAngles(vec4 map, vec3 d) {
float a = atan(d.x, d.z) - map.x;
a -= 6.2831853 * floor(a / 6.2831853 + 0.5);
return vec2(a, asin(clamp(d.y, -1.0, 1.0)));
}
vec2 mapUV(vec4 map, vec2 ae) {
return vec2(0.5 + ae.x / map.z, (ae.y - map.y) / map.w);
}


vec4 cacheFetchStill(vec3 d) {
vec4 k0 = CLOUD_FETCH(mapUV(u_map0, mapAngles(u_map0, d)));
vec4 k1 = CLOUD_FETCH2(mapUV(u_map1, mapAngles(u_map1, d)));
return mix(k0, k1, u_mapMix);
}
#ifdef CACHE_MOTION






vec3 cacheShift(vec3 d, vec2 v, float dw) {
vec2 X = d.xz / max(d.y, 0.03) + v * dw;
if (d.y > 0.03) return normalize(vec3(X.x, 1.0, X.y));
vec2 h = normalize(X) * length(d.xz);
return vec3(h.x, d.y, h.y);
}










vec4 cacheCubic(sampler2D s, vec2 uv, vec2 texels) {
vec2 pos = uv * texels - 0.5;
vec2 c = floor(pos);
vec2 f = pos - c;
vec2 w0 = f * (-0.5 + f * (1.0 - 0.5 * f));
vec2 w1 = 1.0 + f * f * (-2.5 + 1.5 * f);
vec2 w2 = f * (0.5 + f * (2.0 - 1.5 * f));
vec2 w3 = f * f * (-0.5 + 0.5 * f);
vec2 w12 = w1 + w2;
vec2 t0 = (c - 0.5) / texels, t3 = (c + 2.5) / texels;
vec2 t12 = (c + 0.5 + w2 / w12) / texels;
vec4 r = MAP_FETCH(s, vec2(t12.x, t0.y)) * (w12.x * w0.y)
+ MAP_FETCH(s, vec2(t0.x, t12.y)) * (w0.x * w12.y)
+ MAP_FETCH(s, t12) * (w12.x * w12.y)
+ MAP_FETCH(s, vec2(t3.x, t12.y)) * (w3.x * w12.y)
+ MAP_FETCH(s, vec2(t12.x, t3.y)) * (w12.x * w3.y);
r /= w12.x * (w0.y + w12.y + w3.y) + (w0.x + w3.x) * w12.y;
return vec4(max(r.rgb, 0.0), clamp(r.a, 0.0, 1.0));
}
#endif











vec4 cacheFetch(vec3 d) {
#ifdef CACHE_MOTION












vec2 ae0 = mapAngles(u_map0, d), ae1 = mapAngles(u_map1, d);
vec4 f0 = FLOW_FETCH(mapUV(u_map0, ae0)), f1 = FLOW_FETCH2(mapUV(u_map1, ae1));
vec2 v = (f0.xy + f1.xy) / max(f0.z + f1.z, 1e-3);


vec2 r = MAP_FETCH(u_morph, mapUV(u_map1, ae1)).xy;
ae0 = mapAngles(u_map0, cacheShift(d, v, u_mapWind.x)) + r * u_mapMix;
ae1 = mapAngles(u_map1, cacheShift(d, v, -u_mapWind.y)) - r * (1.0 - u_mapMix);
ae0 = clamp(ae0, u_box0.xz, u_box0.yw);
ae1 = clamp(ae1, u_box1.xz, u_box1.yw);
vec4 k0 = cacheCubic(u_clouds, mapUV(u_map0, ae0), u_mapTexels.xy);
vec4 k1 = cacheCubic(u_clouds2, mapUV(u_map1, ae1), u_mapTexels.zw);
return mix(k0, k1, u_mapMix);
#else
return cacheFetchStill(d);
#endif
}
#endif

#ifdef FEAT_SNOW










vec2 snowFlake(vec2 f, vec2 ch, float want, vec4 k, float drawn) {

vec3 hv = hash32(ch);
float pick = hv.z - (1.0 - want);
if (pick < 0.0) return vec2(0.0);

vec2 q = f - (0.2 + 0.6 * hv.xy);



float size = mix(0.50, 1.0, min(pick / want, 1.0));
float rad0 = min(k.x * size, 0.45 / drawn);
float rad = max(rad0, k.w);

float reach = rad * drawn * 1.13 + 0.08 * k.y;
if (dot(q, q) > reach * reach) return vec2(0.0);

vec3 hs = hash32(ch + 5.3);
if (k.y > 0.0) {

float ph = u_time * (0.9 + 1.5 * hs.x) + hs.y * 6.2832;
q += vec2(sin(ph), 0.35 * cos(ph * 0.73 + hs.z * 6.2832)) * (0.08 * k.y);
}

float th = hs.z * 6.2832 + u_time * (hs.y - 0.5) * 2.6;
vec2 turn = vec2(cos(th), sin(th));
q.y /= drawn;

vec2 qr = vec2(turn.x * q.x + turn.y * q.y, (turn.x * q.y - turn.y * q.x) * (1.0 + 0.5 * hs.x));
float d = length(qr);

float edge = rad * (1.0 + 0.12 * k.y * (qr.x * qr.x * qr.x - 3.0 * qr.x * qr.y * qr.y) / (d * d * d + 1e-7));



float a = smoothstep(edge, edge * k.z * (rad0 / rad), d);


a *= (rad0 * rad0) / (rad * rad) * mix(1.0, 1.0 / drawn, 0.3) * smoothstep(0.0, 0.06, pick);




vec2 e = min(f, 1.0 - f);
a *= smoothstep(0.0, 0.07, min(e.x, e.y));
return vec2(a, a * (0.88 + 0.26 * hs.y));
}







vec2 snowLayer(vec2 g, float n, float run, float kk, float on, vec4 k, float drawn) {
float y = g.y - run;
float row = floor(y);


float x = g.x + hash21(row * 1.37 + kk * 13.0).x * 4.0;
float col = floor(x);
vec2 f = vec2(x - col, y - row);
vec2 ch = vec2(mod(col, n), row) + kk * vec2(37.1, 91.7);
vec2 c = snowFlake(f, ch, min(on, 1.0), k, drawn);

if (on > 1.0) c += snowFlake(f, ch + vec2(19.7, 53.1), on - 1.0, k, drawn);
return c;
}
#endif


void main() {




vec2 p = (gl_FragCoord.xy - u_frame.xy) / u_frame.zw;
float aspect = u_aspect;



float dropAmt = smoothstep(0.05, 0.5, u_rain) * u_lensDrops;
float dropMask = 0.0;
if (dropAmt > 0.001) {
vec2 dg = p * vec2(aspect, 1.0) * 4.0;
vec2 cell = floor(dg);
float rc = hash12(cell);

float cyc = u_time * 0.05 + rc * 9.0;
float phase = fract(cyc);
float active = step(0.6, hash12(cell + floor(cyc) * 0.618));
float life = smoothstep(0.0, 0.04, phase) * smoothstep(0.55, 0.30, phase);
vec2 dpos = vec2(0.25) + 0.5 * vec2(hash12(cell + 11.1), hash12(cell + 23.3));
vec2 dv = fract(dg) - dpos;
float r = 0.05 + hash12(cell + 31.7) * 0.08;
float inside = smoothstep(r, r * 0.6, length(dv));
float str = inside * life * active * dropAmt;
p += dv * str * 2.2;
dropMask = max(dropMask, str);
}


vec3 rd = viewRay(p * 2.0 - 1.0, u_cam.x, u_cam.y, u_cam.z, aspect);
#ifdef CACHE_BUILD



rd = dirFromAngles(u_map0.y + p.y * u_map0.w, u_map0.x + (p.x - 0.5) * u_map0.z);
#endif
float el = asin(clamp(rd.y, -1.0, 1.0));
float h = clamp(el / (PI * 0.5), 0.0, 1.0);


vec3 sunDir = dirFromAngles(u_sun.x, u_sun.y);
float sunEl = sunDir.y;





float dayF = smoothstep(-0.17, 0.14, sunEl);
float nightF = 1.0 - dayF;



float starF = 1.0 - smoothstep(-0.22, -0.08, sunEl);
float sunsetF = smoothstep(0.35, 0.02, abs(sunEl));


float gloom = clamp(max(u_rain, max(u_snow * 0.5, u_wind * 0.7)), 0.0, 1.0);
float churn = clamp(u_wind * 0.9 + u_rain * 0.3, 0.0, 1.0);
#ifdef FEAT_CBVOL


#ifdef CLOUD_SPLIT
if (u_xfade > 0.0 && u_cloudMode < 0.5 && cbXfadeSkip(rd, gloom)) { FRAG_OUT = vec4(0.0); return; }
#else
if (u_xfade > 0.0 && cbXfadeSkip(rd, gloom)) { FRAG_OUT = vec4(0.0); return; }
#endif
#endif












float wide = 0.0;




vec3 disp = skyBase(rd, el, h, sunDir, sunEl, dayF, sunsetF, wide);


vec3 airSky = disp;







float dop = skyPolarization(rd, sunDir);


float polAim = 0.0;
float polCut = 0.0;
#ifdef FEAT_POLARIZER
if (u_pol.x > 0.001) {
vec3 sky = L(disp);



vec3 fwd = dirFromAngles(u_cam.y, u_cam.x);
vec3 camRight = normalize(cross(vec3(0.0, 1.0, 0.0), fwd) + vec3(1e-6, 0.0, 0.0));
vec3 camUp = cross(fwd, camRight);










vec3 e0 = cross(fwd, sunDir);
float e0len = length(e0);
e0 = e0len > 1e-3 ? e0 / e0len : camRight;
polAim = atan(dot(e0, camUp), dot(e0, camRight));
vec3 e = normalize(cross(rd, sunDir) + vec3(1e-6));
float ePhi = atan(dot(e, camUp), dot(e, camRight));

float tr = polarizerTransmission(dop, ePhi, polAim);


polCut = 1.0 - tr / mix(1.0, 0.40, u_pol.w);
sky *= tr;






if (u_pol.z > 0.001) {
float lum = dot(sky, vec3(0.2126, 0.7152, 0.0722));
sky = max(mix(vec3(lum), sky, 1.0 + u_pol.z * max(polCut, 0.0)), 0.0);
}
disp = encodeSrgb(sky);
}
#endif


disp = skyWeather(disp, dayF, gloom);


vec3 sky = L(disp);



bool skyLight = SKY_LIGHT;






if (starF * clamp(1.0 - u_cover * 1.4, 0.0, 1.0) * (1.0 - gloom) > 0.0 && skyLight) {



vec2 sg = starGrid(rd) * 62.0;
vec2 cell = floor(sg);
float sr = hash12(cell);



vec2 off = (vec2(hash12(cell + 7.7), hash12(cell + 3.3)) - 0.5) * 0.84;
float d = length(fract(sg) - 0.5 - off);

float darkness = (9.0 - u_sky.x) / 8.0;






float deep = clamp((6.0 - u_sky.x) / 5.0, 0.0, 1.0);
float mwBulge; float mwRift; float mwGlow; float mwBase;
#ifdef FEAT_DARKSKY
float mwHere = milkyWayBand(rd, u_sky.y, mwBulge, mwRift, mwGlow, mwBase);
#else
float mwHere = 0.0;
mwBulge = 0.0; mwRift = 0.0; mwGlow = 0.0; mwBase = 0.0;
#endif






float mag0 = pow(sr, 8.0);




float cutoff = mix(0.002, 0.93, clamp((u_sky.x - 1.0) / 8.0, 0.0, 1.0));






cutoff *= max(1.0 - 0.93 * mwHere * (0.45 + 0.55 * mwHere), 0.02);



cutoff = min(cutoff * (1.0 + 2.5 * mwRift), 0.93);
float shows = smoothstep(cutoff * 0.75, cutoff * 1.9 + 0.004, mag0);



float m = clamp((mag0 - cutoff) / max(1.0 - cutoff, 0.07), 0.0, 1.0);
float radius = mix(0.030, 0.20, m * m);
float amp = mix(0.05, 1.0, m * m * m);
float star = smoothstep(radius, 0.0, d) * amp * shows * (0.55 + 0.45 * darkness);



star *= (1.0 + 1.0 * mwBase) * (1.0 - 0.70 * mwRift);
float twinkle = 0.8 + 0.2 * sin(u_time * (1.0 + fract(sr * 13.0) * 2.0) + sr * 40.0);
vec3 tint = L(mix(vec3(0.8, 0.88, 1.0), vec3(1.0, 0.93, 0.85), fract(sr * 71.0)));


tint = mix(tint, L(mix(vec3(0.60, 0.76, 1.00), vec3(1.00, 0.78, 0.55),
step(0.5, fract(sr * 71.0)))),
deep * smoothstep(0.70, 0.92, m) * 0.85);


tint *= mix(vec3(1.0), vec3(0.95, 0.72, 0.52), deep * smoothstep(0.30, 0.02, h));





float horizonGate = smoothstep(mix(0.02, -0.02, deep), mix(0.16, 0.05, deep), h);
float vis = star * twinkle * starF
* horizonGate
* clamp(1.0 - u_cover * 1.4, 0.0, 1.0) * (1.0 - gloom);
sky += tint * vis * STAR_LUM;

wide = max(wide, vis * 0.9);



float mwGate = starF * horizonGate
* clamp(1.0 - u_cover * 1.4, 0.0, 1.0) * (1.0 - gloom);
float mw = mwHere * mwGate;








#ifdef FEAT_DARKSKY
if (deep > 0.0) {
vec2 sg2 = starGrid(rd) * 158.0;
vec2 cell2 = floor(sg2);
float sr2 = hash12(cell2 + 19.19);
vec2 off2 = (vec2(hash12(cell2 + 5.1), hash12(cell2 + 9.7)) - 0.5) * 0.88;
float d2 = length(fract(sg2) - 0.5 - off2);
float mag2 = pow(sr2, 6.0);






float reach = deep * (0.16 + 0.46 * clamp(mwBase * 1.2 - 0.10, 0.0, 1.0))
* (1.0 - 0.60 * mwRift);
float c2 = pow(1.0 - 0.88 * reach, 6.0);
float shows2 = smoothstep(c2 * 0.6, c2 * 1.9 + 0.003, mag2);
float m2 = clamp((mag2 - c2) / max(1.0 - c2, 0.2), 0.0, 1.0);




float radius2 = mix(0.15, 0.26, m2);





float amp2 = mix(0.06, 0.42, m2 * m2) * deep
* (1.0 + 1.6 * clamp(mwBase - 0.08, 0.0, 1.2)) * (1.0 - 0.75 * mwRift);
float star2 = smoothstep(radius2, 0.0, d2) * amp2 * shows2;
vec3 tint2 = L(mix(vec3(0.84, 0.89, 1.0), vec3(1.0, 0.93, 0.87), fract(sr2 * 53.0)));
sky += tint2 * star2 * mwGate * STAR_LUM;
wide = max(wide, star2 * mwGate * 0.5);




float band3 = deep * clamp(mwBase * 1.1 - 0.12, 0.0, 1.0) * (1.0 - 0.85 * mwRift);
if (band3 > 0.0) {
vec2 sg3 = starGrid(rd) * 258.0;
vec2 cell3 = floor(sg3);
float sr3 = hash12(cell3 + 41.7);
vec2 off3 = (vec2(hash12(cell3 + 13.1), hash12(cell3 + 27.9)) - 0.5) * 0.86;
float d3 = length(fract(sg3) - 0.5 - off3);
float mag3 = pow(sr3, 4.0);



float c3 = pow(1.0 - 0.40 * min(band3, 1.0), 4.0);
float shows3 = smoothstep(c3 * 0.6, c3 * 1.9 + 0.003, mag3);
float m3 = clamp((mag3 - c3) / max(1.0 - c3, 0.25), 0.0, 1.0);




float star3 = smoothstep(mix(0.22, 0.36, m3), 0.0, d3)
* mix(0.10, 0.25, m3 * m3) * band3 * shows3
* (1.0 - 0.78 * mwRift);
vec3 tint3 = L(mix(vec3(0.86, 0.90, 1.0), vec3(1.0, 0.94, 0.88), fract(sr3 * 37.0)));
sky += tint3 * star3 * mwGate * STAR_LUM;
wide = max(wide, star3 * mwGate * 0.4);
}
}
#endif

#ifdef FEAT_DARKSKY
if (mw > 0.0001) {







vec3 core = vec3(1.00, 0.62, 0.80);
vec3 body = vec3(0.63, 0.54, 0.94);
vec3 edge = vec3(0.38, 0.52, 1.00);
float dens = clamp(mwHere / max(u_sky.y, 1e-4), 0.0, 1.0);
vec3 mwCol = mix(edge, body, smoothstep(0.03, 0.40, dens));
mwCol = mix(mwCol, core, mwBulge * smoothstep(0.20, 0.75, dens));
float wash = clamp((u_sky.x - 2.0) / 5.0, 0.0, 1.0);
mwCol = mix(mwCol, vec3(0.74, 0.75, 0.70), wash * 0.8);


sky += L(mwCol) * mw * (0.30 + 0.70 * dens) * 0.050;


sky += L(mix(core, vec3(0.74, 0.75, 0.70), wash * 0.8)) * mwGlow * mwGate * 0.047;
wide = max(wide, mw * 0.22);
}
#endif

#ifdef FEAT_AURORA



if (u_aurora > 0.001) {
vec3 au = aurora(rd, u_aurora) * mwGate * AURORA_LUM;
sky += au;

wide = max(wide, min(max(max(au.r, au.g), au.b), 1.0) * 0.8);
}
#endif
}








vec3 moonDir = dirFromAngles(u_moon.x, u_moon.y);
float moonUp = smoothstep(-0.03, 0.03, moonDir.y);
float moonVis = moonUp * clamp(1.0 - u_cover * 0.9 - gloom, 0.0, 1.0);





float nightM = nightF * mix(0.3, 1.0, moonUp * u_moon.z);
float moonAng = acos(clamp(dot(rd, moonDir), -1.0, 1.0));






#ifdef FEAT_MOONLIT
float moonLimb = max(moonAng - 0.046, 0.0);
g_moonFwd = moonUp * u_moon.z * nightF
* (exp(-moonLimb / 0.03) * 1.6 + exp(-moonLimb / 0.13) * 0.65 + exp(-moonLimb / 0.40) * 0.12);
g_corona = corona(moonLimb);
#endif




#ifdef FEAT_IRIDESCENCE
float sunLimb = max(acos(clamp(dot(rd, sunDir), -1.0, 1.0)) - u_sunLook.w, 0.0);
g_sunLimb = sunLimb;
g_sunFwd = dayF * smoothstep(-0.02, 0.08, sunEl)
* (exp(-sunLimb / 0.10) + exp(-sunLimb / 0.20) * 0.40)
* smoothstep(0.30, 0.18, sunLimb);
g_sunCorona = corona(sunLimb);
#endif
if (moonVis > 0.0 && skyLight) {
float ang = moonAng;
float moon = smoothstep(0.048, 0.043, ang);
vec3 right = normalize(cross(vec3(0.0, 1.0, 0.0), moonDir) + vec3(1e-6, 0.0, 0.0));
vec3 up = cross(moonDir, right);
float vis = moonVis;






vec2 muv = vec2(dot(rd, right), dot(rd, up)) / 0.048;


float rr = min(dot(muv, muv), 1.0);
float mu = sqrt(1.0 - rr);
vec3 nrm = right * muv.x + up * muv.y - moonDir * mu;
float mu0 = dot(nrm, sunDir);






float phase = u_moon.z / (1.0 - 0.9 * u_moonEclipse);
float ls = max(mu0, 0.0) * 2.0 / max(mu0 + mu, 1e-3);
ls *= 1.0 + 0.5 * smoothstep(0.7, 1.0, phase);
float lit = moon * ls;












float umbra = 0.0, deep = 0.0, penDim = 0.0;
if (u_moonEclipse > 0.0) {
vec2 toShadow = normalize(-vec2(dot(sunDir, right), dot(sunDir, up)) + vec2(1e-7, 0.0));
const float UMBRA_R = 2.7;




float t = pow(max(1.0 - u_moonEclipse, 1e-6), 0.6667) - pow(max(u_moonEclipse, 1e-6), 0.6667);
float edge = -0.0633 + 0.9666 * t + 0.0601 * t * t - 0.35 * smoothstep(0.96, 1.0, u_moonEclipse);
float dist = length(muv - toShadow * (UMBRA_R + edge));
umbra = smoothstep(UMBRA_R + 0.2, UMBRA_R - 0.2, dist);
deep = clamp((UMBRA_R - dist) / 1.8, 0.0, 1.0);
penDim = smoothstep(UMBRA_R + 1.8, UMBRA_R, dist) * smoothstep(0.0, 0.05, u_moonEclipse);
}





float albedo = 1.0;
if (moon > 0.0) {
vec2 q = muv + (fbm4(muv * 2.6 + 3.0) - 0.5) * 0.18;
float m = 0.0;
#define MARE(cx, cy, rx, ry, k) { vec2 e = (q - vec2(cx, cy)) / vec2(rx, ry); m += k * smoothstep(1.25, 0.75, dot(e, e)); }
MARE(-0.55,  0.12, 0.34, 0.44, 0.55)
MARE(-0.24,  0.48, 0.30, 0.22, 0.62)
MARE( 0.22,  0.42, 0.18, 0.17, 0.62)
MARE( 0.42,  0.12, 0.22, 0.20, 0.58)
MARE( 0.62, -0.22, 0.14, 0.21, 0.52)
MARE( 0.45, -0.37, 0.11, 0.11, 0.50)
MARE(-0.30, -0.32, 0.21, 0.15, 0.52)
MARE(-0.52, -0.44, 0.10, 0.10, 0.50)
MARE( 0.76,  0.30, 0.10, 0.13, 0.62)
MARE(-0.10,  0.78, 0.45, 0.07, 0.42)
#undef MARE
m = min(m, 1.0);

float grain = fbm4(muv * 9.0 + 17.0) - 0.5;
float tycho = exp(-dot(muv - vec2(-0.16, -0.72), muv - vec2(-0.16, -0.72)) / 0.0025) * 0.35
+ exp(-dot(muv - vec2(0.36, -0.08), muv - vec2(0.36, -0.08)) / 0.0012) * 0.2;
albedo = mix(1.0, 0.52, m) * (1.0 + grain * 0.22) + tycho;

albedo *= 1.0 + (fbm(muv * 14.0 + 41.0) - 0.5) * 0.5 * smoothstep(0.5, 0.0, mu0);
}










vec3 shine = L(vec3(0.62, 0.68, 0.78)) * albedo * 0.012 * (1.4 - phase) * MOON_LUM;

sky = mix(sky, shine * (1.0 - umbra), moon * smoothstep(0.0, 0.55, vis) * nightF);





float face = 0.42 * mix(0.55, 1.0, nightF);





vec3 copper = mix(vec3(0.70, 0.17, 0.04) * 1.3, vec3(0.50, 0.07, 0.02) * 0.6, deep)
* 0.16 * mix(0.3, 1.0, smoothstep(0.9, 1.0, u_moonEclipse)) * moon;
vec3 faceCol = L(vec3(1.0, 0.97, 0.90)) * lit * (1.0 - 0.4 * penDim);
sky += mix(faceCol, copper, umbra) * albedo * vis * MOON_LUM * face;
lit *= 1.0 - umbra * 0.9;




vec2 litDir = normalize(vec2(dot(sunDir, right), dot(sunDir, up)) + vec2(1e-5, 0.0));
float sideW = 0.5 + 0.5 * dot(muv, litDir) / max(length(muv), 1e-3);
sideW = 0.12 + 0.88 * sideW;
float rim = exp(-max(ang - 0.045, 0.0) * 55.0) * (1.0 - moon) * (0.1 + 0.9 * u_moon.z)
* (1.0 - 0.85 * u_moonEclipse);
sky += L(vec3(1.0, 0.95, 0.87)) * rim * sideW * 0.10 * vis * nightF;

sky += L(vec3(0.45, 0.55, 0.75)) * exp(-max(ang - 0.045, 0.0) * 11.0)
* (1.0 - moon) * 0.025 * vis * u_moon.z * nightF;
wide = max(wide, max(lit * 0.5, rim * sideW * 0.10) * vis * 0.7);
}


float meteorVis = starF * clamp(1.0 - u_cover * 1.2, 0.0, 1.0) * (1.0 - gloom);
if (meteorVis > 0.0 && skyLight) {
vec3 m = meteorStreak(rd, u_time, u_sky.z, u_sky.w, u_radiant);
float mi = max(max(m.r, m.g), m.b);
if (mi > 0.0001) {
float vis = meteorVis;

sky += L(m) * vis * STAR_LUM * 0.85;
wide = max(wide, mi * vis * 0.85);
}
}


float sunVis = smoothstep(-0.06, 0.06, sunEl)
* clamp(1.0 - u_cover * 0.75 - gloom * 0.95, 0.0, 1.0);
float sunAng = acos(clamp(dot(rd, sunDir), -1.0, 1.0));
if (sunVis > 0.0) {
vec3 sunCol = L(mix(vec3(1.0, 0.98, 0.92), vec3(1.05, 0.6, 0.3), sunsetF));


float core = clamp(exp(-sunAng * sunAng * u_sunLook.x) * 2.2, 0.0, 1.0);



float low = smoothstep(0.14, -0.02, sunEl);
vec3 disc = mix(vec3(SUN_LUM), L(vec3(1.0, 0.42, 0.16)) * SUN_LUM * 0.12, low);
sky = mix(sky, disc, core * sunVis);

float halo = exp(-sunAng * 4.0) * u_sunLook.z;
sky += sunCol * halo * 0.22 * sunVis * HALO_LUM;



wide = max(wide, max(core, halo * 0.22) * sunVis * 0.6);
}



sky += L(vec3(0.26, 0.16, 0.09)) * exp(-h * 8.0) * starF
* (0.4 * (u_sky.x - 1.0) / 5.0) * (1.0 - gloom * 0.6);





float agDeep = clamp((6.0 - u_sky.x) / 5.0, 0.0, 1.0);
#ifdef FEAT_DARKSKY
if (agDeep * starF > 0.0 && skyLight) {



float agN = fbm2(vec2(rd.x, rd.z) * 2.5 + 31.0);
sky += L(vec3(0.30, 0.52, 0.38)) * exp(-h * (9.0 + 7.0 * agN)) * starF
* (0.07 * (0.55 + 0.90 * agN) * agDeep)
* clamp(1.0 - u_cover * 1.2, 0.0, 1.0) * (1.0 - gloom);








float zl = smoothstep(-0.16, -0.28, sunEl) * smoothstep(-0.60, -0.40, sunEl);
if (zl > 0.0) {
const vec3 POLE = vec3(0.0, 0.695, 0.719);
vec3 along = normalize(cross(sunDir, POLE) + vec3(1e-6));
if (along.y < 0.0) along = -along;
vec3 off = normalize(cross(sunDir, along));
float u = atan(dot(rd, along), dot(rd, sunDir));
float v = dot(rd, off);
float halfW = 0.40 * (1.0 - clamp(u, 0.0, 1.4) / 1.8);
float cone = exp(-max(u, 0.0) * 1.4) * exp(-v * v / (halfW * halfW)) * smoothstep(0.0, 0.15, u);
sky += L(vec3(0.72, 0.75, 0.86)) * cone * 0.075 * zl * agDeep * starF
* smoothstep(0.0, 0.03, h) * clamp(1.0 - u_cover * 1.2, 0.0, 1.0) * (1.0 - gloom);
}
}
#endif


float flash = 0.0;

float ltCell = floor(u_time * 0.55);
float ltPh = fract(u_time * 0.55);
{
float p1 = hash11(ltCell);
float thresh = mix(1.05, 0.55, u_thunder);
if (p1 > thresh) {
flash = exp(-ltPh * 9.0) * (0.65 + 0.35 * sin(ltPh * 70.0 + p1 * 30.0));
}
}
#ifdef CACHE_BUILD



flash = 0.0;
#endif










disp = encodeSrgb(sky);


float rdY = max(rd.y, 0.03);
float horizonFade = smoothstep(0.0, 0.24, rd.y);
float az = atan(rd.x, rd.z);

vec2 ldir = normalize(sunDir.xz + vec2(1e-4, 1e-4));

vec3 cloudSun = mix(vec3(1.05, 1.0, 0.95), vec3(1.15, 0.50, 0.22), sunsetF * min(u_sunset.x, 1.0));
cloudSun = mix(cloudSun, cloudSun * vec3(1.0, 0.78, 0.62), sunsetF * clamp(u_sunset.x - 1.0, 0.0, 1.0) * 0.6);

cloudSun *= mix(vec3(1.0), vec3(1.0, 0.72, 0.58), smoothstep(0.02, -0.06, sunEl));


const float ALT_HIGH = 3.2;
const float ALT_MID = 1.8;
const float ALT_LOW = 0.95;











const float CU_L = 2.0;
const float CU_ALT = ALT_LOW * 2.5 / CU_L;


const float CU_STR = 1.15;








const float CU_K = 1.0;
const float CU_KF = 2.0;


const float CU_LEAN = 0.35;


const float CU_M = 0.15;


const float CU_W = 0.06;




const float CU_BACK = 1.0;
const float CU_BACK_DAY = 1.3;



const float CU_FR = 0.16;
const float CU_FTAIL = 0.10;
const float CU_FV = 0.36;



bool above = horizonFade > 0.0;
float ramp = 0.08 + 0.14 * (1.0 - rdY);





#ifdef CLOUD_SPLIT
vec3 cC = vec3(0.0);
float cT = 1.0;
#endif
#if defined(CACHE_BUILD) && defined(CACHE_MOTION)

vec2 mvP = vec2(0.0);
float mvW = 0.0;
#endif
bool stack = CLOUD_STACK;



#ifdef FEAT_CLOUD_LAYERS
if (u_high.x > 0.001 && above && stack) {


float f = filament(planeUV(rd, rdY, ALT_HIGH, u_windOff * 0.3) + vec2(u_windOff * 0.14, 0.0));
vec3 col = mix(vec3(1.0), vec3(1.05, 0.62, 0.55), sunsetF);
col = mix(vec3(0.25, 0.30, 0.45), col, max(dayF, sunsetF));
OVERM(col, f * u_high.x * 0.72 * horizonFade * (1.0 - gloom * 0.8), vec2(0.44, 0.045) / ALT_HIGH);
}
#endif
#ifdef FEAT_CONTRAILS






if (u_contrails > 0.001 && above && stack) {
const float SLOT = 240.0;
const float SPEED = 0.06;


vec2 uv = rd.xz / rdY * (ALT_HIGH * 1.1);
vec3 col = mix(vec3(1.0), vec3(1.05, 0.62, 0.55), sunsetF);
col = mix(vec3(0.25, 0.30, 0.45), col, max(dayF, sunsetF));


for (int k = 0; k < 2; k++) {
float tk = u_time + float(k) * SLOT * 0.5;
float slot = floor(tk / SLOT) + float(k) * 977.0;
if (hash11(slot * 3.7) >= u_contrails) continue;


float age = fract(tk / SLOT) * SLOT + 60.0;
float th = hash11(slot * 5.3) * 6.2831853;
vec2 dir = vec2(cos(th), sin(th));
vec2 rel = uv - (vec2(hash11(slot * 7.9), hash11(slot * 9.1)) - 0.5) * 5.0;
float s = dot(rel, dir) + 2.5;
float n = dot(rel, vec2(-dir.y, dir.x));
float head = age * SPEED;
if (s > 0.0 && s < head) {
float since = (head - s) / SPEED;
float w = 0.012 + since * 0.0004;
float body = exp(-n * n / (w * w)) * exp(-since / 150.0);
body *= 0.55 + 0.45 * vnoise(vec2(s * 6.0, slot));
OVERM(col, body * 0.75 * horizonFade * (1.0 - gloom * 0.8), vec2(0.0));
}
}
}
#endif

#ifdef FEAT_CLOUD_LAYERS
if (u_high.y > 0.001 && stack) {

if (above) {
vec2 s = stratiform(planeUV(rd, rdY, ALT_HIGH * 0.5, u_windOff * 0.3), 0.35, 0.0);
vec3 col = mix(vec3(0.86, 0.89, 0.95), vec3(1.02, 0.80, 0.72), sunsetF);




float moonLit = moonVis * u_moon.z * nightF;
vec3 nightCol = vec3(0.22, 0.26, 0.38) * (1.0 + moonLit * (0.9 + 2.4 * exp(-moonAng * 2.2)));
col = mix(nightCol, col, max(dayF, sunsetF * 0.8));
OVERM(col, s.x * u_high.y * 0.45 * (1.0 + moonLit * 0.5) * horizonFade, MV_STRAT(ALT_HIGH * 0.5, 0.3));
}



#ifdef FEAT_HALOS
vec3 halo = iceHalo(rd, el, sunDir, sunAng, sunVis, moonDir, moonAng, moonVis, nightF);
#else
vec3 halo = vec3(0.0);
#endif
float haloAmt = halo.r + halo.g + halo.b;
#ifdef CLOUD_SPLIT



if (haloAmt > 0.0 && u_cloudMode < 0.5) {
disp = disp * cT + cC;
cC = vec3(0.0);
cT = 1.0;
disp = encodeSrgb(L(disp) + halo);
}
#else
if (haloAmt > 0.0) disp = encodeSrgb(L(disp) + halo);
#endif
}
#endif

#ifdef FEAT_CLOUD_LAYERS
if (u_high.z > 0.001 && above && stack) {
vec4 g = flocks(planeUV(rd, rdY, ALT_HIGH * 5.5, u_windOff * 0.3), 3.6, 1.0, 0.16, u_high.z, 3.0, ldir, false, planeFoot(rd, rdY, ALT_HIGH * 5.5));
vec3 col = cloudColor(g.w, g.y, 0.12, dayF, nightM, sunsetF, flash, gloom, 0.5, cloudSun, 1.0);
OVERM(col, g.x * horizonFade, MV_PLANE(ALT_HIGH * 5.5, 0.3));
}
#endif
#ifdef FEAT_PARHELIA


#ifdef CLOUD_SPLIT
if (u_cloudMode < 0.5)
#endif
{
float parheliaT;
vec4 parhelion = parhelia(rd, el, rdY, horizonFade, sunDir, sunVis, cloudSun, gloom, parheliaT);
if (parhelion.a > 0.0) {
#ifdef CLOUD_SPLIT
disp = disp * cT + cC;
cC = vec3(0.0);
cT = 1.0;
#endif
disp = encodeSrgb(mix(L(disp), parhelion.rgb, parhelion.a));
}
}
#endif






#ifdef FEAT_CLOUD_LAYERS
if (u_mid.x > 0.001 && above && stack) {
vec2 uv = planeUV(rd, rdY, ALT_MID * 0.55, u_windOff * 0.6);
vec2 s = stratiform(uv, 0.50, 0.35);

float fleck = smoothstep(0.40, 0.74, fbm4(uv * vec2(2.4, 4.8) + 41.0));
float thick = clamp(s.y * 0.62 + fleck * 0.38, 0.0, 1.0);

vec3 shade  = mix(vec3(0.055, 0.062, 0.078), vec3(0.40, 0.43, 0.51), dayF);
vec3 bright = mix(vec3(0.10, 0.11, 0.14), vec3(0.90, 0.91, 0.92), dayF);
bright = mix(bright, bright * vec3(1.12, 0.92, 0.76), sunsetF * 0.8);
vec3 col = mix(bright, shade, thick);




float through = exp(-sunAng * 1.7) * max(dayF, sunsetF * 0.6);
col += mix(vec3(1.0, 0.98, 0.92), vec3(1.05, 0.72, 0.45), sunsetF)
* through * (1.0 - thick * 0.75) * 0.85;
col += flash * vec3(0.75, 0.80, 1.0) * 0.5;

OVERM(col, s.x * u_mid.x * 0.95 * horizonFade, MV_STRAT(ALT_MID * 0.55, 0.6));
}
#endif



#define ACLOW (dayF * (1.0 - smoothstep(0.12, 0.55, sunEl)))
#define ACSUN mix(vec3(1.0, 0.93, 0.76), cloudSun, sunsetF * 0.35)
#ifdef FEAT_CLOUD_LAYERS
if (u_mid.y > 0.72 && stack && rd.y > -0.06) {
float strip = (1.0 - smoothstep(0.02, 0.26, rd.y)) * mix(0.42, 1.0, exp(-sunAng * 0.75))
* ACLOW * smoothstep(0.72, 0.95, u_mid.y);
if (strip > 0.0) OVER(ACSUN, strip * 0.9);
}
#endif
#ifdef FEAT_CLOUD_LAYERS
if (u_mid.y > 0.001 && above && stack) {
vec2 acUV = planeUV(rd, rdY, ALT_MID * 2.2, u_windOff * 0.6), acFw = planeFoot(rd, rdY, ALT_MID * 2.2);


float sheet = smoothstep(0.72, 0.95, u_mid.y);
vec3 col = vec3(0.0);
float acA = 0.0;
if (sheet < 1.0) {
vec4 g = flocks(acUV, 10.0, 0.85, 0.40, u_mid.y, 2.4, ldir, true, acFw);
col = cloudColor(g.w, g.y, 0.15 + 0.3 * g.z, dayF, nightM, sunsetF, flash, gloom, 0.9, cloudSun, 0.5);
acA = g.x * horizonFade;
}
if (sheet > 0.0) {
vec4 g = acSheet(acUV, acFw, ldir, rd.y);
vec3 sc = cloudColor(g.x, g.y, g.z, dayF, nightM, sunsetF, flash, gloom, 1.3, cloudSun, 0.5);

sc = sc * 0.93 + ACSUN * exp(-sunAng * 1.3) * (1.0 - g.w) * ACLOW * 0.26;

sc = mix(sc, vec3(dot(sc, vec3(0.3333))), 0.45 * g.w);
col = mix(col, sc, sheet);

acA = mix(acA, g.x * smoothstep(0.02, 0.26, rd.y), sheet);
}
OVERM(col, acA, MV_PLANE(ALT_MID * 2.2, 0.6));
}
#endif




#ifdef FEAT_CLOUD_LAYERS
if (LENT_AMOUNT > 0.001 && above && stack && rd.y < 0.42) {
float lentA = 0.0;
vec2 ld = vec2(sin(az + u_windOff * 0.02), cos(az + u_windOff * 0.02));
for (int k = 0; k < 3; k++) {
float fk = float(k);
float base = 0.055 + fk * 0.052 + (vnoise(ld * 1.1 + 70.0 + fk * 9.0) - 0.5) * 0.05;
float n = vnoise(ld * (1.7 + fk * 0.7) + vec2(13.0 + fk * 7.0, u_evo * 0.03)) * 0.72
+ vnoise(ld * (6.0 + fk * 1.7) + vec2(fk * 3.0, 31.0)) * 0.28;
float h = smoothstep(mix(0.60, 0.42, LENT_AMOUNT), 0.82, n) * (0.042 - fk * 0.008);
if (h <= 0.0) continue;
float ragged = (vnoise(ld * 42.0 + fk) - 0.5) * 0.006;
float y = rd.y - base + ragged;
float top = 1.0 - smoothstep(h * 0.62 - 0.002, h * 0.62 + 0.003, y);
float bot = smoothstep(-h * 0.5 - 0.009, -h * 0.5 + 0.004, y);
lentA = max(lentA, top * bot * smoothstep(0.0, 0.010, h));
}
if (lentA > 0.0) {
vec3 lc = cloudColor(lentA, 0.0, 1.0, dayF, nightM, sunsetF, flash, gloom, 1.4, cloudSun, 0.3);
lc = mix(lc, vec3(dot(lc, vec3(0.3333))), 0.5) * 0.92;
OVER(lc, lentA * smoothstep(0.0, 0.25, LENT_AMOUNT) * 0.95);
}
}
#endif

#ifdef FEAT_CLOUD_LAYERS
if (u_mid.z > 0.001 && above && stack) {
vec2 s = stratiform(planeUV(rd, rdY, ALT_MID * 0.30, u_windOff * 0.6), 0.10, 1.0);


vec3 lit = mix(vec3(0.050, 0.055, 0.068), vec3(0.74, 0.75, 0.76), dayF);
lit += vec3(0.12, 0.06, 0.03) * sunsetF;


vec3 col = lit * mix(0.74, mix(0.40, 0.20, u_mid.z), s.y);
col += flash * vec3(0.75, 0.80, 1.0) * 0.6;
OVERM(col, s.x * u_mid.z * 0.99 * horizonFade, MV_STRAT(ALT_MID * 0.30, 0.6));
}
#endif












float cbAmt = u_low.w * (1.0 - gloom * 0.6);


float cbMask = 0.0;


vec3 cbCol = vec3(0.0);
float cbBack = 0.0;


#ifdef FEAT_CB

if (cbAmt > 0.001 && stack
&& cbCanStand(rd, cbScale(u_cbFeat.z), 0.44 + 0.11 * max(u_low.w, 0.30) * (1.0 - gloom * 0.6))) {

float stand = cbLive();








cbAmt = max(u_low.w, 0.30) * (1.0 - gloom * 0.6);
float azw = az + u_windOff * 0.15;
vec2 dirc = vec2(sin(azw), cos(azw));










float cbS = cbScale(u_cbFeat.z);
float ty = sin(clamp(asin(clamp(rd.y, -1.0, 1.0)) * cbS, -1.5707, 1.5707));






vec2 acir = dirc * (0.85 * cbS);









vec2 cyl = dirc * (2.6 * cbS * sqrt((1.0 + rd.y) / max(1.0 - rd.y, 0.045)));






float mass = cbMass(azw);








float massE = cbProfile(azw, 1.0).x;





float env = pow(max(massE - 0.42, 0.0) * 4.6, 1.5);











float ceilN = 0.44 + 0.11 * cbAmt;


float anvilTop = ceilN;
if (mass > 0.20) anvilTop += (fbm4(acir * 1.6 + 11.0) - 0.5) * 0.07;









float rise = env * (1.05 + 1.35 * cbAmt);





float feed = smoothstep(1.7, 2.3, rise) * ANVIL_AMOUNT;
anvilTop = mix(anvilTop, ceilN, feed);











float decay = 0.0, growth = 0.0;







float baseY = 0.12 + 0.06 * smoothstep(0.6, 2.0, rise);


float towerTop = cbShape(cbReach(rise), ceilN);







#ifdef FEAT_BACKLIT
float apart = sunApart(rd, sunDir, mix(0.35, 1.0, smoothstep(0.15, 0.60, sunEl)));
float gateB = backGate(sunDir);
float back = (1.0 - smoothstep(0.26, 0.60, apart)) * gateB;
#else
const float back = 0.0, backT = 0.0, backI = 0.0, side = 0.0;
#endif


















#ifdef FEAT_BACKLIT
float lowS = 1.0 - smoothstep(0.20, 0.55, sunEl);
float backT = (1.0 - smoothstep(mix(0.26, 0.90, lowS), mix(0.60, 1.65, lowS), apart)) * gateB;
float backI = (1.0 - smoothstep(mix(0.26, 0.42, lowS), mix(0.60, 1.10, lowS), apart)) * gateB;
float side = smoothstep(0.24, 0.72, apart) * lowS;
#endif


vec3 rimC = mix(cloudSun, vec3(1.0, 0.86, 0.58), 0.35 * sunsetF);

























float topV = cbShape(cbReach(rise + 0.25), ceilN);
float skirt = smoothstep(0.35, 0.47, mass);
float skGain = 0.20 * (0.6 + 0.4 * cbAmt) * smoothstep(0.02, 0.20, cbAmt);
float headY = topV * 0.5;
float skTop = baseY + skirt * skGain * 0.3;





float cosEl = sqrt(1.0 - min(topV * topV * 0.5, 0.5));
float azT = azw;



float hgt = ty + ty * ty * 0.6;

float capV = anvilTop + 0.01 + 0.05 * smoothstep(anvilTop, anvilTop + 0.25, topV);










#ifdef FEAT_BACKLIT
float auraW = back * exp(-sunAng * 3.0) * stand;
#else
const float auraW = 0.0;
#endif
float hiY = capV + 0.005;
float skMax = baseY + skGain + 0.03;
float overF = max(hiY + 0.6 * hiY * hiY - hgt, (skMax - ty) * 2.5 - 0.03);
bool over = overF <= -0.15 && ty >= skMax && auraW * smoothstep(-0.90, -0.11, overF) <= 0.001;
if (mass > 0.20 && ty > baseY - 0.03 && !over) {




float wob = (vnoise(cyl * 1.3 + vec2(7.1, u_evo * 0.20)) - 0.5) * 0.50
+ (vnoise(cyl * 3.1 + vec2(3.3, 1.9 - u_evo * 0.3)) - 0.5) * 0.50;






azT = azw + wob * 0.08 / (cosEl * cbS) * smoothstep(0.70, 0.40, ty / max(topV, 0.05));
headY = max(turretRow(azT, ${TOWER_TURRETS.toFixed(1)}, 1.0, cosEl, cbS), headY);
skTop = max(baseY + turretRow(azT, ${SKIRT_TURRETS.toFixed(1)}, 2.0, cosEl, cbS), skTop);
}







headY = min(headY, mix(baseY, headY, stand));
float skStood = skTop - baseY;
skTop = min(skTop, mix(baseY, skTop, stand));

float topL = min(topV, mix(baseY, topV, stand));











vec3 anvCol = vec3(0.0);
float anvA = 0.0, anvNear = 1.0;
#ifdef FEAT_CBVOL

float anvSeen = 0.0;
#endif
if (ANVIL_AMOUNT > 0.001 && u_anvilFed > 0.5 && rd.y > 0.0) {
float hor = length(rd.xz);
float tE = rd.y / max(hor, 1e-4);





float D0 = sqrt(1.0 - ceilN * ceilN) / ceilN;
float elC = asin(ceilN) / cbS;
float pS = cos(elC) / (sin(elC) * cbS * D0);
float D = D0 * cbS;
float th0 = 0.16;


float L = D0 * (0.50 + 0.75 * ANVIL_AMOUNT);


if (tE * pS * (D + 0.25 * (1.5 * L + 0.3 + 0.45 * D)) > 0.85) {
vec2 hdir = rd.xz / max(hor, 1e-4);







float und = (vnoise(vec2(azw * 9.0 * cbS, ty * 14.0) + 3.0) - 0.5) * 0.6
+ (vnoise(vec2(azw * 23.0 * cbS, ty * 36.0) + 8.0) - 0.5) * 0.4;
float rX = (0.90 + 0.07 * und) / (tE * pS);











float xD = max(rX - D, 0.0), wD = 0.3 * D;
float rP = rX + 3.0 * (xD < wD ? xD * xD / (2.0 * wD) : xD - 0.5 * wD);
vec2 X = hdir * rP;
float fib = anvilFibre(X);
float orphan;
vec4 pl = anvilPlate(X, tE, D, 1.05 + 1.35 * cbAmt, L, th0, fib, cbS, orphan);
if (pl.x > 0.002) {
float sP = pl.y;
float spread = smoothstep(0.30, 0.95, sP / L);



float billow = fbm4(X * 5.5 + vec2(u_evo * 0.06, 0.0));










float upw = dot(hdir, vec2(0.9889, 0.1483));
float ovh = max(smoothstep(0.95 * D, 0.40 * D, rX),
smoothstep(0.25, 0.85, upw) * smoothstep(1.20 * D, 0.85 * D, rX));
float dens = mix(0.85 + 0.40 * billow, (0.55 + 0.80 * fib) * (0.70 + 0.60 * billow), max(max(spread, orphan), 0.7 * ovh));





float thick = pl.x * pl.z;
float tau = 60.0 * th0 * thick * mix(1.0, thick, 0.6 + 0.4 * ovh) / max(rd.y, 0.15) * dens * mix(1.0, 0.30, ovh);











float sideA = max(1.0 - ovh, 1.0 - smoothstep(0.45, 0.95, rd.y));
tau *= mix(1.0, (0.35 + 1.30 * fib) * (0.55 + 0.45 * billow), sideA * spread)
* mix(1.0, smoothstep(0.0, 0.85, pl.x), sideA);


anvA = (1.0 - exp(-tau)) * smoothstep(0.0, mix(0.30, 0.55, sideA), pl.x) * smoothstep(0.0, 0.08, rd.y);





float beyond = smoothstep(D, D + 1.5 * L, rP);
anvA *= 1.0 - 0.55 * beyond;






float under = smoothstep(mix(-0.45, -0.20, sideA), mix(0.25, 0.10, sideA), pl.w);
float thin = 1.0 - smoothstep(0.15, 0.70, thick);






vec3 ambient, glow, sunL, shade, moon, leaden;
float diffuse;
cloudLight(dayF, nightM, sunsetF, cloudSun, 1.0, ambient, glow, sunL, shade, moon, leaden, diffuse);
float gainA = mix(1.0, 0.82, dayF);
float lz = -dot(sunDir.xz, hdir);

vec3 edgeC = (ambient + glow + sunL * (0.38 + 0.08 * smoothstep(-0.6, 0.6, lz)) + moon * 0.7) * gainA;




edgeC += sunL * sideA * smoothstep(-0.05, 0.35, sunDir.y) * (0.10 + 0.30 * billow) * gainA;







vec3 underC = (mix(ambient + glow, shade, mix(0.55, 0.72, sideA)) + moon * 0.3) * gainA;


underC = mix(underC, edgeC * 0.92, max(thin, exp(-tau * 0.35)) * mix(0.60, 0.40, sideA));


underC += sunL * exp(-tau * 0.5) * smoothstep(-0.1, 0.8, -lz) * 0.30 * gainA;
float lowSun = smoothstep(0.16, -0.02, sunEl);
underC += sunL * lowSun * 0.30;















float mam = smoothstep(0.55, 0.85, ANVIL_AMOUNT) * (1.0 - orphan)
* smoothstep(0.12, 0.35, sP / L) * (1.0 - smoothstep(0.75, 1.0, sP / L))
* smoothstep(0.15, 0.40, thick) * under;
if (mam > 0.001) {



vec4 pk = blobPack(X * 8.0 + vec2(u_evo * 0.05, 31.0), 0.60);




float bulge = sqrt(sqrt(clamp(pk.x, 0.0, 1.0)));
vec3 nP = vec3(pk.y * 0.7, -sqrt(max(1.0 - 0.49 * dot(pk.yz, pk.yz), 0.0)), pk.z * 0.7);
float sunP = (max(dot(nP, sunDir), 0.0) + 0.35 * lowSun) * bulge;
vec3 pouch = underC * mix(0.74, 1.18, bulge * bulge) + sunL * sunP * 0.55;

underC = mix(underC, pouch, mam * smoothstep(0.30, 0.55, billow));
}
anvCol = mix(edgeC, underC, under);


anvCol *= mix(0.86 + 0.28 * billow, mix(0.90 + 0.20 * fib, 0.80 + 0.40 * fib, sideA), spread * (1.0 - 0.8 * mam));







float backA = backI;
if (backA > 0.0) {
float fwd = exp(-sunAng * 5.0);


vec3 dark = (shade * mix(0.80, 0.55, smoothstep(0.30, 0.80, thick)) + moon * 0.3) * gainA;
vec3 rimA = mix(cloudSun, vec3(1.0, 0.86, 0.58), 0.35 * sunsetF);









float thinB = smoothstep(0.05, 0.55, exp(-tau * 0.35));




thinB *= mix(1.0, thinB, side);
vec3 bcol = mix(dark, rimA * (1.25 + 0.9 * fwd) * mix(1.0, 0.60, side), thinB * mix(0.65, 1.0, fwd));
anvCol = mix(anvCol, bcol, backA);




anvA *= mix(1.0, smoothstep(0.30, 0.80, anvA), (1.0 - thinB) * backA);
}
anvCol = mix(anvCol, leaden, gloom * 0.85);
anvCol += flash * vec3(0.75, 0.80, 1.0) * 0.45;


float airA = 1.0 - exp(-(0.35 + 0.40 * u_haze) * 0.12 * (1.0 + 2.0 * beyond) / max(rd.y, 0.02));
anvCol = mix(anvCol, disp, airA);





anvNear = smoothstep(D + 0.03, D - 0.06, rX) * smoothstep(0.06, 0.40, abs(sP));


anvA *= smoothstep(0.20, 0.80, stand);
#ifdef FEAT_CBVOL













anvSeen = 1.0;
OVERM(anvCol, anvA, MV_AZ(0.15));
anvA = 0.0;
#else
OVERM(anvCol, anvA * (1.0 - anvNear), MV_AZ(0.15));
#endif
}
}
}

#ifdef FEAT_CBVOL




if (!over && (headY > baseY || skTop > baseY + 0.004) && ty > baseY - 0.03) {
float near = smoothstep(0.02, 0.24, headY);
float skP = smoothstep(0.025, 0.06, skStood);

float envL = headY + 0.6 * headY * headY - hgt;
if (mass > 0.40 && envL > -0.15) {
float gain0 = 1.05 + 1.35 * cbAmt;
float massP = cbProfile(azw, 0.0).y;
float riseN = pow(max(mass - 0.42, 0.0) * 4.6, 1.5) * gain0;
float riseP = pow(max(massP - 0.42, 0.0) * 4.6, 1.5) * gain0;
float here = smoothstep(0.40, 0.46, mass) * smoothstep(-0.15, -0.10, envL);
float rel = (riseN - riseP) / max(max(riseN, riseP), 0.8);
decay = smoothstep(0.30, 0.65, -rel) * here;
growth = smoothstep(0.08, 0.35, rel) * here;
}

float lobe = max(near, skP) * (1.0 - 0.45 * decay);
float shoot = 0.06 * smoothstep(0.60, 0.70, mass) * smoothstep(0.0, 0.15, headY - anvilTop)
* smoothstep(0.3, 0.7, cbAmt);




















float fp = PX_ANGLE(rd) * cbS;
cbLobeSetup(fp, lobe);
g_cbQ = vec4(baseY, fp, lobe, ty);
float A = cbLobeRest(0.0);
float nT = ${TOWER_TURRETS.toFixed(1)} * cbS, nS = ${SKIRT_TURRETS.toFixed(1)} * cbS;
float aT = mod(azT, 6.2831853) / 6.2831853;




float cTw = aT * nT, cS = aT * nS;
float cellT = 6.2831853 / ${TOWER_TURRETS.toFixed(1)} * cosEl;
float cellS = 6.2831853 / ${SKIRT_TURRETS.toFixed(1)} * cosEl;
float hb = min(topV * 0.5, mix(baseY, topV * 0.5, stand));
float hs = baseY + skirt * skGain * 0.3 * stand;
float bodyD = hb - ty;
vec2 sw = cbSway(ty, 0.0);






float reach = 0.6 * A + 0.0125;





float fUp = bodyD, zLo = bodyD > -reach ? -sqrt(max(bodyD, 0.0) / CBV_BODYZ) - reach : 0.0, zHi = -zLo;






float wU = exp(min(bodyD, 0.30) * 66.7), wSum = wU;
vec2 uS = vec2(0.0, inversesqrt(1.0 + 80.0 * max(bodyD, 0.0))) * wU;


float fA = bodyD;
float wT = fract(cTw - 0.5), wS = fract(cS - 0.5);
for (int j = 0; j < 4; j++) {
vec4 t = cbTurret(floor(cTw - 0.5) + float(j - 1), cTw, nT, 1.0, cellT);
float yk = t.y;
float hv = clamp(0.5 + 0.5 * (capV - yk) / 0.10, 0.0, 1.0);
yk = mix(capV, yk, hv) - 0.05 * hv * (1.0 - hv);
yk = mix(yk, max(yk, anvilTop), feed * smoothstep(anvilTop - 0.20, anvilTop - 0.08, yk));
yk = min(yk, mix(baseY, yk, stand));
vec4 T = vec4(t.x, yk - max(CBV_DOME * yk, t.z / CBV_HEAD), (t.w - 0.5) * CBV_ZT, t.z);
float dx = sw.x - T.x, dy = max(ty - T.y, 0.0) * cbHead(T, 0.0), d2 = dx * dx + dy * dy;
vec3 R = vec3(d2, T.w * (1.0 + CBV_FLARE * cbFlare(T.y - ty)), cbLean(ty, T, 0.0) - sw.y);
if (j == 0) { g_cbT0 = T; g_cbR0 = R; } else if (j == 1) { g_cbT1 = T; g_cbR1 = R; }
else if (j == 2) { g_cbT2 = T; g_cbR2 = R; } else { g_cbT3 = T; g_cbR3 = R; }
fUp = max(fUp, R.y - sqrt(d2));
fA = max(fA, R.y - sqrt(d2) - 0.30 * (j == 0 ? wT : j == 3 ? 1.0 - wT : 0.0));
float re = R.y + reach;
if (re * re > d2) { float h = sqrt(re * re - d2); zLo = min(zLo, R.z - h); zHi = max(zHi, R.z + h); }
wU = exp(min(R.y - sqrt(d2), 0.30) * 66.7);
vec2 uT = vec2(dx, dy) / R.y;
uS += uT / max(length(uT), 1.0) * wU; wSum += wU;
}








g_cbS0 = g_cbS1 = g_cbS2 = g_cbS3 = vec4(0.0, -10.0, 0.0, 0.001);
g_cbK0 = g_cbK1 = g_cbK2 = g_cbK3 = vec3(1.0, -1.0, 0.0);
g_cbSkY = ty < skMax + reach + 0.08 ? skMax + reach + 0.08 : -10.0;
if (g_cbSkY > 0.0) for (int j = 0; j < 4; j++) {
vec4 t = cbTurret(floor(cS - 0.5) + float(j - 1), cS, nS, 2.0, cellS);
float yk = baseY + t.y * stand;
vec4 T = vec4(t.x, yk - max(CBV_DOME * (yk - baseY), t.z / CBV_HEAD), -CBV_ZS + (t.w - 0.5) * CBV_ZT, t.z);
float dx = sw.x - T.x, dy = max(ty - T.y, 0.0) * cbHead(T, baseY), d2 = dx * dx + dy * dy;
vec3 R = vec3(d2, T.w * (1.0 + CBV_FLARE * cbFlare(T.y - ty)), cbLean(ty, T, baseY) - sw.y);
if (j == 0) { g_cbS0 = T; g_cbK0 = R; } else if (j == 1) { g_cbS1 = T; g_cbK1 = R; }
else if (j == 2) { g_cbS2 = T; g_cbK2 = R; } else { g_cbS3 = T; g_cbK3 = R; }
fUp = max(fUp, R.y - sqrt(d2));
fA = max(fA, R.y - sqrt(d2) - 0.30 * (j == 0 ? wS : j == 3 ? 1.0 - wS : 0.0)
- 0.30 * smoothstep(g_cbSkY - 0.06, g_cbSkY, ty));
float re = R.y + reach;
if (re * re > d2) { float h = sqrt(re * re - d2); zLo = min(zLo, R.z - h); zHi = max(zHi, R.z + h); }
wU = exp(min(R.y - sqrt(d2), 0.30) * 66.7);
vec2 uT = vec2(dx, dy) / R.y;
uS += uT / max(length(uT), 1.0) * wU; wSum += wU;
}







float bare = fUp;
fUp = min(fUp + 0.6 * A + 0.0125, ty - baseY);
g_cbP = vec4(hb, anvilTop + shoot, smoothstep(0.0, 0.5, feed), 1.0 / cellT);
g_cbBody = hb - ty;
g_cbN = vec3(dirc.x * cbS, 0.0, dirc.y * cbS);
g_cbTg = vec3(dirc.y, 0.0, -dirc.x);
g_cbRad = vec3(dirc.x, 0.0, dirc.y);
uS /= wSum;
g_cbU = g_cbTg * uS.x + vec3(0.0, uS.y, 0.0);
float ceilR = g_cbP.y - ty;
g_cbY = vec3(ceilR, mix(1.0, smoothstep(0.02, 0.10, ceilR), g_cbP.z), ty - baseY);
g_cbM = g_cbN + vec3(0.0, ty, 0.0);












float edgeN = vnoise(cyl * 2.0 + vec2(3.7, 1.3)) * 0.6 + vnoise(cyl * 4.4 + vec2(11.0, 5.0)) * 0.4;
float upT = smoothstep(0.35, 0.90, (ty - baseY) / max(topV - baseY, 0.02));
float underC = g_cbP.z * smoothstep(0.10, 0.0, anvilTop - ty);
float skW = smoothstep(0.0, 0.03, hs - hb + 0.02) * (1.0 - near);
float sv = clamp(0.30 + 0.35 * (1.0 - upT) + 0.20 * skW + 0.45 * decay - 0.25 * growth
+ 0.30 * underC + (smoothstep(0.30, 0.70, edgeN) - 0.5) * 1.2, 0.0, 1.0);
float wE = fp * (2.6 + 4.0 * sv);






























float fpc = PX_ANGLE(rd) * length(cyl) / sqrt(max(1.0 - rd.y * rd.y, 1e-4));
vec2 wfB = cyl - dirc * (u_evo * 0.026);


vec2 lean = vec2(0.0);
float rec = 0.0, bump = 0.0;
float budW = lobe * (1.0 - smoothstep(0.5, 0.9, gloom));






float bumpS = 0.55 * fp * (1.0 - 0.6 * sv) * budW;
float wF = wE + 51.0 * bumpS;


















float soft = u_cbFeat.w;




float sW = soft * 0.014 * (0.7 + 0.6 * sv) * (1.0 - smoothstep(0.5, 0.9, gloom));
float wEs = wE + 0.4 * sW;


wF += 1.4 * sW;



float fib = 0.5, thin = 0.0;

float m = 0.0, zL = 0.0, zF = 0.0, cF = 0.0, crack = 0.0;
if (fUp > -wF) {































float z = zLo, zp = z, fpv = -1.0, fmax = -1.0, zmax = z;
float gmax = -1.0, gdip = 0.0, zg = z, zpp = z - 0.003, fpp = -1.0;
bool hit = false;
for (int i = 0; i < 28; i++) {
if (z > zHi) break;
float f = cbRayLobes(cbRayBare(z), z);
if (f > fmax) { fmax = f; zmax = z; }
if (f > 0.0) { hit = true; break; }
if (f < fpv && fpv > gmax) {
gmax = fpv; gdip = f;
float d1 = max(zp - zpp, 1e-5), d2 = max(z - zp, 1e-5);
float s1 = (fpv - fpp) / d1, s2 = (f - fpv) / d2;
float cv = (s2 - s1) / (d1 + d2), sl = (s1 * d2 + s2 * d1) / (d1 + d2);
zg = clamp(zp - sl / min(2.0 * cv, -1e-5), zp - d1, zp + d2);
}
gdip = min(gdip, f);
zpp = zp; fpp = fpv;
zp = z; fpv = f;



z += max(-f * 0.6, f > -4.0 * wE ? 0.003 : 0.006 + 0.0006 * float(i));
}




if (!hit && z < zHi && bare > 0.02) { hit = true; zp = z; fpv = -0.001; fmax = 0.0; }
zL = zmax;
if (hit) {





float za = zp, fa = fpv, zb = z, fb = fmax;
for (int j = 0; j < 2; j++) {
float zm = mix(za, zb, clamp(-fa / max(fb - fa, 1e-5), 0.1, 0.9));
float fm = cbRay(zm);
if (fm > 0.0) { zb = zm; fb = fm; } else { za = zm; fa = fm; }
}
zL = mix(za, zb, clamp(-fa / max(fb - fa, 1e-5), 0.0, 1.0));
fmax = 0.0;













if (gmax > -wE) {
float dip = gmax - gdip;
gmax = cbRay(zg);
cF = smoothstep(-wE, 0.0, gmax) * smoothstep(0.0, 0.5 * wE, dip);
zF = zg;
}
}









if (hit || fmax > -wF) {

float kc = log(1.0 / (13.0 * 7.6 * fpc)) * 1.3478;
float kb = max(0.0, ceil(kc - 1.15));
for (int j = 0; j < 2; j++) {
float k = kb + float(j);
float u = kc - k;
float wB = smoothstep(-0.15, 0.15, u) * (1.0 - smoothstep(0.85, 1.15, u)) * budW;
if (wB > 0.0) {
float fq = 7.6 * pow(2.1, k);
float cellPx = 1.0 / (fpc * fq);
vec3 bud = budPackQ(wfB * fq + vec2(k * 37.1 + 5.3, 11.3), max(fpc * fq * 1.6, 0.18 * soft), dirc);
lean += bud.xy * (0.69 * wB);
rec += bud.z * (0.14 * wB);
float q = max(1.0 - sqrt(bud.z), 0.0);
bump += q * q * cellPx * (wB / max(budW, 1e-3));
}
}








float fw = 0.0, fs = 0.0;
float k0 = max(0.0, ceil(log(1.0 / (40.0 * 7.6 * fpc)) * 1.3478));
if (soft * budW > 0.0) for (int j = 0; j < 2; j++) {
float fq = 7.6 * pow(2.1, k0 + 1.0 + float(j));
float c = 1.0 / (fpc * fq);
float w = smoothstep(4.3, 9.07, c) * (1.0 - smoothstep(9.07, 19.05, c));
fs += vnoise(wfB * fq + vec2(23.7 * (k0 + float(j)), 3.1)) * w; fw += w;
}
fib = fw > 0.0 ? fs / fw : 0.5;



lean *= 1.0 - 0.6 * soft;
rec = clamp(rec, 0.0, 1.0);
bump *= bumpS;
}
if (!hit && fmax > -wE - bump - 1.4 * sW) {



zL = gmax >= fmax ? zg : zmax;
fmax = cbRay(zL);
}








float fo = fmax + bump;
fo += (fib - 0.5) * 0.8 * sW * smoothstep(0.0, -0.5 * sW, fo);
thin = smoothstep(0.0, -wE - sW, fo);
m = smoothstep(-wE - sW, 0.0, min(fo, g_cbY.z)) * clamp(1.0 + (fib - 0.5) * 3.0 * thin, 0.0, 1.0);












if (!hit) {
crack = smoothstep(0.003, 0.015, min(mix(bare, min(bare, g_cbY.x), g_cbP.z), g_cbY.z));
m = max(m, crack);
thin *= 1.0 - crack;
}
}


















#ifdef FEAT_BACKLIT
float aura = smoothstep(-0.30, 0.0, min(fA + 0.6 * A + 0.0125, 10.0 * (ty - baseY)))
* smoothstep(0.0, 0.02, max(headY - baseY, skTop - baseY - 0.004)) * (1.0 - m) * auraW;
if (aura > 0.001) {
OVERM(rimC * 1.2, aura * 0.45, MV_AZ(0.15));
}
#endif
if (m > 0.001) {
vec3 P = vec3(0.0, ty, zL);


vec2 hz = normalize(rd.xz + vec2(1e-5, 0.0));
vec3 Ls = vec3(dot(sunDir.xz, vec2(hz.y, -hz.x)), sunDir.y, dot(sunDir.xz, hz));






















vec4 B, F;
vec4 tn = cbNear(zL, Ls, wEs, false, B, F);








float t3 = smoothstep(-0.050, 0.050, cbFinish(B.x + 0.120 * dot(B.yzw, Ls), P + Ls * 0.120, 1.0, 0.050));
float t4 = smoothstep(-0.120, 0.120, cbFinish(cbBare(P + Ls * 0.300), P + Ls * 0.300, 0.0, 0.120));











float behind = bare < 0.07 ? smoothstep(-0.02, 0.04, cbBare(P + vec3(0.0, 0.0, 0.06))) : 1.0;
behind = max(behind, crack);














if (cF > 0.0) {
vec4 B1, F1;
vec4 tf = cbNear(zF, Ls, wEs, true, B1, F1);
tn = mix(tn, tf, cF);
B.yzw = mix(B.yzw, B1.yzw, cF);
F.yzw = mix(F.yzw, F1.yzw, cF);
}


float tau = CBV_SIGL * (tn.x + 0.040 * t3 + 0.080 * t4) * (1.0 - 0.6 * thin);
float ambVis = exp(-CBV_SIGA * (0.07 * tn.y + 0.04 * tn.z) * (1.0 - thin));
float alphaV = 1.0 - exp(-CBV_SIGV * (0.003 + 0.020 * tn.w));





vec3 ambient, glow, sunL, shade, moon, leaden;
float diffuse;
cloudLight(dayF, nightM, sunsetF, cloudSun, 0.3, ambient, glow, sunL, shade, moon, leaden, diffuse);
float gain = mix(1.0, 0.82, dayF);








vec3 sky3 = mix(mix(ambient + glow, shade, 0.6 * (1.0 - dayF)), shade * 0.75, backT);
vec3 deep = shade * mix(0.80, 0.50, backT);
vec3 tcol = mix(deep, sky3, ambVis) + moon * (0.1 + 0.2 * ambVis);










float gl = length(F.yzw);
vec3 nrm = gl > 1e-4 ? -F.yzw / gl : vec3(0.0, 0.0, -1.0);
nrm = normalize(nrm + vec3(dot(lean, vec2(dirc.y, -dirc.x)), dot(lean, dirc), 0.0));







float wrap = smoothstep(-0.55 - 0.25 * soft, 1.05 + 0.10 * soft, dot(normalize(nrm + vec3(0.0, 0.0, -1.0)), Ls));
tcol *= (0.84 + (0.40 - 0.10 * soft) * nrm.y) * (1.0 - 0.5 * (1.0 - 0.5 * soft) * rec);








float cosT = dot(rd, sunDir);
float hgF = 0.64 / pow(1.36 - 1.2 * cosT, 1.5);
float hgB = 0.91 / pow(1.09 + 0.6 * cosT, 1.5);
float ph = mix(hgF, hgB, 0.35) / 0.537;
float Tsun = exp(-tau);


float ms = 0.55 * exp(-(0.12 - 0.04 * soft) * tau) + 0.20 * exp(-0.03 * tau);



float powder = mix(1.0, 0.75 + 0.25 * alphaV, 1.0 - smoothstep(-0.2, 0.6, cosT));













tcol += sunL * (0.48 * Tsun * mix(0.15 + 0.10 * soft, 1.0, wrap) * mix(1.0, ph, 0.25) + ((0.13 + 0.55 * (1.0 - Tsun)) * ms + 0.28 * (1.0 - Tsun) * (0.4 + 0.6 * ambVis)) * (1.0 - 0.35 * rec))
* powder * (1.0 - diffuse * 0.75);








float rimW = (1.0 - smoothstep(-0.01, 0.05, bare)) * (1.0 - behind);

rimW = max(rimW * rimW, thin * (1.0 - behind));
tcol += rimC * min(hgF / 0.40, 8.0) * (0.10 * Tsun * (1.0 - alphaV * 0.85) + 0.10 * rimW * exp(-0.12 * tau))
* (1.0 - diffuse);


tcol *= gain * (1.0 + (fib - 0.5) * 0.18 * soft * (1.0 - thin));








float cloudH = max(max(topL, skTop) - baseY, 0.04);
float depth = 1.0 - smoothstep(baseY, baseY + min(cloudH * 0.30, max((anvilTop - baseY) * 0.35, 0.10)), ty);
depth = mix(depth, 1.0 - smoothstep(baseY, baseY + (skTop + 0.02 - baseY) * 0.6, ty), skW);
vec3 base = (mix(ambient, shade, 0.5) + moon * 0.3) * gain;
tcol = mix(tcol, base, depth * depth * 0.8);


float under = 1.0 - smoothstep(baseY, baseY + min(0.028, cloudH * 0.25), ty);
tcol = mix(tcol, deep * gain * 0.95, under * 0.70);
#ifdef FEAT_BACKLIT











if (backT > 0.0) {


float through = clamp(smoothstep(0.0, 0.10, bare) * (0.62 + depth * 0.35) - (1.0 - ambVis) * 0.30, 0.0, 1.0);
vec3 dark = (shade * mix(0.95, mix(0.55, 0.66, side), through) + moon * 0.3) * gain;
float latL = max(length(Ls.xy), 1e-3);
float toSun = dot(nrm.xy, Ls.xy) / latL;
dark *= mix(0.84, 1.16, smoothstep(-0.45, 0.60, toSun)) * mix(0.72, 1.0, ambVis);
float fwd = exp(-sunAng * 5.0);

float bl = length(B.yzw);
vec3 nB = bl > 1e-4 ? -B.yzw / bl : vec3(0.0, 0.0, -1.0);
float edgeS = dot(normalize(nB.xy + vec2(1e-4, 0.0)), Ls.xy / latL);
float margin = (1.0 - smoothstep(0.0, 0.06, bare)) * (1.0 - behind);
float rimB = (1.0 - smoothstep(-0.01, 0.07, bare)) * (1.0 - behind);

rimB = max(rimB * rimB, thin * (1.0 - behind)) * mix(0.70, 1.0, fwd);
rimB *= mix(0.55, 1.0, smoothstep(-0.45, 0.60, toSun)) * mix(0.70, 1.0, ambVis);
rimB *= mix(1.0, smoothstep(-0.15, 0.70, edgeS), side);
dark += cloudSun * fwd * fwd * 0.25 * (1.0 - through * 0.7);
vec3 bcol = mix(dark, rimC * (1.7 + 0.8 * fwd), rimB);
float facing = max(edgeS, 0.0);








float flank = side * max(smoothstep(0.45, 0.85, smoothstep(-0.32, 0.48, dot(nB, Ls))) * smoothstep(0.10, 0.55, Tsun),
margin * smoothstep(0.05, 0.45, facing));
vec3 litF = (shade * 0.35 + sunL * (0.80 + 0.40 * facing) + moon * 0.3) * gain
* mix(0.62, 1.0, smoothstep(-0.30, 0.70, dot(nrm, Ls))) * (1.0 - 0.6 * rec);
bcol = mix(bcol, litF, flank * (1.0 - rimB));
tcol = mix(tcol, bcol, backT);
}
#endif
tcol = mix(tcol, leaden, gloom * 0.85);
tcol += flash * vec3(0.75, 0.80, 1.0) * 0.55;


vec3 airCol = skyWeather(airSky, dayF, gloom);
#ifdef FEAT_BACKLIT
airCol = mix(airCol, mix(ambient, cloudSun, mix(0.55, 0.30, side)) * gain, backT);
#endif
float far = mix(1.6, 1.0, smoothstep(0.20, 0.60, max(topL, skTop - baseY)));
float airD = mix(pow(cbS, 0.6), 1.0, smoothstep(baseY, ceilN, ty));
float air = 1.0 - exp(-(0.35 + 0.40 * u_haze) * 0.12 * far * airD / max(rd.y, 0.02));
#ifdef FEAT_BACKLIT
air = mix(air, min(air * mix(1.0, 0.55, side), 0.55), backT);
#endif
tcol = mix(tcol, airCol, air);







m *= mix(1.0, alphaV, (0.3 + 0.7 * sv) * (1.0 - smoothstep(0.0, 0.03, bare)) * (1.0 - behind) * step(cF, 0.0));
m *= smoothstep(0.03, 0.35, stand);
cbMask = clamp(m, 0.0, 1.0);
OVERM(tcol, cbMask, MV_AZ(0.15));
cbCol = tcol;
cbBack = backT;
}
}




#ifdef CLOUD_SPLIT
else if (u_xfade > 0.0 && u_cloudMode < 0.5 && anvSeen <= 0.0) { FRAG_OUT = vec4(0.0); return; }
#else
else if (u_xfade > 0.0 && anvSeen <= 0.0) { FRAG_OUT = vec4(0.0); return; }
#endif
#else





if (!over && (headY > baseY || skTop > baseY + 0.004) && ty > baseY - 0.03) {





float near = smoothstep(0.02, 0.24, headY);



float skH = max(skTop - baseY, 1e-3);





float skP = smoothstep(0.025, 0.06, skStood);







bool lobes = near > 0.0 || skP > 0.0 || ty < baseY + 0.04;






vec2 warp = vec2(0.0);



vec3 pMid = vec3(0.0);
vec4 kMid = vec4(0.0, 0.0, 1.0, 0.0);
vec2 dW = vec2(0.0);





float pxA = PX_ANGLE(rd);
float fpc = pxA * length(cyl) / sqrt(max(1.0 - rd.y * rd.y, 1e-4));
const float FOLD = 1.6;



bool flank = near > 0.0 && headY < capV + 0.10;
if (flank) {
warp = vec2(fbm4(cyl * 1.5 + u_evo * 0.30),
fbm4(cyl * 1.5 + 31.0 - u_evo * 0.25));
dW = lobeWobble(cyl + 0.42 * warp);
pMid.x = lobePack((cyl + 0.42 * warp + dW) * 1.55 + 13.0, 0.78, fpc * 1.55 * FOLD, dirc, kMid);
}
float bMid = pMid.x;









if (flank) {
float headB = turretRow(azT + (bMid - 0.60) * 0.06 / (cosEl * cbS), ${TOWER_TURRETS.toFixed(1)}, 1.0, cosEl, cbS);
headY = max(headY, mix(headY, min(headB, mix(baseY, headB, stand)), near));
}








float hv = clamp(0.5 + 0.5 * (capV - headY) / 0.10, 0.0, 1.0);
headY = mix(capV, headY, hv) - 0.05 * hv * (1.0 - hv);


float envT = headY + 0.6 * headY * headY - hgt;


if (mass > 0.40 && envT > -0.15) {
float gain0 = 1.05 + 1.35 * cbAmt;
float massP = cbProfile(azw, 0.0).y;
float riseN = pow(max(mass - 0.42, 0.0) * 4.6, 1.5) * gain0;
float riseP = pow(max(massP - 0.42, 0.0) * 4.6, 1.5) * gain0;
float here = smoothstep(0.40, 0.46, mass) * smoothstep(-0.15, -0.10, envT);







float rel = (riseN - riseP) / max(max(riseN, riseP), 0.8);
decay = smoothstep(0.30, 0.65, -rel) * here;
growth = smoothstep(0.08, 0.35, rel) * here;
}

near *= 1.0 - 0.45 * decay;










float flareA = 0.0;
if (feed > 0.001) {
flareA = feed * smoothstep(anvilTop - 0.20, anvilTop - 0.08, headY);
float headF = mix(headY, max(headY, anvilTop), flareA);
envT = max(envT, headF + 0.6 * headF * headF - hgt);
}
















float shoot = 0.06 * smoothstep(0.60, 0.70, mass) * smoothstep(0.0, 0.15, headY - anvilTop)
* smoothstep(0.3, 0.7, cbAmt);






float ceilT = (anvilTop + shoot - ty) * 3.8;
float hc = clamp(0.5 + 0.5 * (ceilT - envT) / 0.12, 0.0, 1.0);
float capW = smoothstep(0.0, 0.5, feed);
envT = mix(envT, mix(ceilT, envT, hc) - 0.12 * hc * (1.0 - hc), capW);
hc = mix(1.0, hc, capW);
float fieldS = (skTop - ty) * 2.5 - 0.03 - (1.0 - skP) * 0.4;







float fieldU = max(envT, fieldS);
if (fieldU > -0.08 || ty < baseY + 0.60 * skH || auraW * smoothstep(-0.90, -0.11, fieldU) > 0.001) {


















if (lobes && !flank) {
warp = vec2(fbm4(cyl * 1.5 + u_evo * 0.30),
fbm4(cyl * 1.5 + 31.0 - u_evo * 0.25));
dW = lobeWobble(cyl + 0.42 * warp);
pMid.x = lobePack((cyl + 0.42 * warp + dW) * 1.55 + 13.0, 0.78, fpc * 1.55 * FOLD, dirc, kMid);
bMid = pMid.x;
}
vec2 wf = cyl + 0.14 * warp;
vec3 pFine = vec3(0.0), pMicro = vec3(0.0);
vec4 kFine = vec4(0.0, 0.0, 1.0, 0.0), kMicro = vec4(0.0, 0.0, 1.0, 0.0);
float fine = 0.47, wisp = 0.5;
if (lobes) {
pFine.x  = lobePack(wf * 3.60 + 41.0, 0.74, fpc * 3.60 * FOLD, dirc, kFine);



pMicro.x = lobePack(wf * 7.60 + 97.0, 0.72, fpc * 7.60 * FOLD, dirc, kMicro);
fine = fbm(wf * 5.5);



wisp = vnoise(wf * 13.0) * 0.62 + vnoise(wf * 27.0 + 7.0) * 0.38;
}
float bFine = pFine.x, bMicro = pMicro.x;









float field = lobeLayer(envT, (bMid - 0.60) * near, 0.07, 0.05, hc);
float fineN = (bFine - 0.54) * 0.82 + (fine - 0.50) * 0.72;


float fieldM = lobeLayer(field, fineN * 0.75 * near, 0.05, 0.035, hc * 0.5);
field = lobeLayer(field, fineN * near, 0.05, 0.035, hc * 0.5);
field = lobeLayer(field, ((bMicro - 0.51) * 0.48 + (wisp - 0.50) * 0.22) * near, 0.03, 0.02, 0.5);







float yB = ty - 0.03;
float yBr = rd.y - 0.03 / cbS;
vec2 cylB = dirc * (2.6 * cbS * sqrt((1.0 + yBr) / max(1.0 - yBr, 0.045)));
float envB = envT + hgt - (yB + 0.6 * yB * yB);



if (field > envB - 0.01 && field > (envT - 0.12) * 2.0) {
float bMidB = lobesS((cylB + 0.42 * warp + dW) * 1.55 + 13.0, 0.78);
float fieldB = lobeLayer(envB, (bMidB - 0.60) * near, 0.07, 0.05, hc);
field = min(field, fieldB + 0.04);
}





field = max(field, (envT - 0.12) * 2.0);
fieldS = lobeLayer(fieldS, (bMid - 0.60) * skP, 0.08, 0.04, 1.0);
float fieldSM = lobeLayer(fieldS, fineN * 0.75 * skP, 0.05, 0.035, 0.5);
fieldS = lobeLayer(fieldS, fineN * skP, 0.05, 0.035, 0.5);
fieldS = lobeLayer(fieldS, ((bMicro - 0.51) * 0.48 + (wisp - 0.50) * 0.22) * skP, 0.03, 0.02, 0.5);
float skBase = smoothstep(0.60, 0.15, (ty - baseY) / skH) * 0.50 * skP;
fieldS += skBase;

float skW = smoothstep(-0.10, 0.10, fieldS - field);
field = max(field, fieldS);



float baseFray = (wisp - 0.50) * 0.010 + (fine - 0.47) * 0.016;
field = min(field, (ty + baseFray - baseY) * 25.0);









































float upE = smoothstep(0.20, 0.90, (ty - baseY) / max(headY - baseY, 0.02));
float soft = mix(mix(2.0, 1.15, upE), 1.25, skW) * (1.0 - 0.2 * growth) + 1.2 * decay;
float slope = pxA * cbS * max(25.0 * pow(cbS, -0.4) * (0.35 + 0.65 * mix(near, skP, skW)),
25.0 * (1.0 - smoothstep(0.0, 0.04, ty - baseY)));
float widePx = max(0.0016 * min(soft, 2.6) * pow(cbS, 0.4) / pxA, 2.5);
float lo = -0.0275 + 0.0075 * growth - 0.03 * decay;
float bandC = clamp(slope * widePx, 0.0425 - 0.01125 * growth + 0.03 * decay, 0.10 + 0.03 * decay);
float m = smoothstep(lo, lo + bandC, field);












































float fieldSoft = min(max(max(fieldM, (envT - 0.12) * 2.0), fieldSM + skBase), (ty + baseFray - baseY) * 25.0);
float bandW = cbS * max(pxA * 48.0, 0.06);
float teC = (field - lo) / (bandC * 3.0);
float te = max((fieldSoft - lo) / (bandW * 1.6), teC);
float sv = 0.0, fr = 0.5;
if (field > lo && te < 1.5) {
float edgeN = vnoiseHQ(wf * 2.0 + vec2(3.7, 1.3)) * 0.6 + vnoiseHQ(wf * 4.4 + vec2(11.0, 5.0)) * 0.4;


float upT = smoothstep(0.35, 0.90, (ty - baseY) / max(topV - baseY, 0.02));
sv = clamp(0.30 + 0.35 * (1.0 - upT) + 0.20 * skW + 0.45 * decay - 0.25 * growth + 0.30 * (1.0 - hc)
+ (smoothstep(0.30, 0.70, edgeN) - 0.5) * 1.2, 0.0, 1.0);
te = max((fieldSoft - lo) / (bandW * (0.4 + 1.2 * sv)), teC);


float rC = length(cyl);
vec2 fib = dirc * (2.6 * cbS + (rC - 2.6 * cbS) * 1.6) * 22.0 + warp * 0.6;
float frPx = 1.0 / (22.0 * 2.6 * cbS * pxA);
fr = vnoiseHQ(fib + 5.0) * 0.6
+ (vnoiseHQ(fib * 2.3 + 29.0) - 0.5) * 0.4 * smoothstep(2.0, 5.0, frPx / 2.3) + 0.2;
float teF = te - 1.6 * smoothstep(2.5, 6.0, frPx) * smoothstep(0.35, 0.80, fr) * (1.0 - clamp(te, 0.0, 1.0));
m = min(m, mix(1.0, smoothstep(0.0, 1.0, teF), sv));
}


m *= smoothstep(0.03, 0.35, stand);







float depthIn = field * 2.0
+ 1.15 * smoothstep(1.0, 0.60, ty / max(headY, 1e-3)) * smoothstep(-0.05, 0.10, field);




#ifdef FEAT_BACKLIT
float aura = smoothstep(-0.90, -0.11, field) * (1.0 - m) * auraW;
if (aura > 0.001) {
OVERM(rimC * 1.2, aura * 0.45, MV_AZ(0.15));
}
#endif

if (m > 0.001) {










vec2 hz = normalize(rd.xz + vec2(1e-5, 0.0));
float lt = dot(sunDir.xz, vec2(hz.y, -hz.x));
float lu = sunDir.y;
float lz = -dot(sunDir.xz, hz);
float lat = length(vec2(lt, lu));


vec2 tangent = vec2(dirc.y, -dirc.x);

















vec2 lean = kMid.xy * 1.00 + kFine.xy * 0.68 + kMicro.xy * 0.50;



float rec = kMid.z * 0.18 + kFine.z * 0.32 + kMicro.z * 0.28;
for (int k = 0; k < 3; k++) {
float fq = 16.3 * pow(2.1, float(k));
float cellPx = 1.0 / (fpc * fq);
if (cellPx < 3.0) break;
float wB = smoothstep(3.0, 6.0, cellPx);
vec3 bud = budPack(wf * fq + vec2(float(k) * 37.1 + 5.3, 11.3), fpc * fq * FOLD, dirc);
lean += bud.xy * ((0.27 - 0.05 * float(k)) * wB);
rec += bud.z * (0.06 * wB);
}
rec = clamp(rec, 0.0, 1.0);

vec2 nL = vec2(dot(lean, tangent), dot(lean, dirc));



vec2 nLB = vec2(dot(kMid.xy, tangent), dot(kMid.xy, dirc)) * 0.6;

















float dA = 0.22;
float gainR = 1.05 + 1.35 * cbAmt;
float dAs = dA / cbS;
float massW = cbMass(azw - dAs);
float massS = cbMass(azw + dAs);





float yN = cbUnshape(ty, ceilN);
float hgtN = yN + 0.6 * yN * yN;
float yU = yN + 0.10;
float envX = pow(max(mass - 0.42, 0.0) * 4.6, 1.5) * gainR - hgtN - 1.0;
float envE = max(envX, 0.0);
float envW = max(pow(max(massW - 0.42, 0.0) * 4.6, 1.5) * gainR - hgtN - 1.0, 0.0);
float envS = max(pow(max(massS - 0.42, 0.0) * 4.6, 1.5) * gainR - hgtN - 1.0, 0.0);
float envU = max(envE + hgtN - (yU + yU * yU * 0.6), 0.0);
vec2 outN = vec2((envW - envS) / (envW + envS + 0.15),
(envE - envU) / (envE + envU + 0.12));
outN *= min(1.0, 0.95 / max(length(outN), 1e-3));




outN *= smoothstep(-0.50, -0.05, envX);
vec3 nT = vec3(outN, sqrt(max(1.0 - dot(outN, outN), 0.0)));






vec3 n = normalize(vec3(nT.xy * 0.8 + nL, nT.z));
vec3 nB = normalize(vec3(nT.xy * 1.3 + nLB, nT.z));
vec3 sunT = vec3(lt, lu, lz);
float ndl = dot(n, sunT);














float cloudH = max(max(topL, skTop) - baseY, 0.04);
float depth = 1.0 - smoothstep(baseY, baseY + min(cloudH * 0.30, max((anvilTop - baseY) * 0.35, 0.10)), ty);
depth = mix(depth, 1.0 - smoothstep(baseY, baseY + (skTop + 0.02 - baseY) * 0.6, ty), skW);





















vec3 ambient, glow, sunL, shade, moon, leaden;
float diffuse;
cloudLight(dayF, nightM, sunsetF, cloudSun, 0.3, ambient, glow, sunL, shade, moon, leaden, diffuse);
float gain = mix(1.0, 0.90, dayF);
vec3 face = ambient + glow + sunL * 0.42;

vec3 hi = (face + sunL * 0.24 + moon * 0.7) * gain;



vec3 lo = (mix(face, shade, 0.50 * (1.0 - diffuse * 0.45)) + sunL * 0.10 + moon * 0.3) * gain;

vec3 deep = (shade * 0.80 + moon * 0.2) * gain;










float sunVis = smoothstep(-0.55, 1.05, ndl);








float lzL = dot(nT, sunT);
vec2 lxy = sunT.xy - nT.xy * lzL;
vec3 Lp = vec3(lxy.x * tangent + lxy.y * dirc, lzL);
float latL = length(lxy);
float shadow = 0.0;
if (sunVis > 0.0 && latL > 0.05) {
shadow = max(lobeShadow((cyl + 0.42 * warp + dW) * 1.55 + 13.0, 0.78, kMid.w, Lp) * 0.60,
lobeShadow(wf * 3.60 + 41.0, 0.74, kFine.w, Lp) * 0.80);
shadow *= smoothstep(0.05, 0.35, latL) * (1.0 - 0.5 * decay) * (1.0 - 0.7 * side)



* mix(0.35, 1.0, smoothstep(-0.20, 0.40, lzL));
}
sunVis *= 1.0 - 0.85 * shadow;
sunVis = mix(sunVis, 0.62, diffuse * 0.55);




float ao = 1.0 - rec;








lo += sunL * gain * 0.40 * smoothstep(0.30, 0.90, sunDir.y) * smoothstep(0.15, -0.45, lz) * (1.0 - shadow);
vec3 tcol = mix(mix(deep, lo, ao), hi, sunVis * mix(1.0, ao, 0.5));









tcol *= mix(0.90 + 0.34 * n.y, 0.96 + 0.10 * n.y, sunVis);


tcol *= 1.0 + (wisp - 0.5) * 0.08;










vec3 base = (mix(ambient, shade, 0.5) + moon * 0.3) * gain;
tcol = mix(tcol, base, depth * depth * 0.8);


float under = 1.0 - smoothstep(baseY, baseY + min(0.028, cloudH * 0.25), ty + baseFray * 0.5);
tcol = mix(tcol, deep * 0.95, under * 0.70);






float margin = 1.0 - smoothstep(0.0, 0.45, depthIn);
float facing = max(dot(nB.xy, vec2(lt, lu)) / max(lat, 1e-3), 0.0);
float direct = max(dayF, sunsetF * 0.6) * (1.0 - diffuse);
tcol *= 1.0 - margin * facing * sunVis * (1.0 - max(-lz, 0.0)) * 0.18 * direct;
tcol += cloudSun * margin * margin * facing * max(-lz, 0.0) * 0.30 * direct;










if (backT > 0.0) {


float through = smoothstep(0.05, 0.80, depthIn)
* clamp(0.62 - rec * 0.30 + depth * 0.35, 0.0, 1.0);
vec3 dark = (shade * mix(0.95, mix(0.55, 0.66, side), through) + moon * 0.3) * gain;






float toSun = dot(n.xy, vec2(lt, lu)) / max(lat, 1e-3);
dark *= mix(0.84, 1.16, smoothstep(-0.45, 0.60, toSun)) * (1.0 + (wisp - 0.5) * 0.10) * mix(0.72, 1.0, ao);
float fwd = exp(-sunAng * 5.0);






float rimW = 1.0 - smoothstep(0.0, 0.22, mix(envT, field, 0.5));
rimW *= rimW * mix(0.70, 1.0, fwd);




rimW *= mix(0.55, 1.0, smoothstep(-0.45, 0.60, toSun)) * mix(0.70, 1.0, ao);



float edgeS = dot(normalize(nB.xy + vec2(1e-4, 0.0)), vec2(lt, lu) / max(lat, 1e-3));
rimW *= mix(1.0, smoothstep(-0.15, 0.70, edgeS), side);

dark += cloudSun * fwd * fwd * 0.25 * (1.0 - through * 0.7);
vec3 bcol = mix(dark, rimC * (1.7 + 0.8 * fwd), rimW);












float flank = side * max(smoothstep(0.45, 0.85, smoothstep(-0.32, 0.48, dot(nB, sunT))),
margin * smoothstep(0.05, 0.45, facing));
vec3 litF = (shade * 0.35 + sunL * (0.80 + 0.40 * facing) + moon * 0.3) * gain;
bcol = mix(bcol, litF, flank * (1.0 - rimW));
tcol = mix(tcol, bcol, backT);
}



tcol = mix(tcol, leaden, gloom * 0.85);
tcol += flash * vec3(0.75, 0.80, 1.0) * 0.55;
















vec3 airCol = skyWeather(airSky, dayF, gloom);
#ifdef FEAT_BACKLIT
airCol = mix(airCol, mix(ambient, cloudSun, mix(0.55, 0.30, side)) * gain, backT);
#endif
float far = mix(1.6, 1.0, smoothstep(0.20, 0.60, max(topL, skTop - baseY)));






float airD = mix(pow(cbS, 0.6), 1.0, smoothstep(baseY, ceilN, ty));
float air = 1.0 - exp(-(0.35 + 0.40 * u_haze) * 0.12 * far * airD / max(rd.y, 0.02));










#ifdef FEAT_BACKLIT
air = mix(air, min(air * mix(1.0, 0.55, side), 0.55), backT);
#endif








float thinM = (1.0 - smoothstep(0.0, 1.5, te)) * (0.30 + 0.70 * sv) * (0.7 + 0.6 * smoothstep(0.35, 0.80, fr));
air += (1.0 - air) * thinM * 0.15 * (1.0 + smoothstep(1.0, 3.5, cbS));
tcol = mix(tcol, airCol, air);
cbMask = clamp(m, 0.0, 1.0);
OVERM(tcol, cbMask, MV_AZ(0.15));
cbCol = tcol;
cbBack = backT;
}
}
}
#endif

if (anvA > 0.001) {
OVERM(anvCol, anvA * anvNear, MV_AZ(0.15));
cbCol = cbMask > 0.0 ? mix(cbCol, anvCol, anvA * anvNear) : anvCol;
cbBack = max(cbBack, backI);
cbMask = max(cbMask, anvA * anvNear);
}












if (u_cbFeat.y > 0.001 && massE > 0.50) {





float velumY = cbShape(0.30 + 0.18 * cbAmt, ceilN) + (fbm4(dirc * (2.2 * cbS) + 29.0) - 0.47) * 0.05;


float reach = smoothstep(velumY * 0.85, velumY * 1.25, towerTop);
float spread = clamp(max(massE - 0.50, 0.0) * 6.0, 0.0, 1.0) * reach;
if (spread > 0.02) {
float dY = ty - velumY;

vec2 vcyl = dirc * (2.4 * cbS) + vec2(0.0, dY * 26.0);
float vb = blobs(vcyl * 0.9 + 61.0, 0.86);

float vfield = (vb - 0.58) * 1.4 + (spread - 0.42) * 1.7 - abs(dY) * 21.0;
















float v = smoothstep(-0.16, 0.40, vfield) * u_cbFeat.y * (1.0 - decay) * stand
* clamp((spread - 0.02) * 3.6, 0.0, 1.0);
if (v > 0.001) {


vec3 vcol = mix(vec3(0.11, 0.12, 0.15), vec3(0.935, 0.950, 0.970), dayF);
vcol = mix(vcol, vcol * vec3(1.10, 0.88, 0.72), sunsetF * 0.8);
vcol = mix(vcol, vec3(0.21, 0.22, 0.25) * (0.25 + 0.75 * dayF), gloom * 0.85);

vcol *= mix(0.80, 1.05, smoothstep(-0.030, 0.024, dY));

float vFray = vnoise(vcyl * 4.2 + 3.0) * 0.6 + vnoise(vcyl * 9.5 + 11.0) * 0.4 - 0.5;
vcol *= 1.0 + vFray * 0.22;







if (backI > 0.0) {
vec3 ambient, glow, sunL, shade, moon, leaden;
float diffuse;
cloudLight(dayF, nightM, sunsetF, cloudSun, 0.3, ambient, glow, sunL, shade, moon, leaden, diffuse);
vec3 vdark = shade * 0.75 * mix(1.0, 0.82, dayF);
vec3 vback = mix(rimC * mix(1.25, 0.80, side), vdark, max(cbMask, smoothstep(0.20, 0.70, v)));
vcol = mix(vcol, vback * (1.0 + vFray * 0.22), backI);
}
#ifdef FEAT_CBVOL














vcol = mix(vcol, cbCol, cbMask * 0.85);
#endif
OVERM(vcol, v * 0.70 * horizonFade, MV_AZ(0.15));
}
}
}
}
#endif



#ifdef FEAT_CLOUD_LAYERS
if (u_low.y > 0.001 && above && stack) {
vec2 g = granular(planeUV(rd, rdY, ALT_LOW * 1.9, u_windOff * 1.2), 1.22, 0.5, 0.78, ldir);
vec3 col = cloudColor(g.x, g.y, 0.48, dayF, nightM, sunsetF, flash, gloom, 1.05, cloudSun, 0.0);
float scA = g.x * u_low.y * 0.95 * horizonFade;








#ifdef FEAT_CB
if (cbMask > 0.001) {
scA *= 1.0 - cbMask * (1.0 - smoothstep(0.60, 0.97, scA)) * 0.92;
col = overTower(col, 1.0 - g.x, cbMask, cbCol, cbBack, mix(cloudSun, vec3(1.0, 0.86, 0.58), 0.35 * sunsetF));
}
#endif
OVERM(col, scA, MV_PLANE(ALT_LOW * 1.9, 1.2));
}
#endif

#ifdef FEAT_CUMULUS
if (u_low.z > 0.02 && above && stack) {





























vec2 wob = u_wind * 0.01 * vec2(
sin(u_windOff * 10.0 + rd.y * 8.0),
cos(u_windOff * 7.4 + rd.x * 6.0)
);

float edge = 0.88 - u_low.z * 0.52;




edge += 0.12 * smoothstep(0.10, 0.60, u_low.w);




float solid = smoothstep(0.02, 0.30, u_low.z);






float cuRamp = (ramp + 0.14) * 0.6;
float cuSoft = 0.07;





{
vec2 puv = planeUV(rd, rdY, ALT_LOW * 2.5, u_windOff * 0.7);
float patch = fbm2(puv * 0.045 + 61.0) - 0.5;
edge += patch * 0.34 * (1.0 - smoothstep(0.55, 0.9, u_low.z));
}


#ifdef FEAT_CB
vec3 cbGlow = mix(cloudSun, vec3(1.0, 0.86, 0.58), 0.35 * sunsetF);
#endif

vec2 cuStr = vec2(1.0 / CU_STR, 1.0);



float xb = length(rd.xz) / rdY * CU_ALT;
float cuK = min(CU_K, CU_KF / max(xb, 1e-3));
vec2 cuv = (planeUV(rd, rdY, CU_ALT, u_windOff / CU_L) + wob) * cuStr;
vec2 tuv = (planeUV(rd, rdY, CU_ALT * (1.0 + cuK), u_windOff / CU_L) + wob
+ vec2(CU_LEAN * cuK * CU_ALT, 0.0)) * cuStr;




vec2 q0, q1;
float formT, formB;
vec4 dl = cuField(cuv, churn, ldir, edge, edge - CU_M - 0.01, false, q0, formB);
vec4 tl = cuField(tuv, churn, ldir, edge, edge - cuSoft - 0.05, true, q1, formT);
float dlz = max(dl.x, edge - CU_M);




















float f0 = dl.w, f1 = tl.w;
float h0 = dlz - edge;
float hmax = h0, lm = 0.0, lt = 0.0;
for (int k = 1; k < 4; k++) {
float u = float(k) / 3.0;
float lk = cuLump(mix(q0, q1, u));
if (k == 1) lm = lk;
lt = lk;
float hk = mix(mix(f0, f1, u), lk, CU_ENV) - edge - CU_W * u * u;
hmax = max(hmax, hk);
}






float uHit = clamp(-h0 / max(hmax - h0, 0.02), 0.0, 1.0);












float cuDayW = smoothstep(0.30, 0.50, sunEl), cuBack = 0.0, cuBackD = 0.0;
vec3 cuShade = vec3(0.0), cuRim = vec3(0.0);
#ifdef FEAT_BACKLIT
if (hmax > -CU_FR - 0.05) {
float cuApart = sunApart(rd, sunDir, mix(0.5, 1.0, smoothstep(0.15, 0.60, sunEl)));
float cuGate = backGate(sunDir);
cuBack = (1.0 - smoothstep(0.30, mix(CU_BACK, CU_BACK_DAY, cuDayW), cuApart)) * cuGate;
cuBackD = (1.0 - smoothstep(0.70, mix(CU_BACK, CU_BACK_DAY, cuDayW), cuApart)) * cuGate;
}
if (cuBack > 0.0) {
vec3 ambient, glow, sunL, shade, moon, leaden;
float diffuse;
cloudLight(dayF, nightM, sunsetF, cloudSun, 0.0, ambient, glow, sunL, shade, moon, leaden, diffuse);

cuShade = mix(shade, ambient + glow, 0.40) + moon * 0.3;
cuRim = mix(cloudSun, vec3(1.0, 0.86, 0.58), 0.35 * sunsetF) * (1.45 + 0.6 * exp(-sunAng * 5.0));


cuRim = mix(cuRim, cuShade, cbMask);
}
#endif
float den = smoothstep(-cuSoft - 0.01, cuRamp - cuSoft, hmax);



















if (hmax > -CU_FR - 0.05 && den < 0.97 && gloom < 1.0) {
vec2 fp = mix(cuv, tuv, 1.0 / 3.0);
float bend = cuFrayBend(fp);
float fray = cuFray(bend);
if (fray > 0.0) {
float lDown = cuLump(mix(q0, q1, 1.0 / 3.0) - vec2(0.40, 0.06)) - lm;
float env = smoothstep(-CU_FR, 0.02, hmax + CU_FTAIL * max(lDown, 0.0));
if (env > 0.14) {
vec3 fb = cuFibre(fp, planeFoot(rd, rdY, CU_ALT * (1.0 + cuK / 3.0)), bend, env < 0.7);
float rp = 0.70 * (1.0 - smoothstep(0.25, 0.70, env));
float tex = fb.x * mix(1.0, 0.72 + 0.56 * fb.z, rp);
float hold = fb.y * fray * mix(0.55, 1.0, smoothstep(-0.20, 0.12, lDown));
float thin = max(0.97 - den, 0.0) * (1.0 - smoothstep(0.0, 0.16, hmax));
float lo = 0.56 - 0.50 * env;
float veil = max(env * sqrt(env) - 0.05, 0.0) * (0.18 + 0.82 * smoothstep(lo, lo + 0.48, tex))
* CU_FV * mix(0.8, 1.2, cuBack) * hold * (1.0 - gloom);
den = 1.0 - (1.0 - den * mix(1.0, 0.12 + 0.88 * smoothstep(0.08, 0.92, tex), thin * hold)) * (1.0 - veil);
}
}
}







float cuAir = 0.0, cuFadeH = 0.0;
vec3 airCu = vec3(0.0);
if (hmax > -CU_FR - 0.05) {
cuAir = 1.0 - exp(-(0.35 + 0.40 * u_haze) * 0.05 / rdY);
airCu = skyWeather(airSky, dayF, gloom);
cuFadeH = smoothstep(0.03, 0.12, rd.y);
}
if (den > 0.0) {






float cuAz = dot(normalize(rd.xz + vec2(1e-5)), ldir);
float cuSide = (1.0 - smoothstep(0.35, 0.85, sunEl)) * (1.0 - smoothstep(0.15, 0.65, rd.y));

float cuFlank = 1.6 * (1.0 - cuAz * cuAz) * cuSide;
float cuBias = -cuAz * 0.30 * cuSide;
float alpha = den * solid * cuFadeH;
alpha *= 1.0 - cbMask * (1.0 - smoothstep(0.60, 0.97, den)) * 0.92;





alpha *= 1.0 - cbMask * (1.0 - smoothstep(0.08, 0.30, rd.y)) * 0.9;





float undW = cuDayW * backGate(sunDir);
float undF = smoothstep(-0.02 - 0.13 * undW, 0.04 + 0.10 * undW, h0);

float thick = smoothstep(0.0, 0.40, hmax);















float tau = (14.0 * max(hmax + cuSoft, 0.0) + 0.2) * (1.0 + (tl.z - 0.47) * 1.6 * thick);
float cosS = cos(sunAng);
float hg = 0.64 / pow(1.36 - 1.2 * cosS, 1.5);
float fwd = tau * exp(-tau) * hg * backGate(sunDir) * (1.0 - gloom);
float deep = 1.0 - exp(-tau / 2.6);


float wBack = mix(cuBack * cuBack * mix(0.7, 1.0, deep), cuBackD, cuDayW);








float opq = smoothstep(0.25, 0.85, den);
float rel = uHit;


float shadeF = (1.0 - smoothstep(0.12, 0.55, rel)) * mix(0.20, 0.90, thick) * opq
* (1.0 - 0.6 * max(-cuAz, 0.0) * smoothstep(0.05, 0.25, sunEl));

float crease = (1.0 - smoothstep(0.30, 0.50, tl.z)) * smoothstep(0.4, 0.8, rel) * thick;
float tgrad = clamp(tl.y * 3.0, -1.0, 1.0);
float wlit = (tl.y * 1.0 + tgrad * cuFlank * 0.5) * smoothstep(edge - cuSoft - 0.05, edge - cuSoft + 0.02, tl.x) + cuBias + 0.30 - crease * 0.45;
wlit = mix(wlit, -0.35, shadeF);


float thickB = smoothstep(0.10, 0.55, h0) * mix(0.50, 0.90, smoothstep(0.35, 0.75, u_low.z));
float under = smoothstep(0.30, 0.02, sunEl);
float blit = mix(0.30, mix(-0.35, 0.45, under), opq);
float bsh = mix(0.15, 1.0, thickB) * (1.0 - 0.8 * under) * opq;
vec3 c = cloudColor(den, mix(wlit, blit, undF),
mix(shadeF * 0.95 + thick * 0.12 + crease * 0.25, bsh, undF),
dayF, nightM, sunsetF, flash, gloom, 1.0, cloudSun, 0.0);
if (cuBack > 0.0) {





























float dA = 0.0, dB = 0.0;
float dayW = cuDayW;
if (dayW * cuBackD > 0.0) {

float tW = smoothstep(edge - cuSoft - 0.05, edge - cuSoft + 0.02, tl.x);

float cuNear = smoothstep(0.10, 0.40, rdY);
float form = formT * tW;
float low = smoothstep(-0.6, 0.1, lm - lt + form * 0.25);
float foot = low * smoothstep(-0.02, 0.50, hmax + form * 0.06);
float Tc = 0.83 + 0.45 * max(form, form * mix(0.5, 1.0, low)) - 0.14 * thick;
float Tb = mix(0.42, 0.08, smoothstep(0.45, 1.1, lm));
float T = clamp(mix(Tc, Tb, foot * mix(0.55, 1.0, cuNear)), 0.0, 1.0);
float M = mix(0.86, 1.0, T) * deep;

dA = 0.62 * (1.0 - deep) + 0.60 * T * M;
dB = mix(mix(1.0, 0.70, cuNear), 0.52, T) * M;
}
vec3 bc = mix(cuRim * 0.62, cuShade * mix(1.05, 0.88, thick), deep);
bc = mix(bc, cuRim * dA + cuShade * dB, dayW);

c = mix(c, bc, wBack);
}
c += mix(cloudSun, cuRim, cuBack * 0.5) * fwd * 0.22 * max(dayF, sunsetF) * (1.0 - cbMask);
#ifdef FEAT_CB
if (cbMask > 0.001) c = overTower(c, 1.0 - thick, cbMask, cbCol, cbBack, cbGlow);
#endif
c = mix(c, airCu, cuAir);
float hAlt = CU_ALT * (1.0 + uHit * 0.5 * cuK);
OVERM(c, alpha * 0.97, MV_PLANE(hAlt, 1.0 / CU_L) + MV_WOB(hAlt));
}









float fgate = smoothstep(edge - CU_M, edge - 0.07, dlz) * (1.0 - smoothstep(edge - 0.01, edge + 0.08, dlz));
if (fgate > 0.0) {
vec2 fuv = cuv * 2.4 + 51.7;
float fedge = 0.80 - u_low.z * 0.20;
vec3 fl = cloudField(fuv, churn * 1.2, ldir, fedge - cuSoft, cuRamp, fedge - cuSoft - 0.01);
float falpha = fl.x * fgate * solid * cuFadeH * (1.0 - cbMask * 0.6);
if (falpha > 0.0) {

vec3 fc = cloudColor(fl.x, fl.y * 0.6 + 0.2, smoothstep(fedge, fedge + 0.35, fl.z) * 0.4, dayF, nightM, sunsetF, flash, gloom, 1.0, cloudSun, 0.0);
if (cuBack > 0.0) fc = mix(fc, cuRim * mix(1.0, 0.85, fl.x), cuBack);
#ifdef FEAT_CB
if (cbMask > 0.001) fc = overTower(fc, 1.0 - smoothstep(fedge, fedge + 0.30, fl.z), cbMask, cbCol, cbBack, cbGlow);
#endif
fc = mix(fc, airCu, cuAir);
OVERM(fc, falpha * 0.9, MV_PLANE(CU_ALT, 1.0 / CU_L) + MV_WOB(CU_ALT));
}
}
}
#endif

#ifdef FEAT_CLOUD_LAYERS
if (u_low.x > 0.001 && above && stack) {
vec2 s = stratiform(planeUV(rd, rdY, ALT_LOW * 0.5, u_windOff * 1.2), 0.45, 0.45);
vec3 col = cloudColor(0.95, -0.25, 0.60,
dayF, nightM, sunsetF, flash, gloom, 1.2, cloudSun, 0.0) * 0.86;
float lowBias = mix(1.0, 0.40, smoothstep(0.05, 0.55, rd.y));
OVERM(col, s.x * u_low.x * lowBias * 0.95 * horizonFade, MV_STRAT(ALT_LOW * 0.5, 1.2));
}
#endif





float deck = max(u_mid.z, max(u_mid.x, u_low.x));
if (deck > 0.01 && stack) {
vec3 leak = mix(vec3(0.055, 0.058, 0.066), vec3(0.70, 0.70, 0.63), dayF);
leak = mix(leak, vec3(0.86, 0.60, 0.40), sunsetF * 0.7);
float band = smoothstep(0.22, 0.005, rd.y) * smoothstep(-0.02, 0.02, rd.y);
OVERM(leak, band * deck * 0.88, vec2(0.0));
}

#ifdef FEAT_SHAFTS












float shaftRain = max(u_rain, step(0.001, u_thunder) * step(0.05, u_low.w) * 0.5);


float cbSS = cbScale(u_cbFeat.z);
float shTop = max(0.20, sin(min(0.2025 / cbSS, 1.5)));
if (shaftRain > 0.01 && stack && rd.y > -0.01 && rd.y < shTop) {



float lean = 0.10 + 0.40 * u_wind;
float azw = az + u_windOff * 0.15;





float cbP = 0.0, cbBase = 0.12;
#ifdef FEAT_CB
if (u_low.w > 0.001) {
float cbAmtS = max(u_low.w, 0.30) * (1.0 - gloom * 0.6);
float azT = azw - lean * max(sin(0.1304 / cbSS) - rd.y, 0.0);
float massS = cbMass(azT);
float riseS = pow(max(massS - 0.42, 0.0) * 4.6, 1.5) * (1.05 + 1.35 * cbAmtS);


cbP = smoothstep(0.60, 1.40, riseS) * smoothstep(0.05, 0.30, u_low.w);



cbBase = sin(asin(0.12 + 0.06 * smoothstep(0.6, 2.0, riseS)) / cbSS);
}
#endif



float dkP = 0.0;
if (u_mid.z > 0.02 && u_rain > 0.01) {
float azD = azw - lean * max(0.18 - rd.y, 0.0);
float cell = fbm2(vec2(sin(azD), cos(azD)) * 1.45 + vec2(13.0, u_evo * 0.05));
float cut = 0.62 - 0.20 * u_rain;
dkP = smoothstep(cut, cut + 0.18, cell) * smoothstep(0.05, 0.5, u_mid.z)
* smoothstep(0.01, 0.30, u_rain);
}
float pres = max(cbP, dkP);
if (pres > 0.002) {


float base = (cbP * cbBase + dkP * 0.18) / (cbP + dkP);
float t = rd.y / base;

float aS = azw - lean * max(base - rd.y, 0.0);
vec2 gr = shaftGrain(aS, rd.y);
float sheet = smoothstep(0.20, 0.80, gr.x);



float reach = mix(0.45, 1.25, smoothstep(0.10, 0.65, shaftRain));
reach *= 0.70 + 0.35 * sheet + 0.20 * gr.y;
float fall = smoothstep(1.0 - reach, 1.0 - reach + 0.50, t);


float hang = fall * smoothstep(1.12, 0.70, t) * mix(0.65, 1.0, t);


float a = pres * hang * (0.50 + 0.50 * sheet) * (0.70 + 0.30 * smoothstep(0.25, 0.75, gr.y));

a *= smoothstep(-0.01, 0.006, rd.y);



float air = 1.0 - exp(-(0.35 + 0.40 * u_haze) * 0.05 * mix(1.0, pow(cbSS, 0.6), cbP / (cbP + dkP)) / max(rd.y, 0.02));
a *= 1.0 - air * 0.55;
a *= 0.70 + 0.30 * smoothstep(0.05, 0.6, shaftRain);
if (a > 0.002) {




vec3 ambient, glow, sunL, shade, moon, leaden;
float diffuse;
cloudLight(dayF, nightM, sunsetF, cloudSun, 0.0, ambient, glow, sunL, shade, moon, leaden, diffuse);
vec3 col = mix(shade, ambient + glow, 0.15);
col = mix(col, vec3(dot(col, vec3(0.30, 0.59, 0.11))), 0.40);






vec2 hs = normalize(sunDir.xz + vec2(1e-5)), hr = normalize(rd.xz + vec2(1e-5));
float fwd = 0.5 + 0.5 * dot(hs, hr);
float side = (1.0 - diffuse) * (0.40 + 0.60 * fwd * fwd) * (0.80 + 0.40 * gr.y);
col = mix(col, sunL * 1.15 + ambient * 0.10, clamp(side * 1.05, 0.0, 1.0));
col = mix(col, leaden, gloom * 0.80 * (1.0 - side * 0.6));


a *= 1.0 + 0.60 * side * sunsetF;
col += moon * 0.2;
col += flash * vec3(0.75, 0.80, 1.0) * 0.40;
OVERM(col, clamp(a, 0.0, 1.0), MV_AZ(0.15));
}
}
}
#endif








float fband = smoothstep(0.015, 0.075, rd.y) * smoothstep(0.42, 0.10, rd.y);
if (u_mid.z > 0.02 && fband > 0.001 && stack) {
vec2 fuv = planeUV(rd, rdY, ALT_LOW * 0.42, u_windOff * 2.4) + 77.0;
float pedge = 0.90 - u_mid.z * 0.22;
vec3 fr = cloudField(fuv, churn + 0.45, ldir, pedge, ramp * 2.2, pedge - 0.01);
vec3 fcol = mix(vec3(0.030, 0.033, 0.040), vec3(0.26, 0.27, 0.29), dayF);
OVERM(fcol, fr.x * u_mid.z * fband * 0.80, MV_PLANE(ALT_LOW * 0.42, 2.4));
}


#ifdef CLOUD_SPLIT
if (u_cloudMode > 1.5) {



#ifdef FEAT_HALOS
vec3 halo = iceHalo(rd, el, sunDir, sunAng, sunVis, moonDir, moonAng, moonVis, nightF);
if (halo.r + halo.g + halo.b > 0.0) disp = encodeSrgb(L(disp) + halo);
#endif



#ifdef CLOUD_CACHE


vec4 ct = cacheFetch(rd);






ct.rgb += flash * vec3(0.75, 0.80, 1.0) * 0.6 * (1.0 - ct.a);
#else
vec4 ct = CLOUD_FETCH(p);
#endif
cC = ct.rgb;
cT = ct.a;
} else if (u_cloudMode > 0.5) {
FRAG_OUT = vec4(cC, cT);
#if defined(CACHE_BUILD) && defined(CACHE_MOTION)


gl_FragData[1] = vec4(mvP / max(mvW, 1e-6) * (1.0 - cT), 1.0 - cT, 0.0);
#endif
return;
}
disp = disp * cT + cC;
#ifdef FEAT_PARHELIA




if (u_cloudMode > 1.5) {
float parheliaT;
vec4 parhelion = parhelia(rd, el, rdY, horizonFade, sunDir, sunVis, cloudSun, gloom, parheliaT);
if (parhelion.a > 0.0) {
disp = encodeSrgb(mix(L(disp), parhelion.rgb, parhelion.a * min(cT / max(parheliaT, 0.01), 1.0)));
}
}
#endif

#ifdef FEAT_RAYS









if (u_cloudMode > 1.5 && u_rays > 0.001 && sunVis > 0.0) {
vec3 proj = projectDir(sunDir, u_cam.x, u_cam.y, u_cam.z, aspect);
float near = proj.z > 0.0 ? smoothstep(2.4, 1.2, max(abs(proj.x), abs(proj.y))) : 0.0;
if (near > 0.0) {
vec2 sunPos = proj.xy * 0.5 + 0.5;
vec2 dp = sunPos - p;
const int N = 24;
float jitter = fract(52.9829189 * fract(0.06711056 * gl_FragCoord.x + 0.00583715 * gl_FragCoord.y));
float lit = 0.0, wsum = 0.0;
for (int i = 0; i < N; i++) {
float f = (float(i) + jitter) / float(N);
vec2 q = clamp(p + dp * f, 0.0, 1.0);
float wgt = 1.0 - f * 0.5;
#ifdef CLOUD_CACHE
lit += cacheFetchStill(viewRay(q * 2.0 - 1.0, u_cam.x, u_cam.y, u_cam.z, aspect)).a * wgt;
#else
lit += CLOUD_FETCH(q).a * wgt;
#endif
wsum += wgt;
}

float shaft = lit / wsum;
shaft *= shaft;


float glow = exp(-sunAng * 1.5) * near * sunVis * u_rays
* (0.35 + 0.65 * smoothstep(0.6, 0.05, sunDir.y));
vec3 shaftCol = L(mix(vec3(1.0, 0.95, 0.85), vec3(1.05, 0.62, 0.35), sunsetF));
disp = encodeSrgb(L(disp) + shaftCol * shaft * glow * 1.2);
}
}
#endif
#endif

#ifdef FEAT_SCENERY
disp = placedCloud(disp, rd, u_bank0, sunDir, dayF, sunsetF);
disp = placedCloud(disp, rd, u_bank1, sunDir, dayF, sunsetF);
#endif




{
vec3 ground = mix(vec3(0.020, 0.022, 0.028), vec3(0.17, 0.165, 0.150), dayF);
ground = mix(ground, ground * 0.6, gloom * 0.5);
ground += vec3(0.06, 0.03, 0.015) * sunsetF * 0.5;
disp = mix(disp, ground, smoothstep(0.0, -0.05, rd.y) * (1.0 - u_sea.x));
}

#ifdef FEAT_SEA















if (u_sea.x > 0.001 && rd.y < 0.0) {



float dist = 1.0 / max(-rd.y, 1e-3);
vec2 wp = rd.xz * dist;

vec2 wdir = normalize(vec2(1.0, 0.15));
vec2 wperp = vec2(-wdir.y, wdir.x);





float t = u_time;
vec2 slope = vec2(0.0);


float sw = u_sea.y * (1.0 - smoothstep(200.0, 600.0, dist));
if (sw > 0.001) {
slope += waveSlope(wp, (wdir) * 0.157, 0.60 * sw, 0.9802, t);
slope += waveSlope(wp, (wdir * 0.94 + wperp * 0.34) * 0.233, 0.30 * sw, 1.1996, t);
slope += waveSlope(wp, (wdir * 0.88 - wperp * 0.48) * 0.105, 0.50 * sw, 0.8008, t);
}



float ch = (0.35 + 0.65 * u_wind) * (1.0 - smoothstep(20.0, 60.0, dist));



float crest = 0.0;
if (ch > 0.001) {
vec3 c = waveSlopeHeight(wp, (wdir * 0.62 + wperp * 0.78) * 2.09, 0.030 * ch, 3.580, t)
+ waveSlopeHeight(wp, (wdir * 0.71 - wperp * 0.71) * 3.14, 0.018 * ch, 4.390, t)
+ waveSlopeHeight(wp, (wdir * 0.97 + wperp * 0.26) * 1.40, 0.045 * ch, 2.930, t);
slope += c.xy;



float front = max(-dot(c.xy, wdir) / (0.140 * ch), 0.0);
crest = (c.z / (0.093 * ch) + 0.5 * front) / 1.5 * (ch / (0.35 + 0.65 * u_wind));
}
vec3 n = normalize(vec3(-slope.x, 1.0, -slope.y));
vec3 r = reflect(rd, n);


r.y = max(r.y, 0.01);














float shade = 0.0;
if (sunVis > 0.0 && (u_low.z > 0.02 || u_low.y > 0.02)) {

float toPlane = ALT_LOW * 2.5 / 600.0;
vec2 toSun = sunDir.xz / max(sunDir.y, 0.05);


float cuRampS = 0.22;
float sunLit = 1.0;
if (u_low.z > 0.02) {




vec2 x = (wp + toSun * 601.0) * toPlane;
float edgeS = 0.88 - u_low.z * 0.52 + 0.12 * smoothstep(0.10, 0.60, u_low.w);
edgeS += (fbm2((x + vec2(u_windOff * 0.7, u_windOff * 0.105)) * 0.045 + 61.0) - 0.5)
* 0.34 * (1.0 - smoothstep(0.55, 0.9, u_low.z));
vec3 cs = cloudField((x + vec2(u_windOff, u_windOff * 0.15)) / CU_L * vec2(1.0 / CU_STR, 1.0), churn, ldir,
edgeS - 0.07, cuRampS, edgeS - 0.08);
sunLit *= 1.0 - cs.x * smoothstep(0.02, 0.30, u_low.z);
}
if (u_low.y > 0.02) {

vec2 x = (wp + toSun * (600.0 * 1.9 / 2.5 + 1.0)) * toPlane;
sunLit *= 1.0 - granular(x + vec2(u_windOff * 1.2, u_windOff * 0.18), 1.22, 0.5, 0.78, ldir).x
* u_low.y * 0.95;
}


shade = (1.0 - sunLit) * smoothstep(0.0, 0.35, sunVis);
}












float seaFog = 1.0 - exp(-dist * (0.0035 + 0.045 * u_haze));
vec3 rm = normalize(mix(r, vec3(rd.x, 0.0, rd.z), seaFog));
rm.y = max(rm.y, 0.005);
float rel = asin(clamp(rm.y, -1.0, 1.0));
float rh = clamp(rel / (PI * 0.5), 0.0, 1.0);


float wideSea = 0.0;
vec3 mir = L(skyWeather(skyBase(rm, rel, rh, sunDir, sunEl, dayF, sunsetF, wideSea), dayF, gloom));
float clear = 1.0 - seaFog;




if (sunVis > 0.0) {
float ang = acos(clamp(dot(r, sunDir), -1.0, 1.0));
vec3 sunCol = L(mix(vec3(1.0, 0.98, 0.92), vec3(1.05, 0.6, 0.3), sunsetF));
float core = clamp(exp(-ang * ang * u_sunLook.y) * 2.2, 0.0, 1.0);

float lightS = sunVis * clear * (1.0 - shade);
mir = mix(mir, vec3(SUN_LUM), core * lightS);
mir += sunCol * (exp(-ang * 4.0) * u_sunLook.z) * 0.22 * HALO_LUM * lightS;
}

if (moonVis > 0.0) {
float ang = acos(clamp(dot(r, moonDir), -1.0, 1.0));
mir += L(vec3(1.0, 0.96, 0.88)) * (smoothstep(0.075, 0.035, ang) * 0.55 + exp(-ang * 18.0) * 0.12)
* moonVis * u_moon.z * MOON_LUM * clear;
}

mir += L(vec3(0.26, 0.16, 0.09)) * exp(-rh * 8.0) * starF
* (0.4 * (u_sky.x - 1.0) / 5.0) * (1.0 - gloom * 0.6);
#ifdef FEAT_AURORA

if (u_aurora > 0.001) {
mir += aurora(r, u_aurora) * AURORA_LUM * clear * starF
* clamp(1.0 - u_cover * 1.4, 0.0, 1.0) * (1.0 - gloom);
}
#endif
#ifdef FEAT_RAINBOW






if (u_rain > 0.01 && sunVis > 0.0) {
float bAng = acos(clamp(-dot(r, sunDir), -1.0, 1.0));
float bDeg = bAng * 57.2958;
if (bDeg > 25.0 && bDeg < 64.0) {
float bAmt = smoothstep(0.03, 0.25, u_rain) * sqrt(sunVis) * smoothstep(-0.02, 0.06, r.y) * clear;
float along = fbm2(r.xz * 2.2 + vec2(r.y * 3.1, 7.3) + u_evo * 0.04);
bAmt *= smoothstep(0.25, 0.65, along) * mix(1.0, 0.35, smoothstep(0.05, 0.65, r.y));
vec3 bows = bowLight(bDeg);
float bLum = dot(bows, vec3(0.2126, 0.7152, 0.0722));
bows = mix(vec3(bLum), bows, 0.72);
float dark = smoothstep(0.73, 0.76, bAng) * smoothstep(0.90, 0.87, bAng);
mir *= 1.0 - dark * bAmt * 0.12;
mir += bows * bAmt * 0.8;
}
}
#endif



float cosT = clamp(dot(-rd, n), 0.0, 1.0);
float f1 = 1.0 - cosT;
float f2 = f1 * f1;
float fres = 0.02 + 0.98 * f2 * f2 * f1;




float brewster = 1.0 - clamp(abs(cosT - 0.60) / 0.60, 0.0, 1.0);
#ifdef FEAT_POLARIZER
if (u_pol.x > 0.001) mir *= polarizerTransmission(brewster * 0.9, 0.0, polAim);
#endif


vec3 deep = L(mix(vec3(0.010, 0.016, 0.022), vec3(0.030, 0.105, 0.145), dayF));
deep = mix(deep, L(mix(vec3(0.012, 0.014, 0.017), vec3(0.085, 0.095, 0.105), dayF)),
smoothstep(0.5, 0.95, u_cover) * 0.8);
deep = mix(deep, deep * vec3(0.9, 0.85, 0.8), gloom * 0.5);


deep *= mix(vec3(1.0), vec3(0.32, 0.42, 0.60), shade);

vec3 seaLin = mix(deep, mir, fres + (1.0 - fres) * seaFog);














float cov = min(3.84e-6 * pow(33.0 * pow(u_wind, 1.25), 3.41), 0.45);
if (cov > 0.0005) {

const float FLECK = 5.0;
vec2 fp = wp - wdir * (u_windOff * 6.0);
float stretch = mix(1.6, 8.0, smoothstep(0.6, 0.95, u_wind));


vec2 fq = vec2(dot(fp, wdir) / stretch, dot(fp, wperp)) * FLECK + 3.7;
float fn = vnoise(fq) * 0.62 + vnoise(fq * 2.9 + 11.3) * 0.38;





float body = 0.5 * crest + (fn - 0.5);


float th = 0.625 - 0.88 * pow(cov, 0.3);

float cap = smoothstep(th, th + 0.25, body) * (0.7 + 0.3 * smoothstep(th, th + 0.4, body));


float spread = smoothstep(0.02, 0.3, cov);
float strand = 1.0 - smoothstep(0.0, 0.02 + 0.06 * cov, abs(fn - 0.5));
float fleck = max(cap, strand * smoothstep(th - 0.1 - 0.4 * spread, th - 0.05, body)
* (0.25 + 0.35 * spread));



float fpx = dist * dist * u_cam.z / u_frame.w * FLECK;
float foam = mix(fleck, clamp(cov * (1.0 + 1.5 * crest), 0.0, 1.0), smoothstep(0.35, 1.4, fpx));


vec3 foamCol = mix(vec3(0.10, 0.11, 0.13), vec3(0.90, 0.92, 0.94), dayF);
foamCol = mix(foamCol, vec3(0.42, 0.45, 0.49) * (0.25 + 0.75 * dayF), gloom * 0.8);
foamCol *= mix(vec3(1.0), vec3(1.0, 0.86, 0.74), sunsetF * 0.5);
foamCol *= mix(vec3(1.0), vec3(0.58, 0.64, 0.76), shade);
seaLin = mix(seaLin, L(foamCol), foam * clear);
}
disp = mix(disp, encodeSrgb(seaLin), smoothstep(0.0, -0.012, rd.y) * u_sea.x);
}
#endif

#ifdef FEAT_SCENERY
disp = drawLighthouse(disp, rd, dayF, 2.0 * tan(0.5 * u_cam.z) / max(u_frame.w, 1.0));
float lamps = placedLight(rd, u_lamp0, u_sea.x) + placedLight(rd, u_lamp1, u_sea.x);
disp += vec3(1.0, 0.74, 0.41) * lamps;
#endif



















#ifdef FEAT_RAIN
if (u_rain > 0.001) {



float lean = atan(mix(0.06, 1.2, smoothstep(0.3, 1.0, u_wind)));
vec3 from = vec3(sin(lean), cos(lean), 0.0);
float fromY = dot(rd, from);

float rAz = atan(rd.x * from.y - rd.y * from.x, rd.z);
float rEl = asin(clamp(fromY, -1.0, 1.0));
float cosEl = sqrt(max(0.0, 1.0 - fromY * fromY));

float sheet = vnoise(vec2(rAz * 2.6 + u_time * 0.13, rEl * 0.8 + u_time * 0.35));


float low = 1.0 - smoothstep(-0.05, 0.60, rd.y);
float mist = min(u_rain * u_rain * (0.10 + 0.50 * low) * (0.60 + 0.80 * sheet), 0.85);
disp = mix(disp, mix(vec3(0.12, 0.13, 0.16), vec3(0.60, 0.64, 0.70), dayF), mist);

if (u_fall > 0.001) {
float rain = 0.0;



float colsV = 60.0, dropsV = 1.2, speed = 2.6, len = 0.45, wide = 2.2;
float pxA = PX_ANGLE(rd);
for (int i = 0; i < 4; i++) {
float fi = float(i);
float far = fi / 3.0;




float cols = floor(6.2831853 / FALL_REF * colsV);
float gx = rAz / 6.2831853 * cols;
float colId = mod(floor(gx), cols) + fi * 57.0;

vec2 hc = hash21(colId * 1.37 + fi * 91.0);
float cyc = rEl / FALL_REF * dropsV + u_time * speed * (0.8 + 0.4 * hc.x) + hc.y * 13.0;
float drop = fract(cyc);


vec2 hp = hash21(colId * 2.71 + floor(cyc) * 7.31 + fi * 3.1);


float there = step(1.0 - min((0.10 + 0.72 * u_rain) * mix(0.55, 1.0, far), 0.55), hp.x);


there *= step(fract(hc.x * 23.7 + hc.y * 5.1), cosEl);


float colA = 6.2831853 / cols * max(cosEl, 0.3);
float hw = max(wide * (0.86 / 720.0), pxA) * 0.5 / colA;
float x = abs(fract(gx) - 0.5 - (hp.y - 0.5) * (1.0 - 2.0 * hw));
float line = smoothstep(hw, hw * 0.15, x);
float l = len * (0.6 + 0.8 * fract(hp.x * 17.3));

float streak = smoothstep(l, 0.0, drop) * smoothstep(0.0, 0.012, drop);


rain += there * line * streak * mix(0.40, 0.80, far) * (0.35 + 1.0 * fract(hp.y * 31.7))
* mix(1.0, 0.5 + sheet, far);
colsV *= 1.9; dropsV *= 1.6; speed *= 1.28; len *= 0.85; wide *= 0.78;
}




vec3 glint = mix(vec3(0.26, 0.29, 0.36), vec3(0.80, 0.84, 0.90), dayF);
float over = smoothstep(-0.06, 0.06, dot(disp - glint, vec3(0.30, 0.59, 0.11)));
disp = mix(disp, mix(max(glint, disp), disp * 0.84, over), clamp(rain, 0.0, 1.0) * (0.28 + 0.32 * u_rain) * smoothstep(0.0, 0.02, u_rain) * u_fall);
}
}
#endif


























#ifdef FEAT_SNOW
if (u_snow > 0.001) {



vec2 sq = rd.xz / (1.0 + max(rd.y, -0.4));

vec2 gp = sq * 2.0 + vec2(u_time * 0.45, u_time * 0.12);
float airA = vnoise(gp) - 0.5;
float airB = vnoise(gp * 1.13 + vec2(31.7, 11.3)) - 0.5;
float squall = vnoise(sq * 1.3 + vec2(u_time * 0.045 + 5.0, 2.0 - u_time * 0.011));



float low = 1.0 - smoothstep(-0.05, 0.60, rd.y);

float depth = u_snow * (0.30 + 0.45 * u_snow * u_snow + (1.2 + 0.6 * u_snow) * low);
float veil = min(1.0 - exp(-depth * (0.60 + 0.80 * squall)), 0.95);
vec3 whiteout = mix(vec3(0.28, 0.30, 0.34), vec3(0.92, 0.93, 0.95), dayF);
disp = mix(disp, whiteout, veil);

if (u_fall > 0.001) {


float speed = length(u_snowVel);
vec3 vd = u_snowVel / speed;
float along = clamp(dot(rd, vd), -0.9998, 0.9998);
float off = sqrt(1.0 - along * along);
vec2 mp = vec2(atan(rd.x * vd.y - rd.y * vd.x, rd.z),
0.5 * log((1.0 + along) / (1.0 - along))) / 6.2831853;






float lod = 0.5 - 2.4067 * log(off);
float lodI = min(floor(lod), 4.0), lodF = lod - lodI;



float across = speed * pow(off, 0.4);
float drawn = 1.0 + 0.20 * across + 0.90 * max(across - 1.15, 0.0);



vec3 tone = mix(vec3(0.52, 0.55, 0.62), vec3(0.97, 0.98, 1.0), dayF)
* mix(1.0, 0.92, smoothstep(0.02, 0.80, rd.y));






vec2 acc = vec2(0.0);
float cols = 84.0 * pow(1.5152, -lodI);
float vA = 0.34 * pow(0.78, -lodI);

float px = PX_ANGLE(rd) / (6.2831853 * off);

float radius = 0.20 * mix(0.70, 1.0, u_snow);

float fill = (0.08 + 0.90 * u_snow + u_snow * u_snow * u_snow) * mix(1.30, 0.65, u_snow);

float swing = (0.14 + 0.08 * u_wind) / 6.2831853;

float open = smoothstep(0.02, 0.05, off);
for (int i = 0; i < 6; i++) {

float kk = float(i) - lodI;
float at = float(i) + lodF;
float far = clamp((at - 0.5) * 0.2, 0.0, 1.0);
float n = floor(cols + 0.5);
float cellPx = px * n;



float wt = smoothstep(0.0, 0.5, at) * smoothstep(6.0, 5.5, at) * smoothstep(0.26, 0.12, cellPx) * open;
if (wt > 0.0) {


float cs = cos(kk * 1.9), sn = sin(kk * 1.9);
vec2 g = mp * n + kk * vec2(0.37, 0.61)
+ vec2(airA * cs + airB * sn, 0.35 * (airB * cs - airA * sn)) * (swing * vA * n);
float shape = i < 3 ? 1.0 - smoothstep(2.0, 3.0, at) : 0.0;


vec4 k = vec4(radius, shape, mix(0.30, 0.65, far), min(1.1 * cellPx, 0.20));
float on = min(fill * mix(0.22, 1.0, sqrt(far)), 1.0 + smoothstep(2.5, 3.5, at));

wt *= mix(0.95, 0.85, far) * mix(1.0, 0.55 + 0.90 * squall, far);
acc += snowLayer(g, n, u_snowRun * vA * n / 6.2831853, kk, on, k, drawn) * wt;
}
cols *= 1.5152;
vA *= 0.78;
}
float cov = acc.x, lum = acc.y;
vec3 flake = tone * (lum / max(cov, 1e-4));

flake += cloudSun * (0.30 * sunVis * dayF * exp(-sunAng * 2.5));
disp = mix(disp, flake, clamp(cov, 0.0, 1.0) * 0.92 * smoothstep(0.0, 0.06, u_snow) * u_fall);
}
}
#endif


sky = L(disp);


sky += flash * L(vec3(0.85, 0.9, 1.1)) * (0.18 + 0.3 * (1.0 - h)) * FLASH_LUM;



wide = max(wide, clamp(flash * (0.18 + 0.3 * (1.0 - h)), 0.0, 1.0) * 0.7);

#ifdef FEAT_BOLT








if (flash > 0.0 && ltPh < 0.10 && hash11(ltCell * 3.3) > 0.4) {
float azB = hash11(ltCell * 5.9) * 6.2831853;
float top = 0.18 + hash11(ltCell * 7.1) * 0.25;
float dAz = az - azB;
dAz -= 6.2831853 * floor(dAz / 6.2831853 + 0.5);

float wob = (vnoise(vec2(el * 9.0, ltCell)) - 0.5) * 0.12
+ (vnoise(vec2(el * 31.0, ltCell + 7.0)) - 0.5) * 0.04
+ (vnoise(vec2(el * 90.0, ltCell + 13.0)) - 0.5) * 0.015;
float dx = (dAz - wob) * sqrt(max(1.0 - rd.y * rd.y, 0.0));
float span = smoothstep(top + 0.02, top - 0.04, el) * smoothstep(-0.01, 0.02, el);
float core = exp(-dx * dx / 0.000004) * span;
float glow = exp(-abs(dx) * 60.0) * span;

float forkAt = top * (0.35 + 0.4 * hash11(ltCell * 11.3));
float lean = (hash11(ltCell * 2.7) - 0.5) * 2.0;
float fdx = dx - (forkAt - el) * lean;
float below = step(el, forkAt);
float fork = (exp(-fdx * fdx / 0.000003) * 0.8 + exp(-abs(fdx) * 90.0) * 0.5)
* smoothstep(forkAt - 0.14, forkAt - 0.02, el) * below * span;
float strobe = 0.55 + 0.45 * step(0.5, fract(ltPh * 60.0 + ltCell));
vec3 bolt = (L(vec3(0.95, 0.90, 1.0)) * (core + fork)
+ L(vec3(0.55, 0.60, 1.0)) * glow * 0.25) * strobe * FLASH_LUM * 1.5;
sky += bolt;
wide = max(wide, min(core + fork, 1.0) * 0.5);
}
#endif

#ifdef FEAT_RAINBOW








if (u_rain > 0.01 && sunVis > 0.0) {
float ang = acos(clamp(-dot(rd, sunDir), -1.0, 1.0));


float amt = smoothstep(0.03, 0.25, u_rain) * sqrt(sunVis) * smoothstep(-0.02, 0.06, rd.y);
float deg = ang * 57.2958;
if (deg > 25.0 && deg < 64.0) {




float along = fbm2(rd.xz * 2.2 + vec2(rd.y * 3.1, 7.3) + u_evo * 0.04);
amt *= smoothstep(0.25, 0.65, along) * mix(1.0, 0.35, smoothstep(0.05, 0.65, rd.y));
vec3 bows = bowLight(deg);


float lum = dot(bows, vec3(0.2126, 0.7152, 0.0722));
bows = mix(vec3(lum), bows, 0.72);
float dark = smoothstep(0.73, 0.76, ang) * smoothstep(0.90, 0.87, ang);
sky *= 1.0 - dark * amt * 0.12;

sky += bows * amt * 0.8;

float chroma = max(bows.r, max(bows.g, bows.b)) - min(bows.r, min(bows.g, bows.b));
wide = max(wide, min(chroma * 3.0, 1.0) * amt * 0.6);
}
}
#endif


if (u_haze > 0.001) {
vec3 hazeCol = mix(vec3(0.10, 0.11, 0.13), vec3(0.78, 0.80, 0.83), dayF);
hazeCol = mix(hazeCol, hazeCol * vec3(1.10, 0.98, 0.90), sunsetF * 0.7);
hazeCol = mix(hazeCol, hazeCol * vec3(0.38, 0.40, 0.45), gloom);

float reach = mix(0.22, 1.0, u_haze * u_haze);


float hh = clamp(abs(el) / (PI * 0.5), 0.0, 1.0);
float hz = u_haze * mix(1.0, reach, smoothstep(0.0, 0.45, hh));



hz *= 1.0 - max(polCut, 0.0) * 0.6;
sky = overlay(sky, hazeCol, clamp(hz, 0.0, 0.96));
}


if (sunVis * u_lensFx.x > 0.001) {
vec3 proj = projectDir(sunDir, u_cam.x, u_cam.y, u_cam.z, aspect);
if (proj.z > 0.0) {
vec2 sunPos = proj.xy * 0.5 + 0.5;
vec2 axis = vec2(0.5, 0.5) - sunPos;

float onScreen = smoothstep(1.6, 0.9, max(abs(proj.x), abs(proj.y)));
float fl = sunVis * smoothstep(0.02, 0.18, sunEl) * onScreen * u_lensFx.x;
vec3 flare = vec3(0.0);

flare += L(vec3(1.0, 0.75, 0.45)) * 0.055 * ghost(p, sunPos + axis * 0.45, 0.030, aspect);
flare += L(vec3(0.45, 1.0, 0.60)) * 0.045 * ghost(p, sunPos + axis * 0.75, 0.018, aspect);
flare += L(vec3(0.55, 0.65, 1.0)) * 0.050 * ghost(p, sunPos + axis * 1.35, 0.055, aspect);
flare += L(vec3(1.0, 0.55, 0.75)) * 0.035 * ghost(p, sunPos + axis * 1.80, 0.095, aspect);

float rg = length((p - (sunPos + axis * 1.1)) * vec2(aspect, 1.0));
flare += L(vec3(0.9, 0.75, 1.0)) * 0.030 * smoothstep(0.012, 0.0, abs(rg - 0.16));

vec2 dsun = (p - sunPos) * vec2(aspect, 1.0);
flare += L(vec3(0.8, 0.85, 1.0)) * 0.10 * exp(-abs(dsun.y) * 60.0) * exp(-abs(dsun.x) * 4.0);
sky += flare * fl;
}
}


disp = encodeSrgb(sky);


if (dropMask > 0.0) {
disp = mix(disp, disp * 0.88 + vec3(0.03), clamp(dropMask, 0.0, 1.0) * 0.55);
}






sky = L(disp * (1.0 - 0.22 * u_lensFx.y * length(p - vec2(0.5, 0.45))));






sky = encodeSrgb(tonemap(max(sky, 0.0)));


if (u_filtAmt > 0.001) {
float lum = dot(sky, vec3(0.2126, 0.7152, 0.0722));
vec3 g = mix(vec3(lum), sky, u_filtSat) * u_filtTint;
g = g * (1.0 - u_filtLift) + u_filtLift;
sky = mix(sky, g, clamp(u_filtAmt, 0.0, 1.0));
}


if (u_p3 > 0.5) {





sky = mix(srgbToDisplayP3(sky), sky, clamp(wide, 0.0, 1.0) * ${GAMUT_REACH.toFixed(4)});
}



sky += (hash12(gl_FragCoord.xy + fract(u_time)) - 0.5) * (2.0 / 255.0);

#ifdef FEAT_CBVOL

FRAG_OUT = vec4(sky, u_xfade > 0.0 ? u_xfade : 1.0);
#else
FRAG_OUT = vec4(sky, 1.0);
#endif
}
`;

// src/shaders/variants.ts
function fragSource(explicitLod, split, key, motion = false) {
  let defines = key & NO_ANVIL_OR_LENTICULAR ? "#define NO_ANVIL_OR_LENTICULAR\n" : "";
  const compiledKey = key & FEATURE.CB && key & FEATURE.CLOUD_LAYERS ? key | FEATURE.CUMULUS : key;
  for (const [bit, name] of FEATURE_DEFINES) if (compiledKey & bit) defines += `#define ${name}
`;
  return (explicitLod ? "#extension GL_EXT_shader_texture_lod : enable\n#define NOISE_FETCH(uv) texture2DLodEXT(u_noise, (uv), 0.0)\n#define NOISEQ_FETCH(uv) texture2DLodEXT(u_noiseQ, (uv), 0.0)\n#define TURRET_FETCH(uv) texture2DLodEXT(u_turrets, (uv), 0.0)\n" : "#define NOISE_FETCH(uv) texture2D(u_noise, (uv))\n#define NOISEQ_FETCH(uv) texture2D(u_noiseQ, (uv))\n#define TURRET_FETCH(uv) texture2D(u_turrets, (uv))\n") + (explicitLod ? "#define CLOUD_FETCH(uv) texture2DLodEXT(u_clouds, (uv), 0.0)\n" : "#define CLOUD_FETCH(uv) texture2D(u_clouds, (uv))\n") + (split ? "#define CLOUD_SPLIT\n" : "") + cacheDefines(explicitLod, key, motion) + defines + FRAG;
}
function cacheDefines(explicitLod, key, motion) {
  if (!(key & CACHE_BITS)) return "#define FRAG_OUT gl_FragColor\n";
  const build = (key & CACHE_BUILD) !== 0;
  return (motion && build ? "#extension GL_EXT_draw_buffers : require\n#define FRAG_OUT gl_FragData[0]\n" : "#define FRAG_OUT gl_FragColor\n") + (build ? "#define CLOUD_SPLIT\n#define CLOUD_CACHE 1.0\n#define CACHE_BUILD\n" : "#define CLOUD_SPLIT\n#define CLOUD_CACHE 2.0\n#define CACHE_COMP\n") + (motion ? "#define CACHE_MOTION\n" : "") + (explicitLod ? "#define CLOUD_FETCH2(uv) texture2DLodEXT(u_clouds2, (uv), 0.0)\n#define MAP_FETCH(s, uv) texture2DLodEXT((s), (uv), 0.0)\n#define FLOW_FETCH(uv) texture2DLodEXT(u_flow, (uv), 0.0)\n#define FLOW_FETCH2(uv) texture2DLodEXT(u_flow2, (uv), 0.0)\n" : "#define CLOUD_FETCH2(uv) texture2D(u_clouds2, (uv))\n#define MAP_FETCH(s, uv) texture2D((s), (uv))\n#define FLOW_FETCH(uv) texture2D(u_flow, (uv))\n#define FLOW_FETCH2(uv) texture2D(u_flow2, (uv))\n");
}

// src/shaders/vert.ts
var VERT = `
attribute vec2 a_pos;
void main() { gl_Position = vec4(a_pos, 0.0, 1.0); }
`;

// src/uniforms.ts
function uniformSlot(location) {
  return location === null ? null : { location };
}
function uniform1f(gl, u, x) {
  if (!u || Object.is(u.x, x)) return;
  gl.uniform1f(u.location, x);
  u.x = x;
}
function uniform2f(gl, u, x, y) {
  if (!u || Object.is(u.x, x) && Object.is(u.y, y)) return;
  gl.uniform2f(u.location, x, y);
  u.x = x;
  u.y = y;
}
function uniform3f(gl, u, x, y, z) {
  if (!u || Object.is(u.x, x) && Object.is(u.y, y) && Object.is(u.z, z)) return;
  gl.uniform3f(u.location, x, y, z);
  u.x = x;
  u.y = y;
  u.z = z;
}
function uniform4f(gl, u, x, y, z, w) {
  if (!u || Object.is(u.x, x) && Object.is(u.y, y) && Object.is(u.z, z) && Object.is(u.w, w)) return;
  gl.uniform4f(u.location, x, y, z, w);
  u.x = x;
  u.y = y;
  u.z = z;
  u.w = w;
}

// src/renderer.ts
var MAX_VARIANTS = 8;
function popcount(k) {
  let n = 0;
  for (let b = k; b; b >>= 1) n += b & 1;
  return n;
}
var TIME_WRAP_SEC = 4096;
function snowWindRun(wind) {
  return 3.4 * Math.pow(Math.min(Math.max(wind, 0), 1), 1.3);
}
function snowVelocity(wind) {
  return [-snowWindRun(wind), -1, 0];
}
function clampCloudScale(v) {
  return Number.isFinite(v) && v < 0.95 ? Math.max(0.25, v) : 1;
}
function hasCloudStack(c) {
  for (const g of CLOUD_GENERA_IDS) if (c[g] > 1e-3) return true;
  return false;
}
var POLL_MS = 16;
var FIRST_PAINT_AFTER_MS = 400;
var FIRST_PAINT_FADE_MS = 1200;
var FIRST_PAINT_FADE_GAP_MS = 250;
var UNIFORM_NAMES = [
  "u_noise",
  "u_noiseQ",
  "u_turrets",
  "u_frame",
  "u_aspect",
  "u_time",
  "u_cam",
  "u_sun",
  "u_moon",
  "u_moonEclipse",
  "u_cover",
  "u_high",
  "u_mid",
  "u_low",
  "u_rain",
  "u_snow",
  "u_wind",
  "u_thunder",
  "u_haze",
  "u_cbFeat",
  "u_anvilFed",
  "u_lent",
  "u_windOff",
  "u_evo",
  "u_filtAmt",
  "u_filtTint",
  "u_filtSat",
  "u_filtLift",
  "u_p3",
  "u_headroom",
  "u_tone",
  "u_pol",
  "u_sky",
  "u_radiant",
  "u_lensDrops",
  "u_lensFx",
  "u_fall",
  "u_snowRun",
  "u_snowVel",
  "u_lighthouse",
  "u_lamp0",
  "u_lamp1",
  "u_bank0",
  "u_bank1",
  "u_sea",
  "u_aurora",
  "u_contrails",
  "u_rays",
  "u_sunset",
  "u_sunLook",
  "u_cloudMode",
  "u_clouds",
  "u_xfade",
  "u_parhelia",
  "u_map0",
  "u_map1",
  "u_mapStep",
  "u_mapMix",
  "u_clouds2",
  "u_flow",
  "u_flow2",
  "u_box0",
  "u_box1",
  "u_mapWind",
  "u_mapTexels",
  "u_evoPerWind",
  "u_morph"
];
var AtmosphereRenderer = class {
  canvas;
  opts;
  gl = null;
  // the compiled variants by feature key (see FEATURE), the one that drew the
  // last frame, and the key the last frame asked for
  variants = /* @__PURE__ */ new Map();
  current = null;
  wanted = 0;
  frame = 0;
  // how far the snow has come along its way, integrated along snowVelocity;
  // the clock it was at; and how fast it is coming now
  snowRun = 0;
  snowAt = Number.NaN;
  snowVel = [0, -1, 0];
  // whether the first drawable variant has been reported through onReady
  reported = false;
  // variants asked for ahead of need, waiting for the links in flight to land
  // (ensureLater)
  linkQueue = [];
  // the first-paint variant, once it has been asked for (see startFirstPaint),
  // and when the first link began
  firstPaint = -1;
  linkBegan = 0;
  // when the first-paint variant began giving way to the sky's own, and when
  // the last frame was drawn (firstPaintFade)
  fadeBegan = 0;
  lastFrame = 0;
  parallel = null;
  explicitLod = false;
  buffer = null;
  noise = null;
  // the lattice again, each texel's square of four in rgba: unit 2, for vnoiseHQ
  noiseQ = null;
  // each turret's thrust (storm.ts): unit 3, refilled when the storm's clock
  // or distance moves; turretKey is what it was last filled for
  turrets = null;
  turretData = new Uint8Array(TURRET_SLOTS * TURRET_ROWS * 4);
  // whether a turret of the table feeds an anvil (feedsAnvil)
  anvilFed = true;
  turretKey = "";
  // the light probe's offscreen target, made on first use and resized to the layout
  probeFbo = null;
  probeTex = null;
  probeSize = [0, 0];
  probePixels = null;
  // the cloud stack's own target, when cloudScale < 1 (see RendererOptions.cloudScale)
  cloudScaleWanted;
  raysWanted;
  cbMode;
  // under 'auto' inside the band, the second of the two variants a frame is
  // drawn with: kept from eviction as `wanted` is
  wantedVol = -1;
  // the evolution clock as of the last frame: whether the parhelia's plates are settled (parheliaPlates)
  evoNow = 0;
  // whether the split variant may be drawn with (a cloud scale given at
  // construction): which frames do is SPLIT_KEY, in keysFor
  split;
  cloudSupport = null;
  // null = not asked yet on this context
  cloudFbo = null;
  cloudTex = null;
  cloudSize = [0, 0];
  // the sky cache (RendererOptions.skyCache): its schedule, its three
  // keyframe slots and its soft map, the state each slot is built for, and
  // the programs it drew the last frame with
  sky = null;
  skyTex = [null, null, null, null];
  skyFbo = [null, null, null, null];
  skyState = [null, null, null, null];
  skyPrev = null;
  skyPrevClock = 0;
  // each slot's motion, its second target (null: no motion compensation),
  // and the extension that draws both at once, asked for when the context
  // is made (the build's source depends on it)
  skyFlow = [null, null, null, null];
  skyDraw = null;
  // each slot's morph from the keyframe before it (MORPH_FRAG), a quarter
  // the size each way, and the program that finds it
  skyMorph = [null, null, null, null];
  skyMorphFbo = [null, null, null, null];
  morph = null;
  morphLink = null;
  morphFailed = false;
  skySize = [0, 0];
  skySupport = null;
  skyKeys = [];
  skyReason = "off";
  skyMix = -1;
  // GPU timing (RendererOptions.timing): queries in flight, and finished results
  timer = null;
  pending = [];
  gpuTimes = [];
  u = {};
  lost = false;
  p3 = false;
  // Timer for the parallel-compile poll. The renderer polls itself rather than
  // leaning on render() being called: under reduced motion the caller draws
  // exactly one frame, and nothing would ever ask again.
  //
  // A timer and not requestAnimationFrame: rAF stops in a hidden tab and in an
  // offscreen canvas that nothing paints, and a renderer built there would
  // never report itself ready. A background tab throttles this to about once a
  // second, which is nothing against a compile measured in seconds.
  poll = 0;
  // kept so dispose() can detach them. A disposed renderer that still listens
  // would re-init on a context restore and steal the live renderer's program
  onLost = (e) => {
    e.preventDefault();
    this.lost = true;
  };
  onRestored = () => {
    this.lost = false;
    this.init();
  };
  constructor(canvas, options = {}) {
    this.canvas = canvas;
    this.opts = options;
    this.cloudScaleWanted = options.cloudScale ?? 1;
    this.raysWanted = options.rays ?? 0;
    this.cbMode = cbModeOf(options.cumulonimbus);
    this.split = options.cloudScale !== void 0;
    if (options.skyCache) this.sky = new SkyCacheScheduler(options.skyCache === true ? {} : options.skyCache);
    canvas.addEventListener("webglcontextlost", this.onLost);
    canvas.addEventListener("webglcontextrestored", this.onRestored);
    this.init();
  }
  /**
   * false in environments where WebGL isn't available, or once the shader has
   * failed to compile (the caller should keep its fallback background).
   *
   * Under the default `compile: 'auto'` a shader failure is only discovered
   * later, so this can start true and go false. {@link RendererOptions.onReady}
   * is the callback for that moment.
   */
  get available() {
    return this.gl !== null;
  }
  /**
   * true once a program is linked and `render()` will actually draw: the
   * variant the last frame asked for, or — once anything has been drawn —
   * whatever drew it, which stands in while a newly needed variant links.
   *
   * Always true by the time the constructor returns under `compile: 'sync'`,
   * where each variant is compiled on the spot when first needed.
   */
  get ready() {
    if (!this.gl) return false;
    if (!this.parallel) return true;
    return !!this.variants.get(this.wanted)?.linked || this.current !== null || !!this.variants.get(this.firstPaint)?.linked;
  }
  /**
   * true when this state is drawn by its own programs: {@link ready}, and
   * none of the variants it needs (as {@link prepare} starts them: its frame's,
   * both towers' inside the 'auto' crossfade, the parhelia's, the sky
   * cache's) is still linking. Until then a frame of it is drawn by a stand-in,
   * without whatever feature the missing variant carries, and a bake of it
   * would be too. Call prepare(s) first, so that what it needs is linking.
   *
   * Cheap enough for every frame: with nothing linking it is a look over the
   * variants in hand, and the state's own keys are only worked out while
   * something is. A variant the driver refused counts as done (the frame goes
   * without its feature for good), and so does one never asked for. Always
   * true while {@link ready} under `compile: 'sync'`, where nothing is ever
   * left linking.
   */
  isSettled(s) {
    if (!this.gl || this.lost || !this.ready) return false;
    if (this.fadeBegan > 0 && performance.now() - this.fadeBegan < FIRST_PAINT_FADE_MS) return false;
    let linking = this.linkQueue.length > 0;
    if (!linking) {
      for (const v of this.variants.values()) if (!v.linked && !v.failed) {
        linking = true;
        break;
      }
    }
    if (!linking) return true;
    for (const k of this.programsFor(s)) {
      const v = this.variants.get(k);
      if (v && !v.linked && !v.failed || this.linkQueue.includes(k)) return false;
    }
    return true;
  }
  /**
   * The space actually being rendered into — `'display-p3'` only where the
   * browser supports it, whatever was requested.
   *
   * A 2D canvas that receives a `drawImage` of this one should be created with
   * the same `colorSpace`, or the wide-gamut pixels get clipped in the copy.
   */
  get colorSpace() {
    return this.p3 ? "display-p3" : "srgb";
  }
  /**
   * The cloud stack's resolution relative to the frame, as in effect: what
   * was asked for, or 1 where half-float targets are missing. Setting it
   * takes effect on the next frame (once the split variant of the shader has
   * linked, the first time it goes under 1) — but only on a renderer
   * constructed with {@link RendererOptions.cloudScale} (any value, 1
   * included). Without it this stays 1.
   */
  get cloudScale() {
    return !this.split || this.cloudSupport === false ? 1 : clampCloudScale(this.cloudScaleWanted);
  }
  set cloudScale(v) {
    this.cloudScaleWanted = v;
  }
  /**
   * Whether the sky cache is in effect: false without
   * {@link RendererOptions.skyCache}, and where the device cannot do it (no
   * half-float targets, or no second target for its motion, or no memory for
   * its maps), which is found out when the context is made or, for the last, on
   * the first frame it builds. Every frame is then drawn directly.
   */
  get skyCache() {
    return this.sky !== null && this.gl !== null && this.skySupport !== false;
  }
  /**
   * The crepuscular rays' strength in effect — see {@link RendererOptions.rays}.
   * 0 on a renderer built without `cloudScale`, whatever was asked for.
   */
  get rays() {
    return !this.split || this.cloudSupport === false ? 0 : Math.min(1, Math.max(0, this.raysWanted));
  }
  set rays(v) {
    this.raysWanted = v;
  }
  /**
   * How the cumulonimbus's towers are drawn — see
   * {@link RendererOptions.cumulonimbus}. Setting it takes effect once the
   * variant it needs has linked.
   */
  get cumulonimbus() {
    return this.cbMode;
  }
  set cumulonimbus(v) {
    this.cbMode = cbModeOf(v);
  }
  get usesSharedProgram() {
    return this.opts.variants === false || this.opts.variants === "shared";
  }
  /**
   * the variants a state is drawn with and each one's share (see
   * featureKeys; null: the one that draws anything — under 'auto' the
   * volumetric tower, which the middle distance every sky is set at takes)
   */
  keysFor(s, camera, aspect = 1) {
    const sp = this.cloudScale < 1 || this.rays > 0 ? SPLIT_KEY : 0;
    let features = ALL_FEATURES;
    if (s && this.opts.variants === "shared") {
      if (!s.scenery) features &= ~FEATURE.SCENERY;
      if (s.celestial.aurora === 0) features &= ~FEATURE.AURORA;
      if (s.particles.contrails === 0) features &= ~FEATURE.CONTRAILS;
      if (s.polarizer.strength === 0) features &= ~FEATURE.POLARIZER;
      if (this.rays === 0) features &= ~FEATURE.RAYS;
      if (s.features.anvil === 0 && s.features.lenticular === 0) features |= NO_ANVIL_OR_LENTICULAR;
    }
    const all = features & ~FEATURE.CBVOL | (this.cbMode !== "2d" ? FEATURE.CBVOL : 0) | sp;
    if (s === null) return [{ key: all, share: 1 }];
    const ks = featureKeys(s, this.rays, this.cbMode, this.evoNow);
    if (this.usesSharedProgram) {
      if (!(ks[0].key & FEATURE.CB)) return [{ key: all, share: 1 }];
      for (const k of ks) k.key = features & ~FEATURE.CBVOL | k.key & FEATURE.CBVOL;
    }
    for (const k of ks) k.key |= sp;
    if (camera && this.parallel && !this.usesSharedProgram && ks[0].key & FEATURE.BACKLIT && !backlitInView(s, camera, aspect)) {
      for (const k of ks) if (!(k.key & FEATURE.CB) || k.key & FEATURE.CBVOL) k.key &= ~FEATURE.BACKLIT;
    }
    if (camera && this.parallel && !this.usesSharedProgram && ks[0].key & FEATURE.IRIDESCENCE && !iridescenceInView(s, camera, aspect)) {
      for (const k of ks) k.key &= ~FEATURE.IRIDESCENCE;
    }
    return ks;
  }
  /**
   * The GPU times of the frames measured since the last call, oldest first —
   * empty without {@link RendererOptions.timing} or the extension.
   *
   * Asynchronous by construction: a frame's time can only be read once the
   * GPU has finished it, so results trail render() by a frame or two. Frames
   * spanning a GPU disjoint event (a clock change, a context switch) are
   * dropped rather than reported wrong.
   */
  takeGpuTimes() {
    this.harvestTimes();
    const out = this.gpuTimes;
    this.gpuTimes = [];
    return out;
  }
  init() {
    this.variants = /* @__PURE__ */ new Map();
    this.linkQueue = [];
    this.firstPaint = -1;
    this.linkBegan = 0;
    this.fadeBegan = 0;
    this.lastFrame = 0;
    this.current = null;
    this.reported = false;
    this.u = {};
    this.stopPolling();
    this.probeFbo = null;
    this.probeTex = null;
    this.probeSize = [0, 0];
    this.cloudFbo = null;
    this.cloudTex = null;
    this.cloudSize = [0, 0];
    this.cloudSupport = null;
    this.skyTex = [null, null, null, null];
    this.skyFbo = [null, null, null, null];
    this.skyFlow = [null, null, null, null];
    this.skyMorph = [null, null, null, null];
    this.skyMorphFbo = [null, null, null, null];
    this.morph = null;
    this.morphLink = null;
    this.morphFailed = false;
    this.skySize = [0, 0];
    this.skySupport = null;
    this.skyKeys = [];
    this.sky?.reset();
    this.pending = [];
    const gl = this.canvas.getContext("webgl", {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: "low-power"
    });
    if (!gl) {
      this.gl = null;
      this.notifyReady(false);
      return;
    }
    this.gl = gl;
    this.p3 = false;
    if (this.opts.colorSpace !== "srgb" && "drawingBufferColorSpace" in gl) {
      gl.drawingBufferColorSpace = "display-p3";
      this.p3 = gl.drawingBufferColorSpace === "display-p3";
    }
    this.explicitLod = gl.getExtension("EXT_shader_texture_lod") !== null;
    this.skyDraw = this.sky?.motion ? gl.getExtension("WEBGL_draw_buffers") : null;
    if (this.sky && (!gl.getExtension("OES_texture_half_float") || !gl.getExtension("OES_texture_half_float_linear") || gl.getParameter(gl.MAX_TEXTURE_IMAGE_UNITS) < 8 || this.sky.motion && (!this.skyDraw || gl.getParameter(this.skyDraw.MAX_DRAW_BUFFERS_WEBGL) < 2))) {
      this.skySupport = false;
    }
    this.parallel = this.opts.compile === "sync" ? null : gl.getExtension("KHR_parallel_shader_compile");
    this.noise = this.createNoise(gl);
    this.noiseQ = this.createNoiseQuads(gl);
    this.turrets = this.createTurrets(gl);
    this.buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, this.buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    this.timer = this.opts.timing ? gl.getExtension("EXT_disjoint_timer_query") : null;
    if (!this.parallel) this.notifyReady(true);
    else setTimeout(() => {
      if (!this.gl || this.lost || this.variants.size > 0) return;
      this.wanted = this.keysFor(null)[0].key;
      this.ensure(this.wanted);
    }, 0);
  }
  /**
   * Start compiling the variant this state will need, without drawing, so
   * it is linked by the time the first frame asks. `Atmosphere` calls this
   * with its target on construction and on every `set()`, well ahead of the
   * transition that crosses a feature's threshold.
   *
   * @param camera the view it will be drawn in, if known. A view leaves out
   *   what cannot be seen in it (the light from behind, a thin cloud's colors
   *   by the sun: see keysFor), and a frame of it asks for that program, not
   *   the whole sky's. Given the view, that one is started first and the whole
   *   sky's behind it; without, the whole sky's is, and the first frame starts
   *   its own beside it, each link slowing the other where links are slow.
   */
  prepare(s, camera) {
    if (!this.gl || this.lost) return;
    const keys = this.programsFor(s);
    if (camera) {
      const view = this.keysFor(s, camera, this.canvas.width / Math.max(1, this.canvas.height));
      if (view.length === 1 && this.parheliaApart(s)) view[0].key &= ~FEATURE.PARHELIA;
      view.reverse().forEach((k) => {
        if (!keys.includes(k.key)) keys.unshift(k.key);
      });
    }
    if (this.current === null) this.wanted = keys[0];
    keys.forEach((key, i) => {
      if (i === 0) this.ensure(key);
      else this.ensureLater(key);
    });
  }
  /** the variants a state is drawn with, in the order prepare() starts them */
  programsFor(s) {
    const ks = this.keysFor(s);
    const out = [];
    if (ks.length === 1 && this.parheliaApart(s)) out.push(ks[0].key & ~FEATURE.PARHELIA);
    for (const k of ks) out.push(k.key);
    if (this.sky && this.skySupport !== false && ks.length === 1 && hasCloudStack(s.clouds)) {
      const key = ks[0].key & ~SPLIT_KEY;
      out.push(key & ~FEATURE.PARHELIA | CACHE_BUILD);
      if (this.parheliaApart(s)) out.push(key & ~FEATURE.PARHELIA | CACHE_COMP);
      out.push(key | CACHE_COMP);
    }
    return out;
  }
  /** the variant for a key, compiling it if this is the first ask */
  ensure(key) {
    const have = this.variants.get(key);
    if (have) return have;
    const gl = this.gl;
    if (!gl) return null;
    const compile = (type, src) => {
      const sh = gl.createShader(type);
      if (!sh) return null;
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!this.parallel && !gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        console.error("atmosphere shader compile error:", gl.getShaderInfoLog(sh));
        gl.deleteShader(sh);
        return null;
      }
      return sh;
    };
    const vs = compile(gl.VERTEX_SHADER, VERT);
    const fs = compile(gl.FRAGMENT_SHADER, fragSource(this.explicitLod, (key & SPLIT_KEY) !== 0, key, this.skyDraw !== null));
    const prog = vs && fs ? gl.createProgram() : null;
    if (!vs || !fs || !prog) {
      if (vs) gl.deleteShader(vs);
      if (fs) gl.deleteShader(fs);
      const dead = { key, program: null, u: {}, linked: false, failed: true, used: this.frame };
      this.variants.set(key, dead);
      this.onVariantFailed(dead);
      return dead;
    }
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.bindAttribLocation(prog, 0, "a_pos");
    gl.linkProgram(prog);
    if (!this.linkBegan) this.linkBegan = performance.now();
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    const v = { key, program: prog, u: {}, linked: false, failed: false, used: this.frame };
    this.variants.set(key, v);
    this.evict();
    if (!this.parallel) this.finishLink(v);
    else this.startPolling();
    return v;
  }
  /**
   * The variant for a key that no frame is waiting on yet: compiled once
   * the links in flight have landed. Links started side by side slow each
   * other where the driver compiles through D3D: on a Radeon 8060S under
   * ANGLE / Direct3D 11, two take 1.5× as long as one and four 2.1×, and a
   * towering sky's own program came a third later for the parhelia's linking
   * beside it.
   */
  ensureLater(key) {
    if (this.variants.has(key) || this.linkQueue.includes(key)) return;
    if (!this.parallel) {
      this.ensure(key);
      return;
    }
    for (const v of this.variants.values()) {
      if (!v.linked && !v.failed) {
        this.linkQueue.push(key);
        return;
      }
    }
    this.ensure(key);
  }
  /**
   * The variant to draw this frame with: the one the key names once it is
   * linked, and until then whatever can stand in — a linked variant with
   * every feature this one needs, else the one that drew the last frame
   * (missing the new feature for the fraction of a second it takes). Before
   * anything has been drawn there is nothing to stand in, and the first
   * frame waits for the right one.
   */
  pick(key) {
    this.wanted = key;
    const exact = this.ensure(key);
    if (!exact) return null;
    if (exact.linked) return exact;
    if (exact.failed) {
      if (key === 0) return null;
      const base = this.ensure(0);
      return base?.linked ? base : null;
    }
    return this.standIn(key) ?? (this.current?.linked && !(this.current.key & CACHE_BITS) ? this.current : null) ?? this.firstPaintFor(key);
  }
  /** the first-paint variant, if it has linked and draws nothing this key does not */
  firstPaintFor(key) {
    const v = this.variants.get(this.firstPaint);
    return v?.linked && !(v.key & ~key) ? v : null;
  }
  /**
   * A towering sky's program takes tens of seconds to link where the driver
   * compiles through D3D (ANGLE on Windows, on a first visit only), and until
   * something has linked the canvas stays empty. So if the first link is still
   * running a moment in, and it is one of those, compile the sky without the
   * tower beside it, a few seconds' work, to draw until the tower's own lands
   * (see firstPaintKey). Where links take milliseconds, as they do elsewhere
   * and on any later visit, the moment passes first and this never happens.
   */
  startFirstPaint() {
    if (this.reported || this.firstPaint >= 0 || this.usesSharedProgram) return;
    if (performance.now() - this.linkBegan < FIRST_PAINT_AFTER_MS) return;
    const key = firstPaintKey(this.wanted);
    if (key === this.wanted) return;
    this.firstPaint = key;
    this.ensure(key);
  }
  /**
   * a linked variant that draws everything a key's does, the fewest extra
   * features first. CBVOL is not a feature added but a tower swapped, so a
   * variant with a tower in it stands in only for a key with the same
   * tower: a 2D key stood in for by the volumetric variant drew a near storm
   * as the other tower for as long as its own took to link
   */
  standIn(key) {
    let best = null;
    for (const v of this.variants.values()) {
      if (!v.linked || (v.key & key) !== key) continue;
      if (v.key & NO_ANVIL_OR_LENTICULAR && !(key & NO_ANVIL_OR_LENTICULAR)) continue;
      if (key & FEATURE.CB && (v.key ^ key) & FEATURE.CBVOL) continue;
      if ((v.key ^ key) & CACHE_BITS) continue;
      if (!best || popcount(v.key) < popcount(best.key)) best = v;
    }
    return best;
  }
  /** drop the least recently drawn variants past the cap, never the one in use */
  evict() {
    const gl = this.gl;
    if (!gl) return;
    while (this.variants.size > MAX_VARIANTS) {
      let victim = null;
      for (const v of this.variants.values()) {
        if (v === this.current || v.key === this.wanted || v.key === this.wantedVol || this.skyKeys.includes(v.key) || !(v.linked || v.failed)) continue;
        if (!victim || v.used < victim.used) victim = v;
      }
      if (!victim) return;
      if (!victim.failed) gl.deleteProgram(victim.program);
      this.variants.delete(victim.key);
    }
  }
  startPolling() {
    if (this.poll) return;
    const step = () => {
      this.poll = 0;
      const gl = this.gl, parallel = this.parallel;
      if (!gl || !parallel) return;
      this.startFirstPaint();
      let pending = false, finished = false;
      for (const v of this.variants.values()) {
        if (v.linked || v.failed) continue;
        if (gl.getProgramParameter(v.program, parallel.COMPLETION_STATUS_KHR)) {
          const first = !this.reported;
          this.finishLink(v);
          if (!(first && this.reported)) finished = true;
        } else pending = true;
      }
      if (pending) this.poll = setTimeout(step, POLL_MS);
      else {
        while (this.gl && this.linkQueue.length) {
          const v = this.ensure(this.linkQueue.shift());
          if (v && !v.linked && !v.failed) break;
        }
      }
      if (finished && this.reported && this.gl) this.opts.onLinked?.();
    };
    this.poll = setTimeout(step, POLL_MS);
  }
  /** the baked value-noise lattice, tiling and bilinear-filtered — see noise.ts */
  createNoise(gl) {
    const tex = gl.createTexture();
    if (!tex) return null;
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.LUMINANCE,
      NOISE_SIZE,
      NOISE_SIZE,
      0,
      gl.LUMINANCE,
      gl.UNSIGNED_BYTE,
      noiseLattice()
    );
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    return tex;
  }
  /**
   * The lattice's squares of four (noiseQuads), on unit 2. Read only at texel
   * centers, so unfiltered: what comes back is the texel, nothing blended in
   */
  createNoiseQuads(gl) {
    const tex = gl.createTexture();
    if (!tex) return null;
    gl.activeTexture(gl.TEXTURE2);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.RGBA,
      NOISE_SIZE,
      NOISE_SIZE,
      0,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      noiseQuads()
    );
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    gl.activeTexture(gl.TEXTURE0);
    return tex;
  }
  /**
   * The turrets (turretTable), on unit 3: TURRET_SLOTS × TURRET_ROWS, read at
   * texel centers and so unfiltered. Filled per frame by updateTurrets
   */
  createTurrets(gl) {
    const tex = gl.createTexture();
    if (!tex) return null;
    gl.activeTexture(gl.TEXTURE3);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.RGBA,
      TURRET_SLOTS,
      TURRET_ROWS,
      0,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      this.turretData
    );
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    gl.activeTexture(gl.TEXTURE0);
    this.turretKey = "";
    return tex;
  }
  /**
   * Read every turret's thrust for this frame's storm, if it moved since the
   * last fill (a sky with no tower in it never reads them). Leaves unit 3
   * active with the table bound
   */
  updateTurrets(gl, s, evo) {
    gl.activeTexture(gl.TEXTURE3);
    gl.bindTexture(gl.TEXTURE_2D, this.turrets);
    if (!this.turrets || !(s.clouds.cumulonimbus > 0)) return;
    const amount2 = stormAmount(s.clouds.cumulonimbus, s.rain, s.snow, s.wind);
    const key = s.features.distance + " " + evo + " " + amount2;
    if (key === this.turretKey) return;
    this.turretKey = key;
    turretTable(s.features.distance, evo, amount2, this.turretData);
    this.anvilFed = feedsAnvil(this.turretData, s.features.distance, amount2);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, TURRET_SLOTS, TURRET_ROWS, gl.RGBA, gl.UNSIGNED_BYTE, this.turretData);
  }
  /**
   * Carry the snow's fall forward to this frame. A frame that does not follow
   * on from the last (the first, a jump in the clock, its wrap) starts the
   * fall over as if it had always been in this direction, so a one-off frame
   * at a given time is the same frame whatever was drawn before it
   */
  advanceSnow(timeSec, wind) {
    const t = timeSec % TIME_WRAP_SEC;
    const v = snowVelocity(wind);
    this.snowVel = v;
    const speed = Math.hypot(v[0], v[1], v[2]);
    const dt = t - this.snowAt;
    this.snowRun = dt >= 0 && dt <= 1 ? this.snowRun + speed * dt : speed * t;
    this.snowAt = t;
  }
  /** collect a variant's link result and the per-program setup that depends on it */
  finishLink(v) {
    const gl = this.gl;
    if (!gl) return;
    if (!gl.getProgramParameter(v.program, gl.LINK_STATUS)) {
      console.error("atmosphere shader link error:", gl.getProgramInfoLog(v.program));
      gl.deleteProgram(v.program);
      v.failed = true;
      this.onVariantFailed(v);
      return;
    }
    gl.useProgram(v.program);
    for (const name of UNIFORM_NAMES) v.u[name] = uniformSlot(gl.getUniformLocation(v.program, name));
    gl.uniform1i(v.u.u_noise?.location ?? null, 0);
    gl.uniform1i(v.u.u_clouds?.location ?? null, 1);
    gl.uniform1i(v.u.u_noiseQ?.location ?? null, 2);
    gl.uniform1i(v.u.u_turrets?.location ?? null, 3);
    gl.uniform1i(v.u.u_clouds2?.location ?? null, 4);
    gl.uniform1i(v.u.u_flow?.location ?? null, 5);
    gl.uniform1i(v.u.u_flow2?.location ?? null, 6);
    gl.uniform1i(v.u.u_morph?.location ?? null, 7);
    v.linked = true;
    if (!this.reported && (v.key === this.wanted || v.key === this.firstPaint)) {
      this.reported = true;
      this.notifyReady(true);
    }
  }
  /**
   * A variant the driver refused. The bare one failing means the device
   * cannot run this shader at all; a feature's variant failing only means
   * that feature is drawn without, from the bare variant
   */
  onVariantFailed(v) {
    if (v.key !== 0) {
      if (v.key === this.wanted && !this.reported) this.ensure(0);
      return;
    }
    const gl = this.gl;
    if (gl) {
      for (const o of this.variants.values()) if (o.linked) gl.deleteProgram(o.program);
      if (this.noise) gl.deleteTexture(this.noise);
      if (this.noiseQ) gl.deleteTexture(this.noiseQ);
      if (this.turrets) gl.deleteTexture(this.turrets);
    }
    this.variants = /* @__PURE__ */ new Map();
    this.current = null;
    this.noise = null;
    this.noiseQ = null;
    this.turrets = null;
    this.gl = null;
    this.notifyReady(false);
  }
  notifyReady(available) {
    this.opts.onReady?.(available);
  }
  stopPolling() {
    if (!this.poll) return;
    clearTimeout(this.poll);
    this.poll = 0;
  }
  resize(width, height) {
    if (this.canvas.width !== width) this.canvas.width = width;
    if (this.canvas.height !== height) this.canvas.height = height;
    this.gl?.viewport(0, 0, width, height);
  }
  /**
   * Draw one frame.
   *
   * @param timeSec elapsed seconds (used for real-time phenomena: rain, snow, lightning, twinkling).
   *   Wrapped modulo {@link TIME_WRAP_SEC} before upload — the shader's float32
   *   would otherwise quantize fast cycles (rain) into visible stepping after a
   *   few hours. Cloud motion rides the integrated offsets, so the wrap only
   *   reshuffles short-lived screen effects once per period.
   * @param s       the resolved state
   * @param camera  the viewpoint. Defaults to the default framing
   * @param windOff wind's integrated offset (speed×dt, accumulated by the caller)
   * @param evo     shape evolution's integrated offset (same idea)
   */
  render(timeSec, s, camera = DEFAULT_CAMERA, windOff = 0, evo = 0) {
    this.advanceSnow(timeSec, s.wind);
    this.evoNow = evo;
    const passes = this.passes(s, camera, this.canvas.width / Math.max(1, this.canvas.height));
    if (!passes) return;
    const gl = this.gl;
    const w = this.canvas.width, h = this.canvas.height;
    const query = this.beginTiming(w * h);
    if (!this.sky || !this.drawCached(gl, passes.length, timeSec, s, camera, windOff, evo)) {
      let mode = 0;
      passes.forEach((p, i) => {
        mode = this.drawFrame(gl, p.v, i > 0 ? p.share : 1, timeSec, s, camera, windOff, evo);
      });
      if (passes.length === 1) this.drawParhelia(gl, passes[0].v, mode, timeSec, s, camera, windOff, evo);
    }
    if (query) this.timer.endQueryEXT(this.timer.TIME_ELAPSED_EXT);
  }
  /**
   * Whether a frame of this sky has its parhelia drawn apart from it (drawParhelia)
   * rather than in its program: not the one program that carries everything,
   * nor through a lens with drops on it, which bends rays across the frame
   * from outside any rectangle. (A crossfade's two frames keep them in as well:
   * neither alone is the picture to lay them over.)
   */
  parheliaApart(s) {
    return !this.usesSharedProgram && !(s.rain > 0.05 && s.lens.droplets > 1e-3);
  }
  /**
   * The parhelia, over the plain frame just drawn: the same frame again from
   * the program that carries them, only where one can show. They are two spots
   * in a sky with a wisp of ice in it, which is most of them below 45°; carried
   * by the program that draws the whole frame they cost it a tenth to a sixth
   * of its time (an M2 Max, 1080p: a fair sky, a cirrus one), with a parhelion in view
   * or not, though they run on a few thousandths of its pixels. A parhelia() cut
   * down to its gates cost nothing, and either its noise or its colors alone
   * brought the whole of that back, so it looks to be how the rest of the
   * program compiles around them, not their work. This way every pixel
   * outside the rectangles is the frame without them, at its cost, and the
   * rectangles are a few hundredths of the frame. It keeps the whole sky's
   * variant, so turning the view doesn't compile another, and until that has
   * linked the frame goes without. A split frame's stack stays as it was drawn
   * and only the composite is drawn again.
   */
  drawParhelia(gl, main, mode, timeSec, s, camera, windOff, evo) {
    const key = this.keysFor(s)[0].key;
    if (!(key & FEATURE.PARHELIA) || main.key & FEATURE.PARHELIA) return;
    const byView = FEATURE.BACKLIT | FEATURE.IRIDESCENCE;
    if ((main.key | byView | FEATURE.PARHELIA) !== (key | byView)) return;
    const w = this.canvas.width, h = this.canvas.height;
    const rects = parheliaRects(s, camera, w, h, evo);
    if (!rects.length) return;
    const v = this.ensure(key);
    if (!v?.linked) return;
    this.drawFrame(gl, v, 1, timeSec, s, camera, windOff, evo, { rects, mode });
    this.current = main;
  }
  /**
   * What the sky cache did with the last frame, for measurement: why it was
   * drawn directly ('ok' when it was drawn from the cache), how far it was
   * from the first keyframe to the second (-1 when drawn directly), the
   * maps' density and size, their memory, and the texels built since the
   * last read
   */
  takeSkyCacheStats() {
    const c = this.sky;
    if (!c) return null;
    const out = { reason: this.skyReason, mix: this.skyMix, texelsPerRad: c.texelsPerRad, size: c.size, bytes: c.bytes, texelsBuilt: c.texelsBuilt };
    c.texelsBuilt = 0;
    return out;
  }
  /**
   * One frame through the sky cache: this frame's slice of the keyframe
   * being built, then — when the cache can stand for the direct draw — the
   * frame composited from the two keyframes either side of it. false: the
   * frame is to be drawn directly (the slice, if any, is drawn regardless,
   * so the cache keeps up while a frame it cannot draw goes by)
   */
  drawCached(gl, passCount, timeSec, s, camera, windOff, evo) {
    const sky = this.sky;
    const no = (reason) => {
      sky.reset();
      this.skyReason = reason;
      this.skyMix = -1;
      return false;
    };
    if (passCount > 1) return no("band");
    if (!hasCloudStack(s.clouds)) return no("clear");
    if (this.skySupport === false) return no("unsupported");
    const key = this.keysFor(s)[0].key & ~SPLIT_KEY;
    const apart = this.parheliaApart(s);
    const kb = key & ~FEATURE.PARHELIA | CACHE_BUILD, kc = (apart ? key & ~FEATURE.PARHELIA : key) | CACHE_COMP;
    const kd = key | CACHE_COMP;
    const [lb, lc] = this.skyKeys;
    const ready = (k, last) => {
      const v = this.ensure(k);
      if (v?.linked) return v;
      const o = this.standIn(k) ?? this.variants.get(last);
      return o?.linked && !v?.failed ? o : null;
    };
    const vb = ready(kb, lb), vc = ready(kc, lc);
    if (!vb || !vc) return no(this.variants.get(kb)?.failed || this.variants.get(kc)?.failed ? "failed" : "compiling");
    this.skyKeys = [vb.key, vc.key, kd, kb, kc];
    const w = this.canvas.width, h = this.canvas.height;
    const plan = sky.frame({
      sig: stackSignature(s),
      clocks: { time: timeSec, wind: windOff, evo },
      camera,
      width: w,
      height: h,
      maxTexture: gl.getParameter(gl.MAX_TEXTURE_SIZE)
    });
    this.skyReason = plan.reason;
    this.skyMix = plan.show ? plan.show.mix : -1;
    if ((plan.builds.length || plan.show) && !this.skyTargets(gl, plan.size, plan.softSize)) return no("unsupported");
    for (const b2 of plan.builds) {
      if (b2.c0 === b2.key.box.c0) {
        const run = windOff + evo - this.skyPrevClock;
        this.skyState[b2.key.slot] = stateAhead(s, this.skyPrev ?? s, run > 0 ? Math.max(0, (b2.key.clock - windOff - evo) / run) : 0);
      }
      this.drawKeyframeSlice(gl, vb, b2, this.skyState[b2.key.slot] ?? s);
      if (this.skyMorph[b2.key.slot]) this.drawMorph(gl, b2.key, b2.prev, b2.done);
    }
    this.skyPrev = stateAhead(s, s, 0);
    this.skyPrevClock = windOff + evo;
    if (!plan.show) return false;
    const { a, b, mix } = plan.show;
    this.drawComposite(gl, vc, a, b, mix, timeSec, s, camera, windOff, evo);
    if (kd !== kc) {
      const rects = parheliaRects(s, camera, w, h, evo);
      const vd = rects.length ? this.ensure(kd) : null;
      if (vd?.linked) {
        this.drawComposite(gl, vd, a, b, mix, timeSec, s, camera, windOff, evo, rects);
        this.current = vc;
      }
    }
    return true;
  }
  /** a frame composited from two keyframes, or these rectangles of one */
  drawComposite(gl, v, a, b, mix, timeSec, s, camera, windOff, evo, rects) {
    const w = this.canvas.width, h = this.canvas.height;
    this.bind(v, timeSec, s, windOff, evo);
    const u = this.u;
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, this.skyTex[a.slot]);
    gl.activeTexture(gl.TEXTURE4);
    gl.bindTexture(gl.TEXTURE_2D, this.skyTex[b.slot]);
    gl.activeTexture(gl.TEXTURE5);
    gl.bindTexture(gl.TEXTURE_2D, this.skyFlow[a.slot]);
    gl.activeTexture(gl.TEXTURE6);
    gl.bindTexture(gl.TEXTURE_2D, this.skyFlow[b.slot]);
    gl.activeTexture(gl.TEXTURE7);
    gl.bindTexture(gl.TEXTURE_2D, a.slot === SOFT_SLOT ? null : this.skyMorph[b.slot]);
    gl.activeTexture(gl.TEXTURE0);
    uniform4f(gl, u.u_map0, a.rect.azC, a.rect.el0, a.rect.azSpan, a.rect.elSpan);
    uniform4f(gl, u.u_map1, b.rect.azC, b.rect.el0, b.rect.azSpan, b.rect.elSpan);
    uniform1f(gl, u.u_mapMix, mix);
    uniform2f(gl, u.u_mapWind, windOff - a.clocks.wind, b.clocks.wind - windOff);
    uniform4f(gl, u.u_mapTexels, a.size[0], a.size[1], b.size[0], b.size[1]);
    const box = (k) => {
      const c = k.cover, f2 = (x) => Math.max(-1e4, Math.min(1e4, x));
      const iAz = 1.5 * k.rect.azSpan / k.size[0], iEl = 1.5 * k.rect.elSpan / k.size[1];
      return [f2(c.azLo + iAz), f2(c.azHi - iAz), f2(c.elLo + iEl), f2(c.elHi - iEl)];
    };
    uniform4f(gl, u.u_box0, ...box(a));
    uniform4f(gl, u.u_box1, ...box(b));
    uniform1f(gl, u.u_xfade, 0);
    uniform1f(gl, u.u_aspect, w / Math.max(1, h));
    uniform3f(gl, u.u_cam, camera.yaw, camera.pitch, camera.fov);
    uniform4f(gl, u.u_frame, 0, 0, w, h);
    uniform1f(gl, u.u_p3, this.p3 ? 1 : 0);
    uniform1f(gl, u.u_lensDrops, s.lens.droplets);
    uniform2f(gl, u.u_lensFx, s.lens.flare, s.lens.vignette);
    if (rects) this.drawRects(gl, rects);
    else gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  /**
   * A slice of columns of a keyframe, drawn for the clocks it will be shown
   * at. The scissor keeps the draw to the slice; the viewport and u_frame
   * stay the whole map, so every texel's direction is the map's own
   */
  drawKeyframeSlice(gl, v, build, s) {
    const { key, c0, c1, step } = build;
    const [W, H] = key.size;
    this.bind(v, key.clocks.time, s, key.clocks.wind, key.clocks.evo);
    const u = this.u;
    for (const unit of [gl.TEXTURE1, gl.TEXTURE4, gl.TEXTURE5, gl.TEXTURE6, gl.TEXTURE7]) {
      gl.activeTexture(unit);
      gl.bindTexture(gl.TEXTURE_2D, null);
    }
    gl.activeTexture(gl.TEXTURE0);
    uniform1f(gl, u.u_evoPerWind, build.evoPerWind);
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.skyFbo[key.slot]);
    gl.viewport(0, 0, W, H);
    gl.enable(gl.SCISSOR_TEST);
    gl.scissor(c0, key.box.r0, c1 - c0, key.box.r1 - key.box.r0);
    uniform4f(gl, u.u_frame, 0, 0, W, H);
    uniform4f(gl, u.u_map0, key.rect.azC, key.rect.el0, key.rect.azSpan, key.rect.elSpan);
    uniform3f(gl, u.u_mapStep, step[0], step[1], key.viewPx);
    uniform1f(gl, u.u_xfade, 0);
    uniform1f(gl, u.u_aspect, 1);
    uniform1f(gl, u.u_lensDrops, 0);
    uniform1f(gl, u.u_p3, 0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.disable(gl.SCISSOR_TEST);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, this.canvas.width, this.canvas.height);
  }
  /**
   * A keyframe's morph from the one before it (MORPH_FRAG), into its slot's
   * quarter-size target: as its columns are built, the morph's columns whose
   * reads they hold (a window reaches five texels round), and the rest once
   * it is whole — spread over its build as the build is, rather than a whole
   * keyframe's search in one frame. With no keyframe before it (the first of
   * a run) there is nothing to find, and the target is cleared: nothing moves
   */
  drawMorph(gl, key, prev, done) {
    const fbo = this.skyMorphFbo[key.slot];
    if (!fbo) return;
    const [W, H] = this.skySize;
    const w = Math.ceil(W / 4), h = Math.ceil(H / 4);
    const m0 = Math.max(key.morphed, Math.floor(key.box.c0 / 4) - 1, 0);
    const m1 = Math.min(w, done ? Math.ceil(key.box.c1 / 4) + 1 : Math.floor((key.box.c0 + key.built - 10) / 4));
    if (m1 <= m0) return;
    key.morphed = m1;
    const y0 = Math.max(0, Math.floor(key.box.r0 / 4) - 1), y1 = Math.min(h, Math.ceil(key.box.r1 / 4) + 1);
    const p = prev ? this.morphProgram(gl) : null;
    gl.activeTexture(gl.TEXTURE7);
    gl.bindTexture(gl.TEXTURE_2D, null);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.viewport(0, 0, w, h);
    gl.enable(gl.SCISSOR_TEST);
    gl.scissor(m0, y0, m1 - m0, y1 - y0);
    if (!p || !prev) {
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
    } else {
      gl.useProgram(p.program);
      const u = p.u;
      const units = [
        [gl.TEXTURE1, this.skyTex[prev.slot]],
        [gl.TEXTURE4, this.skyTex[key.slot]],
        [gl.TEXTURE5, this.skyFlow[prev.slot]],
        [gl.TEXTURE6, this.skyFlow[key.slot]]
      ];
      for (const [unit, tex] of units) {
        gl.activeTexture(unit);
        gl.bindTexture(gl.TEXTURE_2D, tex);
      }
      gl.activeTexture(gl.TEXTURE0);
      const r = (k) => [k.rect.azC, k.rect.el0, k.rect.azSpan, k.rect.elSpan];
      uniform4f(gl, u.u_mapA, ...r(prev));
      uniform4f(gl, u.u_mapB, ...r(key));
      const c = prev.cover, f2 = (x) => Math.max(-1e4, Math.min(1e4, x));
      const iAz = 1.5 * prev.rect.azSpan / W, iEl = 1.5 * prev.rect.elSpan / H;
      uniform4f(gl, u.u_boxA, f2(c.azLo + iAz), f2(c.azHi - iAz), f2(c.elLo + iEl), f2(c.elHi - iEl));
      uniform4f(gl, u.u_boxB, (key.box.c0 + 0.5) / W, (key.box.c1 - 0.5) / W, (key.box.r0 + 0.5) / H, (key.box.r1 - 0.5) / H);
      uniform2f(gl, u.u_texels, W, H);
      uniform2f(gl, u.u_out, w, h);
      uniform1f(gl, u.u_dw, key.clocks.wind - prev.clocks.wind);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      for (const [unit] of units) {
        gl.activeTexture(unit);
        gl.bindTexture(gl.TEXTURE_2D, null);
      }
      gl.activeTexture(gl.TEXTURE0);
    }
    gl.disable(gl.SCISSOR_TEST);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, this.canvas.width, this.canvas.height);
  }
  /** MORPH_FRAG's program; null where it will not compile, and while it does, not waited for (a keyframe's morph is then left clear) */
  morphProgram(gl) {
    if (this.morph) return this.morph;
    if (this.morphFailed) return null;
    if (!this.morphLink) {
      const compile = (type, src) => {
        const sh = gl.createShader(type);
        if (!sh) return null;
        gl.shaderSource(sh, src);
        gl.compileShader(sh);
        return sh;
      };
      const vs = compile(gl.VERTEX_SHADER, VERT), fs = compile(gl.FRAGMENT_SHADER, MORPH_FRAG);
      const program2 = vs && fs ? gl.createProgram() : null;
      if (vs && fs && program2) {
        gl.attachShader(program2, vs);
        gl.attachShader(program2, fs);
        gl.bindAttribLocation(program2, 0, "a_pos");
        gl.linkProgram(program2);
      }
      if (vs) gl.deleteShader(vs);
      if (fs) gl.deleteShader(fs);
      if (!program2) {
        this.morphFailed = true;
        return null;
      }
      this.morphLink = program2;
    }
    const program = this.morphLink;
    if (this.parallel && !gl.getProgramParameter(program, this.parallel.COMPLETION_STATUS_KHR)) return null;
    this.morphLink = null;
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      console.error("atmosphere morph shader link error:", gl.getProgramInfoLog(program));
      gl.deleteProgram(program);
      this.morphFailed = true;
      return null;
    }
    gl.useProgram(program);
    const u = {};
    for (const n of ["u_ka", "u_kb", "u_fa", "u_fb", "u_mapA", "u_mapB", "u_boxA", "u_boxB", "u_texels", "u_out", "u_dw"]) u[n] = uniformSlot(gl.getUniformLocation(program, n));
    gl.uniform1i(u.u_ka?.location ?? null, 1);
    gl.uniform1i(u.u_kb?.location ?? null, 4);
    gl.uniform1i(u.u_fa?.location ?? null, 5);
    gl.uniform1i(u.u_fb?.location ?? null, 6);
    this.morph = { program, u };
    return this.morph;
  }
  /**
   * The sky cache's three keyframe slots and its soft map, half-float, (re)made to size.
   * false — and the cache stays off for this context — where half floats
   * cannot be rendered to and filtered
   */
  skyTargets(gl, size, softSize) {
    if (this.skySupport === false) return false;
    if (this.skyFbo[0] && this.skySize[0] === size[0] && this.skySize[1] === size[1]) return true;
    const hf = gl.getExtension("OES_texture_half_float");
    const hfLinear = gl.getExtension("OES_texture_half_float_linear");
    gl.getExtension("EXT_color_buffer_half_float");
    if (!hf || !hfLinear) {
      this.skySupport = false;
      return false;
    }
    const mk = (w = size[0], h = size[1]) => {
      const tex = gl.createTexture();
      if (!tex) return null;
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, hf.HALF_FLOAT_OES, null);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.bindTexture(gl.TEXTURE_2D, null);
      gl.activeTexture(gl.TEXTURE0);
      return tex;
    };
    const db = this.skyDraw;
    this.freeSky(gl);
    let ok = true;
    for (let i = 0; i < 4 && ok; i++) {
      const [w, h] = i === SOFT_SLOT ? softSize : size;
      const tex = mk(w, h), flow = db ? mk(w, h) : null, fbo = gl.createFramebuffer();
      this.skyTex[i] = tex;
      this.skyFlow[i] = flow;
      this.skyFbo[i] = fbo;
      if (!tex || !fbo || db && !flow) {
        ok = false;
        break;
      }
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
      if (db && flow) {
        gl.framebufferTexture2D(gl.FRAMEBUFFER, db.COLOR_ATTACHMENT1_WEBGL, gl.TEXTURE_2D, flow, 0);
        db.drawBuffersWEBGL([db.COLOR_ATTACHMENT0_WEBGL, db.COLOR_ATTACHMENT1_WEBGL]);
      }
      ok = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
      if (ok && db && i !== SOFT_SLOT) {
        const m = mk(Math.ceil(size[0] / 4), Math.ceil(size[1] / 4)), mf = gl.createFramebuffer();
        this.skyMorph[i] = m;
        this.skyMorphFbo[i] = mf;
        if (!m || !mf) ok = false;
        else {
          gl.bindFramebuffer(gl.FRAMEBUFFER, mf);
          gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, m, 0);
          ok = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
          if (ok) {
            gl.clearColor(0, 0, 0, 0);
            gl.clear(gl.COLOR_BUFFER_BIT);
          }
        }
      }
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    }
    if (!ok || gl.getError() === gl.OUT_OF_MEMORY) {
      this.freeSky(gl);
      this.skySupport = false;
      return false;
    }
    this.skySupport = true;
    this.skySize = [size[0], size[1]];
    this.sky.layers = db ? 2 : 1;
    if (db) this.morphProgram(gl);
    return true;
  }
  freeSky(gl) {
    for (let i = 0; i < 4; i++) {
      if (this.skyFbo[i]) gl.deleteFramebuffer(this.skyFbo[i]);
      if (this.skyTex[i]) gl.deleteTexture(this.skyTex[i]);
      if (this.skyFlow[i]) gl.deleteTexture(this.skyFlow[i]);
      if (this.skyMorph[i]) gl.deleteTexture(this.skyMorph[i]);
      if (this.skyMorphFbo[i]) gl.deleteFramebuffer(this.skyMorphFbo[i]);
      this.skyFbo[i] = null;
      this.skyTex[i] = null;
      this.skyFlow[i] = null;
      this.skyMorph[i] = null;
      this.skyMorphFbo[i] = null;
    }
    this.skySize = [0, 0];
  }
  /**
   * The variants this frame is drawn with, and the share each is laid over
   * the one before at: one, whole — or under 'auto' inside the band, the 2D
   * tower's and over it the volumetric one's, the crossfade (featureKeys).
   * Two only once both can draw (linked, or stood in for by a variant with
   * the same tower): while one of them links, the other draws alone, whole,
   * rather than a tower faded halfway into nothing. null: nothing yet
   */
  passes(s, camera, aspect = 1) {
    if (!this.gl || this.lost) return null;
    const ks = this.keysFor(s, camera, aspect);
    if (ks.length === 1 && this.parheliaApart(s)) ks[0].key &= ~FEATURE.PARHELIA;
    if (camera && this.parallel) {
      const whole = this.keysFor(s);
      whole.forEach((k, i) => {
        if (k.key !== ks[i]?.key) this.ensureLater(k.key);
      });
    }
    if (ks.length === 1) {
      this.wantedVol = -1;
      const v2 = this.pick(ks[0].key);
      return v2 ? this.firstPaintFade(v2) ?? [{ v: v2, share: 1 }] : null;
    }
    const [a, b] = ks;
    this.wantedVol = b.key;
    const ready = (key) => {
      const v2 = this.ensure(key);
      return v2?.linked ? v2 : this.standIn(key);
    };
    const va = ready(a.key), vb = ready(b.key);
    this.wanted = b.share >= 0.5 ? b.key : a.key;
    if (va && vb) return [{ v: va, share: 1 }, { v: vb, share: b.share }];
    const v = va ?? vb ?? this.pick(this.wanted);
    return v ? [{ v, share: 1 }] : null;
  }
  /**
   * The tower coming in over the first paint, once its program has landed:
   * the sky's own frame laid over the first-paint one at a share that climbs,
   * through the 'auto' crossfade's own draw. Null when there is nothing to fade
   * — and for a still frame, which is drawn once and would stay at the start of
   * the fade: only a frame following closely on the last one starts it.
   */
  firstPaintFade(v) {
    const now = performance.now();
    const follows = now - this.lastFrame < FIRST_PAINT_FADE_GAP_MS;
    this.lastFrame = now;
    const from = this.variants.get(this.firstPaint);
    if (!from?.linked || v === from || !(v.key & FEATURE.CB)) return null;
    if (!this.fadeBegan) {
      if (this.current !== from || !follows) return null;
      this.fadeBegan = now;
    }
    const share = (now - this.fadeBegan) / FIRST_PAINT_FADE_MS;
    if (share >= 1) {
      this.fadeBegan = 0;
      this.firstPaint = -1;
      return null;
    }
    return [{ v: from, share: 1 }, { v, share: Math.max(1e-3, share) }];
  }
  /**
   * One frame drawn with one variant: laid over what the canvas holds at
   * `share` (the second tower of a crossfade), or over nothing at 1. Returns
   * the cloud mode it was drawn in. `again`: only these parts of a frame just
   * drawn in that mode, whose cloud stack still stands
   */
  drawFrame(gl, v, share, timeSec, s, camera, windOff, evo, again) {
    this.bind(v, timeSec, s, windOff, evo);
    const u = this.u;
    const w = this.canvas.width, h = this.canvas.height;
    uniform1f(gl, u.u_xfade, share < 1 ? share : 0);
    uniform1f(gl, u.u_aspect, w / Math.max(1, h));
    uniform3f(gl, u.u_cam, camera.yaw, camera.pitch, camera.fov);
    let mode = again ? again.mode : 0;
    const scale = this.cloudScale;
    if (!again && (scale < 1 || this.rays > 0) && hasCloudStack(s.clouds) && v.key & SPLIT_KEY) {
      const cw = Math.max(1, Math.round(w * scale)), ch = Math.max(1, Math.round(h * scale));
      if (this.cloudTarget(gl, cw, ch)) {
        gl.activeTexture(gl.TEXTURE1);
        gl.bindTexture(gl.TEXTURE_2D, null);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindFramebuffer(gl.FRAMEBUFFER, this.cloudFbo);
        gl.viewport(0, 0, cw, ch);
        uniform4f(gl, u.u_frame, 0, 0, cw, ch);
        uniform1f(gl, u.u_cloudMode, 1);
        uniform1f(gl, u.u_lensDrops, 0);
        uniform1f(gl, u.u_p3, 0);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        gl.viewport(0, 0, w, h);
        gl.activeTexture(gl.TEXTURE1);
        gl.bindTexture(gl.TEXTURE_2D, this.cloudTex);
        gl.activeTexture(gl.TEXTURE0);
        mode = 2;
      }
    }
    uniform4f(gl, u.u_frame, 0, 0, w, h);
    uniform1f(gl, u.u_cloudMode, mode);
    uniform1f(gl, u.u_p3, this.p3 ? 1 : 0);
    uniform1f(gl, u.u_lensDrops, s.lens.droplets);
    uniform2f(gl, u.u_lensFx, s.lens.flare, s.lens.vignette);
    if (share < 1) this.blendOver(gl);
    if (again) this.drawRects(gl, again.rects);
    else gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (share < 1) gl.disable(gl.BLEND);
    return mode;
  }
  /** the frame's triangle, only inside these rectangles */
  drawRects(gl, rects) {
    gl.enable(gl.SCISSOR_TEST);
    for (const [x, y, w, h] of rects) {
      gl.scissor(x, y, w, h);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    gl.disable(gl.SCISSOR_TEST);
  }
  /**
   * draw the next draws over what the target holds at their share: a
   * straight mix of the two pictures, each already toned and encoded — the
   * two are the same sky but for the tower, so it is the tower alone that
   * fades. The share is the alpha the volumetric variant writes (u_xfade),
   * 0 where it leaves the first draw's pixel as it is (cbXfadeSkip); the
   * target's own alpha is kept
   */
  blendOver(gl) {
    gl.enable(gl.BLEND);
    gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE);
  }
  /** start a timer query for this frame, if timing is on and not too many are in flight */
  beginTiming(pixels) {
    const t = this.timer;
    if (!t) return null;
    this.harvestTimes();
    if (this.pending.length >= 8) return null;
    const q = t.createQueryEXT();
    if (!q) return null;
    t.beginQueryEXT(t.TIME_ELAPSED_EXT, q);
    this.pending.push({ q, pixels });
    return q;
  }
  /** move finished timer queries into gpuTimes, oldest first */
  harvestTimes() {
    const t = this.timer, gl = this.gl;
    if (!t || !gl) return;
    if (gl.getParameter(t.GPU_DISJOINT_EXT)) {
      for (const p of this.pending) t.deleteQueryEXT(p.q);
      this.pending = [];
      return;
    }
    while (this.pending.length) {
      const p = this.pending[0];
      if (!t.getQueryObjectEXT(p.q, t.QUERY_RESULT_AVAILABLE_EXT)) break;
      const ns = t.getQueryObjectEXT(p.q, t.QUERY_RESULT_EXT);
      t.deleteQueryEXT(p.q);
      this.pending.shift();
      this.gpuTimes.push({ ms: ns / 1e6, pixels: p.pixels });
    }
    if (this.gpuTimes.length > 120) this.gpuTimes.splice(0, this.gpuTimes.length - 120);
  }
  /**
   * The cloud stack's half-float target, (re)made to size. false — and
   * cloudScale falls back to 1 for this context — where half floats cannot be
   * rendered to and filtered.
   */
  cloudTarget(gl, w, h) {
    if (this.cloudSupport === false) return false;
    if (this.cloudFbo && this.cloudSize[0] === w && this.cloudSize[1] === h) return true;
    const hf = gl.getExtension("OES_texture_half_float");
    const hfLinear = gl.getExtension("OES_texture_half_float_linear");
    gl.getExtension("EXT_color_buffer_half_float");
    if (!hf || !hfLinear) {
      this.cloudSupport = false;
      return false;
    }
    this.freeClouds(gl);
    const tex = gl.createTexture();
    const fbo = gl.createFramebuffer();
    if (!tex || !fbo) {
      this.cloudSupport = false;
      return false;
    }
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, hf.HALF_FLOAT_OES, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.bindTexture(gl.TEXTURE_2D, null);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    const ok = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    this.cloudTex = tex;
    this.cloudFbo = fbo;
    if (!ok) {
      this.freeClouds(gl);
      this.cloudSupport = false;
      return false;
    }
    this.cloudSupport = true;
    this.cloudSize = [w, h];
    return true;
  }
  freeClouds(gl) {
    if (this.cloudFbo) gl.deleteFramebuffer(this.cloudFbo);
    if (this.cloudTex) gl.deleteTexture(this.cloudTex);
    this.cloudFbo = null;
    this.cloudTex = null;
    this.cloudSize = [0, 0];
  }
  /**
   * Measure the sky's light: draw the same frame, tiny, into an offscreen
   * buffer — plus six cube faces for the dome all around — and read it back.
   *
   * For lighting whatever stands in front of the sky; see light.ts. The frame
   * is drawn exactly as {@link render} would draw it for this camera and the
   * canvas's current aspect, lens effects included, since light wrap wants
   * what is actually behind the foreground. The cube faces leave the lens out:
   * a flare or a vignette is not light in the scene.
   *
   * Always sRGB, whatever the drawing buffer is. The canvas is untouched.
   *
   * **This synchronizes with the GPU** — readPixels waits for the draw to
   * finish — so it is not free the way render() is. The draws themselves are
   * a few thousand pixels against the frame's million or so; the cost is the
   * wait. Call it at a few hertz rather than every frame (Atmosphere's
   * `lightProbe` option does that and smooths the series), and before
   * render() in a frame rather than after, so it waits only on its own draws.
   *
   * @returns null until the shader is ready (or when WebGL is unavailable)
   */
  probe(timeSec, s, camera = DEFAULT_CAMERA, windOff = 0, evo = 0, options = {}) {
    const [cols, rows] = options.grid ?? [8, 6];
    const layout = probeLayout(cols, rows, options.environment ?? true);
    const passes = this.passes(
      s,
      layout.environment ? void 0 : camera,
      this.canvas.width / Math.max(1, this.canvas.height)
    );
    const gl = this.gl;
    if (!passes || !gl || !this.probeTarget(gl, layout)) return null;
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.probeFbo);
    passes.forEach((p, i) => {
      if (i > 0) this.blendOver(gl);
      this.drawProbe(gl, p.v, layout, timeSec, s, camera, windOff, evo, i > 0 ? p.share : 0);
      if (i > 0) gl.disable(gl.BLEND);
    });
    const px = this.probePixels;
    gl.readPixels(0, 0, layout.width, layout.height, gl.RGBA, gl.UNSIGNED_BYTE, px);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    return summarizeProbe(px, layout);
  }
  /** the probe's draws with one variant, into its bound target */
  drawProbe(gl, v, layout, timeSec, s, camera, windOff, evo, xfade = 0) {
    this.bind(v, timeSec, s, windOff, evo);
    const u = this.u;
    uniform1f(gl, u.u_xfade, xfade);
    uniform1f(gl, u.u_p3, 0);
    const fw = layout.cols * PROBE_SUB, fh = layout.frameHeight;
    gl.viewport(0, 0, fw, fh);
    uniform4f(gl, u.u_frame, 0, 0, fw, fh);
    uniform1f(gl, u.u_aspect, this.canvas.width / Math.max(1, this.canvas.height));
    uniform3f(gl, u.u_cam, camera.yaw, camera.pitch, camera.fov);
    uniform1f(gl, u.u_lensDrops, s.lens.droplets);
    uniform2f(gl, u.u_lensFx, s.lens.flare, s.lens.vignette);
    uniform1f(gl, u.u_cloudMode, 0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (layout.environment) {
      uniform1f(gl, u.u_aspect, 1);
      uniform1f(gl, u.u_lensDrops, 0);
      uniform2f(gl, u.u_lensFx, 0, 0);
      CUBE_FACE_CAMERAS.forEach((face, i) => {
        gl.viewport(i * PROBE_FACE, fh, PROBE_FACE, PROBE_FACE);
        uniform4f(gl, u.u_frame, i * PROBE_FACE, fh, PROBE_FACE, PROBE_FACE);
        uniform3f(gl, u.u_cam, face.yaw, face.pitch, face.fov);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      });
    }
  }
  /**
   * Make a variant's program current and upload everything that follows the
   * state — the part render() and probe() share
   */
  bind(v, timeSec, s, windOff, evo) {
    const gl = this.gl;
    this.current = v;
    v.used = ++this.frame;
    this.u = v.u;
    gl.useProgram(v.program);
    const u = this.u;
    if (u.u_turrets) this.updateTurrets(gl, s, evo);
    if (u.u_noiseQ) {
      gl.activeTexture(gl.TEXTURE2);
      gl.bindTexture(gl.TEXTURE_2D, this.noiseQ);
    }
    gl.activeTexture(gl.TEXTURE0);
    if (u.u_noise) gl.bindTexture(gl.TEXTURE_2D, this.noise);
    uniform1f(gl, u.u_time, timeSec % TIME_WRAP_SEC);
    uniform1f(gl, u.u_snowRun, this.snowRun);
    uniform3f(gl, u.u_snowVel, this.snowVel[0], this.snowVel[1], this.snowVel[2]);
    uniform2f(gl, u.u_sun, s.sunElevation, s.sunAzimuth);
    const eclipse = Math.min(Math.max(s.moonEclipse ?? 0, 0), 1);
    uniform3f(gl, u.u_moon, s.moonElevation, s.moonAzimuth, s.moonPhase * (1 - 0.9 * eclipse));
    uniform1f(gl, u.u_moonEclipse, eclipse);
    const c = s.clouds;
    uniform1f(gl, u.u_cover, s.cloudCover);
    uniform3f(gl, u.u_high, c.cirrus, c.cirrostratus, c.cirrocumulus);
    if (u.u_parhelia) {
      const [red, width] = parheliaShape(s.sunElevation), [lesser, greater] = parheliaAmounts(s, evo);
      uniform4f(gl, u.u_parhelia, red, width, lesser, greater);
    }
    uniform3f(gl, u.u_mid, c.altostratus, c.altocumulus, c.nimbostratus);
    uniform4f(gl, u.u_low, c.stratus, c.stratocumulus, c.cumulus, c.cumulonimbus);
    uniform1f(gl, u.u_rain, s.rain);
    uniform1f(gl, u.u_snow, s.snow);
    uniform1f(gl, u.u_fall, s.particles.precipitation);
    if (u.u_lighthouse || u.u_lamp0 || u.u_bank0) {
      const scene = s.scenery;
      const beacon = scene?.lighthouse;
      uniform4f(gl, u.u_lighthouse, beacon?.azimuth ?? 0, beacon?.elevation ?? 0, beacon?.radius ?? 1, beacon?.strength ?? 0);
      for (let i = 0; i < 2; i++) {
        const light = scene?.lights[i], cloud = scene?.clouds[i];
        uniform4f(gl, i ? u.u_lamp1 : u.u_lamp0, light?.azimuth ?? 0, light?.elevation ?? 0, light?.radius ?? 1, light?.strength ?? 0);
        uniform4f(gl, i ? u.u_bank1 : u.u_bank0, cloud?.azimuth ?? 0, cloud?.elevation ?? 0, cloud?.radius ?? 1, cloud?.strength ?? 0);
      }
    }
    uniform2f(gl, u.u_sea, s.ground.sea, s.ground.swell);
    uniform2f(gl, u.u_sunset, s.sunset.warmth, s.sunset.glow);
    {
      const [sky, sea, limb] = sunShape(s.sun.disc);
      uniform4f(gl, u.u_sunLook, sky, sea, s.sun.glare, limb);
    }
    uniform1f(gl, u.u_wind, s.wind);
    uniform1f(gl, u.u_thunder, s.thunder);
    uniform1f(gl, u.u_haze, s.haze);
    uniform1f(gl, u.u_lent, s.features.lenticular);
    uniform4f(gl, u.u_cbFeat, s.features.anvil, s.features.velum, s.features.distance, s.features.softness);
    uniform1f(gl, u.u_anvilFed, this.anvilFed ? 1 : 0);
    uniform1f(gl, u.u_windOff, windOff);
    uniform1f(gl, u.u_evo, evo);
    uniform1f(gl, u.u_filtAmt, s.filter.amount);
    uniform3f(gl, u.u_filtTint, s.filter.tint[0], s.filter.tint[1], s.filter.tint[2]);
    uniform1f(gl, u.u_filtSat, s.filter.saturation);
    uniform1f(gl, u.u_filtLift, s.filter.lift);
    uniform1f(gl, u.u_headroom, Math.max(1, this.opts.headroom ?? 1));
    const t = s.tone;
    uniform4f(gl, u.u_tone, t.exposure, t.contrast, t.knee, t.bleach);
    const pz = s.polarizer;
    uniform4f(gl, u.u_pol, pz.strength, pz.angle, pz.saturation, pz.stopLoss);
    const ce = s.celestial;
    uniform4f(gl, u.u_sky, ce.bortle, ce.milkyWay, ce.meteors, ce.radiant ? 1 : 0);
    uniform2f(gl, u.u_radiant, ce.radiant?.[0] ?? 0, ce.radiant?.[1] ?? 0);
    uniform1f(gl, u.u_aurora, ce.aurora);
    uniform1f(gl, u.u_contrails, s.particles.contrails);
    uniform1f(gl, u.u_rays, this.rays);
  }
  /** the probe's framebuffer, (re)made to fit the layout. false if the driver refuses it */
  probeTarget(gl, layout) {
    if (this.probeFbo && this.probeSize[0] === layout.width && this.probeSize[1] === layout.height) {
      return true;
    }
    this.freeProbe(gl);
    const tex = gl.createTexture();
    const fbo = gl.createFramebuffer();
    if (!tex || !fbo) return false;
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.RGBA,
      layout.width,
      layout.height,
      0,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      null
    );
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    const ok = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.bindTexture(gl.TEXTURE_2D, this.noise);
    this.probeTex = tex;
    this.probeFbo = fbo;
    if (!ok) {
      this.freeProbe(gl);
      return false;
    }
    this.probeSize = [layout.width, layout.height];
    this.probePixels = new Uint8Array(layout.width * layout.height * 4);
    return true;
  }
  freeProbe(gl) {
    if (this.probeFbo) gl.deleteFramebuffer(this.probeFbo);
    if (this.probeTex) gl.deleteTexture(this.probeTex);
    this.probeFbo = null;
    this.probeTex = null;
    this.probeSize = [0, 0];
  }
  /**
   * Release GPU resources.
   *
   * @param options.loseContext
   *   Force the WebGL context itself to be released. Off by default: the same
   *   canvas usually gets reused across remounts (React StrictMode runs
   *   effects twice, and getContext would otherwise come back in a lost
   *   state). Turn it on for a throwaway canvas — e.g. an offscreen one used
   *   to bake a cubemap. Browsers cap how many contexts can be alive at once
   *   and evict the oldest, so leaking throwaway contexts eventually kills
   *   the live renderer's own context.
   */
  dispose(options = {}) {
    const gl = this.gl;
    this.stopPolling();
    this.canvas.removeEventListener("webglcontextlost", this.onLost);
    this.canvas.removeEventListener("webglcontextrestored", this.onRestored);
    if (gl) {
      for (const v of this.variants.values()) if (!v.failed) gl.deleteProgram(v.program);
      if (this.buffer) gl.deleteBuffer(this.buffer);
      if (this.noise) gl.deleteTexture(this.noise);
      if (this.noiseQ) gl.deleteTexture(this.noiseQ);
      if (this.turrets) gl.deleteTexture(this.turrets);
      this.freeProbe(gl);
      this.freeClouds(gl);
      this.freeSky(gl);
      if (this.morph) gl.deleteProgram(this.morph.program);
      if (this.morphLink) gl.deleteProgram(this.morphLink);
      for (const p of this.pending) this.timer?.deleteQueryEXT(p.q);
      this.pending = [];
      if (options.loseContext) {
        gl.getExtension("WEBGL_lose_context")?.loseContext();
      }
    }
    this.gl = null;
    this.variants = /* @__PURE__ */ new Map();
    this.current = null;
    this.buffer = null;
    this.noise = null;
    this.noiseQ = null;
    this.turrets = null;
    this.morph = null;
  }
};

// src/quality.ts
var QUALITY_IDS = ["high", "balanced", "low"];
var QUALITY_PRESETS = {
  high: { cloudScale: 1, cumulonimbus: "auto" },
  balanced: { cloudScale: 0.75, cumulonimbus: "auto" },
  low: { cloudScale: 0.5, cumulonimbus: "2d" }
};
function resolveQuality(quality, given = {}) {
  const p = quality ? QUALITY_PRESETS[quality] : void 0;
  return {
    cloudScale: given.cloudScale ?? p?.cloudScale,
    cumulonimbus: given.cumulonimbus ?? p?.cumulonimbus
  };
}
function qualityOf(s) {
  return QUALITY_IDS.find((id) => QUALITY_PRESETS[id].cloudScale === s.cloudScale && QUALITY_PRESETS[id].cumulonimbus === s.cumulonimbus);
}

// src/atmosphere.ts
var DEFAULT_RESOLUTION_SCALE = () => Math.min(typeof devicePixelRatio === "number" ? devicePixelRatio : 1, 1.5) * 0.55;
var Atmosphere = class {
  canvas;
  renderer;
  animator;
  opts;
  target;
  conditions;
  cam;
  raf = 0;
  observer = null;
  viewObserver = null;
  inView = true;
  startedAt = 0;
  last = 0;
  lastDraw = 0;
  // "the caller wants rendering" — kept separate from the raf loop, so
  // reduced-motion can pause the loop without forgetting the caller's intent
  wantRunning = false;
  // "the caller wants a picture to stay up with no loop to redraw it" — a still
  // frame, from jump() or reduced motion. Apart from wantRunning, which a jump()
  // before start() has not set
  wantStill = false;
  motionQuery = null;
  measured = null;
  governor = null;
  // the canvas's own size when CSS gives it none, so the adaptive resolution
  // never reads back a size it set itself and shrinks again
  fallbackSize;
  lastProbe = -Infinity;
  // whether onSettled last said settled, and who is waiting for it to
  settledSaid = false;
  settledWaiters = [];
  // The shader compiles asynchronously, so the frames the caller asked for
  // before it was ready drew nothing. A running loop picks itself up on its
  // next tick; a still frame — reduced motion, or a jump() before start() —
  // has no next tick and has to be drawn here or never.
  onRendererReady = (available) => {
    if (available) this.redrawStill();
    this.opts.onReady?.(available);
    if (available) this.checkSettled();
    else this.unsettle();
  };
  // and a still frame drawn while the variant it needed was still linking went
  // without that variant's feature
  onVariantLinked = () => {
    this.redrawStill();
    this.checkSettled();
  };
  onMotionChange = () => {
    if (!this.wantRunning) return;
    if (this.reducedMotion) {
      this.stopLoop();
      this.jump();
    } else {
      this.startLoop();
    }
  };
  constructor(canvas, options = {}) {
    this.canvas = canvas;
    this.opts = options;
    this.conditions = {
      time: options.time,
      location: options.location,
      weather: options.weather,
      filter: options.filter,
      tone: options.tone,
      polarizer: options.polarizer,
      celestial: options.celestial,
      lens: options.lens,
      particles: options.particles,
      ground: options.ground,
      scenery: options.scenery,
      sunset: options.sunset,
      sun: options.sun,
      camera: options.camera
    };
    this.target = resolveConditions(this.conditions);
    this.cam = resolveCamera(options.camera);
    this.fallbackSize = [canvas.width, canvas.height];
    const adaptive = options.adaptiveResolution;
    if (adaptive) {
      const o = typeof adaptive === "object" ? adaptive : {};
      this.governor = new ResolutionGovernor({
        budget: o.budget ?? 0.75 * (1e3 / Math.min(options.fps ?? 30, 60)),
        min: o.min
      });
    }
    const q = resolveQuality(options.quality, { cloudScale: options.cloudScale, cumulonimbus: options.cumulonimbus });
    this.renderer = new AtmosphereRenderer(canvas, {
      colorSpace: options.colorSpace,
      onReady: this.onRendererReady,
      onLinked: this.onVariantLinked,
      cloudScale: q.cloudScale,
      rays: options.rays === true ? 1 : options.rays === false ? 0 : options.rays,
      variants: options.variants,
      cumulonimbus: q.cumulonimbus,
      timing: !!adaptive,
      skyCache: options.skyCache
    });
    this.animator = new StateAnimator(this.target, options.animator);
    this.resize();
    this.renderer.prepare(this.target, this.cam);
    if (typeof ResizeObserver !== "undefined") {
      this.observer = new ResizeObserver(() => this.resize());
      this.observer.observe(canvas);
    }
    if (options.respectReducedMotion !== false && typeof matchMedia !== "undefined") {
      this.motionQuery = matchMedia("(prefers-reduced-motion: reduce)");
      this.motionQuery.addEventListener("change", this.onMotionChange);
    }
    if (options.pauseOffscreen !== false && typeof IntersectionObserver !== "undefined") {
      this.viewObserver = new IntersectionObserver((entries) => {
        const inView = entries[entries.length - 1].isIntersecting;
        const back = inView && !this.inView;
        this.inView = inView;
        if (back && this.raf) this.draw(performance.now());
      }, { rootMargin: "64px" });
      this.viewObserver.observe(canvas);
    }
    if (options.autoStart !== false) this.start();
    this.checkSettled();
  }
  /** true when the environment asks for reduced motion (and the option honors it) */
  get reducedMotion() {
    return this.motionQuery?.matches ?? false;
  }
  /** false in environments where WebGL isn't available, or once the shader has failed to compile */
  get available() {
    return this.renderer.available;
  }
  /**
   * true once the shader has compiled and frames are actually reaching the
   * canvas. Starts false; {@link AtmosphereOptions.onReady} fires when it flips.
   */
  get ready() {
    return this.renderer.ready;
  }
  /**
   * true when the sky is drawn by its own shader variants: every one the
   * target state needs has linked, so the next frame — or a cubemap baked
   * from this sky — carries all of its features rather than a stand-in's.
   * Goes false on a `set()` that needs a new variant, and true again once it
   * has linked and been drawn. Always false where {@link available} is.
   * {@link AtmosphereOptions.onSettled} fires as it turns true.
   */
  get settled() {
    return this.settledSaid && this.renderer.isSettled(this.target);
  }
  /**
   * Resolves once the sky is {@link settled} — at once if it is now — with
   * `true`; or with `false` if it never will be: WebGL is unavailable, the
   * shader failed to compile, or the Atmosphere was disposed first.
   *
   * ```ts
   * sky.set({ weather: 'storm' });
   * if (await sky.whenSettled()) bakeCubemap();
   * ```
   */
  whenSettled() {
    if (this.settled) return Promise.resolve(true);
    if (!this.available) return Promise.resolve(false);
    return new Promise((resolve) => this.settledWaiters.push(resolve));
  }
  /**
   * See whether the sky has settled or come unsettled, and tell whoever is
   * waiting when it settles. A link that lands with the loop running is
   * only on the canvas at the next tick, so it is said then, from the
   * frame; one with no loop to draw it is said now
   */
  checkSettled(fromFrame = false) {
    if (!this.renderer) return;
    const now = this.renderer.isSettled(this.target);
    if (now === this.settledSaid || now && !fromFrame && this.raf) return;
    this.settledSaid = now;
    if (!now) return;
    this.opts.onSettled?.(true);
    this.resolveSettled(true);
  }
  /** the sky will never settle: say so, once, and let go of the waiters */
  unsettle() {
    this.settledSaid = false;
    this.opts.onSettled?.(false);
    this.resolveSettled(false);
  }
  resolveSettled(settled) {
    const waiters = this.settledWaiters;
    this.settledWaiters = [];
    for (const w of waiters) w(settled);
  }
  /** the space actually being rendered into (`'display-p3'` only where supported) */
  get colorSpace() {
    return this.renderer.colorSpace;
  }
  /**
   * The adaptive resolution's current factor, each way, on top of
   * `resolutionScale` — 1 when it is off or has had no reason to act.
   */
  get resolution() {
    return this.governor?.scale ?? 1;
  }
  /**
   * The clouds' resolution relative to the frame, as in effect — see
   * {@link AtmosphereOptions.cloudScale}. 1 where the device cannot split
   * the clouds out. Setting it applies from the next frame.
   */
  get cloudScale() {
    return this.renderer.cloudScale;
  }
  set cloudScale(v) {
    this.renderer.cloudScale = v;
    if (this.wantRunning && !this.raf) this.draw(performance.now());
  }
  /**
   * How the cumulonimbus's towers are drawn — see
   * {@link AtmosphereOptions.cumulonimbus}. Switching starts the variant it
   * needs compiling; the old one draws until it has linked.
   */
  get cumulonimbus() {
    return this.renderer.cumulonimbus;
  }
  set cumulonimbus(v) {
    this.renderer.cumulonimbus = v;
    this.renderer.prepare(this.target, this.cam);
    this.checkSettled();
    if (this.wantRunning && !this.raf) this.draw(performance.now());
  }
  /**
   * The quality preset the settings in effect amount to — see
   * {@link AtmosphereOptions.quality} — or undefined when `cloudScale` and
   * `cumulonimbus` have been set to a pair no preset names. Setting it sets
   * both. The clouds' resolution only changes on an Atmosphere constructed
   * with `quality` or `cloudScale` given (as {@link Atmosphere.cloudScale});
   * without either, a preset still sets the towers.
   */
  get quality() {
    return qualityOf({ cloudScale: this.cloudScale, cumulonimbus: this.cumulonimbus });
  }
  set quality(v) {
    const p = QUALITY_PRESETS[v];
    this.renderer.cloudScale = p.cloudScale;
    this.cumulonimbus = p.cumulonimbus;
  }
  /**
   * Whether the sky cache is in effect — see {@link AtmosphereOptions.skyCache}:
   * false without the option, and where the device cannot do it, every frame
   * then being drawn directly.
   */
  get skyCache() {
    return this.renderer.skyCache;
  }
  /** the crepuscular rays' strength in effect — see {@link AtmosphereOptions.rays} */
  get rays() {
    return this.renderer.rays;
  }
  set rays(v) {
    this.renderer.rays = v;
    if (this.wantRunning && !this.raf) this.draw(performance.now());
  }
  /**
   * A snapshot of the current (mid-transition) state.
   *
   * The animator mutates its state in place every frame, so this returns a
   * copy — safe to hold on to and compare across frames. For a zero-copy live
   * view (e.g. a custom render loop), use `StateAnimator.current` directly.
   */
  get state() {
    const c = this.animator.current;
    return {
      ...c,
      clouds: { ...c.clouds },
      features: { ...c.features },
      filter: { ...c.filter, tint: [...c.filter.tint] },
      tone: { ...c.tone },
      polarizer: { ...c.polarizer },
      celestial: {
        ...c.celestial,
        radiant: c.celestial.radiant ? [c.celestial.radiant[0], c.celestial.radiant[1]] : null
      },
      lens: { ...c.lens },
      particles: { ...c.particles },
      ground: { ...c.ground },
      scenery: copyScenery(c.scenery),
      sunset: { ...c.sunset },
      sun: { ...c.sun }
    };
  }
  /** the direction currently being faced */
  get camera() {
    return this.cam;
  }
  /**
   * The sky's light, for lighting whatever stands in front of it: the sun and
   * moon as directional lights, and — with {@link AtmosphereOptions.lightProbe}
   * on — the frame and the dome around it as measured colors. See light.ts.
   *
   * The lights are computed fresh on every read, so they track the camera and
   * the transition exactly. The measurements update at the probe's rate and
   * are null until the first one lands (and always, with the probe off).
   */
  get light() {
    const w = this.canvas.width, h = this.canvas.height;
    return {
      ...celestialLights(this.animator.current, this.cam, w / Math.max(1, h)),
      frame: this.measured?.frame ?? null,
      environment: this.measured?.environment ?? null
    };
  }
  /**
   * Measure now, without waiting for the probe's next turn and without
   * smoothing — for a still sky, or a one-off read. Works with the probe
   * option off too. Returns {@link light} afterwards, or null while the shader
   * is still compiling.
   */
  measureLight(options = {}) {
    const m = this.probe(performance.now(), { ...this.probeOptions, ...options });
    if (!m) return null;
    this.measured = m;
    this.lastProbe = performance.now();
    const light = this.light;
    this.opts.onLight?.(light);
    return light;
  }
  get probeOptions() {
    const o = this.opts.lightProbe;
    return typeof o === "object" ? o : {};
  }
  probe(t, options) {
    return this.renderer.probe(
      (t - (this.startedAt || t)) / 1e3,
      this.animator.current,
      this.cam,
      this.animator.wind,
      this.animator.evolution,
      options
    );
  }
  /**
   * update the target. Only the given fields change, transitioning over a few
   * seconds (under reduced motion the change applies as a cut instead)
   */
  set(c) {
    this.applyConditions(c);
    if (this.wantRunning && !this.raf && this.reducedMotion) {
      this.animator.jump(this.target);
      this.draw(performance.now());
    }
  }
  /** apply instantly, with no transition (for initial display, or a scene cut) */
  jump(c = {}) {
    this.applyConditions(c);
    this.animator.jump(this.target);
    this.wantStill = true;
    this.draw(performance.now());
  }
  /**
   * Draw the still frame on show over again, if one is: the same moment, so a
   * redraw moves nothing. With the loop running its next tick will do.
   */
  redrawStill() {
    if (this.raf || !this.wantStill) return;
    this.draw(this.startedAt ? this.last : performance.now());
  }
  applyConditions(c) {
    this.conditions = { ...this.conditions, ...c };
    this.target = resolveConditions(this.conditions);
    if (c.camera) this.cam = resolveCamera({ ...this.cam, ...c.camera });
    this.renderer.prepare(this.target, this.cam);
    this.checkSettled();
  }
  /** recompute internal resolution from the canvas's displayed size */
  resize() {
    const { width, height } = this.canvas;
    this.applySize();
    if (this.canvas.width !== width || this.canvas.height !== height) this.redrawStill();
  }
  applySize() {
    const [w, h] = this.fullSize();
    const g = this.resolution;
    this.renderer.resize(Math.max(1, Math.round(w * g)), Math.max(1, Math.round(h * g)));
  }
  /** the internal size at the configured resolutionScale, before any adaptive reduction */
  fullSize() {
    const scale = this.opts.resolutionScale ?? DEFAULT_RESOLUTION_SCALE();
    const w = this.canvas.clientWidth || this.fallbackSize[0];
    const h = this.canvas.clientHeight || this.fallbackSize[1];
    return [Math.max(1, Math.round(w * scale)), Math.max(1, Math.round(h * scale))];
  }
  start() {
    if (!this.available) return;
    this.wantRunning = true;
    if (this.reducedMotion) {
      this.jump();
      return;
    }
    this.startLoop();
  }
  /** stop the render loop (let the GPU rest). State is preserved */
  stop() {
    this.wantRunning = false;
    this.wantStill = false;
    this.stopLoop();
  }
  startLoop() {
    if (this.raf) return;
    const now = performance.now();
    if (!this.startedAt) this.startedAt = now;
    this.last = now;
    const tick = (t) => {
      this.raf = requestAnimationFrame(tick);
      const interval = 1e3 / (this.opts.fps ?? 30);
      const elapsed = t - this.lastDraw;
      if (elapsed < interval) return;
      this.lastDraw = t - elapsed % interval;
      this.draw(t);
    };
    this.raf = requestAnimationFrame(tick);
  }
  stopLoop() {
    if (!this.raf) return;
    cancelAnimationFrame(this.raf);
    this.raf = 0;
  }
  draw(t) {
    if (!this.startedAt) {
      this.startedAt = t;
      this.last = t;
    }
    const dt = Math.max(0, Math.min(0.2, (t - this.last) / 1e3));
    this.last = t;
    this.animator.step(this.target, dt);
    if (this.reducedMotion) this.animator.current.celestial.meteors = 0;
    if (this.opts.lightProbe) this.maybeProbe(t);
    if (this.raf && !this.inView && this.canvas.isConnected) {
      this.checkSettled(true);
      return;
    }
    if (this.governor) {
      const times = this.renderer.takeGpuTimes();
      if (times.length) {
        const [w, h] = this.fullSize();
        const before = this.governor.scale;
        if (this.governor.update(times, w * h, t) !== before) this.applySize();
      }
    }
    this.renderer.render(
      (t - this.startedAt) / 1e3,
      this.animator.current,
      this.cam,
      this.animator.wind,
      this.animator.evolution
    );
    this.checkSettled(true);
  }
  /**
   * Take a light measurement if one is due, folded into the running average.
   *
   * Before the frame's own draw on purpose: readPixels waits for everything
   * queued ahead of it, and the tiny probe is far cheaper to wait on than the
   * full frame. A still frame (reduced motion, jump()) always measures and
   * takes the result unsmoothed — there is no series for it to belong to.
   */
  maybeProbe(t) {
    const o = this.probeOptions;
    const still = !this.raf;
    const interval = 1e3 / Math.max(0.1, o.rate ?? 10);
    if (!still && t - this.lastProbe < interval) return;
    const m = this.probe(t, o);
    if (!m) return;
    const tau = Math.max(0, o.smoothing ?? 0.3);
    const gap = Math.min(1, (t - this.lastProbe) / 1e3);
    const k = still || !this.measured || tau === 0 ? 1 : 1 - Math.exp(-gap / tau);
    this.measured = this.measured ? mixMeasurement(this.measured, m, k) : m;
    this.lastProbe = t;
    this.opts.onLight?.(this.light);
  }
  /**
   * Stop drawing and release resources.
   *
   * @param options.loseContext see {@link AtmosphereRenderer.dispose}. Turn it
   *   on only for a throwaway canvas; a canvas that gets remounted should keep
   *   its context.
   */
  dispose(options = {}) {
    this.stop();
    this.observer?.disconnect();
    this.observer = null;
    this.viewObserver?.disconnect();
    this.viewObserver = null;
    this.motionQuery?.removeEventListener("change", this.onMotionChange);
    this.motionQuery = null;
    this.renderer.dispose(options);
    this.settledSaid = false;
    this.resolveSettled(false);
  }
};

// src/cubemap.ts
function renderCubeFaces(conditions = {}, options = {}) {
  const size = options.size ?? 512;
  const source = document.createElement("canvas");
  const renderer = new AtmosphereRenderer(source, {
    colorSpace: options.colorSpace,
    compile: "sync"
  });
  if (!renderer.available) {
    renderer.dispose({ loseContext: true });
    throw new Error("atmosphere: WebGL is not available");
  }
  const state = resolveConditions(conditions);
  renderer.resize(size, size);
  try {
    return CUBE_FACE_CAMERAS.map((camera) => {
      renderer.render(options.timeSec ?? 0, state, camera);
      const face = document.createElement("canvas");
      face.width = size;
      face.height = size;
      face.getContext("2d", { colorSpace: renderer.colorSpace }).drawImage(source, 0, 0);
      return face;
    });
  } finally {
    renderer.dispose({ loseContext: true });
  }
}

// src/i18n.ts
function mapValues(src, fn) {
  const out = {};
  for (const k of Object.keys(src)) out[k] = fn(src[k]);
  return out;
}
var WEATHER_LABELS = {
  en: mapValues(WEATHER_PRESETS, (p) => p.label),
  ja: {
    clear: "\u5FEB\u6674",
    fair: "\u6674\u308C",
    summer: "\u590F\u7A7A",
    dappled: "\u3072\u3064\u3058\u96F2",
    overcast: "\u66C7\u308A",
    fog: "\u9727",
    rain: "\u96E8",
    thunderstorm: "\u96F7\u96E8",
    snow: "\u96EA",
    typhoon: "\u53F0\u98A8"
  }
};
var FILTER_LABELS = {
  en: mapValues(FILTER_PRESETS, (p) => p.label),
  ja: {
    none: "\u306A\u3057",
    sepia: "\u30BB\u30D4\u30A2",
    mono: "\u30E2\u30CE\u30AF\u30ED\u30FC\u30E0",
    faded: "\u892A\u8272",
    cyanotype: "\u9752\u306E\u8A18\u61B6",
    gold: "\u9EC4\u660F",
    ash: "\u7070"
  }
};
var CLOUD_LABELS = {
  en: mapValues(CLOUD_GENERA, (g) => ({ label: g.label, alias: g.alias })),
  ja: {
    cirrus: { label: "\u5DFB\u96F2", alias: "\u3059\u3058\u96F2" },
    cirrostratus: { label: "\u5DFB\u5C64\u96F2", alias: "\u3046\u3059\u96F2" },
    cirrocumulus: { label: "\u5DFB\u7A4D\u96F2", alias: "\u3046\u308D\u3053\u96F2\u30FB\u3044\u308F\u3057\u96F2" },
    altostratus: { label: "\u9AD8\u5C64\u96F2", alias: "\u304A\u307C\u308D\u96F2" },
    altocumulus: { label: "\u9AD8\u7A4D\u96F2", alias: "\u3072\u3064\u3058\u96F2" },
    nimbostratus: { label: "\u4E71\u5C64\u96F2", alias: "\u3042\u307E\u96F2" },
    stratus: { label: "\u5C64\u96F2", alias: "\u304D\u308A\u96F2" },
    stratocumulus: { label: "\u5C64\u7A4D\u96F2", alias: "\u304F\u3082\u308A\u96F2" },
    cumulus: { label: "\u7A4D\u96F2", alias: "\u308F\u305F\u96F2" },
    cumulonimbus: { label: "\u7A4D\u4E71\u96F2", alias: "\u5165\u9053\u96F2" }
  }
};
function weatherLabel(id, locale = "en") {
  return WEATHER_LABELS[locale][id];
}
function filterLabel(id, locale = "en") {
  return FILTER_LABELS[locale][id];
}
function cloudGenusLabel(id, locale = "en") {
  return CLOUD_LABELS[locale][id];
}
export {
  ALL_FEATURES,
  Atmosphere,
  AtmosphereRenderer,
  CB_AUTO_BAND,
  CELESTIAL_IDS,
  CELESTIAL_PRESETS,
  CLOUD_GENERA,
  CLOUD_GENERA_IDS,
  CLOUD_LABELS,
  CUBE_FACE_CAMERAS,
  DEFAULT_CAMERA,
  DEFAULT_CB_DISTANCE,
  DEFAULT_CB_SOFTNESS,
  DEFAULT_CELESTIAL,
  DEFAULT_GROUND,
  DEFAULT_LENS,
  DEFAULT_PARTICLES,
  DEFAULT_SUN,
  DEFAULT_SUNSET,
  DEFAULT_SUN_DISC,
  DISPLAY_P3_TO_SRGB,
  FEATURE,
  FILTER_IDS,
  FILTER_LABELS,
  FILTER_PRESETS,
  GROUND_IDS,
  GROUND_PRESETS,
  MOON_RELATIVE,
  NEUTRAL_TONE,
  NO_CLOUDS,
  NO_FEATURES,
  NO_POLARIZER,
  POLARIZER_IDS,
  POLARIZER_PRESETS,
  QUALITY_IDS,
  QUALITY_PRESETS,
  ResolutionGovernor,
  SRGB_TO_DISPLAY_P3,
  StateAnimator,
  TONE_IDS,
  TONE_PRESETS,
  TRUE_SUN_DISC,
  WEATHER_IDS,
  WEATHER_LABELS,
  WEATHER_PRESETS,
  aggregateCover,
  cameraForward,
  cbVolumetricShare,
  celestialLights,
  cloudGenusLabel,
  defaultCloudFeatures,
  defaultCloudMix,
  displayP3ToSrgb,
  featureKey,
  featureKeys,
  filterLabel,
  formatTod,
  isCelestialId,
  isFilterId,
  isGroundId,
  isPolarizerId,
  isToneId,
  isWeatherId,
  lerpWrapped,
  milkyWayFromBortle,
  mixMeasurement,
  nominalSolarPosition,
  parheliaPlates,
  parhelionAzimuth,
  probeLayout,
  qualityOf,
  renderCubeFaces,
  resolveCamera,
  resolveCelestial,
  resolveClouds,
  resolveConditions,
  resolveFilter,
  resolveGround,
  resolveLens,
  resolveParticles,
  resolvePolarizer,
  resolveQuality,
  resolveSun,
  resolveSunset,
  resolveTone,
  resolveWeather,
  sampleEnvironment,
  sampleFromLinear,
  sampleLightGrid,
  solarPosition,
  srgbToDisplayP3,
  summarizeProbe,
  toDate,
  toTimeOfDay,
  weatherLabel
};

