'use client';

import {
  Instagram,
  Linkedin,
  MapPin,
  Building2,
  Briefcase,
  Users,
  ExternalLink,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { StatusBadge } from '@/components/status-badge';
import type { Lead } from '@/types/lead';

function isSafeUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

interface LeadProfileProps {
  lead: Lead;
}

export function LeadProfile({ lead }: LeadProfileProps) {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-start justify-between">
          <div>
            <CardTitle className="text-xl">{lead.name}</CardTitle>
            <div className="mt-1 flex items-center gap-2">
              <StatusBadge status={lead.status} />
              {lead.source === 'instagram' ? (
                <Instagram className="size-4 text-pink-500" />
              ) : (
                <Linkedin className="size-4 text-blue-600" />
              )}
            </div>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {lead.bio && (
          <p className="text-sm text-muted-foreground">{lead.bio}</p>
        )}

        <div className="space-y-2 text-sm">
          {lead.company && (
            <div className="flex items-center gap-2">
              <Building2 className="size-4 text-muted-foreground" />
              <span>{lead.company}</span>
            </div>
          )}
          {lead.role && (
            <div className="flex items-center gap-2">
              <Briefcase className="size-4 text-muted-foreground" />
              <span>{lead.role}</span>
            </div>
          )}
          {lead.sector && (
            <div className="flex items-center gap-2">
              <span className="text-muted-foreground">Setor:</span>
              <span>{lead.sector}</span>
            </div>
          )}
          {lead.location && (
            <div className="flex items-center gap-2">
              <MapPin className="size-4 text-muted-foreground" />
              <span>{lead.location}</span>
            </div>
          )}
          {lead.followers !== undefined && (
            <div className="flex items-center gap-2">
              <Users className="size-4 text-muted-foreground" />
              <span className="font-mono">
                {lead.followers.toLocaleString('pt-BR')} seguidores
              </span>
            </div>
          )}
          {lead.email && (
            <div className="flex items-center gap-2">
              <span className="text-muted-foreground">Email:</span>
              <a
                href={`mailto:${lead.email}`}
                className="text-primary hover:underline"
              >
                {lead.email}
              </a>
            </div>
          )}
        </div>

        <div className="flex flex-wrap gap-2 pt-2">
          {isSafeUrl(lead.profileUrl) && (
            <a
              href={lead.profileUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded-md bg-muted px-2.5 py-1 text-xs font-medium transition-colors hover:bg-muted/80"
            >
              <ExternalLink className="size-3" />
              Ver Perfil
            </a>
          )}
          {lead.profileUrls &&
            Object.entries(lead.profileUrls)
              .filter(([, url]) => isSafeUrl(url))
              .map(([platform, url]) => (
                <a
                  key={platform}
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-md bg-muted px-2.5 py-1 text-xs font-medium transition-colors hover:bg-muted/80"
                >
                  <ExternalLink className="size-3" />
                  {platform}
                </a>
              ))}
        </div>
      </CardContent>
    </Card>
  );
}
