"use client";

import { useEffect, useRef, useState } from "react";
import type WaveSurfer from "wavesurfer.js";
import { AUDIO_PEAKS } from "../lib/audioPeaks";
import { useIsMobile } from "../hooks/useIsMobile";

// The one audio player on the site: round play/pause button, title + "Cooper Mapes", elapsed/total
// time, and a WaveSurfer waveform you can click to seek. Used by the Marching Band carousel on
// /portfolio (which swaps `track` as the carousel turns) and by the work pages (one fixed track).
// Moved out of PortfolioSection.tsx on 2026-12-07 so both pages share the same mechanics.
//
// Behavior: play/pause fade the volume in/out over ~0.7s; changing `track` fades out the old one
// first, then loads the new one. The waveform comes from precomputed peaks (app/lib/audioPeaks.ts,
// made by scripts/make-peaks.py), so it draws at once and the MP3 only streams when played.
// WaveSurfer is created on mount and destroyed on unmount (which stops the audio).

export type AudioTrack = {
  src: string;      // public path, e.g. /portfolio/audio/eternal-spire.mp3 (needs a peaks entry)
  title: string;    // top line, e.g. the piece title (/portfolio) or "Audio preview" (work pages)
  credit?: string | null; // second line (default "Cooper Mapes"); null = no second line (arrangement pages)
  ariaName?: string; // what screen readers hear after "Play"/"Pause" (default `title`)
  length: string;   // shown after the elapsed time, e.g. "7:03"
  volume?: number;  // playback level 0-1 (default 1); lowers one track without editing the file
};

function loadTrack(ws: WaveSurfer, src: string) {
  const p = AUDIO_PEAKS[src];
  if (!p && process.env.NODE_ENV !== "production") console.warn(`No peaks for ${src}: run scripts/make-peaks.py`);
  return (p ? ws.load(src, [p.peaks], p.duration) : ws.load(src))
    .catch((e: Error) => { if (e?.name !== "AbortError") console.error(e); });
}

// `padding` lets a page line the player up with its own text: /portfolio centers it inside a
// padded box; the work pages set the side padding to 0 so it sits flush with the title.
export function AudioPlayer({ track, padding = "14px 16px 12px" }: { track: AudioTrack; padding?: string }) {
  const [playing,  setPlaying]  = useState(false);
  const [wsReady,  setWsReady]  = useState(false);
  const [elapsed,  setElapsed]  = useState(0);
  const [playPressed, setPlayPressed] = useState(false);

  const waveRef = useRef<HTMLDivElement>(null);
  const wsRef   = useRef<WaveSurfer | null>(null);
  const fadeRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const isMobile = useIsMobile();

  function stopFade() { if (fadeRef.current) { clearInterval(fadeRef.current); fadeRef.current = null; } }

  function fadeOut(cb?: () => void) {
    const ws = wsRef.current;
    if (!ws || !ws.isPlaying()) { cb?.(); return; }
    stopFade();
    fadeRef.current = setInterval(() => {
      const v = ws.getVolume();
      if (v > 0.05) { ws.setVolume(Math.max(0, v - 0.05)); }
      else { ws.setVolume(0); ws.pause(); stopFade(); cb?.(); }
    }, 37);
  }

  function fadeIn() {
    const ws = wsRef.current;
    if (!ws) return;
    const target = track.volume ?? 1; // fadeIn only runs from a click, so 	rack is current
    ws.setVolume(0);
    ws.play().catch(() => {});
    stopFade();
    fadeRef.current = setInterval(() => {
      const v = ws.getVolume();
      if (v < target - 0.05) { ws.setVolume(Math.min(target, v + 0.05)); }
      else { ws.setVolume(target); stopFade(); }
    }, 37);
  }

  // Create WaveSurfer once, with the first track.
  useEffect(() => {
    if (!waveRef.current) return;
    let destroyed = false;
    (async () => {
      const { default: WaveSurfer } = await import("wavesurfer.js");
      if (destroyed || !waveRef.current) return;
      const ws = WaveSurfer.create({
        container: waveRef.current,
        waveColor: "#CECECE",
        progressColor: "#0B3A9A",
        cursorWidth: 0,
        barWidth: 2,
        barGap: 1,
        barRadius: 2,
        height: 52,
        normalize: true,
        interact: true,
      });
      wsRef.current = ws;
      ws.on("ready",      () => { if (!destroyed) { setWsReady(true); ws.setTime(0); } });
      ws.on("finish",     () => { if (!destroyed) { setPlaying(false); setElapsed(0); } });
      ws.on("timeupdate", (t: number) => { if (!destroyed) setElapsed(t); });
      loadTrack(ws, track.src);
    })();
    return () => { destroyed = true; stopFade(); wsRef.current?.destroy(); wsRef.current = null; };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // A new track (carousel turned): fade out the old one, then load the new one.
  // Skips the first run: the mount effect above already loads the first track.
  const loadedSrc = useRef(track.src);
  useEffect(() => {
    const ws = wsRef.current;
    if (!ws || loadedSrc.current === track.src) return;
    loadedSrc.current = track.src;
    fadeOut(() => {
      setPlaying(false);
      setWsReady(false);
      setElapsed(0);
      loadTrack(ws, track.src);
    });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [track.src]);

  function handlePlayPause() {
    if (!wsReady) return;
    if (playing) { fadeOut(() => setPlaying(false)); }
    else { fadeIn(); setPlaying(true); }
  }

  return (
    <div style={{
      width: "100%",
      maxWidth: 420,
      background: "transparent",
      padding,
      boxSizing: "border-box",
      display: "flex",
      flexDirection: "column",
      gap: 24,
    }}>
      {/* Top row: circle button + track info + timestamp */}
      <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
        <button
          type="button"
          onClick={handlePlayPause}
          aria-label={`${playing ? "Pause" : "Play"} ${track.ariaName ?? track.title}`}
          onTouchStart={() => setPlayPressed(true)}
          onTouchEnd={() => setPlayPressed(false)}
          onTouchCancel={() => setPlayPressed(false)}
          style={{ width: 40, height: 40, borderRadius: "50%", border: "1.5px solid #111111", background: "transparent", cursor: wsReady ? "pointer" : "default", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, transition: "transform 0.1s ease, opacity 0.1s ease", transform: isMobile && playPressed ? "scale(0.96)" : "scale(1)", opacity: isMobile && playPressed ? 0.75 : 1 }}
        >
          {playing
            ? <svg width="13" height="13" viewBox="0 0 24 24" fill="#111111"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>
            : <svg width="13" height="13" viewBox="0 0 24 24" fill="#111111" style={{ marginLeft: 2 }}><polygon points="5,3 19,12 5,21"/></svg>}
        </button>
        <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
          <div>
            <div style={{ fontFamily: "var(--font-body)", fontSize: 16, fontWeight: 600, letterSpacing: "0.05em", textTransform: "uppercase", color: "#111111", lineHeight: 1.2 }}>
              {track.title}
            </div>
            {track.credit !== null && (
              <div style={{ fontFamily: "var(--font-body)", fontSize: 16, fontWeight: 500, color: "#5A5A5A", marginTop: 4, lineHeight: 1.2 }}>
                {track.credit ?? "Cooper Mapes"}
              </div>
            )}
          </div>
          <div style={{ fontFamily: "var(--font-body)", fontSize: 16, fontWeight: 500, color: "#5A5A5A", letterSpacing: ".5px", fontVariantNumeric: "tabular-nums", flexShrink: 0 /* equal-width digits so the time doesn't shift as it counts */ }}>
            {Math.floor(elapsed / 60)}:{String(Math.floor(elapsed % 60)).padStart(2, "0")}/{track.length}
          </div>
        </div>
      </div>
      {/* Waveform: always in the DOM so WaveSurfer keeps its container */}
      <div ref={waveRef} style={{ width: "100%" }} />
    </div>
  );
}
