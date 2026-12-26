import type { AmbientChannelId } from "../store/useAmbientStore";

interface ChannelNodes {
  readonly gain: GainNode;
  readonly stop: () => void;
}

/**
 * Bộ tổng hợp âm thanh nền nhẹ bằng Web Audio API (GainNode tách biệt từng kênh).
 * Chỉ khởi tạo AudioContext sau thao tác của người dùng.
 */
class AmbientAudioEngine {
  private context: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private channels = new Map<AmbientChannelId, ChannelNodes>();

  private ensureContext(): AudioContext | null {
    if (typeof window === "undefined") {
      return null;
    }

    if (!this.context) {
      const AudioCtx = window.AudioContext;
      if (!AudioCtx) {
        return null;
      }
      this.context = new AudioCtx();
      this.masterGain = this.context.createGain();
      this.masterGain.gain.value = 0.7;
      this.masterGain.connect(this.context.destination);
      this.initAllChannels(this.context, this.masterGain);
    }

    if (this.context.state === "suspended") {
      void this.context.resume();
    }

    return this.context;
  }

  private createNoiseBuffer(ctx: AudioContext, seconds = 3): AudioBuffer {
    const sampleRate = ctx.sampleRate;
    const frameCount = sampleRate * seconds;
    const buffer = ctx.createBuffer(1, frameCount, sampleRate);
    const data = buffer.getChannelData(0);
    let lastOut = 0;

    for (let i = 0; i < frameCount; i += 1) {
      const white = Math.random() * 2 - 1;
      // Làm mượt phổ tần (pink/brown-ish) để tiếng mưa/gió êm tai hơn.
      lastOut = (lastOut + 0.04 * white) / 1.04;
      data[i] = lastOut * 2.8;
    }

    return buffer;
  }

  private createFilteredNoiseChannel(
    ctx: AudioContext,
    destination: GainNode,
    buffer: AudioBuffer,
    filterType: BiquadFilterType,
    frequency: number,
    q: number,
    scale: number
  ): ChannelNodes {
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.value = frequency;
    filter.Q.value = q;

    const scaleGain = ctx.createGain();
    scaleGain.gain.value = scale;

    const channelGain = ctx.createGain();
    channelGain.gain.value = 0;

    source.connect(filter);
    filter.connect(scaleGain);
    scaleGain.connect(channelGain);
    channelGain.connect(destination);
    source.start();

    return {
      gain: channelGain,
      stop: () => {
        try {
          source.stop();
        } catch {
          // Bỏ qua nếu source đã dừng trước đó.
        }
        source.disconnect();
      },
    };
  }

  private createClockChannel(
    ctx: AudioContext,
    destination: GainNode
  ): ChannelNodes {
    const channelGain = ctx.createGain();
    channelGain.gain.value = 0;
    channelGain.connect(destination);

    const intervalId = window.setInterval(() => {
      if (ctx.state !== "running" || channelGain.gain.value <= 0.005) {
        return;
      }
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const env = ctx.createGain();

      osc.type = "triangle";
      osc.frequency.setValueAtTime(920, now);
      osc.frequency.exponentialRampToValueAtTime(320, now + 0.035);

      env.gain.setValueAtTime(0.08, now);
      env.gain.exponentialRampToValueAtTime(0.001, now + 0.04);

      osc.connect(env);
      env.connect(channelGain);
      osc.start(now);
      osc.stop(now + 0.045);
    }, 1000);

    return {
      gain: channelGain,
      stop: () => window.clearInterval(intervalId),
    };
  }

  private createCricketChannel(
    ctx: AudioContext,
    destination: GainNode
  ): ChannelNodes {
    const channelGain = ctx.createGain();
    channelGain.gain.value = 0;
    channelGain.connect(destination);

    const intervalId = window.setInterval(() => {
      if (ctx.state !== "running" || channelGain.gain.value <= 0.005) {
        return;
      }
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const env = ctx.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(4100, now);

      env.gain.setValueAtTime(0.001, now);
      env.gain.linearRampToValueAtTime(0.025, now + 0.04);
      env.gain.linearRampToValueAtTime(0.001, now + 0.14);

      osc.connect(env);
      env.connect(channelGain);
      osc.start(now);
      osc.stop(now + 0.16);
    }, 2400);

    return {
      gain: channelGain,
      stop: () => window.clearInterval(intervalId),
    };
  }

  private initAllChannels(ctx: AudioContext, destination: GainNode) {
    const buffer = this.createNoiseBuffer(ctx);

    this.channels.set(
      "rain",
      this.createFilteredNoiseChannel(ctx, destination, buffer, "bandpass", 1100, 0.7, 0.45)
    );
    this.channels.set(
      "wind",
      this.createFilteredNoiseChannel(ctx, destination, buffer, "lowpass", 340, 1.2, 0.55)
    );
    this.channels.set(
      "stream",
      this.createFilteredNoiseChannel(ctx, destination, buffer, "bandpass", 720, 1.4, 0.38)
    );
    this.channels.set(
      "fire",
      this.createFilteredNoiseChannel(ctx, destination, buffer, "lowpass", 520, 0.9, 0.42)
    );
    this.channels.set("clock", this.createClockChannel(ctx, destination));
    this.channels.set("cricket", this.createCricketChannel(ctx, destination));
  }

  public sync(
    isEnabled: boolean,
    volumes: Record<AmbientChannelId, number>
  ): void {
    if (!isEnabled) {
      if (this.context && this.masterGain) {
        this.masterGain.gain.setTargetAtTime(
          0,
          this.context.currentTime,
          0.08
        );
      }
      return;
    }

    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) {
      return;
    }

    this.masterGain.gain.setTargetAtTime(0.7, ctx.currentTime, 0.08);

    for (const [id, node] of this.channels.entries()) {
      const targetGain = (volumes[id] ?? 0) / 100;
      node.gain.gain.setTargetAtTime(targetGain, ctx.currentTime, 0.08);
    }
  }

  public setMasterScale(scale: number): void {
    if (!this.context || !this.masterGain) {
      return;
    }
    const clamped = Math.max(0, Math.min(1, scale));
    this.masterGain.gain.setTargetAtTime(
      0.7 * clamped,
      this.context.currentTime,
      0.15
    );
  }

  public dispose(): void {
    for (const node of this.channels.values()) {
      node.stop();
    }
    this.channels.clear();

    if (this.context) {
      void this.context.close();
      this.context = null;
      this.masterGain = null;
    }
  }
}

export const ambientAudioEngine = new AmbientAudioEngine();
