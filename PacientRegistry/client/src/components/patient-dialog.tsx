import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { insertPatientSchema, type InsertPatient, type Patient } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";

interface PatientDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  patient?: Patient | null;
}

export function PatientDialog({ open, onOpenChange, patient }: PatientDialogProps) {
  const { toast } = useToast();
  const isEditing = !!patient;

  const form = useForm<InsertPatient>({
    resolver: zodResolver(insertPatientSchema),
    defaultValues: {
      protocolNumber: "",
      icd10Code: "",
      birthYear: new Date().getFullYear() - 50,
      admissionDate: new Date().toISOString().split("T")[0],
      dischargeDate: "",
      gender: "male",
      insuranceCode: "",
      status: "in_treatment",
    },
  });

  useEffect(() => {
    if (patient) {
      form.reset({
        protocolNumber: patient.protocolNumber,
        icd10Code: patient.icd10Code,
        birthYear: patient.birthYear,
        admissionDate: patient.admissionDate,
        dischargeDate: patient.dischargeDate || "",
        gender: patient.gender as "male" | "female",
        insuranceCode: patient.insuranceCode,
        status: patient.status as "in_treatment" | "discharged" | "deceased" | "transferred",
      });
    } else {
      form.reset({
        protocolNumber: "",
        icd10Code: "",
        birthYear: new Date().getFullYear() - 50,
        admissionDate: new Date().toISOString().split("T")[0],
        dischargeDate: "",
        gender: "male",
        insuranceCode: "",
        status: "in_treatment",
      });
    }
  }, [patient, form, open]);

  const createMutation = useMutation({
    mutationFn: (data: InsertPatient) => 
      apiRequest("POST", "/api/patients", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/patients"] });
      toast({
        title: "Sukses",
        description: "Pacienti u shtua me sukses",
      });
      onOpenChange(false);
      form.reset();
    },
    onError: () => {
      toast({
        title: "Gabim",
        description: "Dështoi shtimi i pacientit",
        variant: "destructive",
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: (data: InsertPatient) =>
      apiRequest("PUT", `/api/patients/${patient?.id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/patients"] });
      toast({
        title: "Sukses",
        description: "Pacienti u përditësua me sukses",
      });
      onOpenChange(false);
    },
    onError: () => {
      toast({
        title: "Gabim",
        description: "Dështoi përditësimi i pacientit",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: InsertPatient) => {
    const submitData = {
      ...data,
      dischargeDate: data.dischargeDate || undefined,
    };

    if (isEditing) {
      updateMutation.mutate(submitData);
    } else {
      createMutation.mutate(submitData);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-xl font-medium">
            {isEditing ? "Edito Pacientin" : "Shto Pacient të Ri"}
          </DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="protocolNumber"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Numri i Protokollit *</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        placeholder="P-2025-001"
                        data-testid="input-protocol-number"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="icd10Code"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Kodi ICD-10 *</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        placeholder="J18.9"
                        data-testid="input-icd10-code"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="birthYear"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Viti i Lindjes *</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        {...field}
                        onChange={(e) => field.onChange(parseInt(e.target.value))}
                        placeholder="1975"
                        data-testid="input-birth-year"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="gender"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Gjinia *</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                      value={field.value}
                    >
                      <FormControl>
                        <SelectTrigger data-testid="select-gender">
                          <SelectValue placeholder="Zgjidh gjininë" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="male">Mashkull</SelectItem>
                        <SelectItem value="female">Femër</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="admissionDate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Data e Pranimit *</FormLabel>
                    <FormControl>
                      <Input
                        type="date"
                        {...field}
                        data-testid="input-admission-date"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="dischargeDate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Data e Lëshimit</FormLabel>
                    <FormControl>
                      <Input
                        type="date"
                        {...field}
                        value={field.value || ""}
                        data-testid="input-discharge-date"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="insuranceCode"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Kodi i Sigurimit Shëndetësor *</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        placeholder="SIG-12345"
                        data-testid="input-insurance-code"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="status"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Statusi *</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                      value={field.value}
                    >
                      <FormControl>
                        <SelectTrigger data-testid="select-status">
                          <SelectValue placeholder="Zgjidh statusin" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="in_treatment">Në Trajtim</SelectItem>
                        <SelectItem value="discharged">I Lëshuar</SelectItem>
                        <SelectItem value="deceased">Vdekje</SelectItem>
                        <SelectItem value="transferred">I Transferuar</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                data-testid="button-cancel"
              >
                Anulo
              </Button>
              <Button
                type="submit"
                disabled={createMutation.isPending || updateMutation.isPending}
                data-testid="button-save"
              >
                {createMutation.isPending || updateMutation.isPending
                  ? "Duke ruajtur..."
                  : isEditing
                  ? "Përditëso"
                  : "Ruaj"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
