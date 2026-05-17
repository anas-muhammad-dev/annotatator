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

  assert.equal(payload.version, 2);
  assert.equal(payload.annotations.length, 1);
  assert.deepEqual(plain(payload.zoomCallouts), []);
  assert.deepEqual(plain(payload.annotations[0].marker), { x: 0.5, y: 0.5 });
  assert.deepEqual(plain(payload.annotations[0].box), { x: 0.8, y: 0.24, w: 320, h: 130 });
  assert.equal(payload.annotations[0].id, undefined);
});

test('exports zoom callouts separately with normalized screenshot-relative positions', () => {
  const transfer = loadTransferApi();
  const payload = transfer.createExportPayload({
    page: { title: 'Features', subtitle: 'Reusable notes' },
    artboard: { w: 1400, h: 900, bg: '#fbfaf8' },
    screenshot: { x: 200, y: 100, w: 1000, h: 500 },
    settings: { defaultZoomMagnification: 2 },
    annotations: [],
    zoomCallouts: [{
      id: 'zoom-id',
      sourceX: 300,
      sourceY: 150,
      sourceW: 120,
      sourceH: 80,
      previewX: 1000,
      previewY: 240,
      magnification: 2.5
    }]
  });

  assert.equal(payload.version, 2);
  assert.equal(payload.annotations.length, 0);
  assert.equal(payload.zoomCallouts.length, 1);
  assert.deepEqual(plain(payload.zoomCallouts[0].source), { x: 0.1, y: 0.1, w: 0.12, h: 0.16 });
  assert.deepEqual(plain(payload.zoomCallouts[0].preview), { x: 0.8, y: 0.28 });
  assert.equal(payload.zoomCallouts[0].magnification, 2.5);
  assert.equal(payload.zoomCallouts[0].id, undefined);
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
  assert.deepEqual(plain(imported.zoomCallouts), []);
});

test('imports zoom callouts from version 2 payload', () => {
  const transfer = loadTransferApi();
  const imported = transfer.importPayload({
    version: 2,
    page: { title: 'Features', subtitle: 'Reusable notes' },
    annotations: [],
    zoomCallouts: [{
      source: { x: 0.1, y: 0.1, w: 0.12, h: 0.16 },
      preview: { x: 0.8, y: 0.28 },
      magnification: 2.5
    }]
  }, {
    screenshot: { x: 240, y: 230, w: 500, h: 250 },
    artboard: { w: 980, h: 710 },
    makeId: () => 'new-zoom-id'
  });

  assert.equal(imported.zoomCallouts[0].id, 'new-zoom-id');
  assert.equal(imported.zoomCallouts[0].sourceX, 290);
  assert.equal(imported.zoomCallouts[0].sourceY, 255);
  assert.equal(imported.zoomCallouts[0].sourceW, 60);
  assert.equal(imported.zoomCallouts[0].sourceH, 40);
  assert.equal(imported.zoomCallouts[0].previewX, 640);
  assert.equal(imported.zoomCallouts[0].previewY, 300);
  assert.equal(imported.zoomCallouts[0].magnification, 2.5);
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

test('zoom preview size derives from source area and magnification', () => {
  const app = loadAnnotatorApp();
  const size = app.zoomPreviewSize({
    sourceW: 64,
    sourceH: 40,
    magnification: 2.5
  });

  assert.deepEqual(plain(size), { w: 160, h: 100 });
});

test('page heading uses system font by default and configurable sizes in canvas export', () => {
  const app = loadAnnotatorApp();
  app.page = {
    title: 'Feature overview',
    subtitle: 'Reusable notes',
    titleSize: 64,
    subtitleSize: 28
  };

  const fonts = [];
  const ctx = {
    save() {},
    restore() {},
    set fillStyle(value) {},
    set textBaseline(value) {},
    set font(value) { fonts.push(value); },
    measureText(text) {
      return { width: String(text).length * 8 };
    },
    fillText() {}
  };

  app.drawHeading(ctx);

  assert.equal(fonts.length, 2);
  assert.match(fonts[0], /^700 64px/);
  assert.match(fonts[0], /system-ui/);
  assert.match(fonts[1], /^400 28px/);
  assert.match(fonts[1], /system-ui/);
});

test('removing the screenshot clears loaded image state and work tied to it', () => {
  const app = loadAnnotatorApp();
  app.image = { src: 'data:image/png;base64,abc', name: 'screen.png', w: 900, h: 500 };
  app.imageEl = { naturalWidth: 900, naturalHeight: 500 };
  app.screenshot = { x: 120, y: 80, w: 900, h: 500 };
  app.artboard = { w: 1140, h: 660, bg: '#fbfaf8' };
  app.annotations = [{ id: 'a-1' }];
  app.zoomCallouts = [{ id: 'z-1' }];
  app.selectedId = 'a-1';
  app.selectedKind = 'annotation';
  app.placing = true;
  app.placingZoom = true;
  app.zoomDraft = { sourceX: 1 };
  app.drag = { type: 'box' };

  app.removeScreenshot();

  assert.equal(app.image, null);
  assert.equal(app.imageEl, null);
  assert.equal(app.canExport, false);
  assert.equal(app.canImportAnnotations, false);
  assert.deepEqual(plain(app.annotations), []);
  assert.deepEqual(plain(app.zoomCallouts), []);
  assert.equal(app.selectedId, null);
  assert.equal(app.selectedKind, null);
  assert.equal(app.placing, false);
  assert.equal(app.placingZoom, false);
  assert.equal(app.zoomDraft, null);
  assert.equal(app.drag, null);
  assert.deepEqual(plain(app.screenshot), { x: 240, y: 230, w: 820, h: 460 });
  assert.deepEqual(plain(app.artboard), { w: 1280, h: 860, bg: '#fbfaf8' });
  assert.match(app.status, /Screenshot removed/);
});
