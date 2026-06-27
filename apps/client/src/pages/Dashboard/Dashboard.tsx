import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuthStore } from '../../store/authStore';
import { connectionsApi, usersApi } from '../../api';
import { Button } from '../../components/ui/Button';
import { Avatar } from '../../components/ui/Avatar';
import { Badge } from '../../components/ui/Badge';
import { Spinner } from '../../components/ui/Spinner';
import { useToast } from '../../hooks/useToast';
import { Link } from 'react-router-dom';
import {
  Users,
  Check,
  X,
  Plus,
  ArrowRight,
  Terminal,
  BookOpen,
  Award,
  Layers,
} from 'lucide-react';

function getGreeting(displayName: string): string {
  const hr = new Date().getHours();
  let greet = 'Good evening';
  if (hr < 12) greet = 'Good morning';
  else if (hr < 18) greet = 'Good afternoon';
  return `${greet}, ${displayName}`;
}

export function Dashboard() {
  const { user } = useAuthStore();
  const queryClient = useQueryClient();
  const { addToast } = useToast();

  // Fetch profile for stats
  const { data: profileResponse, isLoading: isLoadingProfile } = useQuery({
    queryKey: ['profile', user?.username],
    queryFn: () => usersApi.getProfile(user!.username),
    enabled: !!user,
  });

  // Fetch pending incoming requests
  const { data: pendingResponse, isLoading: isLoadingPending } = useQuery({
    queryKey: ['connections', 'pending'],
    queryFn: connectionsApi.getPending,
    enabled: !!user,
  });

  // Fetch active connections
  const { data: activeResponse, isLoading: isLoadingActive } = useQuery({
    queryKey: ['connections', 'list'],
    queryFn: connectionsApi.getConnections,
    enabled: !!user,
  });

  // Fetch recommendations based on skills
  const { data: discoverResponse, isLoading: isLoadingDiscover } = useQuery({
    queryKey: ['discover', 'suggestions'],
    queryFn: () =>
      usersApi.discover({
        skills: user?.skills && user.skills.length > 0 ? user.skills : undefined,
        limit: 5,
      }),
    enabled: !!user,
  });

  const profile = profileResponse?.data;
  const pendingRequests = pendingResponse?.data || [];
  const activeConnections = activeResponse?.data || [];
  const suggestions = (discoverResponse?.data?.items || []).filter(
    (u: any) => u.id !== user?.id
  );

  // Accept/Decline Mutation
  const respondMutation = useMutation({
    mutationFn: ({ connectionId, action }: { connectionId: string; action: 'ACCEPTED' | 'REJECTED' }) =>
      connectionsApi.respond(connectionId, action),
    onSuccess: (_res: any, vars) => {
      queryClient.invalidateQueries({ queryKey: ['connections'] });
      addToast(
        `Connection request ${vars.action === 'ACCEPTED' ? 'accepted' : 'declined'}`,
        vars.action === 'ACCEPTED' ? 'success' : 'info'
      );
    },
  });

  // Connect Mutation
  const connectMutation = useMutation({
    mutationFn: connectionsApi.sendRequest,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['discover', 'suggestions'] });
      queryClient.invalidateQueries({ queryKey: ['connections', 'sent'] });
      addToast('Connection request sent!', 'success');
    },
    onError: (err: any) => {
      addToast(err.response?.data?.message || 'Failed to send request', 'error');
    },
  });

  if (isLoadingProfile || isLoadingPending || isLoadingActive || isLoadingDiscover) {
    return (
      <div className="flex h-[70vh] items-center justify-center">
        <Spinner className="h-8 w-8 text-accent" />
      </div>
    );
  }

  // Calculate stats
  const connectionCount = activeConnections.length;
  const projectCount = profile?.projects?.length || 0;
  const blogCount = profile?.blogPosts?.length || 0;
  const endorsementCount =
    profile?.skillEndorsements?.reduce((acc: number, item: any) => acc + item.count, 0) || 0;

  return (
    <div className="space-y-8 select-none text-left font-sans">
      {/* 1. Terminal Window Welcome Banner */}
      <div className="bg-[#0f111a] rounded-2xl overflow-hidden shadow-xl border border-slate-800">
        {/* Terminal Tab Header */}
        <div className="bg-[#080a10] px-4 py-2.5 flex items-center justify-between border-b border-slate-800/60 font-mono text-[10px] text-slate-500">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-red-500/80"></span>
            <span className="w-2.5 h-2.5 rounded-full bg-yellow-500/80"></span>
            <span className="w-2.5 h-2.5 rounded-full bg-green-500/80"></span>
            <span className="ml-2 text-slate-400 font-semibold select-none flex items-center gap-1.5">
              <Terminal className="h-3.5 w-3.5 text-accent" /> bash — devconnect-shell
            </span>
          </div>
          <span className="select-none font-bold">tty: /dev/pts/1</span>
        </div>
        {/* Terminal Body */}
        <div className="p-6 sm:p-8 font-mono text-xs sm:text-sm text-slate-300 space-y-3 leading-relaxed">
          <div>
            <span className="text-emerald-500">guest@devconnect:~$</span>{' '}
            <span className="text-white">login --user "{user?.displayName}"</span>
          </div>
          <div className="text-slate-400 space-y-1">
            <p className="text-lg font-bold text-white tracking-tight font-sans mt-1">
              {getGreeting(user?.displayName || '')}
            </p>
            <p className="text-xs text-slate-500 font-sans mt-0.5">
              Workspace initialized. Core protocols loaded. Network interface listening.
            </p>
          </div>
        </div>
      </div>

      {/* 2. Stats Grid (Handcrafted IDE Style Variables) */}
      <section className="grid grid-cols-2 md:grid-cols-4 gap-4 font-mono text-left select-none">
        {[
          {
            varName: 'connections',
            type: 'const',
            val: connectionCount,
            icon: Users,
            color: 'text-blue-500 bg-blue-500/5 border-blue-500/10',
          },
          {
            varName: 'projects',
            type: 'let',
            val: projectCount,
            icon: Layers,
            color: 'text-cyan-500 bg-cyan-500/5 border-cyan-500/10',
          },
          {
            varName: 'blogs',
            type: 'let',
            val: blogCount,
            icon: BookOpen,
            color: 'text-emerald-500 bg-emerald-500/5 border-emerald-500/10',
          },
          {
            varName: 'endorsements',
            type: 'const',
            val: endorsementCount,
            icon: Award,
            color: 'text-yellow-500 bg-yellow-500/5 border-yellow-500/10',
          },
        ].map((stat, idx) => (
          <div
            key={idx}
            className={`p-5 rounded-2xl border bg-white shadow-sm flex flex-col justify-between h-28 hover:shadow-md transition-shadow relative overflow-hidden group`}
          >
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                {stat.type} {stat.varName}
              </span>
              <stat.icon className="h-4 w-4 text-slate-300 group-hover:text-ink transition-colors" />
            </div>
            <div className="flex items-baseline gap-1 mt-2">
              <span className="text-2xl font-extrabold text-ink tracking-tight font-sans">
                {stat.val}
              </span>
              <span className="text-[10px] font-bold text-slate-400">;</span>
            </div>
          </div>
        ))}
      </section>

      {/* 3. Columns: Main / Sidebar */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column (Span 2): Pending requests & suggestions */}
        <div className="lg:col-span-2 space-y-8">
          {/* Pending Requests list */}
          {pendingRequests.length > 0 && (
            <div className="bg-white rounded-2xl border border-border shadow-sm p-6 space-y-4">
              <h2 className="text-sm font-extrabold text-ink flex items-center gap-2 font-mono uppercase tracking-wider">
                <span className="text-slate-400">//</span> Pending connection requests
              </h2>
              <div className="space-y-3">
                {pendingRequests.map((req: any) => (
                  <div
                    key={req.id}
                    className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 border border-border rounded-xl bg-surface-alt hover:bg-slate-50 transition-colors"
                  >
                    <Link
                      to={`/profile/${req.requester.username}`}
                      className="flex items-center gap-3 overflow-hidden group text-left"
                    >
                      <Avatar user={req.requester} size="md" />
                      <div className="overflow-hidden">
                        <span className="text-sm font-bold text-ink leading-tight truncate block group-hover:text-accent">
                          {req.requester.displayName}
                        </span>
                        <span className="text-xs text-ink-muted block truncate font-mono">
                          @{req.requester.username}
                        </span>
                      </div>
                    </Link>

                    <div className="flex items-center gap-2 w-full sm:w-auto font-mono text-xs select-none">
                      <Button
                        size="sm"
                        className="flex-1 sm:flex-none gap-1 bg-success hover:bg-green-700 text-white border-0 font-bold"
                        onClick={() =>
                          respondMutation.mutate({
                            connectionId: req.id,
                            action: 'ACCEPTED',
                          })
                        }
                      >
                        <Check className="h-3.5 w-3.5" /> Accept
                      </Button>
                      <Button
                        size="sm"
                        variant="secondary"
                        className="flex-1 sm:flex-none gap-1 border-border text-ink hover:bg-slate-100 font-bold"
                        onClick={() =>
                          respondMutation.mutate({
                            connectionId: req.id,
                            action: 'REJECTED',
                          })
                        }
                      >
                        <X className="h-3.5 w-3.5" /> Decline
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Connection Suggestions */}
          <div className="bg-white rounded-2xl border border-border shadow-sm p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <h2 className="text-sm font-extrabold text-ink flex items-center gap-2 font-mono uppercase tracking-wider">
                <span className="text-slate-400">//</span> Recommended developers
              </h2>
              <Link
                to="/discover"
                className="text-xs font-semibold text-accent hover:underline flex items-center gap-1"
              >
                Discover all <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            {suggestions.length === 0 ? (
              <div className="text-left p-6 font-mono text-[11px] text-slate-500 bg-surface-alt rounded-2xl border border-border leading-relaxed">
                <p className="font-semibold">// Info: No new recommendations found.</p>
                <p className="mt-1">// Tip: Edit profile.yaml and register skills to expand discovery matching.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {suggestions.map((sug: any) => (
                  <div
                    key={sug.id}
                    className="p-5 border border-border rounded-2xl flex flex-col justify-between hover:shadow-md transition-shadow bg-surface-alt text-left"
                  >
                    <div className="space-y-3">
                      <Link to={`/profile/${sug.username}`} className="flex items-center gap-2.5 group">
                        <Avatar user={sug} size="md" />
                        <div className="overflow-hidden">
                          <span className="text-sm font-bold text-ink leading-tight truncate block group-hover:text-accent">
                            {sug.displayName}
                          </span>
                          <span className="text-xs text-ink-muted truncate block font-mono">
                            @{sug.username}
                          </span>
                        </div>
                      </Link>
                      
                      <p className="text-xs text-ink-muted line-clamp-2 h-8 leading-snug">
                        {sug.bio || 'Developer showcasing projects & skills on DevConnect.'}
                      </p>

                      <div className="flex flex-wrap gap-1 pt-1">
                        {sug.skills.slice(0, 3).map((skill: string) => (
                          <Badge key={skill} color="gray">
                            {skill}
                          </Badge>
                        ))}
                        {sug.skills.length > 3 && (
                          <span className="text-[10px] text-slate-400 font-bold font-mono self-center ml-1">
                            +{sug.skills.length - 3}
                          </span>
                        )}
                      </div>
                    </div>

                    <Button
                      size="sm"
                      className="mt-4 gap-1 w-full text-xs font-bold"
                      onClick={() => connectMutation.mutate(sug.id)}
                    >
                      <Plus className="h-3.5 w-3.5" /> Connect
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Connection active feed summary */}
        <div className="bg-white rounded-2xl border border-border shadow-sm p-6 space-y-4 text-left">
          <h2 className="text-sm font-extrabold text-ink font-mono uppercase tracking-wider">
            <span className="text-slate-400">//</span> Active network
          </h2>
          {activeConnections.length === 0 ? (
            <div className="text-left p-6 font-mono text-[11px] text-slate-500 bg-surface-alt rounded-2xl border border-border leading-relaxed">
              <p className="font-semibold">// Info: Your network is empty.</p>
              <p className="mt-1">// Tip: Browse discover.ts to establish your active network.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {activeConnections.slice(0, 6).map((c: any) => {
                const peer = c.requesterId === user?.id ? c.addressee : c.requester;
                return (
                  <Link
                    key={c.id}
                    to={`/profile/${peer.username}`}
                    className="flex items-center gap-3 p-2 rounded-xl hover:bg-slate-50 border border-transparent hover:border-border transition-all duration-200 group text-left"
                  >
                    <Avatar user={peer} size="sm" />
                    <div className="overflow-hidden flex-1">
                      <span className="text-xs font-bold text-ink leading-tight truncate block group-hover:text-accent">
                        {peer.displayName}
                      </span>
                      <span className="text-[10px] text-ink-muted block truncate font-mono mt-0.5">
                        @{peer.username}
                      </span>
                    </div>
                  </Link>
                );
              })}
              {activeConnections.length > 6 && (
                <Link
                  to="/connections"
                  className="block text-center text-xs font-bold text-accent hover:underline py-2.5 border-t border-border mt-2 font-mono"
                >
                  View all active network ({activeConnections.length})
                </Link>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
