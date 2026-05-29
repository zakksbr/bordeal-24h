import React, { useEffect } from "react";

interface CityResult {
  display_name: string;
}

interface CitySearchFieldProps {
  onCitySelect: (city: string) => void;
}

export default function CitySearchField({
  onCitySelect,
}: CitySearchFieldProps) {
  const [query, setQuery] = React.useState("");
  const [results, setResults] = React.useState<string[]>([]);
  const [selectedCity, setSelectedCity] = React.useState("");
  const [loading, setLoading] = React.useState(false);

  useEffect(() => {
    if (selectedCity) {
      onCitySelect(selectedCity);
    }
  }, [selectedCity]);

  React.useEffect(() => {
    const fetchCities = async () => {
      if (!query.trim()) {
        setResults([]);
        return;
      }

      try {
        setLoading(true);

        const response = await fetch(
          `https://nominatim.openstreetmap.org/search?city=${query}&format=json&limit=8`,
        );

        const data: CityResult[] = await response.json();

        const cities = data.map((item: CityResult) => {
          return item.display_name.split(",")[0];
        });

        // remove duplicates
        const uniqueCities = [...new Set(cities)];

        setResults(uniqueCities);
      } catch (error) {
        console.error("Error fetching cities:", error);
      } finally {
        setLoading(false);
      }
    };

    const debounce = setTimeout(() => {
      fetchCities();
    }, 400);

    return () => clearTimeout(debounce);
  }, [query]);

  const handleSelect = (city: string) => {
    setSelectedCity(city);
    setQuery(city);
    setResults([]);
  };

  return (
    <div className="flex items-center justify-center p-6">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-xl p-6">
        <div className="relative">
          <input
            type="text"
            placeholder="ex. Lyon"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full border border-slate-300 rounded-2xl px-4 py-3 text-base focus:outline-none focus:ring-2 focus:ring-slate-500"
          />

          {loading && (
            <div className="absolute right-4 top-3 text-sm text-slate-500">
              Chargement...
            </div>
          )}

          {results.length > 0 && (
            <ul className="absolute z-10 mt-2 w-full bg-white border border-slate-200 rounded-2xl shadow-lg max-h-60 overflow-y-auto">
              {results.map((city, index) => (
                <li
                  key={`${city}-${index}`}
                  onClick={() => handleSelect(city)}
                  className="px-4 py-3 cursor-pointer hover:bg-slate-100 transition-colors"
                >
                  {city}
                </li>
              ))}
            </ul>
          )}
        </div>

        {selectedCity && (
          <div className="mt-6 p-4 rounded-2xl bg-slate-50 border border-slate-200">
            <p className="text-slate-600 text-sm">Selected city</p>

            <p className="text-lg font-semibold text-slate-900">
              {selectedCity}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
