const ticks = { t: 1, s: 20, m: 1200, h: 72000, d: 1728000, w: 12096000 };

export function durationProblem(timer, input) {
  const value = input.trim().toLowerCase();
  if (timer === 'backup') {
    return /^0*[1-9]\d*[smhdw]$/.test(value) ? '' : '请填正整数和单位，如 30m';
  }
  if (!/^\d+[tsmhdw]( \d+[tsmhdw])*$/.test(value)) return '请填写时间，如 5s 或 1m 30s';
  if (timer === 'warmup') {
    const total = value.split(' ').reduce((sum, part) => {
      return sum + Number(part.slice(0, -1)) * ticks[part.at(-1)];
    }, 0);
    if (total > 5 * ticks.m) return '前摇最长为 5 分钟';
  }
  return '';
}
