import { prisma } from '@/lib/prisma';
import { NextResponse } from 'next/server'; 

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = Number(searchParams.get('userId')); 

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
        email: true,
        phone: true,
        role: true,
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
    console.error("GET_PROFILE_ERROR:", error);
    return NextResponse.json(
      { success: false, error: "فشل جلب بيانات الملف الشخصي" },
      { status: 500 }
    );
  }
} 

export async function PUT(request: Request) {
  try {
    const body = await request.json();
    const { userId, fullName, phone, email, password } = body; 

    if (!userId) {
      return NextResponse.json(
        { success: false, error: "معرف المستخدم مطلوب" },
        { status: 400 }
      );
    } 

    const updateData: Record<string, any> = {};
    if (fullName) updateData.fullName = fullName;
    if (phone) updateData.phone = phone;
    if (email) updateData.email = email;
    if (password && password.trim() !== '') {
      updateData.password = password; 
    } 

    const updatedUser = await prisma.user.update({
      where: { id: Number(userId) },
      data: updateData,
    }); 

    return NextResponse.json(
      {
        success: true,
        message: "تم تحديث بيانات الملف الشخصي بنجاح",
        data: updatedUser,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("PUT_PROFILE_ERROR:", error);
    return NextResponse.json(
      { success: false, error: "فشل في تحديث البيانات" },
      { status: 500 }
    );
  }
} 

export async function DELETE(request: Request) {
  try {
    const { userId } = await request.json(); 

    if (!userId) {
      return NextResponse.json(
        { success: false, error: "يرجى تزويد معرف المستخدم" },
        { status: 400 }
      );
    } 

    await prisma.user.delete({
      where: { id: Number(userId) },
    }); 

    return NextResponse.json(
      { success: true, message: "تم حذف الحساب بنجاح مع كافة ملفاته الشخصية" },
      { status: 200 }
    );
  } catch (error) {
    console.error("DELETE_PROFILE_ERROR:", error);
    return NextResponse.json(
      { success: false, error: "حدث خطأ أثناء عملية الحذف" },
      { status: 500 }
    );
  }
}