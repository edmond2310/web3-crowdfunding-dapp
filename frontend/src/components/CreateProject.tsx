import { useState } from 'react';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
// import { createProject } from '../lib/mockContract';
import { createProject } from '../lib/web3';

interface CreateProjectProps {
  onBack: () => void;
  onSuccess: () => void;
  walletAddress: string | null;
}

export function CreateProject({ onBack, onSuccess, walletAddress }: CreateProjectProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [goal, setGoal] = useState('');
  const [duration, setDuration] = useState('');
  const [isCreating, setIsCreating] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!walletAddress) {
      alert('请先连接钱包');
      return;
    }

    if (!title || !description || !goal || !duration) {
      alert('请填写所有字段');
      return;
    }

    const goalNum = parseFloat(goal);
    const durationNum = parseInt(duration);

    if (goalNum <= 0 || durationNum <= 0) {
      alert('目标金额和持续天数必须大于0');
      return;
    }

    try {
      setIsCreating(true);
      await createProject(title, description, goalNum, durationNum, walletAddress);
      alert('项目创建成功！');
      onSuccess();
    } catch (error) {
      console.error(error);
      alert('创建失败，请重试');
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <Button
          variant="ghost"
          onClick={onBack}
          className="gap-2 mb-4"
        >
          <ArrowLeft className="w-4 h-4" />
          返回
        </Button>
        <h1>发起众筹项目</h1>
        <p className="text-gray-600 mt-2">
          填写项目信息，开始您的众筹之旅
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>项目详情</CardTitle>
          <CardDescription>
            请确保项目信息真实准确，一经创建无法修改
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="title">项目标题 *</Label>
              <Input
                id="title"
                placeholder="输入项目标题"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                disabled={isCreating}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">项目描述 *</Label>
              <Textarea
                id="description"
                placeholder="详细描述您的项目..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                disabled={isCreating}
                rows={5}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="goal">筹资目标 (ETH) *</Label>
                <Input
                  id="goal"
                  type="number"
                  step="0.01"
                  placeholder="例如: 50"
                  value={goal}
                  onChange={(e) => setGoal(e.target.value)}
                  disabled={isCreating}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="duration">持续天数 *</Label>
                <Input
                  id="duration"
                  type="number"
                  placeholder="例如: 30"
                  value={duration}
                  onChange={(e) => setDuration(e.target.value)}
                  disabled={isCreating}
                />
              </div>
            </div>

            <div className="bg-blue-50 p-4 rounded-lg">
              <h4 className="mb-2">注意事项</h4>
              <ul className="text-sm text-gray-600 space-y-1 list-disc list-inside">
                <li>项目创建需要支付少量 Gas 费用</li>
                <li>只有达到目标金额，您才能提取资金</li>
                <li>未达标的项目，支持者可以退款</li>
                <li>截止日期后无法继续接受支持</li>
              </ul>
            </div>

            <Button 
              type="submit" 
              className="w-full"
              disabled={isCreating || !walletAddress}
            >
              {isCreating ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  创建中...
                </>
              ) : (
                '创建项目'
              )}
            </Button>

            {!walletAddress && (
              <p className="text-center text-sm text-red-500">
                请先连接钱包以创建项目
              </p>
            )}
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
