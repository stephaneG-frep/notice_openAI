function normalizeUrl(url: string): string {
  return url.trim().replace(/\/+$/, '');
}

type AuthResponse = {
  token: string;
  user: {
    id: string;
    email: string;
    createdAt: string;
  };
};

async function parseJsonSafe(response: Response) {
  try {
    return await response.json();
  } catch {
    return null;
  }
}

export async function registerBackendUser(backendUrl: string, email: string, password: string): Promise<AuthResponse> {
  const response = await fetch(`${normalizeUrl(backendUrl)}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  const data = await parseJsonSafe(response);
  if (!response.ok) {
    throw new Error(data?.error || `Erreur backend (${response.status})`);
  }
  return data as AuthResponse;
}

export async function loginBackendUser(backendUrl: string, email: string, password: string): Promise<AuthResponse> {
  const response = await fetch(`${normalizeUrl(backendUrl)}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  const data = await parseJsonSafe(response);
  if (!response.ok) {
    throw new Error(data?.error || `Erreur backend (${response.status})`);
  }
  return data as AuthResponse;
}

export async function verifyBackendSession(backendUrl: string, authToken: string): Promise<boolean> {
  try {
    const response = await fetch(`${normalizeUrl(backendUrl)}/api/auth/me`, {
      method: 'GET',
      headers: { Authorization: `Bearer ${authToken}` },
    });
    return response.ok;
  } catch {
    return false;
  }
}
