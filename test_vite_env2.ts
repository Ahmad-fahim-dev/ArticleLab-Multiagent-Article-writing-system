import { loadEnv } from 'vite';
const env = loadEnv('', '.', '');
console.log("FROM VITE ENV:", env.GEMINI_API_KEY);
console.log("FROM PROCESS:", process.env.GEMINI_API_KEY);
