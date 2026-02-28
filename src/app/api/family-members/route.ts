import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import { encrypt as encryptNIK, decrypt as decryptNIK } from "@/lib/encryption";

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session) {
      return NextResponse.json(
        { error: "Tidak terautentikasi" },
        { status: 401 },
      );
    }

    const body = await request.json();
    const { name, nik, relation, dateOfBirth, householdId } = body;

    if (!name || !nik || !relation || !dateOfBirth || !householdId) {
      return NextResponse.json(
        { error: "Data tidak lengkap" },
        { status: 400 },
      );
    }

    if (!/^\d{16}$/.test(nik)) {
      return NextResponse.json(
        { error: "NIK harus 16 digit angka" },
        { status: 400 },
      );
    }

    const isOwner = session.user.householdId === householdId;
    const isAdmin = session.user.role === "ADMIN";

    if (!isAdmin && !isOwner) {
      return NextResponse.json(
        { error: "Tidak memiliki izin" },
        { status: 403 },
      );
    }

    const household = await db.household.findUnique({
      where: { id: householdId },
    });
    if (!household) {
      return NextResponse.json(
        { error: "Rumah tangga tidak ditemukan" },
        { status: 404 },
      );
    }

    const nikEncrypted = encryptNIK(nik);

    const familyMember = await db.familyMember.create({
      data: {
        name,
        nik,
        // nikEncrypted,
        relation,
        dateOfBirth: new Date(dateOfBirth),
        householdId,
      },
    });

    return NextResponse.json({
      success: true,
      familyMember: {
        ...familyMember,
        nik: decryptNIK(familyMember.nikEncrypted),
      },
    });
  } catch (error) {
    console.error("Create family member error:", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan pada server" },
      { status: 500 },
    );
  }
}
