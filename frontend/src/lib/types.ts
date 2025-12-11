export interface Project {
  id: number;
  title: string;
  description: string;
  creator: string;
  goal: number;
  currentAmount: number;
  deadline: number; // timestamp
  isActive: boolean;
  contributors: { [address: string]: number };
}

export interface WalletState {
  address: string | null;
  isConnected: boolean;
  balance: string;
}

// Extend Window interface for ethereum
declare global {
  interface Window {
    ethereum?: any;
  }
}
