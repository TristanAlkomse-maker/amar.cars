import { useEffect, useState } from 'react';
import { LucideIcon } from 'lucide-react';

interface CountUpMetricProps {
  label: string;
  target: number;
  suffix: string;
  Icon: LucideIcon;
  SubIcon: LucideIcon;
}

export default function CountUpMetric({
  label,
  target,
  suffix,
  Icon,
  SubIcon,
}: CountUpMetricProps) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let start = 0;
    const end = target;
    if (end === 0) return;

    // Adjust duration based on value size
    const duration = 1500; 
    const stepTime = Math.max(Math.floor(duration / end), 15);
    
    const timer = setInterval(() => {
      start += Math.ceil(end / 60); // increment proportionally
      if (start >= end) {
        setCount(end);
        clearInterval(timer);
      } else {
        setCount(start);
      }
    }, stepTime);

    return () => clearInterval(timer);
  }, [target]);

  // Format larger numbers like 10000 -> 10
  const formatValue = (val: number) => {
    if (val >= 10000) {
      return (val / 1000).toFixed(0);
    }
    return val;
  };

  const isArabic = /[\u0600-\u06FF]/.test(label);

  return (
    <div className="flex flex-col items-start gap-0.5 p-2 rounded-lg hover:bg-white/5 transition-all duration-300 w-full select-none">
      {/* Large Stat Number */}
      <span className="font-sans text-2xl sm:text-3xl font-bold text-[#f2efeb] leading-none mb-1">
        {formatValue(count)}
        {suffix}
      </span>
      
      {/* Label styled with Amiri & Red accent */}
      <div className="flex items-center gap-1.5 mt-1">
        <Icon className="w-4 h-4 text-red-500 stroke-[2] shrink-0" />
        <span className="font-amiri text-red-500 font-bold text-sm sm:text-base md:text-lg leading-none">
          {label}
        </span>
      </div>
    </div>
  );
}
