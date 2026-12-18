// Bridge test — checks the Myraa <-> Mark-LI adapter without network or hardware.
// Run: node markli-bridge/bridge.test.js

import assert from 'node:assert/strict';
import { callMarkliAction, listMarkliPlugins, MARKLI_INFO } from './bridge.js';

async function main() {
  // Each Myraa tool must map to the matching Mark-LI action file.
  const expected = {
    web_search: 'web_search.py',
    screen: 'screen_processor.py',
    system: 'system_monitor.py',
    computer: 'computer_control.py',
    file: 'file_controller.py',
    browser: 'browser_control.py',
  };

  for (const [action, file] of Object.entries(expected)) {
    const res = await callMarkliAction(action, { probe: true });
    assert.equal(res.ok, true, `${action} should report ok`);
    assert.equal(res.backend, 'markli');
    assert.equal(res.action, action);
    assert.equal(res.mapped, file, `${action} should map to ${file}`);
    assert.deepEqual(res.args, { probe: true }, 'args should pass through');
  }

  // Unknown actions still return a safe generic mapping.
  const unknown = await callMarkliAction('something_new');
  assert.equal(unknown.ok, true);
  assert.equal(unknown.mapped, 'generic');
  assert.deepEqual(unknown.args, {});

  // Plugin listing must be safe when the Mark-LI folder is not present.
  const plugins = await listMarkliPlugins();
  assert.ok(Array.isArray(plugins), 'listMarkliPlugins should return an array');
  assert.ok(plugins.every(f => f.endsWith('.py')), 'only .py plugin files are listed');

  assert.equal(MARKLI_INFO.version, 'Mark-LI 51');
  assert.equal(typeof MARKLI_INFO.backend, 'string');

  console.log('Bridge test passed (tool mapping, fallback action and plugin listing)');
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
