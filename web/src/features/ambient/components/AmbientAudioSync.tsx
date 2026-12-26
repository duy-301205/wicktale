"use client";

import { useEffect } from "react";
import { ambientAudioEngine } from "../audio/ambientAudioEngine";
import { useAmbientStore } from "../store/useAmbientStore";

export function AmbientAudioSync() {
  const isEnabled = useAmbientStore((state) => state.isEnabled);
  const volumes = useAmbientStore((state) => state.volumes);

  useEffect(() => {
    ambientAudioEngine.sync(isEnabled, volumes);
  }, [isEnabled, volumes]);

  useEffect(() => {
    return () => {
      ambientAudioEngine.dispose();
    };
  }, []);

  return null;
}
