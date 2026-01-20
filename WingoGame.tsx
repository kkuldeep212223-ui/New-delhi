
import React, { useState, useEffect, useCallback, useRef } from 'react';
import * as ReactRouterDOM from 'react-router-dom';
const { useParams, useNavigate } = ReactRouterDOM;

import { useGame } from '../App';
import { GameMode, BetType, Bet, GameResult } from '../types';
import { ASSETS, getColorForNumber, getSizeForNumber, SOUNDS, APP_NAME, VIP_LEVELS } from '../constants';
import Confetti from 'react-confetti';

const WingoGame: React.FC = () => {
  const { mode: initialMode } = useParams<{ mode: string }>();
  const navigate = useNavigate();
  const { currentUser, setCurrentUser, setUsers, setBets, gameHistory, setGameHistory, bets } = useGame();
  
  const [activeMode, setActiveMode] = useState<GameMode>((initialMode as GameMode) || GameMode.WINGO_1);
  const [timeLeft, setTimeLeft] = useState(60);
  const [periodId, setPeriodId] = useState('');
  
  const [showBetPopup, setShowBetPopup] = useState(false);
  const [betBaseAmount, setBetBaseAmount] = useState<number>(1);
  const [betQuantity, setBetQuantity] = useState<number>(1);
  const [betMultiplier, setBetMultiplier] = useState<number>(1);
  const [agreedToRules, setAgreedToRules] = useState(true);
  const [selectedBet, setSelectedBet] = useState<{ type: BetType, value: any } | null>(null);
  
  const [showResultOverlay, setShowResultOverlay] = useState<'win' | 'loss' | null>(null);
  const [winningData, setWinningData] = useState<GameResult | null>(null);
  const [lastWinAmount, setLastWinAmount] = useState<number>(0);
  const [lastLossAmount, setLastLossAmount] = useState<number>(0);
  const [showSuccessToast, setShowSuccessToast] = useState(false);
  const [autoCloseCount, setAutoCloseCount] = useState(5);
  const [historyTab, setHistoryTab] = useState<'game' | 'my'>('game');

  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const overlayTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const audioRef = useRef<Record<string, HTMLAudioElement>>({});

  const totalBetAmount = betBaseAmount * betQuantity * betMultiplier;

  useEffect(() => {
    const soundFiles = { BET: SOUNDS.BET, TICK: SOUNDS.TICK, WIN: SOUNDS.WIN, LOSS: SOUNDS.LOSS, BEAT: SOUNDS.BEAT };
    const instances: Record<string, HTMLAudioElement> = {};
    Object.entries(soundFiles).forEach(([key, url]) => {
      const audio = new Audio(url);
      audio.load();
      audio.volume = 0.5;
      instances[key] = audio;
    });
    audioRef.current = instances;
  }, []);

  const playSound = (key: string) => {
    const sound = audioRef.current[key.toUpperCase()];
    if (sound) { sound.currentTime = 0; sound.play().catch(() => {}); }
  };

  const getDuration = useCallback((mode = activeMode) => {
    switch (mode) {
      case GameMode.WINGO_30S: return 30;
      case GameMode.WINGO_1: return 60;
      case GameMode.WINGO_3: return 180;
      case GameMode.WINGO_5: return 300;
      case GameMode.WINGO_10: return 600;
      default: return 60;
    }
  }, [activeMode]);

  const generatePeriodIdForTime = useCallback((time: Date, mode = activeMode) => {
    const dateStr = time.toISOString().slice(0, 10).replace(/-/g, '');
    const secondsSinceDayStart = time.getUTCHours() * 3600 + time.getUTCMinutes() * 60 + time.getUTCSeconds();
    const duration = getDuration(mode);
    const periodCount = Math.floor(secondsSinceDayStart / duration);
    return `${dateStr}${String(periodCount).padStart(5, '0')}`;
  }, [getDuration, activeMode]);

  const calculateDynamicResult = useCallback((pId: string): GameResult => {
    const periodBets = bets.filter(b => b.periodId === pId && b.mode === activeMode);
    const bigTotal = periodBets.filter(b => b.selection === 'big').reduce((s, b) => s + b.amount, 0);
    const smallTotal = periodBets.filter(b => b.selection === 'small').reduce((s, b) => s + b.amount, 0);

    let resultSize: 'big' | 'small';

    if (bigTotal === 0 && smallTotal === 0) {
      // FORMULA: Last 3 digits - 94 + 51 + 41
      const last3 = parseInt(pId.slice(-3)) || 0;
      const formulaVal = last3 - 94 + 51 + 41;
      const midDigit = Math.abs(Math.floor(formulaVal / 10) % 10);
      resultSize = midDigit >= 5 ? 'big' : 'small';
    } else {
      // INVERSE LOGIC: Side with LESS money wins
      resultSize = bigTotal > smallTotal ? 'small' : 'big';
    }

    // Assign random number based on size
    let num;
    if (resultSize === 'small') {
      num = Math.floor(Math.random() * 5); // 0-4
    } else {
      num = 5 + Math.floor(Math.random() * 5); // 5-9
    }

    return {
      periodId: pId,
      number: num,
      color: getColorForNumber(num),
      size: resultSize
    };
  }, [bets, activeMode]);

  const backfillHistory = useCallback(() => {
    const now = new Date();
    const duration = getDuration();
    const last30Results: GameResult[] = [];
    
    for (let i = 1; i <= 30; i++) {
      const pastTime = new Date(now.getTime() - (i * duration * 1000));
      const pId = generatePeriodIdForTime(pastTime);
      last30Results.push(calculateDynamicResult(pId));
    }

    setGameHistory(prev => ({
      ...prev,
      [activeMode]: last30Results
    }));
  }, [activeMode, generatePeriodIdForTime, getDuration, setGameHistory, calculateDynamicResult]);

  useEffect(() => {
    backfillHistory();
  }, [activeMode, backfillHistory]);

  const processGameResult = (pId: string) => {
    const result = calculateDynamicResult(pId);
    
    setGameHistory(prev => {
      const currentList = prev[activeMode] || [];
      if (currentList.length > 0 && currentList[0].periodId === pId) return prev;
      return { ...prev, [activeMode]: [result, ...currentList].slice(0, 30) };
    });
    
    if (currentUser) {
      setBets(prevBets => {
        let totalWin = 0;
        let totalLoss = 0;
        let outcome: 'win' | 'loss' | null = null;
        const periodBets = prevBets.filter(b => b.userId === currentUser.id && b.periodId === pId && b.mode === activeMode);
        if (periodBets.length === 0) return prevBets;

        const updated = prevBets.map(b => {
          if (b.userId === currentUser.id && b.periodId === pId && b.mode === activeMode && b.status === 'PENDING') {
            let win = false;
            let mult = 0;
            if (b.type === BetType.NUMBER && b.selection === result.number) { win = true; mult = 8.82; }
            else if (b.type === BetType.SIZE && b.selection === result.size) { win = true; mult = 1.96; }
            else if (b.type === BetType.COLOR && result.color.includes(b.selection as string)) { win = true; mult = 1.96; }

            if (win) { totalWin += b.amount * mult; outcome = 'win'; return { ...b, status: 'WIN' as const, payout: b.amount * mult }; }
            else { totalLoss += b.amount; if (!outcome) outcome = 'loss'; return { ...b, status: 'LOSS' as const, payout: 0 }; }
          }
          return b;
        });

        if (outcome) {
          setWinningData(result);
          setLastWinAmount(totalWin);
          setLastLossAmount(totalLoss);
          setShowResultOverlay(outcome);
          playSound(outcome === 'win' ? 'WIN' : 'LOSS');
          if (totalWin > 0) setCurrentUser(p => p ? { ...p, balance: p.balance + totalWin } : null);
        }
        return updated;
      });
    }
  };

  useEffect(() => {
    const updateTick = () => {
      const now = new Date();
      const seconds = now.getUTCSeconds();
      const minutes = now.getUTCMinutes();
      const hours = now.getUTCHours();
      const totalSeconds = hours * 3600 + minutes * 60 + seconds;
      const duration = getDuration();
      const remaining = duration - (totalSeconds % duration);
      
      setTimeLeft(remaining);
      
      if (remaining <= 5 && remaining > 0) {
        playSound('TICK');
      }

      const currentExpectedPId = generatePeriodIdForTime(now);
      if (periodId !== currentExpectedPId) {
        if (periodId !== '') {
          processGameResult(periodId);
        }
        setPeriodId(currentExpectedPId);
      }
    };

    updateTick();
    timerRef.current = setInterval(updateTick, 1000);
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [activeMode, generatePeriodIdForTime, getDuration, periodId]);

  useEffect(() => {
    if (showResultOverlay) {
      setAutoCloseCount(5);
      overlayTimerRef.current = setInterval(() => {
        setAutoCloseCount(p => p <= 1 ? (setShowResultOverlay(null), 0) : p - 1);
      }, 1000);
    }
    return () => { if (overlayTimerRef.current) clearInterval(overlayTimerRef.current); };
  }, [showResultOverlay]);

  const placeBet = () => {
    if (!currentUser || !selectedBet) return;
    if (!agreedToRules) { alert("Please agree to the rules."); return; }
    if (currentUser.balance < totalBetAmount) { alert("Insufficient balance!"); return; }

    const newBet: Bet = {
      id: `bet_${Date.now()}`,
      userId: currentUser.id,
      periodId,
      mode: activeMode,
      amount: totalBetAmount,
      selection: selectedBet.value,
      type: selectedBet.type,
      payout: 0,
      status: 'PENDING',
      timestamp: Date.now()
    };
    
    setCurrentUser(prev => {
      if (!prev) return null;
      let nextExp = prev.vipExp + totalBetAmount;
      let nextLevel = prev.vipLevel;
      for (let i = VIP_LEVELS.length - 1; i >= 0; i--) {
        if (nextExp >= VIP_LEVELS[i].expNeeded) {
          nextLevel = VIP_LEVELS[i].level;
          break;
        }
      }

      return {
        ...prev,
        balance: prev.balance - totalBetAmount,
        totalBet: prev.totalBet + totalBetAmount,
        vipExp: nextExp,
        vipLevel: nextLevel,
      };
    });

    setBets(prev => [newBet, ...prev]);
    playSound('BET');
    setShowBetPopup(false);
    setShowSuccessToast(true);
    setTimeout(() => setShowSuccessToast(false), 2000);
  };

  const openBetPanel = (type: BetType, value: any) => {
    if (timeLeft <= 5) { alert("Betting closed!"); return; }
    setSelectedBet({ type, value });
    setBetBaseAmount(1);
    setBetQuantity(1);
    setBetMultiplier(1);
    setShowBetPopup(true);
  };

  const timeParts = [
    String(Math.floor(timeLeft / 3600)).padStart(2, '0').split(''),
    String(Math.floor((timeLeft % 3600) / 60)).padStart(2, '0').split(''),
    String(timeLeft % 60).padStart(2, '0').split('')
  ];

  const gameModes = [
    { mode: GameMode.WINGO_30S, label: '30s' },
    { mode: GameMode.WINGO_1, label: '1 Min' },
    { mode: GameMode.WINGO_3, label: '3 Min' },
    { mode: GameMode.WINGO_5, label: '5 Min' }
  ];

  const myBets = bets.filter(b => b.userId === currentUser?.id && b.mode === activeMode).slice(0, 20);

  return (
    <div className="flex flex-col min-h-screen bg-[#000521] pb-24 text-white overflow-x-hidden relative">
      {showSuccessToast && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-[300] bg-[#00ffd5] px-6 py-3 rounded-full shadow-2xl animate-in slide-in-from-top duration-300">
           <p className="text-[#000521] text-xs font-black uppercase tracking-widest flex items-center">
              ✓ Bet placed successfully
           </p>
        </div>
      )}

      <div className="p-4 flex items-center justify-between bg-[#000a3d] sticky top-0 z-[60] border-b border-white/5">
         <button onClick={() => navigate('/')} className="p-2 active:scale-90"><svg className="w-6 h-6 text-[#00ffd5]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M15 19l-7-7 7-7" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg></button>
         <h1 className="font-black text-lg tracking-tighter text-white uppercase italic">{APP_NAME}</h1>
         <div className="flex items-center space-x-3">
            <button className="text-white"><svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 17h-2v-2h2v2zm2.07-7.75l-.9.92C13.45 12.9 13 13.5 13 15h-2v-.5c0-1.1.45-2.1 1.17-2.83l1.24-1.26c.37-.36.59-.86.59-1.41 0-1.1-.9-2-2-2s-2 .9-2 2H8c0-2.21 1.79-4 4-4s4 1.79 4 4c0 .88-.36 1.68-.93 2.25z"/></svg></button>
         </div>
      </div>

      <div className="px-3 py-6">
         <div className="bg-gradient-to-br from-[#001c5a] to-[#000a3d] rounded-3xl p-6 shadow-2xl relative border border-white/5">
            <div className="flex flex-col items-center">
               <h3 className="text-3xl font-black text-white mb-2">₹{(currentUser?.balance || 0).toFixed(2)}</h3>
               <div className="flex items-center space-x-2 text-gray-500 text-[10px] font-black uppercase tracking-widest">
                  <div className="bg-teal-500 w-5 h-5 rounded-md flex items-center justify-center text-white">👛</div>
                  <span>Wallet balance</span>
               </div>
            </div>
            <div className="flex space-x-4 mt-6">
               <button onClick={() => navigate('/wallet')} className="flex-1 bg-[#ff4d4d] py-3 rounded-full font-black text-sm uppercase tracking-widest active:scale-95 transition-all">Withdraw</button>
               <button onClick={() => navigate('/wallet')} className="flex-1 bg-emerald-500 py-3 rounded-full font-black text-sm uppercase tracking-widest active:scale-95 transition-all">Deposit</button>
            </div>
         </div>
      </div>

      <div className="px-3">
         <div className="bg-[#000a3d] rounded-3xl p-3 flex justify-around items-center border border-white/5">
            {gameModes.map((item) => {
               const isActive = activeMode === item.mode;
               return (
                  <button 
                    key={item.mode} 
                    onClick={() => setActiveMode(item.mode)} 
                    className={`flex flex-col items-center flex-1 py-4 rounded-3xl transition-all duration-300 ${isActive ? 'bg-gradient-to-b from-[#00ffd5] to-[#00a38d] shadow-[0_0_20px_rgba(0,255,213,0.3)]' : 'bg-transparent'}`}
                  >
                     <div className={`w-12 h-12 rounded-full mb-2 flex items-center justify-center transition-all ${isActive ? 'bg-white/20' : 'bg-[#000521] opacity-40'}`}>
                        <svg className={`w-8 h-8 ${isActive ? 'text-[#000521]' : 'text-gray-400'}`} viewBox="0 0 24 24" fill="none" stroke="currentColor">
                           <circle cx="12" cy="12" r="10" strokeWidth="2"/>
                           <path d="M12 6v6l4 2" strokeWidth="2" strokeLinecap="round"/>
                        </svg>
                     </div>
                     <span className={`text-[10px] font-black uppercase tracking-tight text-center leading-tight ${isActive ? 'text-[#000521]' : 'text-gray-500'}`}>
                        {item.label}
                     </span>
                  </button>
               );
            })}
         </div>
      </div>

      <div className="px-3 mt-6">
         <div className="bg-gradient-to-r from-[#00ffd5] to-[#00f2fe] rounded-3xl overflow-hidden shadow-2xl flex text-[#000521]">
            <div className="flex-[4] p-5 flex flex-col justify-between border-r border-dashed border-[#000521]/20">
               <div className="flex items-center space-x-2 bg-white/20 rounded-full px-3 py-1.5 w-fit">
                  <span className="text-[10px] font-black uppercase tracking-widest">How to play</span>
               </div>
               <div className="mt-4">
                  <p className="text-xs font-black opacity-80 uppercase">WinGo {gameModes.find(g => g.mode === activeMode)?.label}</p>
                  <div className="flex space-x-2 mt-2">
                     {(gameHistory[activeMode] || []).slice(0, 5).map((h, i) => (
                       <div key={i} className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-black shadow-sm ${h.color.includes('red') ? 'bg-red-500 text-white' : 'bg-emerald-500 text-white'}`}>{h.number}</div>
                     ))}
                  </div>
               </div>
            </div>

            <div className="flex-[3] p-5 flex flex-col items-end justify-between">
               <div className="text-right">
                  <p className="text-[10px] font-black uppercase opacity-60">Time remaining</p>
                  <div className="flex space-x-1 mt-2">
                     <span className="bg-[#000521] text-[#00ffd5] px-2 py-1 rounded text-xl font-black">0</span>
                     <span className="bg-[#000521] text-[#00ffd5] px-2 py-1 rounded text-xl font-black">0</span>
                     <span className="text-[#000521] text-xl font-black self-center">:</span>
                     <span className="bg-[#000521] text-[#00ffd5] px-2 py-1 rounded text-xl font-black">{timeParts[2][0]}</span>
                     <span className="bg-[#000521] text-[#00ffd5] px-2 py-1 rounded text-xl font-black">{timeParts[2][1]}</span>
                  </div>
               </div>
               <p className="text-[11px] font-black font-mono tracking-tighter opacity-80 mt-4">{periodId}</p>
            </div>
         </div>
      </div>

      <div className="px-3 mt-6">
         <div className="bg-[#000a3d] rounded-[2.5rem] p-6 border border-white/5 relative overflow-hidden">
            <div className="flex space-x-3 mb-6">
               <button onClick={() => openBetPanel(BetType.COLOR, 'green')} className="flex-1 bg-emerald-500 py-4 rounded-xl font-black text-sm uppercase tracking-widest active:scale-95">Green</button>
               <button onClick={() => openBetPanel(BetType.COLOR, 'violet')} className="flex-1 bg-purple-500 py-4 rounded-xl font-black text-sm uppercase tracking-widest active:scale-95">Violet</button>
               <button onClick={() => openBetPanel(BetType.COLOR, 'red')} className="flex-1 bg-red-500 py-4 rounded-xl font-black text-sm uppercase tracking-widest active:scale-95">Red</button>
            </div>
            
            <div className="relative mb-6 rounded-[2rem] overflow-hidden border border-white/5 bg-[#000521]">
               <img src={ASSETS.WINGO_BALLS_GRID} alt="Balls Grid" className="w-full h-auto block" />
               
               <div onClick={() => openBetPanel(BetType.NUMBER, 0)} className="absolute top-[5%] left-[10%] w-[16%] h-[40%] cursor-pointer z-10" />
               <div onClick={() => openBetPanel(BetType.NUMBER, 1)} className="absolute top-[5%] left-[27%] w-[16%] h-[40%] cursor-pointer z-10" />
               <div onClick={() => openBetPanel(BetType.NUMBER, 2)} className="absolute top-[5%] left-[44%] w-[16%] h-[40%] cursor-pointer z-10" />
               <div onClick={() => openBetPanel(BetType.NUMBER, 3)} className="absolute top-[5%] left-[61%] w-[16%] h-[40%] cursor-pointer z-10" />
               <div onClick={() => openBetPanel(BetType.NUMBER, 4)} className="absolute top-[5%] left-[78%] w-[16%] h-[40%] cursor-pointer z-10" />
               
               <div onClick={() => openBetPanel(BetType.NUMBER, 5)} className="absolute top-[55%] left-[10%] w-[16%] h-[40%] cursor-pointer z-10" />
               <div onClick={() => openBetPanel(BetType.NUMBER, 6)} className="absolute top-[55%] left-[27%] w-[16%] h-[40%] cursor-pointer z-10" />
               <div onClick={() => openBetPanel(BetType.NUMBER, 7)} className="absolute top-[55%] left-[44%] w-[16%] h-[40%] cursor-pointer z-10" />
               <div onClick={() => openBetPanel(BetType.NUMBER, 8)} className="absolute top-[55%] left-[61%] w-[16%] h-[40%] cursor-pointer z-10" />
               <div onClick={() => openBetPanel(BetType.NUMBER, 9)} className="absolute top-[55%] left-[78%] w-[16%] h-[40%] cursor-pointer z-10" />

               {timeLeft <= 5 && (
                  <div className="absolute inset-0 bg-black/80 backdrop-blur-md flex flex-col items-center justify-center z-[80] animate-in fade-in">
                     <div className="text-red-500 text-7xl font-black mb-2">{timeLeft}</div>
                     <p className="text-[10px] font-black text-red-500 uppercase tracking-widest">Wait for result</p>
                  </div>
               )}
            </div>

            <div className="flex space-x-3">
               <button onClick={() => openBetPanel(BetType.SIZE, 'big')} className="flex-1 bg-[#ff8f00] py-5 rounded-2xl font-black text-sm uppercase tracking-[0.2em] shadow-lg active:scale-95 transition-all">Big</button>
               <button onClick={() => openBetPanel(BetType.SIZE, 'small')} className="flex-1 bg-[#1a5ce5] py-5 rounded-2xl font-black text-sm uppercase tracking-[0.2em] shadow-lg active:scale-95 transition-all">Small</button>
            </div>
         </div>
      </div>

      <div className="px-3 mt-8">
         <div className="bg-[#000a3d] rounded-[2rem] overflow-hidden border border-white/5 shadow-2xl">
            <div className="flex border-b border-white/5 bg-[#000521]/50">
               <button onClick={() => setHistoryTab('game')} className={`flex-1 py-4 text-[10px] font-black uppercase tracking-widest transition-all relative ${historyTab === 'game' ? 'text-[#00ffd5]' : 'text-gray-500'}`}>Game History</button>
               <button onClick={() => setHistoryTab('my')} className={`flex-1 py-4 text-[10px] font-black uppercase tracking-widest transition-all relative ${historyTab === 'my' ? 'text-[#00ffd5]' : 'text-gray-500'}`}>My History</button>
            </div>
            <div className="p-4 min-h-[300px]">
               {historyTab === 'game' ? (
                  <div className="space-y-1">
                     {(gameHistory[activeMode] || []).map((h, i) => (
                        <div key={i} className="flex items-center bg-[#000521] p-3 rounded-xl border border-white/5 mb-2">
                           <span className="w-[30%] text-[10px] font-mono text-gray-400 text-center">{h.periodId}</span>
                           <span className={`w-[15%] text-xs font-black text-center ${h.color.includes('red') ? 'text-red-500' : 'text-emerald-500'}`}>{h.number}</span>
                           <span className="w-[15%] text-[9px] font-black uppercase text-gray-500 text-center">{h.size}</span>
                           <div className="w-[40%] flex justify-center space-x-1">
                              {h.color.split('-').map((c, idx) => (
                                 <div key={idx} className={`w-3 h-3 rounded-full ${c === 'red' ? 'bg-red-500' : c === 'green' ? 'bg-emerald-500' : 'bg-purple-500'}`}></div>
                              ))}
                           </div>
                        </div>
                     ))}
                  </div>
               ) : (
                  <div className="space-y-1">
                     {myBets.map((b, i) => (
                        <div key={i} className="flex items-center bg-[#000521] p-3 rounded-xl border border-white/5 mb-2">
                           <span className="w-[35%] text-[10px] font-mono text-gray-400 text-center">{b.periodId}</span>
                           <span className="w-[20%] text-[10px] font-black uppercase text-[#00ffd5] text-center">{b.selection}</span>
                           <span className="w-[20%] text-[10px] font-black text-gray-400 text-center">₹{b.amount.toFixed(0)}</span>
                           <div className="w-[25%] text-center">
                              <span className={`text-[9px] font-black uppercase tracking-widest ${b.status === 'WIN' ? 'text-emerald-500' : b.status === 'PENDING' ? 'text-yellow-500' : 'text-red-500'}`}>
                                 {b.status === 'WIN' ? `+₹${b.payout.toFixed(1)}` : b.status === 'PENDING' ? 'Waiting' : 'Failed'}
                              </span>
                           </div>
                        </div>
                     ))}
                  </div>
               )}
            </div>
         </div>
      </div>

      {showResultOverlay && (
        <div className="fixed inset-0 z-[200] bg-black/95 flex flex-col items-center justify-center p-6 animate-in fade-in backdrop-blur-sm">
           {showResultOverlay === 'win' ? (
             <div className="relative w-full max-w-sm flex flex-col items-center">
                <Confetti width={window.innerWidth} height={window.innerHeight} recycle={false} />
                <div className="bg-gradient-to-b from-[#ff6b6b] to-[#f03e3e] w-full rounded-[3rem] p-8 flex flex-col items-center shadow-2xl">
                    <h2 className="text-white text-3xl font-black italic tracking-tight mb-6">Congratulations</h2>
                    <div className="bg-white rounded-2xl p-6 flex flex-col items-center shadow-xl relative w-full">
                       <p className="text-[#8b4513] text-[10px] font-black uppercase tracking-[0.2em] mb-3">Bonus</p>
                       <p className="text-red-500 text-4xl font-black italic mb-3 tracking-tighter">₹{lastWinAmount.toFixed(2)}</p>
                    </div>
                    <p className="text-white/80 mt-6 text-[11px] font-bold uppercase tracking-widest">{autoCloseCount}s auto close</p>
                </div>
                <button onClick={() => setShowResultOverlay(null)} className="mt-6 text-white/40 text-[10px] font-black uppercase">Close</button>
             </div>
           ) : (
             <div className="relative w-full max-w-sm flex flex-col items-center">
                <div className="bg-white w-full rounded-[3rem] p-8 flex flex-col items-center shadow-2xl text-[#000521]">
                    <h2 className="text-4xl font-black italic mb-6">Unlucky</h2>
                    <p className="text-[11px] font-black opacity-60 uppercase mb-6">Results: {winningData?.number} | {winningData?.size}</p>
                    <div className="bg-[#f8f9fa] rounded-2xl p-6 flex flex-col items-center border border-gray-100 w-full">
                       <p className="text-orange-500 text-[11px] font-black uppercase mb-3">Loss</p>
                       <p className="text-gray-900 text-4xl font-black italic tracking-tighter">₹{lastLossAmount.toFixed(2)}</p>
                    </div>
                    <p className="text-gray-400 mt-6 text-[11px] font-bold uppercase tracking-widest">{autoCloseCount}s auto close</p>
                </div>
                <button onClick={() => setShowResultOverlay(null)} className="mt-6 text-white/40 text-[10px] font-black uppercase">Close</button>
             </div>
           )}
        </div>
      )}

      {showBetPopup && (
        <div className="fixed inset-0 bg-black/60 z-[250] flex items-end justify-center animate-in fade-in duration-300">
           <div className="w-full max-w-md bg-[#001041] rounded-t-[2.5rem] shadow-2xl animate-in slide-in-from-bottom duration-300 overflow-hidden">
              <div className="bg-[#ffa500] p-4 text-center">
                 <p className="text-white text-sm font-black uppercase tracking-widest">Select {selectedBet?.value}</p>
              </div>
              <div className="p-6 pt-8 space-y-8">
                 <div className="flex items-center space-x-6">
                    <span className="text-sm font-black text-gray-100 uppercase min-w-[60px]">Amount</span>
                    <div className="flex space-x-2">
                       {[1, 10, 100, 1000].map(amt => (
                         <button key={amt} onClick={() => setBetBaseAmount(amt)} className={`w-12 h-10 rounded-lg text-xs font-black transition-all ${betBaseAmount === amt ? 'bg-[#ffa500] text-white' : 'bg-[#001c5a] text-gray-500'}`}>{amt}</button>
                       ))}
                    </div>
                 </div>
                 <div className="flex items-center space-x-6">
                    <span className="text-sm font-black text-gray-100 uppercase min-w-[60px]">Quantity</span>
                    <div className="flex items-center bg-[#001c5a] rounded-lg p-1">
                       <button onClick={() => setBetQuantity(prev => Math.max(1, prev - 1))} className="w-10 h-10 bg-[#ffa500] rounded-lg text-white font-black text-xl">-</button>
                       <input type="number" value={betQuantity} onChange={(e) => setBetQuantity(Math.max(1, parseInt(e.target.value) || 1))} className="w-16 bg-transparent text-center font-black text-white text-lg outline-none" />
                       <button onClick={() => setBetQuantity(prev => prev + 1)} className="w-10 h-10 bg-[#ffa500] rounded-lg text-white font-black text-xl">+</button>
                    </div>
                 </div>
              </div>
              <div className="flex h-16">
                 <button onClick={() => setShowBetPopup(false)} className="flex-1 bg-[#001c5a] text-gray-300 font-black text-sm uppercase">Cancel</button>
                 <button onClick={placeBet} className="flex-[2] bg-[#ffa500] text-white font-black text-sm uppercase tracking-widest">Place Bet ₹{totalBetAmount.toFixed(2)}</button>
              </div>
           </div>
        </div>
      )}
    </div>
  );
};

export default WingoGame;
