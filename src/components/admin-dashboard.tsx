"use client";

import { useState, useEffect, useRef } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "@/hooks/use-toast";
import {
  Search,
  Plus,
  Pencil,
  Eye,
  Trash2,
  Users,
  Home,
  UserPlus,
  Loader2,
  X,
  Save,
  UserCircle,
} from "lucide-react";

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
  createdAt: string;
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
  KEPALA_KELUARGA: "Kepala Keluarga",
  SUAMI: "Suami",
  ISTRI: "Istri",
  ANAK: "Anak",
  ORANG_TUA: "Orang Tua",
  MERTUA: "Mertua",
  SAUDARA: "Saudara",
  CUCU: "Cucu",
  FAMILI_LAIN: "Famili Lain",
};

const RELIGION_LABELS: Record<string, string> = {
  ISLAM: "Islam",
  KRISTEN: "Kristen",
  HINDU: "Hindu",
  BUDHA: "Budha",
};

const OCCUPATION_LABELS: Record<string, string> = {
  PNS: "PNS",
  PENS_PNS: "Pensiunan PNS",
  SWASTA: "Swasta",
  PENS_SWASTA: "Pensiunan Swasta",
  GURU: "Guru",
  PELAJAR: "Pelajar",
  POLISI: "Polisi",
  TENTARA: "Tentara",
  TIDAK_BEKERJA: "Tidak Bekerja",
};

const BLOOD_TYPE_LABELS: Record<string, string> = {
  A: "A",
  B: "B",
  AB: "AB",
  O: "O",
};

const MARITAL_STATUS_LABELS: Record<string, string> = {
  MENIKAH: "Menikah",
  BELUM_MENIKAH: "Belum Menikah",
  JANDA: "Janda",
  DUDA: "Duda",
};

const HOUSE_STATUS_LABELS: Record<string, string> = {
  MILIK_SENDIRI: "Milik Sendiri",
  SEWA: "Sewa",
  KONTRAK: "Kontrak",
};

const STREET_OPTIONS = ["Jl. Maharta VI", "Jl. Maharta VII"] as const;

export function AdminDashboard() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [selectedHouseholdId, setSelectedHouseholdId] = useState<string | null>(
    null,
  );
  const [editHouseholdId, setEditHouseholdId] = useState<string | null>(null);
  const [deleteHousehold, setDeleteHousehold] = useState<Household | null>(
    null,
  );
  const [showAddHousehold, setShowAddHousehold] = useState(false);
  const [addFamilyMemberHouseholdId, setAddFamilyMemberHouseholdId] = useState<
    string | null
  >(null);
  const [editFamilyMember, setEditFamilyMember] = useState<{
    member: FamilyMember;
    householdId: string;
  } | null>(null);
  const [deleteFamilyMember, setDeleteFamilyMember] =
    useState<FamilyMember | null>(null);
  const [addNumpangKKHouseholdId, setAddNumpangKKHouseholdId] = useState<
    string | null
  >(null);
  const [editNumpangKK, setEditNumpangKK] = useState<{
    item: NumpangKK;
    householdId: string;
  } | null>(null);
  const [deleteNumpangKK, setDeleteNumpangKK] = useState<NumpangKK | null>(
    null,
  );

  // Use refs to store household IDs for callbacks
  const addFamilyMemberHouseholdIdRef = useRef<string | null>(null);
  const addNumpangKKHouseholdIdRef = useRef<string | null>(null);

  // Fetch households
  const { data: households, isLoading } = useQuery({
    queryKey: ["households", search],
    queryFn: async () => {
      const url = search
        ? `/api/households?search=${encodeURIComponent(search)}`
        : "/api/households";
      const res = await fetch(url);
      if (!res.ok) throw new Error("Failed to fetch");
      return res.json() as Promise<Household[]>;
    },
  });

  // Fetch selected household detail
  const { data: selectedHousehold } = useQuery({
    queryKey: ["household", selectedHouseholdId],
    queryFn: async () => {
      if (!selectedHouseholdId) return null;
      const res = await fetch(`/api/households/${selectedHouseholdId}`);
      if (!res.ok) throw new Error("Failed to fetch");
      return res.json() as Promise<Household>;
    },
    enabled: !!selectedHouseholdId,
  });

  // Delete mutation
  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(`/api/households/${id}`, { method: "DELETE" });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to delete");
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["households"] });
      setDeleteHousehold(null);
      toast({ title: "Berhasil", description: "Data KK berhasil dihapus" });
    },
    onError: (error: Error) => {
      toast({
        title: "Gagal",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString("id-ID", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  const handleViewHousehold = (household: Household) => {
    setSelectedHouseholdId(household.id);
    setEditHouseholdId(null);
  };

  const handleEditHousehold = (household: Household) => {
    setEditHouseholdId(household.id);
    setSelectedHouseholdId(null);
  };

  const handleBackToDetail = () => {
    if (editHouseholdId) {
      setSelectedHouseholdId(editHouseholdId);
      setEditHouseholdId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total KK</CardTitle>
            <Home className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{households?.length || 0}</div>
            <p className="text-xs text-gray-500">Kepala Keluarga</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Warga</CardTitle>
            <Users className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {households?.reduce(
                (acc, h) => acc + (h.familyMembers?.length || 0),
                0,
              ) || 0}
            </div>
            <p className="text-xs text-gray-500">Anggota Keluarga</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">
              Rumah Milik Sendiri
            </CardTitle>
            <Home className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {households?.filter(
                (h) => h.houseOwnershipStatus === "MILIK_SENDIRI",
              ).length || 0}
            </div>
            <p className="text-xs text-gray-500">Dari total KK</p>
          </CardContent>
        </Card>
      </div>

      {/* Search and Actions */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
          <Input
            placeholder="Cari nama atau alamat..."
            className="pl-10"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Button
          className="bg-green-600 hover:bg-green-700"
          onClick={() => setShowAddHousehold(true)}
        >
          <Plus className="h-4 w-4 mr-2" />
          Tambah KK Baru
        </Button>
      </div>

      {/* Households Table */}
      <Card>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-8 text-center">
              <Loader2 className="h-8 w-8 animate-spin mx-auto text-green-600" />
              <p className="mt-2 text-gray-500">Memuat data...</p>
            </div>
          ) : households?.length === 0 ? (
            <div className="p-8 text-center text-gray-500">
              {search ? "Tidak ada data yang cocok" : "Belum ada data KK"}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Nama Kepala Keluarga</TableHead>
                    <TableHead>NIK</TableHead>
                    <TableHead>Alamat</TableHead>
                    <TableHead>Status Rumah</TableHead>
                    <TableHead>Anggota</TableHead>
                    <TableHead className="text-right">Aksi</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {households?.map((household) => (
                    <TableRow key={household.id}>
                      <TableCell className="font-medium">
                        {household.fullName}
                      </TableCell>
                      <TableCell className="font-mono text-sm">
                        {household.nik}
                      </TableCell>
                      <TableCell className="max-w-xs truncate">
                        {household.street}, Blok {household.block} No.{" "}
                        {household.houseNumber}
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={
                            household.houseOwnershipStatus === "MILIK_SENDIRI"
                              ? "default"
                              : household.houseOwnershipStatus === "SEWA"
                                ? "secondary"
                                : "outline"
                          }
                        >
                          {HOUSE_STATUS_LABELS[household.houseOwnershipStatus]}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">
                          {household.familyMembers?.length || 0} orang
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleViewHousehold(household)}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleEditHousehold(household)}
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-red-600 hover:text-red-700"
                            onClick={() => setDeleteHousehold(household)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* View Household Dialog */}
      <Dialog
        open={!!selectedHouseholdId}
        onOpenChange={() => setSelectedHouseholdId(null)}
      >
        <DialogContent className="max-w-6xl h-[90vh] flex flex-col p-0">
          <DialogHeader className="px-6 pt-6 pb-2 flex-shrink-0">
            <DialogTitle>Detail Keluarga</DialogTitle>
            <DialogDescription>
              Informasi lengkap kepala keluarga dan anggota
            </DialogDescription>
          </DialogHeader>
          {selectedHousehold && (
            <div className="flex-1 overflow-y-auto px-6">
              <div className="space-y-6 pb-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                      <Home className="h-5 w-5 text-green-600" />
                      Kepala Keluarga
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm">
                      <div>
                        <span className="text-gray-500">Nama:</span>{" "}
                        <strong>{selectedHousehold.fullName}</strong>
                      </div>
                      <div>
                        <span className="text-gray-500">NIK:</span>{" "}
                        <strong className="font-mono">
                          {selectedHousehold.nik}
                        </strong>
                      </div>
                      <div>
                        <span className="text-gray-500">No. HP:</span>{" "}
                        <strong>{selectedHousehold.phone}</strong>
                      </div>
                      <div>
                        <span className="text-gray-500">Tgl Lahir:</span>{" "}
                        <strong>
                          {formatDate(selectedHousehold.dateOfBirth)}
                        </strong>
                      </div>
                      <div>
                        <span className="text-gray-500">Agama:</span>{" "}
                        <strong>
                          {RELIGION_LABELS[selectedHousehold.religion]}
                        </strong>
                      </div>
                      <div>
                        <span className="text-gray-500">Pekerjaan:</span>{" "}
                        <strong>
                          {OCCUPATION_LABELS[selectedHousehold.occupation]}
                        </strong>
                      </div>
                      <div>
                        <span className="text-gray-500">Gol. Darah:</span>{" "}
                        <strong>{selectedHousehold.bloodType}</strong>
                      </div>
                      <div>
                        <span className="text-gray-500">Status:</span>{" "}
                        <strong>
                          {
                            MARITAL_STATUS_LABELS[
                              selectedHousehold.maritalStatus
                            ]
                          }
                        </strong>
                      </div>
                      <div>
                        <span className="text-gray-500">Status Rumah:</span>{" "}
                        <strong>
                          {
                            HOUSE_STATUS_LABELS[
                              selectedHousehold.houseOwnershipStatus
                            ]
                          }
                        </strong>
                      </div>
                      <div>
                        <span className="text-gray-500">Jalan:</span>{" "}
                        <strong>{selectedHousehold.street}</strong>
                      </div>
                      <div>
                        <span className="text-gray-500">Blok:</span>{" "}
                        <strong>{selectedHousehold.block}</strong>
                      </div>
                      <div>
                        <span className="text-gray-500">No. Rumah:</span>{" "}
                        <strong>{selectedHousehold.houseNumber}</strong>
                      </div>
                      {!selectedHousehold.isAddressSameAsKTP &&
                        selectedHousehold.ktpAddress && (
                          <div className="col-span-2 md:col-span-3">
                            <span className="text-gray-500">Alamat KTP:</span>{" "}
                            <strong>{selectedHousehold.ktpAddress}</strong>
                          </div>
                        )}
                      <div>
                        <span className="text-gray-500">Email:</span>{" "}
                        <strong>{selectedHousehold.user?.email}</strong>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Tabs defaultValue="family">
                  <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="family">
                      <Users className="h-4 w-4 mr-2" />
                      Anggota Keluarga (
                      {selectedHousehold.familyMembers?.length || 0})
                    </TabsTrigger>
                    <TabsTrigger value="numpang">
                      <UserCircle className="h-4 w-4 mr-2" />
                      Numpang KK ({selectedHousehold.numpangKK?.length || 0})
                    </TabsTrigger>
                  </TabsList>

                  <TabsContent value="family" className="mt-4">
                    <div className="flex justify-end mb-3">
                      <Button
                        size="sm"
                        className="bg-green-600 hover:bg-green-700"
                        onClick={() => {
                          addFamilyMemberHouseholdIdRef.current =
                            selectedHousehold.id;
                          setAddFamilyMemberHouseholdId(selectedHousehold.id);
                          setSelectedHouseholdId(null);
                        }}
                      >
                        <UserPlus className="h-4 w-4 mr-1" />
                        Tambah Anggota
                      </Button>
                    </div>
                    {selectedHousehold.familyMembers?.length === 0 ? (
                      <p className="text-gray-500 text-center py-4">
                        Belum ada anggota keluarga
                      </p>
                    ) : (
                      <div className="space-y-3">
                        {selectedHousehold.familyMembers?.map((member) => (
                          <div
                            key={member.id}
                            className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg"
                          >
                            <div>
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="font-medium">
                                  {member.name}
                                </span>
                                <Badge
                                  variant={
                                    member.relation === "KEPALA_KELUARGA"
                                      ? "default"
                                      : "secondary"
                                  }
                                >
                                  {RELATION_LABELS[member.relation]}
                                </Badge>
                                {member.dateOfDeath && (
                                  <Badge
                                    variant="outline"
                                    className="text-gray-500"
                                  >
                                    Almarhum
                                  </Badge>
                                )}
                                {!member.isInKK && (
                                  <Badge
                                    variant="outline"
                                    className="text-gray-500"
                                  >
                                    Tidak di KK
                                  </Badge>
                                )}
                              </div>
                              <div className="text-sm text-gray-500">
                                NIK: {member.nik} • Lahir:{" "}
                                {formatDate(member.dateOfBirth)}
                              </div>
                            </div>
                            <div className="flex gap-2">
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => {
                                  setEditFamilyMember({
                                    member,
                                    householdId: selectedHousehold.id,
                                  });
                                  setSelectedHouseholdId(null);
                                }}
                              >
                                <Pencil className="h-4 w-4" />
                              </Button>
                              {member.relation !== "KEPALA_KELUARGA" && (
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="text-red-600 hover:text-red-700"
                                  onClick={() => setDeleteFamilyMember(member)}
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </TabsContent>

                  <TabsContent value="numpang" className="mt-4">
                    <div className="flex justify-end mb-3">
                      <Button
                        size="sm"
                        className="bg-green-600 hover:bg-green-700"
                        onClick={() => {
                          addNumpangKKHouseholdIdRef.current =
                            selectedHousehold.id;
                          setAddNumpangKKHouseholdId(selectedHousehold.id);
                          setSelectedHouseholdId(null);
                        }}
                      >
                        <UserPlus className="h-4 w-4 mr-1" />
                        Tambah Numpang KK
                      </Button>
                    </div>
                    {selectedHousehold.numpangKK?.length === 0 ? (
                      <p className="text-gray-500 text-center py-4">
                        Belum ada data numpang KK
                      </p>
                    ) : (
                      <div className="space-y-3">
                        {selectedHousehold.numpangKK?.map((item) => (
                          <div
                            key={item.id}
                            className="flex items-center justify-between p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg"
                          >
                            <div>
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="font-medium">{item.name}</span>
                                <Badge
                                  variant="outline"
                                  className="bg-blue-100"
                                >
                                  Numpang KK
                                </Badge>
                              </div>
                              <div className="text-sm text-gray-500">
                                NIK: {item.nik} • HP: {item.phone} • Lahir:{" "}
                                {formatDate(item.dateOfBirth)}
                              </div>
                            </div>
                            <div className="flex gap-2">
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => {
                                  setEditNumpangKK({
                                    item,
                                    householdId: selectedHousehold.id,
                                  });
                                  setSelectedHouseholdId(null);
                                }}
                              >
                                <Pencil className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                className="text-red-600 hover:text-red-700"
                                onClick={() => setDeleteNumpangKK(item)}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </TabsContent>
                </Tabs>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Edit Household Dialog */}
      <EditHouseholdDialog
        householdId={editHouseholdId}
        onClose={() => setEditHouseholdId(null)}
        onBack={handleBackToDetail}
      />

      {/* Delete Confirmation */}
      <AlertDialog
        open={!!deleteHousehold}
        onOpenChange={() => setDeleteHousehold(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus Data KK</AlertDialogTitle>
            <AlertDialogDescription>
              Apakah Anda yakin ingin menghapus data KK{" "}
              <strong>{deleteHousehold?.fullName}</strong>? Tindakan ini tidak
              dapat dibatalkan.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction
              className="bg-red-600 hover:bg-red-700"
              onClick={() => {
                if (deleteHousehold) {
                  deleteMutation.mutate(deleteHousehold.id);
                }
              }}
              disabled={deleteMutation.isPending}
            >
              {deleteMutation.isPending && (
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
              )}
              Hapus
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Add Household Dialog */}
      <AddHouseholdDialog
        open={showAddHousehold}
        onClose={() => setShowAddHousehold(false)}
      />

      {/* Add Family Member Dialog */}
      <AddFamilyMemberDialog
        householdId={addFamilyMemberHouseholdId}
        onClose={() => setAddFamilyMemberHouseholdId(null)}
        onSaved={() => {
          const householdId = addFamilyMemberHouseholdIdRef.current;
          if (householdId) {
            setSelectedHouseholdId(householdId);
          }
          setAddFamilyMemberHouseholdId(null);
          addFamilyMemberHouseholdIdRef.current = null;
        }}
      />

      {/* Edit Family Member Dialog */}
      <EditFamilyMemberDialog
        member={editFamilyMember}
        onClose={() => setEditFamilyMember(null)}
        onSaved={() => {
          if (editFamilyMember) {
            setSelectedHouseholdId(editFamilyMember.householdId);
          }
          setEditFamilyMember(null);
        }}
      />

      {/* Delete Family Member Dialog */}
      <DeleteFamilyMemberDialog
        member={deleteFamilyMember}
        onClose={() => setDeleteFamilyMember(null)}
      />

      {/* Add Numpang KK Dialog */}
      <AddNumpangKKDialog
        householdId={addNumpangKKHouseholdId}
        onClose={() => setAddNumpangKKHouseholdId(null)}
        onSaved={() => {
          const householdId = addNumpangKKHouseholdIdRef.current;
          if (householdId) {
            setSelectedHouseholdId(householdId);
          }
          setAddNumpangKKHouseholdId(null);
          addNumpangKKHouseholdIdRef.current = null;
        }}
      />

      {/* Edit Numpang KK Dialog */}
      <EditNumpangKKDialog
        data={editNumpangKK}
        onClose={() => setEditNumpangKK(null)}
        onSaved={() => {
          if (editNumpangKK) {
            setSelectedHouseholdId(editNumpangKK.householdId);
          }
          setEditNumpangKK(null);
        }}
      />

      {/* Delete Numpang KK Dialog */}
      <DeleteNumpangKKDialog
        data={deleteNumpangKK}
        onClose={() => setDeleteNumpangKK(null)}
      />
    </div>
  );
}

// Edit Household Dialog Component
function EditHouseholdDialog({
  householdId,
  onClose,
  onBack,
}: {
  householdId: string | null;
  onClose: () => void;
  onBack: () => void;
}) {
  const queryClient = useQueryClient();
  const [loading, setLoading] = useState(false);
  const [isAddressSameAsKTP, setIsAddressSameAsKTP] = useState(true);

  const [formData, setFormData] = useState({
    fullName: "",
    nik: "",
    phone: "",
    dateOfBirth: "",
    religion: "ISLAM",
    occupation: "TIDAK_BEKERJA",
    bloodType: "A",
    maritalStatus: "BELUM_MENIKAH",
    street: "Jl. Maharta VI",
    block: "",
    houseNumber: "",
    ktpAddress: "",
    houseOwnershipStatus: "MILIK_SENDIRI",
  });

  useEffect(() => {
    if (householdId) {
      fetch(`/api/households/${householdId}`)
        .then((res) => res.json())
        .then((data) => {
          setFormData({
            fullName: data.fullName,
            nik: data.nik,
            phone: data.phone,
            dateOfBirth: new Date(data.dateOfBirth).toISOString().split("T")[0],
            religion: data.religion,
            occupation: data.occupation,
            bloodType: data.bloodType,
            maritalStatus: data.maritalStatus,
            street: data.street,
            block: data.block,
            houseNumber: data.houseNumber,
            ktpAddress: data.ktpAddress || "",
            houseOwnershipStatus: data.houseOwnershipStatus,
          });
          setIsAddressSameAsKTP(data.isAddressSameAsKTP);
        });
    }
  }, [householdId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!householdId) return;
    setLoading(true);

    try {
      const res = await fetch(`/api/households/${householdId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          isAddressSameAsKTP,
          ktpAddress: isAddressSameAsKTP ? null : formData.ktpAddress,
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error);
      }

      queryClient.invalidateQueries({ queryKey: ["households"] });
      queryClient.invalidateQueries({ queryKey: ["household", householdId] });
      toast({ title: "Berhasil", description: "Data KK berhasil diperbarui" });
      onBack();
    } catch (error) {
      toast({
        title: "Gagal",
        description: (error as Error).message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={!!householdId} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Edit Data KK</DialogTitle>
          <DialogDescription>
            Perbarui informasi kepala keluarga
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Nama Lengkap *</Label>
              <Input
                value={formData.fullName}
                onChange={(e) =>
                  setFormData({ ...formData, fullName: e.target.value })
                }
                required
              />
            </div>
            <div className="space-y-2">
              <Label>NIK (16 digit) *</Label>
              <Input
                value={formData.nik}
                onChange={(e) =>
                  setFormData({ ...formData, nik: e.target.value })
                }
                maxLength={16}
                required
              />
            </div>
            <div className="space-y-2">
              <Label>No. HP *</Label>
              <Input
                value={formData.phone}
                onChange={(e) =>
                  setFormData({ ...formData, phone: e.target.value })
                }
                required
              />
            </div>
            <div className="space-y-2">
              <Label>Tanggal Lahir *</Label>
              <Input
                type="date"
                value={formData.dateOfBirth}
                onChange={(e) =>
                  setFormData({ ...formData, dateOfBirth: e.target.value })
                }
                required
              />
            </div>
            <div className="space-y-2">
              <Label>Agama</Label>
              <Select
                value={formData.religion}
                onValueChange={(v) => setFormData({ ...formData, religion: v })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(RELIGION_LABELS).map(([value, label]) => (
                    <SelectItem key={value} value={value}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Pekerjaan</Label>
              <Select
                value={formData.occupation}
                onValueChange={(v) =>
                  setFormData({ ...formData, occupation: v })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(OCCUPATION_LABELS).map(([value, label]) => (
                    <SelectItem key={value} value={value}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Golongan Darah</Label>
              <Select
                value={formData.bloodType}
                onValueChange={(v) =>
                  setFormData({ ...formData, bloodType: v })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(BLOOD_TYPE_LABELS).map(([value, label]) => (
                    <SelectItem key={value} value={value}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Status Pernikahan</Label>
              <Select
                value={formData.maritalStatus}
                onValueChange={(v) =>
                  setFormData({ ...formData, maritalStatus: v })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(MARITAL_STATUS_LABELS).map(
                    ([value, label]) => (
                      <SelectItem key={value} value={value}>
                        {label}
                      </SelectItem>
                    ),
                  )}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="border-t pt-4">
            <h4 className="font-medium mb-3">Alamat</h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label>Jalan *</Label>
                <Select
                  value={formData.street}
                  onValueChange={(v) => setFormData({ ...formData, street: v })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {STREET_OPTIONS.map((street) => (
                      <SelectItem key={street} value={street}>
                        {street}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Blok *</Label>
                <Input
                  value={formData.block}
                  onChange={(e) =>
                    setFormData({ ...formData, block: e.target.value })
                  }
                  required
                />
              </div>
              <div className="space-y-2">
                <Label>No. Rumah *</Label>
                <Input
                  value={formData.houseNumber}
                  onChange={(e) =>
                    setFormData({ ...formData, houseNumber: e.target.value })
                  }
                  required
                />
              </div>
            </div>

            <div className="mt-4 space-y-3">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="isAddressSameAsKTP"
                  checked={isAddressSameAsKTP}
                  onCheckedChange={(checked) =>
                    setIsAddressSameAsKTP(checked as boolean)
                  }
                />
                <label htmlFor="isAddressSameAsKTP" className="text-sm">
                  Alamat sama dengan KTP
                </label>
              </div>

              {!isAddressSameAsKTP && (
                <div className="space-y-2">
                  <Label>Alamat KTP</Label>
                  <Input
                    value={formData.ktpAddress}
                    onChange={(e) =>
                      setFormData({ ...formData, ktpAddress: e.target.value })
                    }
                    placeholder="Masukkan alamat sesuai KTP"
                  />
                </div>
              )}
            </div>

            <div className="mt-4 space-y-2">
              <Label>Status Kepemilikan Rumah</Label>
              <Select
                value={formData.houseOwnershipStatus}
                onValueChange={(v) =>
                  setFormData({ ...formData, houseOwnershipStatus: v })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(HOUSE_STATUS_LABELS).map(([value, label]) => (
                    <SelectItem key={value} value={value}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-4">
            <Button type="button" variant="outline" onClick={onClose}>
              <X className="h-4 w-4 mr-2" />
              Batal
            </Button>
            <Button
              type="submit"
              disabled={loading}
              className="bg-green-600 hover:bg-green-700"
            >
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
              ) : (
                <Save className="h-4 w-4 mr-2" />
              )}
              Simpan
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

// Add Household Dialog Component
function AddHouseholdDialog({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const queryClient = useQueryClient();
  const [loading, setLoading] = useState(false);
  const [isAddressSameAsKTP, setIsAddressSameAsKTP] = useState(true);

  const [formData, setFormData] = useState({
    fullName: "",
    nik: "",
    phone: "",
    dateOfBirth: "",
    religion: "ISLAM",
    occupation: "TIDAK_BEKERJA",
    bloodType: "A",
    maritalStatus: "BELUM_MENIKAH",
    street: "Jl. Maharta VI",
    block: "",
    houseNumber: "",
    ktpAddress: "",
    houseOwnershipStatus: "MILIK_SENDIRI",
    email: "",
    password: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await fetch("/api/households", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          isAddressSameAsKTP,
          ktpAddress: isAddressSameAsKTP ? null : formData.ktpAddress,
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error);
      }

      queryClient.invalidateQueries({ queryKey: ["households"] });
      toast({ title: "Berhasil", description: "Data KK berhasil ditambahkan" });
      onClose();
      setFormData({
        fullName: "",
        nik: "",
        phone: "",
        dateOfBirth: "",
        religion: "ISLAM",
        occupation: "TIDAK_BEKERJA",
        bloodType: "A",
        maritalStatus: "BELUM_MENIKAH",
        street: "Jl. Maharta VI",
        block: "",
        houseNumber: "",
        ktpAddress: "",
        houseOwnershipStatus: "MILIK_SENDIRI",
        email: "",
        password: "",
      });
      setIsAddressSameAsKTP(true);
    } catch (error) {
      toast({
        title: "Gagal",
        description: (error as Error).message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Tambah KK Baru</DialogTitle>
          <DialogDescription>
            Tambahkan data kepala keluarga baru
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Nama Lengkap *</Label>
              <Input
                value={formData.fullName}
                onChange={(e) =>
                  setFormData({ ...formData, fullName: e.target.value })
                }
                required
              />
            </div>
            <div className="space-y-2">
              <Label>NIK (16 digit) *</Label>
              <Input
                value={formData.nik}
                onChange={(e) =>
                  setFormData({ ...formData, nik: e.target.value })
                }
                maxLength={16}
                required
              />
            </div>
            <div className="space-y-2">
              <Label>No. HP *</Label>
              <Input
                value={formData.phone}
                onChange={(e) =>
                  setFormData({ ...formData, phone: e.target.value })
                }
                required
              />
            </div>
            <div className="space-y-2">
              <Label>Tanggal Lahir *</Label>
              <Input
                type="date"
                value={formData.dateOfBirth}
                onChange={(e) =>
                  setFormData({ ...formData, dateOfBirth: e.target.value })
                }
                required
              />
            </div>
            <div className="space-y-2">
              <Label>Agama</Label>
              <Select
                value={formData.religion}
                onValueChange={(v) => setFormData({ ...formData, religion: v })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(RELIGION_LABELS).map(([value, label]) => (
                    <SelectItem key={value} value={value}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Pekerjaan</Label>
              <Select
                value={formData.occupation}
                onValueChange={(v) =>
                  setFormData({ ...formData, occupation: v })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(OCCUPATION_LABELS).map(([value, label]) => (
                    <SelectItem key={value} value={value}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Golongan Darah</Label>
              <Select
                value={formData.bloodType}
                onValueChange={(v) =>
                  setFormData({ ...formData, bloodType: v })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(BLOOD_TYPE_LABELS).map(([value, label]) => (
                    <SelectItem key={value} value={value}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Status Pernikahan</Label>
              <Select
                value={formData.maritalStatus}
                onValueChange={(v) =>
                  setFormData({ ...formData, maritalStatus: v })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(MARITAL_STATUS_LABELS).map(
                    ([value, label]) => (
                      <SelectItem key={value} value={value}>
                        {label}
                      </SelectItem>
                    ),
                  )}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="border-t pt-4">
            <h4 className="font-medium mb-3">Alamat</h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label>Jalan *</Label>
                <Select
                  value={formData.street}
                  onValueChange={(v) => setFormData({ ...formData, street: v })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {STREET_OPTIONS.map((street) => (
                      <SelectItem key={street} value={street}>
                        {street}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Blok *</Label>
                <Input
                  value={formData.block}
                  onChange={(e) =>
                    setFormData({ ...formData, block: e.target.value })
                  }
                  required
                />
              </div>
              <div className="space-y-2">
                <Label>No. Rumah *</Label>
                <Input
                  value={formData.houseNumber}
                  onChange={(e) =>
                    setFormData({ ...formData, houseNumber: e.target.value })
                  }
                  required
                />
              </div>
            </div>

            <div className="mt-4 space-y-3">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="addIsAddressSameAsKTP"
                  checked={isAddressSameAsKTP}
                  onCheckedChange={(checked) =>
                    setIsAddressSameAsKTP(checked as boolean)
                  }
                />
                <label htmlFor="addIsAddressSameAsKTP" className="text-sm">
                  Alamat sama dengan KTP
                </label>
              </div>

              {!isAddressSameAsKTP && (
                <div className="space-y-2">
                  <Label>Alamat KTP</Label>
                  <Input
                    value={formData.ktpAddress}
                    onChange={(e) =>
                      setFormData({ ...formData, ktpAddress: e.target.value })
                    }
                    placeholder="Masukkan alamat sesuai KTP"
                  />
                </div>
              )}
            </div>

            <div className="mt-4 space-y-2">
              <Label>Status Kepemilikan Rumah</Label>
              <Select
                value={formData.houseOwnershipStatus}
                onValueChange={(v) =>
                  setFormData({ ...formData, houseOwnershipStatus: v })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(HOUSE_STATUS_LABELS).map(([value, label]) => (
                    <SelectItem key={value} value={value}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="border-t pt-4">
            <h4 className="font-medium mb-3">Akun Login</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Email *</Label>
                <Input
                  type="email"
                  value={formData.email}
                  onChange={(e) =>
                    setFormData({ ...formData, email: e.target.value })
                  }
                  required
                />
              </div>
              <div className="space-y-2">
                <Label>Password *</Label>
                <Input
                  type="password"
                  value={formData.password}
                  onChange={(e) =>
                    setFormData({ ...formData, password: e.target.value })
                  }
                  required
                />
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-4">
            <Button type="button" variant="outline" onClick={onClose}>
              <X className="h-4 w-4 mr-2" />
              Batal
            </Button>
            <Button
              type="submit"
              disabled={loading}
              className="bg-green-600 hover:bg-green-700"
            >
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
              ) : (
                <Save className="h-4 w-4 mr-2" />
              )}
              Simpan
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

// Add Family Member Dialog
function AddFamilyMemberDialog({
  householdId,
  onClose,
  onSaved,
}: {
  householdId: string | null;
  onClose: () => void;
  onSaved: () => void;
}) {
  const queryClient = useQueryClient();
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    nik: "",
    relation: "ANAK",
    dateOfBirth: "",
    dateOfDeath: "",
    religion: "ISLAM",
    occupation: "TIDAK_BEKERJA",
    bloodType: "A",
    maritalStatus: "BELUM_MENIKAH",
    isInKK: true,
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!householdId) return;
    setLoading(true);

    try {
      const res = await fetch("/api/family-members", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          householdId,
          dateOfDeath: formData.dateOfDeath || null,
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error);
      }

      queryClient.invalidateQueries({ queryKey: ["households"] });
      queryClient.invalidateQueries({ queryKey: ["household", householdId] });
      toast({
        title: "Berhasil",
        description: "Anggota keluarga berhasil ditambahkan",
      });
      onSaved();
    } catch (error) {
      toast({
        title: "Gagal",
        description: (error as Error).message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={!!householdId} onOpenChange={onClose}>
      <DialogContent className="max-w-xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Tambah Anggota Keluarga</DialogTitle>
          <DialogDescription>Tambahkan anggota keluarga baru</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Nama Lengkap *</Label>
              <Input
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
                required
              />
            </div>
            <div className="space-y-2">
              <Label>NIK (16 digit) *</Label>
              <Input
                value={formData.nik}
                onChange={(e) =>
                  setFormData({ ...formData, nik: e.target.value })
                }
                maxLength={16}
                required
              />
            </div>
            <div className="space-y-2">
              <Label>Hubungan *</Label>
              <Select
                value={formData.relation}
                onValueChange={(v) => setFormData({ ...formData, relation: v })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(RELATION_LABELS).map(([value, label]) => (
                    <SelectItem
                      key={value}
                      value={value}
                      disabled={value === "KEPALA_KELUARGA"}
                    >
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Tanggal Lahir *</Label>
              <Input
                type="date"
                value={formData.dateOfBirth}
                onChange={(e) =>
                  setFormData({ ...formData, dateOfBirth: e.target.value })
                }
                required
              />
            </div>
            <div className="space-y-2">
              <Label>Tanggal Wafat (jika ada)</Label>
              <Input
                type="date"
                value={formData.dateOfDeath}
                onChange={(e) =>
                  setFormData({ ...formData, dateOfDeath: e.target.value })
                }
              />
            </div>
            <div className="space-y-2">
              <Label>Agama</Label>
              <Select
                value={formData.religion}
                onValueChange={(v) => setFormData({ ...formData, religion: v })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(RELIGION_LABELS).map(([value, label]) => (
                    <SelectItem key={value} value={value}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Pekerjaan</Label>
              <Select
                value={formData.occupation}
                onValueChange={(v) =>
                  setFormData({ ...formData, occupation: v })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(OCCUPATION_LABELS).map(([value, label]) => (
                    <SelectItem key={value} value={value}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Golongan Darah</Label>
              <Select
                value={formData.bloodType}
                onValueChange={(v) =>
                  setFormData({ ...formData, bloodType: v })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(BLOOD_TYPE_LABELS).map(([value, label]) => (
                    <SelectItem key={value} value={value}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Status Pernikahan</Label>
              <Select
                value={formData.maritalStatus}
                onValueChange={(v) =>
                  setFormData({ ...formData, maritalStatus: v })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(MARITAL_STATUS_LABELS).map(
                    ([value, label]) => (
                      <SelectItem key={value} value={value}>
                        {label}
                      </SelectItem>
                    ),
                  )}
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-center space-x-2 pt-6">
              <Checkbox
                id="isInKK"
                checked={formData.isInKK}
                onCheckedChange={(checked) =>
                  setFormData({ ...formData, isInKK: checked as boolean })
                }
              />
              <label htmlFor="isInKK" className="text-sm">
                Ada di Kartu Keluarga
              </label>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-4">
            <Button type="button" variant="outline" onClick={onClose}>
              Batal
            </Button>
            <Button
              type="submit"
              disabled={loading}
              className="bg-green-600 hover:bg-green-700"
            >
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
              ) : null}
              Simpan
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

// Edit Family Member Dialog
function EditFamilyMemberDialog({
  member,
  onClose,
  onSaved,
}: {
  member: { member: FamilyMember; householdId: string } | null;
  onClose: () => void;
  onSaved: () => void;
}) {
  const queryClient = useQueryClient();
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    nik: "",
    relation: "ANAK",
    dateOfBirth: "",
    dateOfDeath: "",
    religion: "ISLAM",
    occupation: "TIDAK_BEKERJA",
    bloodType: "A",
    maritalStatus: "BELUM_MENIKAH",
    isInKK: true,
  });

  useEffect(() => {
    if (member) {
      setFormData({
        name: member.member.name,
        nik: member.member.nik,
        relation: member.member.relation,
        dateOfBirth: new Date(member.member.dateOfBirth)
          .toISOString()
          .split("T")[0],
        dateOfDeath: member.member.dateOfDeath
          ? new Date(member.member.dateOfDeath).toISOString().split("T")[0]
          : "",
        religion: member.member.religion,
        occupation: member.member.occupation,
        bloodType: member.member.bloodType,
        maritalStatus: member.member.maritalStatus,
        isInKK: member.member.isInKK,
      });
    }
  }, [member]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!member) return;
    setLoading(true);

    try {
      const res = await fetch(`/api/family-members/${member.member.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          dateOfDeath: formData.dateOfDeath || null,
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error);
      }

      queryClient.invalidateQueries({ queryKey: ["households"] });
      queryClient.invalidateQueries({
        queryKey: ["household", member.householdId],
      });
      toast({
        title: "Berhasil",
        description: "Anggota keluarga berhasil diperbarui",
      });
      onSaved();
    } catch (error) {
      toast({
        title: "Gagal",
        description: (error as Error).message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={!!member} onOpenChange={onClose}>
      <DialogContent className="max-w-xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Edit Anggota Keluarga</DialogTitle>
          <DialogDescription>
            Perbarui informasi anggota keluarga
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Nama Lengkap *</Label>
              <Input
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
                required
              />
            </div>
            <div className="space-y-2">
              <Label>NIK (16 digit) *</Label>
              <Input
                value={formData.nik}
                onChange={(e) =>
                  setFormData({ ...formData, nik: e.target.value })
                }
                maxLength={16}
                required
              />
            </div>
            <div className="space-y-2">
              <Label>Hubungan *</Label>
              <Select
                value={formData.relation}
                onValueChange={(v) => setFormData({ ...formData, relation: v })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(RELATION_LABELS).map(([value, label]) => (
                    <SelectItem
                      key={value}
                      value={value}
                      disabled={value === "KEPALA_KELUARGA"}
                    >
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Tanggal Lahir *</Label>
              <Input
                type="date"
                value={formData.dateOfBirth}
                onChange={(e) =>
                  setFormData({ ...formData, dateOfBirth: e.target.value })
                }
                required
              />
            </div>
            <div className="space-y-2">
              <Label>Tanggal Wafat (jika ada)</Label>
              <Input
                type="date"
                value={formData.dateOfDeath}
                onChange={(e) =>
                  setFormData({ ...formData, dateOfDeath: e.target.value })
                }
              />
            </div>
            <div className="space-y-2">
              <Label>Agama</Label>
              <Select
                value={formData.religion}
                onValueChange={(v) => setFormData({ ...formData, religion: v })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(RELIGION_LABELS).map(([value, label]) => (
                    <SelectItem key={value} value={value}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Pekerjaan</Label>
              <Select
                value={formData.occupation}
                onValueChange={(v) =>
                  setFormData({ ...formData, occupation: v })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(OCCUPATION_LABELS).map(([value, label]) => (
                    <SelectItem key={value} value={value}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Golongan Darah</Label>
              <Select
                value={formData.bloodType}
                onValueChange={(v) =>
                  setFormData({ ...formData, bloodType: v })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(BLOOD_TYPE_LABELS).map(([value, label]) => (
                    <SelectItem key={value} value={value}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Status Pernikahan</Label>
              <Select
                value={formData.maritalStatus}
                onValueChange={(v) =>
                  setFormData({ ...formData, maritalStatus: v })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(MARITAL_STATUS_LABELS).map(
                    ([value, label]) => (
                      <SelectItem key={value} value={value}>
                        {label}
                      </SelectItem>
                    ),
                  )}
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-center space-x-2 pt-6">
              <Checkbox
                id="editIsInKK"
                checked={formData.isInKK}
                onCheckedChange={(checked) =>
                  setFormData({ ...formData, isInKK: checked as boolean })
                }
              />
              <label htmlFor="editIsInKK" className="text-sm">
                Ada di Kartu Keluarga
              </label>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-4">
            <Button type="button" variant="outline" onClick={onClose}>
              Batal
            </Button>
            <Button
              type="submit"
              disabled={loading}
              className="bg-green-600 hover:bg-green-700"
            >
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
              ) : null}
              Simpan
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

// Delete Family Member Dialog
function DeleteFamilyMemberDialog({
  member,
  onClose,
}: {
  member: FamilyMember | null;
  onClose: () => void;
}) {
  const queryClient = useQueryClient();
  const [loading, setLoading] = useState(false);

  const handleDelete = async () => {
    if (!member) return;
    setLoading(true);

    try {
      const res = await fetch(`/api/family-members/${member.id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Failed to delete");

      queryClient.invalidateQueries({ queryKey: ["households"] });
      toast({
        title: "Berhasil",
        description: "Anggota keluarga berhasil dihapus",
      });
      onClose();
    } catch {
      toast({
        title: "Gagal",
        description: "Gagal menghapus anggota keluarga",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <AlertDialog open={!!member} onOpenChange={onClose}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Hapus Anggota Keluarga</AlertDialogTitle>
          <AlertDialogDescription>
            Apakah Anda yakin ingin menghapus <strong>{member?.name}</strong>?
            Tindakan ini tidak dapat dibatalkan.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Batal</AlertDialogCancel>
          <AlertDialogAction
            className="bg-red-600 hover:bg-red-700"
            onClick={handleDelete}
            disabled={loading}
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
            Hapus
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

// Add Numpang KK Dialog
function AddNumpangKKDialog({
  householdId,
  onClose,
  onSaved,
}: {
  householdId: string | null;
  onClose: () => void;
  onSaved: () => void;
}) {
  const queryClient = useQueryClient();
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    nik: "",
    phone: "",
    dateOfBirth: "",
    religion: "ISLAM",
    occupation: "TIDAK_BEKERJA",
    bloodType: "A",
    maritalStatus: "BELUM_MENIKAH",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!householdId) return;
    setLoading(true);

    try {
      const res = await fetch("/api/numpang-kk", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...formData, householdId }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error);
      }

      queryClient.invalidateQueries({ queryKey: ["households"] });
      queryClient.invalidateQueries({ queryKey: ["household", householdId] });
      toast({
        title: "Berhasil",
        description: "Data Numpang KK berhasil ditambahkan",
      });
      onSaved();
    } catch (error) {
      toast({
        title: "Gagal",
        description: (error as Error).message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={!!householdId} onOpenChange={onClose}>
      <DialogContent className="max-w-xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Tambah Numpang KK</DialogTitle>
          <DialogDescription>
            Tambahkan orang yang numpang di KK ini
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Nama Lengkap *</Label>
              <Input
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
                required
              />
            </div>
            <div className="space-y-2">
              <Label>NIK (16 digit) *</Label>
              <Input
                value={formData.nik}
                onChange={(e) =>
                  setFormData({ ...formData, nik: e.target.value })
                }
                maxLength={16}
                required
              />
            </div>
            <div className="space-y-2">
              <Label>No. HP *</Label>
              <Input
                value={formData.phone}
                onChange={(e) =>
                  setFormData({ ...formData, phone: e.target.value })
                }
                required
              />
            </div>
            <div className="space-y-2">
              <Label>Tanggal Lahir *</Label>
              <Input
                type="date"
                value={formData.dateOfBirth}
                onChange={(e) =>
                  setFormData({ ...formData, dateOfBirth: e.target.value })
                }
                required
              />
            </div>
            <div className="space-y-2">
              <Label>Agama</Label>
              <Select
                value={formData.religion}
                onValueChange={(v) => setFormData({ ...formData, religion: v })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(RELIGION_LABELS).map(([value, label]) => (
                    <SelectItem key={value} value={value}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Pekerjaan</Label>
              <Select
                value={formData.occupation}
                onValueChange={(v) =>
                  setFormData({ ...formData, occupation: v })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(OCCUPATION_LABELS).map(([value, label]) => (
                    <SelectItem key={value} value={value}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Golongan Darah</Label>
              <Select
                value={formData.bloodType}
                onValueChange={(v) =>
                  setFormData({ ...formData, bloodType: v })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(BLOOD_TYPE_LABELS).map(([value, label]) => (
                    <SelectItem key={value} value={value}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Status Pernikahan</Label>
              <Select
                value={formData.maritalStatus}
                onValueChange={(v) =>
                  setFormData({ ...formData, maritalStatus: v })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(MARITAL_STATUS_LABELS).map(
                    ([value, label]) => (
                      <SelectItem key={value} value={value}>
                        {label}
                      </SelectItem>
                    ),
                  )}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-4">
            <Button type="button" variant="outline" onClick={onClose}>
              Batal
            </Button>
            <Button
              type="submit"
              disabled={loading}
              className="bg-green-600 hover:bg-green-700"
            >
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
              ) : null}
              Simpan
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

// Edit Numpang KK Dialog
function EditNumpangKKDialog({
  data,
  onClose,
  onSaved,
}: {
  data: { item: NumpangKK; householdId: string } | null;
  onClose: () => void;
  onSaved: () => void;
}) {
  const queryClient = useQueryClient();
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    nik: "",
    phone: "",
    dateOfBirth: "",
    religion: "ISLAM",
    occupation: "TIDAK_BEKERJA",
    bloodType: "A",
    maritalStatus: "BELUM_MENIKAH",
  });

  useEffect(() => {
    if (data) {
      setFormData({
        name: data.item.name,
        nik: data.item.nik,
        phone: data.item.phone,
        dateOfBirth: new Date(data.item.dateOfBirth)
          .toISOString()
          .split("T")[0],
        religion: data.item.religion,
        occupation: data.item.occupation,
        bloodType: data.item.bloodType,
        maritalStatus: data.item.maritalStatus,
      });
    }
  }, [data]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!data) return;
    setLoading(true);

    try {
      const res = await fetch(`/api/numpang-kk/${data.item.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error);
      }

      queryClient.invalidateQueries({ queryKey: ["households"] });
      queryClient.invalidateQueries({
        queryKey: ["household", data.householdId],
      });
      toast({
        title: "Berhasil",
        description: "Data Numpang KK berhasil diperbarui",
      });
      onSaved();
    } catch (error) {
      toast({
        title: "Gagal",
        description: (error as Error).message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={!!data} onOpenChange={onClose}>
      <DialogContent className="max-w-xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Edit Numpang KK</DialogTitle>
          <DialogDescription>Perbarui informasi numpang KK</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Nama Lengkap *</Label>
              <Input
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
                required
              />
            </div>
            <div className="space-y-2">
              <Label>NIK (16 digit) *</Label>
              <Input
                value={formData.nik}
                onChange={(e) =>
                  setFormData({ ...formData, nik: e.target.value })
                }
                maxLength={16}
                required
              />
            </div>
            <div className="space-y-2">
              <Label>No. HP *</Label>
              <Input
                value={formData.phone}
                onChange={(e) =>
                  setFormData({ ...formData, phone: e.target.value })
                }
                required
              />
            </div>
            <div className="space-y-2">
              <Label>Tanggal Lahir *</Label>
              <Input
                type="date"
                value={formData.dateOfBirth}
                onChange={(e) =>
                  setFormData({ ...formData, dateOfBirth: e.target.value })
                }
                required
              />
            </div>
            <div className="space-y-2">
              <Label>Agama</Label>
              <Select
                value={formData.religion}
                onValueChange={(v) => setFormData({ ...formData, religion: v })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(RELIGION_LABELS).map(([value, label]) => (
                    <SelectItem key={value} value={value}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Pekerjaan</Label>
              <Select
                value={formData.occupation}
                onValueChange={(v) =>
                  setFormData({ ...formData, occupation: v })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(OCCUPATION_LABELS).map(([value, label]) => (
                    <SelectItem key={value} value={value}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Golongan Darah</Label>
              <Select
                value={formData.bloodType}
                onValueChange={(v) =>
                  setFormData({ ...formData, bloodType: v })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(BLOOD_TYPE_LABELS).map(([value, label]) => (
                    <SelectItem key={value} value={value}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Status Pernikahan</Label>
              <Select
                value={formData.maritalStatus}
                onValueChange={(v) =>
                  setFormData({ ...formData, maritalStatus: v })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(MARITAL_STATUS_LABELS).map(
                    ([value, label]) => (
                      <SelectItem key={value} value={value}>
                        {label}
                      </SelectItem>
                    ),
                  )}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-4">
            <Button type="button" variant="outline" onClick={onClose}>
              Batal
            </Button>
            <Button
              type="submit"
              disabled={loading}
              className="bg-green-600 hover:bg-green-700"
            >
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
              ) : null}
              Simpan
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

// Delete Numpang KK Dialog
function DeleteNumpangKKDialog({
  data,
  onClose,
}: {
  data: NumpangKK | null;
  onClose: () => void;
}) {
  const queryClient = useQueryClient();
  const [loading, setLoading] = useState(false);

  const handleDelete = async () => {
    if (!data) return;
    setLoading(true);

    try {
      const res = await fetch(`/api/numpang-kk/${data.id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Failed to delete");

      queryClient.invalidateQueries({ queryKey: ["households"] });
      toast({
        title: "Berhasil",
        description: "Data Numpang KK berhasil dihapus",
      });
      onClose();
    } catch {
      toast({
        title: "Gagal",
        description: "Gagal menghapus data Numpang KK",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <AlertDialog open={!!data} onOpenChange={onClose}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Hapus Numpang KK</AlertDialogTitle>
          <AlertDialogDescription>
            Apakah Anda yakin ingin menghapus <strong>{data?.name}</strong>?
            Tindakan ini tidak dapat dibatalkan.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Batal</AlertDialogCancel>
          <AlertDialogAction
            className="bg-red-600 hover:bg-red-700"
            onClick={handleDelete}
            disabled={loading}
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
            Hapus
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
