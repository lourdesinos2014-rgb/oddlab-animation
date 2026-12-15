import * as THREE from 'three';

function makeMat(color, opts = {}) {
  return new THREE.MeshStandardMaterial({
    color,
    roughness: opts.roughness ?? 0.7,
    metalness: opts.metalness ?? 0.2,
    flatShading: true,
    emissive: opts.emissive ? new THREE.Color(opts.emissive) : new THREE.Color(0x000000),
    emissiveIntensity: opts.emissiveIntensity ?? 0
  });
}

/**
 * Construye el escenario 3D editable del taller nocturno ODDLAB.
 */
export function buildWorkshopStage(scene) {
  const stageGroup = new THREE.Group();
  stageGroup.name = 'TallerODDLAB';
  scene.add(stageGroup);

  // Piso técnico nocturno con rejilla
  const floor = new THREE.Mesh(
    new THREE.BoxGeometry(16, 0.4, 18),
    makeMat(0x0c0a1a, { roughness: 0.8, metalness: 0.25 })
  );
  floor.position.set(0, -0.2, -2);
  floor.receiveShadow = true;
  stageGroup.add(floor);

  const grid = new THREE.GridHelper(16, 16, 0x39ff88, 0x2b1d54);
  grid.position.set(0, 0.005, -2);
  stageGroup.add(grid);

  // Paredes traseras y laterales bajas para mantener cámara limpia
  const backWall = new THREE.Mesh(
    new THREE.BoxGeometry(16, 6, 0.4),
    makeMat(0x120e26, { roughness: 0.85, metalness: 0.15 })
  );
  backWall.position.set(0, 2.8, -8.5);
  backWall.receiveShadow = true;
  stageGroup.add(backWall);

  // Tiras de neón arquitectónico (violeta, azul y verde)
  const neonViolet = new THREE.Mesh(
    new THREE.BoxGeometry(12, 0.08, 0.08),
    makeMat(0x9d4edd, { emissive: 0x9d4edd, emissiveIntensity: 1.8 })
  );
  neonViolet.position.set(0, 4.2, -8.25);

  const neonBlue = new THREE.Mesh(
    new THREE.BoxGeometry(0.08, 3.6, 0.08),
    makeMat(0x3a86ff, { emissive: 0x3a86ff, emissiveIntensity: 1.7 })
  );
  neonBlue.position.set(-5.2, 2.0, -8.25);

  const neonGreen = new THREE.Mesh(
    new THREE.BoxGeometry(0.08, 3.6, 0.08),
    makeMat(0x39ff88, { emissive: 0x39ff88, emissiveIntensity: 1.8 })
  );
  neonGreen.position.set(5.2, 2.0, -8.25);

  stageGroup.add(neonViolet, neonBlue, neonGreen);

  // Máquina principal de trabajo
  const machineGroup = new THREE.Group();
  machineGroup.position.set(-1.1, 0, -2.6);
  stageGroup.add(machineGroup);

  const machineBase = new THREE.Mesh(
    new THREE.BoxGeometry(1.7, 1.05, 1.2),
    makeMat(0x1f243b, { metalness: 0.55, roughness: 0.4 })
  );
  machineBase.position.set(0, 0.525, 0);
  machineBase.castShadow = true;
  machineBase.receiveShadow = true;
  machineGroup.add(machineBase);

  const machineTop = new THREE.Mesh(
    new THREE.BoxGeometry(1.4, 0.55, 0.95),
    makeMat(0x2b3252, { metalness: 0.5, roughness: 0.45 })
  );
  machineTop.position.set(0, 1.32, 0);
  machineTop.castShadow = true;
  machineGroup.add(machineTop);

  const statusLedMat = makeMat(0x39ff88, {
    emissive: 0x39ff88,
    emissiveIntensity: 1.6
  });
  const statusLed = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.12, 0.08), statusLedMat);
  statusLed.position.set(0.45, 0.85, 0.62);
  machineGroup.add(statusLed);

  // Impresora 3D ODDLAB a la derecha
  const printerGroup = new THREE.Group();
  printerGroup.position.set(2.4, 0, -3.2);
  stageGroup.add(printerGroup);

  const frameMat = makeMat(0x171a2b, { metalness: 0.7, roughness: 0.3 });
  const postL = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.75, 0.12), frameMat);
  postL.position.set(-0.55, 0.875, 0);
  const postR = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.75, 0.12), frameMat);
  postR.position.set(0.55, 0.875, 0);
  const topBar = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.12, 0.14), frameMat);
  topBar.position.set(0, 1.72, 0);
  const bed = new THREE.Mesh(
    new THREE.BoxGeometry(1.0, 0.12, 1.0),
    makeMat(0x282e4a, { metalness: 0.4, roughness: 0.5 })
  );
  bed.position.set(0, 0.55, 0);
  printerGroup.add(postL, postR, topBar, bed);

  const nozzleHead = new THREE.Mesh(
    new THREE.BoxGeometry(0.26, 0.22, 0.26),
    makeMat(0x39ff88, { emissive: 0x39ff88, emissiveIntensity: 0.8 })
  );
  nozzleHead.position.set(0, 1.35, 0);
  printerGroup.add(nozzleHead);

  const printedPart = new THREE.Mesh(
    new THREE.CylinderGeometry(0.16, 0.18, 0.16, 8),
    makeMat(0x39ff88, { emissive: 0x22c55e, emissiveIntensity: 0.9 })
  );
  printedPart.position.set(0, 0.68, 0);
  printedPart.scale.set(1, 0.1, 1);
  printerGroup.add(printedPart);

  // Cajonera editable donde busca el humano
  const drawerCabinet = new THREE.Group();
  drawerCabinet.position.set(-3.4, 0, -1.2);
  stageGroup.add(drawerCabinet);

  const cabinetBody = new THREE.Mesh(
    new THREE.BoxGeometry(1.1, 1.15, 0.85),
    makeMat(0x1b1f33, { roughness: 0.65, metalness: 0.3 })
  );
  cabinetBody.position.set(0, 0.575, 0);
  cabinetBody.castShadow = true;
  drawerCabinet.add(cabinetBody);

  const topDrawer = new THREE.Mesh(
    new THREE.BoxGeometry(0.96, 0.28, 0.12),
    makeMat(0x3a86ff, { roughness: 0.45, metalness: 0.35 })
  );
  topDrawer.position.set(0, 0.9, 0.44);
  drawerCabinet.add(topDrawer);

  // Iluminación temática: violeta, azul y verde
  const ambientLight = new THREE.AmbientLight(0x2b2454, 1.1);
  stageGroup.add(ambientLight);

  const violetLight = new THREE.PointLight(0x9d4edd, 2.2, 16, 1.2);
  violetLight.position.set(-3.2, 3.6, 1.5);
  violetLight.castShadow = true;
  stageGroup.add(violetLight);

  const blueLight = new THREE.PointLight(0x3a86ff, 2.0, 16, 1.2);
  blueLight.position.set(3.2, 3.4, 2.0);
  stageGroup.add(blueLight);

  const greenLight = new THREE.PointLight(0x39ff88, 2.4, 14, 1.2);
  greenLight.position.set(0.5, 2.6, -1.8);
  stageGroup.add(greenLight);

  return {
    stageGroup,
    machineGroup,
    machineTop,
    statusLed,
    statusLedMat,
    printerGroup,
    nozzleHead,
    printedPart,
    drawerCabinet,
    topDrawer,
    lights: {
      violet: violetLight,
      blue: blueLight,
      green: greenLight
    }
  };
}

/**
 * Episodio de 30 segundos: "LA PIEZA IMPOSIBLE"
 * 7 escenas encadenadas con acción continua, humor y diálogos.
 */
export const EPISODE_SCENES = [
  {
    id: 'esc-1',
    label: '1. Taller',
    start: 0.0,
    end: 4.5,
    camera: {
      pos: [0.2, 2.1, 5.4],
      lookAt: [-0.8, 1.2, -2.0],
      shake: 0.015
    }
  },
  {
    id: 'esc-2',
    label: '2. ¡Pum!',
    start: 4.5,
    end: 9.0,
    camera: {
      pos: [-0.6, 1.85, 4.4],
      lookAt: [-0.5, 1.25, -2.0],
      shake: 0.09
    }
  },
  {
    id: 'esc-3',
    label: '3. Búsqueda',
    start: 9.0,
    end: 13.5,
    camera: {
      pos: [-1.5, 2.2, 5.8],
      lookAt: [-1.8, 1.0, -1.5],
      shake: 0.04
    }
  },
  {
    id: 'esc-4',
    label: '4. Atrapa',
    start: 13.5,
    end: 18.0,
    camera: {
      pos: [0.4, 1.75, 4.8],
      lookAt: [0.3, 1.15, -1.5],
      shake: 0.05
    }
  },
  {
    id: 'esc-5',
    label: '5. Impresión 3D',
    start: 18.0,
    end: 22.5,
    camera: {
      pos: [1.6, 2.1, 4.6],
      lookAt: [1.8, 1.1, -2.6],
      shake: 0.025
    }
  },
  {
    id: 'esc-6',
    label: '6. Instalación',
    start: 22.5,
    end: 26.5,
    camera: {
      pos: [-0.3, 1.9, 4.5],
      lookAt: [-0.7, 1.2, -2.2],
      shake: 0.03
    }
  },
  {
    id: 'esc-7',
    label: '7. Cierre',
    start: 26.5,
    end: 30.0,
    camera: {
      pos: [0.0, 2.0, 5.2],
      lookAt: [-0.2, 1.25, -2.0],
      shake: 0.02
    }
  }
];

export const EPISODE_DIALOGUES = [
  {
    start: 2.2,
    end: 4.4,
    speaker: 'HUMANO',
    side: 'human',
    text: '¡Dale, máquina! ¡No me falles justo ahora!'
  },
  {
    start: 6.4,
    end: 8.8,
    speaker: 'HUMANO',
    side: 'human',
    text: '¡No puede ser! ¡No consigo esta pieza!'
  },
  {
    start: 14.8,
    end: 17.5,
    speaker: 'ROBOT',
    side: 'robot',
    text: 'Dejá de buscar. La fabricamos.'
  },
  {
    start: 24.5,
    end: 26.5,
    speaker: 'HUMANO',
    side: 'human',
    text: '¿Todo este quilombo por una piecita?'
  },
  {
    start: 27.2,
    end: 29.8,
    speaker: 'ROBOT',
    side: 'robot',
    text: 'Bienvenido a ODDLAB.'
  }
];

export function getSceneAtTime(time) {
  const clamped = Math.max(0, Math.min(29.999, time));
  for (let i = 0; i < EPISODE_SCENES.length; i++) {
    const sc = EPISODE_SCENES[i];
    if (clamped >= sc.start && clamped < sc.end) {
      return { scene: sc, index: i };
    }
  }
  return {
    scene: EPISODE_SCENES[EPISODE_SCENES.length - 1],
    index: EPISODE_SCENES.length - 1
  };
}

export function getDialogueAtTime(time) {
  return EPISODE_DIALOGUES.find((d) => time >= d.start && time <= d.end) || null;
}

/**
 * Actualiza toda la coreografía del episodio de 30s para un instante `t`.
 */
export function evaluateEpisodeFrame(t, rigs, stage, triggers) {
  const { human, robot, part } = rigs;
  const { scene: activeScene } = getSceneAtTime(t);

  // Valores por defecto
  robot.root.visible = true;
  robot.holoGroup.visible = false;
  part.visible = true;
  stage.topDrawer.position.z = 0.44;
  stage.printedPart.scale.set(1, 0.1, 1);

  let humanState = {
    action: 'idle',
    speed: 1,
    phaseOffset: 0,
    jumpImpulse: triggers.humanJump,
    gestureImpulse: triggers.humanGesture,
    grabActive: false,
    talking: false
  };

  let robotState = {
    action: 'slide',
    speed: 1,
    phaseOffset: 1.5,
    jumpImpulse: triggers.robotJump,
    gestureImpulse: triggers.robotGesture,
    grabActive: false,
    talking: false
  };

  const dlg = getDialogueAtTime(t);
  if (dlg) {
    if (dlg.side === 'human') humanState.talking = true;
    if (dlg.side === 'robot') robotState.talking = true;
  }

  if (t < 4.5) {
    // Escena 1: Trabajando con la máquina, intentando encenderla
    human.root.position.set(-0.95, 0, -1.25);
    human.root.rotation.y = Math.PI + Math.sin(t * 2.5) * 0.12;
    humanState.action = 'walk';
    humanState.speed = 0.65;

    robot.root.visible = false;
    part.position.set(-1.1, 1.62, -2.55);
    stage.statusLedMat.color.setHex(0x39ff88);
    stage.statusLedMat.emissive.setHex(0x39ff88);
  } else if (t < 9.0) {
    // Escena 2: ¡Pum! Sale disparada la pieza y la máquina falla
    const localT = t - 4.5;
    human.root.position.set(-0.95 + Math.sin(localT * 8) * 0.25, 0, -1.25);
    human.root.rotation.y = Math.PI + Math.cos(localT * 10) * 0.35;
    humanState.action = localT < 1.2 ? 'fall' : 'run';
    humanState.speed = 1.4;
    humanState.gestureImpulse = Math.max(humanState.gestureImpulse, localT > 1.2 ? 0.8 : 0.3);

    // Pieza volando en arco
    const flight = Math.min(1, localT / 2.2);
    part.position.set(
      -1.1 + flight * 2.8,
      1.6 + Math.sin(flight * Math.PI) * 1.45 - flight * 0.6,
      -2.55 + flight * 2.3
    );
    part.rotation.set(t * 14, t * 18, t * 9);

    // Máquina apagada / parpadeo rojo
    const blink = Math.sin(t * 24) > 0;
    stage.statusLedMat.color.setHex(blink ? 0xff4d6d : 0x3a86ff);
    stage.statusLedMat.emissive.setHex(blink ? 0xff4d6d : 0x3a86ff);
    stage.machineTop.rotation.z = Math.sin(t * 28) * 0.04;
    robot.root.visible = false;
  } else if (t < 13.5) {
    // Escena 3: Humano corre desesperado y revisa cajones
    const localT = t - 9.0;
    const xPos = -3.1 + Math.sin(localT * 2.2) * 1.8;
    const zPos = -0.5 + Math.cos(localT * 2.2) * 0.8;
    human.root.position.set(xPos, 0, zPos);
    human.root.rotation.y = Math.atan2(Math.cos(localT * 2.2) * 1.8, -Math.sin(localT * 2.2) * 0.8);
    humanState.action = localT % 2.2 > 1.3 ? 'search' : 'run';
    humanState.speed = 1.55;

    // Cajón abre y cierra mientras busca
    stage.topDrawer.position.z = 0.44 + Math.abs(Math.sin(localT * 3.5)) * 0.35;

    // Pieza sigue rebotando por el piso
    part.position.set(1.2, 0.22 + Math.abs(Math.sin(localT * 5)) * 0.25, 0.2);
    part.rotation.y = t * 6;
    robot.root.visible = false;
  } else if (t < 18.0) {
    // Escena 4: Robot entra deslizándose, esquiva/atrapa la pieza y proyecta holograma 3D
    const localT = t - 13.5;
    const slideX = THREE.MathUtils.lerp(4.2, 0.35, Math.min(1, localT / 1.4));
    robot.root.position.set(slideX, 0, -0.8);
    robot.root.rotation.y = -0.35;

    if (localT < 1.8) {
      robotState.action = 'slide';
      robotState.speed = 1.5;
      part.position.set(
        THREE.MathUtils.lerp(1.6, 0.55, Math.min(1, localT / 1.5)),
        0.7 + Math.sin(Math.min(1, localT / 1.5) * Math.PI) * 0.7,
        -0.5
      );
    } else {
      robotState.action = 'hologram';
      robotState.grabActive = true;
      robot.holoGroup.visible = true;
      robot.holoGroup.position.set(robot.root.position.x, 1.95, robot.root.position.z + 0.35);
      part.position.set(robot.root.position.x + 0.35, 1.05, robot.root.position.z + 0.35);
    }

    // Humano corre hacia el centro sorprendido
    human.root.position.set(THREE.MathUtils.lerp(-2.2, -1.35, Math.min(1, localT / 2)), 0, 0.3);
    human.root.rotation.y = 0.7;
    humanState.action = localT < 1.2 ? 'run' : 'idle';
    humanState.gestureImpulse = Math.max(humanState.gestureImpulse, localT > 1.2 ? 0.7 : 0);
  } else if (t < 22.5) {
    // Escena 5: Impresora 3D ODDLAB fabricando el repuesto
    const localT = t - 18.0;
    const progress = Math.min(1, localT / 4.2);

    robot.root.position.set(1.25, 0, -2.2);
    robot.root.rotation.y = -0.6;
    robotState.action = 'slide';
    robotState.speed = 0.7;

    human.root.position.set(0.35, 0, -1.65);
    human.root.rotation.y = -0.5;
    humanState.action = 'idle';
    humanState.gestureImpulse = Math.max(humanState.gestureImpulse, 0.35);

    // Cabezal de impresora 3D se mueve y la pieza crece
    stage.nozzleHead.position.x = Math.sin(localT * 12) * 0.32;
    stage.nozzleHead.position.z = Math.cos(localT * 9) * 0.25;
    stage.nozzleHead.position.y = 0.82 + progress * 0.35;
    stage.printedPart.scale.set(1, Math.max(0.1, progress * 1.4), 1);

    part.position.set(2.4, 0.85 + progress * 0.2, -3.2);
    part.rotation.y = t * 5;
  } else if (t < 26.5) {
    // Escena 6: El robot instala la pieza en la máquina
    const localT = t - 22.5;
    const installP = Math.min(1, localT / 2.6);

    robot.root.position.set(THREE.MathUtils.lerp(1.25, -0.35, installP), 0, -1.65);
    robot.root.rotation.y = -2.2;
    robotState.action = 'install';
    robotState.grabActive = installP < 0.85;

    human.root.position.set(-1.45, 0, -1.15);
    human.root.rotation.y = 2.5;
    humanState.action = 'walk';
    humanState.speed = 0.6;

    part.position.set(
      THREE.MathUtils.lerp(2.4, -1.1, installP),
      THREE.MathUtils.lerp(1.0, 1.58, installP),
      THREE.MathUtils.lerp(-3.2, -2.5, installP)
    );
    part.rotation.z = t * 8;

    if (installP > 0.8) {
      stage.statusLedMat.color.setHex(0x39ff88);
      stage.statusLedMat.emissive.setHex(0x39ff88);
      stage.machineTop.rotation.z = 0;
    }
  } else {
    // Escena 7: La máquina funciona, el humano celebra y el robot hace gesto de incredulidad
    const localT = t - 26.5;
    human.root.position.set(-1.1, 0, -0.85);
    human.root.rotation.y = 2.85;
    humanState.action = 'celebrate';
    humanState.speed = 1.3;

    robot.root.position.set(0.35, 0, -1.1);
    robot.root.rotation.y = -2.65;
    robotState.action = 'disbelief';

    part.position.set(-1.1, 1.62, -2.55);
    part.rotation.y = t * 4;

    stage.statusLedMat.color.setHex(0x39ff88);
    stage.statusLedMat.emissive.setHex(0x39ff88);
    stage.machineTop.position.y = 1.32 + Math.abs(Math.sin(t * 16)) * 0.03;
  }

  return {
    activeScene,
    humanState,
    robotState
  };
}
