



import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

// جلب بيانات الأدمن
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = Number(searchParams.get("userId"));

    if (!userId) {
      return NextResponse.json(
        { success: false, error: "معرف المستخدم مطلوب" },
        { status: 400 }
      );
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        fullName: true,
        phone: true,
        email: true,
        createdAt: true,
      },
    });

    if (!user) {
      return NextResponse.json(
        { success: false, error: "المستخدم غير موجود" },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, data: user }, { status: 200 });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: "فشل جلب بيانات الحساب" },
      { status: 500 }
    );
  }
}

// تعديل بيانات الأدمن
export async function PATCH(request: Request) {
  try {
    const { userId, fullName, phone, email, password } = await request.json();

    if (!userId) {
      return NextResponse.json(
        { success: false, error: "معرف المستخدم مطلوب" },
        { status: 400 }
      );
    }

    const updateData: {
      fullName?: string;
      phone?: string;
      email?: string;
      password?: string;
    } = { fullName, phone, email };

    if (password && password.trim() !== "") {
      updateData.password = password;
    }

    const updatedUser = await prisma.user.update({
      where: { id: Number(userId) },
      data: updateData,
    });

    return NextResponse.json(
      { success: true, message: "تم حفظ التعديلات بنجاح", data: updatedUser },
      { status: 200 }
    );
  } catch (error) {
    return NextResponse.json(
      { success: false, error: "فشل تحديث البيانات" },
      { status: 500 }
    );
  }
}