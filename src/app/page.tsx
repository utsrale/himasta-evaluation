import { redirect } from 'next/navigation';
import { getAwardingSettings } from '@/lib/awarding';
import EvaluationPortal from '@/components/EvaluationPortal';

export const dynamic = 'force-dynamic';

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ mode?: string | string[] }>;
}) {
  const params = await searchParams;
  const mode = Array.isArray(params?.mode) ? params.mode[0] : params?.mode;

  if (mode !== 'eval') {
    let shouldRedirect = false;
    try {
      const { isOpen } = await getAwardingSettings();
      shouldRedirect = isOpen;
    } catch {
      shouldRedirect = false;
    }

    if (shouldRedirect) {
      redirect('/awarding');
    }
  }

  return <EvaluationPortal />;
}
