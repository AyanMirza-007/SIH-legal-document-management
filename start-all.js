// start-all.js
// Concurrently starts PHP Backend (Port 8000), Vite Frontend (Port 3000), and RAG FastAPI (Port 8001)

import { spawn } from 'child_process';
import fs from 'fs';
import path from 'path';

// Auto-detect PHP executable: check XAMPP path first, then fallback to global 'php'
const xamppPhp = 'C:\\xampp\\php\\php.exe';
const phpBin = fs.existsSync(xamppPhp) ? xamppPhp : 'php';

console.log('=======================================================');
console.log('   DocSecure SDMS - Starting Full Stack Environment   ');
console.log('=======================================================');
console.log(`[i] PHP Executable : ${phpBin}`);
console.log(`[i] Backend URL    : http://localhost:8000/api`);
console.log(`[i] Frontend URL   : http://localhost:3000/`);
console.log(`[i] RAG URL        : http://127.0.0.1:8001/health`);
console.log('-------------------------------------------------------');

// 1. Start PHP Backend Server
const phpProcess = spawn(phpBin, [
  '-S', '127.0.0.1:8000',
  '-t', 'backend/public',
  'backend/public/index.php'
], {
  stdio: ['pipe', 'pipe', 'pipe'],
  shell: true
});

phpProcess.stdout.on('data', (data) => {
  const line = data.toString().trim();
  if (line) console.log(`\x1b[36m[PHP Backend]\x1b[0m ${line}`);
});

phpProcess.stderr.on('data', (data) => {
  const line = data.toString().trim();
  if (line) console.log(`\x1b[36m[PHP Backend]\x1b[0m ${line}`);
});

phpProcess.on('error', (err) => {
  console.error(`\x1b[31m[PHP Error]\x1b[0m Failed to start PHP server: ${err.message}`);
});

// 2. Start Vite Frontend Server
const npmCmd = process.platform === 'win32' ? 'npx.cmd' : 'npx';
const viteProcess = spawn(npmCmd, ['vite'], {
  stdio: ['pipe', 'pipe', 'pipe'],
  shell: true
});

viteProcess.stdout.on('data', (data) => {
  const line = data.toString().trim();
  if (line) console.log(`\x1b[32m[Vite Frontend]\x1b[0m ${line}`);
});

viteProcess.stderr.on('data', (data) => {
  const line = data.toString().trim();
  if (line) console.log(`\x1b[32m[Vite Frontend]\x1b[0m ${line}`);
});

viteProcess.on('error', (err) => {
  console.error(`\x1b[31m[Vite Error]\x1b[0m Failed to start Vite: ${err.message}`);
});

// 3. Start RAG FastAPI Service on a different port from the PHP app
const ragPath = path.resolve('RAG/indian-government-document-rag');
const ragProcess = spawn('python', ['-m', 'uvicorn', 'app.main:app', '--host', '127.0.0.1', '--port', '8001'], {
  cwd: ragPath,
  stdio: ['pipe', 'pipe', 'pipe'],
  shell: true
});

ragProcess.stdout.on('data', (data) => {
  const line = data.toString().trim();
  if (line) console.log(`\x1b[35m[RAG FastAPI]\x1b[0m ${line}`);
});

ragProcess.stderr.on('data', (data) => {
  const line = data.toString().trim();
  if (line) console.log(`\x1b[35m[RAG FastAPI]\x1b[0m ${line}`);
});

ragProcess.on('error', (err) => {
  console.error(`\x1b[31m[RAG Error]\x1b[0m Failed to start RAG service: ${err.message}`);
});

// Handle graceful shutdown on Ctrl+C
const cleanup = () => {
  console.log('\n[!] Shutting down servers gracefully...');
  try {
    if (process.platform === 'win32') {
      if (phpProcess.pid) spawn('taskkill', ['/pid', phpProcess.pid.toString(), '/f', '/t']);
      if (viteProcess.pid) spawn('taskkill', ['/pid', viteProcess.pid.toString(), '/f', '/t']);
      if (ragProcess.pid) spawn('taskkill', ['/pid', ragProcess.pid.toString(), '/f', '/t']);
    } else {
      phpProcess.kill('SIGINT');
      viteProcess.kill('SIGINT');
      ragProcess.kill('SIGINT');
    }
  } catch (e) {}
  process.exit(0);
};

process.on('SIGINT', cleanup);
process.on('SIGTERM', cleanup);
