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
  bodyRig.add(leftLegPivot);
  const leftLeg = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.56, 0.24), pantsMat);
  leftLeg.position.set(0, -0.28, 0);
  leftLeg.castShadow = true;
  const leftShoe = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.16, 0.38), shoeMat);
  leftShoe.position.set(0, -0.64, 0.06);
  leftShoe.castShadow = true;
  leftLegPivot.add(leftLeg, leftShoe);

  const rightLegPivot = new THREE.Group();
  rightLegPivot.position.set(0.18, 0.72, 0);
  bodyRig.add(rightLegPivot);
  const rightLeg = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.56, 0.24), pantsMat);
  rightLeg.position.set(0, -0.28, 0);
  rightLeg.castShadow = true;
  const rightShoe = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.16, 0.38), shoeMat);
  rightShoe.position.set(0, -0.64, 0.06);
  rightShoe.castShadow = true;
  rightLegPivot.add(rightLeg, rightShoe);

  return {
    type: 'human',
    root,
    bodyRig,
    headGroup,
    mouthMesh,
    leftArmPivot,
    rightArmPivot,
    leftLegPivot,
    rightLegPivot,
    handAnchor
  };
}

export function createRobotCharacter() {
  const root = new THREE.Group();
  root.name = 'RobotODDLAB';

  const bodyRig = new THREE.Group();
  root.add(bodyRig);

  const shellMat = mat(0x22d66e, {
    roughness: 0.35,
    metalness: 0.25,
    emissive: 0x0a4220,
    emissiveIntensity: 0.3
  });
  const chassisMat = mat(0x1b2136, { metalness: 0.65, roughness: 0.32 });
  const wheelMat = mat(0x2e3754, { metalness: 0.5, roughness: 0.45 });
  const screenMat = mat(0x070a12, { roughness: 0.15, metalness: 0.25 });
  const eyeMat = mat(0x39ff88, {
    emissive: 0x39ff88,
    emissiveIntensity: 1.5,
    roughness: 0.1
  });

  // Base con ruedas/deslizador visible
  const baseBox = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.18, 0.52), chassisMat);
  baseBox.position.set(0, 0.16, 0);
  baseBox.castShadow = true;
  bodyRig.add(baseBox);

  const wheelL = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.08, 12), wheelMat);
  wheelL.rotation.z = Math.PI / 2;
  wheelL.position.set(-0.34, 0.14, 0);
  const wheelR = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.08, 12), wheelMat);
  wheelR.rotation.z = Math.PI / 2;
  wheelR.position.set(0.34, 0.14, 0);
  bodyRig.add(wheelL, wheelR);

  // Torso compacto
  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.52, 0.44), shellMat);
  torso.position.set(0, 0.54, 0);
  torso.castShadow = true;
  bodyRig.add(torso);

  // Cabeza con pantalla facial
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.08, 0);
  bodyRig.add(headGroup);

  const headBox = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.52, 0.56), shellMat);
  headBox.castShadow = true;
  headGroup.add(headBox);

  const screen = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.38, 0.06), screenMat);
  screen.position.set(0, 0, 0.27);
  headGroup.add(screen);

  const eyeL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.11, 0.07), eyeMat);
  eyeL.position.set(-0.15, 0.04, 0.28);
  const eyeR = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.11, 0.07), eyeMat);
  eyeR.position.set(0.15, 0.04, 0.28);
  const mouthBar = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.04, 0.07), eyeMat);
  mouthBar.position.set(0, -0.09, 0.28);
  headGroup.add(eyeL, eyeR, mouthBar);

  // Antena
  const antStem = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.035, 0.36, 8), chassisMat);
  antStem.position.set(0, 0.42, 0);
  const antTip = new THREE.Mesh(new THREE.OctahedronGeometry(0.095, 0), eyeMat);
  antTip.position.set(0, 0.62, 0);
  headGroup.add(antStem, antTip);

  // Brazos articulados
  const leftArmPivot = new THREE.Group();
  leftArmPivot.position.set(-0.38, 0.68, 0.04);
  bodyRig.add(leftArmPivot);
  const leftArm = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.42, 0.14), chassisMat);
  leftArm.position.set(0, -0.18, 0.04);
  leftArm.castShadow = true;
  leftArmPivot.add(leftArm);

  const rightArmPivot = new THREE.Group();
  rightArmPivot.position.set(0.38, 0.68, 0.04);
  bodyRig.add(rightArmPivot);
  const rightArm = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.42, 0.14), chassisMat);
  rightArm.position.set(0, -0.18, 0.04);
  rightArm.castShadow = true;
  rightArmPivot.add(rightArm);

  const handAnchor = new THREE.Object3D();
  handAnchor.position.set(0, -0.38, 0.12);
  rightArmPivot.add(handAnchor);

  // Modelo holográfico 3D del engranaje
  const holoGroup = new THREE.Group();
  holoGroup.position.set(0, 1.85, 0.35);
  holoGroup.visible = false;
  const holoGear = buildGearMesh({
    teeth: 14,
    outerRadius: 0.24,
    rootRadius: 0.185,
    holeRadius: 0.065,
    depth: 0.07,
    color: 0x39ff88,
    emissive: 0x39ff88,
    emissiveIntensity: 0.9,
    wireframe: true
  });
  holoGroup.add(holoGear);
  root.add(holoGroup);

  return {
    type: 'robot',
    root,
    bodyRig,
    headGroup,
    eyeL,
    eyeR,
    mouthBar,
    antTip,
    leftArmPivot,
    rightArmPivot,
    handAnchor,
    holoGroup,
    holoGear
  };
}

export function animateCharacter(char, t, state = {}) {
  const action = state.action || 'idle';
  const speed = state.speed ?? 1;
  const phase = (state.phaseOffset ?? 0) + t * speed * 7.5;
  const jump = state.jumpImpulse ?? 0;
  const gesture = state.gestureImpulse ?? 0;
  const grab = Boolean(state.grabActive);
  const talking = Boolean(state.talking);

  char.bodyRig.position.set(0, 0, 0);
  char.bodyRig.rotation.set(0, 0, 0);
  char.headGroup.rotation.set(0, 0, 0);

  if (char.type === 'human') {
    if (action === 'run') {
      char.bodyRig.position.y = Math.abs(Math.sin(phase)) * 0.14;
      char.bodyRig.rotation.x = 0.2;
      char.bodyRig.rotation.z = Math.sin(phase) * 0.06;
      char.leftLegPivot.rotation.x = Math.sin(phase) * 0.95;
      char.rightLegPivot.rotation.x = -Math.sin(phase) * 0.95;
      char.leftArmPivot.rotation.x = -Math.sin(phase) * 0.85;
      char.rightArmPivot.rotation.x = Math.sin(phase) * 0.85;
      char.headGroup.rotation.z = -Math.sin(phase) * 0.07;
    } else if (action === 'walk') {
      char.bodyRig.position.y = Math.abs(Math.sin(phase * 0.65)) * 0.06;
      char.bodyRig.rotation.x = 0.05;
      char.leftLegPivot.rotation.x = Math.sin(phase * 0.65) * 0.55;
      char.rightLegPivot.rotation.x = -Math.sin(phase * 0.65) * 0.55;
      char.leftArmPivot.rotation.x = -Math.sin(phase * 0.65) * 0.45;
      char.rightArmPivot.rotation.x = Math.sin(phase * 0.65) * 0.45;
    } else if (action === 'search') {
      char.bodyRig.position.y = Math.abs(Math.sin(phase * 0.8)) * 0.07;
      char.bodyRig.rotation.x = 0.32;
      char.bodyRig.rotation.y = Math.sin(t * 4.2) * 0.4;
      char.leftLegPivot.rotation.x = Math.sin(phase * 0.8) * 0.5;
      char.rightLegPivot.rotation.x = -Math.sin(phase * 0.8) * 0.5;
      char.leftArmPivot.rotation.x = -0.65 + Math.sin(t * 8) * 0.35;
      char.rightArmPivot.rotation.x = -0.75 + Math.cos(t * 8) * 0.35;
      char.headGroup.rotation.x = -0.18;
    } else if (action === 'celebrate') {
      char.bodyRig.position.y = Math.abs(Math.sin(t * 10)) * 0.28;
      char.bodyRig.rotation.y = Math.sin(t * 7) * 0.3;
      char.leftArmPivot.rotation.x = -2.5 + Math.sin(t * 14) * 0.32;
      char.leftArmPivot.rotation.z = 0.45;
      char.rightArmPivot.rotation.x = -2.5 - Math.sin(t * 14) * 0.32;
      char.rightArmPivot.rotation.z = -0.45;
      char.leftLegPivot.rotation.x = Math.sin(t * 10) * 0.42;
      char.rightLegPivot.rotation.x = -Math.sin(t * 10) * 0.42;
      char.headGroup.rotation.x = -0.2;
    } else if (action === 'fall') {
      char.bodyRig.rotation.x = 0.5;
      char.bodyRig.rotation.z = Math.sin(t * 12) * 0.22;
      char.leftArmPivot.rotation.x = -1.7;
      char.rightArmPivot.rotation.x = -1.7;
      char.leftLegPivot.rotation.x = -0.45;
      char.rightLegPivot.rotation.x = 0.35;
    } else {
      char.bodyRig.position.y = Math.sin(t * 3.2) * 0.03;
      char.leftLegPivot.rotation.x = 0;
      char.rightLegPivot.rotation.x = 0;
      char.leftArmPivot.rotation.x = -0.5 + Math.sin(t * 4.5) * 0.16;
      char.rightArmPivot.rotation.x = -0.6 + Math.cos(t * 4.5) * 0.16;
    }

    if (jump > 0.001) {
      const arc = Math.sin(Math.min(1, jump) * Math.PI);
      char.bodyRig.position.y += arc * 0.7;
      char.leftLegPivot.rotation.x -= arc * 0.45;
      char.rightLegPivot.rotation.x += arc * 0.4;
    }

    if (gesture > 0.001) {
      const gWave = Math.sin(gesture * Math.PI);
      char.leftArmPivot.rotation.x -= gWave * 1.3;
      char.rightArmPivot.rotation.x -= gWave * 1.3;
      char.headGroup.rotation.y += Math.sin(t * 16) * gWave * 0.32;
    }

    if (grab) {
      char.rightArmPivot.rotation.x = -1.35;
      char.rightArmPivot.rotation.z = -0.15;
    }

    if (char.mouthMesh) {
      const sy = talking ? 0.65 + Math.abs(Math.sin(t * 18)) * 1.7 : 0.65;
      char.mouthMesh.scale.set(1, sy, 1);
    }
  } else if (char.type === 'robot') {
    char.bodyRig.position.y = Math.sin(t * 5) * 0.04;

    if (action === 'slide') {
      char.bodyRig.rotation.x = 0.2;
      char.bodyRig.rotation.z = Math.sin(t * 9) * 0.1;
      char.leftArmPivot.rotation.x = -0.45;
      char.rightArmPivot.rotation.x = -0.95;
      char.headGroup.rotation.y = Math.sin(t * 4) * 0.22;
    } else if (action === 'hologram') {
      char.rightArmPivot.rotation.x = -1.75;
      char.leftArmPivot.rotation.x = -0.75;
      char.headGroup.rotation.x = -0.22;
      char.headGroup.rotation.y = Math.sin(t * 3) * 0.2;
    } else if (action === 'install') {
      char.rightArmPivot.rotation.x = -1.25 + Math.sin(t * 12) * 0.35;
      char.leftArmPivot.rotation.x = -0.95 + Math.cos(t * 12) * 0.25;
      char.headGroup.rotation.x = 0.16;
    } else if (action === 'disbelief') {
      char.leftArmPivot.rotation.x = -0.35;
      char.leftArmPivot.rotation.z = 0.45;
      char.rightArmPivot.rotation.x = -0.35;
      char.rightArmPivot.rotation.z = -0.45;
      char.headGroup.rotation.z = Math.sin(t * 5) * 0.22;
      char.headGroup.rotation.x = -0.12;
    } else {
      char.leftArmPivot.rotation.x = Math.sin(t * 3.5) * 0.18;
      char.rightArmPivot.rotation.x = -Math.sin(t * 3.5) * 0.18;
      char.headGroup.rotation.y = Math.sin(t * 2.2) * 0.18;
    }

    if (jump > 0.001) {
      const arc = Math.sin(Math.min(1, jump) * Math.PI);
      char.bodyRig.position.y += arc * 0.8;
      char.bodyRig.rotation.z += arc * 0.35;
    }

    if (gesture > 0.001) {
      const gWave = Math.sin(gesture * Math.PI);
      char.rightArmPivot.rotation.x -= gWave * 1.25;
      char.headGroup.rotation.z += Math.sin(t * 15) * gWave * 0.28;
    }

    if (grab) {
      char.rightArmPivot.rotation.x = -1.45;
    }

    if (char.antTip) {
      char.antTip.rotation.y = t * 4;
      const pulse = talking ? 1.2 + Math.sin(t * 22) * 0.32 : 1 + Math.sin(t * 6) * 0.14;
      char.antTip.scale.setScalar(pulse);
    }

    if (char.holoGroup && char.holoGroup.visible) {
      char.holoGear.rotation.y = t * 2.5;
      char.holoGear.rotation.x = Math.sin(t * 2) * 0.35;
      char.holoGroup.position.y = 1.9 + Math.sin(t * 4) * 0.07;
    }
  }
}
