import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { FilterX } from "lucide-react";

interface FilterPanelProps {
  filters: {
    gender: string;
    status: string;
    ageMin: string;
    ageMax: string;
    icd10: string;
  };
  onFiltersChange: (filters: any) => void;
}

export function FilterPanel({ filters, onFiltersChange }: FilterPanelProps) {
  const handleClearFilters = () => {
    onFiltersChange({
      gender: "",
      status: "",
      ageMin: "",
      ageMax: "",
      icd10: "",
    });
  };

  const handleAgePreset = (preset: string) => {
    switch (preset) {
      case "under-18":
        onFiltersChange({ ...filters, ageMin: "0", ageMax: "17" });
        break;
      case "18-65":
        onFiltersChange({ ...filters, ageMin: "18", ageMax: "65" });
        break;
      case "65+":
        onFiltersChange({ ...filters, ageMin: "65", ageMax: "999" });
        break;
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-medium">Filtro</CardTitle>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleClearFilters}
            data-testid="button-clear-filters"
          >
            <FilterX className="h-4 w-4 mr-2" />
            Pastro
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-2">
          <Label htmlFor="filter-gender" className="text-sm font-medium">
            Gjinia
          </Label>
          <Select
            value={filters.gender || "all"}
            onValueChange={(value) => onFiltersChange({ ...filters, gender: value === "all" ? "" : value })}
          >
            <SelectTrigger id="filter-gender" data-testid="select-filter-gender">
              <SelectValue placeholder="Të gjitha" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Të gjitha</SelectItem>
              <SelectItem value="male">Mashkull</SelectItem>
              <SelectItem value="female">Femër</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="filter-status" className="text-sm font-medium">
            Statusi
          </Label>
          <Select
            value={filters.status || "all"}
            onValueChange={(value) => onFiltersChange({ ...filters, status: value === "all" ? "" : value })}
          >
            <SelectTrigger id="filter-status" data-testid="select-filter-status">
              <SelectValue placeholder="Të gjitha" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Të gjitha</SelectItem>
              <SelectItem value="in_treatment">Në Trajtim</SelectItem>
              <SelectItem value="discharged">I Lëshuar</SelectItem>
              <SelectItem value="deceased">Vdekje</SelectItem>
              <SelectItem value="transferred">I Transferuar</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label className="text-sm font-medium">Mosha</Label>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <Label htmlFor="age-min" className="text-xs text-muted-foreground">
                Nga
              </Label>
              <Input
                id="age-min"
                type="number"
                placeholder="0"
                value={filters.ageMin}
                onChange={(e) => onFiltersChange({ ...filters, ageMin: e.target.value })}
                data-testid="input-age-min"
              />
            </div>
            <div>
              <Label htmlFor="age-max" className="text-xs text-muted-foreground">
                Deri
              </Label>
              <Input
                id="age-max"
                type="number"
                placeholder="999"
                value={filters.ageMax}
                onChange={(e) => onFiltersChange({ ...filters, ageMax: e.target.value })}
                data-testid="input-age-max"
              />
            </div>
          </div>
          <div className="flex flex-wrap gap-2 mt-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleAgePreset("under-18")}
              data-testid="button-age-preset-under18"
            >
              {"<18"}
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleAgePreset("18-65")}
              data-testid="button-age-preset-18-65"
            >
              18-65
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleAgePreset("65+")}
              data-testid="button-age-preset-65plus"
            >
              65+
            </Button>
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="filter-icd10" className="text-sm font-medium">
            Kodi ICD-10
          </Label>
          <Input
            id="filter-icd10"
            placeholder="J18.9"
            value={filters.icd10}
            onChange={(e) => onFiltersChange({ ...filters, icd10: e.target.value })}
            data-testid="input-filter-icd10"
          />
        </div>
      </CardContent>
    </Card>
  );
}
