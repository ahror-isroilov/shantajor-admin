import { Select } from "@/components/ui/select";
import type { MediaFilters } from "@/hooks/use-media";

const typeOptions = [
  { value: "", label: "Type" },
  { value: "ST", label: "Sticker" },
  { value: "GIF", label: "GIF" },
  { value: "VOICE", label: "Voice" },
];

const groupOptions = [
  { value: "", label: "Group" },
  { value: "lmao", label: "Lmao" },
  { value: "roast", label: "Roast" },
  { value: "cringe", label: "Cringe" },
  { value: "clown", label: "Clown" },
  { value: "fire", label: "Fire" },
  { value: "respect", label: "Respect" },
  { value: "award", label: "Award" },
  { value: "aura", label: "Aura" },
  { value: "npc", label: "Npc" },
  { value: "malades", label: "Malades" },
  { value: "sad", label: "Sad" },
  { value: "wtf", label: "Wtf" },
  { value: "awkward", label: "Awkward" },
  { value: "excited", label: "Excited" },
  { value: "weird", label: "Weird" },
  { value: "agree", label: "Agree" },
  { value: "disgusted", label: "Disgusted" },
  { value: "disappointed", label: "Disappointed" },
  { value: "politician", label: "Politician" },
];

const activeOptions = [
  { value: "", label: "Status" },
  { value: "true", label: "Active" },
  { value: "false", label: "Inactive" },
];

interface MediaFiltersBarProps {
  filters: MediaFilters;
  onChange: (filters: MediaFilters) => void;
}

export function MediaFiltersBar({ filters, onChange }: MediaFiltersBarProps) {
  return (
    <div className="glass-card p-4 mb-4">
      <div className="grid grid-cols-3 gap-3">
        <Select
          options={typeOptions}
          value={filters.type ?? ""}
          onChange={(e) =>
            onChange({
              ...filters,
              type: e.target.value || undefined,
              page: 0,
            })
          }
        />
        <Select
          options={groupOptions}
          value={filters.group ?? ""}
          onChange={(e) =>
            onChange({
              ...filters,
              group: e.target.value || undefined,
              page: 0,
            })
          }
        />
        <Select
          options={activeOptions}
          value={
            filters.active === undefined ? "" : String(filters.active)
          }
          onChange={(e) =>
            onChange({
              ...filters,
              active:
                e.target.value === ""
                  ? undefined
                  : e.target.value === "true",
              page: 0,
            })
          }
        />
      </div>
    </div>
  );
}
