import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { db } from "@/lib/db"
import { Religion, Occupation, BloodType, MaritalStatus } from "@prisma/client"

export async function POST(request: Request) {
  try {
    // Otentikasi: Cek session
    const session = await getServerSession(authOptions)

    if (!session) {
      return NextResponse.json(
        { success: false, message: "Tidak terautentikasi" },
        { status: 401 }
      )
    }

    // Ambil data dari request body
    const body = await request.json()
    const {
      name,
      nik,
      phone,
      dateOfBirth,
      religion,
      occupation,
      bloodType,
      maritalStatus,
      householdId,
    } = body

    // Validasi: Pastikan field wajib tidak kosong
    if (!name || !name.trim()) {
      return NextResponse.json(
        { success: false, message: "Nama wajib diisi" },
        { status: 400 }
      )
    }

    if (!nik || !nik.trim()) {
      return NextResponse.json(
        { success: false, message: "NIK wajib diisi" },
        { status: 400 }
      )
    }

    if (!phone || !phone.trim()) {
      return NextResponse.json(
        { success: false, message: "Nomor telepon wajib diisi" },
        { status: 400 }
      )
    }

    if (!dateOfBirth) {
      return NextResponse.json(
        { success: false, message: "Tanggal lahir wajib diisi" },
        { status: 400 }
      )
    }

    if (!householdId || !householdId.trim()) {
      return NextResponse.json(
        { success: false, message: "ID Kartu Keluarga wajib diisi" },
        { status: 400 }
      )
    }

    // Validasi enum religion
    if (religion && !Object.values(Religion).includes(religion)) {
      return NextResponse.json(
        { success: false, message: "Agama tidak valid" },
        { status: 400 }
      )
    }

    // Validasi enum occupation
    if (occupation && !Object.values(Occupation).includes(occupation)) {
      return NextResponse.json(
        { success: false, message: "Pekerjaan tidak valid" },
        { status: 400 }
      )
    }

    // Validasi enum bloodType
    if (bloodType && !Object.values(BloodType).includes(bloodType)) {
      return NextResponse.json(
        { success: false, message: "Golongan darah tidak valid" },
        { status: 400 }
      )
    }

    // Validasi enum maritalStatus
    if (maritalStatus && !Object.values(MaritalStatus).includes(maritalStatus)) {
      return NextResponse.json(
        { success: false, message: "Status perkawinan tidak valid" },
        { status: 400 }
      )
    }

    // Cek apakah householdId valid
    const household = await db.household.findUnique({
      where: { id: householdId },
    })

    if (!household) {
      return NextResponse.json(
        { success: false, message: "Kartu Keluarga tidak ditemukan" },
        { status: 404 }
      )
    }

    // Simpan data ke database menggunakan Prisma
    const result = await db.numpangKK.create({
      data: {
        name: name.trim(),
        nik: nik.trim(),
        phone: phone.trim(),
        dateOfBirth: new Date(dateOfBirth),
        religion: religion || Religion.ISLAM,
        occupation: occupation || Occupation.TIDAK_BEKERJA,
        bloodType: bloodType || BloodType.A,
        maritalStatus: maritalStatus || MaritalStatus.BELUM_MENIKAH,
        householdId: householdId.trim(),
      },
    })

    // Kembalikan response sukses
    return NextResponse.json({
      success: true,
      data: result,
    })
  } catch (error) {
    console.error("Error creating numpangKK:", error)
    return NextResponse.json(
      { success: false, message: "Terjadi kesalahan server" },
      { status: 500 }
    )
  }
}
