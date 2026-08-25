import { prisma } from '@/lib/prisma';
import { NextResponse } from 'next/server';

export async function GET(req: Request) {
  try {
    const notifications = await prisma.message.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        user: {
          select: { fullName: true, role: true }
        }
      }
    });

    const formattedNotifications = notifications.map(notif => {
      let type = "SYSTEM";
      let icon = "bell";

      if (notif.content.includes("حجز") || notif.content.includes("مقعد")) {
        type = "BOOKING";
        icon = "ticket";
      } else if (notif.content.includes("إلغاء") || notif.content.includes("ملغاة")) {
        type = "CANCELLATION";
        icon = "alert-circle";
      } else if (notif.content.includes("شركة") || notif.content.includes("تسجيل")) {
        type = "COMPANY";
        icon = "briefcase";
      }

      return {
        id: notif.id,
        title: notif.user?.fullName || "نظام Journey",
        role: notif.user?.role || "SYSTEM",
        content: notif.content,
        type: type,
        icon: icon,
        time: notif.createdAt.toISOString()
      };
    });

    return NextResponse.json({ success: true, data: formattedNotifications });
  } catch (error) {
    return NextResponse.json({ success: false, error: "فشل جلب الإشعارات الإدارية" }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const body = await req.json();
    const { adminId, fullName, email, phone, password } = body;

    if (!adminId) {
      return NextResponse.json({ success: false, error: "معرف الأدمن مطلوب" }, { status: 400 });
    }

    const existingUser = await prisma.user.findFirst({
      where: {
        OR: [{ email }, { phone }],
        NOT: { id: Number(adminId) }
      }
    });

    if (existingUser) {
      return NextResponse.json({ success: false, error: "البريد الإلكتروني أو رقم الهاتف مستخدم بالفعل" }, { status: 400 });
    }

    const updatedAdmin = await prisma.user.update({
      where: { id: Number(adminId) },
      data: { fullName, email, phone, password }
    });

    return NextResponse.json({
      success: true,
      message: "تم تحديث بيانات البروفايل بنجاح",
      data: updatedAdmin
    });
  } catch (error) {
    return NextResponse.json({ success: false, error: "خطأ داخلي أثناء تحديث الحساب" }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const adminId = Number(searchParams.get('adminId'));

    if (!adminId) {
      return NextResponse.json({ success: false, error: "معرف الحساب مطلوب لحذفه" }, { status: 400 });
    }

    await prisma.user.delete({ where: { id: adminId } });

    return NextResponse.json({ success: true, message: "تم حذف حساب الأدمن بنجاح من النظام" });
  } catch (error) {
    return NextResponse.json({ success: false, error: "فشل في تدمير وحذف الحساب" }, { status: 500 });
  }
}
