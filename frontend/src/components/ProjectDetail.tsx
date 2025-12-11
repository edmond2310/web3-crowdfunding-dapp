import { useState, useEffect } from 'react';
import { ArrowLeft, Clock, Target, TrendingUp, Users, Loader2 } from 'lucide-react';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Progress } from './ui/progress';
import { Badge } from './ui/badge';
// import { getProject, contributeToProject, withdrawFunds, refund } from '../lib/mockContract';
import { getProject, contributeToProject, withdrawFunds, refund } from '../lib/web3';
import { Project } from '../lib/types';
import { formatEther, formatAddress } from '../lib/web3';

interface ProjectDetailProps {
  projectId: number;
  onBack: () => void;
  walletAddress: string | null;
}

export function ProjectDetail({ projectId, onBack, walletAddress }: ProjectDetailProps) {
  const [project, setProject] = useState<Project | null>(null);
  const [amount, setAmount] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [countdown, setCountdown] = useState('');

  useEffect(() => {
    const loadProject = async () => {
      const p = await getProject(projectId);
      setProject(p || null);
    };
    loadProject();
    
    // 每秒刷新倒计时
    const timer = setInterval(loadProject, 1000);
    return () => clearInterval(timer);
  }, [projectId]);

  useEffect(() => {
    if (!project) return;

    const updateCountdown = () => {
      const timeLeft = project.deadline - Date.now();
      if (timeLeft <= 0) {
        setCountdown('已结束');
        return;
      }

      const days = Math.floor(timeLeft / (1000 * 60 * 60 * 24));
      const hours = Math.floor((timeLeft % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((timeLeft % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((timeLeft % (1000 * 60)) / 1000);

      setCountdown(`${days}天 ${hours}时 ${minutes}分 ${seconds}秒`);
    };

    updateCountdown();
    const timer = setInterval(updateCountdown, 1000);
    return () => clearInterval(timer);
  }, [project]);

  const handleContribute = async () => {
    if (!walletAddress) {
      alert('请先连接钱包');
      return;
    }

    const amountNum = parseFloat(amount);
    if (!amountNum || amountNum <= 0) {
      alert('请输入有效的金额');
      return;
    }

    try {
      setIsLoading(true);
      await contributeToProject(projectId, walletAddress, amountNum);
      alert('支持成功！');
      setAmount('');
      setProject((await getProject(projectId)) || null);
    } catch (error: any) {
      alert(error.message || '支持失败，请重试');
    } finally {
      setIsLoading(false);
    }
  };

  const handleWithdraw = async () => {
    if (!walletAddress) {
      alert('请先连接钱包');
      return;
    }

    try {
      setIsLoading(true);
      await withdrawFunds(projectId, walletAddress);
      alert('提取成功！');
      setProject(getProject(projectId) || null);
    } catch (error: any) {
      alert(error.message || '提取失败');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRefund = async () => {
    if (!walletAddress) {
      alert('请先连接钱包');
      return;
    }

    try {
      setIsLoading(true);
      await refund(projectId, walletAddress);
      alert('退款成功！');
      setProject(getProject(projectId) || null);
    } catch (error: any) {
      alert(error.message || '退款失败');
    } finally {
      setIsLoading(false);
    }
  };

  if (!project) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">项目不存在</p>
        <Button onClick={onBack} className="mt-4">返回首页</Button>
      </div>
    );
  }

  const progress = (project.currentAmount / project.goal) * 100;
  const isExpired = Date.now() >= project.deadline;
  const isSuccess = project.currentAmount >= project.goal;
  const isCreator = walletAddress?.toLowerCase() === project.creator.toLowerCase();
  const contributorCount = Object.keys(project.contributors).length;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <Button
          variant="ghost"
          onClick={onBack}
          className="gap-2 mb-4"
        >
          <ArrowLeft className="w-4 h-4" />
          返回
        </Button>
      </div>

      <div className="flex items-start justify-between flex-wrap gap-4">
        <div>
          <h1>{project.title}</h1>
          <p className="text-gray-600 mt-2">
            创建者: {formatAddress(project.creator)}
          </p>
        </div>
        {isExpired ? (
          isSuccess ? (
            <Badge className="bg-green-500">众筹成功</Badge>
          ) : (
            <Badge variant="secondary">众筹失败</Badge>
          )
        ) : (
          <Badge variant="default">进行中</Badge>
        )}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>项目描述</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-gray-700 whitespace-pre-wrap">{project.description}</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>筹资进度</CardTitle>
          <CardDescription>
            {formatEther(project.currentAmount)} / {formatEther(project.goal)} ETH ({progress.toFixed(1)}%)
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <Progress value={Math.min(progress, 100)} className="h-3" />

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="flex items-start gap-3">
              <TrendingUp className="w-5 h-5 text-blue-500 mt-1" />
              <div>
                <div className="text-sm text-gray-600">已筹金额</div>
                <div>{formatEther(project.currentAmount)} ETH</div>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Target className="w-5 h-5 text-green-500 mt-1" />
              <div>
                <div className="text-sm text-gray-600">目标金额</div>
                <div>{formatEther(project.goal)} ETH</div>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Clock className="w-5 h-5 text-orange-500 mt-1" />
              <div>
                <div className="text-sm text-gray-600">剩余时间</div>
                <div className="text-sm">{countdown}</div>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Users className="w-5 h-5 text-purple-500 mt-1" />
              <div>
                <div className="text-sm text-gray-600">支持人数</div>
                <div>{contributorCount}</div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {!isExpired && project.isActive && (
        <Card>
          <CardHeader>
            <CardTitle>支持项目</CardTitle>
            <CardDescription>
              输入您想要支持的 ETH 数量
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex gap-4">
              <div className="flex-1 space-y-2">
                <Label htmlFor="amount">金额 (ETH)</Label>
                <Input
                  id="amount"
                  type="number"
                  step="0.01"
                  placeholder="0.1"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  disabled={isLoading || !walletAddress}
                />
              </div>
              <div className="flex items-end">
                <Button
                  onClick={handleContribute}
                  disabled={isLoading || !walletAddress || !amount}
                  className="gap-2"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      处理中...
                    </>
                  ) : (
                    '支持'
                  )}
                </Button>
              </div>
            </div>
            {!walletAddress && (
              <p className="text-sm text-red-500 mt-2">
                请先连接钱包以支持项目
              </p>
            )}
          </CardContent>
        </Card>
      )}

      {isExpired && (
        <Card>
          <CardHeader>
            <CardTitle>项目已结束</CardTitle>
            <CardDescription>
              {isSuccess
                ? '恭喜！项目已达到目标金额'
                : '很遗憾，项目未达到目标金额'}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {isSuccess && isCreator && (
              <Button
                onClick={handleWithdraw}
                disabled={isLoading}
                className="w-full gap-2"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    处理中...
                  </>
                ) : (
                  '提取资金'
                )}
              </Button>
            )}

            {!isSuccess && walletAddress && project.contributors[walletAddress] && (
              <div className="space-y-2">
                <p className="text-sm text-gray-600">
                  您支持了 {formatEther(project.contributors[walletAddress])} ETH
                </p>
                <Button
                  onClick={handleRefund}
                  disabled={isLoading}
                  variant="outline"
                  className="w-full gap-2"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      处理中...
                    </>
                  ) : (
                    '申请退款'
                  )}
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {contributorCount > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>支持者列表</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {Object.entries(project.contributors).map(([addr, amt]) => (
                <div
                  key={addr}
                  className="flex justify-between items-center py-2 border-b last:border-0"
                >
                  <span className="text-sm">{formatAddress(addr)}</span>
                  <span>{formatEther(amt)} ETH</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
