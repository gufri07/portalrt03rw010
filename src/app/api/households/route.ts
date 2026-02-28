import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";
import { encrypt, decrypt, validateNIK, validatePhone } from "@/lib/encryption";
import type { Household, FamilyMember, NumpangKK } from "@prisma/client";

// Helper function to decrypt household data
function decryptHousehold(
  household: Household & {
    familyMembers: FamilyMember[];
    numpangKK: NumpangKK[];
  },
) {
  return {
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
}

// GET - List all households (Admin) or own household (User)
export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search") || "";

    if (user.role === "ADMIN") {
      // Admin can see all households
      // Note: Search on encrypted fields won't work directly, so we fetch all and filter
      const allHouseholds = await db.household.findMany({
        include: {
          familyMembers: true,
          numpangKK: true,
          user: {
            select: { email: true, role: true },
          },
        },
        orderBy: { createdAt: "desc" },
      });

      // Decrypt and filter
      const decryptedHouseholds = allHouseholds.map((h) => decryptHousehold(h));

      const filteredHouseholds = search
        ? decryptedHouseholds.filter(
            (h) =>
              h.fullName.toLowerCase().includes(search.toLowerCase()) ||
              h.street.toLowerCase().includes(search.toLowerCase()) ||
              h.block.toLowerCase().includes(search.toLowerCase()),
          )
        : decryptedHouseholds;

      return NextResponse.json(filteredHouseholds);
    } else {
      // User can only see their own household
      if (!user.householdId) {
        return NextResponse.json(
          { error: "No household found" },
          { status: 404 },
        );
      }
      const household = await db.household.findUnique({
        where: { id: user.householdId },
        include: {
          familyMembers: true,
          numpangKK: true,
          user: {
            select: { email: true, role: true },
          },
        },
      });

      if (!household) {
        return NextResponse.json([]);
      }

      return NextResponse.json([decryptHousehold(household)]);
    }
  } catch (error) {
    console.error("Error fetching households:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}

// POST - Create new household (Admin only)
export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== "ADMIN") {
      return NextResponse.json(
        {
          error: "Forbidden - Admin only",
        },
        { status: 403 },
      );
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
      email,
      password,
    } = body;

    // Validate NIK
    if (!validateNIK(nik)) {
      return NextResponse.json(
        { error: "NIK harus 16 digit angka" },
        { status: 400 },
      );
    }

    // Validate phone
    if (!validatePhone(phone)) {
      return NextResponse.json(
        { error: "Format nomor telepon tidak valid" },
        { status: 400 },
      );
    }

    // Check if NIK already exists
    const encryptedNIK = encrypt(nik);
    const existingNIK = await db.household.findUnique({
      where: { nik: encryptedNIK },
    });
    if (existingNIK) {
      return NextResponse.json(
        { error: "NIK sudah terdaftar" },
        { status: 400 },
      );
    }

    // Check if email already exists
    const existingUser = await db.user.findUnique({
      where: { email },
    });
    if (existingUser) {
      return NextResponse.json(
        { error: "Email sudah terdaftar" },
        { status: 400 },
      );
    }

    // Hash password
    const { hashPassword } = await import("@/lib/auth");
    const hashedPassword = await hashPassword(password);

    // Create household with user and family member (kepala keluarga)
    const household = await db.household.create({
      data: {
        fullName: encrypt(fullName),
        nik: encrypt(nik),
        phone: encrypt(phone),
        dateOfBirth: new Date(dateOfBirth),
        religion,
        occupation,
        bloodType,
        maritalStatus,
        street,
        block,
        houseNumber: encrypt(houseNumber),
        isAddressSameAsKTP,
        ktpAddress: isAddressSameAsKTP ? null : ktpAddress,
        houseOwnershipStatus,
        user: {
          create: {
            email,
            password: hashedPassword,
            role: "USER",
          },
        },
        familyMembers: {
          create: {
            name: encrypt(fullName),
            nik: encrypt(nik),
            relation: "KEPALA_KELUARGA",
            dateOfBirth: new Date(dateOfBirth),
            religion,
            occupation,
            bloodType,
            maritalStatus,
            isInKK: true,
          },
        },
      },
      include: {
        familyMembers: true,
        user: true,
      },
    });

    return NextResponse.json(household, { status: 201 });
  } catch (error) {
    console.error("Error creating household:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
