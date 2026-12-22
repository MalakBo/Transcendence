import { useEffect, useState } from "react";
import { getCategories, getEvents } from "./providerApi";

const PAGE_SIZE = 6;

export function useEventList() {
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [search, setSearch] = useState("");
    const [location, setLocation] = useState("");
    const [category, setCategory] = useState("");
    const [minPrice, setMinPrice] = useState("");
    const [maxPrice, setMaxPrice] = useState("");
    const [page, setPage] = useState(1);
    const [events, setEvents] = useState([]);
    const [sort, setSort] = useState("default");
    const [categories, setCategories] = useState([]);


    useEffect(() => {
        let cancelled = false;

        async function loadCategories() {
            try {
                const response = await getCategories();

                if (!cancelled) {
                    setCategories(response.data);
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
    useEffect(() => {
        let cancelled = false;

        async function loadEvents() {
            try {
                setLoading(true);
                setError("");

                const response = await getEvents();

                if (!Array.isArray(response)) {
                    throw new Error("Invalid events response.");
                }

                if (!cancelled) {
                    setEvents(response);
                }
            } catch (err) {
                if (!cancelled) {
                    setError(err.message || "Failed to load events.");
                }
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        }

        loadEvents();

        return () => {
            cancelled = true;
        };
    }, []);

    const keyword = search.trim().toLowerCase();
    const locationKeyword = location.trim().toLowerCase();

    const filteredEvents = events.filter((event) => {
        const matchesSearch = !keyword || [event.title, event.description, event.eventType].some(
            (value) => String(value ?? "").toLowerCase().includes(keyword));

        const matchesLocation = !locationKeyword || String(event.location ?? "")
            .toLowerCase()
            .includes(locationKeyword);
        
        const matchesCategory = !category || event.services?.includes(category);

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

    const sortedEvents = filteredEvents.slice();

    if (sort === "price-low") {
        sortedEvents.sort(
            (a, b) => Number(a.budget) - Number(b.budget)
        );
    }

    if (sort === "price-high") {
        sortedEvents.sort(
            (a, b) => Number(b.budget) - Number(a.budget)
        );
    }

    const totalPages = Math.max(1, Math.ceil(filteredEvents.length / PAGE_SIZE));

    const visibleEvents = sortedEvents.slice(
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

    function handleSortChange(value) {
        setSort(value);
        setPage(1);
    }

    function clearFilters() {
        setSearch("");
        setLocation("");
        setCategory("");
        setMinPrice("");
        setMaxPrice("");
        setPage(1);
        setSort("default");
    }

    function changePage(nextPage) {
        if (nextPage < 1 || nextPage > totalPages) {
            return;
        }

        setPage(nextPage);

        window.scrollTo({
            top: 0,
            behavior: "smooth",
        });
    }

    return {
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
    };
}