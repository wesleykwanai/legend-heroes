// 一次性修復：把 7 個 UI 場景的縮放改成 uiScale(this)（跟 CSS 像素，唔跟物理像素）
const fs = require('fs'), path = require('path');
const dir = 'src/scenes';
const changed = [];
for (const f of fs.readdirSync(dir)) {
  if (!f.endsWith('.js')) continue;
  const p = path.join(dir, f);
  let s = fs.readFileSync(p, 'utf8');
  const before = s;
  s = s.split('Math.min(this.scale.width / UI, this.scale.height / UIH)').join('uiScale(this)');
  if (s === before) continue;
  const m = s.match(/import \{([^}]*)\} from '\.\.\/ui\/widgets\.js';/);
  if (m) {
    if (!/\buiScale\b/.test(m[1])) {
      s = s.replace(m[0], `import {${m[1].replace(/\s+$/, '')}, uiScale } from '../ui/widgets.js';`);
    }
  } else {
    s = "import { uiScale } from '../ui/widgets.js';\n" + s;
  }
  fs.writeFileSync(p, s, 'utf8');
  changed.push(f);
}
console.log('changed: ' + changed.join(', '));
