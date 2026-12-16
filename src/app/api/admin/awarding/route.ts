import { NextResponse } from 'next/server';
import { isValidPasscode } from '@/lib/auth';
import { getStaffList } from '@/lib/db';
import {
  buildAwardingSummary,
  getAwardingSettings,
  getAwardingVotes,
  resetVoterVotes,
  setAwardingOpen,
} from '@/lib/awarding';

function checkAuth(request: Request): boolean {
  const authHeader = request.headers.get('Authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return false;
  }
  const token = authHeader.split(' ')[1];
  return isValidPasscode(token);
}

export async function GET(request: Request) {
  if (!checkAuth(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const [{ isOpen, updatedAt }, staffList, votes] = await Promise.all([
      getAwardingSettings(),
      getStaffList(),
      getAwardingVotes(),
    ]);

    const summaryData = buildAwardingSummary(staffList, votes);

    return NextResponse.json({
      isOpen,
      updatedAt: updatedAt ?? null,
      ...summaryData,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Gagal memuat data Awarding.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  if (!checkAuth(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { isOpen } = body as { isOpen?: unknown };

    if (typeof isOpen !== 'boolean') {
      return NextResponse.json(
        { error: 'Parameter isOpen (boolean) wajib disertakan.' },
        { status: 400 }
      );
    }

    await setAwardingOpen(isOpen);
    return NextResponse.json({ success: true, isOpen });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Gagal mengubah status voting.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  if (!checkAuth(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(request.url);
    const voterId = searchParams.get('voterId');

    if (!voterId) {
      return NextResponse.json({ error: 'Parameter voterId wajib disertakan.' }, { status: 400 });
    }

    await resetVoterVotes(voterId);
    return NextResponse.json({ success: true });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Gagal mereset suara pemilih.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
