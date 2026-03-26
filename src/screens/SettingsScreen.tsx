import { useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { loginBackendUser, registerBackendUser, verifyBackendSession } from '../services/backendAuth';
import { checkBackendHealth } from '../services/openaiCoach';
import { palette } from '../theme/palette';

type Props = {
  backendUrl: string;
  openaiApiKey: string;
  openaiModel: string;
  authToken: string;
  userEmail: string;
  onSaveBackendUrl: (url: string) => Promise<void>;
  onSaveOpenAiSettings: (apiKey: string, model: string) => Promise<void>;
  onClearOpenAiApiKey: () => Promise<void>;
  onSaveAuthSession: (authToken: string, userEmail: string) => Promise<void>;
  onClearAuthSession: () => Promise<void>;
  onResetProgress: () => Promise<void>;
};

export function SettingsScreen({
  backendUrl,
  openaiApiKey,
  openaiModel,
  authToken,
  userEmail,
  onSaveBackendUrl,
  onSaveOpenAiSettings,
  onClearOpenAiApiKey,
  onSaveAuthSession,
  onClearAuthSession,
  onResetProgress,
}: Props) {
  const [urlInput, setUrlInput] = useState(backendUrl);
  const [apiKeyInput, setApiKeyInput] = useState(openaiApiKey);
  const [modelInput, setModelInput] = useState(openaiModel);
  const [emailInput, setEmailInput] = useState(userEmail);
  const [passwordInput, setPasswordInput] = useState('');
  const [status, setStatus] = useState('Non teste');
  const [isSaving, setIsSaving] = useState(false);
  const [isTesting, setIsTesting] = useState(false);

  const saveUrl = async () => {
    if (!urlInput.trim()) {
      Alert.alert('URL invalide', "L'URL backend ne peut pas etre vide.");
      return;
    }
    setIsSaving(true);
    try {
      await onSaveBackendUrl(urlInput);
      setStatus('URL enregistree');
    } finally {
      setIsSaving(false);
    }
  };

  const saveApiSettings = async () => {
    setIsSaving(true);
    try {
      await onSaveOpenAiSettings(apiKeyInput, modelInput);
      setStatus(apiKeyInput.trim() ? 'Cle API enregistree en local' : 'Mode backend actif');
    } finally {
      setIsSaving(false);
    }
  };

  const clearApiKey = async () => {
    setApiKeyInput('');
    setIsSaving(true);
    try {
      await onClearOpenAiApiKey();
      setStatus('Cle API effacee');
    } finally {
      setIsSaving(false);
    }
  };

  const testBackend = async () => {
    setIsTesting(true);
    const ok = await checkBackendHealth(urlInput);
    setIsTesting(false);
    setStatus(ok ? 'Connexion OK' : 'Connexion impossible');
  };

  const testSession = async () => {
    if (!authToken.trim()) {
      setStatus('Aucune session connectee');
      return;
    }
    setIsTesting(true);
    const ok = await verifyBackendSession(urlInput, authToken);
    setIsTesting(false);
    setStatus(ok ? 'Session valide' : 'Session invalide ou expiree');
  };

  const register = async () => {
    if (!emailInput.trim() || !passwordInput.trim()) {
      Alert.alert('Champs manquants', 'Email et mot de passe requis.');
      return;
    }
    setIsSaving(true);
    try {
      const result = await registerBackendUser(urlInput, emailInput.trim(), passwordInput);
      await onSaveAuthSession(result.token, result.user.email);
      setStatus(`Compte cree: ${result.user.email}`);
      setPasswordInput('');
    } catch (error) {
      setStatus((error as Error).message);
    } finally {
      setIsSaving(false);
    }
  };

  const login = async () => {
    if (!emailInput.trim() || !passwordInput.trim()) {
      Alert.alert('Champs manquants', 'Email et mot de passe requis.');
      return;
    }
    setIsSaving(true);
    try {
      const result = await loginBackendUser(urlInput, emailInput.trim(), passwordInput);
      await onSaveAuthSession(result.token, result.user.email);
      setStatus(`Connecte: ${result.user.email}`);
      setPasswordInput('');
    } catch (error) {
      setStatus((error as Error).message);
    } finally {
      setIsSaving(false);
    }
  };

  const logout = async () => {
    await onClearAuthSession();
    setStatus('Session deconnectee');
  };

  const confirmReset = () => {
    Alert.alert('Reinitialiser la progression', 'Supprimer chapitres lus, favoris et scores quiz ?', [
      { text: 'Annuler', style: 'cancel' },
      {
        text: 'Reinitialiser',
        style: 'destructive',
        onPress: async () => {
          await onResetProgress();
          setStatus('Progression reinitialisee');
        },
      },
    ]);
  };

  return (
    <ScrollView contentContainerStyle={styles.page}>
      <View style={styles.card}>
        <Text style={styles.title}>Parametres</Text>
        <Text style={styles.label}>URL backend</Text>
        <TextInput
          value={urlInput}
          onChangeText={setUrlInput}
          autoCapitalize="none"
          autoCorrect={false}
          placeholder="http://192.168.x.x:8787"
          placeholderTextColor="#94A3B8"
          style={styles.input}
        />
        <View style={styles.row}>
          <TouchableOpacity style={styles.primary} onPress={saveUrl} disabled={isSaving}>
            <Text style={styles.primaryText}>{isSaving ? 'Sauvegarde...' : 'Sauvegarder'}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.secondary} onPress={testBackend} disabled={isTesting}>
            <Text style={styles.secondaryText}>{isTesting ? 'Test...' : 'Tester'}</Text>
          </TouchableOpacity>
        </View>
        {(isSaving || isTesting) && <ActivityIndicator color={palette.sun} />}
        <Text style={styles.status}>Etat: {status}</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.title}>Compte utilisateur backend</Text>
        <Text style={styles.small}>
          Indispensable pour distribuer ton app: chaque utilisateur a sa session et son quota.
        </Text>
        <Text style={styles.label}>Email</Text>
        <TextInput
          value={emailInput}
          onChangeText={setEmailInput}
          autoCapitalize="none"
          autoCorrect={false}
          keyboardType="email-address"
          placeholder="email@exemple.com"
          placeholderTextColor="#94A3B8"
          style={styles.input}
        />
        <Text style={styles.label}>Mot de passe</Text>
        <TextInput
          value={passwordInput}
          onChangeText={setPasswordInput}
          autoCapitalize="none"
          autoCorrect={false}
          secureTextEntry
          placeholder="minimum 6 caracteres"
          placeholderTextColor="#94A3B8"
          style={styles.input}
        />
        <View style={styles.row}>
          <TouchableOpacity style={styles.primary} onPress={register} disabled={isSaving}>
            <Text style={styles.primaryText}>Creer compte</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.secondary} onPress={login} disabled={isSaving}>
            <Text style={styles.secondaryText}>Se connecter</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.warning} onPress={logout} disabled={isSaving}>
            <Text style={styles.warningText}>Se deconnecter</Text>
          </TouchableOpacity>
        </View>
        <Text style={styles.meta}>Session: {authToken.trim() ? userEmail || 'connecte' : 'non connecte'}</Text>
        <TouchableOpacity style={styles.secondary} onPress={testSession} disabled={isTesting}>
          <Text style={styles.secondaryText}>{isTesting ? 'Verification...' : 'Verifier session'}</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.card}>
        <Text style={styles.title}>OpenAI (optionnel)</Text>
        <Text style={styles.small}>
          Tu peux mettre une cle API directement dans l app. C est pratique pour tester, mais moins securise
          qu un backend.
        </Text>
        <Text style={styles.label}>Cle API</Text>
        <TextInput
          value={apiKeyInput}
          onChangeText={setApiKeyInput}
          autoCapitalize="none"
          autoCorrect={false}
          secureTextEntry
          placeholder="sk-..."
          placeholderTextColor="#94A3B8"
          style={styles.input}
        />
        <Text style={styles.label}>Modele</Text>
        <TextInput
          value={modelInput}
          onChangeText={setModelInput}
          autoCapitalize="none"
          autoCorrect={false}
          placeholder="gpt-4o-mini"
          placeholderTextColor="#94A3B8"
          style={styles.input}
        />
        <View style={styles.row}>
          <TouchableOpacity style={styles.primary} onPress={saveApiSettings} disabled={isSaving}>
            <Text style={styles.primaryText}>{isSaving ? 'Sauvegarde...' : 'Sauvegarder API'}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.warning} onPress={clearApiKey} disabled={isSaving}>
            <Text style={styles.warningText}>Effacer la cle</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.title}>Donnees</Text>
        <Text style={styles.small}>
          Reinitialise les donnees locales de progression (chapitres lus, favoris, tentatives et meilleur score).
        </Text>
        <TouchableOpacity style={styles.danger} onPress={confirmReset}>
          <Text style={styles.dangerText}>Reinitialiser ma progression</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: {
    padding: 16,
    gap: 12,
    paddingBottom: 34,
  },
  card: {
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#374151',
    backgroundColor: '#111827',
    padding: 16,
    gap: 10,
  },
  title: {
    color: palette.slate50,
    fontSize: 21,
    fontWeight: '800',
  },
  label: {
    color: palette.sun,
    fontSize: 14,
    fontWeight: '700',
  },
  input: {
    borderRadius: 10,
    borderWidth: 1,
    borderColor: palette.steel,
    backgroundColor: palette.navy950,
    color: palette.slate50,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  row: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
  },
  primary: {
    borderRadius: 10,
    backgroundColor: palette.emerald,
    paddingVertical: 11,
    paddingHorizontal: 14,
  },
  primaryText: {
    color: '#052E2B',
    fontWeight: '800',
  },
  secondary: {
    borderRadius: 10,
    backgroundColor: '#1F2937',
    borderWidth: 1,
    borderColor: '#4B5563',
    paddingVertical: 11,
    paddingHorizontal: 14,
  },
  secondaryText: {
    color: palette.slate50,
    fontWeight: '700',
  },
  warning: {
    borderRadius: 10,
    backgroundColor: '#78350F',
    borderWidth: 1,
    borderColor: palette.amber,
    paddingVertical: 11,
    paddingHorizontal: 14,
  },
  warningText: {
    color: '#FEF3C7',
    fontWeight: '700',
  },
  status: {
    color: palette.slate300,
  },
  meta: {
    color: palette.slate300,
    fontSize: 13,
  },
  small: {
    color: palette.slate300,
    lineHeight: 20,
  },
  danger: {
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#FCA5A5',
    backgroundColor: '#7F1D1D',
    paddingVertical: 11,
    alignItems: 'center',
  },
  dangerText: {
    color: '#FEE2E2',
    fontWeight: '700',
  },
});
