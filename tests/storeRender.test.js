import test from 'node:test';
import assert from 'node:assert/strict';
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { createServer } from 'vite';

test('store intro omits the 2D logo preview and includes the botanical model stage', async () => {
  const previousDocument = globalThis.document;
  globalThis.document = { hidden: false };
  const server = await createServer({
    server: { middlewareMode: true, hmr: false },
    optimizeDeps: { noDiscovery: true, include: [] },
  });
  try {
    const { default: StoreExperience } = await server.ssrLoadModule('/src/components/StoreExperience.jsx');
    const hero = renderToString(createElement(StoreExperience));
    assert.match(hero, /Wear the/);
    assert.match(hero, /mission\./);
    assert.doesNotMatch(hero, /ascend-mark(?:-book|-growth|-seed)?\.svg/);
    assert.match(hero, /Next store scene/);
    assert.match(hero, /A living canopy of green leaves/);
    assert.doesNotMatch(hero, /<canvas/);

    const logoScene = await server.ssrLoadModule('/src/components/StoreLogoScene.jsx');
    const plantScene = await server.ssrLoadModule('/src/components/StorePlantScene.jsx');
    assert.equal(typeof logoScene.default, 'function');
    assert.equal(typeof plantScene.default, 'function');

    const { default: StoreCollectionIntro } = await server.ssrLoadModule('/src/components/StoreCollectionIntro.jsx');
    const collection = renderToString(createElement(StoreCollectionIntro));
    assert.match(collection, /Our everyday/);
    assert.match(collection, /essentials\./);
    assert.match(collection, /nature-paper\.svg/);
  } finally {
    await server.close();
    if (previousDocument === undefined) delete globalThis.document;
    else globalThis.document = previousDocument;
  }
});
