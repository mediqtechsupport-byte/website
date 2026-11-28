/**
 * MEDIQ PRODUCTS — INTERACTIVE 3D RAYONE PRELOADED INJECTOR VIEWER (Three.js + GLB)
 * ============================================================================
 * Renders the authentic RayOne Preloaded Lock & Roll Injector System
 * (`assets/models/rayone-emv-injector.glb`, exported from Blender 5.2) inside
 * the IOL 3D product stage whenever the user clicks "View Injector".
 *
 * Architecture:
 *  - Single shared WebGLRenderer + cached GLB (zero extra WebGL contexts).
 *  - Procedural surgical studio PMREM environment + 5-point rim lighting.
 *  - Full 360° pointer/touch drag orbit with inertia, wheel zoom, and gentle
 *    auto-turntable. Pauses immediately (0% GPU) when unmounted or hidden.
 */
(function initMediqIolInjector3D() {
  'use strict';

  const MODEL_URL = 'assets/models/rayone-emv-injector.glb?v=1.0';

  let renderer = null;
  let scene = null;
  let camera = null;
  let pivot = null;
  let modelRoot = null;
  let accentRimLight = null;
  let accentFillLight = null;
  let lensMatRef = null;
  let loadPromise = null;
  let activeHost = null;
  let activeStageEl = null;
  let rafId = 0;
  let resizeObs = null;
  let lastTs = 0;

  // Orbit & zoom state (smooth damped)
  const DEFAULT_RX = 0.30;
  const DEFAULT_RY = -0.38;
  const DEFAULT_DIST = 5.45;
  let targetRx = DEFAULT_RX;
  let targetRy = DEFAULT_RY;
  let curRx = DEFAULT_RX;
  let curRy = DEFAULT_RY;
  let targetDist = DEFAULT_DIST;
  let curDist = DEFAULT_DIST;
  let velRx = 0;
  let velRy = 0;
  let isDragging = false;
  let dragStartX = 0;
  let dragStartY = 0;
  let lastDragTs = 0;
  let resumeAutoAt = 0;
  let activePointerId = null;

  function buildStudioEnvMap(r) {
    if (!window.THREE || !THREE.PMREMGenerator) return null;
    try {
      const pmrem = new THREE.PMREMGenerator(r);
      pmrem.compileEquirectangularShader();
      const envScene = new THREE.Scene();
      envScene.background = new THREE.Color(0x071124);

      const addPanel = (color, intensity, w, h, pos, rot) => {
        const mat = new THREE.MeshBasicMaterial({
          color: new THREE.Color(color).multiplyScalar(intensity),
          side: THREE.DoubleSide
        });
        const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
        mesh.position.set(pos[0], pos[1], pos[2]);
        mesh.rotation.set(rot[0], rot[1], rot[2]);
        envScene.add(mesh);
      };

      // Overhead surgical softbox strip + side/back specular reflectors
      addPanel(0xffffff, 2.8, 12, 4.5, [0, 6.5, 0], [Math.PI / 2, 0, 0]);
      addPanel(0xdbeeff, 2.0, 9, 4.0, [0, 2.5, 7.0], [0, Math.PI, 0]);
      addPanel(0x7cc7ff, 2.2, 8, 3.8, [-6.5, 2.0, -3.5], [0, Math.PI / 3, 0]);
      addPanel(0xe8f4ff, 2.1, 8, 3.8, [6.5, 2.2, -3.0], [0, -Math.PI / 3, 0]);
      addPanel(0x9bd3ff, 1.8, 10, 3.0, [0, -5.0, 3.5], [-Math.PI / 2.6, 0, 0]);
      addPanel(0xffffff, 2.4, 11, 2.6, [0, 3.2, -7.2], [0, 0, 0]);

      const rt = pmrem.fromScene(envScene, 0.035);
      pmrem.dispose();
      envScene.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) obj.material.dispose();
      });
      return rt.texture;
    } catch (_) {
      return null;
    }
  }

  function ensureRenderer() {
    if (renderer || !window.THREE) return renderer;
    renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance'
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(0x000000, 0);
    if ('outputColorSpace' in renderer && THREE.SRGBColorSpace) {
      renderer.outputColorSpace = THREE.SRGBColorSpace;
    } else if ('outputEncoding' in renderer && THREE.sRGBEncoding) {
      renderer.outputEncoding = THREE.sRGBEncoding;
    }
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.24;
    renderer.domElement.className = 'sv-injector-canvas';
    renderer.domElement.setAttribute('aria-label', 'Interactive 3D RayOne Preloaded Injector');

    scene = new THREE.Scene();
    const envTex = buildStudioEnvMap(renderer);
    if (envTex) scene.environment = envTex;

    camera = new THREE.PerspectiveCamera(34, 1.35, 0.1, 100);
    camera.position.set(0, 0.25, DEFAULT_DIST);

    // 5-point surgical studio lighting rig matching the Blender scene
    const hemi = new THREE.HemisphereLight(0xeef6ff, 0x0c1b36, 0.95);
    scene.add(hemi);

    const keyTop = new THREE.DirectionalLight(0xffffff, 1.95);
    keyTop.position.set(2.5, 8.5, 4.5);
    scene.add(keyTop);

    const frontFill = new THREE.DirectionalLight(0xdff0ff, 1.05);
    frontFill.position.set(-2.5, 2.0, 7.5);
    scene.add(frontFill);

    const backRim = new THREE.DirectionalLight(0xaad8ff, 1.65);
    backRim.position.set(1.0, 4.5, -7.0);
    scene.add(backRim);

    accentRimLight = new THREE.PointLight(0x3aa0db, 2.2, 16, 1.6);
    accentRimLight.position.set(-4.5, -1.6, 3.2);
    scene.add(accentRimLight);

    accentFillLight = new THREE.PointLight(0x72c5f8, 1.4, 16, 1.6);
    accentFillLight.position.set(4.5, 1.8, -2.5);
    scene.add(accentFillLight);

    pivot = new THREE.Group();
    scene.add(pivot);

    bindPointerInteractions(renderer.domElement);
    return renderer;
  }

  function enhanceInjectorMaterials(root) {
    const clearPolyMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(0xdcf3ff),
      emissive: new THREE.Color(0x163a5f),
      emissiveIntensity: 0.24,
      roughness: 0.08,
      metalness: 0.04,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
      reflectivity: 0.95,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
      envMapIntensity: 1.95,
      side: THREE.DoubleSide
    });

    const etchedMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(0xf6fbff),
      emissive: new THREE.Color(0x93d4ff),
      emissiveIntensity: 0.42,
      roughness: 0.34,
      metalness: 0.05,
      clearcoat: 0.45,
      clearcoatRoughness: 0.22,
      transparent: true,
      opacity: 0.95,
      envMapIntensity: 1.25,
      side: THREE.DoubleSide
    });

    const lensMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(0xcff6ff),
      emissive: new THREE.Color(0x2ea8e0),
      emissiveIntensity: 0.45,
      roughness: 0.05,
      metalness: 0.02,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      transparent: true,
      opacity: 0.88,
      envMapIntensity: 2.3,
      side: THREE.DoubleSide
    });
    lensMatRef = lensMat;

    const whitePolyMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(0xf1f5fa),
      emissive: new THREE.Color(0x10223b),
      emissiveIntensity: 0.12,
      roughness: 0.24,
      metalness: 0.02,
      clearcoat: 0.5,
      clearcoatRoughness: 0.16,
      envMapIntensity: 1.25
    });

    // Subtle crisp polycarbonate specular edge wireframe outline for glass depth
    root.traverse((node) => {
      if (!node.isMesh) return;
      const nName = node.name || '';
      const mName = (node.material && node.material.name) || '';
      if (nName.includes('Lens') || mName.includes('Hydrophilic')) {
        node.material = lensMat;
        node.renderOrder = 2;
      } else if (nName.includes('Brand') || mName.includes('Etched')) {
        node.material = etchedMat;
        node.renderOrder = 4;
      } else if (nName.includes('Plunger') || mName.includes('Opaque_White')) {
        node.material = whitePolyMat;
        node.renderOrder = 1;
      } else {
        node.material = clearPolyMat;
        node.renderOrder = 3;
      }
      if (node.geometry && !node.geometry.attributes.normal) {
        node.geometry.computeVertexNormals();
      }
    });
  }

  function loadModelOnce() {
    if (loadPromise) return loadPromise;
    loadPromise = new Promise((resolve, reject) => {
      if (!window.THREE || !THREE.GLTFLoader) {
        reject(new Error('THREE.GLTFLoader not ready'));
        return;
      }
      const loader = new THREE.GLTFLoader();
      loader.load(
        MODEL_URL,
        (gltf) => {
          modelRoot = gltf.scene || (gltf.scenes && gltf.scenes[0]);
          if (!modelRoot) {
            reject(new Error('Empty GLB scene'));
            return;
          }
          enhanceInjectorMaterials(modelRoot);

          // Center & normalize gracefully inside pivot
          const box = new THREE.Box3().setFromObject(modelRoot);
          const ctr = new THREE.Vector3();
          const sz = new THREE.Vector3();
          box.getCenter(ctr);
          box.getSize(sz);
          modelRoot.position.sub(ctr);
          const maxDim = Math.max(sz.x, sz.y, sz.z, 0.001);
          const normScale = 3.95 / maxDim;
          modelRoot.scale.setScalar(normScale);

          pivot.add(modelRoot);
          resolve(modelRoot);
        },
        undefined,
        (err) => {
          loadPromise = null;
          reject(err);
        }
      );
    });
    return loadPromise;
  }

  function bindPointerInteractions(dom) {
    dom.style.touchAction = 'none';

    dom.addEventListener('pointerdown', (e) => {
      e.stopPropagation();
      isDragging = true;
      activePointerId = e.pointerId;
      dragStartX = e.clientX;
      dragStartY = e.clientY;
      velRx = 0;
      velRy = 0;
      lastDragTs = performance.now();
      resumeAutoAt = lastDragTs + 2600;
      dom.classList.add('is-dragging');
      try { dom.setPointerCapture(e.pointerId); } catch (_) {}
    });

    dom.addEventListener('pointermove', (e) => {
      if (!isDragging || e.pointerId !== activePointerId) return;
      e.stopPropagation();
      const now = performance.now();
      const dx = e.clientX - dragStartX;
      const dy = e.clientY - dragStartY;
      dragStartX = e.clientX;
      dragStartY = e.clientY;
      const dRy = dx * 0.0085;
      const dRx = dy * 0.0075;
      targetRy += dRy;
      targetRx = Math.max(-1.35, Math.min(1.35, targetRx + dRx));
      const dt = Math.max(8, now - lastDragTs);
      velRy = dRy * (16.6 / dt);
      velRx = dRx * (16.6 / dt);
      lastDragTs = now;
      resumeAutoAt = now + 2600;
    });

    const endDrag = (e) => {
      if (!isDragging) return;
      if (e && activePointerId !== null && e.pointerId !== undefined && e.pointerId !== activePointerId) return;
      isDragging = false;
      activePointerId = null;
      dom.classList.remove('is-dragging');
      resumeAutoAt = performance.now() + 2200;
    };
    dom.addEventListener('pointerup', endDrag);
    dom.addEventListener('pointercancel', endDrag);

    dom.addEventListener('wheel', (e) => {
      e.preventDefault();
      e.stopPropagation();
      targetDist = Math.max(3.2, Math.min(7.6, targetDist + e.deltaY * 0.0028));
      resumeAutoAt = performance.now() + 2000;
    }, { passive: false });

    dom.addEventListener('dblclick', (e) => {
      e.stopPropagation();
      targetRx = DEFAULT_RX;
      targetRy = DEFAULT_RY;
      targetDist = DEFAULT_DIST;
      velRx = 0;
      velRy = 0;
    });
  }

  function resizeToHost() {
    if (!renderer || !camera || !activeHost) return;
    const rect = activeHost.getBoundingClientRect();
    const w = Math.max(260, Math.round(rect.width || 480));
    const h = Math.max(220, Math.round(rect.height || 340));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }

  function animate(now) {
    rafId = 0;
    if (!activeHost || !renderer || !scene || !camera) return;
    const dt = lastTs ? Math.min(0.05, Math.max(0.004, (now - lastTs) / 1000)) : 0.016;
    lastTs = now;

    if (!isDragging) {
      if (Math.abs(velRy) > 0.0002 || Math.abs(velRx) > 0.0002) {
        targetRy += velRy;
        targetRx = Math.max(-1.35, Math.min(1.35, targetRx + velRx));
        const damp = Math.pow(0.90, dt * 60);
        velRy *= damp;
        velRx *= damp;
      } else if (now >= resumeAutoAt) {
        targetRy += dt * 0.34;
      }
    }

    const lerp = 1 - Math.exp(-dt * 11);
    curRx += (targetRx - curRx) * lerp;
    curRy += (targetRy - curRy) * lerp;
    curDist += (targetDist - curDist) * lerp;

    if (pivot) {
      pivot.rotation.x = curRx;
      pivot.rotation.y = curRy;
      pivot.position.y = Math.sin(now * 0.0016) * 0.055;
    }
    camera.position.set(0, 0.18, curDist);
    camera.lookAt(0, 0, 0);

    renderer.render(scene, camera);
    rafId = requestAnimationFrame(animate);
  }

  function applyAccent(accentHex) {
    if (!window.THREE) return;
    const col = new THREE.Color(accentHex || '#3aa0db');
    if (accentRimLight) accentRimLight.color.copy(col);
    if (accentFillLight) {
      const lighter = col.clone().lerp(new THREE.Color(0xffffff), 0.35);
      accentFillLight.color.copy(lighter);
    }
    if (lensMatRef) {
      lensMatRef.emissive.copy(col).lerp(new THREE.Color(0x38bdf8), 0.45);
    }
  }

  function mount(stageEl, accentHex) {
    if (!stageEl) return;
    const host = stageEl.querySelector('.sv-injector-canvas-host');
    if (!host) return;

    if (activeHost && activeHost !== host) {
      unmount();
    }

    activeStageEl = stageEl;
    activeHost = host;
    const r = ensureRenderer();
    if (!r) return;

    applyAccent(accentHex);

    // Reset smooth entry angle when opening fresh
    targetRx = DEFAULT_RX;
    targetRy = DEFAULT_RY;
    curRx = DEFAULT_RX - 0.14;
    curRy = DEFAULT_RY - 0.55;
    targetDist = DEFAULT_DIST;
    curDist = DEFAULT_DIST + 0.55;
    velRx = 0;
    velRy = 0;
    resumeAutoAt = performance.now() + 900;

    let loaderBadge = host.querySelector('.sv-injector-loading');
    if (!modelRoot) {
      if (!loaderBadge) {
        loaderBadge = document.createElement('div');
        loaderBadge.className = 'sv-injector-loading';
        loaderBadge.textContent = 'Loading 3D Injector\u2026';
        host.appendChild(loaderBadge);
      }
      loaderBadge.style.display = 'flex';
    } else if (loaderBadge) {
      loaderBadge.style.display = 'none';
    }

    if (r.domElement.parentNode !== host) {
      host.appendChild(r.domElement);
    }

    resizeToHost();
    setTimeout(resizeToHost, 120);
    setTimeout(resizeToHost, 360);

    if (typeof ResizeObserver !== 'undefined') {
      if (resizeObs) resizeObs.disconnect();
      resizeObs = new ResizeObserver(() => resizeToHost());
      resizeObs.observe(host);
    }

    loadModelOnce()
      .then(() => {
        if (loaderBadge) loaderBadge.style.display = 'none';
        if (activeHost === host) {
          resizeToHost();
          if (!rafId) {
            lastTs = 0;
            rafId = requestAnimationFrame(animate);
          }
        }
      })
      .catch((err) => {
        console.warn('[MediqIolInjector3D] Load failed:', err);
        if (loaderBadge) loaderBadge.textContent = '3D Injector unavailable';
      });

    if (!rafId) {
      lastTs = 0;
      rafId = requestAnimationFrame(animate);
    }
  }

  function unmount() {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
    if (resizeObs) {
      resizeObs.disconnect();
      resizeObs = null;
    }
    isDragging = false;
    activePointerId = null;
    activeHost = null;
    activeStageEl = null;
  }

  window.MediqIolInjector3D = {
    mount,
    unmount,
    isMounted: () => !!activeHost
  };
})();
