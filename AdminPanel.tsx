
import React, { useState, useEffect } from 'react';
import * as ReactRouterDOM from 'react-router-dom';
const { useNavigate } = ReactRouterDOM;

import { useGame } from '../App';
import { TransactionStatus, CommissionTransaction, User, GiftCode, GameMode } from '../types';

const AdminPanel: React.FC = () => {
  const navigate = useNavigate();
  const { 
    deposits, setDeposits, 
    withdrawals, setWithdrawals, 
    users, setUsers,
    giftCodes, setGiftCodes,
    bets
  } = useGame();

  const [activeView, setActiveView] = useState<'deposits' | 'withdrawals' | 'users' | 'gifts' | 'live'>('deposits');
  const [search, setSearch] = useState('');
  const [orderSearch, setOrderSearch] = useState('');

  // Gift Code Generation State
  const [gcCode, setGcCode] = useState('');
  const [gcAmount, setGcAmount] = useState('');
  const [gcValidFor, setGcValidFor] = useState('');
  const [gcValidDays, setGcValidDays] = useState('');
  const [gcReqBets, setGcReqBets] = useState('');

  const generatePeriodId = (time: Date) => {
    const dateStr = time.toISOString().slice(0, 10).replace(/-/g, '');
    const secondsSinceDayStart = time.getUTCHours() * 3600 + time.getUTCMinutes() * 60 + time.getUTCSeconds();
    const periodCount = Math.floor(secondsSinceDayStart / 60);
    return `${dateStr}${String(periodCount).padStart(5, '0')}`;
  };

  const currentPeriod = generatePeriodId(new Date());

  const liveStats = {
    big: bets.filter(b => b.periodId === currentPeriod && b.selection === 'big').reduce((s, b) => s + b.amount, 0),
    small: bets.filter(b => b.periodId === currentPeriod && b.selection === 'small').reduce((s, b) => s + b.amount, 0),
  };

  const updateDeposit = (id: string, status: TransactionStatus) => {
    setDeposits(prev => prev.map(d => {
      if (d.id === id) {
        if (status === TransactionStatus.SUCCESS) {
          setUsers(usersList => usersList.map(u => {
            if (u.id === d.userId) {
              return { ...u, balance: u.balance + d.amount, totalDeposit: u.totalDeposit + d.amount };
            }
            return u;
          }));
        }
        return { ...d, status };
      }
      return d;
    }));
  };

  const updateWithdrawal = (id: string, status: TransactionStatus) => {
    setWithdrawals(prev => prev.map(w => {
      if (w.id === id) {
        if (status === TransactionStatus.REJECTED) {
          setUsers(usersList => usersList.map(u => {
            if (u.id === w.userId) {
              return { ...u, balance: u.balance + w.amount };
            }
            return u;
          }));
        }
        return { ...w, status };
      }
      return w;
    }))
  };

  const toggleBan = (userId: string) => {
    setUsers(prev => prev.map(u => u.id === userId ? { ...u, isBanned: !u.isBanned } : u));
  };

  const generateGiftCode = () => {
    if (!gcCode || !gcAmount || !gcValidFor || !gcValidDays) {
      alert("Please fill all fields!");
      return;
    }
    const newGC: GiftCode = {
      code: gcCode.trim().toUpperCase(),
      amount: parseFloat(gcAmount),
      requiredBets: parseFloat(gcReqBets) || 0,
      requiredDeposit: 0,
      validFor: parseInt(gcValidFor),
      claimedBy: [],
      expiresAt: Date.now() + (parseInt(gcValidDays) * 24 * 60 * 60 * 1000)
    };
    setGiftCodes([newGC, ...giftCodes]);
    setGcCode(''); setGcAmount(''); setGcValidFor(''); setGcValidDays(''); setGcReqBets('');
    alert("Gift code generated!");
  };

  const filteredUsers = users.filter(u => u.mobile.includes(search) || u.id.includes(search));
  const filteredDeposits = deposits.filter(d => d.orderNo?.toLowerCase().includes(orderSearch.toLowerCase()) || d.utr?.includes(orderSearch));
  const filteredWithdrawals = withdrawals.filter(w => w.orderNo?.toLowerCase().includes(orderSearch.toLowerCase()));

  return (
    <div className="flex flex-col min-h-screen bg-[#000521] text-gray-100">
      <div className="p-4 bg-[#000a3d] flex justify-between items-center border-b border-white/5 sticky top-0 z-[100]">
         <h1 className="font-bold text-[#00ffd5] uppercase tracking-widest text-sm">Admin Dashboard</h1>
         <button onClick={() => navigate('/')} className="text-[10px] font-black uppercase text-white bg-red-600 px-6 py-2 rounded-full">Exit</button>
      </div>

      <div className="flex overflow-x-auto bg-[#000a3d] p-3 space-x-2 no-scrollbar border-b border-white/5">
        {['deposits', 'withdrawals', 'users', 'gifts', 'live'].map((v: any) => (
          <button 
            key={v}
            onClick={() => setActiveView(v)}
            className={`px-6 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all ${activeView === v ? 'bg-[#00ffd5] text-[#000521]' : 'bg-[#000521] text-gray-500'}`}
          >
            {v === 'live' ? 'Live Monitor' : v}
          </button>
        ))}
      </div>

      <div className="flex-1 p-4 pb-20 overflow-y-auto">
        {activeView === 'live' && (
          <div className="space-y-6">
            <div className="bg-[#000a3d] p-6 rounded-[2.5rem] border border-white/5 shadow-2xl">
               <h3 className="text-sm font-black text-[#00ffd5] uppercase tracking-widest mb-4">Current Period: {currentPeriod}</h3>
               {liveStats.big === 0 && liveStats.small === 0 ? (
                 <p className="text-center py-20 text-gray-500 font-black uppercase">No betting this time</p>
               ) : (
                 <div className="space-y-6">
                   <div className="bg-[#000521] p-6 rounded-3xl border border-white/5">
                      <div className="flex justify-between items-center mb-4">
                         <span className="text-xs font-black text-orange-500 uppercase">Big Total</span>
                         <span className="text-lg font-black text-white">₹{liveStats.big}</span>
                      </div>
                      <div className="w-full bg-gray-800 h-3 rounded-full overflow-hidden">
                         <div className="bg-orange-500 h-full" style={{ width: `${(liveStats.big / (liveStats.big + liveStats.small)) * 100}%` }}></div>
                      </div>
                   </div>
                   <div className="bg-[#000521] p-6 rounded-3xl border border-white/5">
                      <div className="flex justify-between items-center mb-4">
                         <span className="text-xs font-black text-blue-500 uppercase">Small Total</span>
                         <span className="text-lg font-black text-white">₹{liveStats.small}</span>
                      </div>
                      <div className="w-full bg-gray-800 h-3 rounded-full overflow-hidden">
                         <div className="bg-blue-500 h-full" style={{ width: `${(liveStats.small / (liveStats.big + liveStats.small)) * 100}%` }}></div>
                      </div>
                   </div>
                   <div className="p-4 bg-red-900/10 border border-red-500/20 rounded-2xl text-center">
                      <p className="text-[10px] font-black text-red-500 uppercase">Result Choice: {liveStats.big >= liveStats.small ? 'SMALL' : 'BIG'}</p>
                   </div>
                 </div>
               )}
            </div>
          </div>
        )}

        {activeView === 'deposits' && (
          <div className="space-y-4">
            {filteredDeposits.filter(d => d.status === TransactionStatus.PENDING).map(d => (
              <div key={d.id} className="bg-[#000a3d] p-6 rounded-[2rem] border border-white/5 shadow-2xl">
                 <div className="flex justify-between items-start mb-4">
                   <p className="text-xl font-black text-[#00ffd5]">₹{d.amount}</p>
                   <span className="text-[9px] bg-yellow-500/10 text-yellow-500 px-3 py-1 rounded-full font-black uppercase">Pending</span>
                 </div>
                 <p className="text-[10px] text-gray-300 font-mono mb-4">UTR: {d.utr}</p>
                 <div className="flex space-x-3">
                   <button onClick={() => updateDeposit(d.id, TransactionStatus.SUCCESS)} className="flex-1 bg-green-500 text-white py-2.5 rounded-xl text-[10px] font-black uppercase">Approve</button>
                   <button onClick={() => updateDeposit(d.id, TransactionStatus.REJECTED)} className="flex-1 bg-red-500 text-white py-2.5 rounded-xl text-[10px] font-black uppercase">Reject</button>
                 </div>
              </div>
            ))}
          </div>
        )}

        {activeView === 'withdrawals' && (
          <div className="space-y-4">
            {filteredWithdrawals.filter(w => w.status === TransactionStatus.PENDING).map(w => (
              <div key={w.id} className="bg-[#000a3d] p-6 rounded-[2rem] border border-white/5 shadow-2xl">
                 <div className="flex justify-between items-start mb-4">
                   <p className="text-xl font-black text-white">₹{w.amount}</p>
                   <span className="text-[9px] bg-blue-500/10 text-blue-500 px-3 py-1 rounded-full font-black uppercase">Processing</span>
                 </div>
                 <div className="bg-[#000521] p-4 rounded-2xl space-y-2 mb-4">
                    <p className="text-[10px] text-gray-300">Bank: <span className="font-bold">{w.bankInfo.bankName}</span></p>
                    <p className="text-[10px] text-gray-300">Acc: <span className="font-bold">{w.bankInfo.accountNumber}</span></p>
                 </div>
                 <div className="flex space-x-3">
                   <button onClick={() => updateWithdrawal(w.id, TransactionStatus.SUCCESS)} className="flex-1 bg-green-500 text-white py-3 rounded-xl text-[10px] font-black uppercase">Paid</button>
                   <button onClick={() => updateWithdrawal(w.id, TransactionStatus.REJECTED)} className="flex-1 bg-red-500 text-white py-3 rounded-xl text-[10px] font-black uppercase">Reject</button>
                 </div>
              </div>
            ))}
          </div>
        )}

        {activeView === 'users' && (
          <div className="space-y-4">
            <input type="text" placeholder="Search mobile..." className="w-full bg-[#000a3d] border border-white/5 rounded-2xl px-6 py-3 text-xs outline-none focus:border-[#00ffd5] text-white" value={search} onChange={e => setSearch(e.target.value)} />
            {filteredUsers.map(u => (
                <div key={u.id} className="bg-[#000a3d] p-4 rounded-2xl border border-white/5 flex items-center justify-between">
                   <div>
                     <p className="text-xs font-black">{u.mobile}</p>
                     <p className="text-[9px] text-[#00ffd5] font-black">Bal: ₹{u.balance.toFixed(2)}</p>
                   </div>
                   <button onClick={() => toggleBan(u.id)} className={`text-[9px] font-black px-4 py-2 rounded-full uppercase ${u.isBanned ? 'bg-red-500 text-white' : 'bg-white/5 text-gray-400'}`}>
                     {u.isBanned ? 'Unban' : 'Ban'}
                   </button>
                </div>
            ))}
          </div>
        )}

        {activeView === 'gifts' && (
          <div className="space-y-6">
             <div className="bg-[#000a3d] p-6 rounded-[2.5rem] border border-white/10 space-y-4">
                <input type="text" value={gcCode} onChange={e => setGcCode(e.target.value)} placeholder="Gift Code" className="w-full bg-[#000521] border border-white/5 rounded-2xl px-5 py-3.5 text-xs text-white" />
                <div className="grid grid-cols-2 gap-4">
                   <input type="number" value={gcAmount} onChange={e => setGcAmount(e.target.value)} placeholder="Amount" className="bg-[#000521] border border-white/5 rounded-2xl px-5 py-3.5 text-xs text-white" />
                   <input type="number" value={gcValidFor} onChange={e => setGcValidFor(e.target.value)} placeholder="Max Claims" className="bg-[#000521] border border-white/5 rounded-2xl px-5 py-3.5 text-xs text-white" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                   <input type="number" value={gcValidDays} onChange={e => setGcValidDays(e.target.value)} placeholder="Days" className="bg-[#000521] border border-white/5 rounded-2xl px-5 py-3.5 text-xs text-white" />
                   <input type="number" value={gcReqBets} onChange={e => setGcReqBets(e.target.value)} placeholder="Req Bets" className="bg-[#000521] border border-white/5 rounded-2xl px-5 py-3.5 text-xs text-white" />
                </div>
                <button onClick={generateGiftCode} className="w-full bg-[#00ffd5] text-[#000521] py-4 rounded-2xl font-black uppercase tracking-widest text-xs">Generate</button>
             </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminPanel;
