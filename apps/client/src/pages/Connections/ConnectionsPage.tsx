import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { connectionsApi } from '../../api';
import { useAuthStore } from '../../store/authStore';
import { Button } from '../../components/ui/Button';
import { Avatar } from '../../components/ui/Avatar';
import { Badge } from '../../components/ui/Badge';
import { Spinner } from '../../components/ui/Spinner';
import { useToast } from '../../hooks/useToast';
import { Link } from 'react-router-dom';
import { Users, Check, X, MapPin, Trash2, ArrowUpRight } from 'lucide-react';
import { cn } from '../../utils/cn';

type Tab = 'active' | 'pending' | 'sent';

export function ConnectionsPage() {
  const currentUser = useAuthStore((s) => s.user);
  const queryClient = useQueryClient();
  const { addToast } = useToast();

  const [activeTab, setActiveTab] = useState<Tab>('active');
  const [confirmRemoveId, setConfirmRemoveId] = useState<string | null>(null);

  // Queries
  const { data: activeRes, isLoading: isLoadingActive } = useQuery({
    queryKey: ['connections', 'list'],
    queryFn: connectionsApi.getConnections,
  });

  const { data: pendingRes, isLoading: isLoadingPending } = useQuery({
    queryKey: ['connections', 'pending'],
    queryFn: connectionsApi.getPending,
  });

  const { data: sentRes, isLoading: isLoadingSent } = useQuery({
    queryKey: ['connections', 'sent'],
    queryFn: connectionsApi.getSent,
  });

  const activeList = activeRes?.data || [];
  const pendingList = pendingRes?.data || [];
  const sentList = sentRes?.data || [];

  // Mutations
  const respondMutation = useMutation({
    mutationFn: ({ connectionId, action }: { connectionId: string; action: 'ACCEPTED' | 'REJECTED' }) =>
      connectionsApi.respond(connectionId, action),
    onSuccess: (_res: any, vars) => {
      queryClient.invalidateQueries({ queryKey: ['connections'] });
      addToast(
        `Request ${vars.action === 'ACCEPTED' ? 'accepted' : 'declined'}`,
        vars.action === 'ACCEPTED' ? 'success' : 'info'
      );
    },
  });

  const removeMutation = useMutation({
    mutationFn: connectionsApi.remove,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['connections'] });
      setConfirmRemoveId(null);
      addToast('Connection removed', 'info');
    },
  });

  const isPageLoading = isLoadingActive || isLoadingPending || isLoadingSent;

  if (isPageLoading) {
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
          <Users className="h-5 w-5 text-accent" /> Connection Center
        </h1>
      </div>

      {/* Tabs Row */}
      <div className="flex border-b border-border text-sm font-semibold select-none">
        {[
          { id: 'active', label: 'My Connections', count: activeList.length },
          { id: 'pending', label: 'Pending Requests', count: pendingList.length },
          { id: 'sent', label: 'Sent Requests', count: sentList.length },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => {
              setActiveTab(t.id as Tab);
              setConfirmRemoveId(null);
            }}
            className={cn(
              "px-6 py-3 border-b-2 font-bold transition-all relative flex items-center gap-2 focus:outline-none",
              activeTab === t.id
                ? "border-accent text-accent"
                : "border-transparent text-ink-muted hover:text-ink hover:border-slate-300"
            )}
          >
            {t.label}
            {t.count > 0 && (
              <span className={cn(
                "px-2 py-0.5 rounded-full text-[10px] font-extrabold font-mono",
                activeTab === t.id ? "bg-blue-100 text-accent" : "bg-slate-100 text-ink-muted"
              )}>
                {t.count}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Tab Panels */}
      <div>
        {/* 1. Active Connections tab */}
        {activeTab === 'active' && (
          <>
            {activeList.length === 0 ? (
              <div className="text-center py-16 bg-white rounded-3xl border border-border shadow-sm">
                <Users className="h-10 w-10 text-ink-muted mx-auto mb-4" />
                <p className="text-sm font-bold text-ink">Your network is currently empty</p>
                <p className="text-xs text-ink-muted mt-1">Start connecting with developers using the Discovery tool!</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {activeList.map((c: any) => {
                  const peer = c.requesterId === currentUser?.id ? c.addressee : c.requester;
                  const isConfirming = confirmRemoveId === c.id;

                  return (
                    <div
                      key={c.id}
                      className="bg-white border border-border rounded-3xl p-5 shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow relative overflow-hidden"
                    >
                      <div className="space-y-3">
                        <Link to={`/profile/${peer.username}`} className="flex items-center gap-3 group">
                          <Avatar user={peer} size="md" />
                          <div className="overflow-hidden">
                            <span className="text-sm font-bold text-ink leading-tight truncate block group-hover:text-accent">
                              {peer.displayName}
                            </span>
                            <span className="text-xs text-ink-muted truncate block">
                              @{peer.username}
                            </span>
                          </div>
                        </Link>

                        {peer.location && (
                          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-ink-muted">
                            <MapPin className="h-3.5 w-3.5 text-red-500 shrink-0" /> {peer.location}
                          </span>
                        )}

                        <div className="flex flex-wrap gap-1">
                          {peer.skills?.slice(0, 3).map((skill: string) => (
                            <Badge key={skill} color="gray">
                              {skill}
                            </Badge>
                          ))}
                        </div>
                      </div>

                      {/* Remove connection confirmations */}
                      <div className="mt-5 border-t border-border pt-4 flex items-center justify-between">
                        {isConfirming ? (
                          <div className="flex items-center gap-2 w-full animate-slide-in">
                            <span className="text-[11px] font-bold text-danger flex-1">Confirm delete?</span>
                            <Button
                              size="sm"
                              variant="danger"
                              className="text-[11px] font-bold h-7 py-1 px-3"
                              onClick={() => removeMutation.mutate(c.id)}
                            >
                              Yes
                            </Button>
                            <Button
                              size="sm"
                              variant="secondary"
                              className="text-[11px] font-bold h-7 py-1 px-3 border-border"
                              onClick={() => setConfirmRemoveId(null)}
                            >
                              No
                            </Button>
                          </div>
                        ) : (
                          <>
                            <Link
                              to={`/profile/${peer.username}`}
                              className="text-xs font-semibold text-accent hover:underline flex items-center gap-1"
                            >
                              View profile <ArrowUpRight className="h-3.5 w-3.5" />
                            </Link>
                            <button
                              onClick={() => setConfirmRemoveId(c.id)}
                              className="p-1.5 rounded-lg text-ink-muted hover:bg-red-50 hover:text-danger transition-colors"
                              title="Disconnect"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}

        {/* 2. Pending Requests tab */}
        {activeTab === 'pending' && (
          <>
            {pendingList.length === 0 ? (
              <div className="text-center py-16 bg-white rounded-3xl border border-border shadow-sm">
                <Users className="h-10 w-10 text-ink-muted mx-auto mb-4" />
                <p className="text-sm font-bold text-ink">No pending connection requests</p>
                <p className="text-xs text-ink-muted mt-1">Incoming connection requests from other developers will appear here.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {pendingList.map((req: any) => (
                  <div
                    key={req.id}
                    className="bg-white border border-border rounded-3xl p-5 shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow"
                  >
                    <div className="space-y-3">
                      <Link to={`/profile/${req.requester.username}`} className="flex items-center gap-3 group">
                        <Avatar user={req.requester} size="md" />
                        <div className="overflow-hidden">
                          <span className="text-sm font-bold text-ink leading-tight truncate block group-hover:text-accent">
                            {req.requester.displayName}
                          </span>
                          <span className="text-xs text-ink-muted truncate block">
                            @{req.requester.username}
                          </span>
                        </div>
                      </Link>

                      {req.requester.location && (
                        <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-ink-muted">
                          <MapPin className="h-3.5 w-3.5 text-red-500 shrink-0" /> {req.requester.location}
                        </span>
                      )}

                      <div className="flex flex-wrap gap-1">
                        {req.requester.skills?.slice(0, 3).map((skill: string) => (
                          <Badge key={skill} color="gray">
                            {skill}
                          </Badge>
                        ))}
                      </div>
                    </div>

                    <div className="mt-5 border-t border-border pt-4 flex gap-2">
                      <Button
                        size="sm"
                        className="flex-1 bg-success hover:bg-green-700 text-white border-0 font-bold"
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
                        className="flex-1 border-border font-bold text-ink hover:bg-slate-100"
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
            )}
          </>
        )}

        {/* 3. Sent Requests tab */}
        {activeTab === 'sent' && (
          <>
            {sentList.length === 0 ? (
              <div className="text-center py-16 bg-white rounded-3xl border border-border shadow-sm">
                <Users className="h-10 w-10 text-ink-muted mx-auto mb-4" />
                <p className="text-sm font-bold text-ink">No sent requests pending</p>
                <p className="text-xs text-ink-muted mt-1">When you request to connect with others, their statuses will track here.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {sentList.map((req: any) => (
                  <div
                    key={req.id}
                    className="bg-white border border-border rounded-3xl p-5 shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow"
                  >
                    <div className="space-y-3">
                      <Link to={`/profile/${req.addressee.username}`} className="flex items-center gap-3 group">
                        <Avatar user={req.addressee} size="md" />
                        <div className="overflow-hidden">
                          <span className="text-sm font-bold text-ink leading-tight truncate block group-hover:text-accent">
                            {req.addressee.displayName}
                          </span>
                          <span className="text-xs text-ink-muted truncate block">
                            @{req.addressee.username}
                          </span>
                        </div>
                      </Link>

                      {req.addressee.location && (
                        <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-ink-muted">
                          <MapPin className="h-3.5 w-3.5 text-red-500 shrink-0" /> {req.addressee.location}
                        </span>
                      )}

                      <div className="flex flex-wrap gap-1">
                        {req.addressee.skills?.slice(0, 3).map((skill: string) => (
                          <Badge key={skill} color="gray">
                            {skill}
                          </Badge>
                        ))}
                      </div>
                    </div>

                    <div className="mt-5 border-t border-border pt-4">
                      <Button
                        size="sm"
                        variant="secondary"
                        className="w-full text-xs font-bold text-danger border-danger/30 hover:bg-red-50"
                        onClick={() => removeMutation.mutate(req.id)}
                      >
                        Cancel Request
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
