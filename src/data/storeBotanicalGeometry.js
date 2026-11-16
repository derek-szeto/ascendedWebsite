// A gently cupped leaf surface shared by all instances in the canopy.
export function makeStoreLeaf(segments = 24, columns = 6) {
  const positions = new Float32Array((segments + 1) * (columns + 1) * 3);
  const uvs = new Float32Array((segments + 1) * (columns + 1) * 2);
  const indices = new Uint16Array(segments * columns * 6);
  let face = 0;
  for (let row = 0; row <= segments; row += 1) {
    const t = row / segments;
    const envelope = Math.max(.006, Math.sin(Math.PI * t) ** .85);
    for (let column = 0; column <= columns; column += 1) {
      const across = column / columns * 2 - 1;
      uvs.set([column / columns, t], (row * (columns + 1) + column) * 2);
      positions.set([
        across * .44 * envelope,
        t * 1.6,
        Math.sin(Math.PI * t) * (.26 - Math.abs(across) * .2) + Math.sin(Math.PI * t * 2) * across * .12,
      ], (row * (columns + 1) + column) * 3);
      if (row < segments && column < columns) {
        const a = row * (columns + 1) + column;
        const b = a + columns + 1;
        indices.set([a, b, a + 1, a + 1, b, b + 1], face);
        face += 6;
      }
    }
  }
  return { positions, indices, uvs };
}
