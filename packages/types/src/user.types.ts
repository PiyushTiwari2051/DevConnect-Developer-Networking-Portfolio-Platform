export interface User {
  id: string;
  email: string;
  username: string;
  displayName: string;
  avatarUrl: string | null;
  bio: string | null;
  location: string | null;
  websiteUrl: string | null;
  skills: string[];
  createdAt: string;
  updatedAt: string;
}

export interface AuthUser extends User {}

export type UpdateProfileInput = {
  displayName?: string;
  bio?: string;
  location?: string;
  websiteUrl?: string;
  skills?: string[];
};
