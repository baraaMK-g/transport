import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const userId = Number(searchParams.get("userId"));

    if (!userId) {
      return NextResponse.json(
        { success: false, error: "معرف المستخدم مطلوب" },
        { status: 400 }
      );
    }

    // جلب بيانات الشركة ورحلاتها ومركباتها
    const company = await prisma.companyProfile.findUnique({
      where: { userId },
      include: {
        vehicles: true,
        trips: {
          include: {
            bookings: {
              include: {
                passenger: {
                  include: { user: true },
                },
              },
            },
          },
        },
      },
    });

    if (company) {
      const now = new Date();

      for (const trip of company.trips) {
    
        if (trip.availableSeats === 0) {
          const msgContent = `الرحلة رقم ${trip.tripNumber} تم إكتمال المقاعد`;
          const exists = await prisma.message.findFirst({
            where: { userId, content: msgContent },
          });
          if (!exists) {
            await prisma.message.create({ data: { userId, content: msgContent } });
          }
        }

        if (trip.status === "ACTIVE" && trip.departureDate && trip.departureTime) {
          const [hours, minutes] = trip.departureTime.split(":").map(Number);
          const tripDateTime = new Date(trip.departureDate);
          tripDateTime.setHours(hours || 0, minutes || 0, 0, 0);

          const diffInMs = tripDateTime.getTime() - now.getTime();
          const diffInHours = diffInMs / (1000 * 60 * 60);

          if (diffInHours > 0 && diffInHours <= 1) {
            const msgContent = `الرحلة رقم ${trip.tripNumber} باقي 1 ساعة لإنطلاق الرحلة`;
            const exists = await prisma.message.findFirst({
              where: { userId, content: msgContent },
            });
            if (!exists) {
              await prisma.message.create({ data: { userId, content: msgContent } });
            }
          }
        }

        for (const booking of trip.bookings) {
          if (booking.status === "CANCELLED") {
            const passengerName = booking.passenger?.user?.fullName || "أحد الركاب";
            const msgContent = `الرحلة رقم ${trip.tripNumber} تم إلغاء الحجز من قبل ${passengerName}`;
          
            const exists = await prisma.message.findFirst({
              where: { userId, content: msgContent },
            });
            if (!exists) {
              await prisma.message.create({ data: { userId, content: msgContent } });
            }
          }
        }
      }

      for (const vehicle of company.vehicles) {
        const maintenanceStatuses = ["MAINTENANCE", "IN_MAINTENANCE", "قيد الصيانة", "صيانة"];
        if (vehicle.status && maintenanceStatuses.includes(vehicle.status)) {
          const msgContent = `المركبة رقم ${vehicle.vehicleNumber} قيد الصيانة`;
          const exists = await prisma.message.findFirst({
            where: { userId, content: msgContent },
          });
          if (!exists) {
            await prisma.message.create({ data: { userId, content: msgContent } });
          }
        }
      }
    }

    // جلب التنبيهات المسجلة للشركة مرتبة من الأحدث للأقدم
    const messages = await prisma.message.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({
      success: true,
      data: messages,
    });
  } catch (error) {
    console.error("GET_NOTIFICATIONS_ERROR:", error);
    return NextResponse.json(
      { success: false, error: "فشل جلب الإشعارات" },
      { status: 500 }
    );
  }
}