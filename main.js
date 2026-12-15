import * as THREE from 'three';
import { createHumanCharacter, createRobotCharacter, createPartProp, animateCharacter } from './characters.js';
import { buildWorkshopStage, EPISODE_SCENES, evaluateEpisodeFrame, getDialogueAtTime } from './scenes.js';

const EPISODE_DURATION = 30.0;

class OddlabAudioEngine {
  constructor() {
    this.ctx = null;
    this.enabled = false;
    this.masterGain = null;
    this.lastBeatStep = -1;
    this.lastDialogueKey = '';
  }

  toggle() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return false;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.24;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    this.enabled = !this.enabled;
    if (this.masterGain) {
      this.masterGain.gain.setTargetAtTime(this.enabled ? 0.24 : 0.0, this.ctx.currentTime, 0.03);
    }
    return this.enabled;
  }

  playTone(freq, duration, type = 'sine', volume = 0.25, slideTo = null) {
    if (!this.enabled || !this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), now + duration);
    }
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + duration);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  update(time, isPlaying, dialogue) {
    if (!this.enabled || !this.ctx || !isPlaying) return;

    // Música electrónica cinematográfica suave (pulso de 120 BPM -> 0.5s por beat)
    const step = Math.floor(time * 2);
    if (step !== this.lastBeatStep) {
      this.lastBeatStep = step;
      const bassNotes = [65.41, 65.41, 77.78, 87.31, 98.0, 87.31, 77.78, 58.27];
      const note = bassNotes[step % bassNotes.length];
      this.playTone(note, 0.22, 'sawtooth', 0.12, note * 0.92);

      if (step % 2 === 1) {
        this.playTone(523.25 + (step % 4) * 65, 0.08, 'triangle', 0.06);
      }
    }

    // Efectos puntuales en momentos clave del episodio
    if (Math.abs(time - 4.6) < 0.06) {
      this.playTone(260, 0.45, 'sawtooth', 0.35, 52);
    }
    if (Math.abs(time - 14.2) < 0.06) {
      this.playTone(440, 0.18, 'square', 0.14, 880);
    }
    if (Math.abs(time - 26.6) < 0.06) {
      this.playTone(392, 0.35, 'triangle', 0.2, 784);
    }

    // Voz sintetizada / blip expresivo al iniciar cada línea de diálogo
    const dlgKey = dialogue ? `${dialogue.start}-${dialogue.speaker}` : '';
    if (dlgKey && dlgKey !== this.lastDialogueKey) {
      this.lastDialogueKey = dlgKey;
      if (dialogue.side === 'human') {
        this.playTone(210, 0.16, 'triangle', 0.18, 280);
      } else {
        this.playTone(580, 0.14, 'square', 0.12, 740);
      }
    } else if (!dlgKey) {
      this.lastDialogueKey = '';
    }
  }
}

class OddlabStudioApp {
  constructor() {
    this.canvas = document.getElementById('render-canvas');
    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: true
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.15;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x070512);
    this.scene.fog = new THREE.FogExp2(0x070512, 0.045);

    this.camera = new THREE.PerspectiveCamera(44, 9 / 16, 0.1, 60);
    this.camera.position.set(0.2, 2.1, 5.4);

    this.stage = buildWorkshopStage(this.scene);
    this.human = createHumanCharacter();
    this.robot = createRobotCharacter();
    this.part = createPartProp();

    this.scene.add(this.human.root, this.robot.root, this.part);

    this.audio = new OddlabAudioEngine();
    this.currentTime = 0;
    this.isPlaying = false;
    this.lastFrameTime = performance.now();
    this.manualCamera = false;

    this.editorState = {
      violet: 2.2,
      blue: 2.0,
      green: 2.4,
      camX: 0,
      camY: 0,
      camZoom: 1
    };

    this.triggers = {
      humanJump: 0,
      humanGesture: 0,
      robotJump: 0,
      robotGesture: 0
    };

    this.mediaRecorder = null;
    this.recordedChunks = [];
    this.isExporting = false;

    this.bindUI();
    this.buildSceneStrip();
    this.resizeViewport();
    window.addEventListener('resize', () => this.resizeViewport());

    this.applyStateAtTime(0);
    this.loop(performance.now());
  }

  resizeViewport() {
    const frame = document.getElementById('viewport-frame');
    const rect = frame.getBoundingClientRect();
    const w = Math.max(180, Math.floor(rect.width));
    const h = Math.max(320, Math.floor(rect.height));
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h, false);
  }

  buildSceneStrip() {
    const strip = document.getElementById('scene-strip');
    strip.innerHTML = '';
    EPISODE_SCENES.forEach((sc, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'scene-chip';
      btn.dataset.index = String(idx);
      btn.textContent = sc.label;
      btn.addEventListener('click', () => {
        this.currentTime = sc.start + 0.05;
        this.applyStateAtTime(this.currentTime);
      });
      strip.appendChild(btn);
    });
  }

  bindUI() {
    const btnPlay = document.getElementById('btn-play');
    const btnStop = document.getElementById('btn-stop');
    const btnAudio = document.getElementById('btn-audio');
    const btnCamMode = document.getElementById('btn-cam-mode');
    const btnEditorToggle = document.getElementById('btn-editor-toggle');
    const btnResetScene = document.getElementById('btn-reset-scene');
    const slider = document.getElementById('timeline-slider');
    const editorPanel = document.getElementById('scene-editor');

    btnPlay.addEventListener('click', () => {
      if (this.currentTime >= EPISODE_DURATION - 0.05) {
        this.currentTime = 0;
      }
      this.isPlaying = !this.isPlaying;
      btnPlay.textContent = this.isPlaying ? '⏸ PAUSA' : '▶ PLAY';
      if (this.isPlaying && !this.audio.enabled) {
        this.audio.toggle();
        btnAudio.textContent = 'SFX: ON';
        btnAudio.classList.add('active-toggle');
      }
    });

    btnStop.addEventListener('click', () => {
      this.isPlaying = false;
      this.currentTime = 0;
      btnPlay.textContent = '▶ PLAY';
      this.applyStateAtTime(0);
    });

    btnAudio.addEventListener('click', () => {
      const on = this.audio.toggle();
      btnAudio.textContent = on ? 'SFX: ON' : 'SFX: OFF';
      btnAudio.classList.toggle('active-toggle', on);
    });

    btnCamMode.addEventListener('click', () => {
      this.manualCamera = !this.manualCamera;
      btnCamMode.textContent = this.manualCamera ? 'CÁM: LIBRE' : 'CÁM: AUTO';
      btnCamMode.classList.toggle('active-toggle', this.manualCamera);
    });

    btnEditorToggle.addEventListener('click', () => {
      const hidden = editorPanel.classList.toggle('hidden');
      btnEditorToggle.classList.toggle('active-toggle', !hidden);
      this.resizeViewport();
    });

    slider.addEventListener('input', (e) => {
      this.isPlaying = false;
      btnPlay.textContent = '▶ PLAY';
      this.currentTime = parseFloat(e.target.value) || 0;
      this.applyStateAtTime(this.currentTime);
    });

    const bindRange = (id, key) => {
      const el = document.getElementById(id);
      el.addEventListener('input', () => {
        this.editorState[key] = parseFloat(el.value);
        if (key.startsWith('cam')) {
          this.manualCamera = true;
          btnCamMode.textContent = 'CÁM: LIBRE';
          btnCamMode.classList.add('active-toggle');
        }
        this.applyStateAtTime(this.currentTime);
      });
    };

    bindRange('ctrl-light-violet', 'violet');
    bindRange('ctrl-light-blue', 'blue');
    bindRange('ctrl-light-green', 'green');
    bindRange('ctrl-cam-x', 'camX');
    bindRange('ctrl-cam-y', 'camY');
    bindRange('ctrl-cam-zoom', 'camZoom');

    btnResetScene.addEventListener('click', () => {
      this.editorState = {
        violet: 2.2,
        blue: 2.0,
        green: 2.4,
        camX: 0,
        camY: 0,
        camZoom: 1
      };
      this.manualCamera = false;
      btnCamMode.textContent = 'CÁM: AUTO';
      btnCamMode.classList.remove('active-toggle');
      document.getElementById('ctrl-light-violet').value = '2.2';
      document.getElementById('ctrl-light-blue').value = '2.0';
      document.getElementById('ctrl-light-green').value = '2.4';
      document.getElementById('ctrl-cam-x').value = '0';
      document.getElementById('ctrl-cam-y').value = '0';
      document.getElementById('ctrl-cam-zoom').value = '1';
      this.applyStateAtTime(this.currentTime);
    });

    document.getElementById('btn-trigger-jump').addEventListener('click', () => {
      this.triggers.humanJump = 1.0;
      this.triggers.robotJump = 1.0;
      this.audio.playTone(220, 0.22, 'sine', 0.2, 520);
    });

    document.getElementById('btn-trigger-gesture').addEventListener('click', () => {
      this.triggers.robotGesture = 1.0;
      this.triggers.humanGesture = 1.0;
      this.audio.playTone(620, 0.16, 'triangle', 0.16, 420);
    });

    document.getElementById('btn-trigger-grab').addEventListener('click', () => {
      this.triggers.robotGesture = 0.85;
      this.audio.playTone(340, 0.14, 'square', 0.12, 660);
    });

    // Exportación vertical 9:16
    document.getElementById('btn-export').addEventListener('click', () => this.startExport9x16());
    document.getElementById('btn-close-modal').addEventListener('click', () => {
      document.getElementById('export-modal').classList.add('hidden');
    });
  }

  applyStateAtTime(t) {
    const clamped = Math.max(0, Math.min(EPISODE_DURATION, t));

    // Luces editables
    this.stage.lights.violet.intensity = this.editorState.violet;
    this.stage.lights.blue.intensity = this.editorState.blue;
    this.stage.lights.green.intensity = this.editorState.green;

    // Evaluar escena y personajes
    const { activeScene, humanState, robotState } = evaluateEpisodeFrame(
      clamped,
      { human: this.human, robot: this.robot, part: this.part },
      this.stage,
      this.triggers
    );

    animateCharacter(this.human, clamped, humanState);
    animateCharacter(this.robot, clamped, robotState);

    // Cámara cinematográfica o libre
    const camCfg = activeScene.camera;
    const zoom = this.editorState.camZoom || 1;
    const shakeX = Math.sin(clamped * 37) * camCfg.shake;
    const shakeY = Math.cos(clamped * 43) * camCfg.shake;

    if (this.manualCamera) {
      this.camera.position.set(
        camCfg.pos[0] + this.editorState.camX + shakeX,
        camCfg.pos[1] + this.editorState.camY + shakeY,
        camCfg.pos[2] / zoom
      );
    } else {
      const targetPos = new THREE.Vector3(
        camCfg.pos[0] + shakeX,
        camCfg.pos[1] + shakeY,
        camCfg.pos[2] / zoom
      );
      this.camera.position.lerp(targetPos, 0.18);
    }
    this.camera.lookAt(camCfg.lookAt[0], camCfg.lookAt[1], camCfg.lookAt[2]);

    // Subtítulos
    const dlg = getDialogueAtTime(clamped);
    const subLayer = document.getElementById('subtitle-layer');
    const subSpeaker = document.getElementById('subtitle-speaker');
    const subText = document.getElementById('subtitle-text');

    if (dlg) {
      subSpeaker.textContent = dlg.speaker;
      subSpeaker.className = `subtitle-speaker ${dlg.side === 'human' ? 'human' : ''}`;
      subText.textContent = dlg.text;
      subLayer.classList.add('active');
    } else {
      subLayer.classList.remove('active');
    }

    // HUD y barra de tiempo
    const sceneIdx = EPISODE_SCENES.findIndex((s) => s.id === activeScene.id);
    document.getElementById('hud-scene-badge').textContent = `ESCENA ${sceneIdx + 1}/${EPISODE_SCENES.length}`;
    document.getElementById('hud-time').textContent = `${clamped.toFixed(1)}s / 30.0s`;
    document.getElementById('timeline-slider').value = String(clamped);

    const chips = document.querySelectorAll('.scene-chip');
    chips.forEach((chip, i) => {
      chip.classList.toggle('active', i === sceneIdx);
    });

    this.audio.update(clamped, this.isPlaying, dlg);
  }

  startExport9x16() {
    const modal = document.getElementById('export-modal');
    const statusEl = document.getElementById('export-status');
    const progEl = document.getElementById('export-progress');
    const dlArea = document.getElementById('export-download-area');
    const dlLink = document.getElementById('export-download-link');

    dlArea.classList.add('hidden');
    progEl.style.width = '0%';
    modal.classList.remove('hidden');

    if (typeof this.canvas.captureStream !== 'function' || typeof MediaRecorder === 'undefined') {
      statusEl.textContent =
        'Este navegador en iPhone no soporta MediaRecorder sobre canvas. Podés grabar la pantalla desde el Centro de Control de iOS.';
      return;
    }

    const mimeCandidates = [
      'video/webm;codecs=vp9',
      'video/webm;codecs=vp8',
      'video/webm',
      'video/mp4'
    ];
    const mimeType = mimeCandidates.find((m) => MediaRecorder.isTypeSupported(m)) || '';

    let stream;
    try {
      stream = this.canvas.captureStream(30);
      this.mediaRecorder = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream);
    } catch (err) {
      statusEl.textContent =
        'No se pudo iniciar la grabación automática en este navegador. Usá la grabación de pantalla nativa de iOS.';
      return;
    }

    this.recordedChunks = [];
    this.isExporting = true;
    this.isPlaying = true;
    this.currentTime = 0;
    document.getElementById('btn-play').textContent = '⏸ PAUSA';
    statusEl.textContent = 'Grabando episodio de 30s en formato vertical 9:16...';

    this.mediaRecorder.ondataavailable = (ev) => {
      if (ev.data && ev.data.size > 0) {
        this.recordedChunks.push(ev.data);
      }
    };

    this.mediaRecorder.onstop = () => {
      this.isExporting = false;
      const blob = new Blob(this.recordedChunks, { type: mimeType || 'video/webm' });
      const url = URL.createObjectURL(blob);
      dlLink.href = url;
      dlLink.download = mimeType.includes('mp4')
        ? 'ODDLAB_Ep01_La_Pieza_Imposible_9x16.mp4'
        : 'ODDLAB_Ep01_La_Pieza_Imposible_9x16.webm';
      progEl.style.width = '100%';
      statusEl.textContent = '¡Video 9:16 listo para descargar!';
      dlArea.classList.remove('hidden');
    };

    this.mediaRecorder.start(250);
  }

  loop(now) {
    const dt = Math.min(0.05, Math.max(0.001, (now - this.lastFrameTime) / 1000));
    this.lastFrameTime = now;

    // Decaimiento suave de impulsos manuales
    this.triggers.humanJump = Math.max(0, this.triggers.humanJump - dt * 1.4);
    this.triggers.humanGesture = Math.max(0, this.triggers.humanGesture - dt * 1.3);
    this.triggers.robotJump = Math.max(0, this.triggers.robotJump - dt * 1.4);
    this.triggers.robotGesture = Math.max(0, this.triggers.robotGesture - dt * 1.3);

    if (this.isPlaying) {
      this.currentTime += dt;
      if (this.currentTime >= EPISODE_DURATION) {
        if (this.isExporting && this.mediaRecorder && this.mediaRecorder.state !== 'inactive') {
          this.currentTime = EPISODE_DURATION;
          this.isPlaying = false;
          document.getElementById('btn-play').textContent = '▶ PLAY';
          this.applyStateAtTime(this.currentTime);
          this.renderer.render(this.scene, this.camera);
          this.mediaRecorder.stop();
        } else {
          this.currentTime = 0;
        }
      }
      if (this.isExporting) {
        const pct = Math.min(99, Math.round((this.currentTime / EPISODE_DURATION) * 100));
        document.getElementById('export-progress').style.width = `${pct}%`;
      }
    }

    this.applyStateAtTime(this.currentTime);
    this.renderer.render(this.scene, this.camera);
    requestAnimationFrame((t) => this.loop(t));
  }
}

window.addEventListener('DOMContentLoaded', () => {
  new OddlabStudioApp();
});
