import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import type { Patient } from "@shared/schema"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function calculateAge(birthYear: number): number {
  return new Date().getFullYear() - birthYear;
}

export function calculateDaysOfStay(admissionDate: string, dischargeDate?: string | null): number {
  const admission = new Date(admissionDate);
  const discharge = dischargeDate ? new Date(dischargeDate) : new Date();
  
  const diffTime = Math.abs(discharge.getTime() - admission.getTime());
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  
  return diffDays + 1;
}

export function formatDate(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleDateString('sq-AL', { 
    year: 'numeric', 
    month: '2-digit', 
    day: '2-digit' 
  });
}

export function getStatusLabel(status: string): string {
  const labels: Record<string, string> = {
    in_treatment: "Në Trajtim",
    discharged: "I Lëshuar",
    deceased: "Vdekje",
    transferred: "I Transferuar"
  };
  return labels[status] || status;
}

export function getGenderLabel(gender: string): string {
  return gender === "male" ? "Mashkull" : "Femër";
}
