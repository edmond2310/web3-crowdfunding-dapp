import { Project } from './types';

// 模拟智能合约数据存储
let projects: Project[] = [
  {
    id: 1,
    title: '去中心化社交平台开发',
    description: '构建一个基于区块链的去中心化社交媒体平台，保护用户隐私和数据所有权。',
    creator: '0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb1',
    goal: 50 * 1e18, // 50 ETH
    currentAmount: 32.5 * 1e18,
    deadline: Date.now() + 7 * 24 * 60 * 60 * 1000, // 7天后
    isActive: true,
    contributors: {
      '0x123...': 10 * 1e18,
      '0x456...': 15 * 1e18,
      '0x789...': 7.5 * 1e18,
    },
  },
  {
    id: 2,
    title: 'NFT艺术展览馆',
    description: '打造虚拟NFT艺术展览空间，为数字艺术家提供展示作品的平台。',
    creator: '0x8ba1f109551bD432803012645Ac136ddd64DBA72',
    goal: 30 * 1e18,
    currentAmount: 28 * 1e18,
    deadline: Date.now() + 3 * 24 * 60 * 60 * 1000, // 3天后
    isActive: true,
    contributors: {
      '0xabc...': 20 * 1e18,
      '0xdef...': 8 * 1e18,
    },
  },
  {
    id: 3,
    title: 'Web3教育平台',
    description: '免费的Web3开发课程平台，帮助更多人进入区块链行业。',
    creator: '0x5aAeb6053F3E94C9b9A09f33669435E7Ef1BeAed',
    goal: 20 * 1e18,
    currentAmount: 15 * 1e18,
    deadline: Date.now() - 2 * 24 * 60 * 60 * 1000, // 2天前（已结束）
    isActive: false,
    contributors: {
      '0x111...': 8 * 1e18,
      '0x222...': 7 * 1e18,
    },
  },
];

let nextId = 4;

export const getProjects = (): Project[] => {
  return [...projects];
};

export const getProject = (id: number): Project | undefined => {
  return projects.find(p => p.id === id);
};

export const createProject = async (
  title: string,
  description: string,
  goalInEth: number,
  durationInDays: number,
  creator: string
): Promise<Project> => {
  // 模拟区块链交易延迟
  await new Promise(resolve => setTimeout(resolve, 1500));

  const newProject: Project = {
    id: nextId++,
    title,
    description,
    creator,
    goal: goalInEth * 1e18,
    currentAmount: 0,
    deadline: Date.now() + durationInDays * 24 * 60 * 60 * 1000,
    isActive: true,
    contributors: {},
  };

  projects.push(newProject);
  return newProject;
};

export const contributeToProject = async (
  projectId: number,
  contributor: string,
  amountInEth: number
): Promise<void> => {
  // 模拟区块链交易延迟
  await new Promise(resolve => setTimeout(resolve, 2000));

  const project = projects.find(p => p.id === projectId);
  if (!project) throw new Error('项目不存在');
  if (!project.isActive) throw new Error('项目已结束');
  if (Date.now() > project.deadline) throw new Error('项目已过期');

  const amountInWei = amountInEth * 1e18;
  project.currentAmount += amountInWei;
  project.contributors[contributor] = (project.contributors[contributor] || 0) + amountInWei;
};

export const withdrawFunds = async (projectId: number, caller: string): Promise<void> => {
  // 模拟区块链交易延迟
  await new Promise(resolve => setTimeout(resolve, 2000));

  const project = projects.find(p => p.id === projectId);
  if (!project) throw new Error('项目不存在');
  if (project.isActive && Date.now() < project.deadline) {
    throw new Error('项目尚未结束');
  }
  if (project.creator.toLowerCase() !== caller.toLowerCase()) {
    throw new Error('只有创建者可以提取资金');
  }
  if (project.currentAmount < project.goal) {
    throw new Error('未达到目标金额，无法提取');
  }

  // 模拟提取成功
  project.currentAmount = 0;
};

export const refund = async (projectId: number, caller: string): Promise<void> => {
  // 模拟区块链交易延迟
  await new Promise(resolve => setTimeout(resolve, 2000));

  const project = projects.find(p => p.id === projectId);
  if (!project) throw new Error('项目不存在');
  if (project.isActive && Date.now() < project.deadline) {
    throw new Error('项目尚未结束');
  }
  if (project.currentAmount >= project.goal) {
    throw new Error('项目已达标，无法退款');
  }
  if (!project.contributors[caller]) {
    throw new Error('您没有支持过此项目');
  }

  // 模拟退款成功
  const amount = project.contributors[caller];
  project.currentAmount -= amount;
  delete project.contributors[caller];
};
