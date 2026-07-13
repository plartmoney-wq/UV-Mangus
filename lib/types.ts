// ─── Uniqualization Parameter Types ───────────────────────────────────────────

export interface VideoGeometryParams {
  rotation: number;      // -3.000 to +3.000 degrees, step 0.005
  zoom: number;          // 1.00 to 1.15, step 0.01
  cropTop: number;       // 0.00 to 0.08, step 0.01
  cropBottom: number;    // 0.00 to 0.08, step 0.01
  cropLeft: number;      // 0.00 to 0.08, step 0.01
  cropRight: number;     // 0.00 to 0.08, step 0.01
  horizontalFlip: boolean; // manual mode only
}

export interface VideoColorParams {
  brightness: number;    // -0.10 to +0.10, step 0.01
  contrast: number;      // 0.90 to 1.10, step 0.01
  saturation: number;    // 0.85 to 1.15, step 0.01
  gamma: number;         // 0.90 to 1.10, step 0.01
}

export interface VideoTextureParams {
  sharpness: number;     // 0.00 to 0.50, step 0.01
  noise: number;         // 0.00 to 0.15, step 0.01
  filmGrain: number;     // 0.00 to 0.20, step 0.01
  vignette: number;      // 0.00 to 0.15, step 0.01
}

export interface AudioParams {
  pitchShift: number;    // -0.30 to +0.30 semitones, step 0.01
  speed: number;         // 0.97 to 1.03, step 0.01
  volumeGain: number;    // -0.05 to +0.05 dB, step 0.01
  eqTilt: number;        // -0.10 to +0.10, step 0.01
  ambientNoise: number;  // 0.00 to 0.05, step 0.01
}

export interface ContainerParams {
  // These are always randomized automatically
  reencodeVideo: boolean;  // always true
  randomizeMetadata: boolean; // always true
  microTrimFrames: number; // 1-5 frames
  bitrateVariation: number; // CRF 20-24
  gopVariation: number;    // keyframe interval variation
  timestampJitter: boolean; // always true
}

export interface UniqualizationParams {
  geometry: VideoGeometryParams;
  color: VideoColorParams;
  texture: VideoTextureParams;
  audio: AudioParams;
  container: ContainerParams;
}

export type PresetLevel = 'soft' | 'medium' | 'hard';

// ─── Preset Range Definitions ─────────────────────────────────────────────────
// Each preset defines a fraction of the max range to use for random generation
// Soft: 20-35%, Medium: 40-65%, Hard: 70-100%
export interface PresetRange {
  min: number; // fraction of max range
  max: number; // fraction of max range
}

export const PRESET_RANGES: Record<PresetLevel, PresetRange> = {
  soft:   { min: 0.20, max: 0.35 },
  medium: { min: 0.40, max: 0.65 },
  hard:   { min: 0.70, max: 1.00 },
};

export interface PresetInfo {
  id: PresetLevel;
  name: string;
  description: string;
  strengthLabel: string;
  strengthValue: number; // 0-1 for UI bar
}

export const PRESETS: PresetInfo[] = [
  {
    id: 'soft',
    name: 'Soft',
    description: 'Минимальные изменения. Почти незаметно для глаза, меняет технические параметры.',
    strengthLabel: 'Слабые изменения',
    strengthValue: 0.28,
  },
  {
    id: 'medium',
    name: 'Medium',
    description: 'Умеренные изменения. Баланс между незаметностью и технической уникальностью.',
    strengthLabel: 'Средние изменения',
    strengthValue: 0.53,
  },
  {
    id: 'hard',
    name: 'Hard',
    description: 'Максимальные изменения. Наибольшая вероятность обхода детектора дублей.',
    strengthLabel: 'Сильные изменения',
    strengthValue: 0.85,
  },
];

// ─── Parameter Ranges (absolute min/max) ─────────────────────────────────────
export interface ParamRange {
  min: number;
  max: number;
  step: number;
  default: number;
  label: string;
  unit?: string;
}

export const PARAM_RANGES = {
  geometry: {
    rotation:    { min: -3.000, max: 3.000,  step: 0.005, default: 0,    label: 'Поворот',     unit: '°' } as ParamRange,
    zoom:        { min: 1.00,   max: 1.15,   step: 0.01,  default: 1.00, label: 'Масштаб',     unit: 'x' } as ParamRange,
    cropTop:     { min: 0.00,   max: 0.08,   step: 0.01,  default: 0,    label: 'Кроп сверху', unit: '%' } as ParamRange,
    cropBottom:  { min: 0.00,   max: 0.08,   step: 0.01,  default: 0,    label: 'Кроп снизу',  unit: '%' } as ParamRange,
    cropLeft:    { min: 0.00,   max: 0.08,   step: 0.01,  default: 0,    label: 'Кроп слева',  unit: '%' } as ParamRange,
    cropRight:   { min: 0.00,   max: 0.08,   step: 0.01,  default: 0,    label: 'Кроп справа', unit: '%' } as ParamRange,
  },
  color: {
    brightness:  { min: -0.10,  max: 0.10,   step: 0.01,  default: 0,    label: 'Яркость'    } as ParamRange,
    contrast:    { min: 0.90,   max: 1.10,   step: 0.01,  default: 1.00, label: 'Контраст'   } as ParamRange,
    saturation:  { min: 0.85,   max: 1.15,   step: 0.01,  default: 1.00, label: 'Насыщенность'} as ParamRange,
    gamma:       { min: 0.90,   max: 1.10,   step: 0.01,  default: 1.00, label: 'Гамма'      } as ParamRange,
  },
  texture: {
    sharpness:   { min: 0.00,   max: 0.50,   step: 0.01,  default: 0,    label: 'Резкость'   } as ParamRange,
    noise:       { min: 0.00,   max: 0.15,   step: 0.01,  default: 0,    label: 'Шум'        } as ParamRange,
    filmGrain:   { min: 0.00,   max: 0.20,   step: 0.01,  default: 0,    label: 'Зерно'      } as ParamRange,
    vignette:    { min: 0.00,   max: 0.15,   step: 0.01,  default: 0,    label: 'Виньетка'   } as ParamRange,
  },
  audio: {
    pitchShift:  { min: -0.30,  max: 0.30,   step: 0.01,  default: 0,    label: 'Питч',       unit: 'ст' } as ParamRange,
    speed:       { min: 0.97,   max: 1.03,   step: 0.01,  default: 1.00, label: 'Скорость',   unit: 'x'  } as ParamRange,
    volumeGain:  { min: -0.05,  max: 0.05,   step: 0.01,  default: 0,    label: 'Громкость',  unit: 'дБ' } as ParamRange,
    eqTilt:      { min: -0.10,  max: 0.10,   step: 0.01,  default: 0,    label: 'EQ Наклон'  } as ParamRange,
    ambientNoise:{ min: 0.00,   max: 0.05,   step: 0.01,  default: 0,    label: 'Фоновый шум'} as ParamRange,
  },
};

// ─── Processing Job Types ─────────────────────────────────────────────────────
export type ProcessingMode = 'single' | 'batch';
export type ConfigMode = 'preset' | 'manual';

export interface ProcessingJob {
  id: string;
  sourceUri: string;
  sourceName: string;
  sourceDuration: number; // seconds
  mode: ProcessingMode;
  configMode: ConfigMode;
  preset?: PresetLevel;
  params?: UniqualizationParams;
  copyCount: number;
  createdAt: number;
}

export interface ProcessingResult {
  jobId: string;
  copyIndex: number;
  outputUri: string;
  outputName: string;
  params: UniqualizationParams;
  savedToGallery: boolean;
  createdAt: number;
}

export interface HistoryEntry {
  id: string;
  sourceVideoName: string;
  sourceDuration: number;
  preset: PresetLevel | 'manual';
  copyCount: number;
  completedAt: number;
  results: ProcessingResult[];
}
