import { Select } from "@/components/ui/select";
import type { MediaFilters } from "@/hooks/use-media";

const typeOptions = [
  { value: "", label: "All types" },
  { value: "ST", label: "Sticker" },
  { value: "GIF", label: "GIF" },
  { value: "VOICE", label: "Voice" },
];

const groupOptions = [
  { value: "", label: "All groups" },
  { value: "lmao", label: "lmao" },
  { value: "roast", label: "roast" },
  { value: "cringe", label: "cringe" },
  { value: "clown", label: "clown" },
  { value: "fire", label: "fire" },
  { value: "respect", label: "respect" },
  { value: "award", label: "award" },
  { value: "aura", label: "aura" },
  { value: "npc", label: "npc" },
  { value: "malades", label: "malades" },
  { value: "sad", label: "sad" },
  { value: "wtf", label: "wtf" },
  { value: "awkward", label: "awkward" },
  { value: "excited", label: "excited" },
  { value: "weird", label: "weird" },
  { value: "agree", label: "agree" },
  { value: "disgusted", label: "disgusted" },
  { value: "disappointed", label: "disappointed" },
  { value: "politician", label: "politician" },
];

const activeOptions = [
  { value: "", label: "All statuses" },
  { value: "true", label: "Active only" },
  { value: "false", label: "Inactive only" },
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
