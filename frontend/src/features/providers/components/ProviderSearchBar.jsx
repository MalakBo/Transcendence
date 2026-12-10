import { Search } from "lucide-react";
export default function ProviderSearchBar({ search, onSearchChange})
{
    return (
    <div className="relative w-full">

        <label htmlFor="provider-search" className="sr-only">
            Search providers
        </label>

        <Search className="absolute left-4 top-1/2 size-5 -translate-y-1/2 text-[#96717D]" />

        <input
            id="provider-search"
            type="search"
            placeholder="Search by business name or keyword..."
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            className="block w-full rounded-lg border border-[#E0D4D8] bg-[#FAF7F6] py-3 pl-12 pr-4 text-sm text-[#242124] placeholder:text-neutral-400 focus:border-[#65152D] focus:outline-none focus:ring-2 focus:ring-[#65152D]/10"
        />

    </div>
);
}