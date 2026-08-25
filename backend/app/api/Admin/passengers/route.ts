import { prisma } from '@/lib/prisma';
import { NextResponse } from 'next/server';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const statusFilter = searchParams.get('status');

    const queryConditions: any = { role: 'PASSENGER' };
    if (statusFilter === 'ACTIVE' || statusFilter === 'INACTIVE') {
      queryConditions.status = statusFilter;
    }

    const passengers = await prisma.user.findMany({
      where: queryConditions,
      include: {
        passengerProfile: {
          include: {
            bookings: {
              orderBy: { createdAt: 'desc' },
              take: 1,
              select: { trip: { select: { tripNumber: true } } }
            },
            _count: { select: { bookings: true } }
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    const formattedPassengers = passengers.map(p => ({
      id: p.id,
      name: p.fullName,
      email: p.email,
      phone: p.phone,
      totalBookings: p.passengerProfile?._count?.bookings || 0,
      lastTripNumber: p.passengerProfile?.bookings[0]?.trip?.tripNumber || "لا يوجد حجز مسبق",
      createdAt: p.createdAt.toISOString().split('T')[0],
      status: p.status
    }));

    return NextResponse.json({ success: true, data: formattedPassengers });
  } catch (error) {
    return NextResponse.json({ success: false, error: "فشل تحميل بيانات الركاب" }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const { passengerId, status } = await req.json();

    if (!passengerId) {
      return NextResponse.json({ success: false, error: "معرف الراكب مطلوب للتعديل" }, { status: 400 });
    }

    const finalStatus = String(status).trim().toUpperCase();
    if (finalStatus !== 'ACTIVE' && finalStatus !== 'INACTIVE') {
      return NextResponse.json({ success: false, error: "الحالة المرسلة غير صالحة" }, { status: 400 });
    }

    await prisma.user.update({
      where: { id: Number(passengerId) },
      data: { status: finalStatus }
    });

    return NextResponse.json({ success: true, message: "تم تحديث حالة حساب الراكب بنجاح" });
  } catch (error) {
    console.error("PATCH Passenger Error:", error);
    return NextResponse.json({ success: false, error: "فشل تحديث حالة حساب الراكب المختار" }, { status: 500 });
  }
}
