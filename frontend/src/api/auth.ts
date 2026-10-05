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
  return request('/register', { method: 'POST', body: JSON.stringify(payload) });
}

export function signIn(payload: SignInPayload): Promise<string> {
  return request('/login', { method: 'POST', body: JSON.stringify(payload) });
}
