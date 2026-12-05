import { Tag } from "lucide-react";

interface ScamCategoryTagProps {
  categoryLabel: string;
}

export function ScamCategoryTag({ categoryLabel }: ScamCategoryTagProps) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-semibold text-[#172B45] shadow-2xs">
      <Tag className="h-3.5 w-3.5 text-[#27866F]" aria-hidden="true" />
      <span>Category: {categoryLabel}</span>
    </span>
  );
}
