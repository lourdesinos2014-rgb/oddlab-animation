import * as THREE from 'three';

function mat(color, opts = {}) {
  return new THREE.MeshStandardMaterial({
    color,
    roughness: opts.roughness ?? 0.55,
    metalness: opts.metalness ?? 0.2,
    flatShading: true,
    emissive: opts.emissive ? new THREE.Color(opts.emissive) : new THREE.Color(0x000000),
    emissiveIntensity: opts.emissiveIntensity ?? 0,
    transparent: opts.transparent ?? false,
    opacity: opts.opacity ?? 1,
    wireframe: opts.wireframe ?? false
  });
}

/**
 * Construye un engranaje mecánico funcional con dientes definidos y agujero central.
 */
export function buildGearMesh(options = {}) {
  const teeth = options.teeth ?? 14;
  const outerRadius = options.outerRadius ?? 0.24;
  const rootRadius = options.rootRadius ?? 0.185;
  const holeRadius = options.holeRadius ?? 0.065;
  const depth = options.depth ?? 0.08;
  const color = options.color ?? 0x39ff88;
  const emissive = options.emissive ?? 0x124d29;
  const emissiveIntensity = options.emissiveIntensity ?? 0.35;

  const shape = new THREE.Shape();
  const step = (Math.PI * 2) / teeth;

  for (let i = 0; i < teeth; i++) {
    const a0 = i * step;
    const a1 = a0 + step * 0.2;
    const a2 = a0 + step * 0.32;
    const a3 = a0 + step * 0.68;
    const a4 = a0 + step * 0.8;

    const p0x = Math.cos(a0) * rootRadius;
    const p0y = Math.sin(a0) * rootRadius;
    if (i === 0) {
      shape.moveTo(p0x, p0y);
    } else {
      shape.lineTo(p0x, p0y);
    }
    shape.lineTo(Math.cos(a1) * rootRadius, Math.sin(a1) * rootRadius);
    shape.lineTo(Math.cos(a2) * outerRadius, Math.sin(a2) * outerRadius);
    shape.lineTo(Math.cos(a3) * outerRadius, Math.sin(a3) * outerRadius);
    shape.lineTo(Math.cos(a4) * rootRadius, Math.sin(a4) * rootRadius);
  }
  shape.closePath();

  if (holeRadius > 0.005) {
    const hole = new THREE.Path();
    hole.absarc(0, 0, holeRadius, 0, Math.PI * 2, true);
    shape.holes.push(hole);
  }

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.012,
    bevelSize: 0.01,
    bevelSegments: 1,
    curveSegments: 12
  });
  geo.center();

  const mesh = new THREE.Mesh(
    geo,
    mat(color, {
      roughness: 0.36,
      metalness: 0.25,
      emissive,
      emissiveIntensity
    })
  );
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

/**
 * Pieza mecánica original rota: engranaje con grieta y sector fracturado.
 */
export function createBrokenGear() {
  const group = new THREE.Group();
  group.name = 'EngranajeRoto';

  const mainGear = buildGearMesh({
    teeth: 14,
    outerRadius: 0.23,
    rootRadius: 0.18,
    holeRadius: 0.062,
    depth: 0.075,
    color: 0xe66a3c,
    emissive: 0x5c1d0a,
    emissiveIntensity: 0.3
  });
  group.add(mainGear);

  // Marca de fractura visible
  const crack = new THREE.Mesh(
    new THREE.BoxGeometry(0.03, 0.26, 0.11),
    mat(0x160b0a, { roughness: 0.9 })
  );
  crack.position.set(0.08, 0.04, 0.01);
  crack.rotation.z = -0.55;
  group.add(crack);

  // Fragmento desprendido
  const chip = new THREE.Mesh(
    new THREE.BoxGeometry(0.08, 0.08, 0.085),
    mat(0xd95326, { roughness: 0.5 })
  );
  chip.position.set(0.24, -0.06, 0.04);
  chip.rotation.set(0.3, 0.4, 0.8);
  group.add(chip);

  return group;
}

/**
 * Pieza terminada de reemplazo: engranaje funcional impreso en 3D.
 */
export function createReplacementGear() {
  const gear = buildGearMesh({
    teeth: 14,
    outerRadius: 0.23,
    rootRadius: 0.18,
    holeRadius: 0.062,
    depth: 0.075,
    color: 0x39ff88,
    emissive: 0x16a34a,
    emissiveIntensity: 0.45
  });
  gear.name = 'EngranajeReemplazo';
  return gear;
}

export function createHumanCharacter() {
  const root = new THREE.Group();
  root.name = 'HumanoODDLAB';

  const bodyRig = new THREE.Group();
  root.add(bodyRig);

  const jacketMat = mat(0x28314f, { roughness: 0.55, metalness: 0.15 });
  const trimMat = mat(0x3a86ff, { roughness: 0.45, emissive: 0x123266, emissiveIntensity: 0.25 });
  const skinMat = mat(0xf4be98, { roughness: 0.65 });
  const capMat = mat(0x1d70eb, { roughness: 0.5, metalness: 0.1 });
  const brimMat = mat(0x12499e, { roughness: 0.48 });
  const frameMat = mat(0x141824, { metalness: 0.65, roughness: 0.3 });
  const lensMat = mat(0x88f7ff, {
    emissive: 0x3a86ff,
    emissiveIntensity: 0.45,
    roughness: 0.15,
    metalness: 0.35
  });
  const pantsMat = mat(0x1d2338, { roughness: 0.7 });
  const shoeMat = mat(0x39ff88, { roughness: 0.4, emissive: 0x114d29, emissiveIntensity: 0.3 });

  // Torso
  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.74, 0.42), jacketMat);
  torso.position.set(0, 1.08, 0);
  torso.castShadow = true;
  torso.receiveShadow = true;
  bodyRig.add(torso);

  const chestBand = new THREE.Mesh(new THREE.BoxGeometry(0.71, 0.11, 0.44), trimMat);
  chestBand.position.set(0, 1.24, 0);
  bodyRig.add(chestBand);

  // Cabeza cuadrada marcada
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.86, 0.02);
  bodyRig.add(headGroup);

  const headMesh = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.7, 0.68), skinMat);
  headMesh.castShadow = true;
  headMesh.receiveShadow = true;
  headGroup.add(headMesh);

  // Gorra azul
  const capGroup = new THREE.Group();
  capGroup.position.set(0, 0.35, 0.02);
  headGroup.add(capGroup);

  const crown = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.24, 0.72), capMat);
  crown.castShadow = true;
  capGroup.add(crown);

  const brim = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.06, 0.38), brimMat);
  brim.position.set(0, -0.07, 0.46);
  brim.rotation.x = 0.1;
  capGroup.add(brim);

  // Anteojos cuadrados con marco y lentes
  const glassesGroup = new THREE.Group();
  glassesGroup.position.set(0, 0.05, 0.36);
  headGroup.add(glassesGroup);

  const lensL = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.18, 0.04), lensMat);
  lensL.position.set(-0.165, 0, 0);
  const lensR = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.18, 0.04), lensMat);
  lensR.position.set(0.165, 0, 0);

  const frameL = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.22, 0.06), frameMat);
  frameL.position.set(-0.165, 0, -0.01);
  const frameR = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.22, 0.06), frameMat);
  frameR.position.set(0.165, 0, -0.01);
  const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.05, 0.06), frameMat);
  bridge.position.set(0, 0.02, -0.01);

  glassesGroup.add(frameL, frameR, bridge, lensL, lensR);

  // Boca
  const mouthMesh = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.06, 0.05), frameMat);
  mouthMesh.position.set(0, -0.19, 0.35);
  headGroup.add(mouthMesh);

  // Brazos articulados
  const leftArmPivot = new THREE.Group();
  leftArmPivot.position.set(-0.45, 1.38, 0);
  bodyRig.add(leftArmPivot);
  const leftArm = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.56, 0.2), skinMat);
  leftArm.position.set(0, -0.25, 0);
  leftArm.castShadow = true;
  leftArmPivot.add(leftArm);

  const rightArmPivot = new THREE.Group();
  rightArmPivot.position.set(0.45, 1.38, 0);
  bodyRig.add(rightArmPivot);
  const rightArm = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.56, 0.2), skinMat);
  rightArm.position.set(0, -0.25, 0);
  rightArm.castShadow = true;
  rightArmPivot.add(rightArm);

  const handAnchor = new THREE.Object3D();
  handAnchor.position.set(0, -0.52, 0.08);
  rightArmPivot.add(handAnchor);

  // Piernas articuladas
  const leftLegPivot = new THREE.Group();
  leftLegPivot.position.set(-0.18, 0.72, 0);
  bodyRig.add(left
