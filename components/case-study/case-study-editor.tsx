'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import {
  RefreshCw,
  Edit3,
  Check,
  X,
  Loader2,
  Eye,
  Download,
  CheckCircle,
  Image as ImageIcon,
  FileCode,
  Save,
  CheckCircle2,
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useCaseStudyStore } from '@/lib/stores/case-study-store';
import { CaseStudySection, CaseStudyImage } from '@/types/case-study';
import { Input } from '@/components/ui/input';

interface CaseStudyEditorProps {
  onBack: () => void;
  onSave?: () => void;
  isSaving?: boolean;
  isSaved?: boolean;
  onContentChange?: () => void;
}

export function CaseStudyEditor({ onBack, onSave, isSaving, isSaved, onContentChange }: CaseStudyEditorProps) {
  const router = useRouter();
  const { caseStudyContent, setCaseStudyContent, getProjectInput, resetWizard } = useCaseStudyStore();
  const [editingSection, setEditingSection] = useState<string | null>(null);
  const [editContent, setEditContent] = useState('');
  const [regeneratingSection, setRegeneratingSection] = useState<string | null>(null);
  const [previewMode, setPreviewMode] = useState(false);

  if (!caseStudyContent) {
    return (
      <div className="text-center py-8">
        <p className="text-muted-foreground">No case study generated yet.</p>
        <Button onClick={onBack} className="mt-4">Go Back</Button>
      </div>
    );
  }

  const handleEdit = (section: CaseStudySection) => {
    setEditingSection(section.id);
    setEditContent(section.content);
  };

  const handleSave = (sectionId: string) => {
    const updatedSections = caseStudyContent.sections.map((s) =>
      s.id === sectionId ? { ...s, content: editContent, isEdited: true } : s
    );
    setCaseStudyContent({ ...caseStudyContent, sections: updatedSections });
    setEditingSection(null);
    onContentChange?.();
  };

  const handleCancel = () => {
    setEditingSection(null);
    setEditContent('');
  };

  const handleImageCaptionChange = (imageId: string, caption: string) => {
    const updatedImages = (caseStudyContent.images || []).map((img) =>
      img.id === imageId ? { ...img, caption } : img
    );
    setCaseStudyContent({ ...caseStudyContent, images: updatedImages });
    onContentChange?.();
  };

  const handleRemoveImage = (imageId: string) => {
    const updatedImages = (caseStudyContent.images || []).filter((img) => img.id !== imageId);
    setCaseStudyContent({ ...caseStudyContent, images: updatedImages });
    onContentChange?.();
  };

  const handleRegenerate = async (section: CaseStudySection) => {
    setRegeneratingSection(section.id);
    try {
      const response = await fetch('/api/ai/regenerate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          input: getProjectInput(),
          metadata: caseStudyContent.metadata,
          sectionType: section.type,
          currentContent: section.content,
        }),
      });

      if (!response.ok) throw new Error('Failed to regenerate');

      const { content } = await response.json();
      const updatedSections = caseStudyContent.sections.map((s) =>
        s.id === section.id ? { ...s, content, isEdited: false, generatedAt: new Date().toISOString() } : s
      );
      setCaseStudyContent({ ...caseStudyContent, sections: updatedSections });
    } catch (error) {
      console.error('Regenerate error:', error);
    } finally {
      setRegeneratingSection(null);
    }
  };

  const handleDone = () => {
    resetWizard();
    router.push('/case-studies');
  };

  const exportMarkdown = () => {
    const { metadata, sections, images } = caseStudyContent;
    let md = `# ${metadata.title}\n\n`;
    md += `**Role:** ${metadata.role}\n`;
    if (metadata.company) md += `**Company:** ${metadata.company}\n`;
    md += '\n---\n\n';

    // Include images section if present
    if (images && images.length > 0) {
      md += `## Project Visuals\n\n`;
      images.forEach((img, idx) => {
        const caption = img.caption || img.name;
        md += `**Image ${idx + 1}:** ${caption}\n\n`;
      });
      md += '---\n\n';
    }

    sections.forEach((s) => {
      md += `## ${s.title}\n\n${s.content}\n\n`;
    });

    const blob = new Blob([md], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${metadata.title.replace(/\s+/g, '-').toLowerCase()}-case-study.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const exportHTML = () => {
    const { metadata, sections, images } = caseStudyContent;

    // Determine where to place images - distribute them between sections
    const imagePositions: { [key: number]: typeof images } = {};
    if (images && images.length > 0) {
      const sectionsCount = sections.length;
      // Place images after overview (index 0), after approach (index 2), and after solution (index 4)
      const positions = [0, 2, 4].filter(i => i < sectionsCount);
      images.forEach((img, idx) => {
        const position = positions[idx % positions.length];
        if (!imagePositions[position]) imagePositions[position] = [];
        imagePositions[position]!.push(img);
      });
    }

    const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${metadata.title} - Case Study</title>
  <style>
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }

    body {
      font-family: 'Segoe UI', system-ui, -apple-system, sans-serif;
      line-height: 1.7;
      color: #1a1a2e;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      min-height: 100vh;
      padding: 40px 20px;
    }

    .container {
      max-width: 900px;
      margin: 0 auto;
      background: white;
      border-radius: 24px;
      box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25);
      overflow: hidden;
    }

    .header {
      background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
      color: white;
      padding: 60px 50px;
      text-align: center;
    }

    .header h1 {
      font-size: 2.5rem;
      font-weight: 700;
      margin-bottom: 16px;
      letter-spacing: -0.02em;
    }

    .header .meta {
      font-size: 1.1rem;
      opacity: 0.9;
      display: flex;
      justify-content: center;
      gap: 20px;
      flex-wrap: wrap;
    }

    .header .meta span {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .content {
      padding: 50px;
    }

    .section {
      margin-bottom: 48px;
    }

    .section:last-child {
      margin-bottom: 0;
    }

    .section h2 {
      font-size: 1.5rem;
      font-weight: 600;
      color: #1a1a2e;
      margin-bottom: 20px;
      padding-bottom: 12px;
      border-bottom: 3px solid #667eea;
      display: inline-block;
    }

    .section p {
      font-size: 1.05rem;
      color: #4a4a68;
      white-space: pre-wrap;
    }

    .images-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
      gap: 24px;
      margin: 40px 0;
    }

    .image-card {
      border-radius: 16px;
      overflow: hidden;
      box-shadow: 0 10px 40px -10px rgba(0, 0, 0, 0.2);
      background: #f8f9fa;
    }

    .image-card img {
      width: 100%;
      height: 220px;
      object-fit: cover;
      display: block;
    }

    .image-card .caption {
      padding: 16px 20px;
      font-size: 0.9rem;
      color: #4a4a68;
      background: white;
      border-top: 1px solid #eee;
    }

    .single-image {
      margin: 40px 0;
      border-radius: 16px;
      overflow: hidden;
      box-shadow: 0 10px 40px -10px rgba(0, 0, 0, 0.2);
    }

    .single-image img {
      width: 100%;
      max-height: 500px;
      object-fit: cover;
      display: block;
    }

    .single-image .caption {
      padding: 20px 24px;
      font-size: 0.95rem;
      color: #4a4a68;
      background: #f8f9fa;
      text-align: center;
      font-style: italic;
    }

    .footer {
      background: #f8f9fa;
      padding: 30px 50px;
      text-align: center;
      color: #6b7280;
      font-size: 0.9rem;
      border-top: 1px solid #e5e7eb;
    }

    @media (max-width: 768px) {
      body {
        padding: 20px 10px;
      }

      .header {
        padding: 40px 30px;
      }

      .header h1 {
        font-size: 1.8rem;
      }

      .content {
        padding: 30px;
      }

      .section h2 {
        font-size: 1.3rem;
      }

      .images-grid {
        grid-template-columns: 1fr;
      }
    }

    @media print {
      body {
        background: white;
        padding: 0;
      }

      .container {
        box-shadow: none;
        border-radius: 0;
      }

      .section {
        page-break-inside: avoid;
      }
    }
  </style>
</head>
<body>
  <div class="container">
    <header class="header">
      <h1>${metadata.title}</h1>
      <div class="meta">
        <span>${metadata.role}</span>
        ${metadata.company ? `<span>•</span><span>${metadata.company}</span>` : ''}
      </div>
    </header>

    <main class="content">
      ${sections.map((section, idx) => {
        const sectionImages = imagePositions[idx] || [];
        let imagesHtml = '';

        if (sectionImages.length === 1) {
          const img = sectionImages[0];
          imagesHtml = `
            <div class="single-image">
              <img src="data:${img.mediaType};base64,${img.data}" alt="${img.caption || img.name}">
              ${img.caption ? `<div class="caption">${img.caption}</div>` : ''}
            </div>
          `;
        } else if (sectionImages.length > 1) {
          imagesHtml = `
            <div class="images-grid">
              ${sectionImages.map(img => `
                <div class="image-card">
                  <img src="data:${img.mediaType};base64,${img.data}" alt="${img.caption || img.name}">
                  ${img.caption ? `<div class="caption">${img.caption}</div>` : ''}
                </div>
              `).join('')}
            </div>
          `;
        }

        return `
          <section class="section">
            <h2>${section.title}</h2>
            <p>${section.content}</p>
            ${imagesHtml}
          </section>
        `;
      }).join('')}
    </main>

    <footer class="footer">
      Case Study by ${metadata.role}${metadata.company ? ` at ${metadata.company}` : ''} • Generated with Case Study Generator
    </footer>
  </div>
</body>
</html>`;

    const blob = new Blob([html], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${metadata.title.replace(/\s+/g, '-').toLowerCase()}-case-study.html`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (previewMode) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold">{caseStudyContent.metadata.title}</h2>
          <Button variant="outline" onClick={() => setPreviewMode(false)}>
            <Edit3 className="w-4 h-4 mr-2" /> Edit
          </Button>
        </div>
        <div className="text-sm text-muted-foreground">
          {caseStudyContent.metadata.role} {caseStudyContent.metadata.company && `at ${caseStudyContent.metadata.company}`}
        </div>

        {/* Images Gallery */}
        {caseStudyContent.images && caseStudyContent.images.length > 0 && (
          <div className="space-y-3">
            <h3 className="text-lg font-semibold flex items-center gap-2">
              <ImageIcon className="w-5 h-5" />
              Project Visuals
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {caseStudyContent.images.map((image) => (
                <div key={image.id} className="group relative">
                  <img
                    src={`data:${image.mediaType};base64,${image.data}`}
                    alt={image.name}
                    className="w-full h-48 object-cover rounded-lg border bg-muted"
                  />
                  <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 to-transparent p-2 rounded-b-lg">
                    <p className="text-white text-xs truncate">{image.caption || image.name}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="prose prose-slate max-w-none">
          {caseStudyContent.sections.map((section) => (
            <div key={section.id} className="mb-8">
              <h3 className="text-xl font-semibold mb-3">{section.title}</h3>
              <div className="whitespace-pre-wrap">{section.content}</div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold">{caseStudyContent.metadata.title}</h2>
          <p className="text-sm text-muted-foreground">
            Edit sections or regenerate with AI
          </p>
        </div>
        <div className="flex items-center gap-2">
          {isSaved && (
            <span className="flex items-center gap-1 text-sm text-green-600">
              <CheckCircle2 className="w-4 h-4" />
              Saved
            </span>
          )}
          {onSave && (
            <Button
              variant={isSaved ? "outline" : "default"}
              size="sm"
              onClick={onSave}
              disabled={isSaving || isSaved}
            >
              {isSaving ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4 mr-2" />
                  {isSaved ? 'Saved' : 'Save'}
                </>
              )}
            </Button>
          )}
          <Button variant="outline" size="sm" onClick={() => setPreviewMode(true)}>
            <Eye className="w-4 h-4 mr-2" /> Preview
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm">
                <Download className="w-4 h-4 mr-2" /> Export
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={exportHTML}>
                <FileCode className="w-4 h-4 mr-2" />
                HTML (Presentation)
              </DropdownMenuItem>
              <DropdownMenuItem onClick={exportMarkdown}>
                <Download className="w-4 h-4 mr-2" />
                Markdown
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Images Section */}
      {caseStudyContent.images && caseStudyContent.images.length > 0 && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <ImageIcon className="w-4 h-4" />
              Project Images ({caseStudyContent.images.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4">
              {caseStudyContent.images.map((image) => (
                <div key={image.id} className="space-y-2">
                  <div className="relative group">
                    <img
                      src={`data:${image.mediaType};base64,${image.data}`}
                      alt={image.name}
                      className="w-full h-32 object-cover rounded-lg border"
                    />
                    <button
                      onClick={() => handleRemoveImage(image.id)}
                      className="absolute top-2 right-2 bg-destructive text-destructive-foreground rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                  <Input
                    placeholder="Add caption..."
                    value={image.caption || ''}
                    onChange={(e) => handleImageCaptionChange(image.id, e.target.value)}
                    className="text-xs h-8"
                  />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {caseStudyContent.sections.map((section) => (
        <Card key={section.id}>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base flex items-center gap-2">
                {section.title}
                {section.isEdited && (
                  <Badge variant="secondary" className="text-xs">Edited</Badge>
                )}
              </CardTitle>
              {editingSection !== section.id && (
                <div className="flex gap-1">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleEdit(section)}
                    disabled={regeneratingSection === section.id}
                  >
                    <Edit3 className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleRegenerate(section)}
                    disabled={regeneratingSection === section.id}
                  >
                    {regeneratingSection === section.id ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <RefreshCw className="w-4 h-4" />
                    )}
                  </Button>
                </div>
              )}
            </div>
          </CardHeader>
          <CardContent>
            {editingSection === section.id ? (
              <div className="space-y-3">
                <Textarea
                  value={editContent}
                  onChange={(e) => setEditContent(e.target.value)}
                  rows={8}
                  className="font-normal"
                />
                <div className="flex gap-2">
                  <Button size="sm" onClick={() => handleSave(section.id)}>
                    <Check className="w-4 h-4 mr-1" /> Save
                  </Button>
                  <Button size="sm" variant="outline" onClick={handleCancel}>
                    <X className="w-4 h-4 mr-1" /> Cancel
                  </Button>
                </div>
              </div>
            ) : (
              <p className="text-sm whitespace-pre-wrap">{section.content}</p>
            )}
          </CardContent>
        </Card>
      ))}

      <div className="flex gap-3 pt-4 border-t">
        <Button variant="outline" onClick={onBack}>
          Back
        </Button>
        <div className="flex-1" />
        {!isSaved && onSave && (
          <Button variant="outline" onClick={onSave} disabled={isSaving}>
            {isSaving ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save className="w-4 h-4 mr-2" />
                Save
              </>
            )}
          </Button>
        )}
        <Button onClick={handleDone}>
          <CheckCircle className="w-4 h-4 mr-2" />
          Done
        </Button>
      </div>
    </div>
  );
}
