import { isValidPasscode } from '@/lib/auth';
import { getStaffList } from '@/lib/db';
import { buildAwardingSummary, getAwardingVotes } from '@/lib/awarding';
import * as XLSX from 'xlsx';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const token = searchParams.get('token');

    if (!token || !isValidPasscode(token)) {
      return new Response('Unauthorized', { status: 401 });
    }

    const [staffList, votes] = await Promise.all([getStaffList(), getAwardingVotes()]);
    const { categories, voterProgress } = buildAwardingSummary(staffList, votes);

    // Sheet 1: Ringkasan Pemenang
    const summaryRows = categories.map((cat) => {
      const runnerUp2 = cat.allCandidates.find((c) => c.rank === 2) || cat.allCandidates[1];
      const runnerUp3 = cat.allCandidates.find((c) => c.rank === 3) || cat.allCandidates[2];

      return {
        No: cat.category.number,
        Kategori: cat.category.title,
        Deskripsi: cat.category.description || '-',
        'Pemenang (Juara 1)':
          cat.winners.length > 0 ? cat.winners.map((w) => w.name).join(' & ') : '-',
        'Departemen Pemenang':
          cat.winners.length > 0 ? cat.winners.map((w) => w.department).join(' / ') : '-',
        'Suara Juara 1': cat.winners.length > 0 ? cat.winners[0].votes : 0,
        Persentase: cat.winners.length > 0 ? `${cat.winners[0].percentage}%` : '0%',
        Status:
          cat.winners.length === 0
            ? 'Belum Ada Suara'
            : cat.isTie
            ? 'Seri (Tie)'
            : 'Pemenang',
        'Runner-Up 2': runnerUp2 ? `${runnerUp2.name} (${runnerUp2.votes} suara)` : '-',
        'Runner-Up 3': runnerUp3 ? `${runnerUp3.name} (${runnerUp3.votes} suara)` : '-',
      };
    });

    // Sheet 2: Rincian Suara
    const detailRows: Record<string, string | number>[] = [];
    for (const cat of categories) {
      if (cat.allCandidates.length === 0) {
        detailRows.push({
          'No Kategori': cat.category.number,
          Kategori: cat.category.title,
          Rank: '-',
          'Nama Staff': '-',
          Departemen: '-',
          'Jumlah Suara': 0,
          Persentase: '0%',
        });
      } else {
        for (const candidate of cat.allCandidates) {
          detailRows.push({
            'No Kategori': cat.category.number,
            Kategori: cat.category.title,
            Rank: candidate.rank,
            'Nama Staff': candidate.name,
            Departemen: candidate.department,
            'Jumlah Suara': candidate.votes,
            Persentase: `${candidate.percentage}%`,
          });
        }
      }
    }

    // Sheet 3: Progres Pemilih (Strictly without vote choices)
    const progressRows = voterProgress.map((v, idx) => ({
      No: idx + 1,
      'Nama Staff': v.name,
      Departemen: v.department,
      Jabatan: v.jabatan,
      Status: v.hasVoted ? 'Sudah Memilih' : 'Belum Memilih',
      'Waktu Submit': v.votedAt ? new Date(v.votedAt).toLocaleString('id-ID') : '-',
    }));

    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(summaryRows), 'Ringkasan Pemenang');
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(detailRows), 'Rincian Suara');
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(progressRows), 'Progres Pemilih');

    const fileBuffer = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });

    return new Response(fileBuffer, {
      status: 200,
      headers: {
        'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'Content-Disposition':
          'attachment; filename="Rekap_Farewell_Awarding_HIMASTA_2026.xlsx"',
      },
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Gagal mengekspor file Awarding.';
    return new Response(message, { status: 500 });
  }
}
