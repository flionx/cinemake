import type { TrailerAudio } from "@/entities/movie";

const MINOR_SCALE = [0, 2, 3, 5, 7, 8, 10];
const MAJOR_SCALE = [0, 2, 4, 5, 7, 9, 11];
const CHORD_PROGRESSION = [0, 5, 3, 4];
const ARP_PATTERNS = [
  [0, 2, 4, 7, 5, 4, 2, 6],
  [0, 3, 7, 4, 8, 5, 3, 1],
  [7, 4, 2, 0, 5, 7, 9, 4],
  [0, 4, 2, 5, 7, 9, 7, 4]
];

const midiToFreq = (midi: number) => 440 * Math.pow(2, (midi - 69) / 12);
let activeAudioCtx: AudioContext | null = null;

export function startTrailerAudio(params: TrailerAudio, durationMs = 8000): AudioContext {
  stopTrailerAudio(activeAudioCtx);
  activeAudioCtx = null;
  const ctx = new AudioContext();
  const now = ctx.currentTime;
  const totalSec = Math.max(3, durationMs / 1000);
  const eighth = 60 / params.bpm / 2;
  const scale = params.scale === "minor" ? MINOR_SCALE : MAJOR_SCALE;

  const seedHash = Math.abs(
    params.bpm * 13 + params.rootMidi * 29 + (params.scale === "minor" ? 7 : 3)
  );
  const pattern = ARP_PATTERNS[seedHash % ARP_PATTERNS.length];
  const octaveOffset = (seedHash % 3) * 12;

  const comp = ctx.createDynamicsCompressor();
  comp.threshold.value = -10;
  comp.knee.value = 12;
  comp.ratio.value = 6;

  const master = ctx.createGain();
  master.gain.setValueAtTime(0.05, now);
  master.gain.linearRampToValueAtTime(0.8, now + 0.12);
  master.gain.linearRampToValueAtTime(0.92, now + totalSec * 0.8);
  master.gain.exponentialRampToValueAtTime(0.001, now + totalSec);

  comp.connect(master);
  master.connect(ctx.destination);

  const delay = ctx.createDelay(1.0);
  delay.delayTime.value = Math.min(0.42, eighth * 1.5);
  const feedback = ctx.createGain();
  feedback.gain.value = 0.3;
  const delayWet = ctx.createGain();
  delayWet.gain.value = 0.28;
  delay.connect(feedback);
  feedback.connect(delay);
  delay.connect(delayWet);
  delayWet.connect(comp);

  const noiseLen = Math.ceil(ctx.sampleRate * Math.max(2, totalSec));
  const noiseBuf = ctx.createBuffer(1, noiseLen, ctx.sampleRate);
  const noiseData = noiseBuf.getChannelData(0);
  for (let i = 0; i < noiseLen; i++) noiseData[i] = Math.random() * 2 - 1;

  const padFilter = ctx.createBiquadFilter();
  padFilter.type = "lowpass";
  padFilter.frequency.setValueAtTime(400, now);
  padFilter.frequency.exponentialRampToValueAtTime(3200, now + totalSec * 0.85);
  padFilter.connect(comp);

  const barDur = eighth * 8;
  const bars = Math.max(1, Math.ceil(totalSec / barDur));
  for (let b = 0; b < bars; b++) {
    const t = now + b * barDur;
    const deg = CHORD_PROGRESSION[(b + (seedHash % 3)) % CHORD_PROGRESSION.length];
    const chordRoot = params.rootMidi + scale[deg % scale.length];

    [0, 7, 12].forEach((semi, idx) => {
      const osc = ctx.createOscillator();
      osc.type = idx === 0 ? "sawtooth" : "triangle";
      osc.frequency.setValueAtTime(midiToFreq(chordRoot + semi), t);

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.14 / (idx + 1), t + 0.06);
      g.gain.exponentialRampToValueAtTime(0.001, t + barDur - 0.03);

      osc.connect(g);
      g.connect(padFilter);
      osc.start(t);
      osc.stop(t + barDur);
    });
  }

  const steps = Math.min(64, Math.floor(totalSec / eighth));
  for (let i = 0; i < steps; i++) {
    const t = now + i * eighth;
    const barIdx = Math.floor(i / 8);
    const barDeg = CHORD_PROGRESSION[(barIdx + (seedHash % 3)) % CHORD_PROGRESSION.length];
    const chordRoot = params.rootMidi + scale[barDeg % scale.length];
    const dyn = 0.65 + 0.35 * (i / Math.max(1, steps - 1));

    if (i % 4 === 0) {
      const kick = ctx.createOscillator();
      const kg = ctx.createGain();
      kick.type = "sine";
      kick.frequency.setValueAtTime(155, t);
      kick.frequency.exponentialRampToValueAtTime(34, t + 0.13);
      kg.gain.setValueAtTime(0.75 * dyn, t);
      kg.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
      kick.connect(kg);
      kg.connect(comp);
      kick.start(t);
      kick.stop(t + 0.24);
    }

    if (i % 8 === 2 || i % 8 === 6) {
      const sn = ctx.createBufferSource();
      sn.buffer = noiseBuf;
      const bp = ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.value = 1900;
      const sg = ctx.createGain();
      sg.gain.setValueAtTime(0.36 * dyn, t);
      sg.gain.exponentialRampToValueAtTime(0.001, t + 0.15);
      sn.connect(bp);
      bp.connect(sg);
      sg.connect(comp);
      sn.start(t, (i * 0.13) % 1, 0.16);
    }

    const hh = ctx.createBufferSource();
    hh.buffer = noiseBuf;
    const hp = ctx.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.value = 7500;
    const hg = ctx.createGain();
    hg.gain.setValueAtTime((i % 2 === 0 ? 0.14 : 0.08) * dyn, t);
    hg.gain.exponentialRampToValueAtTime(0.001, t + 0.05);
    hh.connect(hp);
    hp.connect(hg);
    hg.connect(comp);
    hh.start(t, (i * 0.29) % 1, 0.05);

    const deg = pattern[(i + seedHash) % pattern.length];
    const barLift = barIdx % 2 === 1 ? 5 : 0;
    const midi = chordRoot + octaveOffset + barLift + scale[deg % scale.length];

    const lead = ctx.createOscillator();
    lead.type = i % 4 === 0 ? "square" : "triangle";
    lead.frequency.value = midiToFreq(midi);

    const lg = ctx.createGain();
    lg.gain.setValueAtTime(0.001, t);
    lg.gain.linearRampToValueAtTime(0.16 * dyn, t + 0.01);
    lg.gain.exponentialRampToValueAtTime(0.001, t + eighth * 0.65);

    lead.connect(lg);
    lg.connect(comp);
    lg.connect(delay);
    lead.start(t);
    lead.stop(t + eighth * 0.7);
  }

  if (params.hasRiser) {
    const t0 = now + totalSec * 0.55;
    const dur = Math.max(0.8, totalSec * 0.3);
    const src = ctx.createBufferSource();
    src.buffer = noiseBuf;
    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.setValueAtTime(260, t0);
    bp.frequency.exponentialRampToValueAtTime(5800, t0 + dur);
    bp.Q.value = 4.5;
    const rg = ctx.createGain();
    rg.gain.setValueAtTime(0.001, t0);
    rg.gain.exponentialRampToValueAtTime(0.45, t0 + dur - 0.05);
    rg.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    src.connect(bp);
    bp.connect(rg);
    rg.connect(comp);
    src.start(t0, 0, dur + 0.05);
  }

  if (params.hasImpact) {
    const t = now + totalSec * 0.82;
    const sub = ctx.createOscillator();
    sub.type = "sine";
    sub.frequency.setValueAtTime(135, t);
    sub.frequency.exponentialRampToValueAtTime(26, t + 0.5);
    const ig = ctx.createGain();
    ig.gain.setValueAtTime(0.95, t);
    ig.gain.exponentialRampToValueAtTime(0.001, t + 0.85);
    sub.connect(ig);
    ig.connect(comp);
    sub.start(t);
    sub.stop(t + 0.9);
  }

  activeAudioCtx = ctx;

  return ctx;
}

export function stopTrailerAudio(ctx: AudioContext | null) {
  if (!ctx) return;
  if (activeAudioCtx === ctx) {
    activeAudioCtx = null;
  }
  if (ctx.state === "closed") return;
  void ctx.close().catch(() => {});
}
