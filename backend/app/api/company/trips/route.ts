import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, PATCH, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

export async function OPTIONS() {
  return NextResponse.json({}, { headers: corsHeaders });
}

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const companyId = searchParams.get("companyId");
    const tripId = searchParams.get("tripId");
    const dateParam = searchParams.get("date");

    // جلب رحلة محددة بالحجوزات عند تمرير tripId
    if (tripId) {
      const trip = await prisma.trip.findUnique({
        where: { id: Number(tripId) },
        include: {
          route: { include: { origin: true, destination: true } },
          vehicle: true,
          bookings: {
            include: {
              passenger: {
                include: { user: true },
              },
            },
          },
        },
      });

      if (!trip) {
        return NextResponse.json(
          { success: false, error: "الرحلة غير موجودة" },
          { status: 404, headers: corsHeaders }
        );
      }

      return NextResponse.json(
        { success: true, data: trip },
        { headers: corsHeaders }
      );
    }

    if (!companyId) {
      return NextResponse.json(
        { success: false, error: "معرف الشركة مطلوب" },
        { status: 400, headers: corsHeaders }
      );
    }

    const whereClause: any = { companyId: Number(companyId) };

    if (dateParam) {
      const start = new Date(`${dateParam}T00:00:00.000Z`);
      const end = new Date(`${dateParam}T23:59:59.999Z`);
      whereClause.departureDate = { gte: start, lte: end };
    }

    const trips = await prisma.trip.findMany({
      where: whereClause,
      include: {
        route: { include: { origin: true, destination: true } },
        vehicle: true,
        bookings: true,
      },
      orderBy: { departureDate: "desc" },
    });

    const formatted = trips.map((t) => ({
      id: t.id,
      tripNumber: t.tripNumber,
      from: t.route?.origin?.name || "غير محدد",
      to: t.route?.destination?.name || "غير محدد",
      date: t.departureDate
        ? new Date(t.departureDate).toISOString().split("T")[0]
        : "",
      time: t.departureTime || "",
      seats: t.availableSeats > 0 ? `${t.availableSeats} متاح` : "ممتلئ",
      availableSeats: t.availableSeats,
      price: t.price,
      vehicleId: t.vehicleId,
      bus: t.vehicle?.vehicleNumber
        ? String(t.vehicle.vehicleNumber)
        : "بدون مركبة",
      status:
        t.status === "ACTIVE"
          ? "مفعلة"
          : t.status === "COMPLETED"
          ? "مكتملة"
          : "ملغية",
      bookingsCount: t.bookings?.length || 0,
    }));

    return NextResponse.json(
      { success: true, data: formatted },
      { headers: corsHeaders }
    );
  } catch (error) {
    console.error("GET_TRIPS_ERROR:", error);
    return NextResponse.json(
      { success: false, error: "فشل جلب الرحلات" },
      { status: 500, headers: corsHeaders }
    );
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const {
      vehicleId,
      originId,
      destinationId,
      departureDate,
      departureTime,
      price,
      companyId,
      tripNumber,
    } = body;

    if (
      !originId ||
      !destinationId ||
      !companyId ||
      !departureDate ||
      !departureTime ||
      !tripNumber
    ) {
      return NextResponse.json(
        { success: false, error: "جميع الحقول الأساسية مطلوبة" },
        { status: 400, headers: corsHeaders }
      );
    }

    let vehicle = null;
    if (vehicleId) {
      vehicle = await prisma.vehicle.findUnique({
        where: { id: Number(vehicleId) },
      });
    }

    const route = await prisma.route.upsert({
      where: {
        originId_destinationId: {
          originId: Number(originId),
          destinationId: Number(destinationId),
        },
      },
      update: {},
      create: { originId: Number(originId), destinationId: Number(destinationId) },
    });

    const tripData: any = {
      tripNumber: Number(tripNumber),
      departureDate: new Date(departureDate),
      departureTime,
      price: parseFloat(price),
      availableSeats: vehicle?.capacity || 40,
      status: "ACTIVE",
      companyId: Number(companyId),
      routeId: route.id,
    };

    if (vehicle) tripData.vehicleId = Number(vehicleId);

    const trip = await prisma.trip.create({ data: tripData });

    const company = await prisma.companyProfile.findUnique({
      where: { id: Number(companyId) },
      include: { user: true },
    });

    if (company?.userId) {
      await prisma.message.create({
        data: {
          userId: company.userId,
          content: `تمت إضافة الرحلة رقم ${
            trip.tripNumber
          } بنجاح في ${trip.departureTime} بتاريخ ${
            trip.departureDate.toISOString().split("T")[0]
          }`,
        },
      });
    }

    return NextResponse.json(
      { success: true, message: "تم إنشاء الرحلة بنجاح", data: trip },
      { headers: corsHeaders }
    );
  } catch (error: any) {
    console.error("CREATE_TRIP_ERROR:", error);
    if (error.code === "P2002") {
      return NextResponse.json(
        {
          success: false,
          error: "رقم الرحلة مستخدم مسبقاً، يرجى اختيار رقم آخر",
        },
        { status: 400, headers: corsHeaders }
      );
    }
    return NextResponse.json(
      { success: false, error: "فشل إنشاء الرحلة، يرجى التحقق من البيانات" },
      { status: 500, headers: corsHeaders }
    );
  }
}

export async function PUT(req: Request) {
  try {
    const body = await req.json();
    const {
      tripId,
      status,
      originName,
      destinationName,
      departureDate,
      departureTime,
      vehicleId,
      price,
    } = body;

    if (!tripId) {
      return NextResponse.json(
        { success: false, error: "معرف الرحلة مطلوب" },
        { status: 400, headers: corsHeaders }
      );
    }

    const updateData: any = {};
    if (status) updateData.status = status;
    if (departureDate) updateData.departureDate = new Date(departureDate);
    if (departureTime) updateData.departureTime = departureTime;
    if (price !== undefined && price !== "") updateData.price = parseFloat(price);
    if (vehicleId) updateData.vehicleId = Number(vehicleId);

    if (originName && destinationName) {
      const originProvince = await prisma.province.findUnique({
        where: { name: originName },
      });
      const destProvince = await prisma.province.findUnique({
        where: { name: destinationName },
      });

      if (originProvince && destProvince) {
        const route = await prisma.route.upsert({
          where: {
            originId_destinationId: {
              originId: originProvince.id,
              destinationId: destProvince.id,
            },
          },
          update: {},
          create: {
            originId: originProvince.id,
            destinationId: destProvince.id,
          },
        });
        updateData.routeId = route.id;
      }
    }

    const updatedTrip = await prisma.trip.update({
      where: { id: Number(tripId) },
      data: updateData,
    });

    return NextResponse.json(
      {
        success: true,
        message: "تم تحديث بيانات الرحلة بنجاح",
        data: updatedTrip,
      },
      { headers: corsHeaders }
    );
  } catch (error) {
    console.error("UPDATE_TRIP_ERROR:", error);
    return NextResponse.json(
      { success: false, error: "فشل تحديث الرحلة" },
      { status: 500, headers: corsHeaders }
    );
  }
}

export async function PATCH(req: Request) {
  try {
    const { bookingId, paymentStatus, attendance, status } = await req.json();

    const booking = await prisma.booking.update({
      where: { id: Number(bookingId) },
      data: {
        paymentStatus:
          typeof paymentStatus === "boolean"
            ? paymentStatus
            : paymentStatus === "PAID" || paymentStatus === true,
        attendance: Boolean(attendance),
        ...(status && { status }),
      },
      include: {
        trip: { include: { company: true } },
        passenger: { include: { user: true } },
      },
    });

    const companyOwnerUserId = booking.trip.company.userId;

    if (booking.trip.availableSeats === 0 || status === "CANCELLED") {
      let msgContent = "";
      if (status === "CANCELLED") {
        const passengerName =
          booking.passenger.user.fullName || "أحد الركاب";
        msgContent = `قام ${passengerName} بإلغاء حجز في الرحلة رقم ${booking.trip.tripNumber}`;
      } else {
        msgContent = `تنبيه: اكتملت كافة مقاعد الرحلة رقم ${booking.trip.tripNumber}`;
      }

      await prisma.message.create({
        data: { content: msgContent, userId: companyOwnerUserId },
      });
    }

    return NextResponse.json(
      { success: true, message: "تم تحديث حالة الحجز بنجاح", data: booking },
      { headers: corsHeaders }
    );
  } catch (error) {
    console.error("DETAILED_PATCH_ERROR:", error);
    return NextResponse.json(
      { success: false, error: "خطأ في تحديث بيانات الحجز" },
      { status: 500, headers: corsHeaders }
    );
  }
}