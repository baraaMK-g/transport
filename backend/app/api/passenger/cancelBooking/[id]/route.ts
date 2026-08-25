import { prisma } from '@/lib/prisma';
import { NextResponse } from 'next/server';

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const bookingId = Number(id);

  if (isNaN(bookingId)) {
    return NextResponse.json({ success: false, error: "رقم الحجز غير صالح" }, { status: 400 });
  }

  try {
    const result = await prisma.$transaction(async (tx) => {
      const booking = await tx.booking.findUnique({ where: { id: bookingId } });

      if (!booking || booking.status === 'CANCELLED') {
        throw new Error("الحجز ملغي مسبقاً أو غير موجود");
      }

      await tx.trip.update({
        where: { id: booking.tripId },
        data: { availableSeats: { increment: booking.seatsCount } }
      });

      return await tx.booking.update({
        where: { id: bookingId },
        data: { status: 'CANCELLED' }
      });
    });

    return NextResponse.json({
      success: true,
      message: "تم إلغاء الحجز بنجاح وتمت إعادة المقاعد للتوفر",
      data: result
    }, { status: 200 });

  } catch (error) {
    const msg = error instanceof Error ? error.message : "فشل إلغاء الحجز";
    return NextResponse.json({ success: false, error: msg }, { status: 400 });
  }
}
