import { prisma } from '@/lib/prisma';
import { NextResponse } from 'next/server';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const statusFilter = searchParams.get('status');

    const queryConditions: any = { role: 'TRANSPORT_COMPANY' };

    if (statusFilter === 'ACTIVE' || statusFilter === 'INACTIVE') {
      queryConditions.status = statusFilter;
    }

    const companies = await prisma.user.findMany({
      where: queryConditions,
      include: {
        companyProfile: {
          include: {
            _count: {
              select: { trips: true }
            }
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    const formattedCompanies = companies.map(c => {
      return {
        id: c.id,
        name: c.fullName,
        city: c.companyProfile?.city || 'غير محدد',
        totalTrips: c.companyProfile?._count?.trips || 0,
        createdAt: c.createdAt.toISOString().split('T')[0],
        phone: c.phone,
        email: c.email,
        commercialRecord: c.companyProfile?.commercialRecord || '',
        status: c.status
      };
    });

    return NextResponse.json({ success: true, data: formattedCompanies });
  } catch (error) {
    console.error("GET Companies Error:", error);
    return NextResponse.json({ success: false, error: "فشل جلب جدول إدارة الشركات" }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const body = await req.json();
    let { companyId, status } = body;

    if (!companyId) {
      return NextResponse.json({ success: false, error: "معرف الشركة مطلوب لإجراء التعديل" }, { status: 400 });
    }

    if (typeof status === 'string') {
      status = status.trim().toUpperCase();
    }

    if (status !== 'ACTIVE' && status !== 'INACTIVE') {
      return NextResponse.json({ success: false, error: "حالة الشركة المرسلة غير صالحة، يجب أن تكون ACTIVE أو INACTIVE" }, { status: 400 });
    }

    const targetUserId = Number(companyId);

    const checkUser = await prisma.user.findUnique({
      where: { id: targetUserId }
    });

    if (!checkUser || checkUser.role !== 'TRANSPORT_COMPANY') {
      return NextResponse.json({ success: false, error: "لم يتم العثور على شركة نقل بهذا المعرف في النظام" }, { status: 404 });
    }

    await prisma.$transaction([
      prisma.user.update({
        where: { id: targetUserId },
        data: { status: status }
      }),
      prisma.companyProfile.updateMany({
        where: { userId: targetUserId },
        data: { operatingStatus: status === 'ACTIVE' }
      })
    ]);

    return NextResponse.json({
      success: true,
      message: `تم تحديث حالة تشغيل شركة (${checkUser.fullName}) بنجاح في قاعدة البيانات.`
    });
  } catch (error) {
    console.error("PATCH Company Error:", error);
    return NextResponse.json({ success: false, error: "فشل إجراء التعديل وحفظ حالة الشركة" }, { status: 500 });
  }
}
