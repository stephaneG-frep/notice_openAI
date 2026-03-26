import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import type { RootStackParamList } from '../../App';
import { QUIZ_QUESTIONS } from '../content';
import { palette } from '../theme/palette';

type Props = NativeStackScreenProps<RootStackParamList, 'Quiz'> & {
  previousBest: number;
  totalQuestions: number;
  onQuizFinished: (score: number) => void;
};

export function QuizScreen({ previousBest, onQuizFinished, totalQuestions }: Props) {
  const [quizIndex, setQuizIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);

  const currentQuestion = useMemo(() => QUIZ_QUESTIONS[quizIndex], [quizIndex]);

  const answer = async (option: string) => {
    let nextScore = score;
    if (option === currentQuestion.answer) {
      nextScore = score + 1;
      setScore(nextScore);
    }

    if (quizIndex + 1 >= QUIZ_QUESTIONS.length) {
      setDone(true);
      await onQuizFinished(nextScore);
      return;
    }
    setQuizIndex((prev) => prev + 1);
  };

  const restart = () => {
    setQuizIndex(0);
    setScore(0);
    setDone(false);
  };

  return (
    <ScrollView contentContainerStyle={styles.page}>
      <View style={styles.card}>
        <Text style={styles.topMeta}>
          Meilleur score actuel: {previousBest}/{totalQuestions}
        </Text>
        {!done ? (
          <>
            <Text style={styles.title}>
              Question {quizIndex + 1}/{QUIZ_QUESTIONS.length}
            </Text>
            <Text style={styles.question}>{currentQuestion.question}</Text>
            {currentQuestion.options.map((option) => (
              <TouchableOpacity key={option} style={styles.option} onPress={() => answer(option)}>
                <Text style={styles.optionText}>{option}</Text>
              </TouchableOpacity>
            ))}
          </>
        ) : (
          <>
            <Text style={styles.title}>Resultat final</Text>
            <Text style={styles.question}>
              Tu as obtenu {score}/{QUIZ_QUESTIONS.length}.
            </Text>
            <TouchableOpacity style={styles.retry} onPress={restart}>
              <Text style={styles.retryText}>Recommencer le quiz</Text>
            </TouchableOpacity>
          </>
        )}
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
    gap: 11,
  },
  topMeta: { color: palette.slate300, fontSize: 13 },
  title: { color: palette.slate50, fontSize: 22, fontWeight: '800' },
  question: { color: '#D1D5DB', fontSize: 15, lineHeight: 22 },
  option: {
    borderColor: '#4B5563',
    borderWidth: 1,
    borderRadius: 10,
    padding: 12,
    backgroundColor: '#1F2937',
  },
  optionText: {
    color: palette.slate50,
    fontWeight: '600',
  },
  retry: {
    marginTop: 8,
    backgroundColor: palette.amber,
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
  },
  retryText: {
    color: '#111827',
    fontWeight: '800',
  },
});
