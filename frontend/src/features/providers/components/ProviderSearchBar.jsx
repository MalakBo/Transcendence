import { Search } from "lucide-react";
export default function SearchBar({ search, onSearchChange, placeholder, label, id }) {
    return (
        <div className="relative w-full">
            <label htmlFor={id} className="sr-only">
                {label}
            </label>

            <Search className="absolute left-4 top-1/2 size-5 -translate-y-1/2 text-[#96717D]" />

            <input
                id={id}
                type="search"
                placeholder={placeholder}
                value={search}
                onChange={(e) => onSearchChange(e.target.value)}
                className="block w-full rounded-lg border border-[#E0D4D8]
                    bg-[#FAF7F6] py-3 pl-12 pr-4 text-sm text-[#242124]
                    placeholder:text-neutral-400 focus:border-[#65152D]
                    focus:outline-none focus:ring-2 focus:ring-[#65152D]/10"
            />
        </div>
    );
}