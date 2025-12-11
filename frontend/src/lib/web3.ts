import { wallet } from "./WalletManager";
import { Project } from './types';
import { ethers } from "ethers";

import crowdfundingJson from "../abi/Crowdfunding.json";

// const contractAddress = "0x5FbDB2315678afecb367f032d93F642f64180aa3";
const contractAddress = "0x55212391a79dDf3256156A67f78d63df8e9662C4";

export const connectWallet = async () => {

  try {
    const provider = wallet.getProvider();
    if (!provider) {
      // 如果没有 MetaMask
      alert("请先安装 MetaMask 钱包！");
      return;
    }

    const accounts = await provider.send('eth_requestAccounts', []);
    console.log(accounts);
    const balance = await provider.getBalance(accounts[0]);

    return {
      address: accounts[0],
      balance: balance.toString(),
    };
  } catch (error) {
    console.error('连接钱包失败:', error);
    throw error;
  }
};

export const formatAddress = (address: string) => {
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
};

export const formatEther = (wei: string | number) => {
  const value = typeof wei === 'string' ? parseFloat(wei) : Number(wei);
  return (value / 1e18).toFixed(4);
};

export const parseEther = (ether: string) => {
  return BigInt(Math.floor(parseFloat(ether) * 1e18));
};


export const getProjects = async (): Promise<Project[]> => {

  const contract = wallet.getContract(contractAddress, crowdfundingJson.abi);

  // 先获取数组长度
  const length = await contract.getCampaignCount();
  console.log(length);

  // 遍历获取每一项
  const campaigns: Project[] = [];
  for (let i = 0; i < length; i++) {
    const c = (await contract.campaigns(i));
    const status = (await contract.getStatus(i));

    campaigns.push(
      {
        id: i,
        title: c.title,
        description: c.description,
        creator: c.creator,
        goal: Number(c.goal),
        currentAmount: Number(c.totalRaised),
        deadline: Number(c.deadline),
        isActive: Boolean(status == 0),
        contributors: {
          '0x123...': 10 * 1e18,
          '0x456...': 15 * 1e18,
          '0x789...': 7.5 * 1e18,
        },
      });
  }

  console.log(campaigns);

  return campaigns;
};

export const getProject = async (id: number): Promise<Project | undefined> => {
  const contract = wallet.getContract(contractAddress, crowdfundingJson.abi);
  const c = (await contract.campaigns(id));
  const status = (await contract.getStatus(id));

  const supporters = (await contract.getSupporters(id));

  console.log('supporters', supporters);

  let contributors : any = {};

  for (let addr of supporters) {
    let contribution = (await contract.contributions(id, addr));
    console.log('contribution', contribution);
    contributors[addr] = contribution;
  }

  const p: Project = {
    id: id,
    title: c.title,
    description: c.description,
    creator: c.creator,
    goal: Number(c.goal),
    currentAmount: Number(c.totalRaised),
    deadline: Number(c.deadline),
    isActive: Boolean(status == 0),
    contributors: contributors
  };
  
  return p;
};

export const createProject = async (
  title: string,
  description: string,
  goalInEth: number,
  durationInDays: number,
  creator: string
): Promise<Project> => {
  const desc = description;
  const contract = wallet.getContract(contractAddress, crowdfundingJson.abi);
  const goalWei = ethers.parseEther(goalInEth.toString());
  // const durationSeconds = Number(durationInDays);

  const tx = await contract.createCampaign(
    title,
    desc,
    goalWei,
    durationInDays
  );

  await tx.wait();
  alert("创建成功！");
  return tx;
};

export const contributeToProject = async (
  projectId: number,
  contributor: string,
  amountInEth: number
): Promise<void> => {
  const contract = wallet.getContract(contractAddress, crowdfundingJson.abi);
  const c = (await contract.campaigns(projectId));
  const status = (await contract.getStatus(projectId));

  const isExist =
    c.title !== "" ||
    c.goal !== 0n ||
    c.deadline !== 0n;

  if (!isExist) throw new Error('项目不存在');
  if (status != 0) throw new Error('项目已结束');
  if (Date.now() > c.deadline) throw new Error('项目已过期');

  const tx = await contract.contribute(projectId, {
    value: ethers.parseEther(amountInEth.toString()),
  });
  await tx.wait();
};

export const withdrawFunds = async (projectId: number, caller: string): Promise<void> => {
  const contract = wallet.getContract(contractAddress, crowdfundingJson.abi);
  const c = (await contract.campaigns(projectId));
  const status = (await contract.getStatus(projectId));

  const isExist =
    c.title !== "" ||
    c.goal !== 0n ||
    c.deadline !== 0n;

  if (!isExist) throw new Error('项目不存在');
  if (status == 0 && Date.now() < c.deadline) {
    throw new Error('项目尚未结束');
  }
  if (c.creator.toLowerCase() !== caller.toLowerCase()) {
    throw new Error('只有创建者可以提取资金');
  }
  if (c.currentAmount < c.goal) {
    throw new Error('未达到目标金额，无法提取');
  }

  // 发起人提款
  const tx = await contract.withdrawFunds(projectId);
  await tx.wait();
};

export const refund = async (projectId: number, caller: string): Promise<void> => {
  const contract = wallet.getContract(contractAddress, crowdfundingJson.abi);
  const c = (await contract.campaigns(projectId));
  const status = (await contract.getStatus(projectId));

  const isExist =
    c.title !== "" ||
    c.goal !== 0n ||
    c.deadline !== 0n;

  if (!isExist) throw new Error('项目不存在');
  if (status == 0 && Date.now() < c.deadline) {
    throw new Error('项目尚未结束');
  }
  if (c.currentAmount >= c.goal) {
    throw new Error('项目已达标，无法退款');
  }

  // 退款
  const tx = await contract.refund(projectId);
  await tx.wait();
};