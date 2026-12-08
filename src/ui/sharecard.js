// 成績卡：用瀏覽器內建 Canvas 2D 畫一張 1080×1080 PNG。
//
// 為甚麼不用 Phaser 的 snapshot：
//   WebGL 抓圖要 preserveDrawingBuffer 或特殊時機，很易拿到一片黑。
//   DOM canvas 100% 可靠，而且老師可以用它來做課堂展示。

const UI_FONT = '"Microsoft JhengHei", "PingFang TC", system-ui, sans-serif';

export function makeResultCard(d) {
  const W = 1080, H = 1080;
  const cv = document.createElement('canvas');
  cv.width = W; cv.height = H;
  const g = cv.getContext('2d');

  // 背景
  const grad = g.createLinearGradient(0, 0, W, H);
  grad.addColorStop(0, '#0e1729');
  grad.addColorStop(1, '#1e2d4e');
  g.fillStyle = grad;
  g.fillRect(0, 0, W, H);

  // 外框
  g.strokeStyle = d.win ? '#ffd24d' : '#4a6fa5';
  g.lineWidth = 10;
  g.strokeRect(26, 26, W - 52, H - 52);

  g.textAlign = 'center';

  // 標題
  g.fillStyle = d.win ? '#ffd24d' : '#ff7a8a';
  g.font = `bold 76px ${UI_FONT}`;
  g.fillText(d.win ? '存活成功！' : '倒下了', W / 2, 150);

  // 職業 + 地圖
  g.fillStyle = '#9fb3d8';
  g.font = `36px ${UI_FONT}`;
  g.fillText(`${d.jobName || '—'}　·　${d.mapName || '—'}`, W / 2, 214);

  // 三個大數字
  const box = (x, label, value, color) => {
    g.fillStyle = 'rgba(255,255,255,0.05)';
    g.fillRect(x - 150, 268, 300, 168);
    g.strokeStyle = 'rgba(140,180,240,0.35)';
    g.lineWidth = 3;
    g.strokeRect(x - 150, 268, 300, 168);
    g.fillStyle = color;
    g.font = `bold 64px ${UI_FONT}`;
    g.fillText(value, x, 366);
    g.fillStyle = '#8fa3c8';
    g.font = `28px ${UI_FONT}`;
    g.fillText(label, x, 414);
  };
  box(W / 2 - 340, '存活時間', d.timeText, '#eaf1ff');
  box(W / 2, '擊殺數', String(d.kills), '#ffd24d');
  box(W / 2 + 340, '等級', 'Lv ' + d.level, '#8bffd0');

  // 本機排名
  g.fillStyle = '#eaf1ff';
  g.font = `bold 44px ${UI_FONT}`;
  g.fillText(`本機第 ${d.rank} 名`, W / 2, 530);
  g.fillStyle = '#8fa3c8';
  g.font = `30px ${UI_FONT}`;
  g.fillText(`（同一張地圖共 ${d.total} 局）`, W / 2, 578);

  // 排行榜前 3
  if (d.board && d.board.length) {
    g.fillStyle = '#6fe8c8';
    g.font = `bold 34px ${UI_FONT}`;
    g.fillText('本機排行榜', W / 2, 660);
    g.font = `30px ${UI_FONT}`;
    d.board.slice(0, 3).forEach((e, i) => {
      const y = 716 + i * 52;
      g.fillStyle = i === 0 ? '#ffd24d' : '#c9d8f0';
      g.fillText(`${i + 1}.　${e.jobName || ''}　${e.timeText}　擊殺 ${e.kills}`, W / 2, y);
    });
  }

  // 頁腳
  g.fillStyle = '#7f93b8';
  g.font = `28px ${UI_FONT}`;
  g.fillText('倖存者 · Learn Survivor', W / 2, H - 56);

  return cv.toDataURL('image/png');
}

export function downloadResultCard(data, filename) {
  const url = makeResultCard(data);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename || `survivor-${Date.now()}.png`;
  a.click();
}
