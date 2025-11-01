import { useQuery } from "@tanstack/react-query";
import { BarChart3, Users, Activity, Calendar } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { calculateAge, calculateDaysOfStay, getGenderLabel } from "@/lib/utils";
import type { Patient } from "@shared/schema";

export default function Statistics() {
  const { data: patients = [], isLoading } = useQuery<Patient[]>({
    queryKey: ["/api/patients"],
  });

  const totalPatients = patients.length;
  const inTreatment = patients.filter(p => p.status === "in_treatment").length;
  const avgAge = patients.length > 0 
    ? Math.round(patients.reduce((sum, p) => sum + calculateAge(p.birthYear), 0) / patients.length)
    : 0;
  const avgStay = patients.length > 0
    ? Math.round(patients.reduce((sum, p) => sum + calculateDaysOfStay(p.admissionDate, p.dischargeDate), 0) / patients.length)
    : 0;

  const icd10Stats = patients.reduce((acc, patient) => {
    const code = patient.icd10Code;
    acc[code] = (acc[code] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const icd10Data = Object.entries(icd10Stats)
    .map(([code, count]) => ({ code, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 10);

  const ageGroups = patients.reduce((acc, patient) => {
    const age = calculateAge(patient.birthYear);
    let group = "";
    if (age < 18) group = "0-17";
    else if (age < 30) group = "18-29";
    else if (age < 45) group = "30-44";
    else if (age < 65) group = "45-64";
    else group = "65+";
    
    acc[group] = (acc[group] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const ageGroupData = Object.entries(ageGroups)
    .map(([group, count]) => ({ group, count }))
    .sort((a, b) => {
      const order = ["0-17", "18-29", "30-44", "45-64", "65+"];
      return order.indexOf(a.group) - order.indexOf(b.group);
    });

  const genderStats = patients.reduce((acc, patient) => {
    const gender = getGenderLabel(patient.gender);
    acc[gender] = (acc[gender] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const genderData = Object.entries(genderStats).map(([gender, count]) => ({
    name: gender,
    value: count,
  }));

  const COLORS = ["hsl(var(--chart-1))", "hsl(var(--chart-2))"];

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <p className="text-muted-foreground">Duke ngarkuar statistikat...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card">
        <div className="container mx-auto px-6 py-4">
          <h1 className="text-3xl font-medium text-foreground">Statistika</h1>
          <p className="text-sm text-muted-foreground mt-1">Analiza e të dhënave të pacientëve</p>
        </div>
      </header>

      <main className="container mx-auto px-6 py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Pacientë Totalë
              </CardTitle>
              <Users className="h-5 w-5 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-4xl font-bold" data-testid="stat-total-patients">{totalPatients}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Në Trajtim
              </CardTitle>
              <Activity className="h-5 w-5 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-4xl font-bold" data-testid="stat-in-treatment">{inTreatment}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Mosha Mesatare
              </CardTitle>
              <BarChart3 className="h-5 w-5 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-4xl font-bold" data-testid="stat-avg-age">{avgAge}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Ditë Qëndrimi Mesatare
              </CardTitle>
              <Calendar className="h-5 w-5 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-4xl font-bold" data-testid="stat-avg-stay">{avgStay}</div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-xl font-medium">Top 10 Kodet ICD-10</CardTitle>
            </CardHeader>
            <CardContent>
              {icd10Data.length === 0 ? (
                <p className="text-center text-muted-foreground py-8">Nuk ka të dhëna</p>
              ) : (
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={icd10Data}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis 
                      dataKey="code" 
                      stroke="hsl(var(--muted-foreground))"
                      tick={{ fill: 'hsl(var(--foreground))' }}
                    />
                    <YAxis 
                      stroke="hsl(var(--muted-foreground))"
                      tick={{ fill: 'hsl(var(--foreground))' }}
                    />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: 'hsl(var(--card))',
                        border: '1px solid hsl(var(--border))',
                        borderRadius: '6px'
                      }}
                    />
                    <Legend />
                    <Bar dataKey="count" fill="hsl(var(--chart-1))" name="Numri i Pacientëve" />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-xl font-medium">Shpërndarja sipas Grupmoshës</CardTitle>
            </CardHeader>
            <CardContent>
              {ageGroupData.length === 0 ? (
                <p className="text-center text-muted-foreground py-8">Nuk ka të dhëna</p>
              ) : (
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={ageGroupData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis 
                      dataKey="group" 
                      stroke="hsl(var(--muted-foreground))"
                      tick={{ fill: 'hsl(var(--foreground))' }}
                    />
                    <YAxis 
                      stroke="hsl(var(--muted-foreground))"
                      tick={{ fill: 'hsl(var(--foreground))' }}
                    />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: 'hsl(var(--card))',
                        border: '1px solid hsl(var(--border))',
                        borderRadius: '6px'
                      }}
                    />
                    <Legend />
                    <Bar dataKey="count" fill="hsl(var(--chart-2))" name="Numri i Pacientëve" />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-xl font-medium">Shpërndarja sipas Gjinisë</CardTitle>
            </CardHeader>
            <CardContent>
              {genderData.length === 0 ? (
                <p className="text-center text-muted-foreground py-8">Nuk ka të dhëna</p>
              ) : (
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={genderData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                      outerRadius={100}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {genderData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: 'hsl(var(--card))',
                        border: '1px solid hsl(var(--border))',
                        borderRadius: '6px'
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-xl font-medium">Përmbledhje Statusesh</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Në Trajtim</span>
                  <span className="text-lg font-medium" data-testid="text-status-in-treatment">
                    {patients.filter(p => p.status === "in_treatment").length}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">I Lëshuar</span>
                  <span className="text-lg font-medium" data-testid="text-status-discharged">
                    {patients.filter(p => p.status === "discharged").length}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Vdekje</span>
                  <span className="text-lg font-medium" data-testid="text-status-deceased">
                    {patients.filter(p => p.status === "deceased").length}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">I Transferuar</span>
                  <span className="text-lg font-medium" data-testid="text-status-transferred">
                    {patients.filter(p => p.status === "transferred").length}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
