import { NextResponse } from 'next/server';
import { getStaffList, Staff } from '@/lib/db';
import {
  AWARDING_CATEGORIES,
  getAwardingSettings,
  getVoterSubmission,
} from '@/lib/awarding';

function toPublicPerson(s: Staff) {
  return {
    id: s.id,
    name: s.name,
    jabatan: s.jabatan,
    department: s.department,
    role: s.role,
  };
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const email = searchParams.get('email');

    const { isOpen } = await getAwardingSettings();

    if (!email) {
      return NextResponse.json({
        isOpen,
        categories: AWARDING_CATEGORIES,
      });
    }

    const staffList = await getStaffList();
    const normalizedEmail = email.trim().toLowerCase();
    const voter = staffList.find((s) => s.email.trim().toLowerCase() === normalizedEmail);

    if (!voter) {
      return NextResponse.json(
        { error: 'Email SSO tidak ditemukan dalam daftar pengurus HIMASTA 2026.' },
        { status: 404 }
      );
    }

    // PHT & BPH (director_vice) can log in as observers, but cannot vote
    if (voter.role === 'pht' || voter.role === 'director_vice') {
      return NextResponse.json({
        isOpen,
        voter: toPublicPerson(voter),
        canVote: false,
        hasVoted: false,
        votedAt: null,
        categories: AWARDING_CATEGORIES,
        nominees: [],
      });
    }

    if (voter.role !== 'staff') {
      return NextResponse.json(
        { error: 'Akun ini tidak memiliki akses ke halaman Farewell Awarding.' },
        { status: 403 }
      );
    }

    const { hasVoted, votedAt } = await getVoterSubmission(voter.id);

    const nominees = staffList
      .filter((s) => s.role === 'staff' && s.id !== voter.id)
      .sort((a, b) => a.name.localeCompare(b.name))
      .map(toPublicPerson);

    return NextResponse.json({
      isOpen,
      voter: toPublicPerson(voter),
      canVote: true,
      hasVoted,
      votedAt,
      categories: AWARDING_CATEGORIES,
      nominees,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Server error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
