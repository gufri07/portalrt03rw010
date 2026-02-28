'use client';

import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Loader2, Home, Users, UserCircle, Phone, Mail, MapPin, Calendar } from 'lucide-react';

interface Household {
  id: string;
  fullName: string;
  nik: string;
  phone: string;
  dateOfBirth: string;
  religion: string;
  occupation: string;
  bloodType: string;
  maritalStatus: string;
  street: string;
  block: string;
  houseNumber: string;
  isAddressSameAsKTP: boolean;
  ktpAddress: string | null;
  houseOwnershipStatus: string;
  familyMembers: FamilyMember[];
  numpangKK: NumpangKK[];
  user?: {
    email: string;
    role: string;
  };
}

interface FamilyMember {
  id: string;
  name: string;
  nik: string;
  relation: string;
  dateOfBirth: string;
  dateOfDeath: string | null;
  religion: string;
  occupation: string;
  bloodType: string;
  maritalStatus: string;
  isInKK: boolean;
}

interface NumpangKK {
  id: string;
  name: string;
  nik: string;
  phone: string;
  dateOfBirth: string;
  religion: string;
  occupation: string;
  bloodType: string;
  maritalStatus: string;
}

const RELATION_LABELS: Record<string, string> = {
  KEPALA_KELUARGA: 'Kepala Keluarga',
  SUAMI: 'Suami',
  ISTRI: 'Istri',
  ANAK: 'Anak',
  ORANG_TUA: 'Orang Tua',
  MERTUA: 'Mertua',
  SAUDARA: 'Saudara',
  CUCU: 'Cucu',
  FAMILI_LAIN: 'Famili Lain',
};

const RELIGION_LABELS: Record<string, string> = {
  ISLAM: 'Islam',
  KRISTEN: 'Kristen',
  HINDU: 'Hindu',
  BUDHA: 'Budha',
};

const OCCUPATION_LABELS: Record<string, string> = {
  PNS: 'PNS',
  PENS_PNS: 'Pensiunan PNS',
  SWASTA: 'Swasta',
  PENS_SWASTA: 'Pensiunan Swasta',
  GURU: 'Guru',
  PELAJAR: 'Pelajar',
  POLISI: 'Polisi',
  TENTARA: 'Tentara',
  TIDAK_BEKERJA: 'Tidak Bekerja',
};

const MARITAL_STATUS_LABELS: Record<string, string> = {
  MENIKAH: 'Menikah',
  BELUM_MENIKAH: 'Belum Menikah',
  JANDA: 'Janda',
  DUDA: 'Duda',
};

const HOUSE_STATUS_LABELS: Record<string, string> = {
  MILIK_SENDIRI: 'Milik Sendiri',
  SEWA: 'Sewa',
  KONTRAK: 'Kontrak',
};

export function UserDashboard() {
  const { data: households, isLoading } = useQuery({
    queryKey: ['households'],
    queryFn: async () => {
      const res = await fetch('/api/households');
      if (!res.ok) throw new Error('Failed to fetch');
      return res.json() as Promise<Household[]>;
    },
  });

  const household = households?.[0];

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-green-600" />
      </div>
    );
  }

  if (!household) {
    return (
      <Card>
        <CardContent className="py-12 text-center">
          <p className="text-gray-500">Data rumah tangga tidak ditemukan</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header Card */}
      <Card>
        <CardHeader className="pb-4">
          <CardTitle className="text-lg flex items-center gap-2">
            <Home className="h-5 w-5 text-green-600" />
            Data Kepala Keluarga
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="flex items-center gap-2">
              <UserCircle className="h-4 w-4 text-gray-400" />
              <span className="text-gray-500">Nama:</span>
              <strong>{household.fullName}</strong>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-gray-500">NIK:</span>
              <strong className="font-mono">{household.nik}</strong>
            </div>
            <div className="flex items-center gap-2">
              <Phone className="h-4 w-4 text-gray-400" />
              <span className="text-gray-500">No. HP:</span>
              <strong>{household.phone}</strong>
            </div>
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-gray-400" />
              <span className="text-gray-500">Tgl Lahir:</span>
              <strong>{formatDate(household.dateOfBirth)}</strong>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-gray-500">Agama:</span>
              <strong>{RELIGION_LABELS[household.religion]}</strong>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-gray-500">Pekerjaan:</span>
              <strong>{OCCUPATION_LABELS[household.occupation]}</strong>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-gray-500">Gol. Darah:</span>
              <strong>{household.bloodType}</strong>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-gray-500">Status:</span>
              <strong>{MARITAL_STATUS_LABELS[household.maritalStatus]}</strong>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-gray-500">Status Rumah:</span>
              <Badge variant={household.houseOwnershipStatus === 'MILIK_SENDIRI' ? 'default' : 'secondary'}>
                {HOUSE_STATUS_LABELS[household.houseOwnershipStatus]}
              </Badge>
            </div>
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-gray-400" />
              <span className="text-gray-500">Alamat:</span>
              <strong>{household.street}, Blok {household.block} No. {household.houseNumber}</strong>
            </div>
            <div className="flex items-center gap-2">
              <Mail className="h-4 w-4 text-gray-400" />
              <span className="text-gray-500">Email:</span>
              <strong>{household.user?.email}</strong>
            </div>
          </div>
          {!household.isAddressSameAsKTP && household.ktpAddress && (
            <div className="mt-4 pt-4 border-t">
              <span className="text-gray-500">Alamat KTP:</span>
              <strong className="ml-2">{household.ktpAddress}</strong>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Family Members */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Users className="h-5 w-5 text-green-600" />
            Anggota Keluarga ({household.familyMembers?.length || 0})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {household.familyMembers?.length === 0 ? (
            <p className="text-gray-500 text-center py-4">Belum ada anggota keluarga</p>
          ) : (
            <div className="space-y-3">
              {household.familyMembers?.map((member) => (
                <div
                  key={member.id}
                  className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-medium">{member.name}</span>
                      <Badge variant={member.relation === 'KEPALA_KELUARGA' ? 'default' : 'secondary'}>
                        {RELATION_LABELS[member.relation]}
                      </Badge>
                      {member.dateOfDeath && (
                        <Badge variant="outline" className="text-gray-500">Almarhum</Badge>
                      )}
                      {!member.isInKK && (
                        <Badge variant="outline" className="text-gray-500">Tidak di KK</Badge>
                      )}
                    </div>
                    <div className="text-sm text-gray-500">
                      NIK: {member.nik} • Lahir: {formatDate(member.dateOfBirth)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Numpang KK */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <UserCircle className="h-5 w-5 text-blue-600" />
            Numpang KK ({household.numpangKK?.length || 0})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {household.numpangKK?.length === 0 ? (
            <p className="text-gray-500 text-center py-4">Belum ada data numpang KK</p>
          ) : (
            <div className="space-y-3">
              {household.numpangKK?.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-medium">{item.name}</span>
                      <Badge variant="outline" className="bg-blue-100">Numpang KK</Badge>
                    </div>
                    <div className="text-sm text-gray-500">
                      NIK: {item.nik} • HP: {item.phone} • Lahir: {formatDate(item.dateOfBirth)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
