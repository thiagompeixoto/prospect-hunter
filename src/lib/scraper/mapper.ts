import type { Lead } from '@/types/lead';

interface InstagramRawProfile {
  username?: string;
  fullName?: string;
  biography?: string;
  followersCount?: number;
  url?: string;
  externalUrl?: string;
  profilePicUrl?: string;
  isBusinessAccount?: boolean;
  businessCategoryName?: string;
  businessEmail?: string;
  city?: string;
  [key: string]: unknown;
}

interface LinkedInRawProfile {
  firstName?: string;
  lastName?: string;
  headline?: string;
  summary?: string;
  companyName?: string;
  position?: string;
  industry?: string;
  location?: string;
  profileUrl?: string;
  email?: string;
  connectionCount?: number;
  [key: string]: unknown;
}

export function mapInstagramToLead(raw: InstagramRawProfile): Lead {
  return {
    id: crypto.randomUUID(),
    name: raw.fullName || raw.username || 'Unknown',
    source: 'instagram',
    profileUrl: raw.url || `https://instagram.com/${raw.username}`,
    bio: raw.biography,
    company: raw.businessCategoryName,
    followers: raw.followersCount,
    email: raw.businessEmail || undefined,
    location: raw.city,
    status: 'new',
    statusHistory: [],
    collectedAt: new Date().toISOString(),
    metadata: { raw },
  };
}

export function mapLinkedInToLead(raw: LinkedInRawProfile): Lead {
  const name =
    [raw.firstName, raw.lastName].filter(Boolean).join(' ') || 'Unknown';

  return {
    id: crypto.randomUUID(),
    name,
    source: 'linkedin',
    profileUrl: raw.profileUrl || '',
    bio: raw.summary || raw.headline,
    company: raw.companyName,
    role: raw.position,
    sector: raw.industry,
    location: raw.location,
    email: raw.email || undefined,
    followers: raw.connectionCount,
    status: 'new',
    statusHistory: [],
    collectedAt: new Date().toISOString(),
    metadata: { raw },
  };
}
