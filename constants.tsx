
import React from 'react';

export const ASSETS = {
  SPLASH_IMG: "https://iili.io/fg0wD12.png", 
  LOGO_IMG: "https://iili.io/fv9BgRe.png",
  AVATARS: [
    "https://iili.io/fv9jpzF.png",
    "https://iili.io/fv9OuNS.png",
    "https://iili.io/fv9OyX9.png",
    "https://iili.io/fv9eGrG.png"
  ],
  WITHDRAWAL_PAGE_UI: "https://iili.io/f8hVyoF.png",
  DEPOSIT_PAGE_UI: "https://iili.io/f8hWEKb.png",
  VIP_PAGE_UI: "https://iili.io/f8hWgJR.png",
  PROMOTION_PAGE_UI: "https://iili.io/f8hhMuV.png",
  WINGO_GAME_UI: "https://iili.io/fUtBDCJ.png",
  PROFILE_BG: "https://iili.io/f8hV924.png",
  POPUP_BONUS: "https://iili.io/f8hXVBn.png",
  WINGO_BALLS_GRID: "https://iili.io/fSDzUlt.png",
  WIN_POPUP_IMG: "https://iili.io/fUeIuVa.png",
  LOSS_POPUP_IMG: "https://iili.io/fUecidu.png",
  HOME_MAIN_IMG: "https://iili.io/fUPdQtt.png"
};

export const APP_NAME = "NEW DELHI";

export const SOUNDS = {
  BET: "https://www.soundjay.com/button/button-3.mp3",
  TICK: "https://www.soundjay.com/button/button-20.mp3",
  WIN: "https://www.soundjay.com/misc/sounds/bell-ringing-05.mp3",
  LOSS: "https://www.soundjay.com/button/button-10.mp3",
  BEAT: "https://www.soundjay.com/button/button-16.mp3"
};

export const ADMIN_CONFIG = {
  MOBILE: "8080808080",
  PASSWORD: "Abhi829933"
};

/**
 * Basic deterministic seed for historical data backfilling.
 * Real-time results are calculated in WingoGame.tsx based on user bets.
 */
export const GAME_FORMULA = (periodId: string) => {
  let hash = 0;
  for (let i = 0; i < periodId.length; i++) {
    hash = ((hash << 5) - hash) + periodId.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash) % 10;
};

export const getColorForNumber = (num: number): 'red' | 'green' | 'violet' | 'red-violet' | 'green-violet' => {
  if (num === 0) return 'red-violet';
  if (num === 5) return 'green-violet';
  if ([2, 4, 6, 8].includes(num)) return 'red';
  return 'green';
};

export const getSizeForNumber = (num: number): 'big' | 'small' => {
  return num >= 5 ? 'big' : 'small';
};

export const VIP_LEVELS = [
  { level: 0, expNeeded: 0, upReward: 0, monthly: 0, rebate: 0, maintenance: 0, style: 'gray' },
  { level: 1, expNeeded: 3000, upReward: 60, monthly: 3, rebate: 0.04, maintenance: 300, style: 'silver' },
  { level: 2, expNeeded: 30000, upReward: 125, monthly: 11, rebate: 0.07, maintenance: 3000, style: 'golden' },
  { level: 3, expNeeded: 300000, upReward: 310, monthly: 42, rebate: 0.12, maintenance: 1000, style: 'platinum' },
  { level: 4, expNeeded: 3000000, upReward: 1290, monthly: 290, rebate: 0.15, maintenance: 10000, style: 'diamond' },
  { level: 5, expNeeded: 30000000, upReward: 6900, monthly: 1690, rebate: 0.20, maintenance: 30000, style: 'heroic' },
  { level: 6, expNeeded: 30000000000, upReward: 16900, monthly: 6900, rebate: 0.26, maintenance: 100000, style: 'master' }
];
