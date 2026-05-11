import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

/**
 * POST /api/insurance — submit an insurance purchase / renewal application.
 * All business logic runs server-side; the client only submits the form payload.
 */
export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = await req.json();

  if (!body.productId || !body.location) {
    return NextResponse.json(
      { error: 'productId and location are required' },
      { status: 400 },
    );
  }

  // In production: persist application, trigger underwriting workflow, send confirmation email
  const application = {
    id: crypto.randomUUID(),
    productId: body.productId,
    location: body.location,
    applicantEmail: session.user?.email,
    applicantName: session.user?.name,
    status: 'pending_review',
    submittedAt: new Date().toISOString(),
  };

  return NextResponse.json(application, { status: 201 });
}
