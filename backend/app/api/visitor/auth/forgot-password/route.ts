import { prisma } from '@/lib/prisma';
import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { email, newPassword, confirmPassword } = body;

    if (!email || !newPassword || !confirmPassword) {
      return NextResponse.json({
        success: false,
        error: "يرجى إدخال جميع الحقول المطلوبة"
      }, { status: 400 });
    }

    if (newPassword !== confirmPassword) {
      return NextResponse.json({
        success: false,
        error: "كلمات المرور الجديدة غير متطابقة"
      }, { status: 400 });
    }

    const user = await prisma.user.findUnique({
      where: { email }
    });

    if (!user) {
      return NextResponse.json({
        success: false,
        error: "عذراً، هذا البريد الإلكتروني غير مسجل في نظامنا"
      }, { status: 404 });
    }

    await prisma.user.update({
      where: { email },
      data: { password: newPassword }
    });

    return NextResponse.json({
      success: true,
      message: "تم تحديث كلمة المرور بنجاح. يمكنك الآن تسجيل الدخول ببياناتك الجديدة."
    }, { status: 200 });

  } catch (error) {
    console.error("RESET_PASSWORD_ERROR:", error);
    return NextResponse.json({
      success: false,
      error: "حدث خطأ تقني في السيرفر أثناء محاولة تحديث كلمة المرور"
    }, { status: 500 });
  }
}
