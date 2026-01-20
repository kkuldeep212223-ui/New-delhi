
import React, { useState, useRef, useEffect } from 'react';

const FloatingService: React.FC = () => {
  const [position, setPosition] = useState({ x: 20, y: window.innerHeight / 2 });
  const [isDragging, setIsDragging] = useState(false);
  const dragRef = useRef<{ offsetX: number; offsetY: number } | null>(null);

  const handleMouseDown = (e: React.MouseEvent | React.TouchEvent) => {
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
    
    setIsDragging(true);
    dragRef.current = {
      offsetX: clientX - position.x,
      offsetY: clientY - position.y,
    };
  };

  useEffect(() => {
    const handleMove = (e: MouseEvent | TouchEvent) => {
      if (!isDragging || !dragRef.current) return;
      
      const clientX = 'touches' in e ? (e as TouchEvent).touches[0].clientX : (e as MouseEvent).clientX;
      const clientY = 'touches' in e ? (e as TouchEvent).touches[0].clientY : (e as MouseEvent).clientY;

      const newX = Math.max(0, Math.min(window.innerWidth - 60, clientX - dragRef.current.offsetX));
      const newY = Math.max(0, Math.min(window.innerHeight - 150, clientY - dragRef.current.offsetY));

      setPosition({ x: newX, y: newY });
    };

    const handleUp = () => {
      setIsDragging(false);
      dragRef.current = null;
    };

    if (isDragging) {
      window.addEventListener('mousemove', handleMove);
      window.addEventListener('mouseup', handleUp);
      window.addEventListener('touchmove', handleMove);
      window.addEventListener('touchend', handleUp);
    }

    return () => {
      window.removeEventListener('mousemove', handleMove);
      window.removeEventListener('mouseup', handleUp);
      window.removeEventListener('touchmove', handleMove);
      window.removeEventListener('touchend', handleUp);
    };
  }, [isDragging]);

  const openLink = (url: string) => {
    if (!isDragging) {
      window.open(url, '_blank');
    }
  };

  return (
    <div 
      className="fixed z-[9999] flex flex-col space-y-3 cursor-grab active:cursor-grabbing select-none pointer-events-auto"
      style={{ 
        left: `${position.x}px`, 
        top: `${position.y}px`,
        touchAction: 'none'
      }}
      onMouseDown={handleMouseDown}
      onTouchStart={handleMouseDown}
    >
      {/* Customer Service */}
      <div 
        onClick={() => openLink('https://t.me/yonobabu')}
        className="group relative flex items-center justify-center w-14 h-14 bg-gradient-to-br from-blue-400 to-blue-600 rounded-full shadow-[0_8px_20px_rgba(0,0,0,0.4)] border-2 border-white/20 active:scale-90 transition-transform"
      >
        <span className="text-2xl">💬</span>
        <div className="absolute left-16 bg-black/80 text-white text-[8px] font-black px-2 py-1 rounded-md opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none uppercase tracking-widest border border-white/10">
          Support
        </div>
      </div>

      {/* Telegram Channel */}
      <div 
        onClick={() => openLink('https://t.me/newdelhi88')}
        className="group relative flex items-center justify-center w-14 h-14 bg-gradient-to-br from-cyan-400 to-cyan-600 rounded-full shadow-[0_8px_20px_rgba(0,0,0,0.4)] border-2 border-white/20 active:scale-90 transition-transform"
      >
        <img src="https://upload.wikimedia.org/wikipedia/commons/8/82/Telegram_logo.svg" className="w-8 h-8" alt="Telegram" />
        <div className="absolute left-16 bg-black/80 text-white text-[8px] font-black px-2 py-1 rounded-md opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none uppercase tracking-widest border border-white/10">
          Channel
        </div>
      </div>
    </div>
  );
};

export default FloatingService;
