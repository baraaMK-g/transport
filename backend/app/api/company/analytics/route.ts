import { prisma } from '@/lib/prisma';
import { NextResponse } from 'next/server';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const companyId = Number(searchParams.get('companyId'));

    if (!companyId) {
      return NextResponse.json({ success: false, error: "معرف الشركة مطلوب" }, { status: 400 });
    }

    const from = new Date(searchParams.get('from') || '2026-01-01T00:00:00.000Z');
    const to = new Date(searchParams.get('to') || '2026-12-31T23:59:59.999Z');

    const dateFilter = { gte: from, lte: to };

    const tripsCount = await prisma.trip.count({
      where: {
        companyId,
        departureDate: dateFilter
      }
    });

    const passengersCount = await prisma.booking.count({
      where: {
        trip: { companyId },
        createdAt: dateFilter,
        status: 'CONFIRMED'
      }
    });

    const tripsData = await prisma.trip.findMany({
      where: {
        companyId,
        departureDate: dateFilter
      },
      select: {
        availableSeats: true,
        vehicle: { select: { capacity: true } },
        _count: { select: { bookings: true } }
      }
    });

    let totalCapacity = 0;
    let totalBookedSeats = 0;

    tripsData.forEach(t => {
      totalCapacity += t.vehicle?.capacity || 0;
      const booked = (t.vehicle?.capacity || 0) - t.availableSeats;
      totalBookedSeats += booked > 0 ? booked : 0;
    });

    const occupancyRate = totalCapacity > 0 ? Math.round((totalBookedSeats / totalCapacity) * 100) : 0;

    const peakTimesRaw = await prisma.trip.findMany({
      where: {
        companyId,
        departureDate: dateFilter
      },
      select: {
        departureTime: true,
        bookings: {
          where: { createdAt: dateFilter }
        }
      }
    });

    const peakTimesMap: Record<string, number> = {};
    peakTimesRaw.forEach(trip => {
      const time = trip.departureTime;
      const bookingsCount = trip.bookings.length;
      peakTimesMap[time] = (peakTimesMap[time] || 0) + bookingsCount;
    });

    const peakTimes = Object.keys(peakTimesMap).map(time => ({
      time,
      bookingsCount: peakTimesMap[time]
    }));

    const routesData = await prisma.trip.findMany({
      where: {
        companyId,
        departureDate: dateFilter
      },
      include: {
        route: {
          include: {
            origin: true,
            destination: true
          }
        },
        _count: { select: { bookings: true } }
      }
    });

    const routesMap: Record<string, number> = {};
    routesData.forEach(trip => {
      if (trip.route) {
        const routeName = `${trip.route.origin.name} > ${trip.route.destination.name}`;
        routesMap[routeName] = (routesMap[routeName] || 0) + trip._count.bookings;
      }
    });

    const topRoutes = Object.keys(routesMap)
      .map(name => ({ name, bookingsCount: routesMap[name] }))
      .sort((a, b) => b.bookingsCount - a.bookingsCount)
      .slice(0, 4);

    const bookingsEvolutionRaw = await prisma.booking.findMany({
      where: {
        trip: { companyId },
        createdAt: dateFilter,
        status: 'CONFIRMED'
      },
      select: { createdAt: true }
    });

    const evolutionMap: Record<string, number> = {};
    bookingsEvolutionRaw.forEach(b => {
      const month = b.createdAt.toISOString().substring(0, 7);
      evolutionMap[month] = (evolutionMap[month] || 0) + 1;
    });

    const bookingEvolution = Object.keys(evolutionMap)
      .map(month => ({ month, count: evolutionMap[month] }))
      .sort((a, b) => a.month.localeCompare(b.month));

    return NextResponse.json({
      success: true,
      data: {
        tripsCount,
        passengersCount,
        occupancyRate,
        peakTimes,
        topRoutes,
        bookingEvolution
      }
    });
  } catch (error) {
    console.error("STATS_API_ERROR:", error);
    return NextResponse.json({ success: false, error: "خطأ في جلب بيانات الإحصائيات المتقدمة" }, { status: 500 });
  }
}
