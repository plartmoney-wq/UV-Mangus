import React, { useEffect, useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, FlatList, Pressable, Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { Image } from 'expo-image';
import { ScreenContainer } from '@/components/screen-container';
import { useColors } from '@/hooks/use-colors';
import { loadHistory } from '@/lib/history';
import { HistoryEntry } from '@/lib/types';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useFocusEffect } from 'expo-router';

export default function HomeScreen() {
  const colors = useColors();
  const router = useRouter();
  const [history, setHistory] = useState<HistoryEntry[]>([]);

  useFocusEffect(
    useCallback(() => {
      loadHistory().then(setHistory);
    }, [])
  );

  const handlePickVideo = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Videos,
      allowsEditing: false,
      quality: 1,
    });

    if (!result.canceled && result.assets.length > 0) {
      const asset = result.assets[0];
      const duration = asset.duration ? asset.duration / 1000 : 0;

      if (duration > 15.5) {
        Alert.alert(
          'Видео слишком длинное',
          `Максимальная длительность — 15 секунд. Ваше видео: ${duration.toFixed(1)} сек.`,
          [{ text: 'OK' }]
        );
        return;
      }

      router.push({
        pathname: '/mode',
        params: {
          uri: asset.uri,
          name: asset.fileName ?? 'video.mp4',
          duration: duration.toFixed(1),
          width: asset.width ?? 1080,
          height: asset.height ?? 1920,
        },
      });
    }
  };

  const formatDate = (ts: number) => {
    const d = new Date(ts);
    return d.toLocaleDateString('ru-RU', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
  };

  const presetLabel = (p: string) => {
    if (p === 'soft') return 'Soft';
    if (p === 'medium') return 'Medium';
    if (p === 'hard') return 'Hard';
    return 'Ручной';
  };

  return (
    <ScreenContainer containerClassName="bg-background" className="bg-background">
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.logoRow}>
          <View style={[styles.logoIcon, { backgroundColor: colors.primary }]}>
            <Text style={styles.logoEmoji}>🎬</Text>
          </View>
          <View>
            <Text style={[styles.appTitle, { color: colors.foreground }]}>Reels</Text>
            <Text style={[styles.appSubtitle, { color: colors.primary }]}>Uniqualizer</Text>
          </View>
        </View>
        <Text style={[styles.tagline, { color: colors.muted }]}>
          Создай уникальные копии видео для Reels
        </Text>
      </View>

      {/* Pick Video Button */}
      <View style={styles.ctaSection}>
        <Pressable
          onPress={handlePickVideo}
          style={({ pressed }) => [
            styles.pickButton,
            { backgroundColor: colors.primary, opacity: pressed ? 0.85 : 1 },
          ]}
        >
          <IconSymbol name="photo.on.rectangle" size={28} color="#fff" />
          <Text style={styles.pickButtonText}>Выбрать видео</Text>
        </Pressable>
        <Text style={[styles.hint, { color: colors.muted }]}>
          Видео до 15 секунд · MP4 / MOV
        </Text>
      </View>

      {/* Recent History */}
      {history.length > 0 && (
        <View style={styles.historySection}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Недавние</Text>
            <Pressable onPress={() => router.push('/history')}>
              <Text style={[styles.seeAll, { color: colors.primary }]}>Все →</Text>
            </Pressable>
          </View>
          <FlatList
            data={history.slice(0, 5)}
            keyExtractor={item => item.id}
            scrollEnabled={false}
            renderItem={({ item }) => (
              <View style={[styles.historyItem, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                <View style={[styles.historyIcon, { backgroundColor: colors.border }]}>
                  <IconSymbol name="film" size={20} color={colors.muted} />
                </View>
                <View style={styles.historyInfo}>
                  <Text style={[styles.historyName, { color: colors.foreground }]} numberOfLines={1}>
                    {item.sourceVideoName}
                  </Text>
                  <Text style={[styles.historyMeta, { color: colors.muted }]}>
                    {presetLabel(item.preset)} · {item.copyCount} {item.copyCount === 1 ? 'копия' : 'копий'} · {formatDate(item.completedAt)}
                  </Text>
                </View>
                <View style={[styles.historyBadge, { backgroundColor: colors.primary + '22' }]}>
                  <Text style={[styles.historyBadgeText, { color: colors.primary }]}>{item.copyCount}</Text>
                </View>
              </View>
            )}
          />
        </View>
      )}

      {history.length === 0 && (
        <View style={styles.emptyState}>
          <Text style={[styles.emptyIcon]}>🎥</Text>
          <Text style={[styles.emptyText, { color: colors.muted }]}>
            Выберите видео, чтобы начать уникализацию
          </Text>
        </View>
      )}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 8,
  },
  logoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 6,
  },
  logoIcon: {
    width: 48,
    height: 48,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoEmoji: {
    fontSize: 26,
  },
  appTitle: {
    fontSize: 24,
    fontWeight: '800',
    lineHeight: 28,
  },
  appSubtitle: {
    fontSize: 14,
    fontWeight: '600',
    lineHeight: 18,
    letterSpacing: 0.5,
  },
  tagline: {
    fontSize: 13,
    lineHeight: 18,
    marginTop: 4,
  },
  ctaSection: {
    paddingHorizontal: 20,
    paddingVertical: 24,
    alignItems: 'center',
  },
  pickButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 32,
    paddingVertical: 16,
    borderRadius: 20,
    width: '100%',
    justifyContent: 'center',
  },
  pickButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  hint: {
    fontSize: 12,
    marginTop: 10,
  },
  historySection: {
    paddingHorizontal: 20,
    flex: 1,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '700',
  },
  seeAll: {
    fontSize: 13,
    fontWeight: '600',
  },
  historyItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 8,
    gap: 12,
  },
  historyIcon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  historyInfo: {
    flex: 1,
  },
  historyName: {
    fontSize: 14,
    fontWeight: '600',
    lineHeight: 18,
  },
  historyMeta: {
    fontSize: 12,
    lineHeight: 16,
    marginTop: 2,
  },
  historyBadge: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  historyBadgeText: {
    fontSize: 14,
    fontWeight: '700',
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 40,
    paddingBottom: 60,
  },
  emptyIcon: {
    fontSize: 56,
    marginBottom: 16,
  },
  emptyText: {
    fontSize: 15,
    textAlign: 'center',
    lineHeight: 22,
  },
});
