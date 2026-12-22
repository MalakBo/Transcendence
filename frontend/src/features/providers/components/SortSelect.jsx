import { ArrowDownUp, ChevronDown } from "lucide-react";

export default function SortSelect({ sort, onSortChange, label }) {
    return (
        <div className="my-4 flex items-center justify-end gap-3">
            <label
                htmlFor="sort"
                className="flex items-center gap-2 text-sm font-medium text-[#65152D]"
            >
                <ArrowDownUp className="size-4" />
                Sort by
            </label>

            <div className="relative">
                <select
                    id="sort"
                    value={sort}
                    onChange={(e) => onSortChange(e.target.value)}
                    className="w-[190px] cursor-pointer appearance-none
                        rounded-lg border border-[#E0D4D8]
                        bg-[#FAF7F6] py-3 pl-4 pr-10
                        text-sm font-medium text-[#48343D]
                        transition-colors hover:border-[#65152D]
                        focus:border-[#65152D] focus:outline-none
                        focus:ring-2 focus:ring-[#65152D]/10"
                >
                    <option value="default">Default</option>
                    <option value="price-low">{label}: Low to high</option>
                    <option value="price-high">{label}: High to low</option>
                </select>

                <ChevronDown
                    className="pointer-events-none absolute right-3
                        top-1/2 size-4 -translate-y-1/2 text-[#65152D]"
                />
            </div>
        </div>
    );
}