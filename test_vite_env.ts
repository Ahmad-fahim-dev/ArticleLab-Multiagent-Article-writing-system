import { loadEnv } from 'vite';
process.env.DUMMY_KEY = "dummy123";
const env = loadEnv('', '.', '');
console.log(env.DUMMY_KEY);
