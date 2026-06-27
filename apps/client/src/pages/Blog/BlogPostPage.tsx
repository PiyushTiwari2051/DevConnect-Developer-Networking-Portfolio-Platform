import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useParams, useNavigate } from 'react-router-dom';
import { blogApi } from '../../api';
import { useAuthStore } from '../../store/authStore';
import { Button } from '../../components/ui/Button';
import { Avatar } from '../../components/ui/Avatar';
import { Spinner } from '../../components/ui/Spinner';
import { useToast } from '../../hooks/useToast';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Clock, ArrowLeft, Edit2, Trash2 } from 'lucide-react';

function calculateReadingTime(content: string): number {
  const words = content.trim().split(/\s+/).length;
  return Math.max(1, Math.round(words / 200));
}

export function BlogPostPage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { addToast } = useToast();
  const currentUser = useAuthStore((s) => s.user);

  const { data: response, isLoading, error } = useQuery({
    queryKey: ['blog', 'post', slug],
    queryFn: () => blogApi.getBySlug(slug!),
    enabled: !!slug,
  });

  const post = response?.data;
  const isAuthor = currentUser?.id === post?.authorId;

  // Delete Mutation
  const deleteMutation = useMutation({
    mutationFn: () => blogApi.remove(post!.id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['blog', 'list'] });
      addToast('Post deleted', 'info');
      navigate('/blog');
    },
    onError: () => {
      addToast('Failed to delete post', 'error');
    },
  });

  if (isLoading) {
    return (
      <div className="flex h-[70vh] items-center justify-center">
        <Spinner className="h-8 w-8 text-accent" />
      </div>
    );
  }

  if (error || !post) {
    return (
      <div className="text-center py-12">
        <h2 className="text-xl font-bold text-ink">Article Not Found</h2>
        <p className="text-sm text-ink-muted mt-2">The requested blog post could not be loaded.</p>
        <Button className="mt-4" onClick={() => navigate('/blog')}>
          Back to Blog Feed
        </Button>
      </div>
    );
  }

  const readTime = calculateReadingTime(post.content);

  return (
    <article className="max-w-3xl mx-auto space-y-8 select-none text-left bg-white p-6 sm:p-8 md:p-10 border border-border rounded-3xl shadow-sm">
      {/* Header controls */}
      <div className="flex items-center justify-between border-b border-border pb-4">
        <button
          onClick={() => navigate('/blog')}
          className="flex items-center gap-1 text-xs font-semibold text-ink-muted hover:text-ink transition-colors"
        >
          <ArrowLeft className="h-4 w-4" /> Back to feed
        </button>

        {isAuthor && (
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="secondary"
              className="gap-1 border-border font-bold shadow-sm"
              onClick={() => navigate(`/blog/${post.slug}/edit`)}
            >
              <Edit2 className="h-3.5 w-3.5" /> Edit
            </Button>
            <Button
              size="sm"
              variant="danger"
              className="gap-1 font-bold"
              onClick={() => {
                if (window.confirm('Are you sure you want to delete this post?')) {
                  deleteMutation.mutate();
                }
              }}
              loading={deleteMutation.isPending}
            >
              <Trash2 className="h-3.5 w-3.5" /> Delete
            </Button>
          </div>
        )}
      </div>

      {/* Blog metadata header */}
      <header className="space-y-4">
        <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-ink leading-tight tracking-tight">
          {post.title}
        </h1>

        <div className="flex flex-wrap items-center justify-between gap-4 py-2 border-y border-slate-100 text-xs text-ink-muted font-semibold">
          <div className="flex items-center gap-2.5">
            <Avatar user={post.author} size="sm" />
            <div>
              <span className="font-bold text-ink block">{post.author.displayName}</span>
              <span className="text-[10px] text-ink-muted block">
                {new Date(post.createdAt).toLocaleDateString(undefined, {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                })}
              </span>
            </div>
          </div>

          <span className="flex items-center gap-1.5 bg-slate-50 border border-slate-100 px-3 py-1 rounded-md text-[10px] font-bold">
            <Clock className="h-3.5 w-3.5 text-accent" /> {readTime} min read
          </span>
        </div>
      </header>

      {/* Markdown rendered body */}
      <div className="select-text prose max-w-none">
        <ReactMarkdown
          remarkPlugins={[remarkGfm]}
          components={{
            code({ className, children, ...props }) {
              return (
                <pre className="bg-slate-950 text-slate-200 p-4 rounded-2xl font-mono text-xs overflow-x-auto border border-slate-900 my-4 select-text leading-relaxed">
                  <code className={className} {...props}>
                    {children}
                  </code>
                </pre>
              );
            },
            h1: ({ children }) => <h2 className="text-xl sm:text-2xl font-extrabold my-5 text-ink tracking-tight border-b border-slate-100 pb-1.5">{children}</h2>,
            h2: ({ children }) => <h3 className="text-lg sm:text-xl font-bold my-4 text-ink tracking-tight">{children}</h3>,
            h3: ({ children }) => <h4 className="text-base font-bold my-3 text-ink">{children}</h4>,
            p: ({ children }) => <p className="text-sm sm:text-base leading-relaxed my-4 text-slate-700">{children}</p>,
            ul: ({ children }) => <ul className="list-disc list-inside my-4 text-sm sm:text-base text-slate-600 pl-4 space-y-1.5">{children}</ul>,
            ol: ({ children }) => <ol className="list-decimal list-inside my-4 text-sm sm:text-base text-slate-600 pl-4 space-y-1.5">{children}</ol>,
            blockquote: ({ children }) => <blockquote className="border-l-4 border-l-accent bg-blue-50/30 pl-4 py-2.5 my-4 rounded-xl text-sm text-slate-600 italic leading-relaxed">{children}</blockquote>,
            a: ({ href, children }) => <a href={href} target="_blank" rel="noopener noreferrer" className="text-accent font-bold hover:underline">{children}</a>,
            hr: () => <hr className="border-border my-6" />,
          }}
        >
          {post.content}
        </ReactMarkdown>
      </div>

      {/* Author Card Footer */}
      <footer className="border-t border-border pt-8 mt-12 flex flex-col sm:flex-row items-center gap-4 bg-slate-50 p-6 rounded-2xl">
        <Avatar user={post.author} size="lg" />
        <div className="space-y-1 text-center sm:text-left">
          <h4 className="text-sm font-bold text-ink">Written by {post.author.displayName}</h4>
          <p className="text-xs text-ink-muted">
            Share code, build projects, and collaborate with developers globally.
          </p>
          <button
            onClick={() => navigate(`/profile/${post.author.username}`)}
            className="text-xs font-semibold text-accent hover:underline block pt-1.5 mx-auto sm:mx-0"
          >
            View Developer Profile
          </button>
        </div>
      </footer>
    </article>
  );
}
