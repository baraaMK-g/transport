import { prisma } from '@/lib/prisma';
import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { fullName, email, phone, password, confirmPassword } = body;

    if (!fullName || !email || !phone || !password || !confirmPassword) {
      return NextResponse.json({
        success: false,
        error: "يرجى ملء جميع الحقول المطلوبة"
      }, { status: 400 });
    }

    if (password !== confirmPassword) {
      return NextResponse.json({
        success: false,
        error: "كلمات المرور غير متطابقة"
      }, { status: 400 });
    }

    const existingUser = await prisma.user.findFirst({
      where: {
        OR: [
          { email: email },
          { phone: phone }
        ]
      }
    });

    if (existingUser) {
      return NextResponse.json({
        success: false,
        error: "البريد الإلكتروني أو رقم الهاتف مسجل بالفعل في نظامنا"
      }, { status: 400 });
    }

    const newUser = await prisma.user.create({
      data: {
        fullName,
        email,
        phone,
        password,
        role: 'PASSENGER',
        passengerProfile: {
          create: {}
        }
      },
      include: {
        passengerProfile: true
      }
    });

    return NextResponse.json({
      success: true,
      message: "تم إنشاء حسابك بنجاح",
      user: {
        id: newUser.id,
        fullName: newUser.fullName,
        email: newUser.email,
        role: newUser.role,
        profileId: newUser.passengerProfile?.id
      }
    }, { status: 201 });

  } catch (error) {
    console.error("REGISTER_API_ERROR:", error);
    return NextResponse.json({
      success: false,
      error: "حدث خطأ تقني أثناء إنشاء الحساب، يرجى المحاولة لاحقاً"
    }, { status: 500 });
  }
}
