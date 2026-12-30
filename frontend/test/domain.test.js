import assert from 'node:assert/strict';
import test from 'node:test';
import { createSession, pendingEdits, withReceipt, withValues } from '../src/domain/drafts.js';
import { makePreset, matchPreset, saveChoices } from '../src/domain/presets.js';
import { summarize, updateList, visibleRows } from '../src/domain/updates.js';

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

test('资源包能按发布附件搜索，更新清单保留分支、日期和发布链接', () => {
  const rows = [
    {
      name: 'Modernity-GTNH',
      repo: 'ModernityGTNH/Modernity-GTNH',
      path: 'resourcepacks/Modernity-29x-2d265ed.zip',
      local: '2026-12-25',
      latest: '2026-12-28',
      variant: '2.9.x',
      latestVariant: '2.9.x',
      tag: 'weekly-29x-2026-12-28',
      asset: 'Modernity-29x-65a0d0e.zip',
      status: 'update',
    },
    {
      name: 'Modernity-GTNH-UI',
      path: 'resourcepacks/Modernity-GTNH-UI.zip',
      status: 'review',
    },
  ];
  assert.equal(summarize(rows).attention, 1);
  assert.deepEqual(visibleRows(rows, 'update', '65A0D0E', false), [rows[0]]);
  assert.equal(
    updateList(rows),
    'Modernity-GTNH  2026-12-25 (GTNH 2.9.x) → 2026-12-28 (GTNH 2.9.x)\n' +
      'https://github.com/ModernityGTNH/Modernity-GTNH/releases/tag/weekly-29x-2026-12-28',
  );
});
