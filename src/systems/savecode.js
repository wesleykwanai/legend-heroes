// ══════════════════════════════════════════════════════════════
//  跨裝置進度轉移（零伺服器）
//
//  問題：學生用父母手機玩完，返到自己 iPad 就冇咗進度。
//  解法：把兩個 localStorage 檔壓成一段碼，藏在網址 #LS= 後面。
//        保存那條連結 = 保存進度，唔需要抄任何數字。
//
//  用法：
//    分享：按遊戲右上角 ⤴ → 自動複製帶進度的連結
//    續玩：打開那條連結 → 自動匯入 → 網址會被清乾淨
//
//  ⚠ 匯入是「整份覆蓋」。如果兩部機都有新進度，舊的那份會輸。
// ══════════════════════════════════════════════════════════════

const K_PROG = 'learn_survivor_progress_v1';
const K_SAVE = 'learn_survivor_v1';

function get(k) { try { return localStorage.getItem(k); } catch { return null; } }

// base64url（避免 +/= 在網址裡出問題）
function enc(s) {
  return btoa(unescape(encodeURIComponent(s)))
    .replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
function dec(s) {
  return decodeURIComponent(escape(atob(s.replace(/-/g, '+').replace(/_/g, '/'))));
}

export function exportCode() {
  const payload = { v: 1, p: get(K_PROG), s: get(K_SAVE) };
  return enc(JSON.stringify(payload));
}

export function importCode(code) {
  try {
    const o = JSON.parse(dec(code));
    if (!o || o.v !== 1) return false;
    if (o.p) localStorage.setItem(K_PROG, o.p);
    if (o.s) localStorage.setItem(K_SAVE, o.s);
    return true;
  } catch { return false; }
}

export function shareUrl() {
  return location.origin + location.pathname + location.search + '#LS=' + exportCode();
}

// 開機時讀 #LS=...；成功就清掉 hash，免得之後每次開都覆蓋。
export function applyFromHash() {
  const m = /[#&]LS=([A-Za-z0-9\-_]+)/.exec(location.hash || '');
  if (!m) return false;
  const ok = importCode(m[1]);
  if (ok) { try { history.replaceState(null, '', location.pathname + location.search); } catch {} }
  return ok;
}
