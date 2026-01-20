
import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGame } from '../App';
import { TransactionStatus } from '../types';
import Navbar from './Navbar';

type PromotionView = 'main' | 'partners' | 'data' | 'commissions';

const PromotionPage: React.FC = () => {
  const navigate = useNavigate();
  const { currentUser, users, deposits, withdrawals, bets } = useGame();
  const [view, setView] = useState<PromotionView>('main');

  if (!currentUser) return null;

  const invitationLink = `${window.location.origin}/#/register?invite=${currentUser.invitationCode}`;

  // Subordinates calculation
  const subordinateUsers = useMemo(() => {
    return users.filter(u => currentUser.referrals.includes(u.id));
  }, [users, currentUser.referrals]);

  // Statistics for Direct Subordinates
  const directStats = useMemo(() => {
    const subs = subordinateUsers;
    const depCount = deposits.filter(d => subs.some(s => s.id === d.userId) && d.status === TransactionStatus.SUCCESS).length;
    const depAmount = deposits.filter(d => subs.some(s => s.id === d.userId) && d.status === TransactionStatus.SUCCESS).reduce((acc, d) => acc + d.amount, 0);
    const firstDepCount = subs.filter(u => deposits.some(d => d.userId === u.id && d.status === TransactionStatus.SUCCESS)).length;

    return {
      register: subs.length,
      depositNumber: depCount,
      depositAmount: depAmount,
      firstDeposit: firstDepCount
    };
  }, [subordinateUsers, deposits]);

  const totalCommission = useMemo(() => {
    return (currentUser.commissions || []).reduce((acc, c) => acc + c.commission, 0);
  }, [currentUser.commissions]);

  // Calculate "Yesterday's" commission (Simulated as last 24h)
  const yesterdayCommission = useMemo(() => {
    const oneDayAgo = Date.now() - 24 * 60 * 60 * 1000;
    return (currentUser.commissions || [])
      .filter(c => c.timestamp > oneDayAgo)
      .reduce((acc, c) => acc + c.commission, 0);
  }, [currentUser.commissions]);

  const copyToClipboard = (text: string, msg: string) => {
    navigator.clipboard.writeText(text);
    alert(msg);
  };

  const handleDownloadQR = () => {
    // In a real browser we might use a library, here we simulate and copy link
    alert("Referral QR Code generated and downloaded! (Simulated)");
    copyToClipboard(invitationLink, "Referral link copied to clipboard!");
  };

  const renderMainView = () => (
    <div className="animate-in fade-in duration-300">
      {/* Top Banner - Matching the Screenshot style */}
      <div className="bg-gradient-to-b from-[#00ffd5] to-[#1a2c5b] p-10 text-center relative overflow-hidden">
        <div className="relative z-10">
          <h2 className="text-5xl font-black text-[#000521] italic mb-2 tracking-tighter">{yesterdayCommission.toFixed(0)}</h2>
          <div className="bg-[#000521] inline-block px-6 py-1.5 rounded-full shadow-lg">
            <p className="text-[10px] font-black text-[#00ffd5] uppercase tracking-widest">Yesterday's total commission</p>
          </div>
          <p className="text-[9px] text-[#000521]/60 font-black uppercase mt-4 tracking-widest">Upgrade the level to increase commission income</p>
        </div>
        {/* Floating background shapes */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-10 -mt-10 blur-2xl"></div>
        <div className="absolute bottom-0 left-0 w-24 h-24 bg-black/10 rounded-full -ml-10 -mb-10 blur-xl"></div>
      </div>

      {/* Subordinates Data Table Grid */}
      <div className="flex bg-[#000a3d] border-b border-white/5">
        <div className="flex-1 p-5 border-r border-white/5 text-center">
           <div className="flex items-center justify-center space-x-2 mb-6">
              <span className="text-xl">👤</span>
              <span className="text-[11px] font-black uppercase tracking-tight text-white">Direct subordinates</span>
           </div>
           <div className="space-y-5">
              <div className="flex flex-col">
                 <span className="text-xl font-black text-white">{directStats.register}</span>
                 <span className="text-[9px] text-gray-500 font-bold uppercase tracking-tighter">number of register</span>
              </div>
              <div className="flex flex-col">
                 <span className="text-xl font-black text-[#00ffd5]">{directStats.depositNumber}</span>
                 <span className="text-[9px] text-gray-500 font-bold uppercase tracking-tighter">Deposit number</span>
              </div>
              <div className="flex flex-col">
                 <span className="text-xl font-black text-orange-400">{directStats.depositAmount.toFixed(0)}</span>
                 <span className="text-[9px] text-gray-500 font-bold uppercase tracking-tighter">Deposit amount</span>
              </div>
              <div className="flex flex-col">
                 <span className="text-xl font-black text-white">{directStats.firstDeposit}</span>
                 <span className="text-[9px] text-gray-500 font-bold uppercase tracking-tighter">Number of people making first deposit</span>
              </div>
           </div>
        </div>
        <div className="flex-1 p-5 text-center">
           <div className="flex items-center justify-center space-x-2 mb-6">
              <span className="text-xl">👥</span>
              <span className="text-[11px] font-black uppercase tracking-tight text-white">Team subordinates</span>
           </div>
           <div className="space-y-5 opacity-40">
              <div className="flex flex-col">
                 <span className="text-xl font-black text-white">0</span>
                 <span className="text-[9px] text-gray-500 font-bold uppercase tracking-tighter">number of register</span>
              </div>
              <div className="flex flex-col">
                 <span className="text-xl font-black text-[#00ffd5]">0</span>
                 <span className="text-[9px] text-gray-500 font-bold uppercase tracking-tighter">Deposit number</span>
              </div>
              <div className="flex flex-col">
                 <span className="text-xl font-black text-orange-400">0</span>
                 <span className="text-[9px] text-gray-500 font-bold uppercase tracking-tighter">Deposit amount</span>
              </div>
              <div className="flex flex-col">
                 <span className="text-xl font-black text-white">0</span>
                 <span className="text-[9px] text-gray-500 font-bold uppercase tracking-tighter">Number of people making first deposit</span>
              </div>
           </div>
        </div>
      </div>

      <div className="p-6 space-y-3">
        {/* Download Button */}
        <button 
          onClick={handleDownloadQR}
          className="w-full bg-gradient-to-r from-[#00ffd5] to-[#4facfe] text-[#000521] py-5 rounded-full font-black uppercase tracking-[0.2em] text-xs shadow-xl shadow-[#00ffd5]/20 active:scale-95 transition-all mb-4"
        >
          Download QR Code
        </button>

        {/* Menu Items */}
        <div className="space-y-2">
           <button onClick={() => setView('partners')} className="w-full bg-[#000a3d] p-5 rounded-2xl border border-white/5 flex items-center justify-between group active:bg-white/5 transition-colors shadow-lg">
              <div className="flex items-center space-x-4">
                 <div className="w-10 h-10 bg-[#00ffd5]/10 rounded-xl flex items-center justify-center text-xl">🤝</div>
                 <span className="text-[11px] font-black text-gray-300 uppercase tracking-widest">Partner rewards</span>
              </div>
              <svg className="w-5 h-5 text-gray-600 group-hover:text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M9 5l7 7-7 7" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
           </button>

           <div className="w-full bg-[#000a3d] p-5 rounded-2xl border border-white/5 flex items-center justify-between group shadow-lg">
              <div className="flex items-center space-x-4">
                 <div className="w-10 h-10 bg-[#00ffd5]/10 rounded-xl flex items-center justify-center text-xl">📟</div>
                 <span className="text-[11px] font-black text-gray-300 uppercase tracking-widest">Copy invitation code</span>
              </div>
              <div className="flex items-center space-x-3">
                 <span className="text-[11px] font-mono text-gray-500">{currentUser.invitationCode}</span>
                 <button onClick={() => copyToClipboard(currentUser.invitationCode, "Invitation code copied!")} className="p-2 hover:bg-white/5 rounded-lg text-[#00ffd5]">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M8 7V3a1 1 0 011-1h9a1 1 0 011 1v14a1 1 0 01-1 1h-3M8 7H5a1 1 0 00-1 1v14a1 1 0 001 1h9a1 1 0 001-1v-3" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
                 </button>
              </div>
           </div>

           <button onClick={() => setView('data')} className="w-full bg-[#000a3d] p-5 rounded-2xl border border-white/5 flex items-center justify-between group active:bg-white/5 transition-colors shadow-lg">
              <div className="flex items-center space-x-4">
                 <div className="w-10 h-10 bg-[#00ffd5]/10 rounded-xl flex items-center justify-center text-xl">📁</div>
                 <span className="text-[11px] font-black text-gray-300 uppercase tracking-widest">Subordinate data</span>
              </div>
              <svg className="w-5 h-5 text-gray-600 group-hover:text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M9 5l7 7-7 7" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
           </button>

           <button onClick={() => setView('commissions')} className="w-full bg-[#000a3d] p-5 rounded-2xl border border-white/5 flex items-center justify-between group active:bg-white/5 transition-colors shadow-lg">
              <div className="flex items-center space-x-4">
                 <div className="w-10 h-10 bg-[#00ffd5]/10 rounded-xl flex items-center justify-center text-xl">💵</div>
                 <span className="text-[11px] font-black text-gray-300 uppercase tracking-widest">Commission detail</span>
              </div>
              <svg className="w-5 h-5 text-gray-600 group-hover:text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M9 5l7 7-7 7" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
           </button>
        </div>
      </div>
    </div>
  );

  const renderPartnersView = () => (
    <div className="animate-in slide-in-from-right duration-300 p-6 space-y-4">
       <h3 className="text-sm font-black text-[#00ffd5] uppercase tracking-widest mb-6">Partner UID List</h3>
       <div className="space-y-3">
          {subordinateUsers.map(u => (
            <div key={u.id} className="bg-[#000a3d] p-5 rounded-2xl border border-white/5 flex justify-between items-center shadow-lg">
               <div className="flex items-center space-x-4">
                  <div className="w-8 h-8 bg-white/5 rounded-full flex items-center justify-center">👤</div>
                  <span className="text-xs font-black text-white">{u.mobile}</span>
               </div>
               <span className="text-[10px] font-mono text-gray-500 uppercase bg-black/20 px-3 py-1 rounded-full">UID: {u.id.split('_')[1] || "N/A"}</span>
            </div>
          ))}
          {subordinateUsers.length === 0 && <p className="text-center py-20 text-gray-600 text-[10px] font-black uppercase tracking-[0.2em]">No referrals found</p>}
       </div>
    </div>
  );

  const renderDataView = () => (
    <div className="animate-in slide-in-from-right duration-300 p-4 space-y-4">
       <h3 className="text-sm font-black text-[#00ffd5] uppercase tracking-widest mb-6 px-2">Subordinate Statistics</h3>
       <div className="space-y-4">
          {subordinateUsers.map(u => {
            const userDeps = deposits.filter(d => d.userId === u.id && d.status === TransactionStatus.SUCCESS);
            const userWits = withdrawals.filter(w => w.userId === u.id && w.status === TransactionStatus.SUCCESS);
            const userBetAmount = bets.filter(b => b.userId === u.id).reduce((acc, b) => acc + b.amount, 0);

            return (
              <div key={u.id} className="bg-[#000a3d] rounded-3xl p-6 border border-white/5 shadow-2xl space-y-5">
                 <div className="flex justify-between items-center border-b border-white/5 pb-3">
                    <span className="text-[11px] font-black text-white">{u.mobile}</span>
                    <span className="text-[9px] font-black text-gray-500 uppercase bg-[#000521] px-3 py-1 rounded-full">UID: {u.id.split('_')[1] || "N/A"}</span>
                 </div>
                 <div className="grid grid-cols-4 gap-2">
                    <div className="text-center flex flex-col items-center">
                       <p className="text-[7px] text-gray-600 font-black uppercase mb-1">Deps No.</p>
                       <p className="text-xs font-black text-[#00ffd5]">{userDeps.length}</p>
                    </div>
                    <div className="text-center flex flex-col items-center">
                       <p className="text-[7px] text-gray-600 font-black uppercase mb-1">Wits No.</p>
                       <p className="text-xs font-black text-red-500">{userWits.length}</p>
                    </div>
                    <div className="text-center flex flex-col items-center">
                       <p className="text-[7px] text-gray-600 font-black uppercase mb-1">Bet No.</p>
                       <p className="text-xs font-black text-white">{bets.filter(b => b.userId === u.id).length}</p>
                    </div>
                    <div className="text-center flex flex-col items-center">
                       <p className="text-[7px] text-gray-600 font-black uppercase mb-1">Bet Amt.</p>
                       <p className="text-[10px] font-black text-orange-400">₹{userBetAmount.toFixed(0)}</p>
                    </div>
                 </div>
              </div>
            );
          })}
          {subordinateUsers.length === 0 && <p className="text-center py-20 text-gray-600 text-[10px] font-black uppercase tracking-[0.2em]">No data found</p>}
       </div>
    </div>
  );

  const renderCommissionsView = () => (
    <div className="animate-in slide-in-from-right duration-300 p-4 space-y-4">
       <div className="flex justify-between items-center mb-6 px-2">
         <h3 className="text-sm font-black text-[#00ffd5] uppercase tracking-widest">Commission Detail</h3>
         <p className="text-[9px] font-black text-gray-600 uppercase">Total: ₹{totalCommission.toFixed(2)}</p>
       </div>
       <div className="space-y-3">
          {(currentUser.commissions || []).map(c => (
            <div key={c.id} className="bg-[#000a3d] p-6 rounded-3xl border border-white/5 shadow-2xl">
               <div className="flex justify-between items-start mb-4">
                  <div>
                    <p className="text-[10px] font-black text-white mb-1">UID: {c.subordinateId.split('_')[1] || "N/A"} ({c.subordinateMobile})</p>
                    <p className="text-[8px] text-gray-500 font-bold uppercase tracking-widest">{c.type === 'DEPOSIT' ? '15% Recharge Reward' : '1% Withdrawal Reward'}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-black text-[#00ffd5] italic tracking-tighter">+ ₹{c.commission.toFixed(2)}</p>
                    <p className="text-[8px] text-gray-600 font-bold mt-1 uppercase">{new Date(c.timestamp).toLocaleString()}</p>
                  </div>
               </div>
               <div className="bg-[#000521] p-3 rounded-xl border border-white/5 flex justify-between items-center">
                  <span className="text-[9px] text-gray-500 uppercase font-black">Transaction Amount:</span>
                  <span className="text-[10px] font-black text-white">₹{c.amount.toFixed(2)}</span>
               </div>
            </div>
          ))}
          {(currentUser.commissions || []).length === 0 && <p className="text-center py-20 text-gray-700 uppercase font-black tracking-widest text-[10px]">No commission history yet</p>}
       </div>
    </div>
  );

  return (
    <div className="flex flex-col min-h-screen bg-[#000521] pb-28 text-white relative">
      {/* Header */}
      <div className="p-4 flex items-center bg-[#000a3d] border-b border-white/5 sticky top-0 z-50">
        <button 
          onClick={() => view === 'main' ? navigate(-1) : setView('main')} 
          className="p-2 mr-2 active:scale-90 transition-all"
        >
          <svg className="w-6 h-6 text-[#00ffd5]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <h1 className="text-sm font-black uppercase tracking-widest text-[#00ffd5] flex-1 text-center pr-10">
          {view === 'main' ? 'Promotion Agent' : view === 'partners' ? 'Partner Rewards' : view === 'data' ? 'Subordinate Data' : 'Commission Detail'}
        </h1>
      </div>

      <div className="flex-1 overflow-y-auto">
        {view === 'main' && renderMainView()}
        {view === 'partners' && renderPartnersView()}
        {view === 'data' && renderDataView()}
        {view === 'commissions' && renderCommissionsView()}
      </div>

      {/* Floating Chat Button from Screenshot */}
      <div 
        onClick={() => window.open('https://t.me/yonobabu', '_blank')}
        className="fixed bottom-24 right-6 w-16 h-16 bg-gradient-to-br from-[#00ffd5] to-[#4facfe] rounded-full shadow-[0_15px_30px_rgba(0,255,213,0.3)] flex items-center justify-center z-[60] active:scale-90 transition-all border-4 border-white/10 cursor-pointer hover:rotate-6"
      >
        <svg className="w-8 h-8 text-[#000521]" fill="currentColor" viewBox="0 0 24 24">
           <path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm0 14H5.17L4 17.17V4h16v12zM7 9h10v2H7zm0-3h10v2H7zm0 6h7v2H7z"/>
        </svg>
        {/* Notification Badge */}
        <div className="absolute -top-1 -right-1 w-5 h-5 bg-red-600 rounded-full flex items-center justify-center text-[10px] font-black border-2 border-[#000521] text-white">1</div>
      </div>

      <Navbar />
    </div>
  );
};

export default PromotionPage;
