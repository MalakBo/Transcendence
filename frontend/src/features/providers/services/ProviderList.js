import { useEffect, useState } from 'react';
import { discoverServices, getCategories } from "./providerApi";

export default function useProviderListPage() {
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [services, setServices] = useState([]);
    const [search, setSearch] = useState("");
    const [hasMore, setHasMore] = useState(false);
    const [categories, setCategories] = useState([]);
    const [location, setLocation] = useState("");
    const [category, setCategory] = useState("");
    const [minPrice, setMinPrice] = useState("");
    const [maxPrice, setMaxPrice] = useState("");
    const [sort, setSort] = useState("default");
    const [page, setPage] = useState(1);

    useEffect(() => {
        let cancelled = false;

        async function loadServices() {
            try {
                setLoading(true);
                setError("");

                const response = await discoverServices({
                    page,
                    search,
                    location,
                    category,
                    minPrice,
                    maxPrice,
                    sort,
                });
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
                const response = await getCategories();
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
    return {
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
    };
}