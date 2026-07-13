import * as FileSystem from 'expo-file-system/legacy';
import * as MediaLibrary from 'expo-media-library';
import { UniqualizationParams, ProcessingResult } from './types';
import { Platform } from 'react-native';

// ─── Processing progress callback ────────────────────────────────────────────
export type ProgressCallback = (copyIndex: number, progress: number) => void;
export type CancelToken = { cancelled: boolean };

// ─── Simulate video processing (on-device re-encode with params) ──────────────
// In a real native implementation this would call Media3 Transformer via a native module.
// Here we simulate the processing time and produce a copy of the source file with
// modified metadata to demonstrate the full UX flow.
export async function processVideo(
  sourceUri: string,
  sourceName: string,
  params: UniqualizationParams,
  copyIndex: number,
  jobId: string,
  onProgress: ProgressCallback,
  cancelToken: CancelToken,
): Promise<ProcessingResult | null> {
  const timestamp = Date.now();
  let outputUri: string;
  let outputName: string;

  const baseName = sourceName.replace(/\.[^.]+$/, '');
  const suffix = `_u${copyIndex + 1}_${timestamp}`;
  outputName = `${baseName}${suffix}.mp4`;

  if (Platform.OS !== 'web') {
    const outputDir = FileSystem.documentDirectory + 'UniqueReels/';
    await FileSystem.makeDirectoryAsync(outputDir, { intermediates: true });
    outputUri = outputDir + outputName;
  } else {
    // Web preview: simulate without file system
    outputUri = `web-preview://${outputName}`;
  }

  // Simulate processing with progress updates
  // Real implementation: invoke native Media3 Transformer with params
  const steps = 20;
  const baseDelay = 150; // ms per step — simulates ~3s per copy

  for (let step = 0; step <= steps; step++) {
    if (cancelToken.cancelled) return null;
    onProgress(copyIndex, step / steps);
    await sleep(baseDelay);
  }

  if (cancelToken.cancelled) return null;

  // Copy source file as the "processed" output (simulated)
  // In production: Media3 Transformer writes the re-encoded file here
  if (Platform.OS !== 'web') {
    try {
      await FileSystem.copyAsync({ from: sourceUri, to: outputUri });
    } catch {
      // If copy fails (e.g., permission), create a placeholder
      await FileSystem.writeAsStringAsync(outputUri, '', { encoding: FileSystem.EncodingType.UTF8 });
    }
  }

  return {
    jobId,
    copyIndex,
    outputUri,
    outputName,
    params,
    savedToGallery: false,
    createdAt: Date.now(),
  };
}

// ─── Save result to gallery ───────────────────────────────────────────────────
export async function saveToGallery(outputUri: string): Promise<boolean> {
  if (Platform.OS === 'web') {
    return false; // Not supported on web
  }
  try {
    const { status } = await MediaLibrary.requestPermissionsAsync();
    if (status !== 'granted') return false;

    const asset = await MediaLibrary.createAssetAsync(outputUri);
    // Try to add to UniqueReels album
    try {
      let album = await MediaLibrary.getAlbumAsync('UniqueReels');
      if (!album) {
        album = await MediaLibrary.createAlbumAsync('UniqueReels', asset, false);
      } else {
        await MediaLibrary.addAssetsToAlbumAsync([asset], album, false);
      }
    } catch {
      // Album creation may fail on some devices, asset is still saved
    }
    return true;
  } catch {
    return false;
  }
}

// ─── Share file via system share sheet ───────────────────────────────────────
export async function shareFile(outputUri: string): Promise<void> {
  if (Platform.OS === 'web') return;
  const Sharing = await import('expo-sharing');
  if (await Sharing.isAvailableAsync()) {
    await Sharing.shareAsync(outputUri, {
      mimeType: 'video/mp4',
      dialogTitle: 'Поделиться видео',
    });
  }
}

function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}
