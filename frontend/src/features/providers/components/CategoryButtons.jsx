export default function CategoryButtons({ categories, category, onCategoryChange, allLabel }) {
    function getButtonClass(selected) {
        let style = "rounded-full border px-5 py-2.5 text-sm font-medium transition";

        if (selected) {
            style += " border-primary bg-primary !text-primary-foreground";
        } else {
            style += " border-[#DED0D3] bg-white !text-primary hover:bg-[#F7EFF2]";
        }

        return style;
    }

    return (
        <div className="flex flex-wrap gap-2">
            <button
                type="button"
                onClick={() => onCategoryChange("")}
                className={getButtonClass(!category)}>
                {allLabel}
            </button>

            {categories.map((item) => (
                <button
                    key={item.id}
                    type="button"
                    onClick={() => onCategoryChange(item.name)}
                    className={getButtonClass(category === item.name)}>
                    {item.name}
                </button>
            ))}
        </div>
    );
}