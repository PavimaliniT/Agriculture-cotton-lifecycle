import * as THREE from 'three';

function makeCanvas(size: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

let cachedSoilTex: THREE.CanvasTexture | null = null;
let cachedGrassTex: THREE.CanvasTexture | null = null;
let cachedRoadTex: THREE.CanvasTexture | null = null;

export function getSoilTexture(): THREE.CanvasTexture {
  if (cachedSoilTex) return cachedSoilTex;
  const [canvas, ctx] = makeCanvas(256);
  ctx.fillStyle = '#5c4330';
  ctx.fillRect(0, 0, 256, 256);

  // Subtle organic soil grain and furrow streaks
  for (let i = 0; i < 2400; i++) {
    const x = (i * 73) % 256;
    const y = (i * 137) % 256;
    const shade = (i % 5) - 2;
    ctx.fillStyle = shade > 0 ? 'rgba(130, 98, 68, 0.25)' : 'rgba(42, 28, 18, 0.28)';
    ctx.fillRect(x, y, 2 + (i % 3), 4 + (i % 5));
  }
  for (let x = 0; x < 256; x += 32) {
    ctx.fillStyle = 'rgba(35, 22, 14, 0.14)';
    ctx.fillRect(x, 0, 6, 256);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 4);
  tex.colorSpace = THREE.SRGBColorSpace;
  cachedSoilTex = tex;
  return tex;
}

export function getGrassTerrainTexture(): THREE.CanvasTexture {
  if (cachedGrassTex) return cachedGrassTex;
  const [canvas, ctx] = makeCanvas(256);
  ctx.fillStyle = '#6f9253';
  ctx.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 2600; i++) {
    const x = (i * 89) % 256;
    const y = (i * 53) % 256;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(92, 130, 62, 0.28)' : 'rgba(136, 168, 96, 0.22)';
    ctx.fillRect(x, y, 3, 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(12, 10);
  tex.colorSpace = THREE.SRGBColorSpace;
  cachedGrassTex = tex;
  return tex;
}

export function getGravelRoadTexture(): THREE.CanvasTexture {
  if (cachedRoadTex) return cachedRoadTex;
  const [canvas, ctx] = makeCanvas(256);
  ctx.fillStyle = '#cfc6b5';
  ctx.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 1800; i++) {
    const x = (i * 61) % 256;
    const y = (i * 113) % 256;
    ctx.fillStyle = i % 3 === 0 ? 'rgba(150, 140, 125, 0.35)' : 'rgba(232, 226, 214, 0.35)';
    ctx.fillRect(x, y, 2, 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(8, 1);
  tex.colorSpace = THREE.SRGBColorSpace;
  cachedRoadTex = tex;
  return tex;
}
