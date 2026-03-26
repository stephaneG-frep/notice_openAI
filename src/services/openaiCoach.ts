function extractTextFromResponse(data: any): string {
  if (typeof data?.output_text === 'string' && data.output_text.trim().length > 0) {
    return data.output_text.trim();
  }

  const output = data?.output;
  if (Array.isArray(output)) {
    const chunks = output
      .flatMap((item) => (Array.isArray(item?.content) ? item.content : []))
      .map((content) => content?.text)
      .filter((text) => typeof text === 'string')
      .join('\n')
      .trim();

    if (chunks.length > 0) return chunks;
  }

  return "Je n'ai pas pu lire la reponse du modele. Reessaie avec une question plus precise.";
}

function normalizeUrl(url: string): string {
  return url.trim().replace(/\/+$/, '');
}

type AskCoachOptions = {
  backendUrl: string;
  apiKey?: string;
  model?: string;
  authToken?: string;
};

async function askViaBackend(userPrompt: string, backendUrl: string, authToken: string): Promise<string> {
  if (!authToken.trim()) {
    return 'Connexion requise: connecte toi dans Parametres pour utiliser le coach via backend.';
  }

  const response = await fetch(`${normalizeUrl(backendUrl)}/api/coach`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${authToken}`,
    },
    body: JSON.stringify({ prompt: userPrompt }),
  });

  if (!response.ok) {
    const reason = await response.text();
    return `Erreur backend (${response.status}). ${reason}`;
  }

  const data = await response.json();
  return extractTextFromResponse(data);
}

async function askViaDirectApi(userPrompt: string, apiKey: string, model: string): Promise<string> {
  const response = await fetch('https://api.openai.com/v1/responses', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      input: [
        {
          role: 'system',
          content:
            'Tu es un coach de prompts en francais. Reponds en 3 parties: diagnostic, prompt ameliore, variante courte.',
        },
        { role: 'user', content: userPrompt },
      ],
    }),
  });

  if (!response.ok) {
    const reason = await response.text();
    return `Erreur API (${response.status}). ${reason}`;
  }

  const data = await response.json();
  return extractTextFromResponse(data);
}

export async function askPromptCoach(userPrompt: string, options: AskCoachOptions): Promise<string> {
  const apiKey = options.apiKey?.trim() ?? '';
  const model = options.model?.trim() || 'gpt-4o-mini';
  if (apiKey.length > 0) {
    return askViaDirectApi(userPrompt, apiKey, model);
  }
  return askViaBackend(userPrompt, options.backendUrl, options.authToken ?? '');
}

export async function checkBackendHealth(backendUrl: string): Promise<boolean> {
  try {
    const response = await fetch(`${normalizeUrl(backendUrl)}/health`, { method: 'GET' });
    return response.ok;
  } catch {
    return false;
  }
}

type UsageResult = {
  day: string;
  limits: {
    requests: number;
    promptChars: number;
  };
  usage: {
    requests: number;
    promptChars: number;
  };
  remaining: {
    requests: number;
    promptChars: number;
  };
};

export async function getBackendUsage(backendUrl: string, authToken: string): Promise<UsageResult | null> {
  if (!authToken.trim()) return null;
  try {
    const response = await fetch(`${normalizeUrl(backendUrl)}/api/usage`, {
      method: 'GET',
      headers: { Authorization: `Bearer ${authToken}` },
    });
    if (!response.ok) return null;
    return (await response.json()) as UsageResult;
  } catch {
    return null;
  }
}
