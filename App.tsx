import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { CHAPTERS, QUIZ_QUESTIONS } from './src/content';
import { HomeScreen } from './src/screens/HomeScreen';
import { ManualScreen } from './src/screens/ManualScreen';
import { QuizScreen } from './src/screens/QuizScreen';
import { CoachScreen } from './src/screens/CoachScreen';
import { SettingsScreen } from './src/screens/SettingsScreen';
import { ProgressState, clearStoredProgress, getStoredProgress, saveStoredProgress } from './src/storage/progressStorage';
import { AppSettings, DEFAULT_SETTINGS, getStoredSettings, saveStoredSettings } from './src/storage/settingsStorage';
import { palette } from './src/theme/palette';

export type RootStackParamList = {
  Accueil: undefined;
  Manuel: undefined;
  Quiz: undefined;
  Coach: undefined;
  Parametres: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

const INITIAL_PROGRESS: ProgressState = {
  readChapterIds: [],
  favoriteChapterIds: [],
  quizAttempts: 0,
  quizBestScore: 0,
};

export default function App() {
  const [isLoading, setIsLoading] = useState(true);
  const [progress, setProgress] = useState<ProgressState>(INITIAL_PROGRESS);
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);

  useEffect(() => {
    let active = true;
    (async () => {
      const stored = await getStoredProgress();
      const storedSettings = await getStoredSettings();
      if (active) {
        setProgress(stored ?? INITIAL_PROGRESS);
        setSettings(storedSettings ?? DEFAULT_SETTINGS);
        setIsLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, []);

  const markChapterRead = async (chapterId: string) => {
    const next = {
      ...progress,
      readChapterIds: progress.readChapterIds.includes(chapterId)
        ? progress.readChapterIds
        : [...progress.readChapterIds, chapterId],
    };
    setProgress(next);
    await saveStoredProgress(next);
  };

  const saveQuizResult = async (score: number) => {
    const next = {
      ...progress,
      quizAttempts: progress.quizAttempts + 1,
      quizBestScore: Math.max(progress.quizBestScore, score),
    };
    setProgress(next);
    await saveStoredProgress(next);
  };

  const saveBackendUrl = async (url: string) => {
    const next = { ...settings, backendUrl: url };
    setSettings(next);
    await saveStoredSettings(next);
  };

  const saveOpenAiSettings = async (apiKey: string, model: string) => {
    const next = { ...settings, openaiApiKey: apiKey, openaiModel: model };
    setSettings(next);
    await saveStoredSettings(next);
  };

  const clearOpenAiApiKey = async () => {
    const next = { ...settings, openaiApiKey: '' };
    setSettings(next);
    await saveStoredSettings(next);
  };

  const saveAuthSession = async (authToken: string, userEmail: string) => {
    const next = { ...settings, authToken, userEmail };
    setSettings(next);
    await saveStoredSettings(next);
  };

  const clearAuthSession = async () => {
    const next = { ...settings, authToken: '', userEmail: '' };
    setSettings(next);
    await saveStoredSettings(next);
  };

  const resetProgress = async () => {
    await clearStoredProgress();
    setProgress(INITIAL_PROGRESS);
  };

  const toggleFavoriteChapter = async (chapterId: string) => {
    const exists = progress.favoriteChapterIds.includes(chapterId);
    const next = {
      ...progress,
      favoriteChapterIds: exists
        ? progress.favoriteChapterIds.filter((id) => id !== chapterId)
        : [...progress.favoriteChapterIds, chapterId],
    };
    setProgress(next);
    await saveStoredProgress(next);
  };

  const chaptersRead = progress.readChapterIds.length;
  const totalChapters = CHAPTERS.length;
  const quizTotal = QUIZ_QUESTIONS.length;

  const appStats = useMemo(
    () => ({
      chaptersRead,
      totalChapters,
      quizAttempts: progress.quizAttempts,
      quizBestScore: progress.quizBestScore,
      quizTotal,
      favoriteCount: progress.favoriteChapterIds.length,
    }),
    [chaptersRead, totalChapters, progress.quizAttempts, progress.quizBestScore, quizTotal, progress.favoriteChapterIds.length],
  );

  if (isLoading) {
    return (
      <View style={styles.loading}>
        <StatusBar style="light" />
        <ActivityIndicator color={palette.sun} size="large" />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <StatusBar style="light" />
      <Stack.Navigator
        initialRouteName="Accueil"
        screenOptions={{
          headerStyle: { backgroundColor: palette.navy900 },
          headerTintColor: palette.slate50,
          contentStyle: { backgroundColor: palette.navy950 },
          headerTitleStyle: { fontWeight: '800' },
        }}
      >
        <Stack.Screen name="Accueil" options={{ title: 'Notice IA' }}>
          {(props) => <HomeScreen {...props} stats={appStats} />}
        </Stack.Screen>
        <Stack.Screen name="Manuel" options={{ title: 'Manuel IA' }}>
          {(props) => (
            <ManualScreen
              {...props}
              onReadChapter={markChapterRead}
              readChapterIds={progress.readChapterIds}
              favoriteChapterIds={progress.favoriteChapterIds}
              onToggleFavoriteChapter={toggleFavoriteChapter}
            />
          )}
        </Stack.Screen>
        <Stack.Screen name="Quiz" options={{ title: 'Quiz IA' }}>
          {(props) => (
            <QuizScreen {...props} onQuizFinished={saveQuizResult} previousBest={progress.quizBestScore} totalQuestions={quizTotal} />
          )}
        </Stack.Screen>
        <Stack.Screen name="Coach" options={{ title: 'Coach Prompts' }}>
          {() => (
            <CoachScreen
              backendUrl={settings.backendUrl}
              openaiApiKey={settings.openaiApiKey}
              openaiModel={settings.openaiModel}
              authToken={settings.authToken}
            />
          )}
        </Stack.Screen>
        <Stack.Screen name="Parametres" options={{ title: 'Parametres' }}>
          {() => (
            <SettingsScreen
              backendUrl={settings.backendUrl}
              openaiApiKey={settings.openaiApiKey}
              openaiModel={settings.openaiModel}
              authToken={settings.authToken}
              userEmail={settings.userEmail}
              onSaveBackendUrl={saveBackendUrl}
              onSaveOpenAiSettings={saveOpenAiSettings}
              onClearOpenAiApiKey={clearOpenAiApiKey}
              onSaveAuthSession={saveAuthSession}
              onClearAuthSession={clearAuthSession}
              onResetProgress={resetProgress}
            />
          )}
        </Stack.Screen>
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: palette.navy950,
  },
});
