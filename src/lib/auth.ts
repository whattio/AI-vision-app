// whatt.io API V2 Auth Wrappers

const API_BASE = '/whatt-proxy/api';

export interface WhattTeam {
  id: number;
  name: string;
  personal_team: boolean;
  country?: string;
  slug?: string;
}

export interface WhattUser {
  id: number;
  name: string;
  email: string;
  current_team_id: number;
  profile_photo?: string;
  teams: WhattTeam[];
}

export const getToken = () => localStorage.getItem('whatt_token');
export const saveToken = (token: string) => localStorage.setItem('whatt_token', token);
export const clearToken = () => localStorage.removeItem('whatt_token');

export const authHeaders = () => {
  const token = getToken();
  return {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {})
  };
};

export async function register(name: string, email: string, password: string) {
  const res = await fetch(`${API_BASE}/v2/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
    body: JSON.stringify({ name, email, password, password_confirmation: password }),
  });
  const data = await res.json();
  if (!data.success) {
    if (data.errors && data.errors.email) {
       throw new Error(data.errors.email[0]);
    }
    throw new Error(data.message || 'Registration failed');
  }
  return data;
}

export async function login(email: string, password: string): Promise<string> {
  const res = await fetch(`${API_BASE}/v2/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  const data = await res.json();
  if (!data.success) {
    throw new Error(data.message || 'Login failed');
  }
  const token = data.data.token;
  saveToken(token);
  return token;
}

export async function fetchUser(): Promise<WhattUser> {
  // Using the V1 endpoint proxy to get the full list of teams
  const res = await fetch(`${API_BASE}/user`, { headers: authHeaders() });
  if (!res.ok) {
    throw new Error('Not authenticated');
  }
  return res.json();
}

export async function switchTeam(teamId: number) {
  const res = await fetch(`${API_BASE}/v2/switch-team?team_id=${teamId}`, {
    method: 'POST',
    headers: authHeaders(),
  });
  const data = await res.json();
  if (!data.success) {
    throw new Error(data.message || 'Failed to switch team');
  }
}

export async function logout() {
  try {
    await fetch(`${API_BASE}/v2/logout`, { method: 'POST', headers: authHeaders() });
  } catch (err) {
    console.warn('Logout request failed', err);
  } finally {
    clearToken();
  }
}

export async function resendVerification(email: string) {
  const res = await fetch(`${API_BASE}/v2/email/resend`, {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify({ email })
  });
  const data = await res.json();
  if (!data.success) {
    throw new Error(data.message || 'Failed to resend verification link');
  }
}
