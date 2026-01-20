
import React from 'react';
import * as ReactRouterDOM from 'react-router-dom';
const { useNavigate } = ReactRouterDOM;

const NotificationPage: React.FC = () => {
  const navigate = useNavigate();

  // Cleaned up notifications to remove fake financial transactions
  const alerts = [
    { title: 'Welcome Member', desc: 'Welcome to NEW DELHI Lottery! Get ready for a world-class gaming experience.', time: 'Just now' },
    { title: 'Security Alert', desc: 'Always keep your password private. Our support will never ask for your login credentials.', time: '1h ago' },
    { title: 'Official Channel', desc: 'Join our official Telegram channel for exclusive gift codes and daily predictions.', time: '3h ago' },
  ];

  return (
    <div className="flex flex-col min-h-screen bg-[#000521] text-white">
      <div className="p-4 flex items-center space-x-4 border-b border-white/5 sticky top-0 bg-[#000521] z-50">
         <button onClick={() => navigate(-1)} className="p-2 hover:bg-white/5 rounded-full transition-all active:scale-90">
           <svg className="w-6 h-6 text-[#00ffd5]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
             <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
           </svg>
         </button>
         <h1 className="font-black text-sm uppercase tracking-widest">Notifications</h1>
      </div>

      <div className="p-4 space-y-4">
        {alerts.length > 0 ? alerts.map((alert, i) => (
          <div key={i} className="bg-[#000a3d] p-5 rounded-2xl border border-white/5 shadow-xl animate-in slide-in-from-bottom duration-300" style={{ animationDelay: `${i * 100}ms` }}>
            <div className="flex justify-between items-start mb-2">
               <h3 className="font-black text-[#00ffd5] text-sm uppercase">{alert.title}</h3>
               <span className="text-[9px] text-gray-500 font-bold">{alert.time}</span>
            </div>
            <p className="text-[11px] text-gray-400 font-bold leading-relaxed">{alert.desc}</p>
          </div>
        )) : (
          <div className="py-20 flex flex-col items-center justify-center text-gray-600 opacity-20">
            <svg className="w-16 h-16 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" /></svg>
            <p className="font-black uppercase tracking-widest text-[10px]">No notifications</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default NotificationPage;
