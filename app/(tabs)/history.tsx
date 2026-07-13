import React, { useCallback, useState } from 'react';
import { View, Text, StyleSheet, FlatList, Pressable, Alert } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { ScreenContainer } from '@/components/screen-container';
import { useColors } from '@/hooks/use-colors';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { loadHistory, clearHistory } from '@/lib/history';
import { HistoryEntry } from '@/lib/types';

export default function HistoryScreen() {
  const colors = useColors();
  const [history, setHistory] = useState<HistoryEntry[]>([]);

  useFocusEffect(
    useCallback(() => {
      loadHistory().then(setHistory);
    }, [])
  );

  const handleClear = () => {
    Alert.alert('Очистить историю', 'Удалить всю историю обработок?', [
      { text: 'Отмена' },
      {
        text: 'Удалить',
        style: 'destructive',
        onPress: async () => {
          await clearHistory();
          setHistory([]);
        },
      },
    ]);
  };

  const formatDate = (ts: number) => {
    const d = new Date(ts);
    return d.toLocaleDateString('ru-RU', {
      day: '2-digit', month: 'short', year: 'numeric',
      hour: '2-digit', minute: '2-digit',
    });
  };

  const presetLabel = (p: string) => {
    if (p === 'soft') return 'Soft';
    if (p === 'medium') return 'Medium';
    if (p === 'hard') return 'Hard';
    return 'Ручной';
  };

  const presetColor = (p: string, colors: any) => {
    if (p === 'soft') return colors.success;
    if (p === 'medium') return colors.warning;
    if (p === 'hard') return colors.error;
    return colors.primary;
  };

  return (
    <ScreenContainer containerClassName="bg-background" className="bg-background">
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={[styles.title, { color: colors.foreground }]}>История</Text>
          {history.length > 0 && (
            <Pressable
              onPress={handleClear}
              style={({ pressed }) => [{ opacity: pressed ? 0.6 : 1 }]}
            >
              <Text style={[styles.clearBtn, { color: colors.error }]}>Очистить</Text>
            </Pressable>
          )}
        </View>

        {history.length === 0 ? (
          <View style={styles.empty}>
            <Text style={styles.emptyIcon}>📋</Text>
            <Text style={[styles.emptyText, { color: colors.muted }]}>
              История пуста. Обработайте видео, чтобы увидеть записи здесь.
            </Text>
          </View>
        ) : (
          <FlatList
            data={history}
            keyExtractor={item => item.id}
            renderItem={({ item }) => (
              <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                <View style={styles.cardHeader}>
                  <View style={[styles.cardIcon, { backgroundColor: colors.border }]}>
                    <IconSymbol name="film" size={22} color={colors.muted} />
                  </View>
                  <View style={styles.cardInfo}>
                    <Text style={[styles.cardName, { color: colors.foreground }]} numberOfLines={1}>
                      {item.sourceVideoName}
                    </Text>
                    <Text style={[styles.cardDate, { color: colors.muted }]}>
                      {formatDate(item.completedAt)}
                    </Text>
                  </View>
                  <View style={[styles.presetBadge, { backgroundColor: presetColor(item.preset, colors) + '22' }]}>
                    <Text style={[styles.presetBadgeText, { color: presetColor(item.preset, colors) }]}>
                      {presetLabel(item.preset)}
                    </Text>
                  </View>
                </View>
                <View style={[styles.cardFooter, { borderTopColor: colors.border }]}>
                  <Text style={[styles.cardMeta, { color: colors.muted }]}>
                    {item.copyCount} {item.copyCount === 1 ? 'копия создана' : item.copyCount < 5 ? 'копии создано' : 'копий создано'}
                  </Text>
                  <Text style={[styles.cardDuration, { color: colors.muted }]}>
                    {item.sourceDuration.toFixed(1)} сек
                  </Text>
                </View>
              </View>
            )}
          />
        )}
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  title: { fontSize: 22, fontWeight: '800' },
  clearBtn: { fontSize: 14, fontWeight: '600' },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingBottom: 60 },
  emptyIcon: { fontSize: 52, marginBottom: 16 },
  emptyText: { fontSize: 15, textAlign: 'center', lineHeight: 22 },
  card: { borderRadius: 14, borderWidth: 1, marginBottom: 12, overflow: 'hidden' },
  cardHeader: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14 },
  cardIcon: { width: 44, height: 44, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  cardInfo: { flex: 1 },
  cardName: { fontSize: 14, fontWeight: '700', lineHeight: 18 },
  cardDate: { fontSize: 12, marginTop: 2 },
  presetBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  presetBadgeText: { fontSize: 12, fontWeight: '700' },
  cardFooter: {
    flexDirection: 'row', justifyContent: 'space-between',
    paddingHorizontal: 14, paddingVertical: 10, borderTopWidth: 1,
  },
  cardMeta: { fontSize: 12 },
  cardDuration: { fontSize: 12 },
});

