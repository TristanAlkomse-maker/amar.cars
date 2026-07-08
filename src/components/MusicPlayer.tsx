import { useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX, Sparkles } from 'lucide-react';

export default function MusicPlayer() {
  const [isPlaying, setIsPlaying] = useState(false);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const oscillatorsRef = useRef<OscillatorNode[]>([]);
  const gainNodesRef = useRef<GainNode[]>([]);
  const filterRef = useRef<BiquadFilterNode | null>(null);

  const startSynth = () => {
    try {
      // Initialize Audio Context
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      const ctx = new AudioCtx();
      audioCtxRef.current = ctx;

      // Create a master Lowpass filter for warm/dark luxury lounge vibes
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(450, ctx.currentTime);
      filter.Q.setValueAtTime(1.5, ctx.currentTime);
      filter.connect(ctx.destination);
      filterRef.current = filter;

      // Base golden chord frequencies (luxurious major 7th and 9th sweeps)
      const baseFreqs = [110, 165, 220, 275, 330]; // A2, E3, A3, C#4, E4

      baseFreqs.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(freq, ctx.currentTime);

        // Add very subtle detuning for luxury chorus thickness
        osc.detune.setValueAtTime((idx - 2) * 8, ctx.currentTime);

        const gainNode = ctx.createGain();
        // Lower volume per oscillator to prevent clipping
        gainNode.gain.setValueAtTime(0, ctx.currentTime);
        // Slowly ramp up volume for ambient swelling
        gainNode.gain.linearRampToValueAtTime(0.04, ctx.currentTime + 3);

        osc.connect(gainNode);
        gainNode.connect(filter);
        osc.start();

        oscillatorsRef.current.push(osc);
        gainNodesRef.current.push(gainNode);
      });

      // Ambient sweep automation (LFO simulating filter sweep)
      let time = ctx.currentTime;
      const sweepFilter = () => {
        if (!filterRef.current || !audioCtxRef.current) return;
        const now = audioCtxRef.current.currentTime;
        const targetFreq = 300 + Math.sin(now * 0.25) * 150; // slow modulation
        filterRef.current.frequency.setTargetAtTime(targetFreq, now, 0.5);
      };

      const timer = setInterval(sweepFilter, 300);
      (window as any)._sweepTimer = timer;

      setIsPlaying(true);
    } catch (e) {
      console.error('Failed to initialize Web Audio:', e);
    }
  };

  const stopSynth = () => {
    // Ramp down volume first for a smooth fade out
    if (gainNodesRef.current.length > 0 && audioCtxRef.current) {
      const now = audioCtxRef.current.currentTime;
      gainNodesRef.current.forEach(gainNode => {
        gainNode.gain.cancelScheduledValues(now);
        gainNode.gain.setValueAtTime(gainNode.gain.value, now);
        gainNode.gain.linearRampToValueAtTime(0, now + 1.2);
      });
    }

    // Stop oscillators after fade out
    setTimeout(() => {
      oscillatorsRef.current.forEach((osc) => {
        try {
          osc.stop();
        } catch (_) {}
      });
      oscillatorsRef.current = [];
      gainNodesRef.current = [];

      if (audioCtxRef.current) {
        try {
          audioCtxRef.current.close();
        } catch (_) {}
        audioCtxRef.current = null;
      }

      if ((window as any)._sweepTimer) {
        clearInterval((window as any)._sweepTimer);
      }

      setIsPlaying(false);
    }, 1300);
  };

  const togglePlayback = () => {
    if (isPlaying) {
      stopSynth();
    } else {
      startSynth();
    }
  };

  useEffect(() => {
    return () => {
      // Cleanup on unmount
      oscillatorsRef.current.forEach((osc) => {
        try {
          osc.stop();
        } catch (_) {}
      });
      if (audioCtxRef.current) {
        try {
          audioCtxRef.current.close();
        } catch (_) {}
      }
      if ((window as any)._sweepTimer) {
        clearInterval((window as any)._sweepTimer);
      }
    };
  }, []);

  return (
    <div className="flex items-center gap-3 bg-black/70 backdrop-blur-md border border-white/10 px-4 py-2.5 rounded-full shadow-lg">
      <div className="flex flex-col text-right">
        <span className="text-[8px] text-amber-500/80 font-bold uppercase tracking-[0.25em] flex items-center gap-1 justify-end">
          <Sparkles className="w-2.5 h-2.5" /> AMBIENT SOUNDTRACK
        </span>
        <span className="text-[10px] text-white/50 tracking-wider font-mono uppercase mt-0.5">
          {isPlaying ? 'ACTIVE_LOUNGE_SYNTH' : 'SYSTEM_MUTED'}
        </span>
      </div>

      <button
        onClick={togglePlayback}
        className={`p-2.5 rounded-full border transition-all duration-300 ${
          isPlaying
            ? 'bg-amber-500 border-amber-500 text-black shadow-amber-500/20'
            : 'bg-white/5 border-white/10 text-white/70 hover:text-white hover:border-white/20'
        }`}
        title={isPlaying ? 'Mute Atmosphere' : 'Play Luxury Atmosphere'}
      >
        {isPlaying ? <Volume2 className="w-4 h-4 animate-bounce" /> : <VolumeX className="w-4 h-4" />}
      </button>

      {/* Dynamic graphic visualizer bars */}
      {isPlaying && (
        <div className="flex items-end gap-0.5 h-4 w-6 pl-1 pr-1">
          <div className="w-0.5 bg-amber-500/90 h-full animate-pulse" style={{ animationDuration: '0.6s' }} />
          <div className="w-0.5 bg-amber-500/90 h-full animate-pulse" style={{ animationDuration: '0.8s', animationDelay: '0.2s' }} />
          <div className="w-0.5 bg-amber-500/90 h-full animate-pulse" style={{ animationDuration: '0.5s', animationDelay: '0.4s' }} />
          <div className="w-0.5 bg-amber-500/90 h-full animate-pulse" style={{ animationDuration: '0.7s', animationDelay: '0.1s' }} />
        </div>
      )}
    </div>
  );
}
