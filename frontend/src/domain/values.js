import { durationProblem } from './durations.js';
import { lossPercent } from './network.js';

export function isRank(item) {
  return item.section === 'su-rank';
}

export function isUtility(item) {
  return item.section.startsWith('su-');
}

export function sourceName(item) {
  return isRank(item) ? item.mod + ' · [' + item.group + ']' : item.mod;
}

export function display(item, value) {
  if (isRank(item) && value === '') return '未单设';
  if (item.type === 'B') return value.toLowerCase() === 'true' ? '开启' : '关闭';
  if (item.timer) return value;
  const unit = item.range.unit;
  if (unit === '系数') return value + '（' + lossPercent(value) + '%）';
  if (unit === '每方块') return value;
  return value + (unit === '%' ? '%' : ' ' + unit);
}

export function literal(item, value) {
  if (isRank(item)) return value === '' ? '未单设' : item.key + ': ' + value;
  const key = item.key.includes(' ') ? '"' + item.key + '"' : item.key;
  return item.type + ':' + key + '=' + value;
}

const decimal = /^[+-]?(?:\d+\.?\d*|\.\d+)(?:[Ee][+-]?\d+)?$/;

export function invalidReason(item, value) {
  if (isRank(item) && value === '') return '';
  if (item.timer) return durationProblem(item.timer, value);
  if (!item.range) return '';
  const { min, max } = item.range;
  const n = Number(value);
  if (!decimal.test(value.trim()) || !Number.isFinite(n)) return '请填写数字';
  if (item.type === 'I' && !Number.isInteger(n)) return '请填写整数';
  if (n < min || n > max) return '范围为 ' + min + ' 至 ' + max;
  return '';
}

export function shifted(item, value, direction) {
  const { min, max, step } = item.range;
  const current = Number(value || item.value || item.default);
  const next = Number((current + direction * step).toPrecision(12));
  return String(Math.min(max, Math.max(min, next)));
}

export function differs(item, value, base = item.value) {
  if (value === base) return false;
  if (isRank(item) && (value === '' || base === '')) return true;
  if (!item.range) return value.trim().toLowerCase() !== base.toLowerCase();
  return Boolean(invalidReason(item, value)) || Number(base) !== Number(value);
}

export function normalized(item, value) {
  if (value === '') return '';
  return item.range ? String(Number(value)) : value.trim().toLowerCase();
}

export function absolutePath(root, path) {
  return (root ? root.replace(/[\\/]$/, '') + '\\' : '') + path.replaceAll('/', '\\');
}
