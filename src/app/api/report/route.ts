import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export const runtime = 'nodejs';

const REASONS = new Set(['wrong-answer', 'two-answers', 'typo', 'wrong-film', 'other']);

export async function POST(request: Request) {
  let payload: { questionId?: unknown; reason?: unknown };
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: 'Bad body.' }, { status: 400 });
  }

  const questionId = typeof payload.questionId === 'string' ? payload.questionId.slice(0, 80) : '';
  const reason = typeof payload.reason === 'string' && REASONS.has(payload.reason) ? payload.reason : 'other';
  if (!questionId) {
    return NextResponse.json({ ok: false, error: 'Missing question.' }, { status: 400 });
  }

  // Signed-out reports are already kept in the local snapshot; nothing to store.
  const supabase = await createClient();
  if (!supabase) return NextResponse.json({ ok: true, stored: false });

  const { data: userData } = await supabase.auth.getUser();
  const user = userData.user;
  if (!user) return NextResponse.json({ ok: true, stored: false });

  const { error } = await supabase
    .from('question_reports')
    .upsert(
      { question_id: questionId, user_id: user.id, reason },
      { onConflict: 'question_id,user_id', ignoreDuplicates: true },
    );

  if (error) {
    // A schema without the reason column still earns the report.
    await supabase.from('question_reports').upsert(
      { question_id: questionId, user_id: user.id },
      { onConflict: 'question_id,user_id', ignoreDuplicates: true },
    );
    return NextResponse.json({ ok: true, stored: true, reason: false });
  }

  return NextResponse.json({ ok: true, stored: true, reason: true });
}
