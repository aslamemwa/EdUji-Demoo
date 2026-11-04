'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { api } from '@/lib/api-client';
import { getErrorMessage } from '@/lib/utils';
import { TeacherLayout } from '@/components/layout/teacher-layout';
import { QuestionForm } from '@/components/question-form';
import { ErrorState, LoadingState, PageHeader } from '@/components/ui/states';
import type { Question, QuestionPayload, Subject } from '@/types';

function BuatSoalContent() {
  const router = useRouter();
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadSubjects = () => {
    setIsLoading(true);
    setError(null);
    api
      .get<Subject[]>('/subjects')
      .then((res) => setSubjects(res?.data ?? []))
      .catch((err) => setError(getErrorMessage(err, 'Gagal memuat mata pelajaran.')))
      .finally(() => setIsLoading(false));
  };

  useEffect(loadSubjects, []);

  const handleSubmit = async (payload: QuestionPayload) => {
    const res = await api.post<Question>('/questions', payload);
    const id = res?.data?.id;
    router.push(id ? `/bank-soal/${id}?created=1` : '/bank-soal');
  };

  return (
    <>
      <PageHeader
        code="W07"
        title="Buat Soal"
        description="Formulir dan model data yang sama digunakan dari Bank Soal dan Wadah Ujian"
        actions={
          <Link href="/bank-soal" className="btn secondary">
            <ArrowLeft className="h-4 w-4" /> Kembali ke Bank Soal
          </Link>
        }
      />
      {error ? (
        <ErrorState message={error} onRetry={loadSubjects} />
      ) : isLoading ? (
        <LoadingState rows={6} />
      ) : (
        <QuestionForm subjects={subjects} submitLabel="Simpan Soal" onSubmit={handleSubmit} onCancel={() => router.push('/bank-soal')} />
      )}
    </>
  );
}

export default function BuatSoalPage() {
  return (
    <TeacherLayout>
      <BuatSoalContent />
    </TeacherLayout>
  );
}
