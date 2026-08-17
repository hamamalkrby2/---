import React from 'react';

interface OfficialAppLogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showText?: boolean;
  showBorder?: boolean;
  subtitle?: string;
}

export const OfficialAppLogo: React.FC<OfficialAppLogoProps> = ({
  className = '',
  size = 'md',
  showText = false,
  showBorder = true,
  subtitle
}) => {
  const sizeMap = {
    sm: 'w-10 h-14',
    md: 'w-16 h-22',
    lg: 'w-24 h-32',
    xl: 'w-32 h-44'
  };

  const dimensions = sizeMap[size];

  return (
    <div className={`flex flex-col items-center justify-center select-none ${className}`}>
      <div className={`relative ${dimensions} flex items-center justify-center`}>
        {/* Outer Glow & Background Container */}
        <div className="absolute inset-0 bg-[#0D2723] rounded-t-[50px] rounded-b-2xl border-2 border-[#CBA135] shadow-[0_0_25px_rgba(203,161,53,0.3)] overflow-hidden flex items-center justify-center">
          
          {/* Decorative Background Rays */}
          <svg viewBox="0 0 100 130" className="w-full h-full text-[#CBA135]" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <radialGradient id="logoGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#E6C27A" stopOpacity="0.3" />
                <stop offset="100%" stopColor="#0D2723" stopOpacity="0" />
              </radialGradient>
              <linearGradient id="goldGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#FCF7E8" />
                <stop offset="40%" stopColor="#E6C27A" />
                <stop offset="80%" stopColor="#CBA135" />
                <stop offset="100%" stopColor="#9A7B20" />
              </linearGradient>
            </defs>

            {/* Glowing background behind tree */}
            <circle cx="50" cy="55" r="35" fill="url(#logoGlow)" />

            {/* Outer Arch Frame (Islamic Portal) */}
            <path 
              d="M 15,115 L 15,55 C 15,25 30,10 50,10 C 70,10 85,25 85,55 L 85,115" 
              stroke="url(#goldGradient)" 
              fill="none" 
              strokeWidth="2.5" 
              strokeLinecap="round" 
            />
            <path 
              d="M 20,115 L 20,57 C 20,29 33,15 50,15 C 67,15 80,29 80,57 L 80,115" 
              stroke="#18362B" 
              fill="none" 
              strokeWidth="1.5" 
            />

            {/* Dome Crescent and Star Top */}
            <path d="M 47,3 A 3.5,3.5 0 1,1 53,6.5 A 2.5,2.5 0 1,0 47,3" fill="url(#goldGradient)" />
            <polygon points="53,2.5 54,4.5 56,4.5 54.5,5.5 55,7.5 53,6.5 51,7.5 51.5,5.5 50,4.5 52,4.5" fill="url(#goldGradient)" />

            {/* The Blessed Tree (الشجرة المباركة - سدرة المنتهى) */}
            {/* Trunk */}
            <path 
              d="M 50,88 C 49,75 46,65 50,50 C 52,40 50,30 50,28 C 50,30 48,40 50,50 C 54,65 51,75 50,88 Z" 
              fill="url(#goldGradient)" 
            />
            {/* Branches & Foliage Loops (Sidrat Tree Canopy) */}
            <path d="M 50,42 C 40,38 30,42 25,35 C 28,30 38,32 50,38" fill="none" stroke="url(#goldGradient)" strokeWidth="1.2" strokeLinecap="round" />
            <path d="M 50,42 C 60,38 70,42 75,35 C 72,30 62,32 50,38" fill="none" stroke="url(#goldGradient)" strokeWidth="1.2" strokeLinecap="round" />
            
            <path d="M 50,50 C 38,46 28,52 22,46 C 26,40 38,42 50,47" fill="none" stroke="url(#goldGradient)" strokeWidth="1.2" strokeLinecap="round" />
            <path d="M 50,50 C 62,46 72,52 78,46 C 74,40 62,42 50,47" fill="none" stroke="url(#goldGradient)" strokeWidth="1.2" strokeLinecap="round" />

            <path d="M 50,58 C 36,55 26,62 20,58 C 24,52 36,54 50,56" fill="none" stroke="url(#goldGradient)" strokeWidth="1.2" strokeLinecap="round" />
            <path d="M 50,58 C 64,55 74,62 80,58 C 76,52 64,54 50,56" fill="none" stroke="url(#goldGradient)" strokeWidth="1.2" strokeLinecap="round" />

            {/* Tree Leaves (Glowing Gold Dots) */}
            <circle cx="25" cy="35" r="2" fill="#FCF7E8" />
            <circle cx="75" cy="35" r="2" fill="#FCF7E8" />
            <circle cx="22" cy="46" r="2" fill="#E6C27A" />
            <circle cx="78" cy="46" r="2" fill="#E6C27A" />
            <circle cx="20" cy="58" r="1.8" fill="#CBA135" />
            <circle cx="80" cy="58" r="1.8" fill="#CBA135" />
            <circle cx="35" cy="28" r="2.2" fill="#FCF7E8" />
            <circle cx="65" cy="28" r="2.2" fill="#FCF7E8" />
            <circle cx="50" cy="22" r="2.5" fill="#E6C27A" />

            {/* The Holy Quran on Wooden/Gold Rehal Stand (المصحف الشريف) */}
            {/* Wooden Rehal X-Stand Base */}
            <path d="M 32,105 L 68,85 M 68,105 L 32,85" stroke="url(#goldGradient)" strokeWidth="2" strokeLinecap="round" />
            <path d="M 30,107 L 70,107" stroke="#CBA135" strokeWidth="1.5" strokeLinecap="round" />

            {/* Open Holy Quran Book Pages */}
            {/* Book Base Glow */}
            <path d="M 30,86 Q 50,92 70,86 L 70,75 Q 50,81 30,75 Z" fill="#0D2723" stroke="url(#goldGradient)" strokeWidth="1" />
            {/* Left Page */}
            <path d="M 31,76 Q 49,81 50,88 L 50,77 Q 49,70 31,76 Z" fill="#FCF7E8" stroke="#CBA135" strokeWidth="0.8" />
            {/* Right Page */}
            <path d="M 69,76 Q 51,81 50,88 L 50,77 Q 51,70 69,76 Z" fill="#FCF7E8" stroke="#CBA135" strokeWidth="0.8" />
            
            {/* Quran Calligraphy Lines Simulation */}
            <line x1="35" y1="76" x2="46" y2="79" stroke="#CBA135" strokeWidth="0.8" opacity="0.8" />
            <line x1="34" y1="79" x2="46" y2="82" stroke="#CBA135" strokeWidth="0.8" opacity="0.8" />
            <line x1="35" y1="82" x2="45" y2="85" stroke="#CBA135" strokeWidth="0.8" opacity="0.8" />

            <line x1="65" y1="76" x2="54" y2="79" stroke="#CBA135" strokeWidth="0.8" opacity="0.8" />
            <line x1="66" y1="79" x2="54" y2="82" stroke="#CBA135" strokeWidth="0.8" opacity="0.8" />
            <line x1="65" y1="82" x2="55" y2="85" stroke="#CBA135" strokeWidth="0.8" opacity="0.8" />

            {/* Center Book Ribbon Bookmark (الفصل) */}
            <path d="M 50,77 L 50,93 L 48,91 L 50,93 L 52,91 Z" fill="#E6C27A" stroke="#CBA135" strokeWidth="0.6" />

            {/* Sparkles */}
            <circle cx="14" cy="30" r="1.2" fill="#E6C27A" className="animate-pulse" />
            <circle cx="86" cy="30" r="1.2" fill="#E6C27A" className="animate-pulse" />
            <circle cx="50" cy="18" r="1.5" fill="#FCF7E8" className="animate-ping" style={{ animationDuration: '3s' }} />
          </svg>
        </div>
      </div>

      {showText && (
        <div className="mt-2 text-center">
          <h1 className="text-2xl font-normal font-['Amiri'] text-[#E6C27A] leading-tight">
            سِدرَة المنتهَى
          </h1>
          {subtitle ? (
            <p className="text-[10px] text-[#A2ADA7] mt-0.5 font-['Tajawal']">{subtitle}</p>
          ) : (
            <p className="text-[10px] text-[#A2ADA7] mt-0.5 font-['Tajawal']">فكرة وتطوير وتنفيذ: همام الكربي</p>
          )}
        </div>
      )}
    </div>
  );
};

export const OfficialLogoIcon: React.FC<{ className?: string }> = ({ className = "w-5 h-5" }) => {
  return (
    <div className={`relative inline-flex items-center justify-center shrink-0 ${className}`}>
      <svg viewBox="0 0 100 130" className="w-full h-full text-[#CBA135] overflow-visible" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <radialGradient id="miniLogoGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#E6C27A" stopOpacity="0.4" />
            <stop offset="100%" stopColor="#0D2723" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="miniGoldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FCF7E8" />
            <stop offset="40%" stopColor="#E6C27A" />
            <stop offset="80%" stopColor="#CBA135" />
            <stop offset="100%" stopColor="#9A7B20" />
          </linearGradient>
        </defs>

        {/* Outer Arch Frame */}
        <path 
          d="M 15,115 L 15,55 C 15,25 30,10 50,10 C 70,10 85,25 85,55 L 85,115" 
          stroke="url(#miniGoldGrad)" 
          fill="#0D2723" 
          strokeWidth="4" 
          strokeLinecap="round" 
        />

        {/* Dome Crescent and Star Top */}
        <path d="M 47,3 A 3.5,3.5 0 1,1 53,6.5 A 2.5,2.5 0 1,0 47,3" fill="url(#miniGoldGrad)" />
        <polygon points="53,2.5 54,4.5 56,4.5 54.5,5.5 55,7.5 53,6.5 51,7.5 51.5,5.5 50,4.5 52,4.5" fill="url(#miniGoldGrad)" />

        {/* Tree Trunk */}
        <path 
          d="M 50,88 C 49,75 46,65 50,50 C 52,40 50,30 50,28 C 50,30 48,40 50,50 C 54,65 51,75 50,88 Z" 
          fill="url(#miniGoldGrad)" 
        />
        {/* Branches */}
        <path d="M 50,42 C 40,38 30,42 25,35 C 28,30 38,32 50,38" fill="none" stroke="url(#miniGoldGrad)" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M 50,42 C 60,38 70,42 75,35 C 72,30 62,32 50,38" fill="none" stroke="url(#miniGoldGrad)" strokeWidth="2.5" strokeLinecap="round" />
        
        <path d="M 50,50 C 38,46 28,52 22,46 C 26,40 38,42 50,47" fill="none" stroke="url(#miniGoldGrad)" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M 50,50 C 62,46 72,52 78,46 C 74,40 62,42 50,47" fill="none" stroke="url(#miniGoldGrad)" strokeWidth="2.5" strokeLinecap="round" />

        {/* Open Quran Book */}
        <path d="M 30,86 Q 50,92 70,86 L 70,75 Q 50,81 30,75 Z" fill="#0D2723" stroke="url(#miniGoldGrad)" strokeWidth="2" />
        <path d="M 31,76 Q 49,81 50,88 L 50,77 Q 49,70 31,76 Z" fill="#FCF7E8" stroke="#CBA135" strokeWidth="1.5" />
        <path d="M 69,76 Q 51,81 50,88 L 50,77 Q 51,70 69,76 Z" fill="#FCF7E8" stroke="#CBA135" strokeWidth="1.5" />
      </svg>
    </div>
  );
};
