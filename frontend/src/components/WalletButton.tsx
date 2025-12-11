import { useState, useEffect } from 'react';
import { Wallet } from 'lucide-react';
import { Button } from './ui/button';
import { connectWallet, formatAddress, formatEther } from '../lib/web3';
import { WalletState } from '../lib/types';

interface WalletButtonProps {
  onWalletChange: (wallet: WalletState) => void;
}

export function WalletButton({ onWalletChange }: WalletButtonProps) {
  const [wallet, setWallet] = useState<WalletState>({
    address: null,
    isConnected: false,
    balance: '0',
  });
  const [isConnecting, setIsConnecting] = useState(false);
  const [isDemoMode, setIsDemoMode] = useState(false);

  const handleConnect = async () => {
    try {
      setIsConnecting(true);
      const { address, balance } = await connectWallet();
      const newWallet = {
        address,
        isConnected: true,
        balance,
      };
      
      setWallet(newWallet);
      onWalletChange(newWallet);
    } catch (error) {
      console.error(error);
      alert('连接失败，请重试');
    } finally {
      setIsConnecting(false);
    }
  };

  // useEffect(() => {
  //   // 监听账户切换（仅在有 MetaMask 时）
  //   if (window.ethereum) {
  //     window.ethereum.on('accountsChanged', (accounts: string[]) => {
  //       if (accounts.length === 0) {
  //         const disconnectedWallet = {
  //           address: null,
  //           isConnected: false,
  //           balance: '0',
  //         };
  //         setWallet(disconnectedWallet);
  //         onWalletChange(disconnectedWallet);
  //         setIsDemoMode(false);
  //       } else {
  //         // handleConnect();
  //       }
  //     });
  //   }
  // }, []);

  if (wallet.isConnected && wallet.address) {
    return (
      <div className="flex items-center gap-3">
        {isDemoMode && (
          <div className="hidden sm:block">
            <span className="text-xs bg-yellow-100 text-yellow-800 px-2 py-1 rounded">
              演示模式
            </span>
          </div>
        )}
        <div className="text-right hidden sm:block">
          <div className="text-sm text-gray-600">余额</div>
          <div>{formatEther(wallet.balance)} ETH</div>
        </div>
        <Button variant="outline" className="gap-2">
          <Wallet className="w-4 h-4" />
          {formatAddress(wallet.address)}
        </Button>
      </div>
    );
  }

  return (
    <Button onClick={handleConnect} disabled={isConnecting} className="gap-2">
      <Wallet className="w-4 h-4" />
      {isConnecting ? '连接中...' : '连接钱包'}
    </Button>
  );
}
