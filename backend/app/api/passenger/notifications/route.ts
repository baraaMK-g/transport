import { prisma } from '@/lib/prisma';
import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const passengerId = Number(searchParams.get('passengerId'));

    if (!passengerId) {
      return NextResponse.json({ success: false, error: "معرف الراكب مطلوب" }, { status: 400 });
    }

    const now = new Date();

    // جلب الحجوزات المؤكدة للراكب
    const bookings = await prisma.booking.findMany({
      where: {
        passengerId: passengerId,
        status: 'CONFIRMED'
      },
      include: {
        trip: true
      }
    });

    const activeNotifications = bookings.filter(b => {
      if (!b.trip || !b.trip.departureTime || !b.trip.departureDate) return false;

      const depDate = new Date(b.trip.departureDate);
      const year = depDate.getFullYear();
      const month = depDate.getMonth();
      const day = depDate.getDate();

      let hours = 0;
      let minutes = 0;
      const timeStr = b.trip.departureTime.trim();

      if (timeStr.toUpperCase().includes('PM') || timeStr.toUpperCase().includes('AM')) {
        const parts = timeStr.split(' ');
        const timePart = parts[0];
        const modifier = parts[1].toUpperCase();
        const [h, m] = timePart.split(':').map(Number);
        hours = h;
        minutes = m;
        if (modifier === 'PM' && hours < 12) hours += 12;
        if (modifier === 'AM' && hours === 12) hours = 0;
      } else {
        const [h, m] = timeStr.split(':').map(Number);
        hours = h;
        minutes = m;
      }

      const tripFullTime = new Date(year, month, day, hours, minutes, 0, 0);

      const diffInMinutes = (tripFullTime.getTime() - now.getTime()) / (1000 * 60);

      return diffInMinutes <= 60 && diffInMinutes > 0;
    }).map(b => {
      return {
        id: b.id,
        message: `متبقي ساعة لانطلاق الرحلة رقم ${b.trip.tripNumber}`,
        tripNumber: b.trip.tripNumber,
        type: "URGENT"
      };
    });

    return NextResponse.json({ success: true, results: activeNotifications }, { status: 200 });
  } catch (error) {
    console.error("Notification API Error:", error);
    return NextResponse.json({ success: false, error: "فشل في معالجة الإشعارات" }, { status: 500 });
  }
}