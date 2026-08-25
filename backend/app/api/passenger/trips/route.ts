import { prisma } from '@/lib/prisma';
import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const origin = searchParams.get('origin');
  const destination = searchParams.get('destination');
  const date = searchParams.get('date');

  try {
    const trips = await prisma.trip.findMany({
      where: {
        status: 'ACTIVE',
        availableSeats: { gt: 0 },
        ...(origin && { route: { origin: { name: origin } } }),
        ...(destination && { route: { destination: { name: destination } } }),
        ...(date && {
          departureDate: {
            gte: new Date(`${date}T00:00:00Z`),
            lte: new Date(`${date}T23:59:59Z`)
          }
        }),
      },
      include: {
        route: { include: { origin: true, destination: true } },
        company: { include: { user: true } },
        vehicle: true
      },
      orderBy: { departureDate: 'asc' }
    });

    return NextResponse.json({
      success: true,
      results: trips
    }, { status: 200 });

  } catch (error) {
    return NextResponse.json({ success: false, error: "خطأ في جلب الرحلات" }, { status: 500 });
  }
}
