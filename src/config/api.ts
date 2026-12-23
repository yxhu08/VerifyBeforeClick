const PRODUCTION_API_BASE_URL = 'https://verifybeforeclick-api-india.onrender.com';
const LOCAL_API_BASE_URL = 'http://127.0.0.1:8000';

const envBaseUrl = import.meta.env.VITE_API_BASE_URL?.trim();

export const API_BASE_URL = (
  envBaseUrl ||
  (import.meta.env.DEV ? LOCAL_API_BASE_URL : PRODUCTION_API_BASE_URL)
).replace(/\/+$/, '');
