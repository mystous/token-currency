import { NextResponse } from 'next/server';
import { getDailyHistory } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  const history = getDailyHistory();
  return NextResponse.json({
    history,
    count: history.length,
  });
}
