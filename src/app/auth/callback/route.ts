import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get('code');
  const tokenHash = searchParams.get('token_hash');
  const type = searchParams.get('type');
  // Only same-site relative paths are allowed back through the callback.
  const rawNext = searchParams.get('next') ?? '/me';
  const next = rawNext.startsWith('/') && !rawNext.startsWith('//') ? rawNext : '/me';
  const supabase = await createClient();

  if (!supabase) {
    return NextResponse.redirect(`${origin}/login?error=${encodeURIComponent('Supabase is not configured on this deployment.')}`);
  }

  try {
    if (code) {
      const { error } = await supabase.auth.exchangeCodeForSession(code);
      if (!error) return NextResponse.redirect(`${origin}${next}`);
      throw error;
    }
    if (tokenHash && type) {
      const { error } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type: type as 'magiclink' | 'email' | 'invite' | 'signup' | 'recovery' });
      if (!error) return NextResponse.redirect(`${origin}${next}`);
      throw error;
    }
    throw new Error('The sign-in link is missing its code. Open the link from the same browser you used to request it.');
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Sign-in failed.';
    console.error('[auth/callback]', message);
    return NextResponse.redirect(`${origin}/login?error=${encodeURIComponent(message)}`);
  }
}
