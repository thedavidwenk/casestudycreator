import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ArrowRight, Sparkles, FileText, Share2 } from 'lucide-react';

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white">
      {/* Header */}
      <header className="border-b bg-white/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <FileText className="w-5 h-5 text-primary-foreground" />
            </div>
            <span className="font-semibold text-lg">CaseStudyGen</span>
          </div>
          <nav className="flex items-center gap-4">
            <Link href="/dashboard">
              <Button variant="ghost">Dashboard</Button>
            </Link>
            <Link href="/case-studies/new">
              <Button>Start Creating</Button>
            </Link>
          </nav>
        </div>
      </header>

      {/* Hero Section */}
      <main className="container mx-auto px-4 py-20">
        <div className="max-w-3xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-4 py-2 rounded-full text-sm font-medium mb-6">
            <Sparkles className="w-4 h-4" />
            AI-Powered Case Study Generator
          </div>
          <h1 className="text-5xl font-bold tracking-tight text-slate-900 mb-6">
            Transform Your Design Work Into{' '}
            <span className="text-primary">Compelling Case Studies</span>
          </h1>
          <p className="text-xl text-slate-600 mb-8 leading-relaxed">
            Stop struggling to distill months of complex product work into portfolio pieces.
            Let AI help you create case studies that showcase your impact and decision-making.
          </p>
          <div className="flex items-center justify-center gap-4">
            <Link href="/case-studies/new">
              <Button size="lg" className="gap-2">
                Start Creating <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
            <Link href="/dashboard">
              <Button size="lg" variant="outline">
                View Dashboard
              </Button>
            </Link>
          </div>
        </div>

        {/* Features */}
        <div className="grid md:grid-cols-3 gap-8 mt-24 max-w-5xl mx-auto">
          <div className="bg-white p-6 rounded-xl border shadow-sm">
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4">
              <Sparkles className="w-6 h-6 text-blue-600" />
            </div>
            <h3 className="font-semibold text-lg mb-2">AI Research Engine</h3>
            <p className="text-slate-600">
              Answer guided questions about your project and let AI synthesize your input into structured insights.
            </p>
          </div>
          <div className="bg-white p-6 rounded-xl border shadow-sm">
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mb-4">
              <FileText className="w-6 h-6 text-purple-600" />
            </div>
            <h3 className="font-semibold text-lg mb-2">Smart Generation</h3>
            <p className="text-slate-600">
              Generate polished case studies with proper structure, compelling narratives, and your personal brand.
            </p>
          </div>
          <div className="bg-white p-6 rounded-xl border shadow-sm">
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mb-4">
              <Share2 className="w-6 h-6 text-green-600" />
            </div>
            <h3 className="font-semibold text-lg mb-2">Easy Sharing</h3>
            <p className="text-slate-600">
              Get a unique URL for each case study to embed in your portfolio, or export as Markdown.
            </p>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t mt-20 py-8">
        <div className="container mx-auto px-4 text-center text-slate-500 text-sm">
          <p>&copy; {new Date().getFullYear()} CaseStudyGen. Built for designers, by designers.</p>
        </div>
      </footer>
    </div>
  );
}
