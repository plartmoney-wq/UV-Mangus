import {
  UniqualizationParams,
  PresetLevel,
  PRESET_RANGES,
  PARAM_RANGES,
  ParamRange,
} from './types';

// ─── Random value generator within a preset range ────────────────────────────
function randomInPreset(range: ParamRange, preset: PresetLevel, symmetric = false): number {
  const { min: absMin, max: absMax, step } = range;
  const amplitude = absMax - absMin;
  const { min: fracMin, max: fracMax } = PRESET_RANGES[preset];

  if (symmetric) {
    // For params centered at 0 (rotation, brightness, etc.)
    // Generate a magnitude in [fracMin, fracMax] * amplitude/2, then random sign
    const halfAmplitude = amplitude / 2;
    const magnitude = (fracMin + Math.random() * (fracMax - fracMin)) * halfAmplitude;
    const sign = Math.random() < 0.5 ? -1 : 1;
    const raw = sign * magnitude;
    return roundToStep(raw, step);
  } else {
    // For params with a natural minimum (zoom, crop, etc.)
    const rangeSize = (fracMin + Math.random() * (fracMax - fracMin)) * amplitude;
    const raw = absMin + rangeSize;
    return roundToStep(Math.max(absMin, Math.min(absMax, raw)), step);
  }
}

function roundToStep(value: number, step: number): number {
  return Math.round(value / step) * step;
}

// ─── Generate random params for a given preset ───────────────────────────────
export function generateParamsForPreset(preset: PresetLevel): UniqualizationParams {
  const g = PARAM_RANGES.geometry;
  const c = PARAM_RANGES.color;
  const t = PARAM_RANGES.texture;
  const a = PARAM_RANGES.audio;

  return {
    geometry: {
      rotation:    randomInPreset(g.rotation,   preset, true),
      zoom:        randomInPreset(g.zoom,        preset, false),
      cropTop:     randomInPreset(g.cropTop,     preset, false),
      cropBottom:  randomInPreset(g.cropBottom,  preset, false),
      cropLeft:    randomInPreset(g.cropLeft,    preset, false),
      cropRight:   randomInPreset(g.cropRight,   preset, false),
      horizontalFlip: false,
    },
    color: {
      brightness:  randomInPreset(c.brightness,  preset, true),
      contrast:    randomInPreset(c.contrast,    preset, false),
      saturation:  randomInPreset(c.saturation,  preset, false),
      gamma:       randomInPreset(c.gamma,       preset, false),
    },
    texture: {
      sharpness:   randomInPreset(t.sharpness,   preset, false),
      noise:       randomInPreset(t.noise,       preset, false),
      filmGrain:   randomInPreset(t.filmGrain,   preset, false),
      vignette:    randomInPreset(t.vignette,    preset, false),
    },
    audio: {
      pitchShift:  randomInPreset(a.pitchShift,  preset, true),
      speed:       randomInPreset(a.speed,       preset, false),
      volumeGain:  randomInPreset(a.volumeGain,  preset, true),
      eqTilt:      randomInPreset(a.eqTilt,      preset, true),
      ambientNoise:randomInPreset(a.ambientNoise,preset, false),
    },
    container: {
      reencodeVideo: true,
      randomizeMetadata: true,
      microTrimFrames: Math.floor(Math.random() * 5) + 1,
      bitrateVariation: 20 + Math.floor(Math.random() * 5), // CRF 20-24
      gopVariation: 30 + Math.floor(Math.random() * 30),    // GOP 30-60
      timestampJitter: true,
    },
  };
}

// ─── Default (zero) params ────────────────────────────────────────────────────
export function getDefaultParams(): UniqualizationParams {
  return {
    geometry: {
      rotation: 0,
      zoom: 1.00,
      cropTop: 0,
      cropBottom: 0,
      cropLeft: 0,
      cropRight: 0,
      horizontalFlip: false,
    },
    color: {
      brightness: 0,
      contrast: 1.00,
      saturation: 1.00,
      gamma: 1.00,
    },
    texture: {
      sharpness: 0,
      noise: 0,
      filmGrain: 0,
      vignette: 0,
    },
    audio: {
      pitchShift: 0,
      speed: 1.00,
      volumeGain: 0,
      eqTilt: 0,
      ambientNoise: 0,
    },
    container: {
      reencodeVideo: true,
      randomizeMetadata: true,
      microTrimFrames: Math.floor(Math.random() * 5) + 1,
      bitrateVariation: 20 + Math.floor(Math.random() * 5),
      gopVariation: 30 + Math.floor(Math.random() * 30),
      timestampJitter: true,
    },
  };
}

// ─── Compute "distance" between two param sets ────────────────────────────────
function paramsDistance(a: UniqualizationParams, b: UniqualizationParams): number {
  let dist = 0;
  dist += Math.abs(a.geometry.rotation - b.geometry.rotation) / 6.0;
  dist += Math.abs(a.geometry.zoom - b.geometry.zoom) / 0.15;
  dist += Math.abs(a.color.brightness - b.color.brightness) / 0.20;
  dist += Math.abs(a.color.contrast - b.color.contrast) / 0.20;
  dist += Math.abs(a.color.saturation - b.color.saturation) / 0.30;
  dist += Math.abs(a.color.gamma - b.color.gamma) / 0.20;
  dist += Math.abs(a.texture.noise - b.texture.noise) / 0.15;
  dist += Math.abs(a.texture.filmGrain - b.texture.filmGrain) / 0.20;
  dist += Math.abs(a.audio.pitchShift - b.audio.pitchShift) / 0.60;
  return dist;
}

// ─── Generate N distinct param sets for batch mode ───────────────────────────
export function generateBatchParams(preset: PresetLevel, count: number): UniqualizationParams[] {
  const results: UniqualizationParams[] = [];
  const MIN_DISTANCE = 1.5; // minimum total distance between any two sets
  const MAX_ATTEMPTS = 50;

  for (let i = 0; i < count; i++) {
    let params: UniqualizationParams;
    let attempts = 0;
    do {
      params = generateParamsForPreset(preset);
      attempts++;
    } while (
      attempts < MAX_ATTEMPTS &&
      results.some(existing => paramsDistance(existing, params) < MIN_DISTANCE)
    );
    results.push(params);
  }
  return results;
}

