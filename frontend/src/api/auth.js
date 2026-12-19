import { request } from './client';

export const signup = (data) => request('/auth/signup/', { method: 'POST', body: data });
export const login = (data) => request('/auth/login/', { method: 'POST', body: data });
export const logout = () => request('/auth/logout/', { method: 'POST' });
export const getMe = () => request('/auth/me/');
