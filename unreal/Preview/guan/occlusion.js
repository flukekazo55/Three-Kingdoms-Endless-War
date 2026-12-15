// Bake soft contact shadows once in the neutral pose. Sample the visible hemisphere of
// each vertex against a series of orthographic depth maps, then blur along triangle edges.
export function ambient(model) {
  model.root.updateMatrixWorld(true);
  const count = model.parts.reduce((sum, g) => sum + g.attributes.position.count, 0);
  const positions = new Float32Array(count * 3),
    normals = new Float32Array(count * 3);
  const triangles = new Uint32Array(model.parts.reduce((sum, g) => sum + g.index.count, 0));
  let vertex = 0,
    index = 0;
  model.parts.forEach((g, i) => {
    const { position, normal } = g.attributes;
    positions.set(position.clone().applyMatrix4(model.joints[i].matrixWorld).array, vertex * 3);
    normals.set(normal.clone().transformDirection(model.joints[i].matrixWorld).array, vertex * 3);
    for (const v of g.index.array) triangles[index++] = vertex + v;
    vertex += position.count;
  });
  const size = 448,
    depth = new Float32Array(size * size),
    u = new Float32Array(count),
    v = new Float32Array(count),
    z = new Float32Array(count);
  const obscured = new Float32Array(count),
    weights = new Float32Array(count);
  const samples = 44;
  for (let sample = 0; sample < samples; sample++) {
    const angle = sample * 2.399963;
    const y = 1 - (2 * sample + 1) / samples,
      r = Math.sqrt(1 - y * y),
      ca = Math.cos(angle),
      sa = Math.sin(angle);
    const x = ca * r,
      k = sa * r;
    depth.fill(-500);
    for (let i = 0, n = 0; i < count; i++, n += 3) {
      const dx = positions[n],
        dy = positions[n + 1] - 55,
        dz = positions[n + 2];
      u[i] = size / 2 + (-sa * dx + ca * dz) * 2.9;
      v[i] = size / 2 + (-ca * y * dx + r * dy - sa * y * dz) * 2.9;
      z[i] = x * dx + y * dy + k * dz;
    }
    for (let j = 0; j < triangles.length; j += 3) {
      const a = triangles[j],
        b = triangles[j + 1],
        c = triangles[j + 2];
      const ax = u[a],
        ay = v[a],
        bx = u[b] - ax,
        by = v[b] - ay,
        cx = u[c] - ax,
        cy = v[c] - ay;
      const det = bx * cy - by * cx;
      if (Math.abs(det) < 0.00001) continue;
      const left = Math.ceil(Math.min(ax, u[b], u[c])),
        right = Math.floor(Math.max(ax, u[b], u[c]));
      const top = Math.ceil(Math.min(ay, v[b], v[c])),
        bottom = Math.floor(Math.max(ay, v[b], v[c]));
      for (let py = top; py <= bottom; py++)
        for (let px = left; px <= right; px++) {
          const f = ((px - ax) * cy - (py - ay) * cx) / det,
            g = ((py - ay) * bx - (px - ax) * by) / det;
          if (f < 0 || g < 0 || f + g > 1) continue;
          const t = py * size + px;
          depth[t] = Math.max(depth[t], z[a] * (1 - f - g) + f * z[b] + g * z[c]);
        }
    }
    for (let i = 0, n = 0; i < count; i++, n += 3) {
      const dot = normals[n] * x + normals[n + 1] * y + normals[n + 2] * k;
      if (dot <= 0) continue;
      const w = dot * (1 + 0.6 * y + 0.23 * k);
      weights[i] += w;
      const dz = depth[Math.round(v[i]) * size + Math.round(u[i])] - z[i];
      if (dz * dot > 0.27) obscured[i] += w * (0.58 + 0.42 * Math.exp(-dz * 0.064));
    }
  }
  const blurred = new Float32Array(count),
    degree = new Float32Array(count);
  for (let i = 0; i < count; i++) obscured[i] /= weights[i] || 1;
  for (let j = 0; j < triangles.length; j += 3) {
    const a = triangles[j],
      b = triangles[j + 1],
      c = triangles[j + 2];
    const sum = obscured[a] + obscured[b] + obscured[c];
    for (const i of [a, b, c]) {
      blurred[i] += sum;
      degree[i] += 3;
    }
  }
  const result = new Uint8Array(count);
  for (let i = 0; i < count; i++)
    result[i] = Math.round(255 * Math.max(0.18, 1 - 1.38 * (obscured[i] * 0.55 + (0.45 * blurred[i]) / (degree[i] || 1))));
  return result;
}
