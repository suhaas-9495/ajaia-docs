const test = require('node:test');
const assert = require('node:assert/strict');
const { cleanHtml, markdown, access, initialStore } = require('../server');

test('markdown import keeps common structure and escapes raw HTML', () => {
  const html = markdown('# Plan\n\nA **bold** idea.\n\n- First\n- Second\n\n> Keep it clear\n\n<script>');
  assert.match(html, /<h1>Plan<\/h1>/);
  assert.match(html, /<strong>bold<\/strong>/);
  assert.match(html, /<ul><li>First<\/li><li>Second<\/li><\/ul>/);
  assert.match(html, /&lt;script&gt;/); // markdown source is treated as text
});

test('server sanitizer strips scripts, event handlers, and javascript links', () => {
  const html = cleanHtml('<p onclick="run()">ok</p><script>alert(1)</script><a href="javascript:evil()">link</a>');
  assert.equal(html.includes('onclick'), false);
  assert.equal(html.includes('<script'), false);
  assert.equal(html.includes('javascript:'), false);
});

test('owner, editor, viewer, and stranger resolve to distinct access', () => {
  const doc = initialStore().documents[0];
  assert.equal(access('alice', doc), 'OWNER');
  assert.equal(access('bob', doc), 'EDITOR');
  doc.shares.push({ userId:'carol', role:'VIEWER' });
  assert.equal(access('carol', doc), 'VIEWER');
  assert.equal(access('stranger', doc), 'NONE');
});
