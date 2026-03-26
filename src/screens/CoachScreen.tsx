import { useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { askPromptCoach, getBackendUsage } from '../services/openaiCoach';
import { palette } from '../theme/palette';

type Props = {
  backendUrl: string;
  openaiApiKey: string;
  openaiModel: string;
  authToken: string;
};

export function CoachScreen({ backendUrl, openaiApiKey, openaiModel, authToken }: Props) {
  const [input, setInput] = useState('');
  const [answer, setAnswer] = useState(
    "Ecris ton besoin (ex: 'aide moi a rediger un prompt pour vendre mon app') puis appuie sur Analyser.",
  );
  const [loading, setLoading] = useState(false);
  const [usageText, setUsageText] = useState('Quota: non charge');

  const runCoach = async () => {
    if (!input.trim()) return;
    setLoading(true);
    try {
      const result = await askPromptCoach(input.trim(), {
        backendUrl,
        apiKey: openaiApiKey,
        model: openaiModel,
        authToken,
      });
      setAnswer(result);
      if (!openaiApiKey.trim()) {
        const usage = await getBackendUsage(backendUrl, authToken);
        if (usage) {
          setUsageText(
            `Quota restant aujourd hui: ${usage.remaining.requests} requetes, ${usage.remaining.promptChars} caracteres prompt`,
          );
        }
      }
    } catch (error) {
      setAnswer(`Impossible de contacter le service. ${(error as Error).message}`);
    } finally {
      setLoading(false);
    }
  };

  const refreshUsage = async () => {
    const usage = await getBackendUsage(backendUrl, authToken);
    if (!usage) {
      setUsageText('Quota indisponible (connecte toi ou backend inaccessible)');
      return;
    }
    setUsageText(
      `Quota restant aujourd hui: ${usage.remaining.requests} requetes, ${usage.remaining.promptChars} caracteres prompt`,
    );
  };

  return (
    <ScrollView contentContainerStyle={styles.page}>
      <View style={styles.card}>
        <Text style={styles.title}>Coach de prompts</Text>
        <Text style={styles.sub}>
          Donne ton objectif et recois une proposition de prompt ameliore. Mode actif:{' '}
          {openaiApiKey.trim() ? `API directe (${openaiModel})` : `Backend (${backendUrl})`}
        </Text>
        {!openaiApiKey.trim() && <Text style={styles.sub}>Session backend: {authToken.trim() ? 'connecte' : 'non connecte'}</Text>}
        <TextInput
          value={input}
          onChangeText={setInput}
          placeholder="Ex: Je veux un prompt pour creer un plan marketing IA sur 30 jours."
          placeholderTextColor="#94A3B8"
          multiline
          style={styles.input}
        />
        <TouchableOpacity style={styles.action} onPress={runCoach} disabled={loading}>
          <Text style={styles.actionText}>{loading ? 'Analyse en cours...' : 'Analyser'}</Text>
        </TouchableOpacity>
        {!openaiApiKey.trim() && (
          <TouchableOpacity style={styles.secondary} onPress={refreshUsage}>
            <Text style={styles.secondaryText}>Actualiser quota</Text>
          </TouchableOpacity>
        )}
        {loading && <ActivityIndicator color={palette.sun} />}
        {!openaiApiKey.trim() && <Text style={styles.meta}>{usageText}</Text>}
        <Text style={styles.label}>Reponse</Text>
        <Text style={styles.answer}>{answer}</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { padding: 16, paddingBottom: 32 },
  card: {
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#374151',
    backgroundColor: '#111827',
    padding: 16,
    gap: 10,
  },
  title: { color: palette.slate50, fontSize: 22, fontWeight: '800' },
  sub: { color: palette.slate300, fontSize: 14, lineHeight: 20 },
  input: {
    minHeight: 120,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: palette.steel,
    backgroundColor: palette.navy950,
    color: palette.slate50,
    paddingHorizontal: 12,
    paddingVertical: 10,
    textAlignVertical: 'top',
  },
  action: {
    backgroundColor: palette.emerald,
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
  },
  actionText: {
    color: '#052E2B',
    fontWeight: '800',
  },
  secondary: {
    backgroundColor: '#1F2937',
    borderWidth: 1,
    borderColor: '#4B5563',
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
  },
  secondaryText: {
    color: palette.slate50,
    fontWeight: '700',
  },
  meta: {
    color: palette.slate300,
    fontSize: 13,
  },
  label: {
    marginTop: 4,
    color: palette.sun,
    fontWeight: '700',
    fontSize: 14,
  },
  answer: {
    borderRadius: 10,
    borderWidth: 1,
    borderColor: palette.steel,
    backgroundColor: palette.navy950,
    color: '#E2E8F0',
    padding: 12,
    fontSize: 14,
    lineHeight: 21,
  },
});
