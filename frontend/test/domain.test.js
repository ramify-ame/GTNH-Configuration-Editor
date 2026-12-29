import assert from 'node:assert/strict';
import test from 'node:test';
import { createSession, pendingEdits, withReceipt, withValues } from '../src/domain/drafts.js';
import { makePreset, matchPreset, saveChoices } from '../src/domain/presets.js';

test('跨页草稿可在应用前后保存，套用只匹配目标实例中的同名权限组', () => {
  const session = createSession({
    items: [
      {
        id: 'pollution',
        section: 'world',
        mod: 'GregTech',
        title: '环境污染',
        type: 'B',
        value: 'true',
      },
      {
        id: 'su.rank.player.cooldown',
        section: 'su-rank',
        group: 'player',
        mod: 'ServerUtilities',
        title: '冷却',
        type: 'S',
        timer: 'cooldown',
        value: '5s',
      },
      {
        id: 'su.rank.vip.cooldown',
        section: 'su-rank',
        group: 'vip',
        mod: 'ServerUtilities',
        title: '冷却',
        type: 'S',
        timer: 'cooldown',
        value: '1s',
      },
    ],
  });
  const edited = withValues(session, {
    pollution: 'false',
    'su.rank.player.cooldown': '1m 30s',
    'su.rank.vip.cooldown': '0s',
  });
  const pending = pendingEdits(edited);
  const preset = makePreset('联机服', saveChoices(edited, pending)[0].rows);
  const applied = withReceipt(edited, { changes: pending.map(({ change }) => change) });
  assert.deepEqual(makePreset('联机服', saveChoices(applied, [])[0].rows), preset);
  assert.equal(matchPreset(applied, preset).unchanged.length, 3);
  const target = createSession({ items: session.items.slice(0, 2) });
  const { rows, skipped } = matchPreset(target, preset);
  assert.deepEqual(
    rows.map(({ value }) => value),
    ['false', '1m 30s'],
  );
  assert.deepEqual(
    skipped.map(({ id }) => id),
    ['su.rank.vip.cooldown'],
  );
});
