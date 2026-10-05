import { request } from './http';
import type { AboutResponse } from './api';

export function fetchAbout(): Promise<AboutResponse> {
  return request('/about.json');
}
