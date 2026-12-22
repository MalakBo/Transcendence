import EventCard from '../components/EventCard';
import { SlidersHorizontal, MapPin, CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";
import "../components/provider-dialogs.css";
import CategoryButtons from "../components/CategoryButtons";
import SortSelect from "../components/SortSelect";
import { useEventList } from "../services/EventList";
import ProviderSearchBar from "../components/ProviderSearchBar";

const inputClassName =
    "w-full rounded-lg border border-[#E0D4D8] " +
    "bg-[#FAF7F6] px-4 py-3 text-sm text-foreground " +
    "placeholder:text-neutral-400 focus:border-primary " +
    "focus:outline-none focus:ring-2 focus:ring-primary/10";

const labelClassName =
    "mb-2 block text-sm font-medium text-[#48343D]";
export default function EventListPage() {
    const {
        loading,
        error,
        search,
        location,
        category,
        minPrice,
        maxPrice,
        page,
        sort,
        categories,
        filteredEvents,
        visibleEvents,
        totalPages,
        handleSearchChange,
        handleLocationChange,
        handleCategoryChange,
        handleMinPriceChange,
        handleMaxPriceChange,
        handleSortChange,
        clearFilters,
        changePage,
    } = useEventList();
return (
        <main className="provider-page !block min-h-screen w-full bg-[#F2E9E6] px-2 py-6 sm:px-4 sm:py-8">
            <div className="mx-auto w-full max-w-6xl">

                {/* Page heading */}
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

                {/* Search, location and budget filters */}
                <section className="mb-6 flex flex-col gap-5 rounded-2xl border border-[#DED0D3] bg-white p-6 shadow-sm sm:p-8">
                    <div className="flex items-center gap-3">
                        <SlidersHorizontal className="size-5 text-[#65152D]" />

                        <h2 className="text-base font-semibold text-[#48343D]">
                            Find your next event
                        </h2>
                    </div>

                    <ProviderSearchBar
                        id="event-search"
                        label="Search events"
                        placeholder="Search events by name or keyword..."
                        search={search}
                        onSearchChange={handleSearchChange}
                    />

                    <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">

                        <div>
                            <label
                                htmlFor="event-location"
                                className={labelClassName}>
                                Location
                            </label>

                            <div className="relative">
                                <MapPin className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#96717D]" />

                                <input
                                    id="event-location"
                                    placeholder="e.g. Rabat"
                                    value={location}
                                    onChange={(e) => handleLocationChange(e.target.value)}
                                    className={`${inputClassName} !pl-9`}/>
                            </div>
                        </div>

                        <div>
                            <label
                                htmlFor="min-budget"
                                className={labelClassName}>
                                Minimum budget
                            </label>

                            <input
                                id="min-budget"
                                type="number"
                                min="0"
                                placeholder="Min MAD"
                                value={minPrice}
                                onChange={(e) => handleMinPriceChange(e.target.value)}
                                className={inputClassName}/>
                        </div>

                        <div>
                            <label
                                htmlFor="max-budget"
                                className={labelClassName}>
                                Maximum budget
                            </label>

                            <input
                                id="max-budget"
                                type="number"
                                min="0"
                                placeholder="Max MAD"
                                value={maxPrice}
                                onChange={(e) => handleMaxPriceChange(e.target.value)}
                                className={inputClassName}/>
                        </div>
                    </div>

                    <div className="mt-5 flex justify-end">
                        <button
                            type="button"
                            onClick={clearFilters}
                            className="rounded-lg border border-[#DED0D3] bg-white
                                px-4 py-2 text-sm font-medium !text-[#65152D]
                                transition hover:bg-[#F7EFF2]">
                            Clear filters
                        </button>
                    </div>

                    {/* Sort events by budget */}
                    <SortSelect
                        sort={sort}
                        label="Budget"
                        onSortChange={handleSortChange}/>
                </section>

                {/* Filter events by requested service */}
                <div className="mb-8">
                    <CategoryButtons
                        categories={categories}
                        category={category}
                        allLabel="All events"
                        onCategoryChange={handleCategoryChange}/>
                </div>

                <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-[#D9CBC8] pb-4">
                    <h2 className="!font-serif !text-2xl !font-normal !text-[#34242A]">
                        Available Events
                    </h2>
                </div>

                {loading && (
                    <div className="py-16 text-center">
                        <p className="text-neutral-500">
                            Loading events...
                        </p>
                    </div>
                )}

                {!loading && error && (
                    <div
                        className="rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
                        {error}
                    </div>
                )}

                {/* Offer a filter reset when no events match */}
                {!loading && !error && filteredEvents.length === 0 && (
                    <div className="rounded-2xl border border-dashed border-[#CDB9BF] bg-white/60 px-6 py-16 text-center">
                        <CalendarDays className="mx-auto mb-4 size-10 stroke-1 text-[#65152D]" />

                        <h3 className="mb-3 text-xl font-semibold text-black">
                            No events found
                        </h3>

                        <p className="mt-2 text-sm text-neutral-500">
                            Try adjusting your search or filters.
                        </p>

                        <button
                            type="button"
                            onClick={clearFilters}
                            className="mt-5 rounded-lg bg-[#65152D] px-5 py-2.5
                                text-sm !text-white transition hover:bg-[#490E20]">
                            Clear filters
                        </button>
                    </div>
                )}

                {/* Display only the events on the current page */} 
                {!loading && !error && visibleEvents.length > 0 && (
                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                        {visibleEvents.map((event) => (
                            <EventCard
                                key={event.id}
                                event={event}/>
                        ))}
                    </div>
                )}

                {/* Show navigation when the results span multiple pages */}
                {!loading && !error && totalPages > 1 && (
                    <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
                        <button
                            type="button"
                            disabled={page === 1}
                            onClick={() => changePage(page - 1)}
                            className="flex items-center gap-2 rounded-lg border
                                border-[#DED0D3] bg-white px-4 py-2.5 text-sm
                                font-medium !text-[#65152D] transition
                                hover:bg-[#F7EFF2] disabled:cursor-not-allowed
                                disabled:opacity-40">
                            <ChevronLeft className="size-4" />
                            Previous
                        </button>

                        <span className="px-3 text-sm font-medium text-[#48343D]">
                            Page {page} of {totalPages}
                        </span>

                        <button
                            type="button"
                            disabled={page >= totalPages}
                            onClick={() => changePage(page + 1)}
                            className="flex items-center gap-2 rounded-lg
                                bg-[#65152D] px-4 py-2.5 text-sm font-medium
                                !text-white transition hover:bg-[#490E20]
                                disabled:cursor-not-allowed disabled:opacity-40">
                            Next
                            <ChevronRight className="size-4" />
                        </button>
                    </div>
                )}

            </div>
        </main>
    );
}