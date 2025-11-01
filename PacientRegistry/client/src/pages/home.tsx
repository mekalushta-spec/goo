import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Plus, FileDown, FileUp, Printer, Trash2, Edit, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PatientDialog } from "@/components/patient-dialog";
import { DeleteConfirmDialog } from "@/components/delete-confirm-dialog";
import { FilterPanel } from "@/components/filter-panel";
import { calculateAge, calculateDaysOfStay, formatDate, getStatusLabel, getGenderLabel } from "@/lib/utils";
import type { Patient } from "@shared/schema";
import * as XLSX from "xlsx";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";

export default function Home() {
  const [selectedPatients, setSelectedPatients] = useState<Set<string>>(new Set());
  const [searchQuery, setSearchQuery] = useState("");
  const [patientDialogOpen, setPatientDialogOpen] = useState(false);
  const [editingPatient, setEditingPatient] = useState<Patient | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deletingPatientId, setDeletingPatientId] = useState<string | null>(null);
  const [filters, setFilters] = useState({
    gender: "",
    status: "",
    ageMin: "",
    ageMax: "",
    icd10: ""
  });

  const { toast } = useToast();

  const { data: patients = [], isLoading } = useQuery<Patient[]>({
    queryKey: ["/api/patients"],
  });

  const filteredPatients = patients.filter((patient) => {
    const age = calculateAge(patient.birthYear);
    const matchesSearch = 
      patient.protocolNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      patient.icd10Code.toLowerCase().includes(searchQuery.toLowerCase()) ||
      patient.insuranceCode.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesGender = !filters.gender || patient.gender === filters.gender;
    const matchesStatus = !filters.status || patient.status === filters.status;
    const matchesICD10 = !filters.icd10 || patient.icd10Code.toLowerCase().includes(filters.icd10.toLowerCase());
    
    const ageMin = filters.ageMin ? parseInt(filters.ageMin) : 0;
    const ageMax = filters.ageMax ? parseInt(filters.ageMax) : 999;
    const matchesAge = age >= ageMin && age <= ageMax;

    return matchesSearch && matchesGender && matchesStatus && matchesICD10 && matchesAge;
  });

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedPatients(new Set(filteredPatients.map(p => p.id)));
    } else {
      setSelectedPatients(new Set());
    }
  };

  const handleSelectPatient = (patientId: string, checked: boolean) => {
    const newSelected = new Set(selectedPatients);
    if (checked) {
      newSelected.add(patientId);
    } else {
      newSelected.delete(patientId);
    }
    setSelectedPatients(newSelected);
  };

  const handleDeleteMultiple = async () => {
    try {
      await Promise.all(
        Array.from(selectedPatients).map(id => 
          apiRequest("DELETE", `/api/patients/${id}`)
        )
      );
      
      await queryClient.invalidateQueries({ queryKey: ["/api/patients"] });
      setSelectedPatients(new Set());
      toast({
        title: "Sukses",
        description: `${selectedPatients.size} pacientë u fshinë me sukses`,
      });
    } catch (error) {
      toast({
        title: "Gabim",
        description: "Dështoi fshirja e pacientëve",
        variant: "destructive",
      });
    }
  };

  const handleDeleteSingle = async (id: string) => {
    try {
      await apiRequest("DELETE", `/api/patients/${id}`);
      await queryClient.invalidateQueries({ queryKey: ["/api/patients"] });
      toast({
        title: "Sukses",
        description: "Pacienti u fshi me sukses",
      });
      setDeleteDialogOpen(false);
      setDeletingPatientId(null);
    } catch (error) {
      toast({
        title: "Gabim",
        description: "Dështoi fshirja e pacientit",
        variant: "destructive",
      });
    }
  };

  const handleExport = () => {
    const exportData = filteredPatients.map(p => ({
      "Nr. Protokolli": p.protocolNumber,
      "Kodi ICD-10": p.icd10Code,
      "Viti i Lindjes": p.birthYear,
      "Mosha": calculateAge(p.birthYear),
      "Gjinia": getGenderLabel(p.gender),
      "Data e Pranimit": formatDate(p.admissionDate),
      "Data e Lëshimit": p.dischargeDate ? formatDate(p.dischargeDate) : "Në Trajtim",
      "Ditë Qëndrimi": calculateDaysOfStay(p.admissionDate, p.dischargeDate),
      "Kodi i Sigurimit": p.insuranceCode,
      "Statusi": getStatusLabel(p.status),
    }));

    const ws = XLSX.utils.json_to_sheet(exportData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Pacientë");
    
    const date = new Date().toISOString().split('T')[0];
    XLSX.writeFile(wb, `paciente_${date}.xlsx`);
    
    toast({
      title: "Sukses",
      description: "Të dhënat u eksportuan me sukses",
    });
  };

  const handleImport = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (e) => {
      try {
        const data = new Uint8Array(e.target?.result as ArrayBuffer);
        const workbook = XLSX.read(data, { type: "array" });
        const worksheet = workbook.Sheets[workbook.SheetNames[0]];
        const jsonData = XLSX.utils.sheet_to_json(worksheet);

        for (const row of jsonData as any[]) {
          const patient = {
            protocolNumber: row["Nr. Protokolli"] || row.protocolNumber,
            icd10Code: row["Kodi ICD-10"] || row.icd10Code,
            birthYear: parseInt(row["Viti i Lindjes"] || row.birthYear),
            gender: row["Gjinia"] === "Mashkull" || row.gender === "male" ? "male" : "female",
            admissionDate: row["Data e Pranimit"] || row.admissionDate,
            dischargeDate: row["Data e Lëshimit"] === "Në Trajtim" ? null : (row["Data e Lëshimit"] || row.dischargeDate || null),
            insuranceCode: row["Kodi i Sigurimit"] || row.insuranceCode,
            status: row.status || "in_treatment",
          };

          await apiRequest("POST", "/api/patients", patient);
        }

        await queryClient.invalidateQueries({ queryKey: ["/api/patients"] });
        
        toast({
          title: "Sukses",
          description: `${jsonData.length} pacientë u importuan me sukses`,
        });
      } catch (error) {
        toast({
          title: "Gabim",
          description: "Dështoi importimi i të dhënave",
          variant: "destructive",
        });
      }
    };

    reader.readAsArrayBuffer(file);
    event.target.value = "";
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card print:hidden">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-medium text-foreground">Regjistri i Pacientëve</h1>
              <p className="text-sm text-muted-foreground mt-1">Sistem profesional për menaxhimin e pacientëve</p>
            </div>
            <div className="flex items-center gap-3">
              <Button
                variant="outline"
                size="default"
                onClick={handlePrint}
                data-testid="button-print"
              >
                <Printer className="h-4 w-4 mr-2" />
                Printo
              </Button>
              <label htmlFor="import-file">
                <Button
                  variant="outline"
                  size="default"
                  asChild
                  data-testid="button-import"
                >
                  <span>
                    <FileUp className="h-4 w-4 mr-2" />
                    Importo
                  </span>
                </Button>
              </label>
              <input
                id="import-file"
                type="file"
                accept=".xlsx,.xls"
                className="hidden"
                onChange={handleImport}
              />
              <Button
                variant="outline"
                size="default"
                onClick={handleExport}
                data-testid="button-export"
              >
                <FileDown className="h-4 w-4 mr-2" />
                Exporto
              </Button>
              <Button
                size="default"
                onClick={() => {
                  setEditingPatient(null);
                  setPatientDialogOpen(true);
                }}
                data-testid="button-add-patient"
              >
                <Plus className="h-4 w-4 mr-2" />
                Shto Pacient
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          <aside className="lg:col-span-1 print:hidden">
            <FilterPanel filters={filters} onFiltersChange={setFilters} />
          </aside>

          <div className="lg:col-span-3">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-xl font-medium">Lista e Pacientëve</CardTitle>
                  <div className="flex items-center gap-3">
                    {selectedPatients.size > 0 && (
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={handleDeleteMultiple}
                        data-testid="button-delete-multiple"
                      >
                        <Trash2 className="h-4 w-4 mr-2" />
                        Fshi të Zgjedhur ({selectedPatients.size})
                      </Button>
                    )}
                    <div className="relative w-72">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        placeholder="Kërko sipas protokollit, ICD-10..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-10"
                        data-testid="input-search"
                      />
                    </div>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                {isLoading ? (
                  <div className="text-center py-12 text-muted-foreground">Duke ngarkuar...</div>
                ) : filteredPatients.length === 0 ? (
                  <div className="text-center py-12">
                    <p className="text-muted-foreground mb-4">Asnjë pacient i regjistruar</p>
                    <Button
                      onClick={() => {
                        setEditingPatient(null);
                        setPatientDialogOpen(true);
                      }}
                      data-testid="button-add-first-patient"
                    >
                      <Plus className="h-4 w-4 mr-2" />
                      Shto Pacientin e Parë
                    </Button>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead className="w-12 print:hidden">
                            <Checkbox
                              checked={selectedPatients.size === filteredPatients.length && filteredPatients.length > 0}
                              onCheckedChange={handleSelectAll}
                              data-testid="checkbox-select-all"
                            />
                          </TableHead>
                          <TableHead className="font-medium">Nr. Protokolli</TableHead>
                          <TableHead className="font-medium">ICD-10</TableHead>
                          <TableHead className="font-medium">Mosha</TableHead>
                          <TableHead className="font-medium">Gjinia</TableHead>
                          <TableHead className="font-medium">Data Pranimit</TableHead>
                          <TableHead className="font-medium">Ditë Qëndrimi</TableHead>
                          <TableHead className="font-medium">Statusi</TableHead>
                          <TableHead className="text-right print:hidden">Veprime</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {filteredPatients.map((patient) => (
                          <TableRow key={patient.id} data-testid={`row-patient-${patient.id}`}>
                            <TableCell className="print:hidden">
                              <Checkbox
                                checked={selectedPatients.has(patient.id)}
                                onCheckedChange={(checked) => handleSelectPatient(patient.id, checked as boolean)}
                                data-testid={`checkbox-patient-${patient.id}`}
                              />
                            </TableCell>
                            <TableCell className="font-medium" data-testid={`text-protocol-${patient.id}`}>
                              {patient.protocolNumber}
                            </TableCell>
                            <TableCell data-testid={`text-icd10-${patient.id}`}>
                              {patient.icd10Code}
                            </TableCell>
                            <TableCell data-testid={`text-age-${patient.id}`}>
                              {calculateAge(patient.birthYear)}
                            </TableCell>
                            <TableCell data-testid={`text-gender-${patient.id}`}>
                              {getGenderLabel(patient.gender)}
                            </TableCell>
                            <TableCell data-testid={`text-admission-${patient.id}`}>
                              {formatDate(patient.admissionDate)}
                            </TableCell>
                            <TableCell data-testid={`text-days-${patient.id}`}>
                              {calculateDaysOfStay(patient.admissionDate, patient.dischargeDate)}
                            </TableCell>
                            <TableCell>
                              <Badge
                                variant={patient.status === "in_treatment" ? "default" : "secondary"}
                                data-testid={`badge-status-${patient.id}`}
                              >
                                {getStatusLabel(patient.status)}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-right print:hidden">
                              <div className="flex items-center justify-end gap-2">
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => {
                                    setEditingPatient(patient);
                                    setPatientDialogOpen(true);
                                  }}
                                  data-testid={`button-edit-${patient.id}`}
                                >
                                  <Edit className="h-4 w-4" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => {
                                    setDeletingPatientId(patient.id);
                                    setDeleteDialogOpen(true);
                                  }}
                                  data-testid={`button-delete-${patient.id}`}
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
          </div>
        </div>
      </main>

      <PatientDialog
        open={patientDialogOpen}
        onOpenChange={setPatientDialogOpen}
        patient={editingPatient}
      />

      <DeleteConfirmDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        onConfirm={() => deletingPatientId && handleDeleteSingle(deletingPatientId)}
      />

      <style>{`
        @media print {
          .print\\:hidden {
            display: none !important;
          }
          body {
            print-color-adjust: exact;
            -webkit-print-color-adjust: exact;
          }
        }
      `}</style>
    </div>
  );
}
