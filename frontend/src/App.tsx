import { useState, useEffect } from 'react';
import { Rocket } from 'lucide-react';
import { WalletButton } from './components/WalletButton';
import { HomePage } from './components/HomePage';
import { CreateProject } from './components/CreateProject';
import { ProjectDetail } from './components/ProjectDetail';
import { WalletState } from './lib/types';

type Page = 'home' | 'create' | 'detail';

export default function App() {
  const [currentPage, setCurrentPage] = useState<Page>('home');
  const [selectedProjectId, setSelectedProjectId] = useState<number | null>(null);
  const [wallet, setWallet] = useState<WalletState>({
    address: null,
    isConnected: false,
    balance: '0',
  });

  // 从 URL 初始化页面状态
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const page = params.get('page') as Page;
    const projectId = params.get('projectId');

    if (page === 'detail' && projectId) {
      setCurrentPage('detail');
      setSelectedProjectId(parseInt(projectId));
    } else if (page === 'create') {
      setCurrentPage('create');
    } else {
      setCurrentPage('home');
      setSelectedProjectId(null);
    }
  }, []);

  // 监听浏览器后退/前进按钮
  useEffect(() => {
    const handlePopState = (event: PopStateEvent) => {
      const state = event.state;
      if (state) {
        setCurrentPage(state.page);
        setSelectedProjectId(state.projectId || null);
      } else {
        setCurrentPage('home');
        setSelectedProjectId(null);
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigateTo = (page: Page, projectId: number | null = null) => {
    const state = { page, projectId };
    let url = '/';

    if (page === 'create') {
      url = '/?page=create';
    } else if (page === 'detail' && projectId) {
      url = `/?page=detail&projectId=${projectId}`;
    }

    window.history.pushState(state, '', url);
    setCurrentPage(page);
    setSelectedProjectId(projectId);
  };

  const handleProjectClick = (projectId: number) => {
    navigateTo('detail', projectId);
  };

  const handleBackToHome = () => {
    navigateTo('home');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <button
              onClick={handleBackToHome}
              className="flex items-center gap-2 hover:opacity-80 transition-opacity cursor-pointer"
              type="button"
            >
              <Rocket className="w-6 h-6 text-blue-600" />
              <span className="text-xl">众筹 DApp</span>
            </button>
            <WalletButton onWalletChange={setWallet} />
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {currentPage === 'home' && (
          <HomePage
            onCreateClick={() => navigateTo('create')}
            onProjectClick={handleProjectClick}
          />
        )}
        {currentPage === 'create' && (
          <CreateProject
            onBack={handleBackToHome}
            onSuccess={handleBackToHome}
            walletAddress={wallet.address}
          />
        )}
        {currentPage === 'detail' && selectedProjectId !== null && (
          <ProjectDetail
            projectId={selectedProjectId}
            onBack={handleBackToHome}
            walletAddress={wallet.address}
          />
        )}
      </main>

      <footer className="bg-white border-t mt-16">
        <div className="container mx-auto px-4 py-6 text-center text-sm text-gray-600">
          <p>基于以太坊的去中心化众筹平台</p>
          <p className="mt-1">请在 MetaMask 支持的网络上使用此应用</p>
        </div>
      </footer>
    </div>
  );
}
