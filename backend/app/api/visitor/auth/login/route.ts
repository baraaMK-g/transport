import { prisma } from '@/lib/prisma';
import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { email, password } = body;

    if (!email || !password) {
      return NextResponse.json({
        success: false,
        error: "يرجى إدخال البريد الإلكتروني وكلمة المرور"
      }, { status: 400 });
    }

    const user = await prisma.user.findFirst({
      where: {
        email: email,
        password: password,
        status: 'ACTIVE'
      },
      include: {
        passengerProfile: true,
        companyProfile: true
      }
    });

    if (!user) {
      return NextResponse.json({
        success: false,
        error: "البريد الإلكتروني أو كلمة المرور غير صحيحة، أو الحساب محظور من الإدارة"
      }, { status: 401 });
    }

    if (user.role === 'TRANSPORT_COMPANY' && user.companyProfile?.operatingStatus === false) {
      return NextResponse.json({
        success: false,
        error: "عذراً، حساب الشركة متوقف حالياً من قبل الإدارة أو الإعدادات"
      }, { status: 403 });
    }

    let profileId = null;
    if (user.role === 'PASSENGER') {
      profileId = user.passengerProfile?.id;
    } else if (user.role === 'TRANSPORT_COMPANY') {
      profileId = user.companyProfile?.id;
    }

    return NextResponse.json({
      success: true,
      message: "تم تسجيل الدخول بنجاح",
      user: {
        id: user.id,
        fullName: user.fullName,
        email: user.email,
        role: user.role,
        profileId: profileId
      }
    }, { status: 200 });

  } catch (error) {
    console.error("LOGIN_API_ERROR:", error);
    return NextResponse.json({
      success: false,
      error: "حدث خطأ غير متوقع في السيرفر أثناء عملية تسجيل الدخول"
    }, { status: 500 });
  }
}
