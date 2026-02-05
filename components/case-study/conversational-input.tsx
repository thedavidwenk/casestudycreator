'use client';

import { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import {
  Send,
  Loader2,
  Paperclip,
  X,
  Image as ImageIcon,
  FileText,
  Sparkles,
  Bot,
  User,
  SkipForward,
  Upload,
} from 'lucide-react';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  images?: { data: string; mediaType: string; name: string }[];
  skipped?: boolean;
}

interface ConversationalInputProps {
  onComplete: (messages: Message[], research: any) => void;
}

const STEPS = [
  { id: 'intro', label: 'Project', icon: '1' },
  { id: 'problem', label: 'Problem', icon: '2' },
  { id: 'process', label: 'Process', icon: '3' },
  { id: 'results', label: 'Results', icon: '4' },
  { id: 'visuals', label: 'Visuals', icon: '5' },
];

export function ConversationalInput({ onComplete }: ConversationalInputProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [pendingFiles, setPendingFiles] = useState<{ data: string; mediaType: string; name: string }[]>([]);
  const [isReady, setIsReady] = useState(false);
  const [isGeneratingResearch, setIsGeneratingResearch] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [isVisualStep, setIsVisualStep] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    startConversation();
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const detectStep = (content: string) => {
    const lower = content.toLowerCase();
    if (lower.includes('[step:visuals]') || lower.includes('upload') && lower.includes('design')) {
      setCurrentStep(4);
      setIsVisualStep(true);
    } else if (lower.includes('[step:results]') || lower.includes('outcome') || lower.includes('result') || lower.includes('impact')) {
      setCurrentStep(3);
      setIsVisualStep(false);
    } else if (lower.includes('[step:process]') || lower.includes('approach') || lower.includes('method') || lower.includes('how did you')) {
      setCurrentStep(2);
      setIsVisualStep(false);
    } else if (lower.includes('[step:problem]') || lower.includes('problem') || lower.includes('challenge') || lower.includes('goal')) {
      setCurrentStep(1);
      setIsVisualStep(false);
    } else if (messages.length <= 2) {
      setCurrentStep(0);
      setIsVisualStep(false);
    }
  };

  const startConversation = async () => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/ai/conversation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: [], step: 'intro' }),
      });

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();
      let content = '';

      const assistantMsg: Message = {
        id: crypto.randomUUID(),
        role: 'assistant',
        content: '',
      };
      setMessages([assistantMsg]);

      if (reader) {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          content += decoder.decode(value);
          setMessages([{ ...assistantMsg, content }]);
        }
      }

      detectStep(content);
      checkIfReady(content);
    } catch (error) {
      console.error('Failed to start conversation:', error);
    } finally {
      setIsLoading(false);
      textareaRef.current?.focus();
    }
  };

  const checkIfReady = (content: string) => {
    if (content.includes('[READY_FOR_RESEARCH]')) {
      setIsReady(true);
      setCurrentStep(5);
    }
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);

    for (const file of files) {
      if (file.type.startsWith('image/') || file.type === 'application/pdf') {
        const reader = new FileReader();
        reader.onload = () => {
          const base64 = (reader.result as string).split(',')[1];
          setPendingFiles((prev) => [
            ...prev,
            { data: base64, mediaType: file.type, name: file.name },
          ]);
        };
        reader.readAsDataURL(file);
      }
    }

    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const removeFile = (index: number) => {
    setPendingFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSkip = async () => {
    const skipMessage: Message = {
      id: crypto.randomUUID(),
      role: 'user',
      content: "I'd like to skip this question.",
      skipped: true,
    };

    const newMessages = [...messages, skipMessage];
    setMessages(newMessages);
    setIsLoading(true);

    try {
      const response = await fetch('/api/ai/conversation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: newMessages,
          skipped: true,
        }),
      });

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();
      let content = '';

      const assistantMsg: Message = { id: crypto.randomUUID(), role: 'assistant', content: '' };
      setMessages([...newMessages, assistantMsg]);

      if (reader) {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          content += decoder.decode(value);
          setMessages([...newMessages, { ...assistantMsg, content }]);
        }
      }

      detectStep(content);
      checkIfReady(content);
    } catch (error) {
      console.error('Failed to skip:', error);
    } finally {
      setIsLoading(false);
      textareaRef.current?.focus();
    }
  };

  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if ((!input.trim() && pendingFiles.length === 0) || isLoading) return;

    const userMessage: Message = {
      id: crypto.randomUUID(),
      role: 'user',
      content: input.trim(),
      images: pendingFiles.length > 0 ? [...pendingFiles] : undefined,
    };

    const newMessages = [...messages, userMessage];
    setMessages(newMessages);
    setInput('');
    setPendingFiles([]);
    setIsLoading(true);

    try {
      const response = await fetch('/api/ai/conversation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: newMessages,
          hasFiles: userMessage.images && userMessage.images.length > 0,
        }),
      });

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();
      let content = '';

      const assistantMsg: Message = { id: crypto.randomUUID(), role: 'assistant', content: '' };
      setMessages([...newMessages, assistantMsg]);

      if (reader) {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          content += decoder.decode(value);
          setMessages([...newMessages, { ...assistantMsg, content }]);
        }
      }

      detectStep(content);
      checkIfReady(content);
    } catch (error) {
      console.error('Failed to send message:', error);
    } finally {
      setIsLoading(false);
      textareaRef.current?.focus();
    }
  };

  const handleGenerateResearch = async () => {
    setIsGeneratingResearch(true);
    try {
      const response = await fetch('/api/ai/research-from-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages }),
      });

      if (!response.ok) throw new Error('Failed to generate research');

      const research = await response.json();
      onComplete(messages, research);
    } catch (error) {
      console.error('Failed to generate research:', error);
    } finally {
      setIsGeneratingResearch(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const cleanContent = (content: string) => {
    return content
      .replace('[READY_FOR_RESEARCH]', '')
      .replace(/\[step:\w+\]/gi, '')
      .trim();
  };

  const progressPercent = Math.min((currentStep / 5) * 100, 100);

  return (
    <div className="flex flex-col h-[650px]">
      {/* Progress indicator */}
      <div className="px-4 pt-4 pb-2 border-b bg-muted/30">
        <div className="flex items-center justify-between mb-2">
          {STEPS.map((step, idx) => (
            <div
              key={step.id}
              className={`flex flex-col items-center flex-1 ${
                idx <= currentStep ? 'text-primary' : 'text-muted-foreground'
              }`}
            >
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-medium mb-1 transition-colors ${
                  idx < currentStep
                    ? 'bg-primary text-primary-foreground'
                    : idx === currentStep
                    ? 'bg-primary/20 text-primary border-2 border-primary'
                    : 'bg-muted text-muted-foreground'
                }`}
              >
                {idx < currentStep ? '✓' : step.icon}
              </div>
              <span className="text-xs hidden sm:block">{step.label}</span>
            </div>
          ))}
        </div>
        <Progress value={progressPercent} className="h-1" />
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto space-y-4 p-4">
        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex gap-3 ${message.role === 'user' ? 'flex-row-reverse' : ''}`}
          >
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                message.role === 'assistant' ? 'bg-primary/10 text-primary' : 'bg-muted'
              }`}
            >
              {message.role === 'assistant' ? <Bot className="w-4 h-4" /> : <User className="w-4 h-4" />}
            </div>
            <div className={`max-w-[80%] space-y-2 ${message.role === 'user' ? 'items-end' : ''}`}>
              {message.images && message.images.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {message.images.map((img, idx) => (
                    <div key={idx} className="relative rounded-lg overflow-hidden border bg-muted">
                      {img.mediaType.startsWith('image/') ? (
                        <img
                          src={`data:${img.mediaType};base64,${img.data}`}
                          alt={img.name}
                          className="max-w-[200px] max-h-[150px] object-cover"
                        />
                      ) : (
                        <div className="p-3 flex items-center gap-2">
                          <FileText className="w-4 h-4" />
                          <span className="text-xs">{img.name}</span>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
              {message.content && (
                <div
                  className={`rounded-2xl px-4 py-2 ${
                    message.role === 'user'
                      ? message.skipped
                        ? 'bg-muted text-muted-foreground italic'
                        : 'bg-primary text-primary-foreground'
                      : 'bg-muted'
                  }`}
                >
                  <p className="text-sm whitespace-pre-wrap">{cleanContent(message.content)}</p>
                </div>
              )}
            </div>
          </div>
        ))}

        {isLoading && messages.length > 0 && messages[messages.length - 1].role === 'user' && (
          <div className="flex gap-3">
            <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
              <Bot className="w-4 h-4 text-primary" />
            </div>
            <div className="bg-muted rounded-2xl px-4 py-2">
              <Loader2 className="w-4 h-4 animate-spin" />
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Visual upload prompt */}
      {isVisualStep && !isReady && (
        <div className="mx-4 mb-2">
          <Card className="p-4 bg-blue-50 dark:bg-blue-950/30 border-blue-200 dark:border-blue-800">
            <div className="flex items-start gap-3">
              <Upload className="w-5 h-5 text-blue-600 mt-0.5" />
              <div className="flex-1">
                <p className="font-medium text-sm">Share your designs</p>
                <p className="text-xs text-muted-foreground mt-1">
                  Upload wireframes, mockups, screenshots, or any visuals from your project.
                  This helps create a richer case study.
                </p>
                <Button
                  variant="outline"
                  size="sm"
                  className="mt-2"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <Paperclip className="w-4 h-4 mr-2" />
                  Upload Files
                </Button>
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* Ready banner */}
      {isReady && (
        <div className="mx-4 mb-2">
          <Card className="p-4 bg-primary/5 border-primary/20">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Sparkles className="w-5 h-5 text-primary" />
                <div>
                  <p className="font-medium text-sm">Ready to generate!</p>
                  <p className="text-xs text-muted-foreground">
                    Click to continue or keep adding details.
                  </p>
                </div>
              </div>
              <Button onClick={handleGenerateResearch} disabled={isGeneratingResearch}>
                {isGeneratingResearch ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 mr-2" />
                    Generate Research
                  </>
                )}
              </Button>
            </div>
          </Card>
        </div>
      )}

      {/* Pending files preview */}
      {pendingFiles.length > 0 && (
        <div className="mx-4 mb-2 flex flex-wrap gap-2">
          {pendingFiles.map((file, idx) => (
            <div key={idx} className="relative group bg-muted rounded-lg overflow-hidden">
              {file.mediaType.startsWith('image/') ? (
                <img
                  src={`data:${file.mediaType};base64,${file.data}`}
                  alt={file.name}
                  className="w-16 h-16 object-cover"
                />
              ) : (
                <div className="w-16 h-16 flex items-center justify-center">
                  <FileText className="w-6 h-6" />
                </div>
              )}
              <button
                onClick={() => removeFile(idx)}
                className="absolute top-1 right-1 bg-background/80 rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Input */}
      <div className="p-4 border-t">
        <form onSubmit={handleSubmit} className="flex gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*,.pdf"
            multiple
            onChange={handleFileSelect}
            className="hidden"
          />
          <Button
            type="button"
            variant="outline"
            size="icon"
            onClick={() => fileInputRef.current?.click()}
            disabled={isLoading}
            title="Upload files"
          >
            <Paperclip className="w-4 h-4" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={handleSkip}
            disabled={isLoading || isReady}
            title="Skip this question"
          >
            <SkipForward className="w-4 h-4" />
          </Button>
          <Textarea
            ref={textareaRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={isVisualStep ? "Describe your uploads or type a response..." : "Type your response..."}
            className="min-h-[44px] max-h-[120px] resize-none"
            rows={1}
            disabled={isLoading}
          />
          <Button type="submit" size="icon" disabled={isLoading || (!input.trim() && pendingFiles.length === 0)}>
            {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
          </Button>
        </form>
      </div>
    </div>
  );
}
