import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import vm from 'node:vm';

function loadTransferApi() {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const match = html.match(/<script>\s*\(function \(\) \{[\s\S]*?window\.annotationTransfer = annotationTransfer;[\s\S]*?\}\)\(\);\s*<\/script>/);
  assert.ok(match, 'annotationTransfer helper script should be present');

  const context = { window: {} };
  vm.createContext(context);
  vm.runInContext(match[0].replace(/^<script>\s*/, '').replace(/\s*<\/script>$/, ''), context);
  return context.window.annotationTransfer;
}

function plain(value) {
  return JSON.parse(JSON.stringify(value));
}

function loadAnnotatorApp() {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const match = html.match(/<script>\s*function annotatorApp\(\) \{[\s\S]*?<\/script>/);
  assert.ok(match, 'annotatorApp script should be present');

  const context = { window: {}, console };
  vm.createContext(context);
  vm.runInContext(match[0].replace(/^<script>\s*/, '').replace(/\s*<\/script>$/, ''), context);
  return context.annotatorApp();
}

test('exports annotations with normalized screenshot-relative positions', () => {
  const transfer = loadTransferApi();
  const payload = transfer.createExportPayload({
    page: { title: 'Features', subtitle: 'Reusable notes' },
    artboard: { w: 1400, h: 900, bg: '#fbfaf8' },
    screenshot: { x: 200, y: 100, w: 1000, h: 500 },
    settings: { imageShadow: true, showGrid: false },
    annotations: [{
      id: 'original-id',
      number: 2,
      title: 'Search',
      body: 'Find items quickly.',
      markerX: 700,
      markerY: 350,
      boxX: 1000,
      boxY: 220,
      boxW: 320,
      boxH: 130,
      titleSize: 18,
      bodySize: 15,
      badgeSize: 15,
      style: 'blue',
      connector: 'curve',
      markerStyle: 'numbered'
    }]
  });

  assert.equal(payload.version, 1);
  assert.equal(payload.annotations.length, 1);
  assert.deepEqual(plain(payload.annotations[0].marker), { x: 0.5, y: 0.5 });
  assert.deepEqual(plain(payload.annotations[0].box), { x: 0.8, y: 0.24, w: 320, h: 130 });
  assert.equal(payload.annotations[0].id, undefined);
});

test('imports normalized positions onto a different screenshot', () => {
  const transfer = loadTransferApi();
  const imported = transfer.importPayload({
    version: 1,
    page: { title: 'Features', subtitle: 'Reusable notes' },
    annotations: [{
      number: 2,
      title: 'Search',
      body: 'Find items quickly.',
      marker: { x: 0.5, y: 0.5 },
      box: { x: 0.8, y: 0.24, w: 320, h: 130 },
      titleSize: 18,
      bodySize: 15,
      badgeSize: 15,
      style: 'blue',
      connector: 'curve',
      markerStyle: 'numbered'
    }]
  }, {
    screenshot: { x: 240, y: 230, w: 500, h: 250 },
    artboard: { w: 980, h: 710 },
    makeId: () => 'new-id'
  });

  assert.deepEqual(plain(imported.page), { title: 'Features', subtitle: 'Reusable notes' });
  assert.equal(imported.annotations[0].id, 'new-id');
  assert.equal(imported.annotations[0].markerX, 490);
  assert.equal(imported.annotations[0].markerY, 355);
  assert.equal(imported.annotations[0].boxX, 640);
  assert.equal(imported.annotations[0].boxY, 290);
});

test('canvas note layout uses the same text bounds as the editor note', () => {
  const app = loadAnnotatorApp();
  const layout = app.noteTextLayout({
    boxX: 14,
    boxY: 20,
    boxW: 218,
    boxH: 82,
    titleSize: 18,
    bodySize: 15
  });

  assert.equal(layout.textX, 76);
  assert.equal(layout.maxTextWidth, 140);
  assert.equal(layout.titleY, 36);
  assert.equal(layout.bodyY, 63);
  assert.equal(layout.bodyLineHeight, 20);
  assert.equal(layout.bodyMaxLines, 1);
});
