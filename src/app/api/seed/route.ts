import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { encrypt } from '@/lib/encryption';
import { hashPassword } from '@/lib/auth';

// GET or POST - Seed database with test data
export async function GET() {
  return POST();
}

export async function POST() {
  try {
    // Check if admin already exists
    const existingAdmin = await db.user.findUnique({
      where: { email: 'admin@portalwarga.id' },
    });

    if (existingAdmin) {
      return NextResponse.json({ message: 'Seed data already exists' });
    }

    // Create admin user
    const hashedPassword = await hashPassword('admin123');
    await db.user.create({
      data: {
        email: 'admin@portalwarga.id',
        password: hashedPassword,
        role: 'ADMIN',
      },
    });

    // Create sample households
    const sampleData = [
      {
        fullName: 'Budi Santoso',
        nik: '3201010101010001',
        phone: '081234567890',
        dateOfBirth: new Date('1980-05-15'),
        religion: 'ISLAM' as const,
        occupation: 'SWASTA' as const,
        bloodType: 'A' as const,
        maritalStatus: 'MENIKAH' as const,
        street: 'Jl. Maharta VI',
        block: 'A',
        houseNumber: '10',
        isAddressSameAsKTP: true,
        ktpAddress: null,
        houseOwnershipStatus: 'MILIK_SENDIRI' as const,
        email: 'budi@example.com',
        familyMembers: [
          {
            name: 'Siti Aminah',
            nik: '3201010101010002',
            relation: 'ISTRI' as const,
            dateOfBirth: new Date('1985-08-20'),
            religion: 'ISLAM' as const,
            occupation: 'GURU' as const,
            bloodType: 'B' as const,
            maritalStatus: 'MENIKAH' as const,
            isInKK: true,
          },
          {
            name: 'Andi Santoso',
            nik: '3201010101010003',
            relation: 'ANAK' as const,
            dateOfBirth: new Date('2010-03-10'),
            religion: 'ISLAM' as const,
            occupation: 'PELAJAR' as const,
            bloodType: 'A' as const,
            maritalStatus: 'BELUM_MENIKAH' as const,
            isInKK: true,
          },
        ],
      },
      {
        fullName: 'Joko Widodo',
        nik: '3201010101020001',
        phone: '081298765432',
        dateOfBirth: new Date('1975-12-01'),
        religion: 'ISLAM' as const,
        occupation: 'PNS' as const,
        bloodType: 'O' as const,
        maritalStatus: 'MENIKAH' as const,
        street: 'Jl. Maharta VI',
        block: 'B',
        houseNumber: '5',
        isAddressSameAsKTP: false,
        ktpAddress: 'Jl. Kenanga No. 15, Kelurahan Mekarjaya, Kota Bandung',
        houseOwnershipStatus: 'SEWA' as const,
        email: 'joko@example.com',
        familyMembers: [
          {
            name: 'Dewi Widodo',
            nik: '3201010101020002',
            relation: 'ISTRI' as const,
            dateOfBirth: new Date('1978-06-25'),
            religion: 'ISLAM' as const,
            occupation: 'SWASTA' as const,
            bloodType: 'AB' as const,
            maritalStatus: 'MENIKAH' as const,
            isInKK: true,
          },
        ],
      },
      {
        fullName: 'Maria Christina',
        nik: '3201010101030001',
        phone: '081345678901',
        dateOfBirth: new Date('1990-02-14'),
        religion: 'KRISTEN' as const,
        occupation: 'GURU' as const,
        bloodType: 'B' as const,
        maritalStatus: 'BELUM_MENIKAH' as const,
        street: 'Jl. Maharta VII',
        block: 'C',
        houseNumber: '8',
        isAddressSameAsKTP: true,
        ktpAddress: null,
        houseOwnershipStatus: 'KONTRAK' as const,
        email: 'maria@example.com',
        familyMembers: [],
      },
    ];

    for (const data of sampleData) {
      const hashedPassword = await hashPassword('password123');
      
      await db.household.create({
        data: {
          fullName: encrypt(data.fullName),
          nik: encrypt(data.nik),
          phone: encrypt(data.phone),
          dateOfBirth: data.dateOfBirth,
          religion: data.religion,
          occupation: data.occupation,
          bloodType: data.bloodType,
          maritalStatus: data.maritalStatus,
          street: data.street,
          block: data.block,
          houseNumber: encrypt(data.houseNumber),
          isAddressSameAsKTP: data.isAddressSameAsKTP,
          ktpAddress: data.ktpAddress,
          houseOwnershipStatus: data.houseOwnershipStatus,
          user: {
            create: {
              email: data.email,
              password: hashedPassword,
              role: 'USER',
            },
          },
          familyMembers: {
            create: [
              {
                name: encrypt(data.fullName),
                nik: encrypt(data.nik),
                relation: 'KEPALA_KELUARGA',
                dateOfBirth: data.dateOfBirth,
                religion: data.religion,
                occupation: data.occupation,
                bloodType: data.bloodType,
                maritalStatus: data.maritalStatus,
                isInKK: true,
              },
              ...data.familyMembers.map((member) => ({
                name: encrypt(member.name),
                nik: encrypt(member.nik),
                relation: member.relation,
                dateOfBirth: member.dateOfBirth,
                religion: member.religion,
                occupation: member.occupation,
                bloodType: member.bloodType,
                maritalStatus: member.maritalStatus,
                isInKK: member.isInKK,
              })),
            ],
          },
        },
      });
    }

    return NextResponse.json({ 
      message: 'Seed data created successfully',
      admin: { email: 'admin@portalwarga.id', password: 'admin123' },
      users: [
        { email: 'budi@example.com', password: 'password123' },
        { email: 'joko@example.com', password: 'password123' },
        { email: 'maria@example.com', password: 'password123' },
      ],
    });
  } catch (error) {
    console.error('Error seeding database:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
