import { LinearGradient } from 'expo-linear-gradient';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import type { RootStackParamList } from '../../App';
import { palette } from '../theme/palette';

type Props = NativeStackScreenProps<RootStackParamList, 'Accueil'> & {
  stats: {
    chaptersRead: number;
    totalChapters: number;
    quizAttempts: number;
    quizBestScore: number;
    quizTotal: number;
    favoriteCount: number;
  };
};

export function HomeScreen({ navigation, stats }: Props) {
  return (
    <LinearGradient colors={[palette.navy900, palette.navy800, palette.navy950]} style={styles.page}>
      <View style={styles.content}>
        <Text style={styles.title}>Apprendre l'IA de facon pratique</Text>
        <Text style={styles.subtitle}>
          Manuel mobile avec exemples de prompts, quiz et coach pour progresser chaque jour.
        </Text>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Progression</Text>
          <Text style={styles.cardLine}>
            Chapitres lus: {stats.chaptersRead}/{stats.totalChapters}
          </Text>
          <Text style={styles.cardLine}>Tentatives quiz: {stats.quizAttempts}</Text>
          <Text style={styles.cardLine}>
            Meilleur score: {stats.quizBestScore}/{stats.quizTotal}
          </Text>
          <Text style={styles.cardLine}>Favoris: {stats.favoriteCount}</Text>
        </View>

        <TouchableOpacity style={styles.buttonPrimary} onPress={() => navigation.navigate('Manuel')}>
          <Text style={styles.buttonPrimaryText}>Lire le manuel</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.buttonSecondary} onPress={() => navigation.navigate('Quiz')}>
          <Text style={styles.buttonSecondaryText}>Passer le quiz</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.buttonCoach} onPress={() => navigation.navigate('Coach')}>
          <Text style={styles.buttonCoachText}>Parler au coach prompts</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.buttonSettings} onPress={() => navigation.navigate('Parametres')}>
          <Text style={styles.buttonSettingsText}>Ouvrir les parametres</Text>
        </TouchableOpacity>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  content: { flex: 1, padding: 18, gap: 12, justifyContent: 'center' },
  title: { color: palette.slate50, fontSize: 30, lineHeight: 36, fontWeight: '800' },
  subtitle: { color: palette.slate300, fontSize: 16, lineHeight: 23 },
  card: {
    marginTop: 8,
    borderRadius: 14,
    borderColor: palette.steel,
    borderWidth: 1,
    backgroundColor: '#111827',
    padding: 14,
    gap: 6,
  },
  cardTitle: { color: palette.sun, fontSize: 16, fontWeight: '800' },
  cardLine: { color: palette.slate100, fontSize: 14 },
  buttonPrimary: { backgroundColor: palette.amber, borderRadius: 12, paddingVertical: 13, alignItems: 'center' },
  buttonPrimaryText: { color: '#111827', fontWeight: '800' },
  buttonSecondary: { backgroundColor: '#1F2937', borderRadius: 12, paddingVertical: 13, alignItems: 'center', borderColor: '#374151', borderWidth: 1 },
  buttonSecondaryText: { color: palette.slate50, fontWeight: '700' },
  buttonCoach: { backgroundColor: '#052E2B', borderRadius: 12, paddingVertical: 13, alignItems: 'center', borderColor: palette.emerald, borderWidth: 1 },
  buttonCoachText: { color: palette.emeraldSoft, fontWeight: '700' },
  buttonSettings: { backgroundColor: '#1E293B', borderRadius: 12, paddingVertical: 13, alignItems: 'center', borderColor: palette.steel, borderWidth: 1 },
  buttonSettingsText: { color: palette.slate50, fontWeight: '700' },
});
