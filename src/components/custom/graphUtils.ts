export type PlatformType = 'leetcode' | 'gfg' | 'atcoder' | 'cses' | 'codeforces' | 'codestudio' | 'hackerrank' | 'custom';

export interface SubmissionRecord {
  id: string;
  status: 'Solved' | 'Attempted' | 'Revisit';
  language: string;
  timeComplexity?: string;
  spaceComplexity?: string;
  submissionUrl?: string;
  notes?: string;
  submittedAt: string;
}

export interface CustomGraphProblem {
  id: string;
  title: string;
  url: string;
  addedAt: number;
  category?: string;
  platform?: PlatformType;
  notes?: string;
  difficulty?: 'Easy' | 'Medium' | 'Hard';
  tags?: string[];
  solvedOn?: string;
  revision?: boolean;
  submissions?: SubmissionRecord[];
}

export interface CustomTopicNode {
  id: string;
  name: string;
  dayLabel?: string;
  parentTopic?: string;
  description?: string;
}

export const PLATFORM_META: Record<PlatformType, { label: string; badgeClass: string }> = {
  leetcode: { label: 'LeetCode', badgeClass: 'text-[#fbbf24] border-[#fbbf24]/30 bg-[#fbbf24]/10' },
  gfg: { label: 'GFG', badgeClass: 'text-[#4ade80] border-[#4ade80]/30 bg-[#4ade80]/10' },
  atcoder: { label: 'AtCoder', badgeClass: 'text-[#38bdf8] border-[#38bdf8]/30 bg-[#38bdf8]/10' },
  cses: { label: 'CSES', badgeClass: 'text-[#a78bfa] border-[#a78bfa]/30 bg-[#a78bfa]/10' },
  codeforces: { label: 'Codeforces', badgeClass: 'text-[#60a5fa] border-[#60a5fa]/30 bg-[#60a5fa]/10' },
  codestudio: { label: 'CodeStudio', badgeClass: 'text-[#fb923c] border-[#fb923c]/30 bg-[#fb923c]/10' },
  hackerrank: { label: 'HackerRank', badgeClass: 'text-[#34d399] border-[#34d399]/30 bg-[#34d399]/10' },
  custom: { label: 'Custom', badgeClass: 'text-[var(--text-secondary)] border-[var(--border-strong)] bg-[var(--bg-surface-raised)]' },
};

function toTitleCase(slug: string): string {
  return slug
    .replace(/[-_]+/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase())
    .trim();
}

export function detectPlatformFromUrl(rawUrl: string): { platform: PlatformType; suggestedTitle: string } {
  const trimmed = rawUrl.trim();
  if (!trimmed) return { platform: 'custom', suggestedTitle: '' };

  let urlObj: URL | null = null;
  try {
    urlObj = new URL(trimmed.startsWith('http') ? trimmed : `https://${trimmed}`);
  } catch {
    return { platform: 'custom', suggestedTitle: '' };
  }

  const host = urlObj.hostname.toLowerCase();
  const segments = urlObj.pathname.split('/').filter(Boolean);

  if (host.includes('leetcode.com')) {
    const idx = segments.indexOf('problems');
    const slug = idx >= 0 && segments[idx + 1] ? segments[idx + 1] : segments[segments.length - 1] || '';
    return { platform: 'leetcode', suggestedTitle: toTitleCase(slug) };
  }

  if (host.includes('geeksforgeeks.org')) {
    const idx = segments.indexOf('problems');
    const rawSlug = idx >= 0 && segments[idx + 1] ? segments[idx + 1] : segments[0] || '';
    const cleaned = rawSlug.replace(/-\d+$/, '').replace(/\d+$/, '');
    return { platform: 'gfg', suggestedTitle: toTitleCase(cleaned || rawSlug) };
  }

  if (host.includes('atcoder.jp')) {
    const taskIdx = segments.indexOf('tasks');
    const taskId = taskIdx >= 0 && segments[taskIdx + 1] ? segments[taskIdx + 1] : segments[segments.length - 1] || '';
    const formatted = taskId ? `AtCoder ${taskId.toUpperCase().replace('_', ' ')}` : 'AtCoder Problem';
    return { platform: 'atcoder', suggestedTitle: formatted };
  }

  if (host.includes('cses.fi')) {
    const taskIdx = segments.indexOf('task');
    const taskId = taskIdx >= 0 && segments[taskIdx + 1] ? segments[taskIdx + 1] : '';
    const csesNames: Record<string, string> = {
      '1192': 'CSES 1192 - Counting Rooms',
      '1193': 'CSES 1193 - Labyrinth',
      '1194': 'CSES 1194 - Monsters',
      '1666': 'CSES 1666 - Building Roads',
      '1667': 'CSES 1667 - Message Route',
      '1669': 'CSES 1669 - Round Trip',
    };
    return {
      platform: 'cses',
      suggestedTitle: csesNames[taskId] || (taskId ? `CSES ${taskId}` : 'CSES Graph Problem'),
    };
  }

  if (host.includes('codeforces.com')) {
    const pIdx = segments.indexOf('problem');
    if (pIdx >= 0 && segments[pIdx + 1] && segments[pIdx + 2]) {
      return { platform: 'codeforces', suggestedTitle: `Codeforces ${segments[pIdx + 1]}${segments[pIdx + 2]}` };
    }
    return { platform: 'codeforces', suggestedTitle: '' };
  }

  if (host.includes('naukri.com') || host.includes('codingninjas.com')) {
    const idx = segments.indexOf('problems');
    const slug = idx >= 0 && segments[idx + 1] ? segments[idx + 1] : '';
    return { platform: 'codestudio', suggestedTitle: toTitleCase(slug) };
  }

  if (host.includes('hackerrank.com')) {
    const idx = segments.indexOf('challenges');
    const slug = idx >= 0 && segments[idx + 1] ? segments[idx + 1] : '';
    return { platform: 'hackerrank', suggestedTitle: toTitleCase(slug) };
  }

  return { platform: 'custom', suggestedTitle: '' };
}
