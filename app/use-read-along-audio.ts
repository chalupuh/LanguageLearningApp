"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { playErrorStatus } from "../lib/read-along";

type AudioStatus = "idle" | "preparing" | "playing" | "paused" | "ended" | "error";

interface UseReadAlongAudioOptions {
  audioSrc: string;
  durationMs: number;
}

interface UseReadAlongAudioReturn {
  status: AudioStatus;
  playing: boolean;
  hasFinished: boolean;
  timeMs: number;
  level: number;
  play: () => void;
  pause: () => void;
  retry: () => void;
}

export function useReadAlongAudio({ audioSrc, durationMs }: UseReadAlongAudioOptions): UseReadAlongAudioReturn {
  const [status, setStatus] = useState<AudioStatus>("preparing");
  const [hasFinished, setHasFinished] = useState(false);
  const [timeMs, setTimeMs] = useState(0);
  const [level, setLevel] = useState(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const contextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const frameRef = useRef<number | null>(null);
  const tickRef = useRef<() => void>(() => {});
  const mountedRef = useRef(false);
  const lastLevelUpdateRef = useRef(0);
  // N6: allocate once instead of every animation frame
  const samplesRef = useRef<Float32Array<ArrayBuffer> | null>(null);

  const stopAnimation = useCallback(() => {
    if (frameRef.current !== null) {
      cancelAnimationFrame(frameRef.current);
      frameRef.current = null;
    }
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    const audio = new Audio(audioSrc);
    audio.preload = "auto";
    audioRef.current = audio;
    const onLoadStart = () => {
      setStatus("preparing");
      setTimeMs(0);
      setLevel(0);
    };
    const onCanPlay = () => setStatus((current) => current === "preparing" ? "idle" : current);
    // S3: also treat loadedmetadata as ready (iOS may skip canplay until Play)
    const onLoadedMetadata = () => setStatus((current) => current === "preparing" ? "idle" : current);
    const onPause = () => {
      if (!audio.ended) {
        stopAnimation();
        setLevel(0);
        setStatus("paused");
      }
    };
    const onEnded = () => {
      stopAnimation();
      setTimeMs(durationMs);
      setLevel(0);
      setStatus("ended");
      setHasFinished(true);
    };
    const onError = () => {
      stopAnimation();
      setTimeMs(0);
      setLevel(0);
      setStatus("error");
    };
    tickRef.current = () => {
      if (audio.paused) return;
      setTimeMs(Math.min(durationMs, Math.floor(audio.currentTime * 1000)));
      const analyser = analyserRef.current;
      if (analyser) {
        const samples = samplesRef.current ?? new Float32Array(
          new ArrayBuffer(analyser.fftSize * Float32Array.BYTES_PER_ELEMENT),
        );
        samplesRef.current = samples;
        analyser.getFloatTimeDomainData(samples);
        const meanSquare = samples.reduce((sum, sample) => sum + sample * sample, 0) / samples.length;
        const now = performance.now();
        if (now - lastLevelUpdateRef.current >= 66) {
          lastLevelUpdateRef.current = now;
          setLevel(Math.sqrt(meanSquare));
        }
      }
      frameRef.current = requestAnimationFrame(tickRef.current);
    };

    audio.addEventListener("loadstart", onLoadStart);
    audio.addEventListener("canplay", onCanPlay);
    audio.addEventListener("loadedmetadata", onLoadedMetadata);
    audio.addEventListener("pause", onPause);
    audio.addEventListener("ended", onEnded);
    audio.addEventListener("error", onError);
    audio.load();

    return () => {
      mountedRef.current = false;
      stopAnimation();
      audio.pause();
      audio.removeEventListener("loadstart", onLoadStart);
      audio.removeEventListener("canplay", onCanPlay);
      audio.removeEventListener("loadedmetadata", onLoadedMetadata);
      audio.removeEventListener("pause", onPause);
      audio.removeEventListener("ended", onEnded);
      audio.removeEventListener("error", onError);
      if (audioRef.current === audio) audioRef.current = null;
      // S2: close the AudioContext and clear refs
      void contextRef.current?.close();
      contextRef.current = null;
      analyserRef.current = null;
      samplesRef.current = null;
    };
  }, [audioSrc, durationMs, stopAnimation]);

  const play = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.ended) {
      audio.currentTime = 0;
      setTimeMs(0);
    }

    if (!contextRef.current) {
      let context: AudioContext | undefined;
      try {
        context = new AudioContext();
        const analyser = context.createAnalyser();
        analyser.fftSize = 2048;
        const source = context.createMediaElementSource(audio);
        source.connect(analyser);
        analyser.connect(context.destination);
        contextRef.current = context;
        analyserRef.current = analyser;
      } catch {
        void context?.close();
        // Playback remains available when Web Audio is unavailable.
      }
    }
    const context = contextRef.current;
    if (context?.state === "suspended" || context?.state === "interrupted") {
      void context.resume().catch(() => {});
    }

    void audio.play().then(() => {
      if (mountedRef.current && !audio.paused) {
        setStatus("playing");
        stopAnimation();
        frameRef.current = requestAnimationFrame(tickRef.current);
      }
    }).catch((e:DOMException) => {
      // S1: AbortError means pause/load interrupted the play; NotAllowedError means
      // autoplay was blocked.  Neither is a fatal error.
      if (mountedRef.current) setStatus(playErrorStatus(e.name));
    });
  }, [stopAnimation]);

  const pause = useCallback(() => audioRef.current?.pause(), []);

  const retry = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    stopAnimation();
    audio.pause();
    audio.currentTime = 0;
    setTimeMs(0);
    setLevel(0);
    setStatus("preparing");
    audio.load();
  }, [stopAnimation]);

  return { status, playing: status === "playing", hasFinished, timeMs, level, play, pause, retry };
}
