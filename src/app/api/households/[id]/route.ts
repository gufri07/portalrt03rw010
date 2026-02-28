import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getCurrentUser } from '@/lib/session';
import { encrypt, decrypt, validateNIK, validatePhone } from '@/lib/encryption';

// GET - Get household by ID
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;

    // Check authorization
    if (user.role !== 'ADMIN' && user.householdId !== id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const household = await db.household.findUnique({
      where: { id },
      include: {
        familyMembers: {
          orderBy: { createdAt: 'asc' },
        },
        numpangKK: {
          orderBy: { createdAt: 'asc' },
        },
        user: {
          select: { email: true, role: true },
        },
      },
    });

    if (!household) {
      return NextResponse.json({ error: 'Household not found' }, { status: 404 });
    }

    // Decrypt sensitive data
    const decryptedHousehold = {
      ...household,
      fullName: decrypt(household.fullName),
      nik: decrypt(household.nik),
      phone: decrypt(household.phone),
      houseNumber: decrypt(household.houseNumber),
      familyMembers: household.familyMembers.map((member) => ({
        ...member,
        name: decrypt(member.name),
        nik: decrypt(member.nik),
      })),
      numpangKK: household.numpangKK.map((item) => ({
        ...item,
        name: decrypt(item.name),
        nik: decrypt(item.nik),
        phone: decrypt(item.phone),
      })),
    };

    return NextResponse.json(decryptedHousehold);
  } catch (error) {
    console.error('Error fetching household:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// PUT - Update household
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;

    // Check authorization
    if (user.role !== 'ADMIN' && user.householdId !== id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const body = await request.json();
    const {
      fullName,
      nik,
      phone,
      dateOfBirth,
      religion,
      occupation,
      bloodType,
      maritalStatus,
      street,
      block,
      houseNumber,
      isAddressSameAsKTP,
      ktpAddress,
      houseOwnershipStatus,
    } = body;

    // Validate NIK
    if (nik && !validateNIK(nik)) {
      return NextResponse.json({ error: 'NIK harus 16 digit angka' }, { status: 400 });
    }

    // Validate phone
    if (phone && !validatePhone(phone)) {
      return NextResponse.json({ error: 'Format nomor telepon tidak valid' }, { status: 400 });
    }

    // Check if NIK already exists (for different household)
    if (nik) {
      const encryptedNIK = encrypt(nik);
      const existingNIK = await db.household.findFirst({
        where: {
          nik: encryptedNIK,
          NOT: { id },
        },
      });
      if (existingNIK) {
        return NextResponse.json({ error: 'NIK sudah terdaftar' }, { status: 400 });
      }
    }

    // Update household
    const updateData: Record<string, unknown> = {};
    if (fullName) updateData.fullName = encrypt(fullName);
    if (nik) updateData.nik = encrypt(nik);
    if (phone) updateData.phone = encrypt(phone);
    if (dateOfBirth) updateData.dateOfBirth = new Date(dateOfBirth);
    if (religion) updateData.religion = religion;
    if (occupation) updateData.occupation = occupation;
    if (bloodType) updateData.bloodType = bloodType;
    if (maritalStatus) updateData.maritalStatus = maritalStatus;
    if (street) updateData.street = street;
    if (block) updateData.block = block;
    if (houseNumber) updateData.houseNumber = encrypt(houseNumber);
    if (typeof isAddressSameAsKTP === 'boolean') {
      updateData.isAddressSameAsKTP = isAddressSameAsKTP;
      updateData.ktpAddress = isAddressSameAsKTP ? null : ktpAddress;
    }
    if (houseOwnershipStatus) updateData.houseOwnershipStatus = houseOwnershipStatus;

    const household = await db.household.update({
      where: { id },
      data: updateData,
    });

    // Also update the family member with KEPALA_KELUARGA relation
    if (fullName || nik || dateOfBirth || religion || occupation || bloodType || maritalStatus) {
      await db.familyMember.updateMany({
        where: {
          householdId: id,
          relation: 'KEPALA_KELUARGA',
        },
        data: {
          ...(fullName && { name: encrypt(fullName) }),
          ...(nik && { nik: encrypt(nik) }),
          ...(dateOfBirth && { dateOfBirth: new Date(dateOfBirth) }),
          ...(religion && { religion }),
          ...(occupation && { occupation }),
          ...(bloodType && { bloodType }),
          ...(maritalStatus && { maritalStatus }),
        },
      });
    }

    return NextResponse.json(household);
  } catch (error) {
    console.error('Error updating household:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// DELETE - Delete household (Admin only)
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Forbidden - Admin only' }, { status: 403 });
    }

    const { id } = await params;
    await db.household.delete({ where: { id } });
    return NextResponse.json({ message: 'Household deleted successfully' });
  } catch (error) {
    console.error('Error deleting household:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
