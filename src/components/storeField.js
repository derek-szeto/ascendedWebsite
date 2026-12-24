const circle = Math.PI * 2;

// Paint a curved leaf once, then instance it at different depths along the edges.
function makeLeaf() {
  const leaf = document.createElement('canvas');
  leaf.width = 600;
  leaf.height = 370;
  const context = leaf.getContext('2d');
  context.translate(8, 230);
  const blade = new Path2D('M0 0 C118 -188 252 -249 580 0 C365 -61 316 222 0 0Z');
  const tint = context.createLinearGradient(0, -156, 0, 98);
  tint.addColorStop(0, '#5ccb8a24');
  tint.addColorStop(.44, '#179c5a55');
  tint.addColorStop(.5, '#76e9a34d');
  tint.addColorStop(1, '#12573912');
  context.fillStyle = tint;
  context.fill(blade);
  context.strokeStyle = '#81edb38a';
  context.lineWidth = 1.6;
  context.stroke(blade);
  context.clip(blade);

  // Each rib starts on the central vein and bends toward the pointed tip.
  const midrib = new Path2D('M0 0 Q235 -124 580 0');
  context.strokeStyle = '#bcffce';
  context.lineWidth = 2;
  context.stroke(midrib);
  for (let index = 1; index < 37; index += 1) {
    const t = index / 37;
    const x = 470 * t + 110 * t * t;
    const y = -248 * t * (1 - t);
    const width = Math.sin(t * Math.PI) * 170;
    context.beginPath();
    context.moveTo(x, y);
    context.quadraticCurveTo(x + width * .6, y - 22, x + width * .8, y - width);
    context.moveTo(x, y);
    context.quadraticCurveTo(x + width * .42, y + 18, x + width, y + width);
    context.lineWidth = index % 4 === 0 ? 1.9 : 1;
    context.strokeStyle = index % 4 === 0 ? '#94ffd9a3' : '#72deaa75';
    context.stroke();
    if (index % 6 === 0) {
      context.fillStyle = '#f2cf7a';
      context.fillRect(x - 3, y - 3, 6, 6);
    }
  }
  context.lineWidth = 1;
  context.strokeStyle = '#74eaa971';
  for (let row = 1; row < 12; row += 1) {
    const t = row / 12;
    context.beginPath();
    context.moveTo(0, 0);
    context.bezierCurveTo(118, -188 + 238 * t, 252, -249 + 438 * t, 580, 0);
    context.stroke();
  }
  return leaf;
}

function foliage(context, leaf, width, height, time) {
  const unit = Math.min(width * .21, height * .39, 380);
  const compact = width <= 760;

  function paint(x, y, angle, scale, depth, opacity) {
    context.save();
    context.translate(x, y);
    context.rotate(angle + Math.sin(time * .55 + angle * 5) * .036);
    context.scale(scale * unit / 580, depth * unit / 580);
    context.globalAlpha = opacity;
    context.drawImage(leaf, -8, -230);
    context.restore();
  }

  // A canopy intrudes into the top of the frame. Keep its silhouette off the text.
  paint(width + 6, -8, 2.94, 1.4, -.92, .48);
  paint(width + 6, -8, 2.49, 1.08, -.95, .87);
  paint(width + 6, -8, 1.87, 1.22, .94, .66);
  paint(width - unit * .39, -12, 2.85, .76, .71, .58);

  const edge = compact ? height * .45 : height * .95;
  paint(-10, edge, -1.35, 1.05, .72, .72);
  paint(-10, edge, -.86, .62, -.57, .82);
  paint(-10, edge, -.35, compact ? .98 : .63, .59, .48);
  if (!compact) {
    paint(width + 12, height * .83, -2.95, .82, -.72, .65);
    paint(width + 12, height * .83, -2.42, .7, .68, .95);
    paint(width + 12, height * .83, -1.91, 1, -.56, .5);
  }
}

function makeTraces(width, height) {
  const lines = new Path2D();
  const terminals = new Path2D();
  const size = Math.min(width / 1200, height / 700, 1.3);
  const top = Math.min(74 * size, height * .095);
  for (let track = 0; track < 4; track += 1) {
    const offset = track * 9 * size;
    const joint = width * .24 - offset * 1.6;
    const end = joint + (58 + track % 3 * 32) * size;
    lines.moveTo(0, top + offset);
    lines.lineTo(joint - top, top + offset);
    lines.lineTo(joint - top / 2, top / 2 + offset);
    lines.lineTo(end, top / 2 + offset);
    terminals.moveTo(end + 2, top / 2 + offset);
    terminals.arc(end, top / 2 + offset, 2, 0, circle);

    const y = height * (width <= 760 ? .29 : .42) + offset;
    const reach = width - (56 + track * 15) * size;
    lines.moveTo(width, y);
    lines.lineTo(reach + 25 * size, y);
    lines.lineTo(reach, y + 25 * size);
    lines.lineTo(reach - 42 * size, y + 25 * size);
    terminals.moveTo(reach - 42 * size + 2, y + 25 * size);
    terminals.arc(reach - 42 * size, y + 25 * size, 2, 0, circle);
  }
  return { lines, terminals };
}

function signals(context, traces, time) {
  context.lineWidth = 1;
  context.strokeStyle = '#86e5a937';
  context.stroke(traces.lines);
  context.strokeStyle = '#b6ffcf99';
  context.stroke(traces.terminals);
  context.setLineDash([3, 5, 23, 360]);
  context.lineDashOffset = -time * 90;
  context.strokeStyle = '#e9cf80';
  context.stroke(traces.lines);
  context.setLineDash([]);
}

// Floating contours and sampled points share the same moving height field.
function terrain(context, width, height, time) {
  const amplitude = Math.min(width * .09, height * .14);
  const columns = Math.ceil(width / 12);
  const rows = width <= 760 ? 13 : 25;
  context.lineWidth = .8;
  for (let row = 0; row < rows; row += 1) {
    const depth = row / rows;
    const phase = time * .48 + depth * 2;
    const baseline = height - amplitude * (1.6 - depth * 1.42);
    context.beginPath();
    for (let column = 0; column <= columns; column += 1) {
      const t = column / columns;
      const x = t * width;
      const wave = Math.sin(t * 8 + phase) * .38 + Math.sin(t * 13 - phase) * .23;
      const ridge = Math.sin(t * 5.4 + depth * 1.8 - time * .3) * .45;
      const y = baseline + amplitude * (wave + ridge);
      context.lineTo(x, y);
      if ((column + row) % 2 === 0) {
        context.fillStyle = (column * 7 + row * 3) % 41 === 0 ? '#ffcf6d' : '#86ffc09c';
        context.fillRect(x - .75, y - .75, 1.5, 1.5);
      }
    }
    context.strokeStyle = row % 6 === 0 ? '#87efad6b' : '#66db963b';
    context.stroke();
  }
}

function pollen(context, width, height, time) {
  const count = Math.min(165, Math.round(width / 8));
  for (let i = 0; i < count; i += 1) {
    const progress = (i * .618 + time * (.009 + (i % 5) * .003)) % 1;
    const x = width * ((i * .373) % 1) + 15 * Math.sin(time * .5 + i);
    const y = height * (1 - progress);
    const size = i % 9 === 0 ? 2.4 : 1.25;
    context.globalAlpha = Math.sin(progress * Math.PI) * (.5 + .4 * Math.sin(time * 1.3 + i));
    context.fillStyle = i % 3 === 0 ? '#ffd487' : '#98ffbc';
    context.fillRect(x, y, size, size);
    if (i % 9 === 0) {
      context.globalAlpha *= .55;
      context.fillRect(x + .7, y - 4, 1, 10);
      context.fillRect(x - 4, y + .7, 10, 1);
    }
  }
  context.globalAlpha = 1;
}

export function createStoreField(canvas) {
  const context = canvas.getContext('2d');
  const leaf = makeLeaf();
  let width, height, traces;

  return {
    resize(bounds) {
      width = bounds.width;
      height = bounds.height;
      const resolution = Math.min(window.devicePixelRatio, 1.5);
      canvas.width = Math.round(width * resolution);
      canvas.height = Math.round(height * resolution);
      context.setTransform(resolution, 0, 0, resolution, 0, 0);
      traces = makeTraces(width, height);
    },
    draw(time) {
      if (!width || !height) return;
      context.clearRect(0, 0, width, height);
      signals(context, traces, time);
      foliage(context, leaf, width, height, time);
      terrain(context, width, height, time);
      pollen(context, width, height, time);
    },
  };
}
