// Runs a review script written in TypeScript against the game's own source, without a browser.
// From the repository root: node docs/reviews/scripts/run.mjs docs/reviews/scripts/<name>.ts [arguments]
// The script exports a default function that receives the arguments.
import { runnerImport } from 'vite';
import { resolve } from 'node:path';
const [file, ...args] = process.argv.slice(2);
const { module } = await runnerImport(resolve(file), { configFile: false, logLevel: 'error' });
await module.default(args);
