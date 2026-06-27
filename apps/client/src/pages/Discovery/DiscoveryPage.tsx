import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { usersApi, connectionsApi } from '../../api';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Avatar } from '../../components/ui/Avatar';
import { Badge } from '../../components/ui/Badge';
import { Spinner } from '../../components/ui/Spinner';
import { useToast } from '../../hooks/useToast';
import { useDebounce } from '../../hooks/useDebounce';
import { Link } from 'react-router-dom';
import { Search, MapPin, X, Plus, Compass } from 'lucide-react';

export function DiscoveryPage() {
  const queryClient = useQueryClient();
  const { addToast } = useToast();

  const [selectedSkills, setSelectedSkills] = useState<string[]>([]);
  const [skillInput, setSkillInput] = useState('');
  const [locationInput, setLocationInput] = useState('');
  
  // Location debounce
  const debouncedLocation = useDebounce(locationInput.trim(), 300);

  // Pagination page state
  const [page, setPage] = useState(1);
  const [accumulatedUsers, setAccumulatedUsers] = useState<any[]>([]);

  // Fetch developers
  const { data: response, isFetching } = useQuery({
    queryKey: ['discover', selectedSkills, debouncedLocation, page],
    queryFn: () =>
      usersApi.discover({
        skills: selectedSkills,
        location: debouncedLocation,
        page,
        limit: 9,
      }),
  });

  const results = response?.data;
  const items = results?.items || [];
  const hasMore = results?.hasMore || false;

  // Sync/accumulate paginated results
  useEffect(() => {
    if (page === 1) {
      setAccumulatedUsers(items);
    } else {
      setAccumulatedUsers((prev) => {
        const existingIds = new Set(prev.map((u) => u.id));
        const filteredNewItems = items.filter((item) => !existingIds.has(item.id));
        return [...prev, ...filteredNewItems];
      });
    }
  }, [items, page]);

  // Reset pagination on filter changes
  useEffect(() => {
    setPage(1);
  }, [selectedSkills, debouncedLocation]);

  // Connect request Mutation
  const connectMutation = useMutation({
    mutationFn: connectionsApi.sendRequest,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['connections', 'sent'] });
      addToast('Connection request sent!', 'success');
    },
    onError: (err: any) => {
      addToast(err.response?.data?.message || 'Could not send connection request', 'error');
    },
  });

  const handleAddSkill = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && skillInput.trim()) {
      e.preventDefault();
      const newSkill = skillInput.trim();
      if (!selectedSkills.includes(newSkill)) {
        setSelectedSkills([...selectedSkills, newSkill]);
      }
      setSkillInput('');
    }
  };

  const handleRemoveSkill = (skill: string) => {
    setSelectedSkills(selectedSkills.filter((s) => s !== skill));
  };

  const handleClearAll = () => {
    setSelectedSkills([]);
    setSkillInput('');
    setLocationInput('');
    setPage(1);
  };

  return (
    <div className="flex flex-col lg:flex-row gap-8 select-none text-left">
      {/* 1. Sidebar filters panel */}
      <aside className="w-full lg:w-64 bg-white border border-border rounded-3xl p-6 shadow-sm shrink-0 h-fit space-y-6">
        <div className="flex items-center justify-between border-b border-border pb-3">
          <h2 className="text-sm font-bold text-ink flex items-center gap-2">
            <Compass className="h-4 w-4 text-accent" /> Filters
          </h2>
          {(selectedSkills.length > 0 || locationInput) && (
            <button
              onClick={handleClearAll}
              className="text-xs font-semibold text-accent hover:underline"
            >
              Clear All
            </button>
          )}
        </div>

        {/* Skill tag filters input */}
        <div className="space-y-2">
          <label className="text-xs font-bold text-ink">Skills</label>
          <div className="relative">
            <Input
              type="text"
              placeholder="Type & press Enter"
              value={skillInput}
              onChange={(e) => setSkillInput(e.target.value)}
              onKeyDown={handleAddSkill}
            />
          </div>
          {selectedSkills.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-2">
              {selectedSkills.map((skill) => (
                <span
                  key={skill}
                  onClick={() => handleRemoveSkill(skill)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold bg-blue-50 text-accent border border-blue-100 cursor-pointer hover:bg-red-50 hover:text-danger hover:border-red-100 transition-colors"
                >
                  {skill} <X className="h-3 w-3" />
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Location filter input */}
        <div className="space-y-2">
          <label className="text-xs font-bold text-ink">Location</label>
          <div className="relative">
            <MapPin className="absolute left-3 top-3.5 h-4 w-4 text-ink-muted" />
            <Input
              type="text"
              placeholder="e.g. San Francisco"
              value={locationInput}
              onChange={(e) => setLocationInput(e.target.value)}
              className="pl-9"
            />
          </div>
        </div>
      </aside>

      {/* 2. Main content results grid */}
      <div className="flex-1 space-y-6">
        <div className="flex items-center justify-between border-b border-border pb-3">
          <h1 className="text-xl font-bold text-ink">Discover Developers</h1>
          {isFetching && <Spinner className="h-4 w-4 text-accent animate-spin" />}
        </div>

        {accumulatedUsers.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-3xl border border-border shadow-sm">
            <Search className="h-10 w-10 text-ink-muted mx-auto mb-4 animate-bounce" />
            <p className="text-sm font-bold text-ink">No developers match these filters</p>
            <p className="text-xs text-ink-muted mt-1">Try removing a skill filter or broadening your location.</p>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {accumulatedUsers.map((dev) => (
                <div
                  key={dev.id}
                  className="bg-white border border-border rounded-3xl p-5 shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow relative text-left"
                >
                  <div className="space-y-3">
                    <Link to={`/profile/${dev.username}`} className="flex items-center gap-3 group">
                      <Avatar user={dev} size="md" />
                      <div className="overflow-hidden">
                        <span className="text-sm font-bold text-ink leading-tight truncate block group-hover:text-accent">
                          {dev.displayName}
                        </span>
                        <span className="text-xs text-ink-muted truncate block">
                          @{dev.username}
                        </span>
                      </div>
                    </Link>

                    {dev.location && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-ink-muted">
                        <MapPin className="h-3 w-3 text-red-500 shrink-0" /> {dev.location}
                      </span>
                    )}

                    <p className="text-xs text-ink-muted line-clamp-3 leading-relaxed h-12">
                      {dev.bio || 'Showcasing skills and project details on DevConnect.'}
                    </p>

                    <div className="flex flex-wrap gap-1">
                      {dev.skills.slice(0, 4).map((skill: string) => (
                        <Badge key={skill} color="gray">
                          {skill}
                        </Badge>
                      ))}
                      {dev.skills.length > 4 && (
                        <span className="text-[10px] text-ink-muted font-bold font-mono">
                          +{dev.skills.length - 4} more
                        </span>
                      )}
                    </div>
                  </div>

                  <Button
                    size="sm"
                    className="mt-5 w-full font-bold flex items-center justify-center gap-1.5"
                    onClick={() => connectMutation.mutate(dev.id)}
                  >
                    <Plus className="h-4 w-4" /> Connect
                  </Button>
                </div>
              ))}
            </div>

            {hasMore && (
              <div className="flex justify-center pt-4">
                <Button
                  variant="secondary"
                  onClick={() => setPage((p) => p + 1)}
                  disabled={isFetching}
                  className="font-bold border-border shadow-sm h-11 px-8 bg-white"
                >
                  {isFetching ? 'Loading...' : 'Load More'}
                </Button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
