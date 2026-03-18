'use client';

import { Instagram, Linkedin } from 'lucide-react';

interface SourceBreakdownProps {
  bySource: Record<string, number>;
}

export function SourceBreakdown({ bySource }: SourceBreakdownProps) {
  const instagram = bySource.instagram ?? 0;
  const linkedin = bySource.linkedin ?? 0;
  const total = instagram + linkedin;

  return (
    <div className="space-y-3">
      <h3 className="text-sm font-medium">Breakdown por Fonte</h3>
      <div className="space-y-4">
        <div className="flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-lg bg-pink-500/10">
            <Instagram className="size-5 text-pink-500" />
          </div>
          <div className="flex-1">
            <div className="flex items-baseline justify-between">
              <span className="text-sm font-medium">Instagram</span>
              <span className="font-mono text-lg font-bold">{instagram}</span>
            </div>
            {total > 0 && (
              <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full rounded-full bg-pink-500 transition-all"
                  style={{ width: `${(instagram / total) * 100}%` }}
                />
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-lg bg-blue-600/10">
            <Linkedin className="size-5 text-blue-600" />
          </div>
          <div className="flex-1">
            <div className="flex items-baseline justify-between">
              <span className="text-sm font-medium">LinkedIn</span>
              <span className="font-mono text-lg font-bold">{linkedin}</span>
            </div>
            {total > 0 && (
              <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full rounded-full bg-blue-600 transition-all"
                  style={{ width: `${(linkedin / total) * 100}%` }}
                />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
