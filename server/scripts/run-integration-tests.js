/**
 * Integration test runner.
 *
 * The repository contains two different kinds of backend test:
 *
 *   - `node:test` suites (unit level) - these run through `npm test`.
 *   - Custom harness scripts that boot against a live API server and a
 *     MySQL/TiDB database. They were previously only runnable by hand, which
 *     meant a large part of the suite could silently rot.
 *
 * This runner discovers the second kind, checks that the API is reachable,
 * then executes each script in its own process and reports a summary.
 *
 *   npm run test:integration              # against http://localhost:5000
 *   BASE_URL=https://api.example.com npm run test:integration
 *   npm run test:integration -- AdminModule HomeworkSystem
 */
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

const SERVER_ROOT = path.resolve(__dirname, '..');
const BASE_URL = process.env.BASE_URL || process.env.API_BASE_URL || 'http://localhost:5000';
const TIMEOUT_MS = parseInt(process.env.INTEGRATION_TEST_TIMEOUT_MS, 10) || 180000;

/** Test files that are unit suites and are already covered by `npm test`. */
const UNIT_SUITE_FILES = new Set([
  'testAIStudyAssistant.js',
  'testChatMessaging.js',
  'testIntegration.js',
  'testRegistrationOtpService.js',
  'testRegistrationProfileService.js',
  'testSafetyGuardrails.js',
  'testServiceBoundaries.js',
  'testTutorRecommendations.js'
]);

const discover = () => {
  const filters = process.argv.slice(2).filter((arg) => !arg.startsWith('-'));
  return fs
    .readdirSync(SERVER_ROOT)
    .filter((name) => name.startsWith('test') && name.endsWith('.js'))
    .filter((name) => !UNIT_SUITE_FILES.has(name))
    .filter((name) => !filters.length || filters.some((f) => name.toLowerCase().includes(f.toLowerCase())))
    .sort();
};

const checkServer = async () => {
  const url = `${BASE_URL.replace(/\/$/, '')}/api/health`;
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    const response = await fetch(url, { signal: controller.signal });
    clearTimeout(timer);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return true;
  } catch (err) {
    console.error(`\n[integration] API is not reachable at ${url}`);
    console.error(`[integration] ${err.message}`);
    console.error('[integration] Start the server first (npm start) or set BASE_URL.');
    process.exit(1);
  }
};

const runFile = (file) =>
  new Promise((resolve) => {
    const started = Date.now();
    const child = spawn(process.execPath, [path.join(SERVER_ROOT, file)], {
      cwd: SERVER_ROOT,
      env: { ...process.env, NODE_ENV: process.env.NODE_ENV || 'test', BASE_URL },
      stdio: ['ignore', 'pipe', 'pipe']
    });

    let output = '';
    const timer = setTimeout(() => {
      child.kill('SIGTERM');
    }, TIMEOUT_MS);

    child.stdout.on('data', (chunk) => { output += chunk.toString(); });
    child.stderr.on('data', (chunk) => { output += chunk.toString(); });
    child.on('close', (code) => {
      clearTimeout(timer);
      resolve({ file, code, output, durationMs: Date.now() - started });
    });
  });

const main = async () => {
  const files = discover();
  if (!files.length) {
    console.log('[integration] no matching integration scripts found.');
    return;
  }

  console.log(`[integration] API target: ${BASE_URL}`);
  await checkServer();

  console.log(`[integration] running ${files.length} integration script(s)\n`);

  const results = [];
  for (const file of files) {
    process.stdout.write(`  ${file} ... `);
    const result = await runFile(file);
    results.push(result);
    const seconds = (result.durationMs / 1000).toFixed(1);
    console.log(result.code === 0 ? `PASS (${seconds}s)` : `FAIL (${seconds}s, exit ${result.code})`);
    if (result.code !== 0) {
      const tail = result.output.split('\n').filter((line) => /FAIL|Error|error/i.test(line)).slice(0, 8);
      tail.forEach((line) => console.log(`      ${line.trim()}`));
    }
  }

  const failed = results.filter((r) => r.code !== 0);
  console.log(`\n[integration] ${results.length - failed.length}/${results.length} passed`);
  if (failed.length) {
    console.log(`[integration] failing: ${failed.map((f) => f.file).join(', ')}`);
    process.exitCode = 1;
  }
};

main().catch((err) => {
  console.error('[integration] runner failed:', err);
  process.exit(1);
});
