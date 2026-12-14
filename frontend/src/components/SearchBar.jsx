
import React from "react";
import { Search, X } from "lucide-react";

const SearchBar = ({
    value = "",
    onChange,
    placeholder = "Search records..."
}) => {
    return (
        <div className="search-bar">
            <Search size={19} />

            <input
                type="text"
                value={value}
                onChange={(event) => onChange?.(event.target.value)}
                placeholder={placeholder}
            />

            {value && (
                <button
                    type="button"
                    onClick={() => onChange?.("")}
                    aria-label="Clear search"
                >
                    <X size={17} />
                </button>
            )}
        </div>
    );
};

export default SearchBar;
