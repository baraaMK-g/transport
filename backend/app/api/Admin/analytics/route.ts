import { prisma } from '@/lib/prisma';
import { NextResponse } from 'next/server';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const filterDateParam = searchParams.get('date');
    const filterType = searchParams.get('filter') || 'monthly'; // daily | monthly | yearly

    const now = new Date();
    let startRange = new Date('2026-01-01T00:00:00.000Z');
    let endRange = new Date('2026-12-31T23:59:59.999Z');

    if (filterDateParam) {
      startRange = new Date(`${filterDateParam}T00:00:00.000Z`);
      endRange = new Date(`${filterDateParam}T23:59:59.999Z`);
    } else {
      if (filterType === 'daily') {
        startRange = new Date(now.setHours(0, 0, 0, 0));
        endRange = new Date(now.setHours(23, 59, 59, 999));
      } else if (filterType === 'monthly') {
        const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
        const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);
        startRange = startOfMonth;
        endRange = endOfMonth;
      } else if (filterType === 'yearly') {
        const startOfYear = new Date(now.getFullYear(), 0, 1);
        const endOfYear = new Date(now.getFullYear(), 11, 31, 23, 59, 59, 999);
        startRange = startOfYear;
        endRange = endOfYear;
      }
    }

    const activeCompanies = await prisma.user.count({
      where: { role: 'TRANSPORT_COMPANY', status: 'ACTIVE' }
    });

    const registeredPassengers = await prisma.user.count({
      where: { role: 'PASSENGER', status: 'ACTIVE' }
    });

    const totalTripsFiltered = await prisma.trip.findMany({
      where: { departureDate: { gte: startRange, lte: endRange } }
    });

    const totalTrips = totalTripsFiltered.length;
    const activeTrips = totalTripsFiltered.filter(t => t.status === 'ACTIVE').length;
    const activeTripsPercent = totalTrips > 0 ? Math.round((activeTrips / totalTrips) * 100) : 0;

    const allTripsWithBookings = await prisma.trip.findMany({
      where: { departureDate: { gte: startRange, lte: endRange } },
      include: { bookings: { select: { seatsCount: true } }, vehicle: { select: { capacity: true } } }
    });

    let occupiedSeats = 0;
    let availableSeatsSum = 0;
    let unavailableSeats = 0;

    allTripsWithBookings.forEach(t => {
      const cap = t.vehicle?.capacity || 0;
      const occupied = t.bookings.reduce((sum, b) => sum + b.seatsCount, 0);
      const bookedSeats = cap - t.availableSeats;
      occupiedSeats += occupied;
      availableSeatsSum += t.availableSeats;
      unavailableSeats += (cap - bookedSeats - t.availableSeats);
    });

    const topCompanies = await prisma.companyProfile.findMany({
      include: { user: { select: { fullName: true } }, _count: { select: { trips: true } } },
      orderBy: { trips: { _count: 'desc' } },
      take: 4
    });

    const topProvinces = await prisma.province.findMany({
      include: {
        startRoutes: { include: { trips: { select: { id: true }, where: { departureDate: { gte: startRange, lte: endRange } } } } }
      }
    });

    const provinceTripCounts = topProvinces.map(p => ({
      name: p.name,
      tripCount: p.startRoutes.reduce((sum, r) => sum + r.trips.length, 0)
    })).sort((a, b) => b.tripCount - a.tripCount).slice(0, 4);

    const tripsByWeekday = await prisma.trip.findMany({
      where: { departureDate: { gte: startRange, lte: endRange } },
      select: { departureDate: true }
    });

    const daysArabic = ["الأحد", "الإثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];
    const weekCounts: Record<string, number> = { "السبت": 0, "الأحد": 0, "الإثنين": 0, "الثلاثاء": 0, "الأربعاء": 0, "الخميس": 0, "الجمعة": 0 };

    tripsByWeekday.forEach(t => {
      const dayName = daysArabic[t.departureDate.getDay()];
      weekCounts[dayName] = (weekCounts[dayName] || 0) + 1;
    });

    const tripEvolution = Object.keys(weekCounts).map(day => ({ day, count: weekCounts[day] }));

    return NextResponse.json({
      success: true,
      data: {
        activeCompanies,
        registeredPassengers,
        activeTripsPercent,
        activeTrips,
        totalTrips,
        seatsPie: {
          occupied: occupiedSeats,
          available: availableSeatsSum,
          unavailable: unavailableSeats
        },
        topCompanies: topCompanies.map(c => ({
          name: c.user.fullName,
          tripsCount: c._count.trips
        })),
        topProvinces: provinceTripCounts,
        tripEvolution
      }
    });
  } catch (error) {
    console.error("ANALYTICS Error:", error);
    return NextResponse.json({ success: false, error: "فشل إنشاء لوحة الإحصائيات" }, { status: 500 });
  }
}