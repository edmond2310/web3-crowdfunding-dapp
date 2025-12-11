import { Clock, Target, TrendingUp } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Progress } from './ui/progress';
import { Badge } from './ui/badge';
import { Project } from '../lib/types';
import { formatEther } from '../lib/web3';

interface ProjectCardProps {
  project: Project;
  onClick: () => void;
}

export function ProjectCard({ project, onClick }: ProjectCardProps) {
  const progress = (project.currentAmount / project.goal) * 100;
  const timeLeft = project.deadline - Date.now();
  const daysLeft = Math.ceil(timeLeft / (1000 * 60 * 60 * 24));
  const isExpired = timeLeft <= 0;
  const isSuccess = project.currentAmount >= project.goal;

  const getStatusBadge = () => {
    if (!project.isActive || isExpired) {
      return isSuccess ? (
        <Badge className="bg-green-500">成功</Badge>
      ) : (
        <Badge variant="secondary">已结束</Badge>
      );
    }
    return <Badge variant="default">进行中</Badge>;
  };

  return (
    <Card 
      className="cursor-pointer hover:shadow-lg transition-shadow"
      onClick={onClick}
    >
      <CardHeader>
        <div className="flex items-start justify-between gap-2">
          <CardTitle>{project.title}</CardTitle>
          {getStatusBadge()}
        </div>
        <CardDescription className="line-clamp-2">
          {project.description}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <div className="flex justify-between mb-2">
            <span className="text-sm text-gray-600">筹资进度</span>
            <span>{progress.toFixed(1)}%</span>
          </div>
          <Progress value={Math.min(progress, 100)} className="h-2" />
        </div>

        <div className="grid grid-cols-3 gap-4 text-sm">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-blue-500" />
            <div>
              <div className="text-gray-600">已筹</div>
              <div>{formatEther(project.currentAmount)} ETH</div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Target className="w-4 h-4 text-green-500" />
            <div>
              <div className="text-gray-600">目标</div>
              <div>{formatEther(project.goal)} ETH</div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-orange-500" />
            <div>
              <div className="text-gray-600">剩余</div>
              <div>{isExpired ? '已结束' : `${daysLeft}天`}</div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
