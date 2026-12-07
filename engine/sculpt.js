import {
  BufferGeometry, Color, Float32BufferAttribute, LineBasicMaterial, LineSegments,
  Mesh, MeshStandardMaterial, Vector3,
} from 'three';
import { MarchingCubes } from 'three/addons/objects/MarchingCubes.js';

export function ellipsoid(x, y, z, width, height, depth, tilt = 0) {
  const c = Math.cos(tilt);
  const s = Math.sin(tilt);
  const scale = Math.min(width, height, depth);

  return (a, b, d) => {
    const dx = a - x;
    const dy = b - y;
    const u = (dx * c + dy * s) / width;
    const v = (dy * c - dx * s) / height;
    const w = (d - z) / depth;
    return (Math.sqrt(u * u + v * v + w * w) - 1) * scale;
  };
}

export function union(parts, softness) {
  return (x, y, z) => {
    let surface = parts[0](x, y, z);
    for (let index = 1; index < parts.length; index++) {
      const other = parts[index](x, y, z);
      const blend = Math.max(0, softness - Math.abs(surface - other)) / softness;
      surface = Math.min(surface, other) - blend * blend * softness * .25;
    }
    return surface;
  };
}

export function sculpt(parent, { field, center, size, resolution = 47, tint, roughness = .86 }) {
  const material = new MeshStandardMaterial({ roughness, vertexColors: true });
  const volume = new MarchingCubes(resolution, material, false, false, 59000);
  const step = size * 2 / resolution;
  volume.isolation = 0;

  for (let z = 0; z < resolution; z++) {
    for (let y = 0; y < resolution; y++) {
      for (let x = 0; x < resolution; x++) {
        const index = x + resolution * (y + resolution * z);
        volume.field[index] = -field(
          center[0] - size + x * step,
          center[1] - size + y * step,
          center[2] - size + z * step,
        );
      }
    }
  }

  volume.update();
  const length = volume.geometry.drawRange.count * 3;
  const position = volume.geometry.attributes.position.array.slice(0, length);
  const normal = volume.geometry.attributes.normal.array.slice(0, length);
  const colors = new Float32Array(length);
  for (let index = 0; index < length; index += 3) {
    for (let i = 0; i < 3; i++) position[index + i] = position[index + i] * size + center[i];
    tint(position[index], position[index + 1], position[index + 2], colors, index);
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(position, 3));
  geometry.setAttribute('normal', new Float32BufferAttribute(normal, 3));
  geometry.setAttribute('color', new Float32BufferAttribute(colors, 3));
  volume.geometry.dispose();

  const result = new Mesh(geometry, material);
  parent.add(result);
  return result;
}

export function furTint(base, accent = base, region = () => 0) {
  const dark = new Color(base);
  const light = new Color(accent);
  const color = new Color();
  return (x, y, z, colors, index) => {
    const strands = Math.sin(x * 176 + Math.sin(y * 19) * 2.8 + z * 153);
    const grain = .87 + Math.sin(x * 25 + y * 18 + z * 37) * .083 + strands * .14;
    color.copy(dark).lerp(light, region(x, y, z)).multiplyScalar(grain);
    color.toArray(colors, index);
  };
}

export function wool(parent, model, { rate = 23, length = .028, hue = '#887064', mask = () => true } = {}) {
  const attributes = model.geometry.attributes;
  const coordinates = [];
  const colors = [];
  const ink = new Color(hue);
  const a = new Vector3();
  const n = new Vector3();
  const tip = new Vector3();

  for (let index = 0; index < attributes.position.count; index += rate) {
    a.fromBufferAttribute(attributes.position, index);
    if (!mask(a)) continue;
    n.fromBufferAttribute(attributes.normal, index).normalize();
    const grain = .4 + Math.sin(index * 24.7) * .25;
    a.addScaledVector(n, .003);
    tip.copy(a).addScaledVector(n, length * grain);
    tip.y -= length * (.5 + grain);
    coordinates.push(...a, ...tip);
    ink.clone().multiplyScalar(grain + .17).toArray(colors, colors.length);
    ink.clone().multiplyScalar(grain + .32).toArray(colors, colors.length);
  }

  if (!coordinates.length) return;
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(coordinates, 3));
  geometry.setAttribute('color', new Float32BufferAttribute(colors, 3));
  const strands = new LineSegments(geometry, new LineBasicMaterial({ vertexColors: true, transparent: true, opacity: .31 }));
  parent.add(strands);
}
