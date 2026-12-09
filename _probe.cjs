const s = require('fs').readFileSync('assets/phaser.min.js', 'utf8');
console.log('resolution count:', (s.match(/resolution/g) || []).length);
let i = -1, n = 0;
while ((i = s.indexOf('resolution', i + 1)) >= 0 && n < 6) {
  console.log('---', s.slice(Math.max(0, i - 80), i + 100).replace(/\n/g, ' '));
  n++;
}
