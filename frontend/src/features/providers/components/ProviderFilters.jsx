export default function ProviderFilter({ categories,location, category, minPrice, maxPrice, onLocationChange, onCategoryChange, onMinPriceChange, onMaxPriceChange })
{
    const inputClassName =
        "block w-full rounded-lg border border-[#E0D4D8] " +
        "bg-[#FAF7F6] px-4 py-3 text-sm text-[#242124] " +
        "placeholder:text-neutral-400 focus:border-[#65152D] " +
        "focus:outline-none focus:ring-2 focus:ring-[#65152D]/10";

    const labelClassName =
        "mb-2 block text-sm font-medium text-[#48343D]";
    return (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="flex flex-col gap-2">
                <label htmlFor="location" className={labelClassName}>Location</label>
                <input id="location" className={inputClassName} placeholder="e.g. Rabat" value={location}
                onChange={(e) => onLocationChange(e.target.value) }/>
            </div>
            <div className="flex flex-col gap-2">
                <label htmlFor="category" className={labelClassName}>Category</label>
                <select
                    id="category"
                    className={inputClassName}
                    value={category}
                    onChange={(e) => onCategoryChange(e.target.value)}>
                    <option value="">All categories</option>

                    {categories.map((item) => (
                        <option key={item.id} value={item.name}>
                            {item.name}
                        </option>
                    ))}
                </select>
            </div>
            <div className="flex flex-col gap-2">
                <label htmlFor="min-price" className={labelClassName}>Minimum price</label>
                <input id="min-price" type="number" min="0" className={inputClassName} placeholder="Min MAD" value={minPrice}
                onChange={(e) => onMinPriceChange(e.target.value)} />
            </div>
            <div className="flex flex-col gap-2">
                <label htmlFor="max-price" className={labelClassName}>Maximum price</label>
                <input id="max-price" type="number" min="0" className={inputClassName} placeholder="Max MAD" value={maxPrice}
                onChange={(e) => onMaxPriceChange(e.target.value)} />
            </div>
        </div>
    );
}