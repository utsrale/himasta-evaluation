import { supabase } from './supabase';
import type { Staff } from './db';

export const AWARDING_SETTING_ID = 'farewell_2026';

export interface AwardingCategory {
  id: string;
  number: number;
  title: string;
  description?: string;
}

export const AWARDING_CATEGORIES: AwardingCategory[] = [
  {
    id: 'duta_stiker',
    number: 1,
    title: 'Duta Stiker Nasional',
    description: 'paling aktif meramaikan grup dengan stiker.',
  },
  {
    id: 'multitalenta',
    number: 2,
    title: 'Si Paling Multitalenta',
    description: 'divisinya satu, jobdesknya satu organisasi.',
  },
  {
    id: 'mood_booster',
    number: 3,
    title: 'Mood Booster Organisasi',
    description: 'kehadirannya bikin suasana lebih hidup.',
  },
  {
    id: 'lowkey',
    number: 4,
    title: 'Si Paling Lowkey',
    description: 'pendiam, tetapi ternyata banyak kontribusinya.',
  },
  {
    id: 'the_therapist',
    number: 5,
    title: 'The Therapist',
    description: 'tempat curhat satu kepengurusan.',
  },
  {
    id: 'everywhere',
    number: 6,
    title: 'Si Paling Everywhere',
    description: 'kenal semua orang dan ada di mana-mana.',
  },
  {
    id: 'lima_menit_lagi',
    number: 7,
    title: 'Manusia 5 Menit Lagi',
    description: 'paling sering bilang OTW, padahal masih di kos.',
  },
  {
    id: 'last_minute_hero',
    number: 8,
    title: 'Si Paling Last Minute Hero',
    description: 'baru muncul di detik-detik terakhir, tapi menyelamatkan keadaan.',
  },
  {
    id: 'terserah',
    number: 9,
    title: 'Paling Sering Bilang "Terserah"',
  },
  {
    id: 'salah_paham',
    number: 10,
    title: 'Duta Salah Paham',
    description: 'sering punya interpretasi sendiri.',
  },
];

export interface AwardingVote {
  id: string;
  voterId: string;
  categoryId: string;
  nomineeId: string;
  createdAt: string;
}

export interface AwardingCandidateResult {
  staffId: string;
  name: string;
  department: string;
  jabatan: string;
  votes: number;
  percentage: number;
  rank: number;
}

export interface AwardingCategoryResult {
  category: AwardingCategory;
  totalVotes: number;
  isTie: boolean;
  winners: AwardingCandidateResult[];
  top3: AwardingCandidateResult[];
  allCandidates: AwardingCandidateResult[];
}

export interface VoterProgressItem {
  id: string;
  name: string;
  department: string;
  jabatan: string;
  hasVoted: boolean;
  votedAt: string | null;
}

export interface AwardingSummaryResponse {
  summary: {
    totalStaff: number;
    votedCount: number;
    remainingCount: number;
    participationRate: number;
  };
  categories: AwardingCategoryResult[];
  voterProgress: VoterProgressItem[];
}

function formatTableError(error: { code?: string; message?: string }, tableName: string): Error {
  if (
    error.code === '42P01' ||
    error.code === 'PGRST205' ||
    error.message?.toLowerCase().includes('does not exist') ||
    error.message?.toLowerCase().includes('could not find the table')
  ) {
    return new Error(
      `Tabel "${tableName}" belum tersedia di Supabase. Jalankan scripts/setup-awarding.sql di Supabase SQL Editor terlebih dahulu.`
    );
  }
  return new Error(error.message || `Gagal mengakses tabel ${tableName}.`);
}

export async function getAwardingSettings(): Promise<{ isOpen: boolean; updatedAt?: string }> {
  const { data, error } = await supabase
    .from('awarding_settings')
    .select('id, "isOpen", "updatedAt"')
    .eq('id', AWARDING_SETTING_ID)
    .maybeSingle();

  if (error) {
    throw formatTableError(error, 'awarding_settings');
  }

  if (!data) {
    return { isOpen: true };
  }

  return {
    isOpen: Boolean(data.isOpen),
    updatedAt: data.updatedAt ?? undefined,
  };
}

export async function setAwardingOpen(isOpen: boolean): Promise<void> {
  const { error } = await supabase.from('awarding_settings').upsert(
    {
      id: AWARDING_SETTING_ID,
      isOpen,
      updatedAt: new Date().toISOString(),
    },
    { onConflict: 'id' }
  );

  if (error) {
    throw formatTableError(error, 'awarding_settings');
  }
}

export async function getAwardingVotes(): Promise<AwardingVote[]> {
  let allVotes: AwardingVote[] = [];
  let page = 0;
  const pageSize = 1000;

  while (true) {
    const { data, error } = await supabase
      .from('awarding_votes')
      .select('id, "voterId", "categoryId", "nomineeId", "createdAt"')
      .order('createdAt', { ascending: true })
      .range(page * pageSize, (page + 1) * pageSize - 1);

    if (error) {
      throw formatTableError(error, 'awarding_votes');
    }

    if (!data || data.length === 0) break;
    allVotes = allVotes.concat(data as AwardingVote[]);
    if (data.length < pageSize) break;
    page++;
  }

  return allVotes;
}

export async function getVoterSubmission(
  voterId: string
): Promise<{ hasVoted: boolean; votedAt: string | null }> {
  const { data, error } = await supabase
    .from('awarding_votes')
    .select('id, "createdAt"')
    .eq('voterId', voterId)
    .order('createdAt', { ascending: true })
    .limit(1);

  if (error) {
    throw formatTableError(error, 'awarding_votes');
  }

  if (!data || data.length === 0) {
    return { hasVoted: false, votedAt: null };
  }

  return {
    hasVoted: true,
    votedAt: (data[0] as { createdAt?: string }).createdAt ?? null,
  };
}

export async function submitAwardingVotes(
  voterId: string,
  votes: { categoryId: string; nomineeId: string }[]
): Promise<{ votedAt: string }> {
  const votedAt = new Date().toISOString();
  const rows = votes.map((v, idx) => ({
    id: `awv_${Date.now().toString(36)}_${idx}_${Math.random().toString(36).substring(2, 8)}`,
    voterId,
    categoryId: v.categoryId,
    nomineeId: v.nomineeId,
    createdAt: votedAt,
  }));

  const { error } = await supabase.from('awarding_votes').insert(rows);

  if (error) {
    throw formatTableError(error, 'awarding_votes');
  }

  return { votedAt };
}

export async function resetVoterVotes(voterId: string): Promise<void> {
  const { error } = await supabase.from('awarding_votes').delete().eq('voterId', voterId);

  if (error) {
    throw formatTableError(error, 'awarding_votes');
  }
}

export function buildAwardingSummary(
  staffList: Staff[],
  votes: AwardingVote[]
): AwardingSummaryResponse {
  const eligibleStaff = staffList.filter((s) => s.role === 'staff');
  const staffMap = new Map<string, Staff>(eligibleStaff.map((s) => [s.id, s]));

  // Track voter participation strictly without exposing nominee choices
  const voterTimestampMap = new Map<string, string>();
  for (const vote of votes) {
    if (!staffMap.has(vote.voterId)) continue;
    if (!voterTimestampMap.has(vote.voterId)) {
      voterTimestampMap.set(vote.voterId, vote.createdAt);
    }
  }

  const voterProgress: VoterProgressItem[] = [...eligibleStaff]
    .sort((a, b) => a.department.localeCompare(b.department) || a.name.localeCompare(b.name))
    .map((s) => {
      const votedAt = voterTimestampMap.get(s.id) ?? null;
      return {
        id: s.id,
        name: s.name,
        department: s.department,
        jabatan: s.jabatan,
        hasVoted: votedAt !== null,
        votedAt,
      };
    });

  const totalStaff = eligibleStaff.length;
  const votedCount = voterProgress.filter((v) => v.hasVoted).length;
  const remainingCount = Math.max(0, totalStaff - votedCount);
  const participationRate =
    totalStaff > 0 ? Math.round((votedCount / totalStaff) * 1000) / 10 : 0;

  const categories: AwardingCategoryResult[] = AWARDING_CATEGORIES.map((category) => {
    const catVotes = votes.filter(
      (v) =>
        v.categoryId === category.id &&
        staffMap.has(v.voterId) &&
        staffMap.has(v.nomineeId)
    );

    const counts = new Map<string, number>();
    for (const v of catVotes) {
      counts.set(v.nomineeId, (counts.get(v.nomineeId) || 0) + 1);
    }

    const totalVotes = catVotes.length;

    const sortedEntries = Array.from(counts.entries())
      .map(([nomineeId, count]) => {
        const staff = staffMap.get(nomineeId)!;
        const percentage = totalVotes > 0 ? Math.round((count / totalVotes) * 1000) / 10 : 0;
        return {
          staffId: staff.id,
          name: staff.name,
          department: staff.department,
          jabatan: staff.jabatan,
          votes: count,
          percentage,
          rank: 0,
        };
      })
      .sort((a, b) => b.votes - a.votes || a.name.localeCompare(b.name));

    // Standard competition ranking (1, 1, 3)
    for (let i = 0; i < sortedEntries.length; i++) {
      if (i > 0 && sortedEntries[i].votes === sortedEntries[i - 1].votes) {
        sortedEntries[i].rank = sortedEntries[i - 1].rank;
      } else {
        sortedEntries[i].rank = i + 1;
      }
    }

    const winners = sortedEntries.filter((c) => c.rank === 1 && c.votes > 0);
    const isTie = winners.length > 1;
    const top3 = sortedEntries.slice(0, 3);

    return {
      category,
      totalVotes,
      isTie,
      winners,
      top3,
      allCandidates: sortedEntries,
    };
  });

  return {
    summary: {
      totalStaff,
      votedCount,
      remainingCount,
      participationRate,
    },
    categories,
    voterProgress,
  };
}
