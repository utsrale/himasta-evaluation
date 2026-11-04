import { NextResponse } from 'next/server';
import { getPeriods, addPeriod, setActivePeriod, updatePeriodStatus } from '@/lib/db';
import { isValidPasscode } from '@/lib/auth';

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
    const periods = await getPeriods();
    return NextResponse.json({ periods });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  if (!checkAuth(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  try {
    const body = await request.json();
    const { name, type, activeId, periodId, status } = body;

    // Toggle / update status of an individual period
    const targetPeriodId = periodId || activeId;
    if (targetPeriodId && status) {
      if (!['active', 'inactive'].includes(status)) {
        return NextResponse.json({ error: 'Status harus bernilai active atau inactive.' }, { status: 400 });
      }
      await updatePeriodStatus(targetPeriodId, status);
      return NextResponse.json({ success: true });
    }

    if (activeId) {
      await setActivePeriod(activeId);
      return NextResponse.json({ success: true });
    }

    if (!name || typeof name !== 'string' || name.trim() === '') {
      return NextResponse.json({ error: 'Nama periode tidak boleh kosong.' }, { status: 400 });
    }

    const validTypes = ['routine', 'pleno', 'magista_fgd', 'magista_bidang', 'magista_angkatan'];
    const periodType = validTypes.includes(type) ? type : 'routine';

    const newPeriod = await addPeriod(name.trim(), periodType);
    return NextResponse.json({ success: true, period: newPeriod });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  if (!checkAuth(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  try {
    const body = await request.json();
    const { periodId, status } = body;

    if (!periodId || !['active', 'inactive'].includes(status)) {
      return NextResponse.json({ error: 'Parameter periodId dan status (active/inactive) wajib disertakan.' }, { status: 400 });
    }

    await updatePeriodStatus(periodId, status);
    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
