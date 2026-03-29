import { notFound } from 'next/navigation';
import AptitudeQuiz from '@/components/AptitudeQuiz';
import { TESTS } from '@/lib/tests';

export function generateStaticParams() {
  return TESTS.map((t) => ({ id: t.id }));
}

export default async function TestPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const test = TESTS.find((t) => t.id === id);
  if (!test) notFound();
  return (
    <main className="min-h-screen bg-gray-50 py-8">
      <AptitudeQuiz test={test} />
    </main>
  );
}
