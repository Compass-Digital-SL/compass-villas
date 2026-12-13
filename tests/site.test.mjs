import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const html = readFileSync(join(root, 'index.html'), 'utf8');
const js = readFileSync(join(root, 'script.js'), 'utf8');
const attr = (tag, name) => (tag.match(new RegExp(`\\s${name}="([^"]*)"`)) || [])[1];

test('one h1 and headings in order', () => {
  assert.equal((html.match(/<h1[\s>]/g) || []).length, 1);
  const levels = [...html.matchAll(/<h([1-3])[\s>]/g)].map((m) => +m[1]);
  for (let i = 1; i < levels.length; i++) assert.ok(levels[i] - levels[i - 1] <= 1, `heading jump at ${i}`);
});

test('title and description lengths', () => {
  const title = html.match(/<title>([^<]*)<\/title>/)[1];
  assert.ok(title.length >= 30 && title.length <= 60, `title is ${title.length}`);
  const desc = attr(html.match(/<meta name="description"[^>]*>/)[0], 'content');
  assert.ok(desc.length >= 120 && desc.length <= 160, `description is ${desc.length}`);
  assert.match(desc, /concept/i);
});

test('canonical matches og:url', () => {
  const canonical = attr(html.match(/<link rel="canonical"[^>]*>/)[0], 'href');
  const ogUrl = attr(html.match(/<meta property="og:url"[^>]*>/)[0], 'content');
  assert.equal(canonical, ogUrl);
  assert.match(attr(html.match(/<meta property="og:image"[^>]*>/)[0], 'content'), /^https:\/\//);
});

test('every img has alt, width and height', () => {
  for (const [tag] of html.matchAll(/<img\b[^>]*>/g)) {
    assert.ok(/\salt="/.test(tag), `missing alt: ${tag}`);
    assert.ok(attr(tag, 'width') && attr(tag, 'height'), `missing size: ${tag}`);
  }
});

test('every local asset path exists', () => {
  const refs = new Set();
  for (const m of html.matchAll(/(?:src|href)="([^"#][^"]*)"/g)) refs.add(m[1]);
  for (const m of html.matchAll(/srcset="([^"]*)"/g)) m[1].split(',').forEach((s) => refs.add(s.trim().split(' ')[0]));
  for (const m of html.matchAll(/imagesrcset="([^"]*)"/g)) m[1].split(',').forEach((s) => refs.add(s.trim().split(' ')[0]));
  const css = readFileSync(join(root, 'style.css'), 'utf8');
  for (const m of css.matchAll(/url\("([^"]+)"\)/g)) refs.add(m[1]);
  for (const ref of refs) {
    if (/^(https?:|mailto:)/.test(ref)) continue;
    const path = ref.split('?')[0];
    assert.ok(existsSync(join(root, path)), `missing ${path}`);
  }
});

test('no placeholders or invented contacts', () => {
  for (const bad of [/TODO/, /lorem/i, /\[X\]/, /\+?94\s?\d{2}/, /\b0\d{2}[\s-]?\d{3}[\s-]?\d{4}\b/]) {
    assert.doesNotMatch(html, bad);
  }
  assert.doesNotMatch(html, /[\w.+-]+@[\w-]+\.[\w.]+/, 'no email addresses in the page');
  assert.doesNotMatch(html, /review|testimonial|rating|stars?\b/i);
});

test('CONFIG holds the Compass Digital contact details', () => {
  const block = js.match(/const CONFIG = \{([\s\S]*?)\};/)[1];
  assert.match(block, /whatsapp:\s*'\+94 76 365 1998'/);
  assert.match(block, /email:\s*'info@compassdigital\.space'/);
  assert.match(block, /phone:\s*'\+94 76 365 1998'/);
  assert.match(block, /address:\s*'Colombo, Sri Lanka'/);
  assert.match(block, /instagram:\s*''/, 'no Instagram link until a real one exists');
});

test('JSON-LD parses and says it is a concept', () => {
  const raw = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1];
  const data = JSON.parse(raw);
  const org = data['@graph'].find((n) => n['@type'] === 'Organization');
  assert.match(org.description, /fictional/i);
  assert.ok(!('address' in org) && !('telephone' in org) && !('aggregateRating' in org));
});

test('gallery has six credited photos and a booking request', () => {
  const cards = html.match(/class="album-card"/g) || [];
  assert.equal(cards.length, 6);
  const credits = readFileSync(join(root, 'CREDITS.md'), 'utf8');
  for (const m of html.matchAll(/data-full="assets\/img\/(gal-[a-z]+)-1100\.webp"/g)) {
    assert.ok(credits.includes('`' + m[1] + '-*`'), `no credit for ${m[1]}`);
  }
  assert.match(html, /None of them is Midula/);
  assert.match(html, /<dialog class="lightbox"/);
  assert.match(html, /id="ask-title">Send a booking request</);
});
