import test from 'node:test';
import assert from 'node:assert/strict';
import content from '../src/content/content.json' with { type: 'json' };
import { executeCommand } from '../src/os/terminal.js';

const os = content.en.os;

test('terminal easter egg opens contact', () => {
  assert.deepEqual(executeCommand('sudo hire-eric'), { action: 'open', app: 'contact' });
});

test('help, information, language and clear commands are explicit', () => {
  for (const command of ['help', 'about', 'projects', 'contact']) {
    assert.equal(executeCommand(command).action, 'output');
    assert.equal(executeCommand(command).text, os.terminal[command]);
  }
  assert.deepEqual(executeCommand('clear'), { action: 'clear', text: os.terminal.cleared });
  assert.deepEqual(executeCommand('lang'), { action: 'lang', text: os.terminal.lang });
});

test('unknown and blank commands do not execute arbitrary code', () => {
  assert.equal(executeCommand('not-a-command').action, 'output');
  assert.equal(executeCommand('not-a-command').text, os.unknown);
  assert.deepEqual(executeCommand('   '), { action: 'none', text: '' });
});
