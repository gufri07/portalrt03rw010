import { NextRequest, NextResponse } from 'next/server';
import { getSession, isAdmin } from '@/lib/auth';
import { db } from '@/lib/db';
import { encryptNIK, decryptNIK } from '@/lib/encryption';

interface RouteParams {
  params: Promise<{ id: string }>;
}

// GET - Get single family member
export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await getSession();
    const { id } = await params;

    if (!session) {
      return NextResponse.json(
        { error: 'Tidak terautentikasi' },
        { status: 401 }
      );
    }

    const familyMember = await db.familyMember.findUnique({
      where: { id },
      include: { household: true },
    });

    if (!familyMember) {
      return NextResponse.json(
        { error: 'Anggota keluarga tidak ditemukan' },
        { status: 404 }
      );
    }

    // Check authorization
    if (session.user.role !== 'ADMIN' && session.user.householdId !== familyMember.householdId) {
      return NextResponse.json(
        { error: 'Tidak memiliki izin' },
        { status: 403 }
      );
    }

    return NextResponse.json({
      familyMember: {
        ...familyMember,
        nik: decryptNIK(familyMember.nikEncrypted),
        household: {
          ...familyMember.household,
          nik: familyMember.household.nikEncrypted ? decryptNIK(familyMember.household.nikEncrypted) : null,
        },
      },
    });
  } catch (error) {
    console.error('Get family member error:', error);
    return NextResponse.json(
      { error: 'Terjadi kesalahan pada server' },
      { status: 500 }
    );
  }
}

// PUT - Update family member
export async function PUT(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await getSession();
    const { id } = await params;

    if (!session) {
      return NextResponse.json(
        { error: 'Tidak terautentikasi' },
        { status: 401 }
      );
    }

    const familyMember = await db.familyMember.findUnique({
      where: { id },
    });

    if (!familyMember) {
      return NextResponse.json(
        { error: 'Anggota keluarga tidak ditemukan' },
        { status: 404 }
      );
    }

    // Check authorization
    if (session.user.role !== 'ADMIN' && session.user.householdId !== familyMember.householdId) {
      return NextResponse.json(
        { error: 'Tidak memiliki izin' },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { name, nik, relation, dateOfBirth } = body;

    // Prepare update data
    const updateData: {
      name?: string;
      nikEncrypted?: string;
      relation?: string;
      dateOfBirth?: Date;
    } = {};

    if (name) updateData.name = name;
    if (relation) updateData.relation = relation;
    if (dateOfBirth) updateData.dateOfBirth = new Date(dateOfBirth);

    // Handle NIK update
    if (nik) {
      if (!/^\d{16}$/.test(nik)) {
        return NextResponse.json(
          { error: 'NIK harus 16 digit angka' },
          { status: 400 }
        );
      }
      updateData.nikEncrypted = encryptNIK(nik);
    }

    const updatedMember = await db.familyMember.update({
      where: { id },
      data: updateData,
    });

    return NextResponse.json({
      success: true,
      familyMember: {
        ...updatedMember,
        nik: decryptNIK(updatedMember.nikEncrypted),
      },
    });
  } catch (error) {
    console.error('Update family member error:', error);
    return NextResponse.json(
      { error: 'Terjadi kesalahan pada server' },
      { status: 500 }
    );
  }
}

// DELETE - Delete family member (Admin only)
export async function DELETE(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await getSession();
    const { id } = await params;

    if (!session || !isAdmin(session)) {
      return NextResponse.json(
        { error: 'Tidak memiliki izin' },
        { status: 403 }
      );
    }

    const familyMember = await db.familyMember.findUnique({
      where: { id },
    });

    if (!familyMember) {
      return NextResponse.json(
        { error: 'Anggota keluarga tidak ditemukan' },
        { status: 404 }
      );
    }

    await db.familyMember.delete({
      where: { id },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Delete family member error:', error);
    return NextResponse.json(
      { error: 'Terjadi kesalahan pada server' },
      { status: 500 }
    );
  }
}
