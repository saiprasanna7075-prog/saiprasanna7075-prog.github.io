import * as THREE from 'three';

const textureCache = new Map<string, THREE.CanvasTexture>();
const inFlightCache = new Map<string, Promise<THREE.CanvasTexture | null>>();

export const ISLAND_ASSET_MAP: Record<string, { url: string; mode: 'space-cutout' | 'architectural-feather' }> = {
  'agrishield-ai': {
    url: '/images/projectverse/islands/agrishield-ai.jpg',
    mode: 'space-cutout'
  },
  'neuroml-studio': {
    url: '/images/projectverse/islands/neuroml-studio.jpg',
    mode: 'space-cutout'
  },
  'fall-detection': {
    url: '/images/projectverse/islands/fall-detection.jpg',
    mode: 'space-cutout'
  },
  'smart-predictive-maintenance-ai': {
    url: '/images/projectverse/islands/smart-predictive-maintenance-ai.jpg',
    mode: 'space-cutout'
  },
  'hostel-management-system': {
    url: '/images/hostel-management-system.jpg',
    mode: 'architectural-feather'
  },
  'ai-answer-auditor': {
    url: '/images/projectverse/islands/ai-answer-auditor.jpg',
    mode: 'space-cutout'
  },
  'carebridge-ai': {
    url: '/images/projectverse/islands/carebridge-ai.jpg',
    mode: 'space-cutout'
  },
  mediconnect: {
    url: '/images/projectverse/islands/mediconnect.jpg',
    mode: 'space-cutout'
  }
};

/**
 * Flood-fills exterior midnight-space pixels from image borders so isolated
 * floating islands float seamlessly over the cosmic planet/mountains with soft
 * anti-aliased edges and zero black rectangular boxes.
 */
function processIslandCanvas(
  img: HTMLImageElement,
  mode: 'space-cutout' | 'architectural-feather'
): THREE.CanvasTexture {
  const maxWidth = 1024;
  const scale = img.width > maxWidth ? maxWidth / img.width : 1;
  const w = Math.max(128, Math.round(img.width * scale));
  const h = Math.max(128, Math.round(img.height * scale));

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  ctx.drawImage(img, 0, 0, w, h);

  const imgData = ctx.getImageData(0, 0, w, h);
  const data = imgData.data;

  if (mode === 'architectural-feather') {
    // Smooth elliptical architectural diorama vignette for fallback courtyard scene
    const cx = w * 0.5;
    const cy = h * 0.48;
    const rx = w * 0.46;
    const ry = h * 0.44;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const dx = (x - cx) / rx;
        const dy = (y - cy) / ry;
        const dist = Math.sqrt(dx * dx + dy * dy);
        let alpha = 1;
        if (dist > 0.62) {
          alpha = Math.max(0, 1 - (dist - 0.62) / 0.36);
          alpha = alpha * alpha * (3 - 2 * alpha);
        }
        data[(y * w + x) * 4 + 3] = Math.round(alpha * 255);
      }
    }
    ctx.putImageData(imgData, 0, 0);
  } else {
    // BFS exterior dark-space flood-fill from image edges
    const total = w * h;
    const bgMask = new Uint8Array(total);
    const queue = new Int32Array(total);
    let head = 0;
    let tail = 0;

    const isSpacePixel = (idx: number) => {
      const p = idx * 4;
      const r = data[p];
      const g = data[p + 1];
      const b = data[p + 2];
      const maxC = r > g ? (r > b ? r : b) : g > b ? g : b;
      const minC = r < g ? (r < b ? r : b) : g < b ? g : b;
      // Dark desaturated space / dark blue void stops at bright rock rims, rings, & holograms
      return maxC < 38 && maxC - minC < 24;
    };

    const enqueue = (idx: number) => {
      if (bgMask[idx] === 0 && isSpacePixel(idx)) {
        bgMask[idx] = 1;
        queue[tail++] = idx;
      }
    };

    for (let x = 0; x < w; x++) {
      enqueue(x);
      enqueue((h - 1) * w + x);
    }
    for (let y = 0; y < h; y++) {
      enqueue(y * w);
      enqueue(y * w + (w - 1));
    }

    while (head < tail) {
      const curr = queue[head++];
      const x = curr % w;
      const y = (curr / w) | 0;
      if (x > 0) enqueue(curr - 1);
      if (x + 1 < w) enqueue(curr + 1);
      if (y > 0) enqueue(curr - w);
      if (y + 1 < h) enqueue(curr + w);
    }

    // Smooth 4-ring morphological soft feather around cutout boundary
    const featherDist = new Uint8Array(total);
    featherDist.fill(255);
    let fHead = 0;
    let fTail = 0;
    for (let i = 0; i < total; i++) {
      if (bgMask[i] === 1) {
        featherDist[i] = 0;
        queue[fTail++] = i;
      }
    }
    const maxFeather = 6;
    while (fHead < fTail) {
      const curr = queue[fHead++];
      const d = featherDist[curr];
      if (d >= maxFeather) continue;
      const x = curr % w;
      const y = (curr / w) | 0;
      const nd = d + 1;
      const push = (n: number) => {
        if (featherDist[n] > nd) {
          featherDist[n] = nd;
          queue[fTail++] = n;
        }
      };
      if (x > 0) push(curr - 1);
      if (x + 1 < w) push(curr + 1);
      if (y > 0) push(curr - w);
      if (y + 1 < h) push(curr + w);
    }

    for (let i = 0; i < total; i++) {
      const p = i * 4;
      if (bgMask[i] === 1) {
        data[p + 3] = 0;
      } else if (featherDist[i] <= maxFeather) {
        const t = featherDist[i] / maxFeather;
        const smooth = t * t * (3 - 2 * t);
        data[p + 3] = Math.round(smooth * 255);
      }
    }

    ctx.putImageData(imgData, 0, 0);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

export async function loadProjectverseTexture(
  url: string,
  mode: 'space-cutout' | 'architectural-feather' | 'raw'
): Promise<THREE.CanvasTexture | null> {
  const key = `${url}::${mode}`;
  const cached = textureCache.get(key);
  if (cached) return cached;

  const existingPromise = inFlightCache.get(key);
  if (existingPromise) return existingPromise;

  const promise = (async () => {
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const blob = await res.blob();
      const objUrl = URL.createObjectURL(blob);

      return await new Promise<THREE.CanvasTexture | null>((resolve) => {
        const img = new Image();
        img.onload = () => {
          URL.revokeObjectURL(objUrl);
          let tex: THREE.CanvasTexture;
          if (mode === 'raw') {
            const canvas = document.createElement('canvas');
            const scale = img.width > 1600 ? 1600 / img.width : 1;
            canvas.width = Math.round(img.width * scale);
            canvas.height = Math.round(img.height * scale);
            canvas.getContext('2d')!.drawImage(img, 0, 0, canvas.width, canvas.height);
            tex = new THREE.CanvasTexture(canvas);
            tex.colorSpace = THREE.SRGBColorSpace;
            tex.anisotropy = 8;
          } else {
            tex = processIslandCanvas(img, mode);
          }
          textureCache.set(key, tex);
          resolve(tex);
        };
        img.onerror = () => {
          URL.revokeObjectURL(objUrl);
          resolve(null);
        };
        img.src = objUrl;
      });
    } catch {
      return null;
    } finally {
      inFlightCache.delete(key);
    }
  })();

  inFlightCache.set(key, promise);
  return promise;
}

export function preloadAdjacentIslands(slugs: string[]) {
  slugs.forEach((slug) => {
    const asset = ISLAND_ASSET_MAP[slug];
    if (asset) {
      void loadProjectverseTexture(asset.url, asset.mode);
    }
  });
}
