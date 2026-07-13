import React, { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, Pressable, FlatList, Alert } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ScreenContainer } from '@/components/screen-container';
import { useColors } from '@/hooks/use-colors';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useKeepAwake } from 'expo-keep-awake';
import { processVideo, CancelToken } from '@/lib/processor';
import { saveHistoryEntry } from '@/lib/history';
import { UniqualizationParams, ProcessingResult, HistoryEntry, PresetLevel } from '@/lib/types';

export default function ProgressScreen() {
  const colors = useColors();
  const router = useRouter();
  useKeepAwake();

  const { uri, name, duration, mode, preset, copyCount, paramsJson } = useLocalSearchParams<{
    uri: string; name: string; duration: string;
    mode: string; preset: string; copyCount: string; paramsJson: string;
  }>();

  const count = parseInt(copyCount ?? '1', 10);
  const paramsList: UniqualizationParams[] = JSON.parse(paramsJson ?? '[]');

  const [progresses, setProgresses] = useState<number[]>(new Array(count).fill(0));
  const [statuses, setStatuses] = useState<('pending' | 'processing' | 'done' | 'cancelled')[]>(
    new Array(count).fill('pending')
  );
  const [results, setResults] = useState<(ProcessingResult | null)[]>(new Array(count).fill(null));
  const [isDone, setIsDone] = useState(false);
  const cancelTokenRef = useRef<CancelToken>({ cancelled: false });
  const jobId = useRef(Date.now().toString()).current;

  const overallProgress = progresses.reduce((a, b) => a + b, 0) / count;

  useEffect(() => {
    runProcessing();
    return () => { cancelTokenRef.current.cancelled = true; };
  }, []);

  const runProcessing = async () => {
    const allResults: (ProcessingResult | null)[] = [];

    for (let i = 0; i < count; i++) {
      if (cancelTokenRef.current.cancelled) break;

      setStatuses(s => { const n = [...s]; n[i] = 'processing'; return n; });

      const result = await processVideo(
        uri,
        name ?? 'video.mp4',
        paramsList[i],
        i,
        jobId,
        (idx, progress) => {
          setProgresses(p => { const n = [...p]; n[idx] = progress; return n; });
        },
        cancelTokenRef.current,
      );

      allResults.push(result);
      setResults([...allResults, ...new Array(count - allResults.length).fill(null)]);

      if (result) {
        setStatuses(s => { const n = [...s]; n[i] = 'done'; return n; });
      } else {
        setStatuses(s => { const n = [...s]; n[i] = 'cancelled'; return n; });
      }
    }

    if (!cancelTokenRef.current.cancelled) {
      // Save to history
      const validResults = allResults.filter(Boolean) as ProcessingResult[];
      const entry: HistoryEntry = {
        id: jobId,
        sourceVideoName: name ?? 'video.mp4',
        sourceDuration: parseFloat(duration ?? '0'),
        preset: (preset as PresetLevel) ?? 'manual',
        copyCount: validResults.length,
        completedAt: Date.now(),
        results: validResults,
      };
      await saveHistoryEntry(entry);
      setIsDone(true);

      // Navigate to results
      router.replace({
        pathname: '/results',
        params: {
          resultsJson: JSON.stringify(validResults),
          sourceVideoName: name ?? 'video.mp4',
        },
      });
    }
  };

  const handleCancel = () => {
    Alert.alert('Отмена', 'Прервать обработку?', [
      { text: 'Нет' },
      {
        text: 'Да, отменить',
        style: 'destructive',
        onPress: () => {
          cancelTokenRef.current.cancelled = true;
          router.back();
        },
      },
    ]);
  };

  const statusIcon = (s: string) => {
    if (s === 'done') return '✅';
    if (s === 'processing') return '⏳';
    if (s === 'cancelled') return '❌';
    return '⏸';
  };

  return (
    <ScreenContainer containerClassName="bg-background" className="bg-background">
      <View style={styles.container}>
        <Text style={[styles.title, { color: colors.foreground }]}>Обработка видео</Text>
        <Text style={[styles.subtitle, { color: colors.muted }]}>{name}</Text>

        {/* Overall progress */}
        <View style={styles.overallSection}>
          <View style={styles.progressLabelRow}>
            <Text style={[styles.progressLabel, { color: colors.muted }]}>Общий прогресс</Text>
            <Text style={[styles.progressPct, { color: colors.foreground }]}>
              {Math.round(overallProgress * 100)}%
            </Text>
          </View>
          <View style={[styles.progressTrack, { backgroundColor: colors.border }]}>
            <View style={[styles.progressFill, { width: `${overallProgress * 100}%` as any, backgroundColor: colors.primary }]} />
          </View>
        </View>

        {/* Per-copy list */}
        <FlatList
          data={statuses}
          keyExtractor={(_, i) => String(i)}
          style={styles.list}
          renderItem={({ item: status, index }) => (
            <View style={[styles.copyItem, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              <Text style={styles.copyStatusIcon}>{statusIcon(status)}</Text>
              <View style={styles.copyInfo}>
                <Text style={[styles.copyName, { color: colors.foreground }]}>
                  Копия {index + 1}
                </Text>
                <View style={[styles.copyTrack, { backgroundColor: colors.border }]}>
                  <View style={[
                    styles.copyFill,
                    {
                      width: `${(progresses[index] ?? 0) * 100}%` as any,
                      backgroundColor: status === 'done' ? colors.success : colors.primary,
                    },
                  ]} />
                </View>
              </View>
              <Text style={[styles.copyPct, { color: colors.muted }]}>
                {Math.round((progresses[index] ?? 0) * 100)}%
              </Text>
            </View>
          )}
        />

        {/* Cancel */}
        {!isDone && (
          <Pressable
            onPress={handleCancel}
            style={({ pressed }) => [
              styles.cancelBtn,
              { borderColor: colors.error, opacity: pressed ? 0.7 : 1 },
            ]}
          >
            <IconSymbol name="xmark.circle.fill" size={20} color={colors.error} />
            <Text style={[styles.cancelText, { color: colors.error }]}>Отмена</Text>
          </Pressable>
        )}
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  title: { fontSize: 22, fontWeight: '800', marginBottom: 4 },
  subtitle: { fontSize: 13, marginBottom: 24 },
  overallSection: { marginBottom: 24 },
  progressLabelRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  progressLabel: { fontSize: 13 },
  progressPct: { fontSize: 13, fontWeight: '700' },
  progressTrack: { height: 8, borderRadius: 4, overflow: 'hidden' },
  progressFill: { height: 8, borderRadius: 4 },
  list: { flex: 1 },
  copyItem: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    padding: 12, borderRadius: 12, borderWidth: 1, marginBottom: 10,
  },
  copyStatusIcon: { fontSize: 20 },
  copyInfo: { flex: 1 },
  copyName: { fontSize: 13, fontWeight: '600', marginBottom: 6 },
  copyTrack: { height: 4, borderRadius: 2, overflow: 'hidden' },
  copyFill: { height: 4, borderRadius: 2 },
  copyPct: { fontSize: 12, fontWeight: '600', minWidth: 36, textAlign: 'right' },
  cancelBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 8, paddingVertical: 14, borderRadius: 14, borderWidth: 1.5, marginTop: 16,
  },
  cancelText: { fontSize: 16, fontWeight: '600' },
});
