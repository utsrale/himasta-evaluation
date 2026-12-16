import { NextResponse } from 'next/server';
import { getStaffList } from '@/lib/db';
import {
  AWARDING_CATEGORIES,
  getAwardingSettings,
  getVoterSubmission,
  submitAwardingVotes,
} from '@/lib/awarding';

interface VoteInput {
  categoryId: string;
  nomineeId: string;
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { voterId, votes } = body as { voterId?: string; votes?: VoteInput[] };

    if (!voterId || !Array.isArray(votes)) {
      return NextResponse.json(
        { error: 'Data pemilih dan daftar pilihan tidak valid.' },
        { status: 400 }
      );
    }

    const { isOpen } = await getAwardingSettings();
    if (!isOpen) {
      return NextResponse.json(
        { error: 'Voting Farewell Awarding saat ini sedang ditutup.' },
        { status: 403 }
      );
    }

    const staffList = await getStaffList();
    const voter = staffList.find((s) => s.id === voterId);

    if (!voter) {
      return NextResponse.json({ error: 'Data pemilih tidak ditemukan.' }, { status: 404 });
    }

    if (voter.role === 'pht' || voter.role === 'director_vice') {
      return NextResponse.json(
        { error: 'PHT dan BPH tidak dapat memberikan suara pada Farewell Awarding.' },
        { status: 403 }
      );
    }

    if (voter.role !== 'staff') {
      return NextResponse.json(
        { error: 'Hanya Staff HIMASTA 2026 yang dapat memberikan suara.' },
        { status: 403 }
      );
    }

    const { hasVoted } = await getVoterSubmission(voter.id);
    if (hasVoted) {
      return NextResponse.json(
        { error: 'Anda sudah mengirimkan suara. Pilihan bersifat final dan tidak dapat diubah.' },
        { status: 409 }
      );
    }

    const expectedCategoryIds = new Set(AWARDING_CATEGORIES.map((c) => c.id));
    if (votes.length !== AWARDING_CATEGORIES.length) {
      return NextResponse.json(
        { error: `Harap lengkapi seluruh ${AWARDING_CATEGORIES.length} kategori nominasi.` },
        { status: 400 }
      );
    }

    const seenCategories = new Set<string>();
    const seenNominees = new Set<string>();
    const eligibleStaffMap = new Map(
      staffList.filter((s) => s.role === 'staff').map((s) => [s.id, s])
    );

    for (const item of votes) {
      if (!item || typeof item.categoryId !== 'string' || typeof item.nomineeId !== 'string') {
        return NextResponse.json({ error: 'Format pilihan suara tidak valid.' }, { status: 400 });
      }
      if (!expectedCategoryIds.has(item.categoryId)) {
        return NextResponse.json({ error: `Kategori tidak dikenali: ${item.categoryId}` }, { status: 400 });
      }
      if (seenCategories.has(item.categoryId)) {
        return NextResponse.json({ error: 'Terdapat kategori yang terduplikasi.' }, { status: 400 });
      }
      seenCategories.add(item.categoryId);

      if (item.nomineeId === voter.id) {
        return NextResponse.json({ error: 'Tidak diperbolehkan memilih diri sendiri.' }, { status: 400 });
      }
      if (!eligibleStaffMap.has(item.nomineeId)) {
        return NextResponse.json(
          { error: 'Kandidat yang dipilih harus merupakan Staff HIMASTA 2026.' },
          { status: 400 }
        );
      }
      if (seenNominees.has(item.nomineeId)) {
        return NextResponse.json(
          { error: 'Setiap kategori harus memilih staff yang berbeda.' },
          { status: 400 }
        );
      }
      seenNominees.add(item.nomineeId);
    }

    if (seenCategories.size !== AWARDING_CATEGORIES.length) {
      return NextResponse.json(
        { error: 'Semua 10 kategori nominasi harus terisi.' },
        { status: 400 }
      );
    }

    const { votedAt } = await submitAwardingVotes(voter.id, votes);
    return NextResponse.json({ success: true, votedAt });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Gagal menyimpan suara.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
