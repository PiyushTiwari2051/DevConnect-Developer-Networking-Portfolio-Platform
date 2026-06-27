import { useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuthStore } from '../../store/authStore';
import { usersApi, projectsApi, connectionsApi } from '../../api';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Avatar } from '../../components/ui/Avatar';
import { Badge } from '../../components/ui/Badge';
import { Spinner } from '../../components/ui/Spinner';
import { useToast } from '../../hooks/useToast';
import {
  MapPin,
  Globe,
  Edit2,
  Trash2,
  Plus,
  ArrowUpRight,
  GitBranch,
  Camera,
  Layers,
  Award,
  BookOpen,
} from 'lucide-react';

export function ProfilePage() {
  const { username } = useParams<{ username: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { addToast } = useToast();
  const currentUser = useAuthStore((s) => s.user);
  const updateUser = useAuthStore((s) => s.updateUser);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const isOwnProfile = currentUser?.username === username;

  // Edit states
  const [isEditingInfo, setIsEditingInfo] = useState(false);
  const [infoForm, setInfoForm] = useState({
    displayName: '',
    bio: '',
    location: '',
    websiteUrl: '',
    skillsString: '',
  });

  // Project modal/form states
  const [isAddingProject, setIsAddingProject] = useState(false);
  const [editingProjectId, setEditingProjectId] = useState<string | null>(null);
  const [projectForm, setProjectForm] = useState({
    title: '',
    description: '',
    techStackString: '',
    liveUrl: '',
    repoUrl: '',
  });

  // Query Profile Details
  const { data: response, isLoading, error } = useQuery({
    queryKey: ['profile', username],
    queryFn: () => usersApi.getProfile(username!),
    enabled: !!username,
  });

  const profile = response?.data;

  // Profile Update Mutation
  const updateProfileMutation = useMutation({
    mutationFn: usersApi.updateProfile,
    onSuccess: (res: any) => {
      queryClient.setQueryData(['profile', username], (old: any) => {
        if (!old) return old;
        return { ...old, data: { ...old.data, ...res.data } };
      });
      if (isOwnProfile) {
        updateUser(res.data);
      }
      setIsEditingInfo(false);
      addToast('Profile updated!', 'success');
    },
    onError: (err: any) => {
      addToast(err.response?.data?.message || 'Failed to update profile', 'error');
    },
  });

  // Avatar Upload Mutation
  const uploadAvatarMutation = useMutation({
    mutationFn: usersApi.updateAvatar,
    onSuccess: (res: any) => {
      queryClient.invalidateQueries({ queryKey: ['profile', username] });
      if (isOwnProfile) {
        updateUser({ avatarUrl: res.data.avatarUrl });
      }
      addToast('Avatar updated!', 'success');
    },
    onError: (err: any) => {
      addToast(err.response?.data?.message || 'Failed to upload avatar', 'error');
    },
  });

  // Project Creation/Update Mutation
  const saveProjectMutation = useMutation({
    mutationFn: (data: any) => {
      if (editingProjectId) {
        return projectsApi.update(editingProjectId, data);
      }
      return projectsApi.create(data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['profile', username] });
      setIsAddingProject(false);
      setEditingProjectId(null);
      setProjectForm({ title: '', description: '', techStackString: '', liveUrl: '', repoUrl: '' });
      addToast(editingProjectId ? 'Project updated!' : 'Project added!', 'success');
    },
    onError: (err: any) => {
      addToast(err.response?.data?.message || 'Failed to save project', 'error');
    },
  });

  // Project Deletion Mutation
  const deleteProjectMutation = useMutation({
    mutationFn: projectsApi.remove,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['profile', username] });
      addToast('Project deleted!', 'success');
    },
  });

  // Connection Requests Mutations
  const connectMutation = useMutation({
    mutationFn: connectionsApi.sendRequest,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['profile', username] });
      addToast('Connection request sent!', 'success');
    },
    onError: (err: any) => {
      addToast(err.response?.data?.message || 'Failed to send connection request', 'error');
    },
  });

  const respondMutation = useMutation({
    mutationFn: ({ connectionId, action }: { connectionId: string; action: 'ACCEPTED' | 'REJECTED' }) =>
      connectionsApi.respond(connectionId, action),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['profile', username] });
      addToast('Connection resolved', 'success');
    },
  });

  const removeConnectionMutation = useMutation({
    mutationFn: connectionsApi.remove,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['profile', username] });
      addToast('Connection removed', 'info');
    },
  });

  // Endorse Skill Mutation
  const endorseSkillMutation = useMutation({
    mutationFn: (skill: string) => usersApi.endorseSkill(profile.id, skill),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['profile', username] });
      addToast('Skill endorsed!', 'success');
    },
    onError: (err: any) => {
      addToast(err.response?.data?.message || 'Could not endorse skill', 'error');
    },
  });

  // Handlers
  const handleEditInfoClick = () => {
    setInfoForm({
      displayName: profile.displayName || '',
      bio: profile.bio || '',
      location: profile.location || '',
      websiteUrl: profile.websiteUrl || '',
      skillsString: profile.skills.join(', '),
    });
    setIsEditingInfo(true);
  };

  const handleInfoSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const skills = infoForm.skillsString
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    updateProfileMutation.mutate({
      displayName: infoForm.displayName,
      bio: infoForm.bio,
      location: infoForm.location,
      websiteUrl: infoForm.websiteUrl,
      skills,
    });
  };

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (file.size > 2 * 1024 * 1024) {
        addToast('File size must be under 2MB', 'error');
        return;
      }
      const formData = new FormData();
      formData.append('avatar', file);
      uploadAvatarMutation.mutate(formData);
    }
  };

  const handleProjectSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!projectForm.title || !projectForm.description) {
      addToast('Title and Description are required', 'error');
      return;
    }
    const techStack = projectForm.techStackString
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);
    saveProjectMutation.mutate({
      title: projectForm.title,
      description: projectForm.description,
      techStack,
      liveUrl: projectForm.liveUrl,
      repoUrl: projectForm.repoUrl,
    });
  };

  const handleEditProjectClick = (proj: any) => {
    setProjectForm({
      title: proj.title,
      description: proj.description,
      techStackString: proj.techStack.join(', '),
      liveUrl: proj.liveUrl || '',
      repoUrl: proj.repoUrl || '',
    });
    setEditingProjectId(proj.id);
    setIsAddingProject(true);
  };

  if (isLoading) {
    return (
      <div className="flex h-[70vh] items-center justify-center">
        <Spinner className="h-8 w-8 text-accent" />
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="text-center py-12">
        <h2 className="text-xl font-bold text-ink">User Profile Not Found</h2>
        <p className="text-sm text-ink-muted mt-2">The requested developer profile does not exist.</p>
        <Button className="mt-4" onClick={() => navigate('/')}>
          Go to Dashboard
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-8 select-none text-left">
      {/* Profile Header Hero Card */}
      <section className="bg-white rounded-3xl border border-border shadow-sm p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex flex-col sm:flex-row items-center sm:items-start md:items-center gap-6">
          {/* Avatar container with upload hover */}
          <div className="relative group overflow-hidden rounded-full shrink-0">
            <Avatar user={profile} size="xl" />
            {isOwnProfile && (
              <button
                onClick={() => fileInputRef.current?.click()}
                className="absolute inset-0 bg-black/40 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity rounded-full"
                title="Change Avatar"
              >
                <Camera className="h-5 w-5" />
              </button>
            )}
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleAvatarChange}
              className="hidden"
              accept="image/*"
            />
          </div>

          <div className="space-y-2 text-center sm:text-left">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-ink tracking-tight">
              {profile.displayName}
            </h1>
            <p className="text-sm font-bold text-accent">@{profile.username}</p>
            {profile.bio && (
              <p className="text-sm text-ink-muted max-w-lg leading-relaxed">{profile.bio}</p>
            )}
            
            <div className="flex flex-wrap justify-center sm:justify-start gap-4 text-xs font-semibold text-ink-muted">
              {profile.location && (
                <span className="flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-red-500" /> {profile.location}
                </span>
              )}
              {profile.websiteUrl && (
                <a
                  href={profile.websiteUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1.5 hover:text-accent"
                >
                  <Globe className="h-3.5 w-3.5 text-blue-500" /> {profile.websiteUrl.replace(/https?:\/\//, '')}
                </a>
              )}
            </div>
          </div>
        </div>

        {/* Action Button: Connect Status vs Edit */}
        <div className="flex justify-center shrink-0">
          {isOwnProfile ? (
            <Button
              variant="secondary"
              onClick={handleEditInfoClick}
              className="font-bold flex items-center gap-2 border-border shadow-sm h-11"
            >
              <Edit2 className="h-4 w-4" /> Edit Profile
            </Button>
          ) : (
            <div>
              {profile.connectionStatus === 'ACCEPTED' ? (
                <Button
                  variant="danger"
                  className="font-bold h-11"
                  onClick={() => {
                    if (window.confirm('Are you sure you want to disconnect?')) {
                      removeConnectionMutation.mutate(profile.connectionId);
                    }
                  }}
                >
                  Connected (Remove)
                </Button>
              ) : profile.connectionStatus === 'PENDING' ? (
                <div className="space-y-2">
                  <span className="text-xs text-ink-muted block font-semibold">Request pending</span>
                  {/* If current user is addressee, show Accept options, else just Pending */}
                  {profile.endorsementsReceived.some((e: any) => e.endorserId === currentUser?.id) ? (
                    <Button variant="secondary" disabled className="h-11 border-border">
                      Requested
                    </Button>
                  ) : (
                    <Button
                      size="sm"
                      onClick={() =>
                        respondMutation.mutate({
                          connectionId: profile.connectionId,
                          action: 'ACCEPTED',
                        })
                      }
                    >
                      Accept Request
                    </Button>
                  )}
                </div>
              ) : (
                <Button
                  className="font-bold flex items-center gap-2 h-11"
                  onClick={() => connectMutation.mutate(profile.id)}
                >
                  <Plus className="h-4 w-4" /> Connect
                </Button>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Edit Bio Form (Inline toggle) */}
      {isEditingInfo && (
        <section className="bg-white rounded-3xl border border-border shadow-sm p-6 space-y-4">
          <h2 className="text-base font-bold text-ink">Edit Profile details</h2>
          <form onSubmit={handleInfoSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Display Name"
                value={infoForm.displayName}
                onChange={(e) => setInfoForm({ ...infoForm, displayName: e.target.value })}
              />
              <Input
                label="Location"
                value={infoForm.location}
                onChange={(e) => setInfoForm({ ...infoForm, location: e.target.value })}
              />
            </div>
            <Input
              label="Bio"
              value={infoForm.bio}
              onChange={(e) => setInfoForm({ ...infoForm, bio: e.target.value })}
            />
            <Input
              label="Website URL"
              value={infoForm.websiteUrl}
              onChange={(e) => setInfoForm({ ...infoForm, websiteUrl: e.target.value })}
            />
            <Input
              label="Skills (Comma separated)"
              value={infoForm.skillsString}
              onChange={(e) => setInfoForm({ ...infoForm, skillsString: e.target.value })}
              hint="e.g. React, TypeScript, Node.js, Prisma"
            />
            <div className="flex gap-2">
              <Button type="submit" loading={updateProfileMutation.isPending}>
                Save Changes
              </Button>
              <Button variant="secondary" type="button" onClick={() => setIsEditingInfo(false)}>
                Cancel
              </Button>
            </div>
          </form>
        </section>
      )}

      {/* Main Grid: Left (70) Portfolio / Right (30) Endorsements */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Col (Span 2): Projects & Blogs */}
        <div className="lg:col-span-2 space-y-8">
          {/* Projects showcase */}
          <div className="bg-white rounded-3xl border border-border shadow-sm p-6 sm:p-8 space-y-6">
            <div className="flex items-center justify-between border-b border-border pb-4">
              <h2 className="text-lg font-bold text-ink flex items-center gap-2">
                <Layers className="h-5 w-5 text-accent" /> Project Showcase
              </h2>
              {isOwnProfile && (
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => setIsAddingProject(true)}
                  className="flex items-center gap-1 border-border font-bold shadow-sm"
                >
                  <Plus className="h-4 w-4" /> Add Project
                </Button>
              )}
            </div>

            {/* Project Inline Form */}
            {isAddingProject && (
              <form onSubmit={handleProjectSubmit} className="p-5 border border-border rounded-2xl bg-surface-alt space-y-4">
                <h3 className="text-sm font-bold text-ink">
                  {editingProjectId ? 'Edit Project' : 'New Project'}
                </h3>
                <Input
                  label="Project Title"
                  value={projectForm.title}
                  onChange={(e) => setProjectForm({ ...projectForm, title: e.target.value })}
                />
                <Input
                  label="Description"
                  value={projectForm.description}
                  onChange={(e) => setProjectForm({ ...projectForm, description: e.target.value })}
                />
                <Input
                  label="Tech Stack (Comma separated)"
                  value={projectForm.techStackString}
                  onChange={(e) => setProjectForm({ ...projectForm, techStackString: e.target.value })}
                  hint="e.g. React, TailwindCSS, Express"
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Input
                    label="Live Deployment Link"
                    value={projectForm.liveUrl}
                    onChange={(e) => setProjectForm({ ...projectForm, liveUrl: e.target.value })}
                  />
                  <Input
                    label="GitHub Repository Link"
                    value={projectForm.repoUrl}
                    onChange={(e) => setProjectForm({ ...projectForm, repoUrl: e.target.value })}
                  />
                </div>
                <div className="flex gap-2 pt-2">
                  <Button type="submit" loading={saveProjectMutation.isPending}>
                    Save Project
                  </Button>
                  <Button
                    variant="secondary"
                    type="button"
                    onClick={() => {
                      setIsAddingProject(false);
                      setEditingProjectId(null);
                    }}
                  >
                    Cancel
                  </Button>
                </div>
              </form>
            )}

            {/* Projects Grid */}
            {profile.projects.length === 0 ? (
              <div className="text-center py-12 text-sm text-ink-muted bg-surface-alt rounded-2xl border border-dashed border-border">
                No projects listed yet.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {profile.projects.map((proj: any) => (
                  <div
                    key={proj.id}
                    className="p-5 border border-border rounded-2xl flex flex-col justify-between hover:shadow-md transition-shadow bg-white text-left relative group"
                  >
                    {isOwnProfile && (
                      <div className="absolute top-4 right-4 flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={() => handleEditProjectClick(proj)}
                          className="p-1 rounded-md text-ink-muted hover:bg-slate-100 hover:text-accent"
                          title="Edit"
                        >
                          <Edit2 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          onClick={() => {
                            if (window.confirm('Delete project?')) {
                              deleteProjectMutation.mutate(proj.id);
                            }
                          }}
                          className="p-1 rounded-md text-ink-muted hover:bg-red-50 hover:text-danger"
                          title="Delete"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    )}

                    <div className="space-y-2">
                      <h4 className="text-sm font-bold text-ink truncate pr-16">{proj.title}</h4>
                      <p className="text-xs text-ink-muted leading-relaxed line-clamp-3 h-12">
                        {proj.description}
                      </p>
                      
                      <div className="flex flex-wrap gap-1 pt-2">
                        {proj.techStack.map((tech: string) => (
                          <Badge key={tech} color="gray">
                            {tech}
                          </Badge>
                        ))}
                      </div>
                    </div>

                    <div className="flex items-center gap-4 pt-4 border-t border-border mt-4 text-xs font-semibold">
                      {proj.liveUrl && (
                        <a
                          href={proj.liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-1 text-accent hover:underline"
                        >
                          Live App <ArrowUpRight className="h-3.5 w-3.5" />
                        </a>
                      )}
                      {proj.repoUrl && (
                        <a
                          href={proj.repoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-1 text-ink-muted hover:text-ink hover:underline"
                        >
                          Code <GitBranch className="h-3.5 w-3.5" />
                        </a>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Markdown Blog post list */}
          <div className="bg-white rounded-3xl border border-border shadow-sm p-6 sm:p-8 space-y-6">
            <div className="flex items-center justify-between border-b border-border pb-4">
              <h2 className="text-lg font-bold text-ink flex items-center gap-2">
                <BookOpen className="h-5 w-5 text-accent" /> Technical Blog Posts
              </h2>
              {isOwnProfile && (
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => navigate('/blog/new')}
                  className="flex items-center gap-1 border-border font-bold shadow-sm"
                >
                  <Plus className="h-4 w-4" /> Create Post
                </Button>
              )}
            </div>

            {profile.blogPosts.length === 0 ? (
              <div className="text-center py-12 text-sm text-ink-muted bg-surface-alt rounded-2xl border border-dashed border-border">
                No blog posts published yet.
              </div>
            ) : (
              <div className="space-y-4">
                {profile.blogPosts.map((post: any) => (
                  <div
                    key={post.id}
                    className="p-5 border border-border rounded-2xl flex flex-col sm:flex-row justify-between sm:items-center gap-4 hover:bg-slate-50 transition-colors"
                  >
                    <div className="space-y-1 overflow-hidden flex-1">
                      <div className="flex items-center gap-2">
                        <h4
                          onClick={() => navigate(`/blog/${post.slug}`)}
                          className="text-sm font-bold text-ink hover:text-accent cursor-pointer truncate leading-tight"
                        >
                          {post.title}
                        </h4>
                        {!post.published && (
                          <Badge color="orange" className="h-5">
                            Draft
                          </Badge>
                        )}
                      </div>
                      <p className="text-xs text-ink-muted line-clamp-2 leading-relaxed">
                        {post.excerpt}
                      </p>
                      <span className="text-[10px] text-ink-muted font-bold block pt-1">
                        {new Date(post.createdAt).toLocaleDateString()}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => navigate(`/blog/${post.slug}`)}
                        className="text-xs font-bold border-border bg-white"
                      >
                        Read Post
                      </Button>
                      {isOwnProfile && (
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => navigate(`/blog/${post.slug}/edit`)}
                          className="p-2"
                        >
                          <Edit2 className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Col: Skills & endorsements count list */}
        <div className="space-y-8">
          <div className="bg-white rounded-3xl border border-border shadow-sm p-6 space-y-4">
            <h2 className="text-base font-bold text-ink flex items-center gap-2">
              <Award className="h-5 w-5 text-accent animate-pulse" /> Skill Endorsements
            </h2>

            {profile.skills.length === 0 ? (
              <div className="text-center py-6 text-xs text-ink-muted">
                No skills listed on profile.
              </div>
            ) : (
              <div className="space-y-3">
                {profile.skillEndorsements.map((item: any) => {
                  const hasEndorsed = item.endorsers.some((e: any) => e.id === currentUser?.id);
                  return (
                    <div
                      key={item.skill}
                      className="p-3 border border-border rounded-xl bg-surface-alt flex items-center justify-between"
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold font-mono text-ink bg-slate-200 px-2.5 py-1 rounded-md">
                          {item.skill}
                        </span>
                        {item.count > 0 && (
                          <span className="text-xs font-extrabold text-accent">
                            +{item.count}
                          </span>
                        )}
                      </div>

                      {!isOwnProfile && (
                        <Button
                          size="sm"
                          variant={hasEndorsed ? 'ghost' : 'secondary'}
                          disabled={hasEndorsed || endorseSkillMutation.isPending}
                          onClick={() => endorseSkillMutation.mutate(item.skill)}
                          className="h-8 text-xs border-border bg-white shadow-sm"
                        >
                          {hasEndorsed ? 'Endorsed' : 'Endorse'}
                        </Button>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
