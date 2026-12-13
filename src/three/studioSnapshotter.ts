import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import type { ModelType } from '../data/catalog';
import {
  buildFurnitureGroup,
  createContactShadowPlane,
  detectSoftwareWebGL,
} from './furnitureModels';

const snapshotCache = new Map<string, string>();

export function renderStudioSnapshot(
  modelType: ModelType,
  options: {
    width?: number;
    height?: number;
    backgroundHex?: string;
    cameraAngle?: [number, number, number];
    primaryHex?: string;
    frameHex?: string;
  } = {}
): string {
  const key = JSON.stringify({ modelType, ...options });
  const existing = snapshotCache.get(key);
  if (existing) return existing;

  const width = options.width ?? 520;
  const height = options.height ?? 420;
  const isSoftwareGl = detectSoftwareWebGL();

  const renderer = new THREE.WebGLRenderer({
    antialias: !isSoftwareGl,
    alpha: !options.backgroundHex,
    preserveDrawingBuffer: true,
    powerPreference: 'high-performance',
  });
  renderer.setSize(width, height, false);
  renderer.setPixelRatio(1);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  renderer.shadowMap.enabled = !isSoftwareGl;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  if (options.backgroundHex) {
    scene.background = new THREE.Color(options.backgroundHex);
  }

  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;
  pmrem.dispose();

  const hemi = new THREE.HemisphereLight(0xfff7ec, 0x8e867c, 0.75);
  scene.add(hemi);

  const keyLight = new THREE.DirectionalLight(0xfff4e2, 1.9);
  keyLight.position.set(2.8, 4.2, 3.2);
  if (!isSoftwareGl) {
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 0.5;
    keyLight.shadow.camera.far = 12;
    keyLight.shadow.camera.left = -2;
    keyLight.shadow.camera.right = 2;
    keyLight.shadow.camera.top = 2;
    keyLight.shadow.camera.bottom = -2;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
  }
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0xd9e4f2, 0.65);
  rimLight.position.set(-3.2, 2.2, -2.6);
  scene.add(rimLight);

  const { group, disposables } = buildFurnitureGroup(modelType, {
    primaryHex: options.primaryHex,
    frameHex: options.frameHex,
    maxAnisotropy: renderer.capabilities.getMaxAnisotropy(),
  });
  scene.add(group);

  const shadowPlane = createContactShadowPlane(1.15, 0.34);
  scene.add(shadowPlane);

  const box = new THREE.Box3().setFromObject(group);
  const center = new THREE.Vector3();
  const size = new THREE.Vector3();
  box.getCenter(center);
  box.getSize(size);
  const maxDim = Math.max(size.x, size.y, size.z, 0.8);

  const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 20);
  const [cx, cy, cz] = options.cameraAngle ?? [1.55, 0.95, 1.85];
  camera.position.set(center.x + cx * maxDim * 1.05, center.y + cy * maxDim * 0.75, center.z + cz * maxDim * 1.05);
  camera.lookAt(center.x, center.y * 0.95, center.z);

  renderer.render(scene, camera);
  const dataUrl = renderer.domElement.toDataURL('image/png');

  // Cleanup GPU resources immediately
  disposables.forEach((d) => d.dispose());
  shadowPlane.geometry.dispose();
  (shadowPlane.material as THREE.MeshBasicMaterial).map?.dispose();
  (shadowPlane.material as THREE.MeshBasicMaterial).dispose();
  envTex.dispose();
  renderer.dispose();

  snapshotCache.set(key, dataUrl);
  return dataUrl;
}
