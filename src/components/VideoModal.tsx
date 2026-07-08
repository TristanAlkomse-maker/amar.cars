import { useEffect, useState } from 'react';
import { X, Play, Volume2, VolumeX, Maximize2, Sparkles, Activity } from 'lucide-react';

interface VideoModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function VideoModal({ isOpen, onClose }: VideoModalProps) {
  const [isMuted, setIsMuted] = useState(true);
  const [speed, setSpeed] = useState(0);
  const [rpm, setRpm] = useState(1.2);
  const [gear, setGear] = useState('N');

  // Simulate active telemetry HUD overlay on the video
  useEffect(() => {
    if (!isOpen) return;

    const interval = setInterval(() => {
      // Simulate accelerating and shifting gears
      setSpeed((prevSpeed) => {
        let next = prevSpeed + Math.floor(Math.random() * 8) + 2;
        if (next > 194) {
          // loop back
          setGear('1');
          return 0;
        }

        // Shifting gears logic based on speed
        if (next < 15) {
          setGear('1');
          setRpm(1.5 + (next / 15) * 5.5);
        } else if (next < 35) {
          setGear('2');
          setRpm(2.0 + ((next - 15) / 20) * 5.0);
        } else if (next < 65) {
          setGear('3');
          setRpm(2.2 + ((next - 35) / 30) * 4.8);
        } else if (next < 100) {
          setGear('4');
          setRpm(2.4 + ((next - 65) / 35) * 4.5);
        } else if (next < 145) {
          setGear('5');
          setRpm(2.5 + ((next - 100) / 45) * 4.2);
        } else {
          setGear('6');
          setRpm(2.8 + ((next - 145) / 50) * 4.0);
        }

        return next;
      });
    }, 120);

    return () => clearInterval(interval);
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 backdrop-blur-xl transition-all duration-300">
      {/* Container with golden border highlight */}
      <div className="relative w-full max-w-5xl aspect-video mx-4 bg-[#0a0a0a] border border-amber-500/20 shadow-2xl rounded-sm overflow-hidden group">
        
        {/* Actual background video */}
        <video
          className="w-full h-full object-cover"
          autoPlay
          loop
          muted={isMuted}
          playsInline
          src="https://assets.mixkit.co/videos/preview/mixkit-black-sports-car-parked-at-sunset-41712-large.mp4"
        />

        {/* Ambient Dark Gradients */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/60 pointer-events-none" />

        {/* TOP PANEL: Controls and Title */}
        <div className="absolute top-0 left-0 right-0 p-4 flex items-center justify-between pointer-events-auto">
          <div className="flex items-center gap-3">
            <span className="bg-amber-500 text-black text-[10px] font-bold px-2 py-0.5 tracking-wider uppercase rounded-sm flex items-center gap-1 animate-pulse">
              <Activity className="w-3 h-3" /> LIVE HUD
            </span>
            <span className="text-white font-cinzel text-sm tracking-widest hidden sm:inline">
              LUXORA CINEMATIC SHOWCASE
            </span>
          </div>

          <div className="flex items-center gap-2">
            {/* Mute button */}
            <button
              onClick={() => setIsMuted(!isMuted)}
              className="p-2 bg-black/55 text-white hover:text-amber-500 border border-white/10 hover:border-amber-500/30 rounded-full transition-all"
              title={isMuted ? 'Unmute Engine Sound' : 'Mute Engine Sound'}
            >
              {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>
            
            {/* Close button */}
            <button
              onClick={onClose}
              className="p-2 bg-black/55 text-white hover:text-red-400 border border-white/10 hover:border-red-500/30 rounded-full transition-all"
              title="Close Cinematic"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* BOTTOM HUD PANEL: Interactive Car Telemetry Overlay */}
        <div className="absolute bottom-4 left-4 right-4 grid grid-cols-3 gap-2 sm:gap-4 p-3 bg-black/75 border border-white/10 rounded-sm backdrop-blur-md pointer-events-none">
          {/* RPM GAUGE */}
          <div className="flex flex-col justify-center border-r border-white/10 pr-2">
            <span className="text-[10px] text-white/40 tracking-wider font-semibold">ENGINE SPEED</span>
            <div className="flex items-baseline gap-1 mt-0.5">
              <span className="text-lg sm:text-2xl font-mono font-bold text-amber-500">
                {rpm.toFixed(1)}
              </span>
              <span className="text-[10px] text-white/60 font-semibold font-mono">x1000 RPM</span>
            </div>
            {/* Bar indicator */}
            <div className="w-full bg-white/10 h-1 mt-1 rounded-full overflow-hidden">
              <div 
                className="bg-gradient-to-r from-amber-500 to-red-500 h-full transition-all duration-100" 
                style={{ width: `${(rpm / 8) * 100}%` }}
              />
            </div>
          </div>

          {/* DIGITAL SPEEDOMETER */}
          <div className="flex flex-col items-center justify-center border-r border-white/10">
            <span className="text-[10px] text-white/40 tracking-wider font-semibold">VELOCITY</span>
            <div className="flex items-baseline gap-1">
              <span className="text-xl sm:text-3xl font-mono font-bold text-white tracking-tight leading-none">
                {speed}
              </span>
              <span className="text-[10px] text-amber-500 font-semibold">MPH</span>
            </div>
          </div>

          {/* ACTIVE GEAR INDICATOR */}
          <div className="flex flex-col items-end justify-center pl-2">
            <span className="text-[10px] text-white/40 tracking-wider font-semibold">GEARBOX</span>
            <div className="flex items-center gap-1.5 mt-0.5">
              <span className="text-[10px] text-white/50 font-mono font-semibold">ACTIVE:</span>
              <span className="text-lg sm:text-2xl font-mono font-extrabold text-amber-500 bg-amber-500/10 px-2 rounded-sm border border-amber-500/20">
                {gear}
              </span>
            </div>
          </div>
        </div>

        {/* Cinematic watermarks/borders */}
        <div className="absolute top-1/2 left-4 -translate-y-1/2 flex flex-col gap-1 items-center opacity-30 pointer-events-none group-hover:opacity-75 transition-all">
          <div className="w-1.5 h-1.5 rounded-full bg-amber-500" />
          <div className="w-px h-12 bg-amber-500/40" />
          <span className="text-[9px] text-amber-500 font-mono rotate-90 my-4 tracking-widest uppercase">LATERAL_G</span>
          <div className="w-px h-12 bg-amber-500/40" />
          <div className="w-1.5 h-1.5 rounded-full bg-amber-500" />
        </div>
      </div>
    </div>
  );
}
