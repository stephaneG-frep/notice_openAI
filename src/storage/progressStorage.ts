import AsyncStorage from '@react-native-async-storage/async-storage';

const PROGRESS_KEY = 'notice_ia_progress_v1';

export type ProgressState = {
  readChapterIds: string[];
  favoriteChapterIds: string[];
  quizAttempts: number;
  quizBestScore: number;
};

export async function getStoredProgress(): Promise<ProgressState | null> {
  try {
    const raw = await AsyncStorage.getItem(PROGRESS_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<ProgressState>;
    return {
      readChapterIds: Array.isArray(parsed.readChapterIds) ? parsed.readChapterIds : [],
      favoriteChapterIds: Array.isArray(parsed.favoriteChapterIds) ? parsed.favoriteChapterIds : [],
      quizAttempts: typeof parsed.quizAttempts === 'number' ? parsed.quizAttempts : 0,
      quizBestScore: typeof parsed.quizBestScore === 'number' ? parsed.quizBestScore : 0,
    };
  } catch {
    return null;
  }
}

export async function saveStoredProgress(progress: ProgressState): Promise<void> {
  try {
    await AsyncStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
  } catch {
    // Keep UX stable even if storage is unavailable.
  }
}

export async function clearStoredProgress(): Promise<void> {
  try {
    await AsyncStorage.removeItem(PROGRESS_KEY);
  } catch {
    // Ignore reset errors to keep UX responsive.
  }
}
