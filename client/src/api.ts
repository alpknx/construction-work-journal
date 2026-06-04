import { WorkLog, WorkLogDto, WorkType, SortOrder } from './types';

const BASE = '/api';

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    ...init,
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error ?? `HTTP ${res.status}`);
  }
  if (res.status === 204) return undefined as T;
  return res.json();
}

export const api = {
  getWorkTypes: () =>
    request<WorkType[]>(`${BASE}/work-types`),

  getWorkLogs: (params: { date?: string; sort?: SortOrder } = {}) => {
    const qs = new URLSearchParams();
    if (params.date) qs.set('date', params.date);
    if (params.sort) qs.set('sort', params.sort);
    const query = qs.toString() ? `?${qs}` : '';
    return request<WorkLog[]>(`${BASE}/work-logs${query}`);
  },

  createWorkLog: (data: WorkLogDto) =>
    request<WorkLog>(`${BASE}/work-logs`, { method: 'POST', body: JSON.stringify(data) }),

  updateWorkLog: (id: number, data: WorkLogDto) =>
    request<WorkLog>(`${BASE}/work-logs/${id}`, { method: 'PUT', body: JSON.stringify(data) }),

  deleteWorkLog: (id: number) =>
    request<void>(`${BASE}/work-logs/${id}`, { method: 'DELETE' }),
};
