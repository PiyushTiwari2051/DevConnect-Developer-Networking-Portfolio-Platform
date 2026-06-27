import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { blogApi } from '../../api';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Spinner } from '../../components/ui/Spinner';
import { useToast } from '../../hooks/useToast';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { ArrowLeft, Save, Eye, PenTool } from 'lucide-react';

export function BlogFormPage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { addToast } = useToast();

  const isEdit = !!slug;

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [published, setPublished] = useState(false);

  // Load existing post if editing
  const { data: response, isLoading: isLoadingPost } = useQuery({
    queryKey: ['blog', 'post', slug],
    queryFn: () => blogApi.getBySlug(slug!),
    enabled: isEdit,
  });

  const post = response?.data;

  useEffect(() => {
    if (isEdit && post) {
      setTitle(post.title);
      setContent(post.content);
      setPublished(post.published);
    }
  }, [isEdit, post]);

  // Save Mutation
  const saveMutation = useMutation({
    mutationFn: (data: any) => {
      if (isEdit && post) {
        return blogApi.update(post.id, data);
      }
      return blogApi.create(data);
    },
    onSuccess: (res: any) => {
      queryClient.invalidateQueries({ queryKey: ['blog'] });
      addToast(isEdit ? 'Article updated successfully!' : 'Article published successfully!', 'success');
      navigate(`/blog/${res.data.slug}`);
    },
    onError: (err: any) => {
      addToast(err.response?.data?.message || 'Failed to save blog post', 'error');
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) {
      addToast('Title and content are required', 'error');
      return;
    }
    saveMutation.mutate({
      title: title.trim(),
      content: content.trim(),
      published,
    });
  };

  if (isEdit && isLoadingPost) {
    return (
      <div className="flex h-[70vh] items-center justify-center">
        <Spinner className="h-8 w-8 text-accent" />
      </div>
    );
  }

  return (
    <div className="space-y-6 select-none text-left">
      {/* Header controls */}
      <div className="flex items-center justify-between border-b border-border pb-3">
        <button
          onClick={() => navigate(isEdit && post ? `/blog/${post.slug}` : '/blog')}
          className="flex items-center gap-1 text-xs font-semibold text-ink-muted hover:text-ink transition-colors"
        >
          <ArrowLeft className="h-4 w-4" /> Cancel
        </button>

        <h1 className="text-base font-bold text-ink">
          {isEdit ? 'Edit Technical Article' : 'Write Technical Article'}
        </h1>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Title and publish settings */}
        <div className="bg-white rounded-3xl border border-border shadow-sm p-6 space-y-4">
          <Input
            label="Article Title"
            type="text"
            placeholder="e.g. Master React Server Components (RSC)"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />

          <div className="flex items-center gap-2 select-none pt-2">
            <input
              type="checkbox"
              id="published"
              checked={published}
              onChange={(e) => setPublished(e.target.checked)}
              className="h-4 w-4 rounded border-border text-accent focus:ring-accent cursor-pointer"
            />
            <label htmlFor="published" className="text-xs font-bold text-ink cursor-pointer select-none">
              Publish immediately (visible to all developers)
            </label>
          </div>
        </div>

        {/* Monospace editor vs Live Preview Split Screen */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 h-[500px]">
          {/* Left: Monospace input editor */}
          <div className="bg-white rounded-3xl border border-border shadow-sm p-6 flex flex-col h-full">
            <div className="flex items-center gap-1.5 border-b border-border pb-2 mb-3 text-xs font-bold text-ink-muted select-none">
              <PenTool className="h-4 w-4 text-accent" /> monospaced markdown editor
            </div>
            <textarea
              placeholder="# Introduce your engineering topic here..."
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="flex-1 w-full p-4 rounded-xl border border-border font-mono text-xs focus:outline-none focus:ring-2 focus:ring-accent resize-none overflow-y-auto leading-relaxed select-text"
            />
          </div>

          {/* Right: Live GFM Markdown preview */}
          <div className="bg-white rounded-3xl border border-border shadow-sm p-6 flex flex-col h-full overflow-hidden">
            <div className="flex items-center gap-1.5 border-b border-border pb-2 mb-3 text-xs font-bold text-ink-muted select-none">
              <Eye className="h-4 w-4 text-success" /> GFM Preview panel
            </div>
            
            <div className="flex-1 overflow-y-auto border border-border rounded-xl p-4 prose max-w-none text-left bg-slate-50/50">
              {content.trim() ? (
                <ReactMarkdown
                  remarkPlugins={[remarkGfm]}
                  components={{
                    code({ className, children, ...props }) {
                      return (
                        <pre className="bg-slate-950 text-slate-200 p-3 rounded-xl font-mono text-[11px] overflow-x-auto border border-slate-900 my-3">
                          <code className={className} {...props}>
                            {children}
                          </code>
                        </pre>
                      );
                    },
                    h1: ({ children }) => <h2 className="text-lg font-extrabold my-3 text-ink border-b border-slate-200 pb-1">{children}</h2>,
                    h2: ({ children }) => <h3 className="text-base font-bold my-2 text-ink">{children}</h3>,
                    p: ({ children }) => <p className="text-xs leading-relaxed my-2 text-slate-700">{children}</p>,
                    ul: ({ children }) => <ul className="list-disc list-inside my-2 text-xs text-slate-600 pl-2 space-y-1">{children}</ul>,
                    ol: ({ children }) => <ol className="list-decimal list-inside my-2 text-xs text-slate-600 pl-2 space-y-1">{children}</ol>,
                    blockquote: ({ children }) => <blockquote className="border-l-4 border-l-accent bg-blue-50/30 pl-3 py-1 my-2 rounded text-xs text-slate-600 italic leading-relaxed">{children}</blockquote>,
                  }}
                >
                  {content}
                </ReactMarkdown>
              ) : (
                <span className="text-xs text-ink-muted italic select-none">
                  Your markdown content will preview here.
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Form controls */}
        <div className="flex justify-end gap-3 select-none">
          <Button
            type="submit"
            className="flex items-center gap-1.5 h-11 px-6 font-bold shadow-sm"
            loading={saveMutation.isPending}
          >
            <Save className="h-4 w-4" /> {isEdit ? 'Save Changes' : 'Save Article'}
          </Button>
        </div>
      </form>
    </div>
  );
}
