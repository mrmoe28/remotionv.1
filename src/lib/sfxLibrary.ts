export interface SFXItem {
  id: string;
  name: string;
  category: "transitions" | "impacts" | "ambient" | "ui";
  src: string; // path to audio file
}

// For now, these will be generated placeholder tones using Web Audio API
// Later, real CC0 sounds can be added to src/assets/sfx/
export const SFX_LIBRARY: SFXItem[] = [
  // Transitions
  { id: "whoosh", name: "Whoosh", category: "transitions", src: "" },
  { id: "swoosh", name: "Swoosh", category: "transitions", src: "" },
  { id: "slide", name: "Slide", category: "transitions", src: "" },
  { id: "pop", name: "Pop", category: "transitions", src: "" },
  // Impacts
  { id: "click", name: "Click", category: "impacts", src: "" },
  { id: "snap", name: "Snap", category: "impacts", src: "" },
  { id: "thud", name: "Thud", category: "impacts", src: "" },
  { id: "ding", name: "Ding", category: "impacts", src: "" },
  // Ambient
  { id: "rise", name: "Rise", category: "ambient", src: "" },
  { id: "shimmer", name: "Shimmer", category: "ambient", src: "" },
  { id: "pulse", name: "Pulse", category: "ambient", src: "" },
  // UI
  { id: "notification", name: "Notification", category: "ui", src: "" },
  { id: "success", name: "Success", category: "ui", src: "" },
  { id: "error", name: "Error Tone", category: "ui", src: "" },
];

// Generate a simple tone using Web Audio API (placeholder until real sounds are added)
export function generateTone(
  frequency: number,
  duration: number = 0.3,
  type: OscillatorType = "sine"
): string {
  const sampleRate = 44100;
  const numSamples = Math.floor(sampleRate * duration);
  const buffer = new Float32Array(numSamples);

  for (let i = 0; i < numSamples; i++) {
    const t = i / sampleRate;
    const envelope = Math.exp((-3 * t) / duration); // decay envelope
    let sample = 0;
    switch (type) {
      case "sine":
        sample = Math.sin(2 * Math.PI * frequency * t);
        break;
      case "square":
        sample = Math.sin(2 * Math.PI * frequency * t) > 0 ? 1 : -1;
        break;
      case "sawtooth":
        sample = 2 * (frequency * t - Math.floor(frequency * t + 0.5));
        break;
      default:
        sample = Math.sin(2 * Math.PI * frequency * t);
        break;
    }
    buffer[i] = sample * envelope * 0.5;
  }

  // Convert to WAV
  const wavBuffer = new ArrayBuffer(44 + numSamples * 2);
  const view = new DataView(wavBuffer);
  const writeString = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++)
      view.setUint8(offset + i, str.charCodeAt(i));
  };
  writeString(0, "RIFF");
  view.setUint32(4, 36 + numSamples * 2, true);
  writeString(8, "WAVE");
  writeString(12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeString(36, "data");
  view.setUint32(40, numSamples * 2, true);
  for (let i = 0; i < numSamples; i++) {
    const s = Math.max(-1, Math.min(1, buffer[i]));
    view.setInt16(44 + i * 2, s * 0x7fff, true);
  }
  const blob = new Blob([wavBuffer], { type: "audio/wav" });
  return URL.createObjectURL(blob);
}

// Get a generated preview URL for an SFX item
const toneMap: Record<string, [number, number, OscillatorType]> = {
  whoosh: [800, 0.4, "sawtooth"],
  swoosh: [600, 0.3, "sawtooth"],
  slide: [400, 0.5, "sine"],
  pop: [1200, 0.1, "sine"],
  click: [2000, 0.05, "square"],
  snap: [1500, 0.08, "square"],
  thud: [100, 0.3, "sine"],
  ding: [1800, 0.5, "sine"],
  rise: [300, 0.6, "sine"],
  shimmer: [2500, 0.4, "sine"],
  pulse: [200, 0.4, "square"],
  notification: [1000, 0.3, "sine"],
  success: [900, 0.4, "sine"],
  error: [300, 0.3, "square"],
};

const cachedUrls: Map<string, string> = new Map();

export function getSFXUrl(id: string): string {
  if (cachedUrls.has(id)) return cachedUrls.get(id)!;
  const tone = toneMap[id] || [440, 0.3, "sine"];
  const url = generateTone(tone[0], tone[1], tone[2]);
  cachedUrls.set(id, url);
  return url;
}
