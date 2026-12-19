import { request } from './client';

// params: { search, ordering, page }
export const getHistory = (params) => request('/history/', { params });
