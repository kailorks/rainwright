// Repeatable noise: the same basin is the same land every time it is flown.
export function dice(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const lattice = (ix, iz, seed) => {
  let h = Math.imul(ix, 374761393) ^ Math.imul(iz, 668265263) ^ Math.imul(seed, 1274126177);
  h = Math.imul(h ^ (h >>> 13), 1103515245);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};

export function noise(x, z, seed) {
  const ix = Math.floor(x), iz = Math.floor(z), fx = x - ix, fz = z - iz;
  const u = fx * fx * (3 - 2 * fx), v = fz * fz * (3 - 2 * fz);
  const a = lattice(ix, iz, seed), b = lattice(ix + 1, iz, seed), c = lattice(ix, iz + 1, seed), d = lattice(ix + 1, iz + 1, seed);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

export function layered(x, z, seed, octaves = 4) {
  let sum = 0, size = 0.5, scale = 1;
  for (let i = 0; i < octaves; i++, size /= 2, scale *= 2.03) sum += noise(x * scale, z * scale, seed + i * 17) * size;
  return sum / (1 - 0.5 ** octaves);
}

export function ridged(x, z, seed, octaves = 4) {
  let sum = 0, size = 0.5, scale = 1;
  for (let i = 0; i < octaves; i++, size /= 2, scale *= 2.1) sum += (1 - Math.abs(noise(x * scale, z * scale, seed + i * 31) * 2 - 1)) * size;
  return sum / (1 - 0.5 ** octaves);
}
