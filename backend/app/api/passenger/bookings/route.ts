import { prisma } from '@/lib/prisma';
import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const passengerId = Number(searchParams.get('passengerId'));

    if (!passengerId) {
      return NextResponse.json({ success: false, error: "معرف الراكب مطلوب" }, { status: 400 });
    }

    const bookings = await prisma.booking.findMany({
      where: { passengerId },
      include: {
        trip: {
          include: {
            route: { include: { origin: true, destination: true } },
            company: { include: { user: true } }
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    const formatted = bookings.map(b => ({
      id: b.id,
      tripNumber: b.trip.tripNumber,
      company: b.trip.company?.user?.fullName || "",
      from: b.trip.route?.origin?.name || "",
      to: b.trip.route?.destination?.name || "",
      seats: b.seatsCount,
      date: b.trip.departureDate.toISOString().split('T')[0],
      status: b.status
    }));

    return NextResponse.json({ success: true, results: formatted }, { status: 200 });

  } catch (error) {
    return NextResponse.json({ success: false, error: "فشل جلب الحجوزات" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const { passengerId, tripId, seatsCount } = await request.json();

    if (!passengerId || !tripId || !seatsCount) {
      return NextResponse.json({ success: false, error: "بيانات الحجز ناقصة" }, { status: 400 });
    }

    const result = await prisma.$transaction(async (tx) => {
      const trip = await tx.trip.findUnique({
        where: { id: tripId },
        include: { company: true }
      });
      if (!trip || trip.availableSeats < seatsCount) {
        throw new Error("عذراً، المقاعد المطلوبة غير متوفرة حالياً");
      }

      await tx.trip.update({
        where: { id: tripId },
        data: { availableSeats: { decrement: seatsCount } }
      });

      const booking = await tx.booking.create({
        data: {
          passengerId,
          tripId,
          seatsCount,
          status: 'CONFIRMED',
          qrCode: `TIC-${Date.now()}-${Math.random().toString(36).substring(2, 7).toUpperCase()}`,
        }
      });

      if (trip.company?.userId) {
        await tx.message.create({
          data: {
            userId: trip.company.userId,
            content: `تم حجز ${seatsCount} مقعد في رحلتك رقم ${trip.tripNumber}`
          }
        });
      }

      return booking;
    });

    return NextResponse.json({
      success: true,
      message: "تم الحجز بنجاح، نتمنى لك رحلة سعيدة",
      data: result
    }, { status: 201 });

  } catch (error) {
    const msg = error instanceof Error ? error.message : "فشل الحجز";
    return NextResponse.json({ success: false, error: msg }, { status: 400 });
  }
}
