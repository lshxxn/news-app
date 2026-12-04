// 뉴스 가져오기 담당 (서버에서 실행됩니다)
// 언론사 RSS를 읽어서 제목 · 썸네일 · 원문 링크 · 시각만 화면에 전달합니다.
// 기사 본문과 요약문은 전달하지 않습니다.

// ───────────── 여기만 고치면 언론사와 주소를 바꿀 수 있습니다 ─────────────
const PRESS = {
  chosun: {
    name: '조선일보',
    site: 'https://www.chosun.com',
    all: ['https://www.chosun.com/arc/outboundfeeds/rss/?outputType=xml'],
    politics: 'https://www.chosun.com/arc/outboundfeeds/rss/category/politics/?outputType=xml',
    economy: 'https://www.chosun.com/arc/outboundfeeds/rss/category/economy/?outputType=xml',
    sports: 'https://www.chosun.com/arc/outboundfeeds/rss/category/sports/?outputType=xml',
    world: 'https://www.chosun.com/arc/outboundfeeds/rss/category/international/?outputType=xml',
    ent: 'https://www.chosun.com/arc/outboundfeeds/rss/category/entertainments/?outputType=xml'
  },
  donga: {
    name: '동아일보',
    site: 'https://www.donga.com',
    all: ['https://rss.donga.com/total.xml'],
    politics: 'https://rss.donga.com/politics.xml',
    economy: 'https://rss.donga.com/economy.xml',
    sports: 'https://rss.donga.com/sports.xml',
    world: 'https://rss.donga.com/international.xml',
    ent: 'https://rss.donga.com/culture.xml',
    it: 'https://rss.donga.com/science.xml'
  },
  hani: {
    name: '한겨레',
    site: 'https://www.hani.co.kr',
    all: ['https://www.hani.co.kr/rss/'],
    politics: 'https://www.hani.co.kr/rss/politics/',
    economy: 'https://www.hani.co.kr/rss/economy/',
    sports: 'https://www.hani.co.kr/rss/sports/',
    world: 'https://www.hani.co.kr/rss/international/',
    ent: 'https://www.hani.co.kr/rss/culture/',
    it: 'https://www.hani.co.kr/rss/science/'
  },
  khan: {
    name: '경향신문',
    site: 'https://www.khan.co.kr',
    all: ['https://www.khan.co.kr/rss/rssdata/total_news.xml'],
    politics: 'https://www.khan.co.kr/rss/rssdata/politic_news.xml',
    economy: 'https://www.khan.co.kr/rss/rssdata/economy_news.xml',
    sports: 'https://www.khan.co.kr/rss/rssdata/kh_sports.xml',
    world: 'https://www.khan.co.kr/rss/rssdata/kh_world.xml',
    ent: 'https://www.khan.co.kr/rss/rssdata/kh_entertainment.xml',
    it: 'https://www.khan.co.kr/rss/rssdata/it_news.xml'
  },
  mk: {
    name: '매일경제',
    site: 'https://www.mk.co.kr',
    all: ['https://www.mk.co.kr/rss/50000001/'],
    realestate: 'https://www.mk.co.kr/rss/50300009/',
    stock: 'https://www.mk.co.kr/rss/50200011/'
  },
  segye: {
    name: '세계일보',
    site: 'https://www.segye.com',
    all: ['https://www.segye.com/Articles/RSSList/segye_recent.xml'],
    politics: 'https://www.segye.com/Articles/RSSList/segye_politic.xml',
    economy: 'https://www.segye.com/Articles/RSSList/segye_economy.xml',
    sports: 'https://www.segye.com/Articles/RSSList/segye_sports.xml',
    world: 'https://www.segye.com/Articles/RSSList/segye_international.xml',
    ent: 'https://www.segye.com/Articles/RSSList/segye_entertainment.xml',
    realestate: 'https://www.segyefn.com/views/rss/property.xml',
    stock: 'https://www.segyefn.com/views/rss/stock.xml'
  },
  newsis: {
    name: '뉴시스',
    site: 'https://www.newsis.com',
    all: ['https://newsis.com/RSS/politics.xml', 'https://newsis.com/RSS/economy.xml', 'https://newsis.com/RSS/society.xml'],
    politics: 'https://newsis.com/RSS/politics.xml',
    economy: 'https://newsis.com/RSS/economy.xml',
    sports: 'https://newsis.com/RSS/sports.xml',
    world: 'https://newsis.com/RSS/international.xml',
    ent: 'https://newsis.com/RSS/entertain.xml',
    it: 'https://newsis.com/RSS/health.xml'
  }
};
const CATEGORIES = ['politics', 'economy', 'realestate', 'stock', 'sports', 'world', 'ent', 'it'];
// ─────────────────────────────────────────────────────────────────────────

function decodeEntities(s) {
  return String(s || '')
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"')
    .replace(/&#0?39;|&apos;/g, "'").replace(/&nbsp;/g, ' ')
    .replace(/&#(\d+);/g, function (_, n) { return String.fromCodePoint(Number(n)); })
    .replace(/&#x([0-9a-f]+);/gi, function (_, n) { return String.fromCodePoint(parseInt(n, 16)); })
    .replace(/&amp;/g, '&');
}
function tag(block, name) {
  const m = block.match(new RegExp('<' + name + '(?:\\s[^>]*)?>([\\s\\S]*?)</' + name + '>', 'i'));
  return m ? m[1].trim() : '';
}
function attr(block, name, attribute) {
  const m = block.match(new RegExp('<' + name + '\\b[^>]*\\b' + attribute + '\\s*=\\s*["\']([^"\']+)["\']', 'i'));
  return m ? m[1] : '';
}
function safeUrl(u) {
  u = decodeEntities(u).trim();
  if (u.indexOf('//') === 0) u = 'https:' + u;
  return /^https?:\/\//i.test(u) ? u.replace(/^http:\/\//i, 'https://') : '';
}
function findImage(block) {
  let u = attr(block, 'media:content', 'url') || attr(block, 'media:thumbnail', 'url');
  if (!u) {
    const enc = block.match(/<enclosure\b[^>]*>/i);
    if (enc && /image|\.jpe?g|\.png|\.webp/i.test(enc[0])) u = attr(block, 'enclosure', 'url');
  }
  if (!u) {
    const body = decodeEntities(tag(block, 'description') + ' ' + tag(block, 'content:encoded'));
    const m = body.match(/<img\b[^>]*\bsrc\s*=\s*["']([^"']+)["']/i);
    if (m) u = m[1];
  }
  return safeUrl(u);
}
function parseFeed(xml, pressId) {
  const press = PRESS[pressId];
  const blocks = xml.match(/<item\b[\s\S]*?<\/item>/gi) || xml.match(/<entry\b[\s\S]*?<\/entry>/gi) || [];
  const out = [];
  for (const b of blocks) {
    const title = decodeEntities(tag(b, 'title')).replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
    const link = safeUrl(tag(b, 'link') || attr(b, 'link', 'href'));
    if (!title || !link) continue;
    const rawDate = tag(b, 'pubDate') || tag(b, 'dc:date') || tag(b, 'published') || tag(b, 'updated');
    const t = Date.parse(decodeEntities(rawDate));
    out.push({ title: title, link: link, time: isNaN(t) ? null : t, image: findImage(b), press: press.name, pressId: pressId });
  }
  return out;
}
async function loadFeed(url, pressId) {
  const ctrl = new AbortController();
  const timer = setTimeout(function () { ctrl.abort(); }, 6000);
  try {
    const r = await fetch(url, {
      signal: ctrl.signal,
      headers: { 'User-Agent': 'Mozilla/5.0 (compatible; NewsHeadlineReader/1.0)', 'Accept': 'application/rss+xml, application/xml, text/xml, */*' }
    });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    const buf = Buffer.from(await r.arrayBuffer());
    const head = buf.slice(0, 200).toString('latin1');
    const cs = (head.match(/encoding=["']([^"']+)["']/i) || [])[1] || ((r.headers.get('content-type') || '').match(/charset=([^;]+)/i) || [])[1] || 'utf-8';
    let text;
    try { text = new TextDecoder(cs.trim().toLowerCase()).decode(buf); } catch (e) { text = buf.toString('utf8'); }
    return parseFeed(text, pressId);
  } finally {
    clearTimeout(timer);
  }
}
function newestFirst(a, b) { return (b.time || 0) - (a.time || 0); }

async function byCategory(cat) {
  const ids = Object.keys(PRESS).filter(function (id) { return PRESS[id][cat]; });
  const results = await Promise.allSettled(ids.map(function (id) { return loadFeed(PRESS[id][cat], id); }));
  const failed = [];
  const lists = [];
  results.forEach(function (r, i) {
    if (r.status === 'fulfilled' && r.value.length) lists.push(r.value.sort(newestFirst));
    else failed.push(PRESS[ids[i]].name);
  });
  // 언론사마다 최신 기사를 한 건씩 번갈아 뽑아 한쪽으로 쏠리지 않게 합니다.
  const picked = [];
  for (let round = 0; round < 2 && picked.length < 6; round++) {
    for (const list of lists) {
      if (list[round] && picked.length < 6) picked.push(list[round]);
    }
  }
  picked.sort(function (a, b) { return (b.image ? 1 : 0) - (a.image ? 1 : 0) || newestFirst(a, b); });
  return { items: picked, failed: failed };
}
async function byPress(id) {
  const press = PRESS[id];
  const results = await Promise.allSettled(press.all.map(function (u) { return loadFeed(u, id); }));
  let items = [];
  results.forEach(function (r) { if (r.status === 'fulfilled') items = items.concat(r.value); });
  const seen = {};
  items = items.filter(function (it) { if (seen[it.link]) return false; seen[it.link] = true; return true; });
  items.sort(newestFirst);
  return { items: items.slice(0, 5), site: press.site, failed: items.length ? [] : [press.name] };
}

module.exports = async function (req, res) {
  const q = req.query || {};
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  try {
    let data;
    if (q.press && PRESS[q.press]) data = await byPress(q.press);
    else if (q.cat && CATEGORIES.indexOf(q.cat) >= 0) data = await byCategory(q.cat);
    else { res.statusCode = 400; res.end(JSON.stringify({ error: 'cat 또는 press 값이 필요합니다.' })); return; }
    // 5분 동안은 저장해 둔 결과를 재사용해 언론사 서버에 부담을 주지 않습니다.
    res.setHeader('Cache-Control', 's-maxage=300, stale-while-revalidate=600');
    res.statusCode = 200;
    res.end(JSON.stringify(data));
  } catch (e) {
    res.statusCode = 500;
    res.end(JSON.stringify({ error: '뉴스를 불러오지 못했습니다.' }));
  }
};
module.exports.parseFeed = parseFeed;
module.exports.PRESS = PRESS;
