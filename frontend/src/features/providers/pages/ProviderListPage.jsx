import ServiceCard from '../components/ServiceCard';
import ProviderSearchBar from '../components/ProviderSearchBar';
import ProviderFilters from '../components/ProviderFilters';
import "../components/provider-dialogs.css";
import useProviderList from "../services/ProviderList";
import CategoryButtons from "../components/CategoryButtons";
import SortSelect from "../components/SortSelect";
import { SlidersHorizontal, ChevronLeft, ChevronRight, Users } from "lucide-react";


export default function ProviderListPage() {
    const {
        loading,
        error,
        services,
        search,
        setSearch,
        hasMore,
        categories,
        location,
        setLocation,
        category,
        setCategory,
        minPrice,
        setMinPrice,
        maxPrice,
        setMaxPrice,
        sort,
        setSort,
        page,
        setPage,
        clearFilters,
    } = useProviderList();

    function handleSearchChange(value) {
        setSearch(value);
        setPage(1);
}
return (
  <main className="provider-page !block min-h-screen w-full bg-[#F2E9E6] px-4 py-6 sm:px-6 sm:py-8">
    <div className="mx-auto w-full max-w-6xl">

    {/* Page heading */}
    <section className="mb-7">
        <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] !text-[#65152D]">
            Find your perfect team
        </p>
        <h1 className="!font-serif !text-4xl !font-normal !text-[#65152D] sm:!text-5xl">
            Discover Services
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-neutral-600 sm:text-base">
            Connect with talented professionals and bring
            your next event to life.
        </p>
    </section>

    {/* Page heading */}
    <section className="mb-6 flex flex-col gap-5 rounded-2xl border border-[#DED0D3] bg-white p-6 shadow-sm sm:p-8">

        <div className="flex items-center gap-3">
            <SlidersHorizontal className="size-5 text-[#65152D]" />

            <h2 className="text-base font-semibold text-[#48343D]">
                Find your perfect service
            </h2>
        </div>
        <ProviderSearchBar
            id="provider-search"
            label="Search providers"
            placeholder="Search by business name or keyword..."
            search={search}
            onSearchChange={handleSearchChange}
        />

        <ProviderFilters
            categories={categories}
            location={location}
            category={category}
            minPrice={minPrice}
            maxPrice={maxPrice}
            onLocationChange={(value) => {
                setLocation(value);
                setPage(1);
            }}
            onCategoryChange={(value) => {
                setCategory(value);
                setPage(1);
            }}
            onMinPriceChange={(value) => {
                setMinPrice(value);
                setPage(1);
            }}
            onMaxPriceChange={(value) => {
                setMaxPrice(value);
                setPage(1);
            }}/>
            <SortSelect
                sort={sort}
                label="Price"
                onSortChange={(value) => {
                    setSort(value);
                    setPage(1);
                }}
            />
        <div className="mt-2 flex justify-end border-t border-[#E8DEE0] pt-5">
            <button
              type="button"
              onClick={clearFilters}
              className="rounded-lg border border-[#DED0D3] bg-white px-4 py-2 text-sm font-medium !text-[#65152D] transition hover:bg-[#F7EFF2]">
              Clear filters
            </button>
          </div>
    </section>

    {/* Service categories */}
    <div className="mb-8">
        <CategoryButtons
            categories={categories}
            category={category}
            allLabel="All services"
            onCategoryChange={(value) => {
                setCategory(value);
                setPage(1);
            }}/>
    </div>

    {/* Services heading and results count */}
    <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-[#D9CBC8] pb-4">
        <h2 className="!font-serif !text-2xl !font-normal !text-[#34242A]">
            Explore Services
        </h2>

        {!loading && !error && (
            <p className="text-sm text-neutral-500">
                {services.length}{" "}
                {services.length === 1
                    ? "service"
                    : "services"} on this page
            </p>
        )}
    </div>
        
    {loading && (
      <p className="text-neutral-500">
        Loading services...
      </p>
    )}


    {!loading && error && (
      <p className="text-red-600">
        {error}
      </p>
    )}

    {/* No matching services */}
    {!loading && !error && services.length === 0 && (
        <div className="rounded-2xl border border-dashed border-[#CDB9BF] bg-white/60 px-6 py-16 text-center">

            <Users className="mx-auto mb-4 size-10 stroke-1 text-[#65152D]" />

            <h2 className="!font-serif !text-2xl !text-[#65152D]">
                No services found
            </h2>

            <p className="mt-2 text-sm text-neutral-500">
                Try adjusting your search or filters.
            </p>

            <button
                type="button"
                onClick={clearFilters}
                className="mt-5 rounded-lg bg-[#65152D] px-5 py-2.5 text-sm !text-white transition hover:bg-[#490E20]">
                Clear filters
            </button>

        </div>
    )}

    {/* Service cards */}
    {!loading && !error && services.length > 0 && (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((service) => (
            <ServiceCard
                key={service.id}
                service={service}
                provider={service.provider}
                categoryName={service.categoryName}
            />
          ))}
        </div>
    )}

    {/* Pagination */}
    {!loading && !error && (page > 1 || hasMore) && (
        <div className="mt-9 flex flex-wrap items-center justify-center gap-3">

            <button
                type="button"
                disabled={page === 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="flex items-center gap-2 rounded-lg border border-[#DED0D3] bg-white px-4 py-2.5 text-sm font-medium !text-[#65152D] transition hover:bg-[#F7EFF2] disabled:cursor-not-allowed disabled:opacity-40">
                <ChevronLeft className="size-4" />
                Previous
            </button>

            <span className="px-3 text-sm font-medium text-[#48343D]">
                Page {page}
            </span>

            <button
                type="button"
                disabled={!hasMore}
                onClick={() => setPage((p) => p + 1)}
                className="flex items-center gap-2 rounded-lg bg-[#65152D] px-4 py-2.5 text-sm font-medium !text-white transition hover:bg-[#490E20] disabled:cursor-not-allowed disabled:opacity-40">
                Next
                <ChevronRight className="size-4" />
            </button>

        </div>
    )}
    </div>
  </main>
);
}