import { $ } from "./utils";

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let oscillators: OscillatorNode[] = [];
let noise: AudioBufferSourceNode | null = null;
let playing = false;

const volume = (): number => Number($<HTMLInputElement>("volume").value) / 100 * 0.12;

function ui(on: boolean, text: string): void {
  $("audio-play").textContent = on ? "Ⅱ" : "▶";
  $("audio-play").setAttribute("aria-label", on ? "Pausar sonido" : "Reproducir sonido");
  $("sound-toggle").style.color = on ? "#f08b94" : "";
  $("audio-state").textContent = text;
}

function start(): void {
  const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AC) return ui(false, "Audio no compatible");
  ctx ??= new AC();
  void ctx.resume();
  if (playing) return;

  master = ctx.createGain();
  master.gain.value = volume();
  master.connect(ctx.destination);

  const tones: [number, number][] = [[110, 0.18], [164.81, 0.07], [220, 0.035], [261.63, 0.018]];
  tones.forEach(([freq, level], i) => {
    const osc = ctx!.createOscillator();
    const gain = ctx!.createGain();
    const filter = ctx!.createBiquadFilter();
    osc.type = i === 0 ? "sine" : "triangle";
    osc.frequency.value = freq;
    gain.gain.value = level;
    filter.type = "lowpass";
    filter.frequency.value = 450;
    osc.connect(filter).connect(gain).connect(master!);
    osc.start();
    oscillators.push(osc);
  });

  const buffer = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * 0.12;
  noise = ctx.createBufferSource();
  noise.buffer = buffer;
  noise.loop = true;
  const low = ctx.createBiquadFilter();
  const wind = ctx.createGain();
  low.type = "lowpass";
  low.frequency.value = 240;
  wind.gain.value = 0.15;
  noise.connect(low).connect(wind).connect(master);
  noise.start();

  playing = true;
  ui(true, "Ambiente suave · viento y tonos");
}

function stop(): void {
  if (!playing) return;
  for (const o of oscillators) {
    try { o.stop(); o.disconnect(); } catch { /* ya detenido */ }
  }
  oscillators = [];
  try { noise?.stop(); noise?.disconnect(); } catch { /* ya detenido */ }
  noise = null;
  master?.disconnect();
  master = null;
  playing = false;
  ui(false, "Ambiente sonoro apagado");
}

export function initAudio(): void {
  const toggle = (): void => (playing ? stop() : start());
  $("audio-play").addEventListener("click", toggle);
  $("sound-toggle").addEventListener("click", toggle);
  $("volume").addEventListener("input", () => {
    if (master) master.gain.value = volume();
  });
  // No gastar batería con la pestaña oculta
  document.addEventListener("visibilitychange", () => {
    if (document.hidden && playing) stop();
  });
}
