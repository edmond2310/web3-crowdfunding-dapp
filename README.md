# Open Crowd — 去中心化众筹平台

一个基于 **Solidity + Hardhat + React + Vite + Ethers.js** 构建的去中心化众筹 DApp。  
用户可以发起众筹项目、浏览项目、捐款支持，并在链上透明记录资金去向。

在线预览地址：  
👉 https://resilient-fairy-6028cd.netlify.app/

---

## ✨ 功能特性

- **创建众筹项目**：填写标题、目标金额、截止日期即可创建。
- **浏览所有项目**：自动从区块链读取项目列表。
- **链上捐款支持**：使用 MetaMask 进行 ETH 捐款。
- **实时项目状态**：已筹金额·剩余时间·是否完成。
- **响应式前端 UI**：Vite + React 打造快速、流畅界面。

---

## 🛠 技术栈

### 智能合约
- Solidity
- Hardhat
- Ethers.js
- Sepolia 测试链

### 前端
- React 18
- Vite
- Ethers.js
- MetaMask Provider

### 部署
- Netlify 前端部署  
- Alchemy / Infura（RPC 连接）

---

## 📦 安装与运行

### 克隆项目
```bash
git clone https://github.com/yourname/open-crowd.git
cd open-crowd
```

### 安装
```bash
npm install
```

## 部署智能合约（Hardhat）

### 1. 配置环境变量 .env
```bash
SEPOLIA_RPC_URL=你的RPC地址
PRIVATE_KEY=你的钱包私钥
```

### 2. 编译合约
```bash
npx hardhat compile
```

### 3. 部署到区块链
```bash
npx hardhat run scripts/deploy.js --network sepolia
```

部署完成后会输出智能合约地址，把它贴到前端配置中。