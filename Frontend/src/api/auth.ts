import { request } from './http';

export interface SignUpPayload {
  name: string;
  email: string;
  password: string;
}

export interface SignInPayload {
  email: string;
  password: string;
}

export function signUp(payload: SignUpPayload): Promise<void> {
  return request('/auth/register', { method: 'POST', body: JSON.stringify(payload) });
}

export function signIn(payload: SignInPayload): Promise<string> {
  return request('/auth/login', { method: 'POST', body: JSON.stringify(payload) });
}
