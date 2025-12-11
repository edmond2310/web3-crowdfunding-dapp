import { useState, useEffect } from "react";
import { Plus } from "lucide-react";
import { Button } from "./ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { ProjectCard } from "./ProjectCard";
// import { getProjects } from '../lib/mockContract';
import { getProjects } from "../lib/web3";
import { Project } from "../lib/types";

interface HomePageProps {
  onCreateClick: () => void;
  onProjectClick: (projectId: number) => void;
}

export function HomePage({ onCreateClick, onProjectClick }: HomePageProps) {
  const [projects, setProjects] = useState<Project[]>([]);

  useEffect(() => {
    (async () => {
      setProjects(await getProjects());
    })();
  }, []);

  const activeProjects = projects.filter(
    (p) => p.isActive && Date.now() < p.deadline
  );
  const endedProjects = projects.filter(
    (p) => !p.isActive || Date.now() >= p.deadline
  );

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1>众筹项目</h1>
          <p className="text-gray-600 mt-2">
            发起或支持创新项目，共同构建 Web3 未来
          </p>
        </div>
        <Button onClick={onCreateClick} className="gap-2">
          <Plus className="w-4 h-4" />
          发起众筹
        </Button>
      </div>

      <Tabs defaultValue="active" className="w-full">
        <TabsList>
          <TabsTrigger value="active">
            进行中 ({activeProjects.length})
          </TabsTrigger>
          <TabsTrigger value="ended">
            已结束 ({endedProjects.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="active" className="mt-6">
          {activeProjects.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              暂无进行中的项目
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {activeProjects.map((project) => (
                <ProjectCard
                  key={project.id}
                  project={project}
                  onClick={() => onProjectClick(project.id)}
                />
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="ended" className="mt-6">
          {endedProjects.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              暂无已结束的项目
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {endedProjects.map((project) => (
                <ProjectCard
                  key={project.id}
                  project={project}
                  onClick={() => onProjectClick(project.id)}
                />
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
