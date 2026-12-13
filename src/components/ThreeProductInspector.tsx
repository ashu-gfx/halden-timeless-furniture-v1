import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { ChevronDown, ChevronUp, Heart, RotateCcw, X } from 'lucide-react';
import type { FinishOption, ProductItem } from '../data/catalog';
import {
  buildFurnitureGroup,
  createContactShadowPlane,
  detectSoftwareWebGL,
} from '../three/furnitureModels';

interface ThreeProductInspectorProps {
  product: ProductItem | null;
  isSaved: boolean;
  onToggleSave: (productId: string) => void;
  onAddToBag: (product: ProductItem, finish: FinishOption) => void;
  onClose: () => void;
}

type CameraPreset = 'three-quarter' | 'front' | 'profile';

const _targetVec = new THREE.Vector3();
const _camGoal = new THREE.Vector3();

export function ThreeProductInspector({
  product,
  isSaved,
  onToggleSave,
  onAddToBag,
  onClose,
}: ThreeProductInspectorProps) {
  const [viewMode, setViewMode] = useState<'3d' | 'photo'>('3d');
  const [selectedFinish, setSelectedFinish] = useState<FinishOption | null>(null);
  const [explodeAmount, setExplodeAmount] = useState(0);
  const [cameraPreset, setCameraPreset] = useState<CameraPreset>('three-quarter');
  const [dockCollapsed, setDockCollapsed] = useState(false);

  const canvasMountRef = useRef<HTMLDivElement>(null);
  const explodeTargetRef = useRef(0);
  const presetGoalRef = useRef<CameraPreset | null>(null);
  const requestRenderRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    if (product) {
      setSelectedFinish(product.finishes[0]);
      setExplodeAmount(0);
      explodeTargetRef.current = 0;
      setCameraPreset('three-quarter');
      setViewMode('3d');
      setDockCollapsed(false);
    }
  }, [product]);

  useEffect(() => {
    explodeTargetRef.current = explodeAmount;
    requestRenderRef.current?.();
  }, [explodeAmount]);

  useEffect(() => {
    presetGoalRef.current = cameraPreset;
    requestRenderRef.current?.();
  }, [cameraPreset]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key.toLowerCase() === 'h' && viewMode === '3d') {
        setDockCollapsed((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose, viewMode]);

  useEffect(() => {
    if (!product || viewMode !== '3d') return;
    const container = canvasMountRef.current;
    if (!container) return;

    const activeFinish = selectedFinish ?? product.finishes[0];
    const isSoftwareGl = detectSoftwareWebGL();
    const width = container.clientWidth || 720;
    const height = container.clientHeight || 520;

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    container.innerHTML = '';
    container.appendChild(renderer.domElement);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#EAE4D8');
    scene.fog = new THREE.Fog('#EAE4D8', 6, 15);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmrem.dispose();

    const hemi = new THREE.HemisphereLight(0xfff8ef, 0x8a8175, 0.72);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff5e4, 1.9);
    keyLight.position.set(3.2, 4.8, 3.4);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.near = 0.5;
      keyLight.shadow.camera.far = 14;
      keyLight.shadow.camera.left = -2.2;
      keyLight.shadow.camera.right = 2.2;
      keyLight.shadow.camera.top = 2.2;
      keyLight.shadow.camera.bottom = -2.2;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xd9e3f0, 0.65);
    rimLight.position.set(-3.4, 2.6, -3.0);
    scene.add(rimLight);

    const floorGeo = new THREE.CircleGeometry(6.5, 48);
    const floorMat = new THREE.MeshStandardMaterial({
      color: '#E5DFD2',
      roughness: 0.92,
      metalness: 0.0,
    });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);

    const { group, disposables } = buildFurnitureGroup(product.modelType, {
      primaryHex: activeFinish.primaryHex,
      frameHex: activeFinish.frameHex,
      maxAnisotropy: renderer.capabilities.getMaxAnisotropy(),
    });
    scene.add(group);

    const shadowPlane = createContactShadowPlane(1.35, 0.35);
    shadowPlane.position.y = 0.02;
    scene.add(shadowPlane);

    const box = new THREE.Box3().setFromObject(group);
    const center = new THREE.Vector3();
    const size = new THREE.Vector3();
    box.getCenter(center);
    box.getSize(size);
    const maxDim = Math.max(size.x, size.y, size.z, 0.9);

    const camera = new THREE.PerspectiveCamera(35, width / height, 0.1, 30);
    const setPresetGoal = (preset: CameraPreset) => {
      if (preset === 'front') {
        _camGoal.set(center.x, center.y + 0.45 * maxDim, center.z + 2.25 * maxDim);
      } else if (preset === 'profile') {
        _camGoal.set(center.x + 2.25 * maxDim, center.y + 0.55 * maxDim, center.z + 0.15 * maxDim);
      } else {
        _camGoal.set(center.x + 1.5 * maxDim, center.y + 0.85 * maxDim, center.z + 1.75 * maxDim);
      }
    };
    setPresetGoal('three-quarter');
    camera.position.copy(_camGoal);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(center.x, center.y * 0.92, center.z);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.08;
    controls.minDistance = maxDim * 1.15;
    controls.maxDistance = maxDim * 4.5;
    controls.maxPolarAngle = Math.PI * 0.48;
    controls.update();

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    let frameId = 0;
    let disposed = false;
    let renderBusy = false;
    let renderDirty = false;
    let currentExplode = explodeTargetRef.current;
    let lastTime = performance.now();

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

    const requestRender = () => {
      if (disposed) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame((now) => {
        if (disposed) return;
        renderDirty = false;
        const delta = Math.min((now - lastTime) / 1000, 0.1);
        lastTime = now;

        let needsAnotherFrame = false;

        // Smooth exploded-joinery damping
        const targetExplode = explodeTargetRef.current;
        if (Math.abs(currentExplode - targetExplode) > 0.002) {
          currentExplode = THREE.MathUtils.damp(currentExplode, targetExplode, 8, delta || 0.016);
          needsAnotherFrame = true;
        } else {
          currentExplode = targetExplode;
        }

        group.children.forEach((child) => {
          const base = child.userData.basePos as THREE.Vector3 | undefined;
          const off = child.userData.explodeOffset as THREE.Vector3 | undefined;
          if (base && off) {
            _targetVec.copy(base).addScaledVector(off, currentExplode);
            child.position.copy(_targetVec);
          }
        });

        // Smooth camera preset damping
        if (presetGoalRef.current) {
          setPresetGoal(presetGoalRef.current);
          if (camera.position.distanceTo(_camGoal) > 0.015) {
            const alpha = 1 - Math.exp(-7 * (delta || 0.016));
            camera.position.lerp(_camGoal, alpha);
            needsAnotherFrame = true;
          } else {
            camera.position.copy(_camGoal);
            presetGoalRef.current = null;
          }
        }

        const dampingMoved = controls.update();
        if (dampingMoved && !isSoftwareGl) {
          needsAnotherFrame = true;
        }

        renderer.render(scene, camera);

        const done = () => {
          renderBusy = false;
          if (renderDirty || needsAnotherFrame) requestRender();
        };

        if (isSoftwareGl) afterDraw(done);
        else done();
      });
    };

    requestRenderRef.current = requestRender;

    const onControlsStart = () => {
      presetGoalRef.current = null;
    };
    const onControlsChange = () => {
      requestRender();
    };
    controls.addEventListener('start', onControlsStart);
    controls.addEventListener('change', onControlsChange);

    const onResize = () => {
      if (!container || disposed) return;
      const w = container.clientWidth || 720;
      const h = container.clientHeight || 520;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      requestRender();
    };
    window.addEventListener('resize', onResize);

    requestRender();

    return () => {
      disposed = true;
      requestRenderRef.current = null;
      window.removeEventListener('resize', onResize);
      controls.removeEventListener('start', onControlsStart);
      controls.removeEventListener('change', onControlsChange);
      controls.dispose();
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      disposables.forEach((d) => d.dispose());
      floorGeo.dispose();
      floorMat.dispose();
      shadowPlane.geometry.dispose();
      (shadowPlane.material as THREE.MeshBasicMaterial).map?.dispose();
      (shadowPlane.material as THREE.MeshBasicMaterial).dispose();
      envTex.dispose();
      renderer.dispose();
    };
  }, [product, viewMode, selectedFinish]);

  if (!product) return null;
  const activeFinish = selectedFinish ?? product.finishes[0];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-3 md:p-8"
      role="dialog"
      aria-modal="true"
      aria-label={`${product.name} Studio View`}
      onClick={onClose}
    >
      <div
        className="relative flex h-[90vh] max-h-[820px] w-full max-w-[1220px] flex-col overflow-hidden bg-[#F3EFE7] text-[#141210] shadow-2xl md:grid md:grid-cols-[1.45fr_0.95fr]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Left Viewport: 3D WebGL Studio or Studio Photograph */}
        <div className="relative flex min-h-[340px] flex-1 flex-col bg-[#EAE4D8]">
          {/* Top-left compact view toggle */}
          <div className="pointer-events-auto absolute top-4 left-4 z-10 flex items-center gap-2">
            <button
              type="button"
              onClick={() => setViewMode('3d')}
              className={`font-condensed px-3.5 py-1.5 text-xs tracking-wider uppercase transition-colors ${
                viewMode === '3d'
                  ? 'bg-[#141210] text-[#F3EFE7]'
                  : 'border border-[#141210]/25 bg-[#F3EFE7] text-[#141210] hover:border-[#141210]'
              }`}
            >
              3D Studio
            </button>
            <button
              type="button"
              onClick={() => setViewMode('photo')}
              className={`font-condensed px-3.5 py-1.5 text-xs tracking-wider uppercase transition-colors ${
                viewMode === 'photo'
                  ? 'bg-[#141210] text-[#F3EFE7]'
                  : 'border border-[#141210]/25 bg-[#F3EFE7] text-[#141210] hover:border-[#141210]'
              }`}
            >
              Photograph
            </button>
          </div>

          {viewMode === '3d' ? (
            <>
              <div ref={canvasMountRef} className="h-full w-full flex-1 cursor-grab active:cursor-grabbing" />

              {/* Collapsible Bottom Control Dock (no backdrop-filter over WebGL) */}
              <div className="pointer-events-none absolute inset-x-0 bottom-4 z-10 flex flex-col items-center px-3">
                <button
                  type="button"
                  onClick={() => setDockCollapsed((v) => !v)}
                  className="pointer-events-auto mb-1.5 flex items-center gap-1.5 border border-[#141210]/15 bg-[#F3EFE7] px-3 py-1 font-condensed text-[11px] tracking-wider text-[#141210] uppercase shadow-sm hover:bg-white"
                >
                  {dockCollapsed ? (
                    <>
                      <ChevronUp className="h-3.5 w-3.5" /> Show Controls
                    </>
                  ) : (
                    <>
                      <ChevronDown className="h-3.5 w-3.5" /> Hide Controls
                    </>
                  )}
                </button>

                {!dockCollapsed && (
                  <div className="pointer-events-auto flex w-full max-w-[660px] flex-wrap items-center justify-between gap-3 border border-[#141210]/15 bg-[#F3EFE7]/95 px-4 py-2.5 shadow-md">
                    {/* Exploded Joinery Slider */}
                    <label className="flex items-center gap-2.5 font-condensed text-xs tracking-wider uppercase">
                      <span className="text-[#6E6860] whitespace-nowrap">Joinery</span>
                      <input
                        type="range"
                        min={0}
                        max={1}
                        step={0.01}
                        value={explodeAmount}
                        onChange={(e) => setExplodeAmount(parseFloat(e.target.value))}
                        className="h-1 w-24 accent-[#D6000A] cursor-pointer"
                        aria-label="Exploded joinery view"
                      />
                    </label>

                    {/* Camera Angle Presets */}
                    <div className="flex items-center gap-1">
                      {(['three-quarter', 'front', 'profile'] as CameraPreset[]).map((preset) => (
                        <button
                          key={preset}
                          type="button"
                          onClick={() => setCameraPreset(preset)}
                          className={`font-condensed px-2.5 py-1 text-[11px] tracking-wider uppercase whitespace-nowrap transition-colors ${
                            cameraPreset === preset
                              ? 'bg-[#D6000A] text-white'
                              : 'border border-[#141210]/15 text-[#141210] hover:border-[#141210]'
                          }`}
                        >
                          {preset === 'three-quarter' ? '3/4' : preset}
                        </button>
                      ))}
                      <button
                        type="button"
                        onClick={() => {
                          setExplodeAmount(0);
                          setCameraPreset('three-quarter');
                        }}
                        title="Reset view"
                        className="ml-1 border border-[#141210]/15 p-1 text-[#141210] hover:border-[#141210]"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="h-full w-full overflow-hidden">
              <img
                src={product.image}
                alt={product.name}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
            </div>
          )}
        </div>

        {/* Right Column: Specifications & Purchase Module */}
        <div className="flex flex-col justify-between overflow-y-auto border-t border-[#D7D0C4] p-6 md:border-t-0 md:border-l md:p-9">
          <div>
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="font-condensed text-xs tracking-[0.14em] text-[#D6000A] uppercase">
                  {product.indexLabel} · {product.catalogueGroup}
                </p>
                <h3 className="mt-1 font-editorial text-3xl font-medium tracking-tight md:text-4xl">
                  {product.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close product studio"
                className="flex h-9 w-9 shrink-0 items-center justify-center border border-[#141210]/20 text-[#141210] transition-colors hover:bg-[#141210] hover:text-[#F3EFE7]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 flex items-baseline justify-between border-y border-[#D7D0C4] py-3">
              <span className="font-editorial text-2xl tabular-nums">
                €{product.priceEur.toLocaleString('en-US')}
              </span>
              <span className="font-condensed text-xs tracking-wider text-[#6E6860] uppercase">
                {product.leadTimeLabel}
              </span>
            </div>

            <p className="mt-5 font-editorial text-lg leading-relaxed text-[#2C2824]">
              {product.description}
            </p>

            {/* Finish Swatches */}
            <div className="mt-6">
              <p className="font-condensed text-xs tracking-wider text-[#6E6860] uppercase">
                Finish — <span className="text-[#141210]">{activeFinish.name}</span>
              </p>
              <div className="mt-2.5 flex items-center gap-2.5">
                {product.finishes.map((finish) => {
                  const active = finish.id === activeFinish.id;
                  return (
                    <button
                      key={finish.id}
                      type="button"
                      onClick={() => setSelectedFinish(finish)}
                      aria-label={finish.name}
                      title={finish.name}
                      className={`h-8 w-8 rounded-full border transition-transform ${
                        active ? 'scale-110 border-[#141210] ring-2 ring-[#D6000A] ring-offset-2 ring-offset-[#F3EFE7]' : 'border-[#141210]/25 hover:scale-105'
                      }`}
                      style={{ backgroundColor: finish.swatchHex }}
                    />
                  );
                })}
              </div>
            </div>

            {/* Technical Specs */}
            <dl className="mt-6 space-y-2 border-t border-[#D7D0C4] pt-4 text-sm">
              <div className="flex justify-between gap-4">
                <dt className="font-condensed tracking-wider text-[#6E6860] uppercase">Dimensions</dt>
                <dd className="font-editorial tabular-nums">{product.dimensions}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="font-condensed tracking-wider text-[#6E6860] uppercase">Materials</dt>
                <dd className="max-w-[65%] text-right font-editorial">{product.materialsNote}</dd>
              </div>
            </dl>
          </div>

          <div className="mt-8 flex items-center gap-3 pt-4">
            <button
              type="button"
              onClick={() => {
                onAddToBag(product, activeFinish);
                onClose();
              }}
              className="flex-1 bg-[#D6000A] px-6 py-3.5 font-condensed text-sm tracking-[0.14em] text-white uppercase transition-colors hover:bg-[#B80008]"
            >
              Add to Bag — €{product.priceEur.toLocaleString('en-US')}
            </button>
            <button
              type="button"
              onClick={() => onToggleSave(product.id)}
              aria-label={isSaved ? 'Remove from saved' : 'Save piece'}
              className={`flex h-12 w-12 items-center justify-center border transition-colors ${
                isSaved
                  ? 'border-[#D6000A] bg-[#D6000A] text-white'
                  : 'border-[#141210]/25 text-[#141210] hover:border-[#141210]'
              }`}
            >
              <Heart className={`h-4 w-4 ${isSaved ? 'fill-current' : ''}`} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
