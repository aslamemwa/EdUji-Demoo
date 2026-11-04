'use client';

import { Suspense, useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useSearchParams } from 'next/navigation';
import { ArrowLeft, Pencil } from 'lucide-react';
import { api } from '@/lib/api-client';
import { formatWita, getErrorMessage } from '@/lib/utils';
import { TeacherLayout } from '@/components/layout/teacher-layout';
import { QuestionForm } from '@/components/question-form';
import { QuestionPreview } from '@/components/question-preview';
import { Alert, ErrorState, LoadingState, PageHeader } from '@/components/ui/states';
import type { Question, QuestionPayload, Subject } from '@/types';

function DetailSoalContent() {
  const params = useParams();
  const searchParams = useSearchParams();
  const id = String(params?.id ?? '');
  const [question, setQuestion] = useState<Question | null>(null);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [notice, setNotice] = useState<string | null>(searchParams.get('created') ? 'Soal tersimpan.' : null);

  const load = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [qRes, sRes] = await Promise.all([api.get<Question>(`/questions/${id}`), api.get<Subject[]>('/subjects')]);
      setQuestion(qRes?.data ?? null);
      setSubjects(sRes?.data ?? []);
    } catch (err) {
      setError(getErrorMessage(err, 'Soal tidak ditemukan.'));
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    if (id) load();
  }, [id, load]);

  const handleUpdate = async (payload: QuestionPayload) => {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { subject_id, question_type, ...updateDto } = payload;
    await api.patch<Question>(`/questions/${id}`, updateDto);
    setIsEditing(false);
    setNotice('Perubahan soal tersimpan.');
    await load();
  };

  return (
    <>
      <PageHeader
        code={isEditing ? 'W07' : 'W08'}
        title={isEditing ? 'Edit Soal' : 'Pratinjau Soal'}
        description={isEditing ? 'Perbarui isi, bobot, atau kunci jawaban' : 'Simulasi keterbacaan soal seperti yang tampil pada perangkat siswa'}
        actions={
          <>
            <Link href="/bank-soal" className="btn secondary">
              <ArrowLeft className="h-4 w-4" /> Kembali ke Bank Soal
            </Link>
            {question && !isEditing && (
              <button
                type="button"
                className="btn primary"
                onClick={() => setIsEditing(true)}
              >
                <Pencil className="h-4 w-4" /> Edit Soal
              </button>
            )}
          </>
        }
      />

      {notice && <Alert variant="success" className="mb-4" onClose={() => setNotice(null)}>{notice}</Alert>}

      {error ? (
        <ErrorState message={error} onRetry={load} />
      ) : isLoading || !question ? (
        <LoadingState rows={6} />
      ) : isEditing ? (
        <QuestionForm initial={question} subjects={subjects} submitLabel="Simpan Perubahan" onSubmit={handleUpdate} onCancel={() => setIsEditing(false)} />
      ) : (
        <>
          <QuestionPreview question={question} />
          <p className="mt-4 text-xs text-slate-500">
            Dibuat oleh {question.creator_name ?? '-'} · {formatWita(question.created_at)} · Diperbarui {formatWita(question.updated_at)}
          </p>
        </>
      )}
    </>
  );
}

export default function DetailSoalPage() {
  return (
    <TeacherLayout>
      <Suspense fallback={<LoadingState rows={6} />}>
        <DetailSoalContent />
      </Suspense>
    </TeacherLayout>
  );
}
