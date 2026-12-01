import * as THREE from 'three';
import { ColladaLoader } from 'three/addons/loaders/ColladaLoader.js';

const VER = '?v=herllon3d_4';

function assarPS1(geo, baseCor = null, minK = 0.72, maxK = 1.15, hairGrad = false) {
  const g = geo.index ? geo.toNonIndexed() : geo.clone();
  g.computeVertexNormals();
  const pos = g.attributes.position, nor = g.attributes.normal;
  const cor = new Float32Array(pos.count * 3);
  const L = new THREE.Vector3(-0.38, 0.72, 0.58).normalize();
  const nv = new THREE.Vector3();
  const c = baseCor ? new THREE.Color(baseCor) : null;
  for (let i = 0; i < pos.count; i++) {
    nv.fromBufferAttribute(nor, i).normalize();
    let k = Math.min(maxK, minK + 0.36 * Math.max(0, nv.dot(L)) + 0.10 * Math.max(0, nv.y));
    if (hairGrad) {
      const py = pos.getY(i);
      const hTone = py > 0.42 ? 1.15 : (py > -0.10 ? 1.0 : 0.86);
      k = Math.min(maxK * 1.15, k * hTone);
    }
    if (c) {
      cor[i * 3]     = Math.min(1, c.r * k);
      cor[i * 3 + 1] = Math.min(1, c.g * k);
      cor[i * 3 + 2] = Math.min(1, c.b * k);
    } else {
      cor[i * 3] = cor[i * 3 + 1] = cor[i * 3 + 2] = k;
    }
  }
  g.setAttribute('color', new THREE.BufferAttribute(cor, 3));
  return g;
}

async function carregarTexPS1(loader, url) {
  const t = await loader.loadAsync(url);
  t.magFilter = THREE.NearestFilter;
  t.minFilter = THREE.NearestFilter;
  t.generateMipmaps = false;
  t.colorSpace = THREE.SRGBColorSpace;
  t.needsUpdate = true;
  return t;
}

async function extrairCabecaRawDAE(url) {
  const xml = await (await fetch(url)).text();
  const armId = xml.match(/<node\s+id="([^"]+)"\s+name="Armature"/)?.[1];
  const mapaOssos = Object.fromEntries(
    [...xml.matchAll(/<node[^>]+name="([^"]+)"[^>]+sid="([^"]+)"/g)].map(m => [m[2], m[1]])
  );
  let limpo = xml
    .replace(/<library_images>[\s\S]*?<\/library_images>/g, '')
    .replace(/<diffuse>[\s\S]*?<\/diffuse>/g, '<diffuse><color>1 1 1 1</color></diffuse>');
  if (armId) limpo = limpo.replace(/<skeleton>#[^<]+<\/skeleton>/g, `<skeleton>#${armId}</skeleton>`);

  const cenaDAE = new ColladaLoader().parse(limpo, './modelos/').scene;
  cenaDAE.updateMatrixWorld(true);

  let skinned = null, headIdx = -1;
  cenaDAE.traverse((o) => {
    if (o.isSkinnedMesh && !skinned) {
      skinned = o;
      headIdx = o.skeleton.bones.findIndex(b => (mapaOssos[b.name] || b.name) === 'Bone001');
    }
  });
  if (!skinned || headIdx < 0) throw new Error('Head bone not found in DAE');

  const g = skinned.geometry;
  const pos = g.attributes.position, uv = g.attributes.uv;
  const si = g.attributes.skinIndex, sw = g.attributes.skinWeight, idx = g.index;
  const dom = (vi) => {
    let b = 0, wb = -1;
    for (let k = 0; k < 4; k++) {
      const w = sw.getComponent(vi, k);
      if (w > wb) { wb = w; b = si.getComponent(vi, k); }
    }
    return b;
  };

  const outP = [], outUV = [], v = new THREE.Vector3();
  const nTris = (idx ? idx.count : pos.count) / 3;
  for (let t = 0; t < nTris; t++) {
    const a = idx ? idx.getX(t * 3) : t * 3;
    const b = idx ? idx.getX(t * 3 + 1) : t * 3 + 1;
    const c = idx ? idx.getX(t * 3 + 2) : t * 3 + 2;
    const cnt = (dom(a) === headIdx ? 1 : 0) + (dom(b) === headIdx ? 1 : 0) + (dom(c) === headIdx ? 1 : 0);
    if (cnt >= 2) {
      for (const vi of [a, b, c]) {
        v.fromBufferAttribute(pos, vi).applyMatrix4(skinned.matrixWorld);
        outP.push(v.x, v.y, v.z);
        outUV.push(uv.getX(vi), uv.getY(vi));
      }
    }
  }

  const hg = new THREE.BufferGeometry();
  hg.setAttribute('position', new THREE.Float32BufferAttribute(outP, 3));
  hg.setAttribute('uv', new THREE.Float32BufferAttribute(outUV, 2));
  hg.computeBoundingBox();
  const ctr = hg.boundingBox.getCenter(new THREE.Vector3());
  const sz = hg.boundingBox.getSize(new THREE.Vector3());
  hg.translate(-ctr.x, -ctr.y, -ctr.z);
  const s = 1.35 / Math.max(sz.x, sz.y, sz.z);
  hg.scale(s, s, s);
  return hg;
}

function criarOculos() {
  const g = new THREE.Group();
  const matArmacao = new THREE.MeshBasicMaterial({ vertexColors: true });
  const matLente = new THREE.MeshBasicMaterial({
    color: '#FFFDF7', transparent: true, opacity: 0.14, depthWrite: false, side: THREE.DoubleSide
  });
  const matBrilho = new THREE.MeshBasicMaterial({
    color: '#FFFFFF', transparent: true, opacity: 0.42, depthWrite: false, side: THREE.DoubleSide
  });

  const rimGeo = assarPS1(new THREE.TorusGeometry(0.162, 0.021, 6, 16), '#1A1822', 0.78, 1.35);
  const lensGeo = new THREE.CircleGeometry(0.148, 16);
  const glintA = new THREE.PlaneGeometry(0.032, 0.13);
  const glintB = new THREE.PlaneGeometry(0.014, 0.08);

  for (const side of [-1, 1]) {
    const olho = new THREE.Group();
    olho.position.set(side * 0.214 + 0.004, -0.014, 0.556);
    olho.rotation.y = side * 0.15;

    olho.add(new THREE.Mesh(rimGeo, matArmacao));
    const lens = new THREE.Mesh(lensGeo, matLente);
    lens.position.z = -0.004;
    olho.add(lens);

    const g1 = new THREE.Mesh(glintA, matBrilho);
    g1.position.set(-0.048, 0.026, 0.004);
    g1.rotation.z = -0.52;
    olho.add(g1);

    const g2 = new THREE.Mesh(glintB, matBrilho);
    g2.position.set(-0.012, 0.042, 0.004);
    g2.rotation.z = -0.52;
    olho.add(g2);

    g.add(olho);

    // Temples (hastes) hugged cleanly to temples and resting on top of ears
    const segs = [
      [new THREE.Vector3(side * 0.372 + 0.004, 0.002, 0.528), new THREE.Vector3(side * 0.468 + 0.004, 0.002, 0.265)],
      [new THREE.Vector3(side * 0.468 + 0.004, 0.002, 0.265), new THREE.Vector3(side * 0.448 + 0.004, -0.002, -0.055)],
      [new THREE.Vector3(side * 0.448 + 0.004, -0.002, -0.055), new THREE.Vector3(side * 0.432 + 0.004, -0.082, -0.125)],
    ];
    for (const [p0, p1] of segs) {
      const dir = new THREE.Vector3().subVectors(p1, p0);
      const len = dir.length();
      const barGeo = assarPS1(new THREE.BoxGeometry(0.022, 0.024, len + 0.014), '#1A1822', 0.78, 1.3);
      const m = new THREE.Mesh(barGeo, matArmacao);
      m.position.copy(p0).addScaledVector(dir, 0.5);
      m.lookAt(p1);
      g.add(m);
    }
  }

  const ponteGeo = assarPS1(new THREE.BoxGeometry(0.112, 0.024, 0.024), '#1A1822', 0.8, 1.35);
  const ponte = new THREE.Mesh(ponteGeo, matArmacao);
  ponte.position.set(0.004, 0.006, 0.580);
  g.add(ponte);

  return g;
}

function criarOrelhas() {
  const g = new THREE.Group();
  const matPele = new THREE.MeshBasicMaterial({ vertexColors: true });
  const earShape = new THREE.Shape();
  earShape.moveTo(0, -0.11);
  earShape.quadraticCurveTo(0.10, -0.10, 0.11, 0.02);
  earShape.quadraticCurveTo(0.10, 0.12, 0.01, 0.11);
  earShape.lineTo(-0.02, 0.08);
  earShape.lineTo(-0.02, -0.09);
  earShape.closePath();

  const earGeoBase = new THREE.ExtrudeGeometry(earShape, {
    depth: 0.045, bevelEnabled: true, bevelThickness: 0.014, bevelSize: 0.012, bevelSegments: 1, curveSegments: 4
  });
  earGeoBase.center();

  for (const side of [-1, 1]) {
    const geo = earGeoBase.clone();
    if (side < 0) geo.scale(-1, 1, 1);
    const m = new THREE.Mesh(assarPS1(geo, '#E4B188', 0.76, 1.06), matPele);
    m.position.set(side * 0.445 + 0.004, -0.065, -0.035);
    m.rotation.y = side * -0.32;
    m.rotation.z = side * -0.06;
    g.add(m);
  }
  return g;
}

function criarTexCabeloPS1() {
  const cv = document.createElement('canvas');
  cv.width = 32; cv.height = 32;
  const ctx = cv.getContext('2d');
  ctx.fillStyle = '#241F34'; ctx.fillRect(0, 0, 32, 32);
  ctx.fillStyle = '#362F4D'; ctx.fillRect(0, 3, 32, 7);
  ctx.fillStyle = '#191426'; ctx.fillRect(0, 22, 32, 10);
  const t = new THREE.CanvasTexture(cv);
  t.magFilter = THREE.NearestFilter;
  t.minFilter = THREE.NearestFilter;
  t.generateMipmaps = false;
  t.colorSpace = THREE.SRGBColorSpace;
  t.needsUpdate = true;
  return t;
}

function criarCabeloOpcao6(prefeitaRaw) {
  // Opção 6 aprovada: franja repicada (na textura) + topo facetado com pontinhas sutis + mullet discreto real da prefeita.dae
  const g = new THREE.Group();
  const matHairTex = new THREE.MeshBasicMaterial({ map: criarTexCabeloPS1(), vertexColors: true, side: THREE.DoubleSide });

  // Coroa facetada ajustada ao crânio
  const capGeo = new THREE.SphereGeometry(1, 9, 6, 0, Math.PI * 2, 0, Math.PI * 0.62);
  const cp = capGeo.attributes.position;
  for (let i = 0; i < cp.count; i++) {
    cp.setXYZ(i, cp.getX(i) * 0.515, cp.getY(i) * 0.34, cp.getZ(i) * 0.63);
  }
  const cap = new THREE.Mesh(assarPS1(capGeo, null, 0.74, 1.26, true), matHairTex);
  cap.position.set(0.005, 0.36, -0.01);
  g.add(cap);

  function mechaTri(baseW, baseD, len, curveZ = 0, curveX = 0) {
    const geo = new THREE.ConeGeometry(baseW, len, 4);
    geo.scale(1, 1, baseD / baseW);
    geo.translate(0, len * 0.5, 0);
    const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const y = p.getY(i), t = y / len;
      p.setX(i, p.getX(i) + curveX * t * t);
      p.setZ(i, p.getZ(i) + curveZ * t * t);
    }
    return new THREE.Mesh(assarPS1(geo, null, 0.72, 1.28, true), matHairTex);
  }

  // Pontinhas angulares sutis no topo (textura PS1 sem exagero)
  const sp1 = mechaTri(0.14, 0.09, 0.38, -0.05, 0.04);
  sp1.position.set(0.04, 0.60, 0.02);
  sp1.rotation.set(-0.78, 0.12, -0.22);
  g.add(sp1);

  const sp2 = mechaTri(0.11, 0.08, 0.30, -0.04, 0.03);
  sp2.position.set(0.14, 0.55, -0.14);
  sp2.rotation.set(-1.05, 0.20, -0.36);
  g.add(sp2);

  const fr = mechaTri(0.10, 0.055, 0.22, 0.04, 0.04);
  fr.position.set(-0.04, 0.61, 0.24);
  fr.rotation.set(0.72, 0.0, -0.35);
  g.add(fr);

  // Mullet discreto + fechamento contínuo da nuca extraído diretamente da prefeita.dae
  const keepIds = new Set([6, 8, 10, 12, 13, 30, 31, 46, 47, 48, 49, 50, 51]);
  const p = prefeitaRaw.attributes.position;
  const arr = [];
  const sx = 1.15, sy = 0.94, sz = 1.12, dx = 0.004, dy = 0.06, dz = -0.08;
  const flareBottom = -0.10, dropBottom = -0.04;
  for (let t = 0; t < p.count / 3; t++) {
    if (!keepIds.has(t)) continue;
    for (let k = 0; k < 3; k++) {
      const i = t * 3 + k;
      const ox = p.getX(i), oy = p.getY(i), oz = p.getZ(i);
      let x = ox * sx + dx;
      let y = oy * sy + dy;
      let z = oz * sz + dz;
      if (oy > -0.02) {
        y += 0.10;
        x *= 1.06;
        z -= 0.03;
      }
      if (oy < -0.50) {
        x *= (1 + flareBottom * 0.55);
        y -= dropBottom;
        z -= flareBottom * 0.14;
      } else if (oz < -0.55) {
        z -= flareBottom * 0.12;
        y -= dropBottom * 0.5;
      }
      arr.push(x, y, z);
    }
  }
  const mulletGeo = new THREE.BufferGeometry();
  mulletGeo.setAttribute('position', new THREE.Float32BufferAttribute(arr, 3));
  const mulletMesh = new THREE.Mesh(
    assarPS1(mulletGeo, '#221D32', 0.72, 1.38, true),
    new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide })
  );
  g.add(mulletMesh);

  return g;
}

let cacheAssets = null;
function carregarAssetsCabeca() {
  if (!cacheAssets) {
    const texLoader = new THREE.TextureLoader();
    cacheAssets = Promise.all([
      extrairCabecaRawDAE(`./modelos/produtor_de_tv.dae${VER}`),
      extrairCabecaRawDAE(`./modelos/prefeita.dae${VER}`),
      carregarTexPS1(texLoader, `./modelos/herllon_cabeca.png${VER}`),
      carregarTexPS1(texLoader, `./modelos/herllon_cabeca_pisca.png${VER}`),
    ]);
  }
  return cacheAssets;
}

export async function montarCabecaHerllon(container) {
  if (!container) return;

  const canvas = document.createElement('canvas');
  canvas.className = 'bio-avatar-canvas';
  canvas.setAttribute('role', 'img');
  canvas.setAttribute('aria-label', 'Herllon Alves em 3D acompanhando o ponteiro');
  canvas.style.cssText = 'width:100%;height:100%;display:block;cursor:pointer;touch-action:pan-y;';

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.setClearColor(0x000000, 0);

  const cena = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 30);
  camera.position.set(0, 0.04, 3.78);
  camera.lookAt(0, 0.02, 0);

  const [cabecaRaw, prefeitaRaw, texAberta, texPisca] = await carregarAssetsCabeca();
  const cabecaGeo = assarPS1(cabecaRaw, null, 0.76, 1.07);

  const raiz = new THREE.Group();
  cena.add(raiz);

  const cabecaGrupo = new THREE.Group();
  raiz.add(cabecaGrupo);

  const matCabeca = new THREE.MeshBasicMaterial({
    map: texAberta,
    vertexColors: true,
    alphaTest: 0.5,
    side: THREE.DoubleSide,
  });
  const malhaCabeca = new THREE.Mesh(cabecaGeo, matCabeca);
  cabecaGrupo.add(malhaCabeca);
  cabecaGrupo.add(criarOrelhas());
  cabecaGrupo.add(criarOculos());
  cabecaGrupo.add(criarCabeloOpcao6(prefeitaRaw));

  // Soft warm floating shadow beneath the head
  const sombraCanvas = document.createElement('canvas');
  sombraCanvas.width = 128; sombraCanvas.height = 128;
  const sctx = sombraCanvas.getContext('2d');
  const grad = sctx.createRadialGradient(64, 64, 6, 64, 64, 60);
  grad.addColorStop(0, 'rgba(60, 42, 18, 0.24)');
  grad.addColorStop(0.55, 'rgba(60, 42, 18, 0.09)');
  grad.addColorStop(1, 'rgba(60, 42, 18, 0)');
  sctx.fillStyle = grad;
  sctx.fillRect(0, 0, 128, 128);
  const texSombra = new THREE.CanvasTexture(sombraCanvas);
  const sombra = new THREE.Mesh(
    new THREE.PlaneGeometry(1.46, 1.46),
    new THREE.MeshBasicMaterial({ map: texSombra, transparent: true, depthWrite: false })
  );
  sombra.rotation.x = -Math.PI / 2;
  sombra.position.set(0, -0.88, -0.05);
  cena.add(sombra);

  container.innerHTML = '';
  container.appendChild(canvas);

  const reduzMov = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  let alvoX = -0.26, alvoY = 0.04; // initial friendly glance toward the speech bubble on the left
  let curYaw = -0.16, curPitch = 0.02, curRoll = 0.02, velYaw = 0;
  let hover = false, curScale = 1, nodVel = 0, nodOff = 0;
  let ultimoMov = 0, manualOverride = false, visivel = true;

  function resize() {
    const r = container.getBoundingClientRect();
    const w = Math.max(200, Math.round(r.width || 380));
    const h = Math.max(200, Math.round(r.height || 380));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  resize();
  window.addEventListener('resize', resize);

  window.addEventListener('pointermove', (ev) => {
    manualOverride = false;
    const r = canvas.getBoundingClientRect();
    if (!r.width || !r.height) return;
    const cx = r.left + r.width * 0.5;
    const cy = r.top + r.height * 0.5;
    const dx = (ev.clientX - cx) / Math.max(240, window.innerWidth * 0.42);
    const dy = (ev.clientY - cy) / Math.max(200, window.innerHeight * 0.42);
    alvoX = Math.tanh(dx * 1.15);
    alvoY = Math.tanh(dy * 1.15);
    ultimoMov = performance.now();
  }, { passive: true });

  canvas.addEventListener('pointerenter', () => { hover = true; });
  canvas.addEventListener('pointerleave', () => { hover = false; });

  let piscandoAte = 0, proxPisca = performance.now() + 2600;
  function piscarAgora(ms = 115) {
    piscandoAte = performance.now() + ms;
    matCabeca.map = texPisca;
  }

  function talkPulse(intens = 1.85) {
    if (!reduzMov) nodVel = intens;
    piscarAgora(105);
  }

  canvas.addEventListener('click', () => {
    talkPulse(2.6);
    window.dispatchEvent(new CustomEvent('herllon-head-click'));
  });

  if ('IntersectionObserver' in window) {
    new IntersectionObserver((entries) => {
      visivel = entries[0]?.isIntersecting ?? true;
    }, { threshold: 0.01 }).observe(container);
  }

  let tAnt = performance.now();
  function quadro(agora) {
    requestAnimationFrame(quadro);
    const dt = Math.min(0.05, (agora - tAnt) / 1000);
    tAnt = agora;
    if (!visivel) return;

    const t = agora / 1000;

    if (piscandoAte > 0 && agora >= piscandoAte) {
      piscandoAte = 0;
      matCabeca.map = texAberta;
    } else if (!manualOverride && piscandoAte === 0 && agora >= proxPisca) {
      piscarAgora(110);
      proxPisca = agora + (Math.random() < 0.2 ? 260 : 2800 + Math.random() * 2800);
    }

    let tx = alvoX, ty = alvoY;
    if (!manualOverride && !reduzMov && (agora - ultimoMov) > 3600) {
      tx += Math.sin(t * 0.55) * 0.14;
      ty += Math.sin(t * 0.37 + 1.1) * 0.08;
    }

    const alvoYaw = THREE.MathUtils.clamp(tx * 0.62, -0.66, 0.66);
    const alvoPitch = THREE.MathUtils.clamp(ty * 0.38, -0.42, 0.42);

    const kRot = 1 - Math.exp(-dt * 8.5);
    const prevYaw = curYaw;
    curYaw += (alvoYaw - curYaw) * kRot;
    curPitch += (alvoPitch - curPitch) * kRot;
    velYaw = dt > 0 ? (curYaw - prevYaw) / dt : 0;

    const alvoRoll = THREE.MathUtils.clamp(-curYaw * 0.14 + velYaw * 0.028, -0.18, 0.18);
    curRoll += (alvoRoll - curRoll) * (1 - Math.exp(-dt * 7));

    nodVel += (-48 * nodOff - 9 * nodVel) * dt;
    nodOff += nodVel * dt;

    cabecaGrupo.rotation.order = 'YXZ';
    cabecaGrupo.rotation.y = curYaw;
    cabecaGrupo.rotation.x = curPitch + nodOff;
    cabecaGrupo.rotation.z = curRoll;

    const bob = reduzMov ? 0 : Math.sin(t * 1.9) * 0.045;
    raiz.position.y = bob + 0.04;
    const alvoEsc = hover ? 1.055 : 1.0;
    curScale += (alvoEsc - curScale) * (1 - Math.exp(-dt * 9));
    raiz.scale.setScalar(curScale);

    const sEsc = 1 - bob * 1.4;
    sombra.scale.set(sEsc, sEsc, 1);
    sombra.material.opacity = 0.88 - bob * 2.2;

    renderer.render(cena, camera);
  }
  requestAnimationFrame(quadro);

  window.__herllonHead = {
    setLook(nx, ny) {
      manualOverride = true;
      alvoX = nx; alvoY = ny;
      curYaw = THREE.MathUtils.clamp(nx * 0.62, -0.66, 0.66);
      curPitch = THREE.MathUtils.clamp(ny * 0.38, -0.42, 0.42);
      curRoll = THREE.MathUtils.clamp(-curYaw * 0.14, -0.18, 0.18);
      cabecaGrupo.rotation.set(curPitch, curYaw, curRoll, 'YXZ');
      renderer.render(cena, camera);
    },
    setBlink(flag) {
      manualOverride = true;
      matCabeca.map = flag ? texPisca : texAberta;
      renderer.render(cena, camera);
    },
    talkPulse,
    cabecaGrupo,
  };
}

export async function montarPortraitHerllon(container) {
  if (!container) return null;

  const canvas = document.createElement('canvas');
  canvas.className = 'dlg-portrait-canvas';
  canvas.setAttribute('role', 'img');
  canvas.setAttribute('aria-label', 'Retrato 3D de Herllon Alves falando ao telefone');
  canvas.style.cssText = 'width:100%;height:100%;display:block;cursor:pointer;';

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.setClearColor(0x000000, 0);

  const cena = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(25, 1, 0.1, 20);
  camera.position.set(0, 0.06, 3.52);
  camera.lookAt(0, 0.03, 0);

  const [cabecaRaw, prefeitaRaw, texAberta, texPisca] = await carregarAssetsCabeca();
  const cabecaGeo = assarPS1(cabecaRaw, null, 0.78, 1.09);

  const raiz = new THREE.Group();
  cena.add(raiz);

  const cabecaGrupo = new THREE.Group();
  raiz.add(cabecaGrupo);

  const matCabeca = new THREE.MeshBasicMaterial({
    map: texAberta,
    vertexColors: true,
    alphaTest: 0.5,
    side: THREE.DoubleSide,
  });
  cabecaGrupo.add(new THREE.Mesh(cabecaGeo, matCabeca));
  cabecaGrupo.add(criarOrelhas());
  cabecaGrupo.add(criarOculos());
  cabecaGrupo.add(criarCabeloOpcao6(prefeitaRaw));

  container.innerHTML = '';
  container.appendChild(canvas);

  const reduzMov = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  let ativo = false, falando = false, rafId = 0;
  let alvoX = 0.24, alvoY = -0.02; // olhar amigável voltado para o texto do diálogo à direita
  let curYaw = 0.18, curPitch = -0.01, curRoll = -0.02;
  let nodVel = 0, nodOff = 0, ultimoMov = 0;
  let piscandoAte = 0, proxPisca = performance.now() + 2200;

  function resize() {
    const r = container.getBoundingClientRect();
    const w = Math.max(82, Math.round(r.width || 112));
    const h = Math.max(82, Math.round(r.height || 112));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  window.addEventListener('resize', () => { if (ativo) resize(); });

  window.addEventListener('pointermove', (ev) => {
    if (!ativo) return;
    const r = canvas.getBoundingClientRect();
    if (!r.width || !r.height) return;
    const cx = r.left + r.width * 0.5;
    const cy = r.top + r.height * 0.5;
    const dx = (ev.clientX - cx) / Math.max(220, window.innerWidth * 0.45);
    const dy = (ev.clientY - cy) / Math.max(180, window.innerHeight * 0.45);
    alvoX = 0.16 + Math.tanh(dx * 0.95) * 0.65;
    alvoY = Math.tanh(dy * 0.85) * 0.55;
    ultimoMov = performance.now();
  }, { passive: true });

  function piscarAgora(ms = 110) {
    piscandoAte = performance.now() + ms;
    matCabeca.map = texPisca;
  }

  function pulsar(intens = 2.0) {
    if (!reduzMov) nodVel = intens;
    piscarAgora(95);
  }

  canvas.addEventListener('click', (ev) => {
    ev.stopPropagation();
    pulsar(2.4);
  });

  function renderizar(agora, dt) {
    const t = agora / 1000;
    if (piscandoAte > 0 && agora >= piscandoAte) {
      piscandoAte = 0;
      matCabeca.map = texAberta;
    } else if (piscandoAte === 0 && agora >= proxPisca) {
      piscarAgora(105);
      proxPisca = agora + (falando ? 1800 + Math.random() * 1900 : 2600 + Math.random() * 2600);
    }

    let tx = (agora - ultimoMov) < 4200 ? alvoX : 0.24;
    let ty = (agora - ultimoMov) < 4200 ? alvoY : -0.02;
    let talkPitch = 0, talkYaw = 0, talkRoll = 0, talkBob = 0;
    if (!reduzMov) {
      if (falando) {
        talkPitch = Math.sin(t * 11.2) * 0.048 + Math.sin(t * 5.7) * 0.024;
        talkYaw = Math.sin(t * 3.8) * 0.075;
        talkRoll = Math.sin(t * 4.6 + 0.6) * 0.055;
        talkBob = Math.abs(Math.sin(t * 5.6)) * 0.028;
      } else {
        tx += Math.sin(t * 0.7) * 0.10;
        ty += Math.sin(t * 0.45 + 0.9) * 0.06;
      }
    }

    const alvoYaw = THREE.MathUtils.clamp(tx * 0.56 + talkYaw, -0.58, 0.58);
    const alvoPitch = THREE.MathUtils.clamp(ty * 0.34, -0.34, 0.34);
    const k = 1 - Math.exp(-dt * 9);
    curYaw += (alvoYaw - curYaw) * k;
    curPitch += (alvoPitch - curPitch) * k;
    const alvoRoll = THREE.MathUtils.clamp(-curYaw * 0.12 + talkRoll, -0.16, 0.16);
    curRoll += (alvoRoll - curRoll) * (1 - Math.exp(-dt * 8));

    nodVel += (-52 * nodOff - 9.5 * nodVel) * dt;
    nodOff += nodVel * dt;

    cabecaGrupo.rotation.order = 'YXZ';
    cabecaGrupo.rotation.y = curYaw;
    cabecaGrupo.rotation.x = curPitch + nodOff + talkPitch;
    cabecaGrupo.rotation.z = curRoll;

    raiz.position.y = (reduzMov ? 0 : Math.sin(t * 2.1) * 0.032 + talkBob) + 0.02;
    renderer.render(cena, camera);
  }

  let tAnt = performance.now();
  function quadro(agora) {
    if (!ativo) { rafId = 0; return; }
    rafId = requestAnimationFrame(quadro);
    const dt = Math.min(0.05, (agora - tAnt) / 1000);
    tAnt = agora;
    renderizar(agora, dt);
  }

  const ctrl = {
    setAtivo(flag) {
      ativo = !!flag;
      if (ativo) {
        resize();
        tAnt = performance.now();
        proxPisca = tAnt + 1800;
        renderizar(tAnt, 0.016);
        if (!rafId) rafId = requestAnimationFrame(quadro);
      } else if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    },
    setFalando(flag) {
      falando = !!flag;
    },
    pulsar,
    cabecaGrupo,
  };
  window.__herllonPortrait = ctrl;
  return ctrl;
}
