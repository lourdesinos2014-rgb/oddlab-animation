import * as THREE from 'three';

function flatMat(color, opts = {}) {
  return new THREE.MeshStandardMaterial({
    color,
    roughness: opts.roughness ?? 0.65,
    metalness: opts.metalness ?? 0.15,
    flatShading: true,
    emissive: opts.emissive ? new THREE.Color(opts.emissive) : new THREE.Color(0x000000),
    emissiveIntensity: opts.emissiveIntensity ?? 0,
    transparent: opts.transparent ?? false,
    opacity: opts.opacity ?? 1
  });
}

export function createHumanCharacter() {
  const root = new THREE.Group();
  root.name = 'HumanoODDLAB';

  const bodyRig = new THREE.Group();
  root.add(bodyRig);

  const torsoMat = flatMat(0x222638, { roughness: 0.6 });
  const hoodieAccentMat = flatMat(0x3a86ff, { roughness: 0.5 });
  const skinMat = flatMat(0xf0b892, { roughness: 0.7 });
  const capMat = flatMat(0x1d6fe8, { roughness: 0.55 });
  const capBrimMat = flatMat(0x134ca3, { roughness: 0.5 });
  const frameMat = flatMat(0x11131c, { metalness: 0.6, roughness: 0.3 });
  const lensMat = flatMat(0x7cf4ff, {
    emissive: 0x3a86ff,
    emissiveIntensity: 0.35,
    roughness: 0.15,
    metalness: 0.4
  });
  const pantsMat = flatMat(0x171a29, { roughness: 0.75 });
  const shoeMat = flatMat(0x39ff88, { roughness: 0.45, emissive: 0x104d28, emissiveIntensity: 0.25 });

  // Torso low-poly
  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.74, 0.42), torsoMat);
  torso.position.set(0, 1.08, 0);
  torso.castShadow = true;
  bodyRig.add(torso);

  const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.1, 0.45), hoodieAccentMat);
  stripe.position.set(0, 1.25, 0);
  bodyRig.add(stripe);

  // Cabeza cuadrada expresiva
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.86, 0.02);
  bodyRig.add(headGroup);

  const headMesh = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.68, 0.66), skinMat);
  headMesh.castShadow = true;
  headGroup.add(headMesh);

  // Gorra azul
  const capGroup = new THREE.Group();
  capGroup.position.set(0, 0.34, 0.02);
  headGroup.add(capGroup);

  const capCrown = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.24, 0.7), capMat);
  capCrown.castShadow = true;
  capGroup.add(capCrown);

  const capBrim = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.06, 0.36), capBrimMat);
  capBrim.position.set(0, -0.07, 0.44);
  capBrim.rotation.x = 0.12;
  capGroup.add(capBrim);

  // Anteojos cuadrados
  const glassesGroup = new THREE.Group();
  glassesGroup.position.set(0, 0.05, 0.35);
  headGroup.add(glassesGroup);

  const leftLens = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.18, 0.05), lensMat);
  leftLens.position.set(-0.16, 0, 0);
  const rightLens = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.18, 0.05), lensMat);
  rightLens.position.set(0.16, 0, 0);

  const leftFrame = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.22, 0.06), frameMat);
  leftFrame.position.set(-0.16, 0, -0.01);
  const rightFrame = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.22, 0.06), frameMat);
  rightFrame.position.set(0.16, 0, -0.01);
  const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.05, 0.06), frameMat);
  bridge.position.set(0, 0.02, -0.01);

  glassesGroup.add(leftFrame, rightFrame, bridge, leftLens, rightLens);

  // Boca expresiva
  const mouthMesh = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.06, 0.05), frameMat);
  mouthMesh.position.set(0, -0.18, 0.34);
  headGroup.add(mouthMesh);

  // Brazos pivoteables
  const leftArmPivot = new THREE.Group();
  leftArmPivot.position.set(-0.44, 1.38, 0);
  bodyRig.add(leftArmPivot);

  const leftArm = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.56, 0.2), skinMat);
  leftArm.position.set(0, -0.25, 0);
  leftArm.castShadow = true;
  leftArmPivot.add(leftArm);

  const rightArmPivot = new THREE.Group();
  rightArmPivot.position.set(0.44, 1.38, 0);
  bodyRig.add(rightArmPivot);

  const rightArm = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.56, 0.2), skinMat);
  rightArm.position.set(0, -0.25, 0);
  rightArm.castShadow = true;
  rightArmPivot.add(rightArm);

  const handAnchor = new THREE.Object3D();
  handAnchor.position.set(0, -0.52, 0.06);
  rightArmPivot.add(handAnchor);

  // Piernas pivoteables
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

  const greenShellMat = flatMat(0x1ec966, {
    roughness: 0.38,
    metalness: 0.25,
    emissive: 0x093b1e,
    emissiveIntensity: 0.25
  });
  const darkChassisMat = flatMat(0x141724, { metalness: 0.65, roughness: 0.35 });
  const screenMat = flatMat(0x05070d, { roughness: 0.15, metalness: 0.2 });
  const eyeMat = flatMat(0x39ff88, {
    emissive: 0x39ff88,
    emissiveIntensity: 1.4,
    roughness: 0.1
  });
  const holoMat = new THREE.MeshBasicMaterial({
    color: 0x39ff88,
    wireframe: true,
    transparent: true,
    opacity: 0.85
  });

  // Cuerpo compacto con base deslizante/ruedas
  const chassis = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.52, 0.46), greenShellMat);
  chassis.position.set(0, 0.58, 0);
  chassis.castShadow = true;
  bodyRig.add(chassis);

  const hoverSkid = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.16, 0.52), darkChassisMat);
  hoverSkid.position.set(0, 0.22, 0);
  hoverSkid.castShadow = true;
  bodyRig.add(hoverSkid);

  // Cabeza con pantalla negra facial
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.12, 0);
  bodyRig.add(headGroup);

  const headShell = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.52, 0.56), greenShellMat);
  headShell.castShadow = true;
  headGroup.add(headShell);

  const faceScreen = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.38, 0.06), screenMat);
  faceScreen.position.set(0, 0, 0.27);
  headGroup.add(faceScreen);

  const leftEye = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.11, 0.07), eyeMat);
  leftEye.position.set(-0.15, 0.03, 0.28);
  const rightEye = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.11, 0.07), eyeMat);
  rightEye.position.set(0.15, 0.03, 0.28);
  const smileBar = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.04, 0.07), eyeMat);
  smileBar.position.set(0, -0.09, 0.28);
  headGroup.add(leftEye, rightEye, smileBar);

  // Antena
  const antennaStem = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.035, 0.36, 6), darkChassisMat);
  antennaStem.position.set(0, 0.42, 0);
  const antennaTip = new THREE.Mesh(new THREE.OctahedronGeometry(0.09, 0), eyeMat);
  antennaTip.position.set(0, 0.62, 0);
  headGroup.add(antennaStem, antennaTip);

  // Brazos articulados
  const leftArmPivot = new THREE.Group();
  leftArmPivot.position.set(-0.38, 0.72, 0.04);
  bodyRig.add(leftArmPivot);
  const leftArm = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.42, 0.14), darkChassisMat);
  leftArm.position.set(0, -0.18, 0.05);
  leftArmPivot.add(leftArm);

  const rightArmPivot = new THREE.Group();
  rightArmPivot.position.set(0.38, 0.72, 0.04);
  bodyRig.add(rightArmPivot);
  const rightArm = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.42, 0.14), darkChassisMat);
  rightArm.position.set(0, -0.18, 0.05);
  rightArmPivot.add(rightArm);

  const handAnchor = new THREE.Object3D();
  handAnchor.position.set(0, -0.38, 0.12);
  rightArmPivot.add(handAnchor);

  // Proyector holográfico 3D sobre la cabeza/frente
  const holoGroup = new THREE.Group();
  holoGroup.position.set(0, 1.85, 0.35);
  holoGroup.visible = false;
  const holoCore = new THREE.Mesh(new THREE.TorusKnotGeometry(0.24, 0.07, 48, 8, 2, 3), holoMat);
  holoGroup.add(holoCore);
  root.add(holoGroup);

  return {
    type: 'robot',
    root,
    bodyRig,
    headGroup,
    leftEye,
    rightEye,
    smileBar,
    antennaTip,
    leftArmPivot,
    rightArmPivot,
    handAnchor,
    holoGroup,
    holoCore
  };
}

export function createPartProp() {
  const mesh = new THREE.Mesh(
    new THREE.TorusKnotGeometry(0.13, 0.045, 36, 6, 2, 3),
    flatMat(0x39ff88, {
      emissive: 0x16a34a,
      emissiveIntensity: 0.7,
      metalness: 0.5,
      roughness: 0.25
    })
  );
  mesh.castShadow = true;
  mesh.name = 'PiezaImposible';
  return mesh;
}

/**
 * Aplica poses y animaciones procedurales por tiempo continuo.
 * state: { action, speed, phaseOffset, jumpImpulse, gestureImpulse, grabActive, talking }
 */
export function animateCharacter(char, t, state = {}) {
  const action = state.action || 'idle';
  const speed = state.speed ?? 1;
  const phase = (state.phaseOffset ?? 0) + t * speed * 7.5;
  const jump = state.jumpImpulse ?? 0;
  const gesture = state.gestureImpulse ?? 0;
  const grab = Boolean(state.grabActive);
  const talking = Boolean(state.talking);

  // Reset base transformaciones internas
  char.bodyRig.position.set(0, 0, 0);
  char.bodyRig.rotation.set(0, 0, 0);
  char.headGroup.rotation.set(0, 0, 0);

  if (char.type === 'human') {
    if (action === 'run') {
      char.bodyRig.position.y = Math.abs(Math.sin(phase)) * 0.14;
      char.bodyRig.rotation.x = 0.22;
      char.bodyRig.rotation.z = Math.sin(phase) * 0.06;
      char.leftLegPivot.rotation.x = Math.sin(phase) * 0.95;
      char.rightLegPivot.rotation.x = -Math.sin(phase) * 0.95;
      char.leftArmPivot.rotation.x = -Math.sin(phase) * 0.85;
      char.rightArmPivot.rotation.x = Math.sin(phase) * 0.85;
      char.headGroup.rotation.z = -Math.sin(phase) * 0.08;
    } else if (action === 'walk') {
      char.bodyRig.position.y = Math.abs(Math.sin(phase * 0.65)) * 0.06;
      char.bodyRig.rotation.x = 0.06;
      char.leftLegPivot.rotation.x = Math.sin(phase * 0.65) * 0.55;
      char.rightLegPivot.rotation.x = -Math.sin(phase * 0.65) * 0.55;
      char.leftArmPivot.rotation.x = -Math.sin(phase * 0.65) * 0.45;
      char.rightArmPivot.rotation.x = Math.sin(phase * 0.65) * 0.45;
    } else if (action === 'search') {
      char.bodyRig.position.y = Math.abs(Math.sin(phase * 0.8)) * 0.07;
      char.bodyRig.rotation.x = 0.35;
      char.bodyRig.rotation.y = Math.sin(t * 4.2) * 0.45;
      char.leftLegPivot.rotation.x = Math.sin(phase * 0.8) * 0.5;
      char.rightLegPivot.rotation.x = -Math.sin(phase * 0.8) * 0.5;
      char.leftArmPivot.rotation.x = -0.6 + Math.sin(t * 8) * 0.35;
      char.rightArmPivot.rotation.x = -0.7 + Math.cos(t * 8) * 0.35;
      char.headGroup.rotation.x = -0.2;
    } else if (action === 'celebrate') {
      char.bodyRig.position.y = Math.abs(Math.sin(t * 10)) * 0.32;
      char.bodyRig.rotation.y = Math.sin(t * 7) * 0.35;
      char.leftArmPivot.rotation.x = -2.5 + Math.sin(t * 14) * 0.35;
      char.leftArmPivot.rotation.z = 0.45;
      char.rightArmPivot.rotation.x = -2.5 - Math.sin(t * 14) * 0.35;
      char.rightArmPivot.rotation.z = -0.45;
      char.leftLegPivot.rotation.x = Math.sin(t * 10) * 0.45;
      char.rightLegPivot.rotation.x = -Math.sin(t * 10) * 0.45;
      char.headGroup.rotation.x = -0.22;
    } else if (action === 'fall') {
      char.bodyRig.rotation.x = 0.55;
      char.bodyRig.rotation.z = Math.sin(t * 12) * 0.25;
      char.leftArmPivot.rotation.x = -1.8;
      char.rightArmPivot.rotation.x = -1.8;
      char.leftLegPivot.rotation.x = -0.5;
      char.rightLegPivot.rotation.x = 0.4;
    } else {
      // Idle / trabajo con gesticulación
      char.bodyRig.position.y = Math.sin(t * 3.2) * 0.03;
      char.leftLegPivot.rotation.x = 0;
      char.rightLegPivot.rotation.x = 0;
      char.leftArmPivot.rotation.x = -0.45 + Math.sin(t * 4.5) * 0.14;
      char.rightArmPivot.rotation.x = -0.55 + Math.cos(t * 4.5) * 0.14;
    }

    // Impulso de salto o caída
    if (jump > 0.001) {
      const arc = Math.sin(Math.min(1, jump) * Math.PI);
      char.bodyRig.position.y += arc * 0.75;
      char.leftLegPivot.rotation.x -= arc * 0.5;
      char.rightLegPivot.rotation.x += arc * 0.4;
    }

    // Gesticulación / agarre
    if (gesture > 0.001) {
      const gWave = Math.sin(gesture * Math.PI);
      char.leftArmPivot.rotation.x -= gWave * 1.4;
      char.rightArmPivot.rotation.x -= gWave * 1.4;
      char.headGroup.rotation.y += Math.sin(t * 16) * gWave * 0.35;
    }

    if (grab) {
      char.rightArmPivot.rotation.x = -1.35;
      char.rightArmPivot.rotation.z = -0.15;
    }

    // Boca animada cuando habla
    if (char.mouthMesh) {
      const mouthScaleY = talking ? 0.6 + Math.abs(Math.sin(t * 18)) * 1.8 : 0.6;
      char.mouthMesh.scale.set(1, mouthScaleY, 1);
    }
  } else if (char.type === 'robot') {
    // Flotación/deslizamiento suave
    char.bodyRig.position.y = Math.sin(t * 5) * 0.05;

    if (action === 'slide') {
      char.bodyRig.rotation.x = 0.24;
      char.bodyRig.rotation.z = Math.sin(t * 9) * 0.12;
      char.leftArmPivot.rotation.x = -0.4;
      char.rightArmPivot.rotation.x = -0.9;
      char.headGroup.rotation.y = Math.sin(t * 4) * 0.25;
    } else if (action === 'hologram') {
      char.rightArmPivot.rotation.x = -1.75;
      char.leftArmPivot.rotation.x = -0.7;
      char.headGroup.rotation.x = -0.25;
      char.headGroup.rotation.y = Math.sin(t * 3) * 0.2;
    } else if (action === 'install') {
      char.rightArmPivot.rotation.x = -1.2 + Math.sin(t * 12) * 0.35;
      char.leftArmPivot.rotation.x = -0.9 + Math.cos(t * 12) * 0.25;
      char.headGroup.rotation.x = 0.18;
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
      char.bodyRig.position.y += arc * 0.85;
      char.bodyRig.rotation.z += arc * 0.4;
    }

    if (gesture > 0.001) {
      const gWave = Math.sin(gesture * Math.PI);
      char.rightArmPivot.rotation.x -= gWave * 1.3;
      char.headGroup.rotation.z += Math.sin(t * 15) * gWave * 0.3;
    }

    if (grab) {
      char.rightArmPivot.rotation.x = -1.5;
    }

    if (char.antennaTip) {
      char.antennaTip.rotation.y = t * 4;
      const pulse = talking ? 1.2 + Math.sin(t * 22) * 0.35 : 1 + Math.sin(t * 6) * 0.15;
      char.antennaTip.scale.setScalar(pulse);
    }

    if (char.holoGroup && char.holoGroup.visible) {
      char.holoCore.rotation.y = t * 2.6;
      char.holoCore.rotation.x = t * 1.4;
      char.holoGroup.position.y = 1.9 + Math.sin(t * 4) * 0.08;
    }
  }
}
