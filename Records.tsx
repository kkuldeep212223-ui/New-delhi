
import React, { useState } from 'react';
import * as ReactRouterDOM from 'react-router-dom';
const { useNavigate } = ReactRouterDOM;

import { useGame } from '../App';

const Records: React.FC = () => {
  const navigate = useNavigate();
  const { currentUser, bets, deposits, withdrawals } = useGame();
  const [tab, setTab] = useState<'bets' | 'deposits' | 'withdrawals'>('bets');

  const userBets = bets.filter(b => b.userId === currentUser?.id).sort((a,b) => b.timestamp - a.timestamp);
  const userDeposits = deposits.filter(d => d.userId === currentUser?.id).sort((a,b) => b.timestamp - a.timestamp);
  const userWithdrawals = withdrawals.filter(w => w.userId === currentUser?.id).sort((a,b) => b.timestamp - a.timestamp);

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    alert("Copied to clipboard!");
  };

  return (
    <div className="flex flex-col min-h-screen bg-[#000521] text-white">
      <div className="p-4 flex items-center space-x-4 border-b border-white/5 bg-[#000521] sticky top-0 z-50">
         <button onClick={() => navigate(-1)} className="p-2 hover:bg-white/5 rounded-full transition-all active:scale-90">
           <svg className="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
             <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
           </svg>
         </button>
         <h1 className="font-black text-sm uppercase tracking-widest">History Records</h1>
      </div>

      <div className="flex p-2 bg-[#000a3d] border-b border-white/5">
        {['bets', 'deposits', 'withdrawals'].map((t: any) => (
          <button 
            key={t}
            onClick={() => setTab(t)}
            className={`flex-1 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${tab === t ? 'bg-[#00ffd5] text-[#000521]' : 'text-gray-500'}`}
          >
            {t}
          </button>
        ))}
      </div>

      <div className="p-4 flex-1 space-y-4">
        {tab === 'bets' && (
          userBets.length > 0 ? userBets.map(b => (
            <div key={b.id} className="bg-[#000a3d] p-5 rounded-3xl border border-white/5 shadow-xl flex justify-between items-center">
               <div>
                  <p className="text-[8px] font-black text-gray-500 uppercase tracking-widest">{b.periodId}</p>
                  <p className="text-sm font-black text-[#00ffd5] mt-1 uppercase">{b.selection}</p>
                  <p className="text-[10px] text-gray-400 mt-1">₹{b.amount.toFixed(2)}</p>
               </div>
               <div className="text-right">
                  <p className={`text-[10px] font-black uppercase tracking-widest ${b.status === 'WIN' ? 'text-green-500' : 'text-red-500'}`}>{b.status === 'WIN' ? 'Success' : 'Failed'}</p>
                  <p className={`text-xs font-black mt-1 ${b.status === 'WIN' ? 'text-[#00ffd5]' : 'text-red-400'}`}>
                    {b.status === 'WIN' ? `+₹${b.payout.toFixed(2)}` : `-₹${b.amount.toFixed(2)}`}
                  </p>
               </div>
            </div>
          )) : <EmptyState />
        )}

        {tab === 'deposits' && (
          userDeposits.length > 0 ? userDeposits.map(d => (
            <div key={d.id} className="bg-[#000a3d] p-5 rounded-3xl border border-white/5 shadow-xl space-y-3">
               <div className="flex justify-between items-center">
                  <p className="text-lg font-black text-white">₹{d.amount.toFixed(2)}</p>
                  <span className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest ${d.status === 'SUCCESS' ? 'bg-green-500/10 text-green-500 border border-green-500/20' : 'bg-yellow-500/10 text-yellow-500 border border-yellow-500/20'}`}>{d.status}</span>
               </div>
               <div className="bg-[#000521] p-3 rounded-2xl flex justify-between items-center">
                  <p className="text-[9px] font-mono text-gray-500 uppercase">{d.orderNo}</p>
                  <button onClick={() => copyToClipboard(d.orderNo)} className="text-[#00ffd5] text-[10px] font-black uppercase">Copy</button>
               </div>
            </div>
          )) : <EmptyState />
        )}

        {tab === 'withdrawals' && (
          userWithdrawals.length > 0 ? userWithdrawals.map(w => (
            <div key={w.id} className="bg-[#000a3d] p-5 rounded-3xl border border-white/5 shadow-xl space-y-3">
               <div className="flex justify-between items-center">
                  <p className="text-lg font-black text-white">₹{w.amount.toFixed(2)}</p>
                  <span className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest ${w.status === 'SUCCESS' ? 'bg-green-500/10 text-green-500 border border-green-500/20' : 'bg-yellow-500/10 text-yellow-500 border border-yellow-500/20'}`}>{w.status}</span>
               </div>
               <p className="text-[10px] text-gray-500">{new Date(w.timestamp).toLocaleString()}</p>
            </div>
          )) : <EmptyState />
        )}
      </div>
    </div>
  );
};

const EmptyState = () => (
  <div className="py-20 flex flex-col items-center justify-center text-gray-800 opacity-20">
    <svg className="w-20 h-20 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" /></svg>
    <p className="font-black uppercase tracking-widest text-xs">No records found</p>
  </div>
);

export default Records;
