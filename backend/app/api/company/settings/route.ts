
import { prisma } from '@/lib/prisma';
import { NextResponse } from 'next/server'; 

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const userId = Number(searchParams.get('userId')); 

    if (!userId) {
      return NextResponse.json({ success: false, error: 'معرف المستخدم مطلوب' }, { status: 400 });
    } 

    let settings = await prisma.settings.findUnique({
      where: { ownerId: userId },
    }); 

    // إنشاء إعدادات افتراضية إن لم تكن موجودة
    if (!settings) {
      settings = await prisma.settings.create({
        data: {
          ownerId: userId,
          notifyBefore: 30,
          notifyOnSeatsFull: true,
          notifyOnTripCancel: true,
          minSeatsToStart: 20,
          closeBookingBefore: 15,
        },
      });
    } 

    return NextResponse.json({ success: true, data: settings });
  } catch (error) {
    return NextResponse.json({ success: false, error: 'فشل جلب الإعدادات' }, { status: 500 });
  }
} 

//حفظ وتحديث الإعدادات
export async function PATCH(req: Request) {
  try {
    const {
      userId,
      notifyBefore,
      notifyOnSeatsFull,
      notifyOnTripCancel,
      minSeatsToStart,
      closeBookingBefore,
    } = await req.json(); 

    if (!userId) {
      return NextResponse.json({ success: false, error: 'معرف المستخدم مطلوب' }, { status: 400 });
    } 

    const settings = await prisma.settings.upsert({
      where: { ownerId: Number(userId) },
      update: {
        notifyBefore: Number(notifyBefore),
        notifyOnSeatsFull: Boolean(notifyOnSeatsFull),
        notifyOnTripCancel: Boolean(notifyOnTripCancel),
        ...(minSeatsToStart !== undefined && { minSeatsToStart: Number(minSeatsToStart) }),
        ...(closeBookingBefore !== undefined && { closeBookingBefore: Number(closeBookingBefore) }),
      },
      create: {
        ownerId: Number(userId),
        notifyBefore: Number(notifyBefore),
        notifyOnSeatsFull: Boolean(notifyOnSeatsFull),
        notifyOnTripCancel: Boolean(notifyOnTripCancel),
        minSeatsToStart: Number(minSeatsToStart || 20),
        closeBookingBefore: Number(closeBookingBefore || 15),
      },
    }); 

    return NextResponse.json({
      success: true,
      message: 'تم حفظ الإعدادات بنجاح',
      data: settings,
    });
  } catch (error) {
    return NextResponse.json({ success: false, error: 'فشل حفظ الإعدادات' }, { status: 500 });
  }
}