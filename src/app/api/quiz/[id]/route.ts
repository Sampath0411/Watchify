import { NextResponse } from 'next/server';
import { randomUUID } from 'node:crypto';
import { getMovie } from '@/lib/tmdb';
import { drawQuestions } from '@/lib/questions';
import { signQuizToken, verifyQuizToken } from '@/lib/quiz-token';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';

export const runtime = 'nodejs';
const COOLDOWN = 6 * 60 * 60 * 1000;
const DAILY_CAP = 30;

// One answer per encrypted token. Stops brute-forcing the correct option by replaying a question.
const answeredTokens = new Map<string, { selected: number; expiry: number }>();
function canAnswer(token: string, selected: number): boolean {
  const now = Date.now();
  for (const [key, value] of answeredTokens) if (value.expiry < now) answeredTokens.delete(key);
  const prior = answeredTokens.get(token);
  if (prior && prior.selected !== selected) return false;
  answeredTokens.set(token, { selected, expiry: now + 5 * 60 * 1000 });
  if (answeredTokens.size > 5000) answeredTokens.clear();
  return true;
}

function shuffledOptions(options: string[]) {
  return options.map((text, index) => ({ text, index })).sort(() => Math.random() - 0.5);
}

async function requireSignedIn() {
  const supabase = await createClient();
  if (!supabase) return null;
  const { data } = await supabase.auth.getUser();
  return data.user ? supabase : null;
}

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await requireSignedIn())) {
    return NextResponse.json({ error: 'Sign in required' }, { status: 401 });
  }
  const { id } = await params;
  const type = new URL(request.url).searchParams.get('type') === 'tv' ? 'tv' : 'movie';
  const movie = await getMovie(Number(id), type);
  if (!movie) return NextResponse.json({ error: 'Movie not found' }, { status: 404 });

  const exclude = (new URL(request.url).searchParams.get('exclude') ?? '').split(',').filter(Boolean);
  const questions = drawQuestions(movie, exclude);
  const attemptId = randomUUID();
  const expires = Date.now() + 5 * 60 * 1000;

  const payload = questions.map((question) => {
    const order = shuffledOptions(question.options);
    const correctPosition = order.findIndex((option) => option.index === question.correctIndex);
    return {
      id: question.id,
      difficulty: question.difficulty,
      prompt: question.prompt,
      options: order.map((option) => option.text),
      token: signQuizToken({ i: question.id, c: correctPosition, a: attemptId, e: expires }),
    };
  });

  return NextResponse.json({ attemptId, questions: payload });
}

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const tmdbId = Number(id);
  let body: { action?: string; attemptId?: string; questionId?: string; token?: string; selected?: number; answers?: { questionId: string; token: string; selected: number }[] };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  }

  if (!(await requireSignedIn())) {
    return NextResponse.json({ error: 'Sign in required' }, { status: 401 });
  }

  if (body.action === 'answer') {
    const payload = body.token ? verifyQuizToken(body.token) : null;
    if (!payload || payload.i !== body.questionId || payload.a !== body.attemptId || typeof body.selected !== 'number') {
      return NextResponse.json({ error: 'Expired or invalid question' }, { status: 400 });
    }
    if (!body.token || !canAnswer(body.token, body.selected)) {
      return NextResponse.json({ error: 'This question was already answered' }, { status: 409 });
    }
    return NextResponse.json({ correctIndex: payload.c, correct: payload.c === body.selected });
  }

  if (body.action === 'finish') {
    const answers = body.answers ?? [];
    let score = 0;
    for (const answer of answers) {
      const payload = verifyQuizToken(answer.token);
      if (!payload || payload.i !== answer.questionId || payload.a !== body.attemptId) {
        return NextResponse.json({ error: 'Expired or invalid question' }, { status: 400 });
      }
      if (payload.c === answer.selected) score += 1;
    }
    const passed = score >= 2;

    const supabase = await createClient();
    if (supabase) {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        // Writes that decide a verified badge go through the service role when it is
        // configured, so a browser can never award itself a pass.
        const writer = createAdminClient() ?? supabase;
        const { data: recent } = await writer
          .from('quiz_attempts')
          .select('passed, created_at')
          .eq('user_id', user.id)
          .eq('tmdb_id', tmdbId)
          .order('created_at', { ascending: false })
          .limit(1);
        if (recent?.[0] && !recent[0].passed) {
          const until = new Date(recent[0].created_at).getTime() + COOLDOWN;
          if (until > Date.now()) return NextResponse.json({ error: 'Cooldown active', until }, { status: 429 });
        }

        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const { count } = await writer
          .from('quiz_attempts')
          .select('id', { count: 'exact', head: true })
          .eq('user_id', user.id)
          .gte('created_at', today.toISOString());
        if ((count ?? 0) >= DAILY_CAP) return NextResponse.json({ error: 'Daily attempt limit reached' }, { status: 429 });

        await writer.from('quiz_attempts').insert({
          id: body.attemptId,
          user_id: user.id,
          tmdb_id: tmdbId,
          question_ids: answers.map((answer) => answer.questionId),
          score,
          passed,
        });
        if (passed) await writer.rpc('verify_movie', { p_tmdb_id: tmdbId });
      }
    }

    return NextResponse.json({ score, passed });
  }

  return NextResponse.json({ error: 'Unknown action' }, { status: 400 });
}
