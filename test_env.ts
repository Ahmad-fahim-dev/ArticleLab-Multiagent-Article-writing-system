import * as fs from 'fs';
const keys = Object.keys(process.env).filter(k => k.includes('GEMINI') || k.includes('GOOGLE') || k.includes('API'));
fs.writeFileSync('env_dump.json', JSON.stringify(keys, null, 2));
