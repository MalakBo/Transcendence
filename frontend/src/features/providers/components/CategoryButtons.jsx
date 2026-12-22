export default function CategoryButtons({ categories, category, onCategoryChange, allLabel }) {
    return (
        <div className="flex flex-wrap gap-2">
            <button
                type="button"
                aria-pressed={!category}
                onClick={() => onCategoryChange("")}
                className={`rounded-full border px-5 py-2.5 text-sm font-medium transition ${
                    !category
                        ? "border-[#65152D] bg-[#65152D] !text-white"
                        : "border-[#DED0D3] bg-white !text-[#65152D] hover:bg-[#F7EFF2]"
                }`}>
                
                {allLabel}
            </button>

            {categories.map((item) => {
                const isActive = category === item.name;

                return (
                    <button
                        key={item.id}
                        type="button"
                        aria-pressed={isActive}
                        onClick={() => onCategoryChange(item.name)}
                        className={`rounded-full border px-5 py-2.5 text-sm font-medium transition ${
                            isActive
                                ? "border-[#65152D] bg-[#65152D] !text-white"
                                : "border-[#DED0D3] bg-white !text-[#65152D] hover:bg-[#F7EFF2]"
                        }`}
                    >
                        {item.name}
                    </button>
                );
            })}
        </div>
    );
}