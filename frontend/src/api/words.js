import { request } from './client';

// params: { search, category, mine, ordering, page }
export const listWords = (params) => request('/words/', { params });
export const getWord = (id) => request(`/words/${id}/`);
export const createWord = (data) => request('/words/', { method: 'POST', body: data });
export const updateWord = (id, data) => request(`/words/${id}/`, { method: 'PUT', body: data });
export const deleteWord = (id) => request(`/words/${id}/`, { method: 'DELETE' });
