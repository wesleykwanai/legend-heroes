// 一次性：把場景內「視窗尺寸」讀值換成設計空間常數（緩衝區放大後 scale.width 唔再等於設計寬度）
const fs = require('fs');
const path = require('path');

const files = [
  'src/scenes/TitleScene.js', 'src/scenes/MapScene.js', 'src/scenes/SelectScene.js',
  'src/scenes/ReportScene.js', 'src/scenes/GameScene.js', 'src/scenes/QuizScene.js',
  'src/scenes/StoneRoomScene.js', 'src/systems/blackhole.js', 'src/ui/widgets.js',
];

for (const f of files) {
  const abs = path.join(__dirname, f);
  let s = fs.readFileSync(abs, 'utf8');
  const before = s;
  s = s.replace(/(?:this|scene|s)\.scale\.width/g, 'DW').replace(/(?:this|scene|s)\.scale\.height/g, 'DH');
  s = s.replace(/\(scene\.scale && scene\.scale\.width\) \|\| UI/g, 'DW');
  if (s !== before && !s.includes("ui/design.js")) {
    const lines = s.split('\n');
    let last = -1;
    lines.forEach((l, i) => { if (/^import\s/.test(l)) last = i; });
    const rel = f.startsWith('src/ui/') ? './design.js' : (f.startsWith('src/scenes/') ? '../ui/design.js' : '../ui/design.js');
    lines.splice(last + 1, 0, `import { DW, DH } from '${rel}';`);
    s = lines.join('\n');
  }
  fs.writeFileSync(abs, s);
  const n = (before.match(/scale\.(width|height)/g) || []).length;
  console.log(f, '換', n, '處');
}
fs.writeFileSync(path.join(__dirname, 'src/ui/design.js'),
  '// 設計空間（版面單位）：所有場景座標都按這個尺寸寫死。\n' +
  '// 實際 canvas buffer = 設計尺寸 × DPR（高清），相機 zoom = DPR 負責映射。\n' +
  'export const DW = 1280;\nexport const DH = 720;\n');
console.log('已建立 src/ui/design.js');
