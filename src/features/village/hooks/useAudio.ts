"use client";

import { useCallback, useEffect } from "react";
import { cozyAudio, type Sound } from "../effects/CozyAudio";

export function useAudio() {
  useEffect(() => {
    const unlock = () => cozyAudio.unlock();
    window.addEventListener("pointerdown", unlock);
    window.addEventListener("keydown", unlock);
    return () => {
      window.removeEventListener("pointerdown", unlock);
      window.removeEventListener("keydown", unlock);
      cozyAudio.dispose();
    };
  }, []);

  const play = useCallback((sound: Sound) => cozyAudio.play(sound), []);
  return { play };
}
