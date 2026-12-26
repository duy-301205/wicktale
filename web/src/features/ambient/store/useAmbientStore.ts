import { create } from "zustand";

export type AmbientChannelId =
  | "rain"
  | "wind"
  | "cricket"
  | "clock"
  | "fire"
  | "stream";

export interface AmbientChannelMeta {
  readonly id: AmbientChannelId;
  readonly label: string;
  readonly description: string;
  readonly defaultVolume: number;
}

export interface AmbientPreset {
  readonly id: string;
  readonly title: string;
  readonly description: string;
  readonly volumes: Record<AmbientChannelId, number>;
}

export const AMBIENT_CHANNELS: readonly AmbientChannelMeta[] = [
  {
    id: "rain",
    label: "Tiếng mưa rơi",
    description: "Hạt mưa rơi đều trên mái ngói và tán lá",
    defaultVolume: 45,
  },
  {
    id: "wind",
    label: "Gió đêm",
    description: "Luồng gió nhẹ lùa qua hiên nhà và rặng tre",
    defaultVolume: 20,
  },
  {
    id: "cricket",
    label: "Tiếng côn trùng",
    description: "Tiếng dế gáy xa xăm trong khu vườn tĩnh lặng",
    defaultVolume: 15,
  },
  {
    id: "clock",
    label: "Đồng hồ tích tắc",
    description: "Nhịp gõ chậm rãi của chiếc đồng hồ gỗ cũ",
    defaultVolume: 10,
  },
  {
    id: "fire",
    label: "Lửa bếp ấm",
    description: "Tiếng củi khô nổ lách tách bên ánh đèn dầu",
    defaultVolume: 0,
  },
  {
    id: "stream",
    label: "Suối chảy róc rách",
    description: "Dòng nước nhỏ luồn qua khe đá ven rừng",
    defaultVolume: 0,
  },
];

export const AMBIENT_PRESETS: readonly AmbientPreset[] = [
  {
    id: "rainy-porch",
    title: "Đêm mưa hiên nhà",
    description: "Ấm áp, dịu mắt, hợp truyện đời thường và cổ tích",
    volumes: {
      rain: 55,
      wind: 25,
      cricket: 10,
      clock: 0,
      fire: 15,
      stream: 0,
    },
  },
  {
    id: "bamboo-forest",
    title: "Rừng tre tĩnh lặng",
    description: "Khoáng đạt, thư giãn sâu cho lúc chỉ đọc chữ",
    volumes: {
      rain: 0,
      wind: 40,
      cricket: 35,
      clock: 0,
      fire: 0,
      stream: 25,
    },
  },
  {
    id: "midnight-study",
    title: "Phòng đọc nửa đêm",
    description: "Tĩnh mịch, tập trung, hợp truyện trinh thám & tâm lý",
    volumes: {
      rain: 20,
      wind: 10,
      cricket: 0,
      clock: 25,
      fire: 40,
      stream: 0,
    },
  },
  {
    id: "silent",
    title: "Tĩnh lặng hoàn toàn",
    description: "Đưa toàn bộ âm thanh nền về 0%",
    volumes: {
      rain: 0,
      wind: 0,
      cricket: 0,
      clock: 0,
      fire: 0,
      stream: 0,
    },
  },
];

function createDefaultVolumes(): Record<AmbientChannelId, number> {
  return {
    rain: 45,
    wind: 20,
    cricket: 15,
    clock: 10,
    fire: 0,
    stream: 0,
  };
}

interface AmbientState {
  readonly isEnabled: boolean;
  readonly activePresetId: string | null;
  readonly volumes: Record<AmbientChannelId, number>;
  readonly toggleEnabled: () => void;
  readonly disableAmbient: () => void;
  readonly setChannelVolume: (id: AmbientChannelId, volume: number) => void;
  readonly applyPreset: (preset: AmbientPreset) => void;
  readonly resetVolumes: () => void;
}

export const useAmbientStore = create<AmbientState>((set) => ({
  isEnabled: false,
  activePresetId: null,
  volumes: createDefaultVolumes(),
  toggleEnabled: () =>
    set((state) => ({
      isEnabled: !state.isEnabled,
    })),
  disableAmbient: () => set({ isEnabled: false }),
  setChannelVolume: (id, volume) =>
    set((state) => ({
      isEnabled: true,
      activePresetId: null,
      volumes: {
        ...state.volumes,
        [id]: Math.max(0, Math.min(100, volume)),
      },
    })),
  applyPreset: (preset) =>
    set({
      isEnabled: preset.id !== "silent",
      activePresetId: preset.id,
      volumes: { ...preset.volumes },
    }),
  resetVolumes: () =>
    set({
      isEnabled: false,
      activePresetId: null,
      volumes: createDefaultVolumes(),
    }),
}));
