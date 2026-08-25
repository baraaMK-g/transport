

import { prisma } from '@/lib/prisma';
import { NextResponse } from 'next/server';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const originName = searchParams.get('origin');
    const destinationName = searchParams.get('destination');
    const dateParam = searchParams.get('date');

    const searchConditions: any = {};

    if (originName || destinationName) {
      searchConditions.route = {
        is: {
          ...(originName && { origin: { name: originName } }),
          ...(destinationName && { destination: { name: destinationName } })
        }
      };
    }

    if (dateParam) {
      const start = new Date(`${dateParam}T00:00:00.000Z`);
      const end = new Date(`${dateParam}T23:59:59.999Z`);
      searchConditions.departureDate = { gte: start, lte: end };
    }

    const trips = await prisma.trip.findMany({
      where: searchConditions,
      include: {
        route: { include: { origin: true, destination: true } },
        company: { include: { user: { select: { fullName: true } } } }
      },
      orderBy: { departureDate: 'asc' }
    });

    const formattedTrips = trips.map(t => ({
      id: t.id,
      tripNumber: t.tripNumber,
      origin: t.route.origin.name,
      destination: t.route.destination.name,
      departureDate: t.departureDate.toISOString().split('T')[0],
      departureTime: t.departureTime,
      status: t.status,
      companyName: t.company.user.fullName
    }));

    return NextResponse.json({ success: true, data: formattedTrips });
  } catch (error) {
    return NextResponse.json({ success: false, error: "فشل في جلب الرحلات" }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const body = await req.json();
    const { tripId, status, departureDate, departureTime } = body;

    if (!tripId) {
      return NextResponse.json({ success: false, error: "معرف الرحلة مطلوب" }, { status: 400 });
    }

    const updateData: any = {};
    if (status) updateData.status = status;
    if (departureDate) updateData.departureDate = new Date(departureDate);
    if (departureTime) updateData.departureTime = departureTime;

    const updatedTrip = await prisma.trip.update({
      where: { id: Number(tripId) },
      data: updateData
    });

    return NextResponse.json({
      success: true,
      message: status === "ACTIVE" ? "تمت إعادة تفعيل الرحلة بنجاح" : "تم إلغاء الرحلة بنجاح",
      data: updatedTrip
    });
  } catch (error) {
    console.error("PATCH Trip Error:", error);
    return NextResponse.json({ success: false, error: "فشل تحديث حالة الرحلة" }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const tripId = Number(searchParams.get('tripId'));

    if (!tripId) {
      return NextResponse.json({ success: false, error: "معرف الرحلة مطلوب" }, { status: 400 });
    }

    await prisma.trip.delete({ where: { id: tripId } });
    return NextResponse.json({ success: true, message: "تمت إزالة الرحلة بنجاح" });
  } catch (error) {
    return NextResponse.json({ success: false, error: "فشل حذف الرحلة" }, { status: 500 });
  }
}