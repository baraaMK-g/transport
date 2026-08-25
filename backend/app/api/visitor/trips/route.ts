import { prisma } from '@/lib/prisma';
import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const origin = searchParams.get('origin') || searchParams.get('from');
    const destination = searchParams.get('destination') || searchParams.get('to');
    const date = searchParams.get('date');

    const trips = await prisma.trip.findMany({
      where: {
        status: 'ACTIVE',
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
        route: {
          include: {
            origin: true,
            destination: true
          }
        },
        company: {
          include: {
            user: true
          }
        },
        vehicle: true
      },
      orderBy: { departureDate: 'asc' }
    });

    return NextResponse.json({ success: true, results: trips }, { status: 200 });
  } catch (error) {
    console.error("TRIPS_FETCH_ERROR:", error);
    return NextResponse.json({ success: false, error: "خطأ في جلب الرحلات" }, { status: 500 });
  }
}