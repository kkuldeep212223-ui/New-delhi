
export enum GameMode {
  WINGO_30S = 'WINGO_30S',
  WINGO_1 = 'WINGO_1',
  WINGO_3 = 'WINGO_3',
  WINGO_5 = 'WINGO_5',
  WINGO_10 = 'WINGO_10'
}

export enum BetType {
  NUMBER = 'NUMBER',
  COLOR = 'COLOR',
  SIZE = 'SIZE'
}

export enum TransactionStatus {
  PENDING = 'PENDING',
  SUCCESS = 'SUCCESS',
  REJECTED = 'REJECTED',
  PROCESSING = 'PROCESSING'
}

export interface GiftClaim {
  id: string;
  code: string;
  amount: number;
  timestamp: number;
}

export interface CommissionTransaction {
  id: string;
  subordinateId: string;
  subordinateMobile: string;
  type: 'DEPOSIT' | 'WITHDRAWAL';
  amount: number;
  commission: number;
  timestamp: number;
}

export interface User {
  id: string;
  mobile: string;
  password?: string;
  invitationCode: string;
  balance: number;
  totalDeposit: number;
  totalBet: number;
  vipExp: number;
  vipLevel: number;
  avatar: string;
  isBanned: boolean;
  isAdmin: boolean;
  bankAccount?: BankDetails;
  referrals: string[];
  registeredAt: number;
  remainingWithdrawals: number;
  claimedLevelRewards: number[]; // Array of VIP levels already claimed
  claimedDepositBonuses: number[]; // Array of deposit amounts already claimed
  lastMonthlyClaim?: number; // Timestamp
  vipHistory: ExpHistory[];
  totalSpinsUsed: number;
  spinHistory: SpinResult[];
  giftHistory: GiftClaim[];
  commissions: CommissionTransaction[];
}

export interface SpinResult {
  id: string;
  amount: number;
  timestamp: number;
}

export interface ExpHistory {
  id: string;
  amount: number;
  type: string;
  timestamp: number;
}

export interface BankDetails {
  accountNumber: string;
  holderName: string;
  ifscCode: string;
  bankName: string;
}

export interface GameResult {
  periodId: string;
  number: number;
  color: 'red' | 'green' | 'violet' | 'red-violet' | 'green-violet';
  size: 'big' | 'small';
}

export interface Bet {
  id: string;
  userId: string;
  periodId: string;
  mode: GameMode;
  amount: number;
  selection: string | number;
  type: BetType;
  payout: number;
  status: 'WIN' | 'LOSS' | 'PENDING';
  timestamp: number;
}

export interface DepositRequest {
  id: string;
  orderNo: string;
  userId: string;
  amount: number;
  utr: string;
  status: TransactionStatus;
  timestamp: number;
}

export interface WithdrawalRequest {
  id: string;
  orderNo: string;
  userId: string;
  amount: number;
  status: TransactionStatus;
  timestamp: number;
  bankInfo: BankDetails;
}

export interface GiftCode {
  code: string;
  amount: number;
  requiredBets: number;
  requiredDeposit: number;
  validFor: number;
  claimedBy: string[];
  expiresAt: number;
}
