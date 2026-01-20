
import React from 'react';
import * as ReactRouterDOM from 'react-router-dom';
const { useNavigate, useLocation } = ReactRouterDOM;

const Navbar: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const navItems = [
    { label: 'Home', path: '/', icon: '🏠' },
    { label: 'Activity', path: '/activity', icon: '📢' },
    { label: 'Promotion', path: '/promotion', icon: '🚀' },
    { label: 'Wallet', path: '/wallet', icon: '💰' },
    { label: 'Profile', path: '/profile', icon: '👤' }
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 max-w-md mx-auto bg-[#000a3d]/90 border-t border-white/5 flex justify-around items-center h-20 shadow-[0_-10px_40px_rgba(0,0,0,0.5)] z-40 px-2 rounded-t-[2.5rem] backdrop-blur-xl">
      {navItems.map(item => {
        const isActive = location.pathname === item.path;
        return (
          <button 
            key={item.label}
            onClick={() => navigate(item.path)}
            className="flex flex-col items-center flex-1 py-1 relative group active:scale-90 transition-all duration-300"
          >
            <span className={`text-xl mb-1.5 transition-all duration-500 transform ${isActive ? 'scale-125 -translate-y-2 text-[#00ffd5]' : 'opacity-40 grayscale scale-100 translate-y-0'}`}>
              {item.icon}
            </span>
            <span className={`text-[7px] font-black uppercase tracking-tight transition-all duration-300 ${isActive ? 'text-[#00ffd5] opacity-100' : 'text-gray-500 opacity-60'}`}>
              {item.label}
            </span>
            {isActive && (
              <div className="absolute -top-3 w-8 h-1.5 bg-[#00ffd5] rounded-full shadow-[0_5px_15px_rgba(0,255,213,0.6)] animate-in fade-in zoom-in duration-300 active-tab-glow"></div>
            )}
          </button>
        );
      })}
    </div>
  );
};

export default Navbar;
