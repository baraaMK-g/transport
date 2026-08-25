import { PrismaClient } from '@prisma/client'; 

const prisma = new PrismaClient(); 

async function main() {
  console.log('Seeding database...'); 

  // 1. إنشاء حساب مدير النظام
  const existingAdmin = await prisma.user.findUnique({
    where: { email: 'admin@journey.com' },
  }); 

  if (!existingAdmin) {
    const admin = await prisma.user.create({
      data: {
        fullName: 'مدير النظام',
        email: 'admin@journey.com',
        phone: '0999999999',
        password: 'admin123',
        role: 'ADMIN',
        settings: { create: {} },
      },
    });
    console.log(`Admin created: ${admin.email}`);
  } 

  // 2. مصفوفة الشركات بأرقام سجلات تجارية مميزة جداً
  const companiesData = [
    {
      fullName: 'شركة العمران للنقل',
      email: 'company@journey.com',
      phone: '0988888888',
      password: 'company123',
      city: 'حمص',
      commercialRecord: 'CR-ALAMRAN-101',
    },
    {
      fullName: 'شركة القدموس للنقل',
      email: 'kadmous@journey.com',
      phone: '0977777777',
      password: 'company123',
      city: 'طرطوس',
      commercialRecord: 'CR-KADMOUS-102',
    },
    {
      fullName: 'شركة السراج للنقل',
      email: 'saraj@journey.com',
      phone: '0966666666',
      password: 'company123',
      city: 'دمشق',
      commercialRecord: 'CR-SARAJ-103',
    },
    {
      fullName: 'شركة الأهلية للنقل',
      email: 'ahliah@journey.com',
      phone: '0955555555',
      password: 'company123',
      city: 'حلب',
      commercialRecord: 'CR-AHLIAH-104',
    },
  ]; 

  for (const comp of companiesData) {
    // التأكد من عدم وجود المستخدم بالبريد الإلكتروني
    const existingUser = await prisma.user.findUnique({
      where: { email: comp.email },
    }); 

    // التأكد من عدم وجود السجل التجاري سابقاً
    const existingRecord = await prisma.companyProfile.findUnique({
      where: { commercialRecord: comp.commercialRecord },
    }); 

    if (!existingUser && !existingRecord) {
      const companyUser = await prisma.user.create({
        data: {
          fullName: comp.fullName,
          email: comp.email,
          phone: comp.phone,
          password: comp.password,
          role: 'TRANSPORT_COMPANY',
          companyProfile: {
            create: {
              city: comp.city,
              commercialRecord: comp.commercialRecord,
              operatingStatus: true,
            },
          },
          settings: { create: {} },
        },
      });
      console.log(`Company created: ${companyUser.fullName} (${companyUser.email})`);
    } else {
      console.log(`Skipped existing company/record: ${comp.fullName}`);
    }
  } 

  // 3. إضافة المحافظات
  const provinces = [
    'دمشق', 'حلب', 'حمص', 'حماه', 'اللاذقية', 'طرطوس',
    'الرقة', 'دير الزور', 'الحسكة', 'درعا', 'السويداء', 'إدلب', 'القنيطرة',
  ]; 

  for (const name of provinces) {
    const existing = await prisma.province.findUnique({ where: { name } });
    if (!existing) {
      await prisma.province.create({ data: { name } });
      console.log(`Province created: ${name}`);
    }
  } 

  console.log('Seed completed successfully!');
} 

main()
  .catch((e) => {
    console.error('Seed error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });