class AudioManager {
  private audioElements: Map<string, HTMLAudioElement> = new Map();

  // Play a sound for preview (stops after playing once)
  preview(src: string): void {
    this.stopAll();
    const audio = new Audio(src);
    audio.volume = 0.7;
    audio.play().catch(() => {});
    this.audioElements.set("preview", audio);
  }

  // Play a sound by ID
  play(
    id: string,
    src: string,
    volume: number = 1,
    loop: boolean = false
  ): void {
    this.stop(id);
    const audio = new Audio(src);
    audio.volume = volume;
    audio.loop = loop;
    audio.play().catch(() => {});
    this.audioElements.set(id, audio);
  }

  stop(id: string): void {
    const audio = this.audioElements.get(id);
    if (audio) {
      audio.pause();
      audio.currentTime = 0;
      this.audioElements.delete(id);
    }
  }

  stopAll(): void {
    this.audioElements.forEach((audio) => {
      audio.pause();
      audio.currentTime = 0;
    });
    this.audioElements.clear();
  }
}

export const audioManager = new AudioManager();
