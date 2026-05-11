import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

/**
 * In-memory claims store.
 * In production this would persist to a database.
 */
const claimsStore: Record<string, unknown>[] = [];

/**
 * GET /api/claims — list claims for the authenticated user
 */
export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const userClaims = claimsStore.filter((c) => c.userEmail === session.user?.email);
  return NextResponse.json(userClaims);
}

/**
 * POST /api/claims — submit a new claim (all business logic runs server-side)
 */
export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = await req.json();

  if (!body.type || !body.description || body.amount == null) {
    return NextResponse.json({ error: 'type, description and amount are required' }, { status: 400 });
  }

  const claim = {
    id: crypto.randomUUID(),
    type: body.type,
    description: body.description,
    amount: Number(body.amount),
    userEmail: session.user?.email,
    status: 'pending',
    submittedAt: new Date().toISOString(),
  };

  claimsStore.unshift(claim);
  return NextResponse.json(claim, { status: 201 });
}
