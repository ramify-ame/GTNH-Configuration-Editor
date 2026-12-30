export function lossPercent(value) {
  return Number((Number(value) * 100).toPrecision(12));
}

export function networkCaption(item, value, dirty) {
  const loss = lossPercent(value);
  const label = dirty ? '原损耗 ' + lossPercent(item.value) + '%' : '损耗 ' + loss + '%';
  if (item.id === 'dynamoLoss') {
    if (loss === 100) return '损耗 100% · 动力仓无法上传电能';
    const net = Math.floor(Number((100 - loss).toPrecision(12)));
    return label + ' · 送出 100 EU，入网 ' + net + ' EU';
  }
  const cost = Number((100 + loss).toFixed(4));
  return label + ' · 取电 100 EU，电网扣 ' + cost + ' EU';
}
