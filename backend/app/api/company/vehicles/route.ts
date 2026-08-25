
import { prisma } from '@/lib/prisma';
import { NextResponse } from 'next/server'; 

// جلب جميع المركبات الخاصة بشركة معينة
export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const companyId = Number(searchParams.get('companyId')); 

    if (!companyId) {
      return NextResponse.json({ success: false, error: "معرف الشركة مطلوب" }, { status: 400 });
    } 

    const vehicles = await prisma.vehicle.findMany({
      where: { companyId },
      orderBy: { id: 'desc' }
    }); 

    return NextResponse.json({ success: true, data: vehicles });
  } catch (error) {
    return NextResponse.json({ success: false, error: "فشل جلب المركبات" }, { status: 500 });
  }
} 

// إضافة مركبة جديدة للأسطول
export async function POST(req: Request) {
  try {
    const { type, vehicleNumber, driverName, driverPhone, companyId } = await req.json(); 

    const capacityMap: Record<string, number> = {
      "VIP بولمان": 45,
      "باص عادي": 30,
      "ميكروباص": 14
    }; 

    const vehicle = await prisma.vehicle.create({
      data: {
        vehicleNumber: Number(vehicleNumber),
        type,
        capacity: capacityMap[type] || 30,
        driverName,
        driverPhone: String(driverPhone),
        company: { connect: { id: Number(companyId) } }
      }
    }); 

    return NextResponse.json({ success: true, message: "تمت إضافة المركبة بنجاح", data: vehicle });
  } catch (error) {
    return NextResponse.json({ success: false, error: "فشل إضافة المركبة إلى الأسطول" }, { status: 500 });
  }
} 

// تعديل بيانات مركبة موجودة
export async function PUT(req: Request) {
  try {
    const body = await req.json();
    const { id, driverName, driverPhone, status } = body; 

    if (!id) {
      return NextResponse.json({ success: false, error: "معرف المركبة مطلوب" }, { status: 400 });
    } 

    const updatedVehicle = await prisma.vehicle.update({
      where: { id: Number(id) },
      data: {
        driverName: driverName ?? undefined,
        driverPhone: driverPhone ? String(driverPhone) : undefined,
        status: status ?? undefined,
      }
    }); 

    return NextResponse.json({
      success: true,
      message: "تم تحديث بيانات المركبة بنجاح",
      data: updatedVehicle
    });
  } catch (error) {
    return NextResponse.json({ success: false, error: "فشل تحديث بيانات المركبة" }, { status: 500 });
  }
} 

// حذف مركبة من النظام
export async function DELETE(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const id = Number(searchParams.get('id')); 

    if (!id) {
      return NextResponse.json({ success: false, error: "معرف المركبة مطلوب" }, { status: 400 });
    } 

    await prisma.vehicle.delete({
      where: { id }
    }); 

    return NextResponse.json({ success: true, message: "تم حذف المركبة بنجاح من النظام" });
  } catch (error) {
    return NextResponse.json({ success: false, error: "فشل الحذف، قد تكون المركبة مرتبطة برحلات حالية" }, { status: 500 });
  }
}