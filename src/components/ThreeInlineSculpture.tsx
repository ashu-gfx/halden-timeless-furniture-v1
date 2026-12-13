import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import type { ModelType } from '../data/catalog';
import {
  buildFurnitureGroup,
  createContactShadowPlane,
  detectSoftwareWebGL,
} from '../three/furnitureModels';

interface ThreeInlineSculptureProps {
  modelType: ModelType;
  className?: string;
  primaryHex?: string;
  frameHex?: string;
}

export function ThreeInlineSculpture({
  modelType,
  className = '',
  primaryHex,
  frameHex,
}: ThreeInlineSculptureProps) {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    const width = container.clientWidth || 96;
    const height = container.clientHeight || 68;

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;

    container.innerHTML = '';
    container.appendChild(renderer.domElement);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmrem.dispose();

    const hemi = new THREE.HemisphereLight(0xfff7ec, 0x6b5c52, 0.85);
    scene.add(hemi);

    const key = new THREE.DirectionalLight(0xfff4e2, 2.0);
    key.position.set(2.4, 3.6, 2.8);
    scene.add(key);

    const rim = new THREE.DirectionalLight(0xd9e8ff, 0.8);
    rim.position.set(-2.5, 2.0, -2.2);
    scene.add(rim);

    const { group, disposables } = buildFurnitureGroup(modelType, {
      primaryHex,
      frameHex,
      maxAnisotropy: renderer.capabilities.getMaxAnisotropy(),
    });
    scene.add(group);

    const shadow = createContactShadowPlane(0.7, 0.28);
    scene.add(shadow);

    const box = new THREE.Box3().setFromObject(group);
    const center = new THREE.Vector3();
    const size = new THREE.Vector3();
    box.getCenter(center);
    box.getSize(size);
    const maxDim = Math.max(size.x, size.y, size.z, 0.7);

    const camera = new THREE.PerspectiveCamera(32, width / height, 0.1, 20);
    camera.position.set(center.x + 1.2 * maxDim, center.y + 0.72 * maxDim, center.z + 1.55 * maxDim);
    camera.lookAt(center.x, center.y * 0.92, center.z);

    let frameId = 0;
    let disposed = false;
    let isVisible = true;
    const clock = new THREE.Clock();

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync?.(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    };

    const tick = () => {
      if (disposed || !isVisible) return;
      const elapsed = clock.getElapsedTime();
      group.rotation.y = Math.sin(elapsed * 0.85) * 0.36 + 0.35;
      renderer.render(scene, camera);
      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        const nextVisible = Boolean(entry?.isIntersecting);
        if (nextVisible && !isVisible) {
          isVisible = true;
          clock.getDelta();
          tick();
        } else if (!nextVisible) {
          isVisible = false;
          cancelAnimationFrame(frameId);
          clearTimeout(frameId);
        }
      },
      { threshold: 0.05 }
    );
    observer.observe(container);

    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      group.rotation.y = 0.35;
      renderer.render(scene, camera);
    } else {
      tick();
    }

    return () => {
      disposed = true;
      observer.disconnect();
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      disposables.forEach((d) => d.dispose());
      shadow.geometry.dispose();
      (shadow.material as THREE.MeshBasicMaterial).map?.dispose();
      (shadow.material as THREE.MeshBasicMaterial).dispose();
      envTex.dispose();
      renderer.dispose();
    };
  }, [modelType, primaryHex, frameHex]);

  return (
    <span
      ref={mountRef}
      aria-hidden="true"
      className={`inline-block align-middle select-none ${className}`}
    />
  );
}
