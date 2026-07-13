import React, { useState } from 'react';
import { View, Text, StyleSheet, FlatList, Pressable, Alert } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ScreenContainer } from '@/components/screen-container';
import { useColors } from '@/hooks/use-colors';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { saveToGallery, shareFile } from '@/lib/processor';
import { ProcessingResult } from '@/lib/types';

export default function ResultsScreen() {
  const colors = useColors();
  const router = useRouter();
  const { resultsJson, sourceVideoName } = useLocalSearchParams<{
    resultsJson: string; sourceVideoName: string;
  }>();

  const results: ProcessingResult[] = JSON.parse(resultsJson ?? '[]');
  const [savedItems, setSavedItems] = useState<Set<number>>(new Set());
  const [savingAll, setSavingAll] = useState(false);

  const handleSave = async (result: ProcessingResult) => {
    const ok = await saveToGallery(result.outputUri);
    if (ok) {
      setSavedItems(s => new Set([...s, result.copyIndex]));
      Alert.alert('Сохранено', `${result.outputName} сохранён в галерею (альбом UniqueReels).`);
    } else {
      Alert.alert('Ошибка', 'Не удалось сохранить. Проверьте разрешения.');
    }
  };

  const handleShare = async (result: ProcessingResult) => {
    await shareFile(result.outputUri);
  };

  const handleSaveAll = async () => {
    setSavingAll(true);
    let saved = 0;
    for (const r of results) {
      if (!savedItems.has(r.copyIndex)) {
        const ok = await saveToGallery(r.outputUri);
        if (ok) {
          setSavedItems(s => new Set([...s, r.copyIndex]));
          saved++;
        }
      }
    }
    setSavingAll(false);
    Alert.alert('Готово', `Сохранено ${saved} файлов в галерею (альбом UniqueReels).`);
  };

  const getParamSummary = (r: ProcessingResult) => {
    const g = r.params.geometry;
    const c = r.params.color;
    return `Поворот: ${g.rotation.toFixed(3)}° · Zoom: ${g.zoom.toFixed(2)}x · Яркость: ${c.brightness >= 0 ? '+' : ''}${c.brightness.toFixed(2)}`;
  };

  return (
    <ScreenContainer containerClassName="bg-background" className="bg-background">
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <Text style={[styles.title, { color: colors.foreground }]}>Результаты</Text>
            <Text style={[styles.subtitle, { color: colors.muted }]}>
              {results.length} {results.length === 1 ? 'копия' : results.length < 5 ? 'копии' : 'копий'} · {sourceVideoName}
            </Text>
          </View>
          <View style={[styles.countBadge, { backgroundColor: colors.primary }]}>
            <Text style={styles.countBadgeText}>{results.length}</Text>
          </View>
        </View>

        {/* Save All */}
        {results.length > 1 && (
          <Pressable
            onPress={handleSaveAll}
            disabled={savingAll}
            style={({ pressed }) => [
              styles.saveAllBtn,
              { backgroundColor: colors.success, opacity: pressed || savingAll ? 0.7 : 1 },
            ]}
          >
            <IconSymbol name="square.and.arrow.down" size={20} color="#fff" />
            <Text style={styles.saveAllText}>
              {savingAll ? 'Сохранение...' : 'Сохранить все в галерею'}
            </Text>
          </Pressable>
        )}

        {/* Results list */}
        <FlatList
          data={results}
          keyExtractor={item => String(item.copyIndex)}
          style={styles.list}
          renderItem={({ item }) => {
            const isSaved = savedItems.has(item.copyIndex);
            return (
              <View style={[styles.resultCard, { backgroundColor: colors.surface, borderColor: isSaved ? colors.success : colors.border }]}>
                <View style={styles.resultHeader}>
                  <View style={[styles.resultThumb, { backgroundColor: colors.border }]}>
                    <IconSymbol name="film" size={28} color={colors.muted} />
                    {isSaved && (
                      <View style={[styles.savedOverlay, { backgroundColor: colors.success }]}>
                        <Text style={styles.savedCheck}>✓</Text>
                      </View>
                    )}
                  </View>
                  <View style={styles.resultInfo}>
                    <Text style={[styles.resultName, { color: colors.foreground }]} numberOfLines={1}>
                      {item.outputName}
                    </Text>
                    <Text style={[styles.resultParams, { color: colors.muted }]} numberOfLines={2}>
                      {getParamSummary(item)}
                    </Text>
                    {isSaved && (
                      <Text style={[styles.savedLabel, { color: colors.success }]}>✅ Сохранено в галерею</Text>
                    )}
                  </View>
                </View>
                <View style={styles.resultActions}>
                  <Pressable
                    onPress={() => handleSave(item)}
                    disabled={isSaved}
                    style={({ pressed }) => [
                      styles.actionBtn,
                      { backgroundColor: isSaved ? colors.border : colors.success, opacity: pressed ? 0.7 : 1 },
                    ]}
                  >
                    <IconSymbol name="square.and.arrow.down" size={16} color="#fff" />
                    <Text style={styles.actionBtnText}>{isSaved ? 'Сохранено' : 'Сохранить'}</Text>
                  </Pressable>
                  <Pressable
                    onPress={() => handleShare(item)}
                    style={({ pressed }) => [
                      styles.actionBtn,
                      { backgroundColor: colors.primary, opacity: pressed ? 0.7 : 1 },
                    ]}
                  >
                    <IconSymbol name="square.and.arrow.up" size={16} color="#fff" />
                    <Text style={styles.actionBtnText}>Поделиться</Text>
                  </Pressable>
                </View>
              </View>
            );
          }}
        />

        {/* Process another */}
        <Pressable
          onPress={() => router.dismissAll()}
          style={({ pressed }) => [
            styles.anotherBtn,
            { borderColor: colors.primary, opacity: pressed ? 0.7 : 1 },
          ]}
        >
          <IconSymbol name="arrow.clockwise" size={18} color={colors.primary} />
          <Text style={[styles.anotherText, { color: colors.primary }]}>Обработать ещё одно видео</Text>
        </Pressable>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 },
  headerLeft: { flex: 1 },
  title: { fontSize: 22, fontWeight: '800' },
  subtitle: { fontSize: 13, marginTop: 3 },
  countBadge: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  countBadgeText: { color: '#fff', fontSize: 18, fontWeight: '800' },
  saveAllBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 8, paddingVertical: 12, borderRadius: 12, marginBottom: 16,
  },
  saveAllText: { color: '#fff', fontSize: 15, fontWeight: '700' },
  list: { flex: 1 },
  resultCard: { borderRadius: 14, borderWidth: 1, padding: 14, marginBottom: 12 },
  resultHeader: { flexDirection: 'row', gap: 12, marginBottom: 12 },
  resultThumb: {
    width: 56, height: 56, borderRadius: 10,
    alignItems: 'center', justifyContent: 'center', overflow: 'hidden',
  },
  savedOverlay: {
    position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
    alignItems: 'center', justifyContent: 'center', opacity: 0.85,
  },
  savedCheck: { color: '#fff', fontSize: 22, fontWeight: '800' },
  resultInfo: { flex: 1 },
  resultName: { fontSize: 13, fontWeight: '700', lineHeight: 18 },
  resultParams: { fontSize: 11, lineHeight: 16, marginTop: 3 },
  savedLabel: { fontSize: 11, marginTop: 4, fontWeight: '600' },
  resultActions: { flexDirection: 'row', gap: 8 },
  actionBtn: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 6, paddingVertical: 10, borderRadius: 10,
  },
  actionBtnText: { color: '#fff', fontSize: 13, fontWeight: '600' },
  anotherBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 8, paddingVertical: 14, borderRadius: 14, borderWidth: 1.5, marginTop: 12,
  },
  anotherText: { fontSize: 15, fontWeight: '600' },
});
