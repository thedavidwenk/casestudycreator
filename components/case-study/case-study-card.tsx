'use client';

import Link from 'next/link';
import { formatDistanceToNow } from 'date-fns';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { MoreVertical, FileText, Pencil, Trash2, ExternalLink } from 'lucide-react';
import { CaseStudy } from '@/types';
import { deleteCaseStudy } from '@/lib/actions/case-studies';
import { toast } from 'sonner';

interface CaseStudyCardProps {
  caseStudy: CaseStudy;
}

export function CaseStudyCard({ caseStudy }: CaseStudyCardProps) {
  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this case study?')) return;

    const { error } = await deleteCaseStudy(caseStudy.id);
    if (error) {
      toast.error('Failed to delete case study');
    } else {
      toast.success('Case study deleted');
    }
  };

  const statusColors = {
    draft: 'bg-amber-100 text-amber-800 hover:bg-amber-100',
    published: 'bg-green-100 text-green-800 hover:bg-green-100',
    archived: 'bg-slate-100 text-slate-800 hover:bg-slate-100',
  };

  return (
    <Card className="group hover:shadow-md transition-shadow">
      <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-2">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
            <FileText className="w-5 h-5 text-primary" />
          </div>
          <div>
            <Link
              href={`/case-studies/${caseStudy.id}`}
              className="font-semibold hover:underline line-clamp-1"
            >
              {caseStudy.title}
            </Link>
            <p className="text-xs text-muted-foreground">
              Updated {formatDistanceToNow(new Date(caseStudy.updated_at), { addSuffix: true })}
            </p>
          </div>
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="opacity-0 group-hover:opacity-100 transition-opacity"
            >
              <MoreVertical className="w-4 h-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem asChild>
              <Link href={`/case-studies/${caseStudy.id}`}>
                <Pencil className="w-4 h-4 mr-2" />
                Edit
              </Link>
            </DropdownMenuItem>
            {caseStudy.status === 'published' && (
              <DropdownMenuItem asChild>
                <Link href={`/${caseStudy.slug}`} target="_blank">
                  <ExternalLink className="w-4 h-4 mr-2" />
                  View Public
                </Link>
              </DropdownMenuItem>
            )}
            <DropdownMenuSeparator />
            <DropdownMenuItem
              className="text-destructive focus:text-destructive"
              onClick={handleDelete}
            >
              <Trash2 className="w-4 h-4 mr-2" />
              Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </CardHeader>
      <CardContent>
        <Badge variant="secondary" className={statusColors[caseStudy.status]}>
          {caseStudy.status.charAt(0).toUpperCase() + caseStudy.status.slice(1)}
        </Badge>
      </CardContent>
    </Card>
  );
}
