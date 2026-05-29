import React from "react";

interface SearchBarProps {
  placeholder?: string;
  onChange?: (value: string) => void;
}

const SearchBar = ({ placeholder, onChange }: SearchBarProps) => {
  return (
    <input
      type="text"
      placeholder={placeholder ? placeholder : "Search..."}
      className="px-4 py-2 rounded-md border focus:outline-none focus:ring-2 focus:ring-blue-500"
      onChange={(e) => onChange && onChange(e.target.value)}
    />
  );
};

export default SearchBar;
