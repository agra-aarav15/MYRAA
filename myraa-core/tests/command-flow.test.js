// Command flow test — sends a natural-language command through the real
// MasterOrchestrator planner, PolicyEngine and execution loop.
// Run: node myraa-core/tests/command-flow.test.js

import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { MasterOrchestrator } from '../orchestrator.js';
import { PolicyEngine } from '../policy/engine.js';

const TMP_POLICY = path.join(os.tmpdir(), `myraa-command-flow-policy-${Date.now()}.json`);

async function main() {
  const policy = new PolicyEngine({ filePath: TMP_POLICY });
  const calls = [];
  const registry = {
    async call(tool, args, context) {
      calls.push({ tool, args, context });
      return { ok: true, result: `${tool} done` };
    },
  };

  const orchestrator = new MasterOrchestrator({ toolRegistry: registry, policyEngine: policy });
  const mission = 'Research this topic local LLM routers and create a report';
  const res = await orchestrator.handle(mission, { device: 'pc' });

  assert.equal(res.ok, true, `command should succeed: ${res.error || ''}`);
  assert.deepEqual(calls.map(c => c.tool), ['searchWeb', 'writeCodeFile']);

  assert.match(calls[0].args.query, /local LLM routers/i);
  assert.equal(calls[0].context.device, 'pc');

  assert.equal(calls[1].args.path, 'research-report.md');
  assert.match(calls[1].args.content, /# Research Report/);
  assert.match(calls[1].args.content, /local LLM routers/i);

  assert.equal(res.task.status, 'done');
  assert.ok(res.plan.summary.includes('Scenario 2'));

  try { fs.unlinkSync(TMP_POLICY); } catch {}
  console.log('Command flow test passed (orchestrator planned and ran searchWeb + writeCodeFile)');
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
