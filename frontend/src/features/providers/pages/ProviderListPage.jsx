import { useEffect, useState } from 'react';
import ServiceCard from '../components/ServiceCard';
import { apiRequest } from '../../../services/api';
import ProviderSearchBar from '../components/ProviderSearchBar';
import ProviderFilters from '../components/ProviderFilters';
import "../components/provider-dialogs.css";
import { SlidersHorizontal, ChevronLeft, ChevronRight, Users,} from "lucide-react";


export default function ProviderListPage() {
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [services, setServices] = useState([]);
    const [search, setSearch] = useState("");
    const [hasMore, setHasMore] = useState(false);
    const [categories, setCategories] = useState([]);
    const [sort, setSort] = useState("default");
    const [location, setLocation] = useState("");
    const [category, setCategory] = useState("");
    const [minPrice, setMinPrice] = useState("");
    const [maxPrice, setMaxPrice] = useState("");
    const [page, setPage] = useState(1);

    useEffect(() => {
        let cancelled = false;

        async function loadServices() {
            try {
                setLoading(true);
                setError("");

                const params = new URLSearchParams();

                params.set("page", String(page));
                params.set("limit", "6");

                if (search.trim()) {
                    params.set("search", search.trim());
                }
                if (location.trim()) {
                    params.set("location", location.trim());
                }
                if (category.trim()) {
                    params.set("category", category.trim());
                }
                if (minPrice !== "") {
                    params.set("minPrice", minPrice);
                }
                if (maxPrice !== "") {
                    params.set("maxPrice", maxPrice);
                }
                if (sort !== "default") {
                    params.set("sort", sort);
                }
                const response = await apiRequest(`/api/providers/services?${params.toString()}`);
                if (!cancelled) {
                    setServices(response.data);
                    setHasMore(response.pagination?.hasMore ?? false);
                }
            } catch (err) {
                if (!cancelled) {
                    setError(err.message || "Failed to load services.");
                }
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        }
        loadServices();
        return () => {
            cancelled = true;
        };

    }, [search, location, category, minPrice, maxPrice, sort, page]);

    useEffect(() => {
        let cancelled = false;
        async function loadCategories() {
            try {
                const response = await apiRequest("/api/providers/categories");

                if (!cancelled) {
                    setCategories(Array.isArray(response.data) ? response.data : []);
                }
            } catch (err) {
                console.error("Failed to load categories:", err);
            }
        }
        loadCategories();
        return () => {
            cancelled = true;
        };
    }, []);
    function clearFilters() {
        setSearch("");
        setLocation("");
        setCategory("");
        setMinPrice("");
        setMaxPrice("");
        setPage(1);
        setSort("default");
    }

return (
  <main className="provider-page !block min-h-screen w-full bg-[#F2E9E6] px-4 py-6 sm:px-6 sm:py-8">
    <div className="mx-auto w-full max-w-6xl">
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
    <section className="mb-6 flex flex-col gap-5 rounded-2xl border border-[#DED0D3] bg-white p-6 shadow-sm sm:p-8">

        <div className="flex items-center gap-3">
            <SlidersHorizontal className="size-5 text-[#65152D]" />

            <h2 className="text-base font-semibold text-[#48343D]">
                Find your perfect service
            </h2>
        </div>
          <ProviderSearchBar
            search={search}
            onSearchChange={(value) => {
                setSearch(value);
                setPage(1);
            }}/>

          <ProviderFilters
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

          <div className="mt-2 flex justify-end border-t border-[#E8DEE0] pt-5">
            <button
              type="button"
              onClick={clearFilters}
              className="rounded-lg border border-[#DED0D3] bg-white px-4 py-2 text-sm font-medium !text-[#65152D] transition hover:bg-[#F7EFF2]">
              Clear filters
            </button>
          </div>
    </section>

    <div className="mb-8 flex flex-wrap items-center gap-2">
        <button
            type="button"
            aria-pressed={!category}
            onClick={() => {
                setCategory("");
                setPage(1);
            }}
            className={`rounded-full border px-5 py-2.5 text-sm font-medium transition ${
                !category
                    ? "border-[#65152D] bg-[#65152D] !text-white"
                    : "border-[#DED0D3] bg-white !text-[#65152D] hover:bg-[#F7EFF2]"
            }`}>
            All services
        </button>

        {categories.map((categoryItem) => categoryItem.name).map(
            (item) => {
                const isActive =
                    category.toLowerCase() === item.toLowerCase();

                return (
                    <button
                        key={item}
                        type="button"
                        aria-pressed={isActive}
                        onClick={() => {
                            setCategory(item);
                            setPage(1);
                        }}
                        className={`rounded-full border px-5 py-2.5 text-sm font-medium transition ${
                            isActive
                                ? "border-[#65152D] bg-[#65152D] !text-white"
                                : "border-[#DED0D3] bg-white !text-[#65152D] hover:bg-[#F7EFF2]"
                        }`}>
                        {item}
                    </button>
                );
            }
        )}
    </div>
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
        <p role="alert" className="text-red-600">
          {error}
        </p>
      )}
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