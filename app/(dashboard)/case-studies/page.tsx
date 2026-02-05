'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { EmptyState } from '@/components/dashboard/empty-state';
import {
  FileText,
  Plus,
  Trash2,
  Eye,
  Calendar,
  PlayCircle,
  CheckCircle,
  Clock,
  Edit,
  Loader2,
  ExternalLink,
} from 'lucide-react';
import { useSavedCaseStudiesStore, ProjectStatus } from '@/lib/stores/saved-case-studies-store';

const STATUS_CONFIG: Record<ProjectStatus, { label: string; color: string; icon: any }> = {
  pre_definition: { label: 'Draft', color: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400', icon: Clock },
  detail_planning: { label: 'In Progress', color: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400', icon: Edit },
  finished: { label: 'Completed', color: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400', icon: CheckCircle },
};

export default function CaseStudiesPage() {
  const { caseStudies, deleteCaseStudy, fetchCaseStudies, isLoading } = useSavedCaseStudiesStore();

  // Fetch case studies from database on mount
  useEffect(() => {
    fetchCaseStudies();
  }, [fetchCaseStudies]);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  // Show loading state while fetching
  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-16">
        <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Case Studies</h1>
          <p className="text-muted-foreground">
            Manage all your case studies
          </p>
        </div>
        <Button asChild>
          <Link href="/case-studies/new">
            <Plus className="w-4 h-4 mr-2" />
            New Case Study
          </Link>
        </Button>
      </div>

      {caseStudies.length === 0 ? (
        <Card>
          <EmptyState
            icon={<FileText className="w-12 h-12" />}
            title="No case studies yet"
            description="Create your first case study to showcase your design work."
            action={{
              label: 'Create Case Study',
              href: '/case-studies/new',
            }}
          />
        </Card>
      ) : (
        <div className="grid gap-4">
          {caseStudies.map((project) => {
            const statusConfig = STATUS_CONFIG[project.status] || STATUS_CONFIG.pre_definition;
            const StatusIcon = statusConfig.icon;
            const isFinished = project.status === 'finished' && project.content;

            return (
              <Card key={project.id} className="hover:shadow-md transition-shadow">
                <CardContent className="pt-6">
                  <div className="flex items-start justify-between">
                    <Link
                      href={`/case-studies/${project.id}`}
                      className="space-y-2 flex-1 hover:opacity-80 transition-opacity"
                    >
                      <div className="flex items-center gap-3">
                        <h3 className="font-semibold text-lg">{project.title}</h3>
                        <Badge variant="secondary" className={statusConfig.color}>
                          <StatusIcon className="w-3 h-3 mr-1" />
                          {statusConfig.label}
                        </Badge>
                      </div>

                      {project.quickAnswers && (
                        <p className="text-sm text-muted-foreground">
                          {project.quickAnswers.role}
                        </p>
                      )}

                      <div className="flex items-center gap-4 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          {formatDate(project.updatedAt)}
                        </span>
                        <span className="text-xs font-mono text-muted-foreground/60">
                          ID: {project.id.slice(0, 8)}...
                        </span>
                      </div>

                      {project.quickAnswers && (
                        <p className="text-sm text-muted-foreground line-clamp-2 mt-2">
                          {project.quickAnswers.problem.slice(0, 150)}
                          {project.quickAnswers.problem.length > 150 ? '...' : ''}
                        </p>
                      )}
                    </Link>

                    <div className="flex gap-2 ml-4">
                      <Button
                        variant={isFinished ? "outline" : "default"}
                        size="sm"
                        asChild
                      >
                        <Link href={`/case-studies/${project.id}`}>
                          {isFinished ? (
                            <>
                              <Eye className="w-4 h-4 mr-1" />
                              View
                            </>
                          ) : (
                            <>
                              <PlayCircle className="w-4 h-4 mr-1" />
                              Continue
                            </>
                          )}
                        </Link>
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={(e) => {
                          e.preventDefault();
                          if (confirm('Delete this case study?')) {
                            deleteCaseStudy(project.id);
                          }
                        }}
                      >
                        <Trash2 className="w-4 h-4 text-destructive" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
