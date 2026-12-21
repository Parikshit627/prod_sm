import React, { useEffect, useRef } from 'react';

interface AudioLevelMeterProps {
  track?: MediaStreamTrack | null;
  label?: string;
  dark?: boolean;
}

/**
 * Small live voice-level graph driven by the Web Audio AnalyserNode.
 * It never routes audio to the speakers; it only reads frequency data so
 * there is no echo risk. Used on both the owner and surveyor screens.
 */
export function AudioLevelMeter({ track, label = 'Mic', dark = false }: AudioLevelMeterProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx2d = canvas.getContext('2d');
    if (!ctx2d) return;

    const width = canvas.width;
    const height = canvas.height;
    const bars = 16;
    const gap = 2;
    const barWidth = (width - gap * (bars - 1)) / bars;

    const drawIdle = () => {
      ctx2d.clearRect(0, 0, width, height);
      ctx2d.fillStyle = dark ? 'rgba(148,163,184,0.35)' : 'rgba(148,163,184,0.55)';
      for (let i = 0; i < bars; i++) {
        const x = i * (barWidth + gap);
        ctx2d.fillRect(x, height - 3, barWidth, 3);
      }
    };

    if (!track || track.readyState === 'ended') {
      drawIdle();
      return;
    }

    const AudioContextCtor: any =
      (window as any).AudioContext || (window as any).webkitAudioContext;
    if (!AudioContextCtor) {
      drawIdle();
      return;
    }

    let rafId = 0;
    let audioContext: any = null;
    let source: any = null;
    let analyser: any = null;
    let data: Uint8Array | null = null;
    let resumeHandler: (() => void) | null = null;

    try {
      audioContext = new AudioContextCtor();
      resumeHandler = () => {
        try {
          const resumed = audioContext?.resume?.();
          if (resumed && typeof resumed.catch === 'function') {
            resumed.catch(() => undefined);
          }
        } catch {
          // ignore
        }
      };
      resumeHandler();
      window.addEventListener('pointerdown', resumeHandler);

      source = audioContext.createMediaStreamSource(new MediaStream([track]));
      analyser = audioContext.createAnalyser();
      analyser.fftSize = 256;
      analyser.smoothingTimeConstant = 0.75;
      source.connect(analyser);
      data = new Uint8Array(analyser.frequencyBinCount);

      const draw = () => {
        if (!canvasRef.current || !analyser || !data) return;
        analyser.getByteFrequencyData(data);
        ctx2d.clearRect(0, 0, width, height);

        const usableBins = Math.min(data.length, 80);
        for (let i = 0; i < bars; i++) {
          const start = Math.floor((i / bars) * usableBins);
          const end = Math.max(start + 1, Math.floor(((i + 1) / bars) * usableBins));
          let sum = 0;
          for (let j = start; j < end; j++) {
            sum += data[j];
          }
          const average = sum / (end - start);
          const level = Math.min(1, Math.pow(average / 180, 1.2));
          const barHeight = Math.max(2, level * height);
          const x = i * (barWidth + gap);

          ctx2d.fillStyle = level > 0.75 ? '#f87171' : level > 0.4 ? '#fbbf24' : '#34d399';
          ctx2d.fillRect(x, height - barHeight, barWidth, barHeight);
        }
        rafId = requestAnimationFrame(draw);
      };
      draw();
    } catch {
      drawIdle();
    }

    return () => {
      cancelAnimationFrame(rafId);
      if (resumeHandler) {
        window.removeEventListener('pointerdown', resumeHandler);
      }
      try {
        source?.disconnect();
      } catch {
        // ignore
      }
      try {
        analyser?.disconnect();
      } catch {
        // ignore
      }
      try {
        const closed = audioContext?.close?.();
        if (closed && typeof closed.catch === 'function') {
          closed.catch(() => undefined);
        }
      } catch {
        // ignore
      }
      drawIdle();
    };
  }, [track, dark]);

  return (
    <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }} title={label}>
      <canvas
        ref={canvasRef}
        width={92}
        height={24}
        style={{ width: 92, height: 24, display: 'block' }}
      />
      <span
        style={{
          fontSize: 10,
          lineHeight: '12px',
          letterSpacing: '0.03em',
          textTransform: 'uppercase',
          color: dark ? '#94a3b8' : '#64748b',
          whiteSpace: 'nowrap',
        }}
      >
        {label}
      </span>
    </div>
  );
}
