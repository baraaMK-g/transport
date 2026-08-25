import { prisma } from '@/lib/prisma';
import { NextResponse } from 'next/server';

export async function GET(req: Request) {
  try {
    const provinces = await prisma.province.findMany({ orderBy: { id: 'asc' } });

    const routes = await prisma.route.findMany({
      include: { origin: true, destination: true }
    });

    const formattedRoutes = routes.map(r => ({
      id: r.id,
      name: `${r.origin.name} -> ${r.destination.name}`
    }));

    const adminContactInfo = {
      phone: "+963-1111 1111",
      telegram: "Journey/tele.com",
      email: "journey@gmail.com",
      facebook: "journey/facebook.com",
      instagram: "journey/Instagram.com",
      location: "دمشق - العباسيين"
    };

    return NextResponse.json({
      success: true,
      data: {
        adminContactInfo,
        provinces,
        routes: formattedRoutes
      }
    });
  } catch (error) {
    return NextResponse.json({ success: false, error: "فشل تحميل إعدادات الهيكلية الجغرافية" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { action, provinceName, originId, destinationId } = body;

    if (action === 'ADD_PROVINCE') {
      if (!provinceName) {
        return NextResponse.json({ success: false, error: "اسم المحافظة مطلوب" }, { status: 400 });
      }

      const checkProvince = await prisma.province.findUnique({ where: { name: provinceName } });
      if (checkProvince) {
        return NextResponse.json({ success: false, error: "المحافظة التي تحاول إضافتها موجودة مسبقاً في النظام" }, { status: 400 });
      }

      const newProvince = await prisma.province.create({ data: { name: provinceName } });
      return NextResponse.json({ success: true, message: "تمت إضافة المحافظة الجديدة للموقع بنجاح", data: newProvince });
    }

    if (action === 'ADD_ROUTE') {
      const parsedOriginId = parseInt(originId, 10);
      const parsedDestinationId = parseInt(destinationId, 10);

      if (isNaN(parsedOriginId) || isNaN(parsedDestinationId)) {
        return NextResponse.json({ success: false, error: "محطة الانطلاق ومحطة الوصول مطلوبتان معاً وبقيم صحيحة" }, { status: 400 });
      }

      if (parsedOriginId === parsedDestinationId) {
        return NextResponse.json({ success: false, error: "لا يمكن أن تكون محطة الانطلاق هي نفسها محطة الوصول" }, { status: 400 });
      }

      const originProvinceExists = await prisma.province.findUnique({ where: { id: parsedOriginId } });
      const destinationProvinceExists = await prisma.province.findUnique({ where: { id: parsedDestinationId } });

      if (!originProvinceExists || !destinationProvinceExists) {
        return NextResponse.json({ success: false, error: "إحدى المحافظات المحددة أو كلاهما غير موجودة في النظام" }, { status: 404 });
      }

      const checkRoute = await prisma.route.findFirst({
        where: {
          originId: parsedOriginId,
          destinationId: parsedDestinationId
        }
      });

      if (checkRoute) {
        return NextResponse.json({ success: false, error: "خط النقل هذا مضاف مسبقاً في النظام" }, { status: 400 });
      }

      const newRoute = await prisma.route.create({
        data: {
          originId: parsedOriginId,
          destinationId: parsedDestinationId
        }
      });
      return NextResponse.json({ success: true, message: "تم إنشاء وتفعيل خط النقل الجديد بنجاح", data: newRoute });
    }

    return NextResponse.json({ success: false, error: "إجراء غير مدعوم في النظام" }, { status: 400 });
  } catch (error) {
    console.error("Route Logic Error:", error);
    return NextResponse.json({ success: false, error: "حدث خطأ غير متوقع أثناء معالجة الإعدادات الجغرافية" }, { status: 500 });
  }
}
