#!/usr/bin/env node

// TODO: implement run and stdio commands.
// The current placeholder intentionally fails public checks.

const command = process.argv[2];

if (command === 'run') {
  process.stdout.write(JSON.stringify({ ok: false, error: 'run not implemented' }) + '\n');
  process.exit(1);
}

if (command === 'stdio') {
  process.stdout.write(JSON.stringify({ ok: false, error: 'stdio not implemented' }) + '\n');
  process.exit(1);
}

process.stderr.write('usage: node src/st_cli.js <run|stdio>\n');
process.exit(1);
