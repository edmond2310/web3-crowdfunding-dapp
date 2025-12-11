import { ethers } from "ethers";

export class WalletManager {
  private static instance: WalletManager;

  private provider: ethers.BrowserProvider | null = null;
  private signer: ethers.JsonRpcSigner | null = null;

  // 多合约支持：缓存创建过的合约
  private contractCache = new Map<string, ethers.Contract>();

  private eventsRegistered = false;

  private constructor() {}

  static getInstance(): WalletManager {
    if (!WalletManager.instance) {
      WalletManager.instance = new WalletManager();
    }
    return WalletManager.instance;
  }

  // 初始化 provider & signer
  async init() {
    const ethereum = (window as any).ethereum;
    if (!ethereum) return;

    if (!this.provider) {
      this.provider = new ethers.BrowserProvider(ethereum);
    }

    try {
      this.signer = await this.provider.getSigner();
    } catch (err) {
      throw new Error("Please connect MetaMask");
    }

    this.registerEvents();
  }

  getProvider() {
    if (!this.provider) throw new Error("Provider not initialized");
    return this.provider;
  }

  getSigner() {
    if (!this.signer) throw new Error("Signer not initialized");
    return this.signer;
  }

  // ⭐ 多合约通用方法
  getContract(address: string, abi: any): ethers.Contract {
    const key = `${address}`;

    if (this.contractCache.has(key)) {
      return this.contractCache.get(key)!;
    }

    if (!this.signer) throw new Error("Signer not initialized");

    const contract = new ethers.Contract(address, abi, this.signer);
    this.contractCache.set(key, contract);

    return contract;
  }

  private registerEvents() {
    if (this.eventsRegistered) return;
    this.eventsRegistered = true;

    const ethereum = (window as any).ethereum;
    if (!ethereum) return;

    // 账户切换
    ethereum.on("accountsChanged", async () => {
      console.log("Account changed");
      if (this.provider) {
        this.signer = await this.provider.getSigner();
        this.rebindContracts();
      }
    });

    // 链切换
    ethereum.on("chainChanged", async (_chainId: string) => {
      console.log("Chain changed:", _chainId);

      // 重新创建 provider & signer
      this.provider = new ethers.BrowserProvider(ethereum);
      this.signer = await this.provider.getSigner();

      this.rebindContracts();
    });
  }

  // 当 signer 改变时，所有合约都要重新绑定新 signer
  private rebindContracts() {
    if (!this.signer) return;

    for (const [key, oldContract] of this.contractCache.entries()) {
      const newContract = new ethers.Contract(
        oldContract.target as string,
        oldContract.interface,
        this.signer
      );
      this.contractCache.set(key, newContract);
    }
  }
}

export const wallet = WalletManager.getInstance();
