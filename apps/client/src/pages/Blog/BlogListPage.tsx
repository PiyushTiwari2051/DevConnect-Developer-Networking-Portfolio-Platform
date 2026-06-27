import { useQuery } from '@tanstack/react-query';
import { blogApi } from '../../api';
import { Button } from '../../components/ui/Button';
import { Avatar } from '../../components/ui/Avatar';
import { Spinner } from '../../components/ui/Spinner';
import { useNavigate } from 'react-router-dom';
import { BookOpen, Plus, Clock } from 'lucide-react';

function getGradientStyle(title: string): string {
  const gradients = [
    'from-blue-500 to-indigo-600',
    'from-emerald-400 to-teal-600',
    'from-purple-500 to-pink-600',
    'from-amber-400 to-orange-600',
    'from-cyan-500 to-blue-600',
    'from-rose-500 to-pink-600',
  ];
  let hash = 0;
  for (let i = 0; i < title.length; i++) {
    hash = title.charCodeAt(i) + ((hash << 5) - hash);
  }
  const idx = Math.abs(hash) % gradients.length;
  return gradients[idx];
}

function calculateReadingTime(content: string): number {
  const words = content.trim().split(/\s+/).length;
  return Math.max(1, Math.round(words / 200));
}

export function BlogListPage() {
  const navigate = useNavigate();

  const { data: response, isLoading } = useQuery({
    queryKey: ['blog', 'list'],
    queryFn: () => blogApi.list({ page: 1, limit: 12 }),
  });

  const posts = response?.data?.items || [];

  if (isLoading) {
    return (
      <div className="flex h-[70vh] items-center justify-center">
        <Spinner className="h-8 w-8 text-accent" />
      </div>
    );
  }

  return (
    <div className="space-y-6 select-none text-left">
      <div className="flex items-center justify-between border-b border-border pb-3">
        <h1 className="text-xl font-bold text-ink flex items-center gap-2">
          <BookOpen className="h-5 w-5 text-accent" /> Technical Blog
        </h1>
        <Button
          size="sm"
          onClick={() => navigate('/blog/new')}
          className="flex items-center gap-1 font-bold shadow-sm"
        >
          <Plus className="h-4 w-4" /> New Article
        </Button>
      </div>

      {posts.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-3xl border border-border shadow-sm">
          <BookOpen className="h-10 w-10 text-ink-muted mx-auto mb-4 animate-pulse" />
          <p className="text-sm font-bold text-ink">No blog posts found</p>
          <p className="text-xs text-ink-muted mt-1">Be the first to share your engineering insights on DevConnect!</p>
          <Button className="mt-4" onClick={() => navigate('/blog/new')}>
            Write an Article
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {posts.map((post) => {
            const readTime = calculateReadingTime(post.content);
            const gradient = getGradientStyle(post.title);

            return (
              <div
                key={post.id}
                onClick={() => navigate(`/blog/${post.slug}`)}
                className="bg-white border border-border rounded-3xl overflow-hidden shadow-sm flex flex-col justify-between hover:shadow-md cursor-pointer hover:-translate-y-0.5 transition-all duration-200 text-left"
              >
                <div>
                  {/* Decorative Title Hash Gradient cover image */}
                  <div className={`h-36 bg-gradient-to-br ${gradient} p-6 flex flex-col justify-end text-white select-none`}>
                    <span className="text-[10px] font-bold uppercase tracking-wider bg-black/20 px-2.5 py-1 rounded-md w-fit backdrop-blur-sm">
                      Technical Article
                    </span>
                  </div>

                  <div className="p-5 space-y-3">
                    <h2 className="text-base font-extrabold text-ink leading-snug line-clamp-2 hover:text-accent">
                      {post.title}
                    </h2>
                    <p className="text-xs text-ink-muted leading-relaxed line-clamp-3 h-12">
                      {post.excerpt}
                    </p>
                  </div>
                </div>

                <div className="p-5 pt-0">
                  <div className="border-t border-border pt-4 flex items-center justify-between gap-3 text-xs">
                    <div className="flex items-center gap-2 overflow-hidden">
                      <Avatar user={post.author} size="sm" />
                      <div className="overflow-hidden">
                        <span className="font-bold text-ink truncate block">
                          {post.author.displayName}
                        </span>
                        <span className="text-[10px] text-ink-muted block">
                          {new Date(post.createdAt).toLocaleDateString(undefined, {
                            month: 'short',
                            day: 'numeric',
                          })}
                        </span>
                      </div>
                    </div>

                    <span className="flex items-center gap-1 text-[10px] font-semibold text-ink-muted shrink-0 bg-slate-50 border border-slate-100 px-2 py-0.5 rounded-md">
                      <Clock className="h-3 w-3" /> {readTime} min read
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
