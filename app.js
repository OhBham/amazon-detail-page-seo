/* ListingLift — Amazon detail page SEO optimizer.
   All data stays in the browser. The Anthropic API key, if provided,
   is stored only in localStorage and sent only to api.anthropic.com. */
'use strict';

/* ---------- Sample listing (generic, invented) ---------- */
const SAMPLE = {
  asin: 'B0SAMPLE01',
  brand: 'TrailPeak',
  category: 'Sports & Outdoors',
  title: 'TrailPeak Insulated Water Bottle 32 oz Stainless Steel Vacuum Insulated Bottle with Straw Lid, Leak Proof, Keeps Cold 24 Hours, Hot 12 Hours, for Gym, Hiking, Sports',
  bullets: [
    'Double-wall vacuum insulation keeps drinks cold for up to 24 hours and hot for up to 12 hours, so your water stays ice cold through long workouts and hikes.',
    'Made from 18/8 food-grade stainless steel with a powder-coat finish that resists sweat, slips, and fingerprints. BPA-free and built to last.',
    'Includes two lids: a straw lid for easy sipping on the go and a leak-proof chug cap. Fits most car cup holders and bike cages.',
    'Sweat-free design keeps your hands and bag dry. The 32 oz size holds enough water for a full workout without constant refills.',
    'Wide mouth opening fits ice cubes and makes cleaning easy. Dishwasher safe. Backed by a lifetime warranty.'
  ],
  description: 'Stay hydrated wherever the trail takes you. The TrailPeak insulated water bottle holds 32 ounces of your favorite drink and keeps it cold for up to 24 hours or hot for up to 12, thanks to double-wall vacuum insulation. Built from rugged 18/8 stainless steel, it stands up to daily use at the gym, on the trail, and at the office. The powder-coat finish gives you a sure grip, and the sweat-free exterior keeps your bag dry. Two lids are included so you can sip through the straw or chug from the cap. Wide mouth, easy to fill with ice, easy to clean, and dishwasher safe.',
  backend: 'insulated water bottle stainless steel bottle gym bottle hiking water bottle sports bottle reusable water bottle 32 oz bottle',
  keywords: 'insulated water bottle, stainless steel water bottle, gym water bottle, hiking water bottle, 32 oz water bottle'
};

/* ---------- Seeded trend keywords (sample data — verify before use) ---------- */
const TRENDS = {
  'Electronics': ['wireless charging', 'usb c fast charging', 'bluetooth 5.3', 'noise cancelling', 'portable charger', 'smart home compatible', 'voice control', 'long battery life', 'water resistant', 'compact travel'],
  'Home & Kitchen': ['air fryer', 'nonstick', 'dishwasher safe', 'space saving', 'meal prep', 'stainless steel', 'bpa free', 'easy clean', 'kitchen organizer', 'cast iron'],
  'Beauty & Personal Care': ['clean beauty', 'fragrance free', 'vegan formula', 'sensitive skin', 'hydrating serum', 'cruelty free', 'natural ingredients', 'anti aging', 'spf 30', 'dermatologist tested'],
  'Sports & Outdoors': ['insulated water bottle', 'trail running', 'lightweight hiking', 'quick dry', 'uv protection', 'camping gear', 'yoga mat', 'hydration pack', 'fishing tackle', 'cycling accessories'],
  'Office Products': ['standing desk', 'ergonomic chair', 'wireless keyboard', 'blue light glasses', 'desk organizer', 'notebook set', 'label maker', 'monitor stand', 'home office', 'planner 2026'],
  'Tools & Home Improvement': ['cordless drill', 'tool organizer', 'led work light', 'heavy duty', 'measuring tape', 'garden tools', 'safety gloves', 'storage bins', 'drill bit set', 'workbench'],
  'Pet Supplies': ['grain free dog food', 'cat scratcher', 'pet calming', 'dog chew toy', 'pet carrier', 'aquarium filter', 'dog harness', 'cat litter', 'bird feeder', 'pet grooming'],
  'Baby': ['organic baby clothes', 'baby monitor', 'diaper bag', 'baby carrier', 'teething toy', 'stroller organizer', 'baby food maker', 'crib sheets', 'baby bath', 'pacifier clip'],
  'Health & Household': ['vitamin d3', 'air purifier', 'hand sanitizer', 'first aid kit', 'essential oil diffuser', 'sleep aid', 'probiotics', 'cleaning supplies', 'paper towels', 'laundry detergent'],
  'Clothing': ['oversized hoodie', 'athleisure', 'linen shirt', 'wide leg pants', 'summer dress', 'running shoes', 'wool socks', 'denim jacket', 'swim shorts', 'workwear']
};

/* ---------- Banned / risky phrasing (Amazon style guide) ---------- */
const BANNED = [
  { phrase: 'best seller', why: 'Promotional claim — Amazon does not allow "best seller" in titles or bullets.' },
  { phrase: 'best-seller', why: 'Promotional claim — Amazon does not allow "best seller" in titles or bullets.' },
  { phrase: 'free shipping', why: '"Free shipping" is a promotional claim and does not belong in listing copy.' },
  { phrase: '#1', why: '"#1" is a ranking claim Amazon does not allow in listing copy.' },
  { phrase: 'number 1', why: 'Ranking claim — Amazon does not allow "number 1" in listing copy.' },
  { phrase: 'guaranteed', why: '"Guaranteed" is a guarantee claim; Amazon restricts guarantee language in listings.' },
  { phrase: 'money back', why: 'Guarantee language — Amazon restricts "money back" claims in listing copy.' },
  { phrase: 'lowest price', why: 'Price claim — Amazon does not allow "lowest price" in listing copy.' },
  { phrase: 'best price', why: 'Price claim — Amazon does not allow "best price" in listing copy.' },
  { phrase: 'sale', why: '"Sale" is promotional language that does not belong in listing copy.' },
  { phrase: '100% satisfaction', why: 'Guarantee claim — Amazon restricts "100% satisfaction" language.' }
];
const DISALLOWED_CHARS = ['$', '~', '<', '>', '|', '^', '`', '{', '}'];

/* ---------- DOM helpers ---------- */
const $ = id => document.getElementById(id);
// Guarded so the pure functions can be smoke-tested in Node without a DOM.
const els = (typeof document !== 'undefined') ? {
  asin: $('asin'), brand: $('brand'), category: $('category'), title: $('title'),
  bullets: Array.from(document.querySelectorAll('.bullet')),
  description: $('description'), backend: $('backend'), keywords: $('keywords'),
  titleCount: $('title-count'), backendCount: $('backend-count'),
  scoreNumber: $('score-number'), scoreFill: $('score-fill'),
  scoreVerdict: $('score-verdict'), scoreChecks: $('score-checks'),
  trendCategory: $('trend-category'), trendList: $('trend-list'), trendCustom: $('trend-custom'),
  apiKey: $('api-key'), model: $('model'), rewriteStatus: $('rewrite-status'),
  resultsPanel: $('results-panel'), newScore: $('new-score'),
  originalView: $('original-view'), optimizedView: $('optimized-view'),
  exportStatus: $('export-status')
} : {};
const esc = s => String(s == null ? '' : s)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;');
const norm = s => String(s || '').toLowerCase().replace(/\s+/g, ' ').trim();
const byteLen = s => new TextEncoder().encode(s || '').length;
const parseKeywords = s => String(s || '').split(',')
  .map(k => k.trim().toLowerCase()).filter(Boolean);

/* ---------- Form state ---------- */
function readListing() {
  return {
    asin: els.asin.value.trim(),
    brand: els.brand.value.trim(),
    category: els.category.value,
    title: els.title.value.trim(),
    bullets: els.bullets.map(b => b.value.trim()),
    description: els.description.value.trim(),
    backend: els.backend.value.trim(),
    keywords: els.keywords.value.trim()
  };
}
function writeListing(l) {
  els.asin.value = l.asin || '';
  els.brand.value = l.brand || '';
  // Normalize: a saved category that is not a known option would otherwise
  // leave the select blank and break trend rendering.
  els.category.value = (l.category && TRENDS[l.category]) ? l.category : 'Electronics';
  els.title.value = l.title || '';
  els.bullets.forEach((b, i) => { b.value = (l.bullets && l.bullets[i]) || ''; });
  els.description.value = l.description || '';
  els.backend.value = l.backend || '';
  els.keywords.value = l.keywords || '';
  renderTrends();
  updateScore();
}
function saveListing() {
  try { localStorage.setItem('listinglift-listing', JSON.stringify(readListing())); } catch (e) { /* storage unavailable */ }
}

/* ---------- SEO scoring (0-100) ---------- */
function scoreListing(l) {
  const checks = [];
  const add = (label, earned, max, fix) => {
    const status = earned >= max ? 'pass' : earned > 0 ? 'warn' : 'fail';
    checks.push({ label, earned, max, status, fix: earned >= max ? '' : fix });
  };
  const allText = [l.title, ...l.bullets, l.description, l.backend].join(' ');
  const lowerAll = norm(allText);

  // 1. Title length (10)
  const tLen = l.title.length;
  add('Title under 200 characters', tLen > 0 && tLen <= 200 ? 10 : tLen > 200 ? 0 : 0,
    10, tLen === 0 ? 'Add a title.' : 'Shorten the title to 200 characters or fewer.');

  // 2. Main keyword in title, front-loaded (12)
  const kws = parseKeywords(l.keywords);
  const mainKw = kws[0] || '';
  let kwPts = 0; let kwFix = 'Add your main target keyword to the title.';
  if (mainKw) {
    const idx = norm(l.title).indexOf(mainKw);
    if (idx >= 0) { kwPts = idx <= 80 ? 12 : 8; kwFix = idx <= 80 ? '' : 'Move the main keyword to the first 80 characters of the title.'; }
  }
  add('Main keyword in title (front-loaded)', kwPts, 12, kwFix);

  // 3. All 5 bullets filled (10)
  const filled = l.bullets.filter(b => b.length > 0).length;
  add('All 5 bullet points filled', filled * 2, 10,
    filled < 5 ? 'Fill all 5 bullet points — empty bullets waste ranking space.' : '');

  // 4. Bullet length quality (10)
  let bulletPts = 0;
  const scoredBullets = l.bullets.filter(b => b.length > 0);
  if (scoredBullets.length) {
    const per = scoredBullets.map(b => {
      if (b.length >= 100 && b.length <= 300) return 1;
      if ((b.length >= 50 && b.length < 100) || (b.length > 300 && b.length <= 500)) return 0.5;
      return 0;
    });
    bulletPts = Math.round((per.reduce((a, b) => a + b, 0) / scoredBullets.length) * 10);
  }
  add('Bullets are substantive (100-300 chars each)', bulletPts, 10,
    'Aim for 100-300 characters per bullet: one feature plus the benefit, no filler.');

  // 5. Description (10)
  const dLen = l.description.length;
  add('Description present and substantive (200+ chars)', dLen >= 200 ? 10 : dLen > 0 ? 5 : 0,
    10, dLen === 0 ? 'Add a product description.' : 'Expand the description past 200 characters.');

  // 6. Backend search terms (10)
  const bBytes = byteLen(l.backend);
  const bPts = l.backend.length === 0 ? 0 : bBytes <= 250 ? 10 : 4;
  add('Backend search terms present, under 250 bytes', bPts, 10,
    l.backend.length === 0 ? 'Add backend search terms — they are invisible ranking space.'
      : 'Trim backend search terms to 250 bytes or fewer.');

  // 7. No banned / promotional phrasing (12)
  const foundBanned = [];
  for (const b of BANNED) {
    if (lowerAll.includes(b.phrase)) foundBanned.push(b);
  }
  const titleCaps = l.title.replace(/[^A-Za-z]/g, '');
  const capsRatio = titleCaps.length ? (titleCaps.replace(/[^A-Z]/g, '').length / titleCaps.length) : 0;
  const badChars = DISALLOWED_CHARS.filter(c => l.title.includes(c));
  let bannedPts = 12; let bannedFix = '';
  if (!lowerAll) { bannedPts = 0; bannedFix = 'Add listing copy first — there is nothing to check yet.'; }
  else if (foundBanned.length) { bannedPts = 0; bannedFix = 'Remove: ' + foundBanned.map(b => '"' + b.phrase + '"').join(', ') + '. ' + foundBanned[0].why; }
  else if (capsRatio > 0.3) { bannedPts = 6; bannedFix = 'Too many capital letters in the title — use sentence case except for the brand and acronyms.'; }
  else if (badChars.length) { bannedPts = 6; bannedFix = 'Remove disallowed characters from the title: ' + badChars.join(' '); }
  add('No banned or promotional phrasing', bannedPts, 12, bannedFix);

  // 8. Target keyword coverage (16)
  let covPts = 0;
  if (kws.length) {
    const hit = kws.filter(k => lowerAll.includes(k)).length;
    covPts = Math.round((hit / kws.length) * 16);
  }
  add('Target keywords used across the listing', covPts, 16,
    'Work every target keyword into the title, bullets, description, or backend terms.');

  // 9. Brand in title (10)
  const brandPts = l.brand && norm(l.title).includes(norm(l.brand)) ? 10 : 0;
  add('Brand name in title', brandPts, 10,
    'Start the title with your brand name — Amazon style puts the brand first.');

  const total = checks.reduce((a, c) => a + c.earned, 0);
  return { score: total, checks };
}

function updateScore() {
  const l = readListing();
  els.titleCount.textContent = l.title.length + ' / 200';
  els.titleCount.classList.toggle('over', l.title.length > 200);
  const bb = byteLen(l.backend);
  els.backendCount.textContent = bb + ' / 250 bytes';
  els.backendCount.classList.toggle('over', bb > 250);
  const { score, checks } = scoreListing(l);
  els.scoreNumber.textContent = score;
  els.scoreFill.style.width = score + '%';
  els.scoreFill.className = 'score-fill ' + (score >= 80 ? 'good' : score >= 60 ? 'ok' : 'bad');
  els.scoreVerdict.textContent =
    score >= 80 ? 'Strong — publish-ready with minor fixes.' :
    score >= 60 ? 'Good — a few gaps to close before publishing.' :
    score >= 40 ? 'Needs work — several ranking opportunities missed.' :
    'Weak — major gaps. Run the rewrite below.';
  els.scoreChecks.innerHTML = checks.map(c =>
    '<li class="check ' + c.status + '"><span class="check-icon">' +
    (c.status === 'pass' ? '✓' : c.status === 'warn' ? '!' : '✕') +
    '</span><span class="check-body"><span class="check-label">' + esc(c.label) +
    ' <span class="check-pts">' + c.earned + '/' + c.max + '</span></span>' +
    (c.fix ? '<span class="check-fix">' + esc(c.fix) + '</span>' : '') +
    '</span></li>').join('');
  saveListing();
  return { score, checks };
}

/* ---------- Trend keywords ---------- */
const selectedTrends = new Set();
function renderTrends() {
  const cat = els.category.value;
  els.trendCategory.textContent = cat;
  const list = TRENDS[cat] || [];
  els.trendList.innerHTML = list.map(t => {
    const active = selectedTrends.has(t) ? ' active' : '';
    return '<button type="button" class="trend-chip' + active + '" data-term="' + esc(t) + '">' + esc(t) + '</button>';
  }).join('');
  els.trendList.querySelectorAll('.trend-chip').forEach(chip => {
    chip.addEventListener('click', () => {
      const term = chip.dataset.term;
      const kws = parseKeywords(els.keywords.value);
      if (selectedTrends.has(term)) {
        selectedTrends.delete(term);
        els.keywords.value = kws.filter(k => k !== term).join(', ');
      } else {
        selectedTrends.add(term);
        if (!kws.includes(term)) els.keywords.value = (kws.concat(term)).join(', ');
      }
      renderTrends();
      updateScore();
    });
  });
}
function addCustomTrend() {
  const term = els.trendCustom.value.trim().toLowerCase();
  if (!term) return;
  const cat = els.category.value;
  if (!TRENDS[cat]) TRENDS[cat] = []; // guard: category may be invalid from saved data
  if (!TRENDS[cat].includes(term)) TRENDS[cat].push(term);
  selectedTrends.add(term);
  const kws = parseKeywords(els.keywords.value);
  if (!kws.includes(term)) els.keywords.value = (kws.concat(term)).join(', ');
  els.trendCustom.value = '';
  renderTrends();
  updateScore();
}

/* ---------- Claude rewrite ---------- */
const AMAZON_RULES = [
  'Title: under 200 characters. Start with the brand name, then the main keyword, then key attributes (size, material, quantity). No promotional claims, no ALL CAPS, no special characters like $, ~, <, >, |.',
  'Bullets: exactly 5. Each 100-300 characters, leading with a benefit, then the feature. No banned phrases: "best seller", "free shipping", "#1", "guaranteed", "money back", "lowest price", "best price", "sale", "100% satisfaction".',
  'Description: 200+ characters, natural prose that expands on the bullets and covers use cases.',
  'Backend search terms: space-separated, no commas, no repeated words, no brand names of competitors, 250 bytes or fewer total.',
  'Work the target keywords in naturally — title, bullets, and description should read like a human wrote them, not a keyword list.'
].join('\n');

function buildRewritePrompt(l) {
  const lines = [
    'You are an Amazon listing copywriter. Rewrite the product listing below to improve its Amazon search ranking while following Amazon\'s detail page style guide.',
    '',
    'AMAZON RULES:',
    AMAZON_RULES,
    '',
    'TARGET KEYWORDS (use naturally, main keyword first): ' + (l.keywords || '(none provided)'),
    '',
    'CURRENT LISTING:',
    'Brand: ' + (l.brand || '(not given)'),
    'Category: ' + l.category,
    'ASIN: ' + (l.asin || '(not given)'),
    'Title: ' + l.title,
    'Bullets:',
    ...l.bullets.map((b, i) => '  ' + (i + 1) + '. ' + b),
    'Description: ' + l.description,
    'Backend search terms: ' + l.backend,
    '',
    'Return ONLY a JSON object with this shape, no other text:',
    '{"title": "...", "bullets": ["...", "...", "...", "...", "..."], "description": "...", "backendTerms": "..."}'
  ];
  return lines.join('\n');
}

function systemPromptFor(l) {
  return 'You are an expert Amazon listing copywriter. Rewrite vendor listings to rank better in Amazon search and read naturally for shoppers. Follow these Amazon detail page rules:\n' +
    AMAZON_RULES +
    '\nTarget keywords to work in naturally: ' + (l.keywords || '(none provided)') +
    '\nAlways return ONLY a JSON object with keys: title, bullets (array of exactly 5 strings), description, backendTerms. No markdown, no explanation.';
}

function extractJson(text) {
  const start = text.indexOf('{');
  const end = text.lastIndexOf('}');
  if (start === -1 || end === -1 || end <= start) throw new Error('No JSON object found in the reply.');
  return JSON.parse(text.slice(start, end + 1));
}

async function rewriteWithClaude() {
  const key = els.apiKey.value.trim();
  const status = els.rewriteStatus;
  if (!key) {
    status.textContent = 'No API key saved. Paste your Anthropic API key in Claude settings, or use "Copy Claude prompt" to run the rewrite in Claude web or app instead.';
    status.className = 'status warn';
    return;
  }
  const l = readListing();
  if (!l.title && !l.bullets.some(b => b)) {
    status.textContent = 'Add at least a title or some bullets first so Claude has something to rewrite.';
    status.className = 'status warn';
    return;
  }
  const btn = $('btn-rewrite');
  btn.disabled = true;
  status.textContent = 'Asking Claude to rewrite your listing…';
  status.className = 'status';
  try {
    const res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-api-key': key,
        'anthropic-version': '2023-06-01',
        'anthropic-dangerous-direct-browser-access': 'true'
      },
      body: JSON.stringify({
        model: els.model.value.trim() || 'claude-sonnet-4-20250514',
        max_tokens: 3000,
        system: systemPromptFor(l),
        messages: [{ role: 'user', content: 'Rewrite this listing:\n' + JSON.stringify(l, null, 2) }]
      })
    });
    if (!res.ok) {
      if (res.status === 401) throw new Error('API key rejected (401). Check the key in Claude settings — it should start with sk-ant-.');
      if (res.status === 429) throw new Error('Rate limited (429). Wait a minute and try again.');
      if (res.status === 400) throw new Error('Bad request (400). The model name may be wrong — check Claude settings.');
      throw new Error('Claude returned HTTP ' + res.status + '.');
    }
    const data = await res.json();
    const text = (data.content && data.content[0] && data.content[0].text) || '';
    if (!text) throw new Error('Claude returned an empty reply.');
    const opt = extractJson(text);
    if (!opt.title || !Array.isArray(opt.bullets) || opt.bullets.length !== 5) {
      throw new Error('Claude replied in an unexpected format. Use "Copy Claude prompt" and run it in Claude web instead.');
    }
    showResults(l, {
      title: opt.title, bullets: opt.bullets,
      description: opt.description || '', backendTerms: opt.backendTerms || opt.backend || ''
    });
    status.textContent = 'Rewrite complete. Review the before/after below, then copy or export.';
    status.className = 'status ok';
  } catch (err) {
    status.textContent = 'Rewrite failed: ' + err.message + ' Your listing is untouched — use "Copy Claude prompt" to run the same rewrite in Claude web or app.';
    status.className = 'status error';
  } finally {
    btn.disabled = false;
  }
}

/* ---------- Before / after ---------- */
let lastOptimized = null;
function highlightKeywords(text, keywords) {
  // Single-pass replace over the escaped text: escaping each keyword the
  // same way keeps terms with & or quotes matching, and one pass means an
  // inserted <mark> is never re-scanned, so overlapping keywords
  // (e.g. "water bottle" and "bottle") can never nest marks.
  const html = esc(text);
  const terms = (keywords || []).filter(Boolean)
    .map(k => esc(k).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
    .sort((a, b) => b.length - a.length);
  if (!terms.length) return html;
  const re = new RegExp('(' + terms.join('|') + ')', 'gi');
  return html.replace(re, '<mark>$1</mark>');
}
function listingHtml(l, keywords) {
  const hl = t => keywords ? highlightKeywords(t, keywords) : esc(t);
  return '<p><strong>Title</strong><br>' + hl(l.title || '(empty)') + '</p>' +
    '<p><strong>Bullets</strong></p><ul>' +
    l.bullets.map(b => '<li>' + hl(b || '(empty)') + '</li>').join('') + '</ul>' +
    '<p><strong>Description</strong><br>' + hl(l.description || '(empty)') + '</p>' +
    '<p><strong>Backend terms</strong><br>' + hl(l.backendTerms || l.backend || '(empty)') + '</p>';
}
function showResults(original, optimized) {
  lastOptimized = optimized;
  const kws = parseKeywords(original.keywords);
  els.originalView.innerHTML = listingHtml(original, null);
  els.optimizedView.innerHTML = listingHtml({
    title: optimized.title, bullets: optimized.bullets,
    description: optimized.description, backend: optimized.backendTerms
  }, kws);
  const scored = scoreListing({
    asin: original.asin, brand: original.brand, category: original.category,
    title: optimized.title, bullets: optimized.bullets,
    description: optimized.description, backend: optimized.backendTerms,
    keywords: original.keywords
  });
  els.newScore.textContent = scored.score + ' / 100';
  els.resultsPanel.hidden = false;
  els.resultsPanel.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

/* ---------- Copy prompt ---------- */
async function copyText(text, okMsg) {
  try {
    await navigator.clipboard.writeText(text);
    return okMsg;
  } catch (e) {
    const ta = document.createElement('textarea');
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); } catch (e2) { /* ignore */ }
    document.body.removeChild(ta);
    return okMsg + ' (clipboard fallback used — paste to check it copied).';
  }
}

/* ---------- Export ---------- */
function optimizedPlainText() {
  if (!lastOptimized) return '';
  const l = readListing();
  return [
    'ASIN: ' + (l.asin || ''),
    'Brand: ' + (l.brand || ''),
    'Title: ' + lastOptimized.title,
    '',
    'Bullets:',
    ...lastOptimized.bullets.map((b, i) => (i + 1) + '. ' + b),
    '',
    'Description:',
    lastOptimized.description,
    '',
    'Backend search terms:',
    lastOptimized.backendTerms
  ].join('\n');
}
function csvEscape(v) {
  const s = String(v == null ? '' : v);
  return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
}
function downloadFile(name, content, type) {
  const blob = new Blob([content], { type });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
}

/* ---------- Init ---------- */
function init() {
  // Restore saved API key / model
  try {
    const key = localStorage.getItem('listinglift-key');
    if (key) els.apiKey.value = key;
    const model = localStorage.getItem('listinglift-model');
    if (model) els.model.value = model;
  } catch (e) { /* storage unavailable */ }

  // Load saved listing, else the sample
  let loaded = false;
  try {
    const saved = localStorage.getItem('listinglift-listing');
    if (saved) { writeListing(JSON.parse(saved)); loaded = true; }
  } catch (e) { /* bad saved data */ }
  if (!loaded) writeListing(SAMPLE);

  // Live scoring + persistence
  ['asin', 'brand', 'category', 'title', 'description', 'backend', 'keywords']
    .forEach(id => els[id].addEventListener('input', updateScore));
  els.bullets.forEach(b => b.addEventListener('input', updateScore));
  els.category.addEventListener('change', renderTrends);

  // Sample / clear
  $('btn-sample').addEventListener('click', () => { selectedTrends.clear(); writeListing(SAMPLE); });
  $('btn-clear').addEventListener('click', () => {
    selectedTrends.clear();
    writeListing({ asin: '', brand: '', category: els.category.value, title: '', bullets: ['', '', '', '', ''], description: '', backend: '', keywords: '' });
    els.resultsPanel.hidden = true;
    lastOptimized = null;
    els.rewriteStatus.textContent = '';
  });

  // Trends
  $('btn-add-trend').addEventListener('click', addCustomTrend);
  els.trendCustom.addEventListener('keydown', e => { if (e.key === 'Enter') addCustomTrend(); });

  // Claude settings
  els.apiKey.addEventListener('input', () => {
    try { localStorage.setItem('listinglift-key', els.apiKey.value.trim()); } catch (e) { /* ignore */ }
  });
  els.model.addEventListener('input', () => {
    try { localStorage.setItem('listinglift-model', els.model.value.trim()); } catch (e) { /* ignore */ }
  });
  $('btn-remove-key').addEventListener('click', () => {
    els.apiKey.value = '';
    try { localStorage.removeItem('listinglift-key'); } catch (e) { /* ignore */ }
    els.rewriteStatus.textContent = 'Saved API key removed from this browser.';
    els.rewriteStatus.className = 'status';
  });

  // Rewrite + copy prompt
  $('btn-rewrite').addEventListener('click', rewriteWithClaude);
  $('btn-copy-prompt').addEventListener('click', async () => {
    const msg = await copyText(buildRewritePrompt(readListing()), 'Prompt copied. Paste it into Claude web or the Claude app to get your rewrite.');
    els.rewriteStatus.textContent = msg;
    els.rewriteStatus.className = 'status ok';
  });

  // Export
  $('btn-copy-text').addEventListener('click', async () => {
    const msg = await copyText(optimizedPlainText(), 'Optimized listing copied as plain text.');
    els.exportStatus.textContent = msg;
    els.exportStatus.className = 'status ok';
  });
  $('btn-download-txt').addEventListener('click', () => {
    downloadFile('listinglift-optimized.txt', optimizedPlainText(), 'text/plain');
    els.exportStatus.textContent = 'Downloaded listinglift-optimized.txt.';
    els.exportStatus.className = 'status ok';
  });
  $('btn-export-csv').addEventListener('click', () => {
    const l = readListing();
    const o = lastOptimized;
    const header = ['ASIN', 'Title', 'Bullets', 'Description', 'Backend Search Terms'];
    const row = [l.asin, o.title, o.bullets.join(' | '), o.description, o.backendTerms];
    downloadFile('listinglift-optimized.csv',
      header.map(csvEscape).join(',') + '\n' + row.map(csvEscape).join(',') + '\n', 'text/csv');
    els.exportStatus.textContent = 'Downloaded listinglift-optimized.csv (one row).';
    els.exportStatus.className = 'status ok';
  });
}

if (typeof document !== 'undefined') {
  document.addEventListener('DOMContentLoaded', init);
}

/* Exported for Node smoke tests */
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { scoreListing, buildRewritePrompt, byteLen, parseKeywords, SAMPLE, TRENDS };
}
