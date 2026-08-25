import { prisma } from '@/lib/prisma';
import { NextResponse } from 'next/server';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const statusFilter = searchParams.get('status');
    const dateParam = searchParams.get('date');
    const filterType = searchParams.get('filter') || 'monthly';

    let dateCondition: any = {};
    const now = new Date();

    if (dateParam) {
      const start = new Date(`${dateParam}T00:00:00.000Z`);
      const end = new Date(`${dateParam}T23:59:59.999Z`);
      dateCondition = { gte: start, lte: end };
    } else {
      let start: Date;
      let end: Date = new Date();

      if (filterType === 'daily') {
        start = new Date(now.setHours(0, 0, 0, 0));
        end = new Date(now.setHours(23, 59, 59, 999));
      } else if (filterType === 'weekly') {
        start = new Date();
        start.setDate(now.getDate() - 6);
        start.setHours(0, 0, 0, 0);
        end = new Date();
        end.setHours(23, 59, 59, 999);
      } else if (filterType === 'yearly') {
        start = new Date(now.getFullYear(), 0, 1);
        end = new Date(now.getFullYear(), 11, 31, 23, 59, 59, 999);
      } else {
        start = new Date(now.getFullYear(), now.getMonth(), 1);
        end = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);
      }
      dateCondition = { gte: start, lte: end };
    }

    const bookingConditions: any = { createdAt: dateCondition };
    if (statusFilter === 'CONFIRMED' || statusFilter === 'CANCELLED') {
      bookingConditions.status = statusFilter;
    }

    const bookings = await prisma.booking.findMany({
      where: bookingConditions,
      include: {
        passenger: { include: { user: { select: { fullName: true } } } },
        trip: {
          include: {
            company: { include: { user: { select: { fullName: true } } } }
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    const tableData = bookings.map(b => ({
      id: b.id,
      tripNumber: b.trip?.tripNumber || '',
      passengerName: b.passenger?.user?.fullName || 'غير محدد',
      seatsCount: b.seatsCount,
      departureDate: b.trip?.departureDate ? b.trip.departureDate.toISOString().split('T')[0] : '',
      departureTime: b.trip?.departureTime || '',
      companyName: b.trip?.company?.user?.fullName || 'غير محدد',
      status: b.status
    }));

    const allBookingsForCharts = await prisma.booking.findMany({
      where: { createdAt: dateCondition },
      include: { trip: { include: { route: { include: { origin: true, destination: true } } } } }
    });

    const routeMap: Record<string, number> = {};
    let totalSeats = 0;
    allBookingsForCharts.forEach(b => {
      if (b.trip?.route) {
        const name = `${b.trip.route.origin.name} > ${b.trip.route.destination.name}`;
        routeMap[name] = (routeMap[name] || 0) + b.seatsCount;
        totalSeats += b.seatsCount;
      }
    });

    const topRoutes = Object.keys(routeMap)
      .map(name => ({
        name,
        bookedSeats: routeMap[name],
        progress: totalSeats > 0 ? Math.round((routeMap[name] / totalSeats) * 100) : 0
      }))
      .sort((a, b) => b.bookedSeats - a.bookedSeats)
      .slice(0, 4);

    let chartData: { day: string; value: number }[] = [];

    if (filterType === 'daily') {
      const hoursMap: Record<string, number> = {
        "00:00": 0, "03:00": 0, "06:00": 0, "09:00": 0,
        "12:00": 0, "15:00": 0, "18:00": 0, "21:00": 0
      };
      allBookingsForCharts.forEach(b => {
        const h = Math.floor(b.createdAt.getHours() / 3) * 3;
        const key = `${h < 10 ? '0' : ''}${h}:00`;
        if (hoursMap[key] !== undefined) hoursMap[key] += b.seatsCount;
      });
      chartData = Object.keys(hoursMap).map(day => ({ day, value: hoursMap[day] }));

    } else if (filterType === 'weekly') {
      const daysArabic = ["الأحد", "الإثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];
      const weekMap: Record<string, number> = {};
      
      for (let i = 6; i >= 0; i--) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        weekMap[daysArabic[d.getDay()]] = 0;
      }

      allBookingsForCharts.forEach(b => {
        const dayName = daysArabic[b.createdAt.getDay()];
        if (weekMap[dayName] !== undefined) weekMap[dayName] += b.seatsCount;
      });
      chartData = Object.keys(weekMap).map(day => ({ day, value: weekMap[day] }));

    } else if (filterType === 'yearly') {
      const monthsArabic = ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"];
      const monthsMap: Record<string, number> = {};
      monthsArabic.forEach(m => monthsMap[m] = 0);

      allBookingsForCharts.forEach(b => {
        const monthName = monthsArabic[b.createdAt.getMonth()];
        monthsMap[monthName] += b.seatsCount;
      });
      chartData = Object.keys(monthsMap).map(day => ({ day, value: monthsMap[day] }));

    } else {
      const weeksMap: Record<string, number> = { "الأسبوع 1": 0, "الأسبوع 2": 0, "الأسبوع 3": 0, "الأسبوع 4": 0 };
      allBookingsForCharts.forEach(b => {
        const dateNum = b.createdAt.getDate();
        if (dateNum <= 7) weeksMap["الأسبوع 1"] += b.seatsCount;
        else if (dateNum <= 14) weeksMap["الأسبوع 2"] += b.seatsCount;
        else if (dateNum <= 21) weeksMap["الأسبوع 3"] += b.seatsCount;
        else weeksMap["الأسبوع 4"] += b.seatsCount;
      });
      chartData = Object.keys(weeksMap).map(day => ({ day, value: weeksMap[day] }));
    }

    return NextResponse.json({
      success: true,
      data: {
        tableData,
        topRoutes,
        chartData
      }
    });
  } catch (error) {
    return NextResponse.json({ success: false, error: "فشل جلب وتجميع بيانات الحجوزات" }, { status: 500 });
  }
}