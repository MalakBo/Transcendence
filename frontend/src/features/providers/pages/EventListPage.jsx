import { useEffect, useState, useMemo } from 'react';
import EventCard from '../components/EventCard';
import { apiRequest } from '../../../services/api';
import { Search, SlidersHorizontal, MapPin, CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";
import "../components/provider-dialogs.css";

const PAGE_SIZE = 6;
const categories = [
    "Wedding",
    "Birthday",
    "Conference",
    "Corporate",
];

const inputClassName =
    "w-full rounded-lg border border-[#E0D4D8] " +
    "bg-[#FAF7F6] px-4 py-3 text-sm text-[#242124] " +
    "placeholder:text-neutral-400 focus:border-[#65152D] " +
    "focus:outline-none focus:ring-2 focus:ring-[#65152D]/10";

const labelClassName =
    "mb-2 block text-sm font-medium text-[#48343D]";


export default function EventListPage() {
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [search, setSearch] = useState("");
    const [location, setLocation] = useState("");
    const [category, setCategory] = useState("");
    const [minPrice, setMinPrice] = useState("");
    const [maxPrice, setMaxPrice] = useState("");
    const [page, setPage] = useState(1);
    const [events, setEvents] = useState([]);

    useEffect(() => {
        let cancelled = false;
        async function loadEvents() {
            try {
                setLoading(true);
                setError("");
                const response = await apiRequest("/api/events");
                if(!Array.isArray(response)) {
                    throw new Error("Invalid events response.");
                }

                if(!cancelled)
                {
                    setEvents(response);
                }
            } catch (err) {
                if(!cancelled)
                {
                    setError(err.message || "Failed to load events.");
                }
            } finally {
                if(!cancelled) {
                    setLoading(false);
                }
            }
        }
        loadEvents();
        return() => {
            cancelled = true;
        }
    }, []);
const filteredEvents = useMemo(() => {
    const keyword = search.trim().toLowerCase();
    const locationKeyword = location.trim().toLowerCase();

    return events.filter((event) => {
        const matchesSearch = !keyword || [event.title, event.description, event.eventType].some(
            (value) => String(value ?? "").toLowerCase().includes(keyword));
        const matchesLocation = !locationKeyword || String(event.location ?? "")
            .toLowerCase()
            .includes(locationKeyword);
        const matchesCategory = !category.trim() || String(event.eventType ?? "").toLowerCase() ===
            category.trim().toLowerCase();
        const budget = Number(event.budget);
        const matchesMin = minPrice === "" || budget >= Number(minPrice);
        const matchesMax = maxPrice === "" || budget <= Number(maxPrice);
        return (
            matchesSearch &&
            matchesLocation &&
            matchesCategory &&
            matchesMin &&
            matchesMax
        );
    });
}, [events, search, location, category, minPrice, maxPrice]);
const totalPages = Math.max(1, Math.ceil(filteredEvents.length / PAGE_SIZE));
const visibleEvents = filteredEvents.slice(
    (page - 1) * PAGE_SIZE,
    page * PAGE_SIZE
);

function handleSearchChange(value) {
    setSearch(value);
    setPage(1);
}

function handleLocationChange(value) {
    setLocation(value);
    setPage(1);
}

function handleCategoryChange(value) {
    setCategory(value);
    setPage(1);
}

function handleMinPriceChange(value) {
    setMinPrice(value);
    setPage(1);
}

function handleMaxPriceChange(value) {
    setMaxPrice(value);
    setPage(1);
}

function clearFilters() {
  setSearch("");
  setLocation("");
  setCategory("");
  setMinPrice("");
  setMaxPrice("");
  setPage(1);
}
function changePage(nextPage) {
    if (nextPage < 1 || nextPage > totalPages) {
        return;
    }
    setPage(nextPage);
    window.scrollTo({
        top:0,
        behavior: "smooth",
    });
}
return (
  <main className="provider-page !block min-h-screen w-full bg-[#F2E9E6] px-2 py-6 sm:px-4 sm:py-8">
    <div className="mx-auto w-full max-w-6xl">
        <section className="mb-7">
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] !text-[#65152D]">
                Explore opportunities
            </p>
            <h1 className="!font-serif !text-4xl !font-normal !text-[#65152D] sm:!text-5xl">
                Discover Events
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-neutral-600 sm:text-base">
                Connect with organizers and discover
                opportunities that match your services.
            </p>
        </section>

      {/* Search and filters card */}
      <section className="mb-6 flex flex-col gap-5 rounded-2xl border border-[#DED0D3] bg-white p-6 shadow-sm sm:p-8">
        <div className="flex items-center gap-3">
            <SlidersHorizontal className="size-5 text-[#65152D]" />
            <h2 className="text-base font-semibold text-[#48343D]">
                Find your next event
            </h2>
        </div>
        <div className="relative">
            <label htmlFor="event-search" className="sr-only"> Search events </label>
            <Search className="absolute left-4 top-1/2 size-5 -translate-y-1/2 text-[#96717D]" />
            <input id="event-search" type="search" placeholder="Search events by name or keyword..." value={search}
            onChange={(e) => handleSearchChange(e.target.value)} className={`${inputClassName} !pl-12`} />
        </div>
        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
                <label htmlFor="event-location" className={labelClassName}> Location </label>
                <div className="relative">
                    <MapPin className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#96717D]" />
                    <input id="event-location" placeholder="e.g. Rabat" value={location} 
                    onChange={(e) => handleLocationChange(e.target.value)} className={`${inputClassName} !pl-9`} />
                </div>
            </div>
        <div>
            <label htmlFor="event-category" className={labelClassName}> Event type </label>
            <input id="event-category" placeholder="e.g. Wedding" value={category} onChange={(e) => handleCategoryChange(e.target.value)} className={inputClassName}/>
        </div>
        <div>
            <label htmlFor="min-budget" className={labelClassName}>Minimum budget</label>
            <input id="min-budget" type="number" min="0" placeholder="Min MAD" value={minPrice} onChange={(e) => handleMinPriceChange(e.target.value)} className={inputClassName} />
        </div>
        <div>
            <label htmlFor="max-budget" className={labelClassName}> Maximum budget</label>
            <input id="max-budget" type="number" min="0" placeholder="Max MAD" value={maxPrice} onChange={(e) => handleMaxPriceChange(e.target.value)} className={inputClassName} />
        </div>
    </div>
    <div className="mt-5 flex justify-end">
        <button type="button" onClick={clearFilters} className="rounded-lg border border-[#DED0D3] bg-white px-4 py-2 text-sm font-medium !text-[#65152D] transition hover:bg-[#F7EFF2]">
            Clear filters
        </button>
    </div>
</section>
    <div className="mb-8 flex flex-wrap items-center gap-2">
        <button type="button" aria-pressed={!category} onClick={() => handleCategoryChange("")} 
            className={`rounded-full border px-5 py-2.5 text-sm font-medium transition ${
                !category
                    ? "border-[#65152D] bg-[#65152D] !text-white"
                    : "border-[#DED0D3] bg-white !text-[#65152D] hover:bg-[#F7EFF2]"}`}>
            All events
        </button>
        {categories.map((item) => {
            const isActive =
                category.toLowerCase() ===
                item.toLowerCase();
            return (
                <button key={item} type="button" aria-pressed={isActive}
                onClick={() => handleCategoryChange(item)}
                className={`rounded-full border px-5 py-2.5 text-sm font-medium transition 
                    ${isActive ? "border-[#65152D] bg-[#65152D] !text-white" : "border-[#DED0D3] bg-white !text-[#65152D] hover:bg-[#F7EFF2]" }`}>
                        {item}
                    </button>
            );
        })}
    </div>
    <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-[#D9CBC8] pb-4">
        <h2 className="!font-serif !text-2xl !font-normal !text-[#34242A]">
                        Available Events
        </h2>
        {!loading && !error && (
            <p className="text-sm text-neutral-500">
                {filteredEvents.length}{" "}
                {filteredEvents.length === 1 ? "event found" : "events found"}
            </p>
        )}
    </div>

      {/* Loading state */}
      {loading && (
        <div className="py-16 text-center">
            <p className="text-neutral-500">
                Loading events...
            </p>
        </div>
      )}

      {/* Error state */}
      {!loading && error && (
        <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
            {error}
        </div>
      )}

      {/* Empty state */}
      {!loading && !error && filteredEvents.length === 0 && (
        <div className="rounded-2xl border border-dashed border-[#CDB9BF] bg-white/60 px-6 py-16 text-center">
            <CalendarDays className="mx-auto mb-4 size-10 stroke-1 text-[#65152D]" />
            <h3 className="mb-3 text-xl font-semibold text-black">
                No events found
            </h3>
            <p className="mt-2 text-sm text-neutral-500">
                Try adjusting your search or filters.
            </p>
            <button type="button" onClick={clearFilters} className="mt-5 rounded-lg bg-[#65152D] px-5 py-2.5 text-sm !text-white transition hover:bg-[#490E20]">
                Clear filters
            </button>
        </div>
      )}

      {/* Event cards */}
      {!loading && !error && visibleEvents.length > 0 && (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {visibleEvents.map((event) => (
                <EventCard
                key={event.id}
                event={event}
                />
            ))}
        </div>
       )}     
      {!loading && !error && totalPages > 1 && (
        <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
            <button type="button" disabled={page === 1}
            onClick={() => changePage(page - 1)}
            className="flex items-center gap-2 rounded-lg border border-[#DED0D3] bg-white px-4 py-2.5 text-sm font-medium !text-[#65152D] transition hover:bg-[#F7EFF2] disabled:cursor-not-allowed disabled:opacity-40">
                <ChevronLeft className="size-4" />
                Previous
            </button>
            <span className="px-3 text-sm font-medium text-[#48343D]">
                Page {page} of {totalPages}
            </span>
            <button type="button" disabled={page >= totalPages} onClick={() => changePage(page + 1)}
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

