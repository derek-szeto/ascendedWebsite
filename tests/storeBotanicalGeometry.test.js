import test from 'node:test';
import assert from 'node:assert/strict';
import { makeStoreLeaf } from '../src/data/storeBotanicalGeometry.js';

test('botanical leaves have finite curved surfaces and visible triangles', () => {
  const { positions, indices, uvs } = makeStoreLeaf();
  assert.ok(positions.every(Number.isFinite));
  assert.equal(uvs.length, positions.length / 3 * 2);
  assert.ok(uvs.every((coordinate) => Number.isFinite(coordinate) && coordinate >= 0 && coordinate <= 1), 'Hologram grid needs valid surface coordinates');
  assert.ok(indices.every((index) => index < positions.length / 3));
  assert.ok(positions.some((value, index) => index % 3 === 2 && value > .1), 'Leaf should have depth');
  for (let triangle = 0; triangle < indices.length; triangle += 3) {
    const [a, b, c] = indices.slice(triangle, triangle + 3);
    const ab = [0, 1, 2].map((axis) => positions[b * 3 + axis] - positions[a * 3 + axis]);
    const ac = [0, 1, 2].map((axis) => positions[c * 3 + axis] - positions[a * 3 + axis]);
    const area = Math.hypot(ab[1]*ac[2]-ab[2]*ac[1], ab[2]*ac[0]-ab[0]*ac[2], ab[0]*ac[1]-ab[1]*ac[0]);
    assert.ok(area > 0, 'Leaf tips should not create degenerate triangles');
  }
});
