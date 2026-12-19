import { request } from './client';

export const getCategories = () => request('/categories/');

// params: { category, exclude }
export const getRandomCard = (params) => request('/cards/random/', { params });

export const saveAttempt = (wordId, correct) =>
  request('/attempts/', { method: 'POST', body: { word_id: wordId, correct } });
