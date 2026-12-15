import * as THREE from 'three';
import { buildGearMesh } from './characters.js';

function makeMat(color, opts = {}) {
  return new THREE.MeshStandardMaterial({
    color,
    roughness: opts.roughness ?? 0.6,
    metalness: opts.metalness ?? 0.22,
    flatShading: true,
    emissive: opts.emissive ? new THREE.Color(opts.emissive) : new THREE.Color(0x000000),
    emissiveIntensity: opts.emissiveIntensity ?? 0,
    transparent: opts.transparent ?? false,
    opacity: opts.opacity ?? 1
  });
}

/**
 * Construye una impresora 3D detallada inspirada en una Creality Ender 3
 * con componentes separados, movimiento real de cabezal/cama y crecimiento capa a capa.
 */
function buildEnderStylePrinter(opts = {}) {
  const scale = opts.scale ?? 1.0;
  const spoolColor = opts.spoolColor ?? 0x39ff88;

  const root = new THREE.Group();
  root.scale.setScalar(scale);

  const extrusionMat = makeMat(0x283044, { metalness: 0.72, roughness: 0.32 });
  const bracketMat = makeMat(0x181d2b, { metalness: 0.65, roughness: 0.38 });
  const bedMat = makeMat(0x2c344d, { metalness: 0.45, roughness: 0.45 });
  const surfaceMat = makeMat(0x131722, { roughness: 0.75, metalness: 0.2 });
  const motorMat = makeMat(0x3a435e, { metalness: 0.6, roughness: 0.4 });
  const nozzleMat = makeMat(0xf5b727, { metalness: 0.85, roughness: 0.22 });
  const filamentMat = makeMat(spoolColor, {
    emissive: spoolColor,
    emissiveIntensity: 0.45,
    roughness: 0.35,
    metalness: 0.15
  });

  // 1. Base de perfiles de aluminio
  const baseLeft = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 1.32), extrusionMat);
  baseLeft.position.set(-0.56, 0.04, 0);
  baseLeft.castShadow = true;
  baseLeft.receiveShadow = true;

  const baseRight = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 1.32), extrusionMat);
  baseRight.position.set(0.56, 0.04, 0);
  baseRight.castShadow = true;
  baseRight.receiveShadow = true;

  const baseFront = new THREE.Mesh(new THREE.BoxGeometry(1.04, 0.08, 0.08), extrusionMat);
  baseFront.position.set(0, 0.04, 0.62);
  baseFront.castShadow = true;

  const baseBack = new THREE.Mesh(new THREE.BoxGeometry(1.04, 0.08, 0.08), extrusionMat);
  baseBack.position.set(0, 0.04, -0.62);
  baseBack.castShadow = true;

  const psuBox = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.28, 0.46), bracketMat);
  psuBox.position.set(-0.74, 0.18, -0.15);
  psuBox.castShadow = true;

  root.add(baseLeft, baseRight, baseFront, baseBack, psuBox);

  // 2. Pórtico vertical (columnas Z + travesaño superior)
  const postL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.56, 0.08), extrusionMat);
  postL.position.set(-0.56, 0.84, -0.22);
  postL.castShadow = true;

  const postR = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.56, 0.08), extrusionMat);
  postR.position.set(0.56, 0.84, -0.22);
  postR.castShadow = true;

  const topBeam = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.08, 0.08), extrusionMat);
  topBeam.position.set(0, 1.62, -0.22);
  topBeam.castShadow = true;

  const cornerL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 0.14), bracketMat);
  cornerL.position.set(-0.56, 0.12, -0.22);
  const cornerR = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 0.14), bracketMat);
  cornerR.position.set(0.56, 0.12, -0.22);

  root.add(postL, postR, topBeam, cornerL, cornerR);

  // 3. Motores paso a paso y soportes
  const zMotorL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 0.14), motorMat);
  zMotorL.position.set(-0.56, 0.25, -0.1);
  const zMotorR = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 0.14), motorMat);
  zMotorR.position.set(0.56, 0.25, -0.1);
  const xMotor = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.15, 0.15), motorMat);
  xMotor.position.set(-0.62, 1.15, -0.12);
  root.add(zMotorL, zMotorR, xMotor);

  // 4. Bobina de filamento y guía de filamento
  const spoolGroup = new THREE.Group();
  spoolGroup.position.set(-0.76, 1.46, -0.28);
  spoolGroup.rotation.z = Math.PI / 2;

  const flangeA = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.025, 16), bracketMat);
  flangeA.position.y = -0.09;
  const flangeB = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.025, 16), bracketMat);
  flangeB.position.y = 0.09;
  const spoolRoll = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.16, 16), filamentMat);
  spoolGroup.add(flangeA, flangeB, spoolRoll);
  root.add(spoolGroup);

  const filamentTube = new THREE.Mesh(
    new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.68, 1.46, -0.22),
        new THREE.Vector3(-0.42, 1.54, -0.08),
        new THREE.Vector3(-0.1, 1.25, 0.04)
      ]),
      12,
      0.012,
      6,
      false
    ),
    filamentMat
  );
  root.add(filamentTube);

  // 5. Cama de impresión móvil en eje Y
  const bedGroup = new THREE.Group();
  bedGroup.position.set(0, 0.44, 0.05);
  root.add(bedGroup);

  const carriage = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.04, 0.76), bracketMat);
  const heatBed = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.04, 0.84), bedMat);
  heatBed.position.y = 0.05;
  heatBed.castShadow = true;
  heatBed.receiveShadow = true;
  const buildPlate = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.02, 0.8), surfaceMat);
  buildPlate.position.y = 0.075;
  bedGroup.add(carriage, heatBed, buildPlate);

  // Contenedor de capas impresas progresivamente sobre la cama
  const layersGroup = new THREE.Group();
  layersGroup.position.set(0, 0.085, 0);
  bedGroup.add(layersGroup);

  const layerCount = 14;
  const layers = [];
  for (let i = 0; i < layerCount; i++) {
    const layerGear = buildGearMesh({
      teeth: 14,
      outerRadius: 0.23,
      rootRadius: 0.18,
      holeRadius: 0.062,
      depth: 0.008,
      color: spoolColor,
      emissive: spoolColor,
      emissiveIntensity: 0.35
    });
    layerGear.position.set(0, i * 0.0085 + 0.004, 0);
    layerGear.visible = false;
    layersGroup.add(layerGear);
    layers.push(layerGear);
  }

  // 6. Eje X y cabezal de impresión con boquilla
  const xGantryGroup = new THREE.Group();
  xGantryGroup.position.set(0, 1.05, -0.1);
  root.add(xGantryGroup);

  const xRail = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.065, 0.065), extrusionMat);
  xRail.castShadow = true;
  xGantryGroup.add(xRail);

  const toolHead = new THREE.Group();
  toolHead.position.set(0, -0.02, 0.09);
  xGantryGroup.add(toolHead);

  const shroud = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.28, 0.22), bracketMat);
  shroud.position.set(0, 0.02, 0);
  shroud.castShadow = true;

  const fanRing = new THREE.Mesh(
    new THREE.BoxGeometry(0.18, 0.18, 0.05),
    makeMat(0x3a86ff, { emissive: 0x1d4ed8, emissiveIntensity: 0.6 })
  );
  fanRing.position.set(0, 0.04, 0.12);

  const heatBlock = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.08, 0.12), motorMat);
  heatBlock.position.set(0, -0.14, 0.02);

  const nozzle = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.09, 8), nozzleMat);
  nozzle.rotation.x = Math.PI;
  nozzle.position.set(0, -0.21, 0.02);

  toolHead.add(shroud, fanRing, heatBlock, nozzle);

  return {
    root,
    bedGroup,
    xGantryGroup,
    toolHead,
    nozzle,
    layers,
    spoolGroup,
    filamentMat
  };
}

/**
 * Construye el taller tecnológico completo con piso industrial, paredes, ventanas,
 * techo, mesas, estanterías con bobinas, herramientas, computadoras y 3 impresoras 3D.
 */
export function buildWorkshopStage(scene) {
  const stageGroup = new THREE.Group();
  stageGroup.name = 'TallerTecnologicoODDLAB';
  scene.add(stageGroup);

  const floorMat = makeMat(0x1f2538, { roughness: 0.72, metalness: 0.28 });
  const wallMat = makeMat(0x282f47, { roughness: 0.82, metalness: 0.15 });
  const ceilingMat = makeMat(0x191e2e, { roughness: 0.88, metalness: 0.2 });
  const tableMat = makeMat(0x3a435c, { roughness: 0.58, metalness: 0.25 });
  const legMat = makeMat(0x171b29, { roughness: 0.65, metalness: 0.6 });
  const shelfMat = makeMat(0x22293d, { roughness: 0.6, metalness: 0.5 });

  // Piso industrial y grilla visible
  const floor = new THREE.Mesh(new THREE.BoxGeometry(18, 0.4, 18), floorMat);
  floor.position.set(0, -0.2, -1);
  floor.receiveShadow = true;
  stageGroup.add(floor);

  const grid = new THREE.GridHelper(18, 18, 0x39ff88, 0x3f4c73);
  grid.position.set(0, 0.006, -1);
  stageGroup.add(grid);

  // Paredes y techo
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(18, 7.5, 0.4), wallMat);
  backWall.position.set(0, 3.6, -9.2);
  backWall.receiveShadow = true;

  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.4, 7.5, 18), wallMat);
  leftWall.position.set(-8.8, 3.6, -1);
  leftWall.receiveShadow = true;

  const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.4, 7.5, 18), wallMat);
  rightWall.position.set(8.8, 3.6, -1);
  rightWall.receiveShadow = true;

  const ceiling = new THREE.Mesh(new THREE.BoxGeometry(18, 0.4, 18), ceilingMat);
  ceiling.position.set(0, 7.2, -1);

  stageGroup.add(backWall, leftWall, rightWall, ceiling);

  // Ventanas industriales iluminadas en pared trasera y lateral
  const windowGlassMat = makeMat(0x5da9ff, {
    emissive: 0x3a86ff,
    emissiveIntensity: 0.75,
    roughness: 0.2,
    metalness: 0.1
  });
  const frameBarMat = makeMat(0x141824, { metalness: 0.7, roughness: 0.35 });

  [-3.8, 3.8].forEach((wx) => {
    const win = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.8, 0.12), windowGlassMat);
    win.position.set(wx, 4.1, -8.96);
    const barH = new THREE.Mesh(new THREE.BoxGeometry(2.46, 0.08, 0.16), frameBarMat);
    barH.position.set(wx, 4.1, -8.94);
    const barV = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.86, 0.16), frameBarMat);
    barV.position.set(wx, 4.1, -8.94);
    stageGroup.add(win, barH, barV);
  });

  // Tiras de acento ODDLAB (violeta, azul, verde)
  const stripViolet = new THREE.Mesh(
    new THREE.BoxGeometry(15, 0.1, 0.1),
    makeMat(0x9d4edd, { emissive: 0x9d4edd, emissiveIntensity: 1.5 })
  );
  stripViolet.position.set(0, 5.6, -8.92);

  const stripGreen = new THREE.Mesh(
    new THREE.BoxGeometry(15, 0.08, 0.08),
    makeMat(0x39ff88, { emissive: 0x39ff88, emissiveIntensity: 1.4 })
  );
  stripGreen.position.set(0, 2.5, -8.92);

  stageGroup.add(stripViolet, stripGreen);

  // Mesa de trabajo principal (izquierda/centro) donde se arma el mecanismo y ocurre la falla
  const workBench = new THREE.Group();
  workBench.position.set(-1.6, 0, -2.5);
  stageGroup.add(workBench);

  const benchTop = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.12, 1.35), tableMat);
  benchTop.position.set(0, 0.92, 0);
  benchTop.castShadow = true;
  benchTop.receiveShadow = true;
  workBench.add(benchTop);

  [
    [-1.1, 0.46, -0.55],
    [1.1, 0.46, -0.55],
    [-1.1, 0.46, 0.55],
    [1.1, 0.46, 0.55]
  ].forEach(([lx, ly, lz]) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.92, 0.12), legMat);
    leg.position.set(lx, ly, lz);
    leg.castShadow = true;
    workBench.add(leg);
  });

  // Mecanismo con engranaje visible sobre la mesa de trabajo
  const mechanismGroup = new THREE.Group();
  mechanismGroup.position.set(-0.2, 0.98, 0);
  workBench.add(mechanismGroup);

  const mechHousing = new THREE.Mesh(
    new THREE.BoxGeometry(0.95, 0.55, 0.72),
    makeMat(0x303954, { metalness: 0.65, roughness: 0.35 })
  );
  mechHousing.position.set(0, 0.275, 0);
  mechHousing.castShadow = true;
  mechHousing.receiveShadow = true;
  mechanismGroup.add(mechHousing);

  const mechStatusLedMat = makeMat(0x39ff88, { emissive: 0x39ff88, emissiveIntensity: 1.5 });
  const mechStatusLed = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.08, 0.06), mechStatusLedMat);
  mechStatusLed.position.set(0.28, 0.42, 0.37);
  mechanismGroup.add(mechStatusLed);

  const driveGear = buildGearMesh({
    teeth: 12,
    outerRadius: 0.18,
    rootRadius: 0.14,
    holeRadius: 0.045,
    depth: 0.06,
    color: 0x3a86ff,
    emissive: 0x173a78,
    emissiveIntensity: 0.35
  });
  driveGear.position.set(-0.18, 0.34, 0.38);
  mechanismGroup.add(driveGear);

  // Cajón deslizable en la mesa
  const drawer = new THREE.Mesh(
    new THREE.BoxGeometry(0.9, 0.16, 0.1),
    makeMat(0x4c587a, { metalness: 0.45, roughness: 0.45 })
  );
  drawer.position.set(-0.55, 0.78, 0.65);
  workBench.add(drawer);

  // Herramientas y componentes mecánicos sobre la mesa
  const wrench = new THREE.Mesh(
    new THREE.BoxGeometry(0.36, 0.04, 0.07),
    makeMat(0x9aa5c4, { metalness: 0.8, roughness: 0.25 })
  );
  wrench.position.set(0.75, 1.0, 0.25);
  wrench.rotation.y = 0.4;
  workBench.add(wrench);

  const caliper = new THREE.Mesh(
    new THREE.BoxGeometry(0.28, 0.03, 0.09),
    makeMat(0x9d4edd, { metalness: 0.5, roughness: 0.4 })
  );
  caliper.position.set(0.68, 0.995, -0.25);
  caliper.rotation.y = -0.3;
  workBench.add(caliper);

  // Estación de computadora y monitor a la derecha
  const pcDesk = new THREE.Group();
  pcDesk.position.set(3.8, 0, -4.4);
  pcDesk.rotation.y = -0.35;
  stageGroup.add(pcDesk);

  const pcTop = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.1, 1.0), tableMat);
  pcTop.position.set(0, 0.88, 0);
  pcTop.castShadow = true;
  pcDesk.add(pcTop);

  [
    [-0.85, 0.44, -0.4],
    [0.85, 0.44, -0.4],
    [-0.85, 0.44, 0.4],
    [0.85, 0.44, 0.4]
  ].forEach(([lx, ly, lz]) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.88, 0.1), legMat);
    leg.position.set(lx, ly, lz);
    pcDesk.add(leg);
  });

  const monitorStand = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.36, 0.14), legMat);
  monitorStand.position.set(0, 1.1, -0.15);
  const monitorBezel = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.68, 0.07), legMat);
  monitorBezel.position.set(0, 1.45, -0.15);
  const screenGlowMat = makeMat(0x3a86ff, {
    emissive: 0x39ff88,
    emissiveIntensity: 0.7,
    roughness: 0.2
  });
  const monitorScreen = new THREE.Mesh(new THREE.BoxGeometry(1.03, 0.56, 0.02), screenGlowMat);
  monitorScreen.position.set(0, 1.45, -0.11);

  const tower = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.56, 0.52), legMat);
  tower.position.set(0.68, 1.21, 0.05);
  pcDesk.add(monitorStand, monitorBezel, monitorScreen, tower);

  // Estantería con bobinas de filamento en la pared trasera
  const shelfGroup = new THREE.Group();
  shelfGroup.position.set(-4.8, 0, -7.8);
  stageGroup.add(shelfGroup);

  [-0.95, 0.95].forEach((sx) => {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.1, 3.2, 0.65), shelfMat);
    post.position.set(sx, 1.6, 0);
    post.castShadow = true;
    shelfGroup.add(post);
  });

  const spoolColors = [0x39ff88, 0x3a86ff, 0x9d4edd, 0xff9f1c, 0x48cae4];
  [1.0, 2.0, 2.95].forEach((sy, idx) => {
    const plank = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.08, 0.7), shelfMat);
    plank.position.set(0, sy, 0);
    plank.castShadow = true;
    plank.receiveShadow = true;
    shelfGroup.add(plank);

    for (let c = 0; c < 3; c++) {
      const col = spoolColors[(idx + c) % spoolColors.length];
      const spool = new THREE.Mesh(
        new THREE.CylinderGeometry(0.2, 0.2, 0.14, 12),
        makeMat(col, { emissive: col, emissiveIntensity: 0.35, roughness: 0.4 })
      );
      spool.rotation.x = Math.PI / 2;
      spool.position.set(-0.55 + c * 0.55, sy + 0.24, 0.04);
      spool.castShadow = true;
      shelfGroup.add(spool);
    }
  });

  // Mesa de impresión 3D con 3 impresoras 3D visibles (principal estilo Ender 3 + 2 secundarias)
  const printerTable = new THREE.Group();
  printerTable.position.set(1.65, 0, -2.55);
  stageGroup.add(printerTable);

  const pTableTop = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.12, 1.55), tableMat);
  pTableTop.position.set(0, 0.85, 0);
  pTableTop.castShadow = true;
  pTableTop.receiveShadow = true;
  printerTable.add(pTableTop);

  [
    [-1.9, 0.425, -0.62],
    [1.9, 0.425, -0.62],
    [-1.9, 0.425, 0.62],
    [1.9, 0.425, 0.62]
  ].forEach(([lx, ly, lz]) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.85, 0.12), legMat);
    leg.position.set(lx, ly, lz);
    leg.castShadow = true;
    printerTable.add(leg);
  });

  // Impresora principal (Ender 3 style) al frente/centro de la mesa
  const mainPrinter = buildEnderStylePrinter({ scale: 1.05, spoolColor: 0x39ff88 });
  mainPrinter.root.position.set(-0.25, 0.91, 0.12);
  mainPrinter.root.rotation.y = -0.35;
  printerTable.add(mainPrinter.root);

  // Segunda impresora 3D a la derecha
  const secondPrinter = buildEnderStylePrinter({ scale: 0.78, spoolColor: 0x3a86ff });
  secondPrinter.root.position.set(1.25, 0.91, -0.25);
  secondPrinter.root.rotation.y = -0.45;
  printerTable.add(secondPrinter.root);

  // Tercera impresora 3D a la izquierda
  const thirdPrinter = buildEnderStylePrinter({ scale: 0.78, spoolColor: 0x9d4edd });
  thirdPrinter.root.position.set(-1.55, 0.91, -0.25);
  thirdPrinter.root.rotation.y = 0.25;
  printerTable.add(thirdPrinter.root);

  // Iluminación completa: ambiental, violeta, azul, verde y luz de trabajo
  const hemiLight = new THREE.HemisphereLight(0x88aaff, 0x261d42, 1.35);
  stageGroup.add(hemiLight);

  const ambientLight = new THREE.AmbientLight(0x49427a, 0.95);
  stageGroup.add(ambientLight);

  const keyWorkLight = new THREE.DirectionalLight(0xeef6ff, 1.85);
  keyWorkLight.position.set(2.5, 6.5, 4.5);
  keyWorkLight.castShadow = true;
  keyWorkLight.shadow.mapSize.set(1024, 1024);
  keyWorkLight.shadow.camera.near = 1;
  keyWorkLight.shadow.camera.far = 22;
  keyWorkLight.shadow.camera.left = -8;
  keyWorkLight.shadow.camera.right = 8;
  keyWorkLight.shadow.camera.top = 8;
  keyWorkLight.shadow.camera.bottom = -8;
  stageGroup.add(keyWorkLight);

  const violetLight = new THREE.PointLight(0x9d4edd, 2.8, 18, 1.1);
  violetLight.position.set(-4.2, 3.8, 1.5);
  stageGroup.add(violetLight);

  const blueLight = new THREE.PointLight(0x3a86ff, 2.6, 18, 1.1);
  blueLight.position.set(3.8, 3.6, 2.0);
  stageGroup.add(blueLight);

  const greenLight = new THREE.PointLight(0x39ff88, 2.6, 16, 1.1);
  greenLight.position.set(1.2, 2.7, -0.8);
  stageGroup.add(greenLight);

  return {
    stageGroup,
    workBench,
    mechanismGroup,
    mechStatusLedMat,
    driveGear,
    drawer,
    printerTable,
    mainPrinter,
    secondPrinter,
    thirdPrinter,
    screenGlowMat,
    lights: {
      violet: violetLight,
      blue: blueLight,
      green: greenLight,
      work: keyWorkLight
    }
  };
}

/**
 * Episodio de 30 segundos: "LA PIEZA IMPOSIBLE"
 * 7 escenas encadenadas con cámara dinámica, mecánica real y diálogos.
 */
export const EPISODE_SCENES = [
  {
    id: 'esc-1',
    label: '1. Falla',
    start: 0.0,
    end: 4.5,
    camera: {
      pos: [-0.8, 2.15, 2.4],
      lookAt: [-1.75, 1.25, -2.5],
      shake: 0.015
    }
  },
  {
    id: 'esc-2',
    label: '2. Pieza Rota',
    start: 4.5,
    end: 9.0,
    camera: {
      pos: [-0.9, 1.9, 1.6],
      lookAt: [-1.4, 1.15, -2.2],
      shake: 0.075
    }
  },
  {
    id: 'esc-3',
    label: '3. Búsqueda',
    start: 9.0,
    end: 13.5,
    camera: {
      pos: [-1.8, 2.35, 3.2],
      lookAt: [-2.1, 1.1, -2.2],
      shake: 0.03
    }
  },
  {
    id: 'esc-4',
    label: '4. Holograma',
    start: 13.5,
    end: 18.0,
    camera: {
      pos: [0.3, 2.05, 2.9],
      lookAt: [0.4, 1.35, -2.2],
      shake: 0.025
    }
  },
  {
    id: 'esc-5',
    label: '5. Impresión 3D',
    start: 18.0,
    end: 22.8,
    camera: {
      pos: [1.15, 2.0, 0.35],
      lookAt: [1.4, 1.45, -2.4],
      shake: 0.015
    }
  },
  {
    id: 'esc-6',
    label: '6. Instalación',
    start: 22.8,
    end: 26.6,
    camera: {
      pos: [-0.6, 2.1, 1.8],
      lookAt: [-1.5, 1.25, -2.4],
      shake: 0.02
    }
  },
  {
    id: 'esc-7',
    label: '7. Cierre',
    start: 26.6,
    end: 30.0,
    camera: {
      pos: [-0.2, 2.35, 3.6],
      lookAt: [-0.2, 1.35, -2.5],
      shake: 0.015
    }
  }
];

export const EPISODE_DIALOGUES = [
  {
    start: 2.0,
    end: 4.3,
    speaker: 'HUMANO',
    side: 'human',
    text: '¡Dale, mecanismo! ¡No te claves justo ahora!'
  },
  {
    start: 6.2,
    end: 8.8,
    speaker: 'HUMANO',
    side: 'human',
    text: '¡No puede ser! ¡Se rompió el engranaje y no consigo este repuesto!'
  },
  {
    start: 14.6,
    end: 17.6,
    speaker: 'ROBOT',
    side: 'robot',
    text: 'Dejá de buscar. Escaneamos el engranaje y lo fabricamos.'
  },
  {
    start: 24.4,
    end: 26.5,
    speaker: 'HUMANO',
    side: 'human',
    text: '¿Todo este quilombo por un engranaje?'
  },
  {
    start: 27.1,
    end: 29.8,
    speaker: 'ROBOT',
    side: 'robot',
    text: 'Engranaje listo. Bienvenido a ODDLAB.'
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
 * Actualiza toda la mecánica de impresoras, engranajes, personajes y cámara para `t`.
 */
export function evaluateEpisodeFrame(t, rigs, stage, triggers) {
  const { human, robot, brokenGear, finishedGear } = rigs;
  const { scene: activeScene } = getSceneAtTime(t);

  // Estados base
  robot.root.visible = true;
  robot.holoGroup.visible = false;
  brokenGear.visible = true;
  finishedGear.visible = false;
  stage.drawer.position.z = 0.65;

  // Progreso de impresión capa a capa (más visible entre 18.0s y 22.8s, pero coherente en todo el timeline)
  const printProgress =
    t < 18.0 ? 0 : t < 22.8 ? Math.min(1, (t - 18.0) / 4.4) : 1;

  const updatePrinterMechanics = (printer, localTime, progress, active) => {
    const totalLayers = printer.layers.length;
    const visibleLayers = Math.floor(progress * totalLayers);

    for (let i = 0; i < totalLayers; i++) {
      printer.layers[i].visible = i < visibleLayers;
    }

    const currentLayerHeight = visibleLayers * 0.0085;
    if (active && progress > 0 && progress < 1) {
      // Movimiento en X e Y del cabezal y la cama
      const xMove = Math.sin(localTime * 11) * 0.22;
      const yMove = Math.cos(localTime * 8) * 0.2;
      printer.toolHead.position.x = xMove;
      printer.bedGroup.position.z = 0.05 + yMove;
      printer.xGantryGroup.position.y = 0.54 + currentLayerHeight + 0.22;
    } else if (progress >= 1) {
      printer.toolHead.position.x = 0.35;
      printer.bedGroup.position.z = 0.05;
      printer.xGantryGroup.position.y = 0.54 + totalLayers * 0.0085 + 0.24;
    } else {
      printer.toolHead.position.x = Math.sin(localTime * 2) * 0.08;
      printer.bedGroup.position.z = 0.05;
      printer.xGantryGroup.position.y = 0.95;
    }
  };

  updatePrinterMechanics(stage.mainPrinter, t, printProgress, t >= 18.0 && t <= 22.8);
  updatePrinterMechanics(stage.secondPrinter, t + 1.3, 0.45, false);
  updatePrinterMechanics(stage.thirdPrinter, t + 2.7, 0.75, false);

  // Engranaje motriz del mecanismo en mesa
  const machineRunning = t < 4.5 || t >= 25.6;
  if (machineRunning) {
    stage.driveGear.rotation.z -= 0.08;
    stage.mechStatusLedMat.color.setHex(0x39ff88);
    stage.mechStatusLedMat.emissive.setHex(0x39ff88);
  } else {
    const blink = Math.sin(t * 22) > 0;
    stage.mechStatusLedMat.color.setHex(blink ? 0xff4d6d : 0x3a86ff);
    stage.mechStatusLedMat.emissive.setHex(blink ? 0xff4d6d : 0x3a86ff);
  }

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

  let camPosOverride = null;
  let camLookOverride = null;

  if (t < 4.5) {
    // Escena 1: Trabajando en el mecanismo y accionando el interruptor
    human.root.position.set(-1.55, 0, -1.15);
    human.root.rotation.y = Math.PI + Math.sin(t * 2.2) * 0.14;
    humanState.action = 'walk';
    humanState.speed = 0.65;
    humanState.gestureImpulse = Math.max(humanState.gestureImpulse, t > 2.0 ? 0.55 : 0);

    robot.root.visible = false;
    brokenGear.position.set(-1.8, 1.32, -2.12);
    brokenGear.rotation.set(0, 0, t * 3);
  } else if (t < 9.0) {
    // Escena 2: Sale disparado el engranaje roto y el mecanismo se detiene
    const localT = t - 4.5;
    human.root.position.set(-1.55 + Math.sin(localT * 7) * 0.22, 0, -1.15);
    human.root.rotation.y = Math.PI + Math.cos(localT * 9) * 0.3;
    humanState.action = localT < 1.0 ? 'fall' : 'run';
    humanState.speed = 1.35;
    humanState.gestureImpulse = Math.max(humanState.gestureImpulse, 0.75);

    const flight = Math.min(1, localT / 1.8);
    brokenGear.position.set(
      THREE.MathUtils.lerp(-1.8, -0.45, flight),
      1.32 + Math.sin(flight * Math.PI) * 0.65 - flight * 0.32,
      THREE.MathUtils.lerp(-2.12, -1.75, flight)
    );
    brokenGear.rotation.set(localT * 9, localT * 12, localT * 7);

    camPosOverride = [
      THREE.MathUtils.lerp(-0.9, -0.2, flight),
      1.85,
      THREE.MathUtils.lerp(1.6, 1.15, flight)
    ];
    camLookOverride = [brokenGear.position.x, brokenGear.position.y, brokenGear.position.z];
    robot.root.visible = false;
  } else if (t < 13.5) {
    // Escena 3: Humano corre revisando el cajón y la mesa
    const localT = t - 9.0;
    const xPos = -2.7 + Math.sin(localT * 2.1) * 1.15;
    const zPos = -0.85 + Math.cos(localT * 2.1) * 0.45;
    human.root.position.set(xPos, 0, zPos);
    human.root.rotation.y = Math.atan2(Math.cos(localT * 2.1) * 1.15, -Math.sin(localT * 2.1) * 0.45);
    humanState.action = localT % 2.2 > 1.25 ? 'search' : 'run';
    humanState.speed = 1.5;

    stage.drawer.position.z = 0.65 + Math.abs(Math.sin(localT * 3.5)) * 0.32;
    brokenGear.position.set(-0.45, 1.02, -1.75);
    brokenGear.rotation.set(Math.PI / 2, localT * 2, 0);
    robot.root.visible = false;
  } else if (t < 18.0) {
    // Escena 4: Robot entra deslizándose, recoge el engranaje roto y proyecta holograma 3D
    const localT = t - 13.5;
    const slideX = THREE.MathUtils.lerp(2.4, 0.35, Math.min(1, localT / 1.3));
    robot.root.position.set(slideX, 0, -1.05);
    robot.root.rotation.y = -0.35;

    if (localT < 1.6) {
      robotState.action = 'slide';
      robotState.speed = 1.45;
      brokenGear.position.set(
        THREE.MathUtils.lerp(-0.45, 0.65, Math.min(1, localT / 1.4)),
        1.0 + Math.sin(Math.min(1, localT / 1.4) * Math.PI) * 0.35,
        -1.2
      );
    } else {
      robotState.action = 'hologram';
      robotState.grabActive = true;
      robot.holoGroup.visible = true;
      robot.holoGroup.position.set(robot.root.position.x, 1.92, robot.root.position.z + 0.35);
      brokenGear.position.set(robot.root.position.x + 0.35, 0.98, robot.root.position.z + 0.38);
    }

    human.root.position.set(-1.35, 0, -0.75);
    human.root.rotation.y = 0.65;
    humanState.action = 'idle';
    humanState.gestureImpulse = Math.max(humanState.gestureImpulse, 0.55);
  } else if (t < 22.8) {
    // Escena 5: Impresora 3D principal (Ender 3) imprime el engranaje capa a capa
    const localT = t - 18.0;
    brokenGear.visible = false;

    robot.root.position.set(0.35, 0, -1.15);
    robot.root.rotation.y = -0.55;
    robotState.action = 'slide';
    robotState.speed = 0.65;

    human.root.position.set(-0.55, 0, -0.85);
    human.root.rotation.y = -0.5;
    humanState.action = 'idle';
    humanState.gestureImpulse = Math.max(humanState.gestureImpulse, 0.35);

    // Plano cercano sobre cama y cabezal de la impresora principal
    camPosOverride = [0.95, 1.92, -0.45];
    camLookOverride = [1.4, 1.42, -2.43];
    void localT;
  } else if (t < 26.6) {
    // Escena 6: Engranaje terminado es tomado e instalado en el mecanismo
    const localT = t - 22.8;
    const p = Math.min(1, localT / 3.2);
    brokenGear.visible = false;
    finishedGear.visible = true;

    robot.root.position.set(THREE.MathUtils.lerp(0.55, -0.85, p), 0, -1.15);
    robot.root.rotation.y = -2.1;
    robotState.action = 'install';
    robotState.grabActive = p < 0.85;

    human.root.position.set(-1.85, 0, -0.85);
    human.root.rotation.y = 2.6;
    humanState.action = 'walk';
    humanState.speed = 0.6;

    finishedGear.position.set(
      THREE.MathUtils.lerp(1.4, -1.78, p),
      THREE.MathUtils.lerp(1.48, 1.32, p),
      THREE.MathUtils.lerp(-2.43, -1.72, p)
    );
    finishedGear.rotation.set(0, 0, t * 6);
  } else {
    // Escena 7: Mecanismo operando con engranaje instalado, celebración y cierre
    brokenGear.visible = false;
    finishedGear.visible = true;
    finishedGear.position.set(-1.78, 1.32, -2.12);
    finishedGear.rotation.z -= 0.08;

    human.root.position.set(-1.35, 0, -0.8);
    human.root.rotation.y = 2.85;
    humanState.action = 'celebrate';
    humanState.speed = 1.25;

    robot.root.position.set(0.25, 0, -1.0);
    robot.root.rotation.y = -2.65;
    robotState.action = 'disbelief';
  }

  return {
    activeScene,
    humanState,
    robotState,
    camPosOverride,
    camLookOverride
  };
}
