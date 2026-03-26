import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import type { RootStackParamList } from '../../App';
import { CHAPTERS } from '../content';
import { palette } from '../theme/palette';

type Props = NativeStackScreenProps<RootStackParamList, 'Manuel'> & {
  readChapterIds: string[];
  favoriteChapterIds: string[];
  onReadChapter: (chapterId: string) => void;
  onToggleFavoriteChapter: (chapterId: string) => void;
};

export function ManualScreen({ readChapterIds, favoriteChapterIds, onReadChapter, onToggleFavoriteChapter }: Props) {
  const [activeChapterId, setActiveChapterId] = useState(CHAPTERS[0].id);
  const [search, setSearch] = useState('');
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const filteredChapters = useMemo(() => {
    return CHAPTERS.filter((chapter) => {
      const text = `${chapter.title} ${chapter.explanation} ${chapter.short}`.toLowerCase();
      const matchesSearch = text.includes(search.trim().toLowerCase());
      const matchesFavorites = favoritesOnly ? favoriteChapterIds.includes(chapter.id) : true;
      return matchesSearch && matchesFavorites;
    });
  }, [search, favoritesOnly, favoriteChapterIds]);

  const fallbackChapter = filteredChapters[0] ?? null;
  const activeChapter = useMemo(
    () => filteredChapters.find((chapter) => chapter.id === activeChapterId) ?? fallbackChapter,
    [activeChapterId, filteredChapters, fallbackChapter],
  );
  if (!activeChapter) {
    return (
      <ScrollView contentContainerStyle={styles.page}>
        <Text style={styles.sectionTitle}>Chapitres</Text>
        <TextInput
          value={search}
          onChangeText={setSearch}
          placeholder="Rechercher un chapitre..."
          placeholderTextColor="#94A3B8"
          style={styles.search}
        />
        <TouchableOpacity style={styles.filterButton} onPress={() => setFavoritesOnly((prev) => !prev)}>
          <Text style={styles.filterButtonText}>{favoritesOnly ? 'Afficher tous les chapitres' : 'Afficher favoris seulement'}</Text>
        </TouchableOpacity>
        <View style={styles.emptyCard}>
          <Text style={styles.emptyText}>Aucun chapitre ne correspond a ce filtre.</Text>
        </View>
      </ScrollView>
    );
  }

  const isRead = readChapterIds.includes(activeChapter.id);
  const isFavorite = favoriteChapterIds.includes(activeChapter.id);

  const markCurrentChapter = () => {
    onReadChapter(activeChapter.id);
  };

  return (
    <ScrollView contentContainerStyle={styles.page}>
      <Text style={styles.sectionTitle}>Chapitres</Text>
      <TextInput
        value={search}
        onChangeText={setSearch}
        placeholder="Rechercher un chapitre..."
        placeholderTextColor="#94A3B8"
        style={styles.search}
      />
      <TouchableOpacity style={styles.filterButton} onPress={() => setFavoritesOnly((prev) => !prev)}>
        <Text style={styles.filterButtonText}>{favoritesOnly ? 'Afficher tous les chapitres' : 'Afficher favoris seulement'}</Text>
      </TouchableOpacity>
      <View style={styles.chips}>
        {filteredChapters.map((chapter) => (
          <TouchableOpacity
            key={chapter.id}
            style={[styles.chip, chapter.id === activeChapterId && styles.chipActive]}
            onPress={() => setActiveChapterId(chapter.id)}
          >
            <Text style={[styles.chipText, chapter.id === activeChapterId && styles.chipTextActive]}>
              {chapter.short}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>{activeChapter.title}</Text>
        <Text style={styles.cardText}>{activeChapter.explanation}</Text>
        <Text style={styles.label}>Exemple de prompt</Text>
        <Text style={styles.promptBlock}>{activeChapter.promptExample}</Text>
        <Text style={styles.label}>Bonne pratique</Text>
        <Text style={styles.cardText}>{activeChapter.bestPractice}</Text>

        <TouchableOpacity style={styles.markButton} onPress={markCurrentChapter}>
          <Text style={styles.markButtonText}>{isRead ? 'Chapitre deja valide' : 'Marquer comme lu'}</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.favoriteButton} onPress={() => onToggleFavoriteChapter(activeChapter.id)}>
          <Text style={styles.favoriteButtonText}>{isFavorite ? 'Retirer des favoris' : 'Ajouter aux favoris'}</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { padding: 16, gap: 12, paddingBottom: 32 },
  sectionTitle: { color: palette.slate50, fontSize: 24, fontWeight: '800' },
  search: {
    borderRadius: 10,
    borderWidth: 1,
    borderColor: palette.steel,
    backgroundColor: palette.navy950,
    color: palette.slate50,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  filterButton: {
    backgroundColor: '#1F2937',
    borderColor: '#4B5563',
    borderWidth: 1,
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: 'center',
  },
  filterButtonText: {
    color: palette.slate50,
    fontWeight: '700',
  },
  emptyCard: {
    borderRadius: 12,
    borderWidth: 1,
    borderColor: palette.steel,
    backgroundColor: '#111827',
    padding: 14,
  },
  emptyText: {
    color: palette.slate300,
  },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    backgroundColor: palette.navy800,
    borderColor: palette.steel,
    borderWidth: 1,
    borderRadius: 999,
    paddingVertical: 7,
    paddingHorizontal: 12,
  },
  chipActive: { backgroundColor: '#0B3B2E', borderColor: palette.emerald },
  chipText: { color: palette.slate300, fontSize: 13, fontWeight: '700' },
  chipTextActive: { color: palette.emeraldSoft },
  card: {
    backgroundColor: '#111827',
    borderRadius: 16,
    padding: 16,
    borderColor: '#374151',
    borderWidth: 1,
    gap: 9,
  },
  cardTitle: { color: palette.slate50, fontSize: 22, fontWeight: '800' },
  cardText: { color: '#D1D5DB', fontSize: 15, lineHeight: 22 },
  label: { color: palette.sun, fontSize: 14, fontWeight: '700', marginTop: 6 },
  promptBlock: {
    backgroundColor: palette.navy950,
    borderColor: palette.steel,
    borderWidth: 1,
    borderRadius: 10,
    padding: 11,
    color: '#E2E8F0',
    fontSize: 14,
    lineHeight: 20,
  },
  markButton: {
    marginTop: 8,
    backgroundColor: '#052E2B',
    borderWidth: 1,
    borderColor: palette.emerald,
    borderRadius: 10,
    paddingVertical: 11,
    alignItems: 'center',
  },
  markButtonText: {
    color: palette.emeraldSoft,
    fontWeight: '700',
  },
  favoriteButton: {
    backgroundColor: '#78350F',
    borderWidth: 1,
    borderColor: palette.amber,
    borderRadius: 10,
    paddingVertical: 11,
    alignItems: 'center',
  },
  favoriteButtonText: {
    color: '#FEF3C7',
    fontWeight: '700',
  },
});
