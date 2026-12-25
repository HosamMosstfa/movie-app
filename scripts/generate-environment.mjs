// Generates src/environments/environment.ts from environment variables.
// Used only by the Netlify build command; local `npm start` never runs this.
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const required = [
  'TMDB_API_KEY',
  'FIREBASE_API_KEY',
  'FIREBASE_AUTH_DOMAIN',
  'FIREBASE_DATABASE_URL',
  'FIREBASE_PROJECT_ID',
  'FIREBASE_STORAGE_BUCKET',
  'FIREBASE_MESSAGING_SENDER_ID',
  'FIREBASE_APP_ID',
  'FIREBASE_MEASUREMENT_ID',
];

const missing = required.filter((name) => !process.env[name]?.trim());
if (missing.length > 0) {
  console.error(
    `Missing required environment variables: ${missing.join(', ')}. ` +
      'Add them in Netlify under Site configuration > Environment variables.',
  );
  process.exit(1);
}

const env = process.env;
const content = `// Generated at build time from environment variables. Do not commit.
export const environment = {
  production: true,
  tmdbApiKey: ${JSON.stringify(env.TMDB_API_KEY)},
  tmdbBaseUrl: 'https://api.themoviedb.org/3',
  firebase: {
    apiKey: ${JSON.stringify(env.FIREBASE_API_KEY)},
    authDomain: ${JSON.stringify(env.FIREBASE_AUTH_DOMAIN)},
    databaseURL: ${JSON.stringify(env.FIREBASE_DATABASE_URL)},
    projectId: ${JSON.stringify(env.FIREBASE_PROJECT_ID)},
    storageBucket: ${JSON.stringify(env.FIREBASE_STORAGE_BUCKET)},
    messagingSenderId: ${JSON.stringify(env.FIREBASE_MESSAGING_SENDER_ID)},
    appId: ${JSON.stringify(env.FIREBASE_APP_ID)},
    measurementId: ${JSON.stringify(env.FIREBASE_MEASUREMENT_ID)},
  },
};
`;

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const target = join(root, 'src', 'environments', 'environment.ts');
mkdirSync(dirname(target), { recursive: true });
writeFileSync(target, content, 'utf8');
console.log('Generated src/environments/environment.ts from environment variables.');
