// پراکسی امن ربات پشتیبان سفریار
// اجرا:  SUPPORT_BOT_API_KEY=کلید_جدید node server/support-bot-proxy.js
// کلید فقط در متغیر محیطی سرور نگه‌داری می‌شود و هرگز به مرورگر نمی‌رسد.
const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 3000;
const API_URL = process.env.SUPPORT_BOT_API_URL || 'https://api.gapgpt.ir/v1/chat/completions';
const API_KEY = process.env.SUPPORT_BOT_API_KEY;
const MODEL = process.env.SUPPORT_BOT_MODEL || 'gpt-4o';
// هم وقتی فایل داخل پوشه server است و هم وقتی کنار index.html قرار دارد کار می‌کند
const ROOT = fs.existsSync(path.join(__dirname, 'index.html')) ? __dirname : path.join(__dirname, '..');
const TYPES = { '.html':'text/html; charset=utf-8', '.xml':'application/xml', '.txt':'text/plain; charset=utf-8', '.js':'text/javascript', '.css':'text/css', '.json':'application/json', '.svg':'image/svg+xml', '.png':'image/png', '.ico':'image/x-icon' };

// محدودیت ساده تعداد درخواست (هر IP، ۲۰ درخواست در دقیقه)
const hits = new Map();
function limited(ip) {
  const now = Date.now();
  const list = (hits.get(ip) || []).filter(t => now - t < 60000);
  list.push(now); hits.set(ip, list);
  return list.length > 20;
}

http.createServer(async (req, res) => {
  if (req.method === 'POST' && req.url === '/api/support-bot') {
    if (!API_KEY) { res.writeHead(503); return res.end('{"error":"not-configured"}'); }
    if (limited(req.socket.remoteAddress)) { res.writeHead(429); return res.end('{"error":"rate-limit"}'); }
    let body = '';
    for await (const chunk of req) { body += chunk; if (body.length > 60000) { res.writeHead(413); return res.end(); } }
    try {
      const incoming = JSON.parse(body);
      const r = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + API_KEY },
        body: JSON.stringify({ model: MODEL, max_tokens: 700, temperature: 0, messages: incoming.messages })
      });
      res.writeHead(r.status, { 'Content-Type': 'application/json' });
      res.end(await r.text());
    } catch (e) { res.writeHead(502); res.end('{"error":"upstream"}'); }
    return;
  }
  // فایل‌های ایستا (index.html، sitemap.xml، robots.txt و ...)
  let file = req.url.split('?')[0]; if (file === '/') file = '/index.html';
  const full = path.normalize(path.join(ROOT, file));
  const ALLOWED = ['index.html','robots.txt','sitemap.xml','og-image.png'];
  if (!ALLOWED.includes(path.relative(ROOT, full))) { res.writeHead(404); return res.end('404'); }
  fs.readFile(full, (err, data) => {
    if (err) { res.writeHead(404); return res.end('404'); }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(full)] || 'application/octet-stream' });
    res.end(data);
  });
}).listen(PORT, () => console.log('Safaryar on http://localhost:' + PORT));
