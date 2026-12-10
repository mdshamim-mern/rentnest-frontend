"use client";

import { useState, useEffect, useMemo, useRef } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { axiosInstance } from "@/lib/api/axiosInstance";
import { Property, Category } from "@/types";
import Pagination, { usePagination } from "@/components/shared/Pagination";
import PropertySkeleton from "@/components/properties/PropertySkeleton";
import PropertyCard from "@/components/properties/PropertyCard";
import PropertyFilters from "@/components/properties/PropertyFilters";
import { useFavoritesStore } from "@/lib/store/favoritesStore";
import toast from "react-hot-toast";
import dynamic from "next/dynamic";

const PropertyMap = dynamic(() => import("@/components/properties/PropertyMap"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-150 bg-slate-100 animate-pulse rounded-3xl flex items-center justify-center">
      <Loader2 className="animate-spin text-sky-500 h-10 w-10" />
    </div>
  ),
});

interface PropertiesClientProps {
  initialProperties: Property[];
  initialCategories: Category[];
  hasInitialData: boolean;
}

export default function PropertiesClient({
  initialProperties,
  initialCategories,
  hasInitialData,
}: PropertiesClientProps) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const isFirstFetch = useRef(hasInitialData);

  const [sort, setSort] = useState(() => searchParams.get("sort") || "newest");
  const [onlySaved, setOnlySaved] = useState(false);
  const [fetchError, setFetchError] = useState(false);
  const [retry, setRetry] = useState(0);
  const favorites = useFavoritesStore((state) => state.ids);

  const [properties, setProperties] = useState<Property[]>(initialProperties);
  const [categories, setCategories] = useState<Category[]>(initialCategories);
  const [isLoading, setIsLoading] = useState(!hasInitialData);

  const [searchTerm, setSearchTerm] = useState(() => searchParams.get("searchTerm") || "");
  const [selectedLocation, setSelectedLocation] = useState(() => searchParams.get("location") || "");
  const [searchMode, setSearchMode] = useState(() => searchParams.get("searchMode") || "classic");
  const [viewMode, setViewMode] = useState("list");
  const [selectedCategory, setSelectedCategory] = useState(() => searchParams.get("categoryId") || "all");
  const [propertyType, setPropertyType] = useState(
    () => searchParams.get("type") || searchParams.get("propertyType") || "all"
  );
  const [minPrice, setMinPrice] = useState(() => searchParams.get("minPrice") || "");
  const [maxPrice, setMaxPrice] = useState(() => searchParams.get("maxPrice") || "");
  const [minArea, setMinArea] = useState(() => searchParams.get("minArea") || "");
  const [maxArea, setMaxArea] = useState(() => searchParams.get("maxArea") || "");
  const [beds, setBeds] = useState(() => searchParams.get("beds") || "all");
  const [baths, setBaths] = useState(() => searchParams.get("baths") || "all");
  const [amenities, setAmenities] = useState<string[]>(() => {
    const amens = searchParams.get("amenities");
    return amens ? amens.split(",").filter(Boolean) : [];
  });
  const [rentFor, setRentFor] = useState(() => searchParams.get("rentFor") || "all");
  const [furnished, setFurnished] = useState(() => searchParams.get("furnished") || "all");

  useEffect(() => {
    if (initialCategories.length > 0) return;

    const fetchCategories = async () => {
      try {
        const response = await axiosInstance.get("/categories");
        if (response.data.success) {
          setCategories(response.data.data);
        }
      } catch {
        toast.error("Failed to load categories");
      }
    };
    fetchCategories();
  }, [initialCategories.length]);

  useEffect(() => {
    const urlParams = new URLSearchParams();
    if (searchTerm.trim()) urlParams.set("searchTerm", searchTerm.trim());
    if (selectedLocation) urlParams.set("location", selectedLocation);
    if (searchMode && searchMode !== "classic") urlParams.set("searchMode", searchMode);
    if (selectedCategory !== "all") urlParams.set("categoryId", selectedCategory);
    if (propertyType !== "all") urlParams.set("propertyType", propertyType);
    if (minPrice) urlParams.set("minPrice", minPrice);
    if (maxPrice) urlParams.set("maxPrice", maxPrice);
    if (minArea) urlParams.set("minArea", minArea);
    if (maxArea) urlParams.set("maxArea", maxArea);
    if (beds !== "all") urlParams.set("beds", beds);
    if (baths !== "all") urlParams.set("baths", baths);
    if (amenities.length > 0) urlParams.set("amenities", amenities.join(","));
    if (rentFor !== "all") urlParams.set("rentFor", rentFor);
    if (furnished !== "all") urlParams.set("furnished", furnished);
    if (sort !== "newest") urlParams.set("sort", sort);

    const nextQuery = urlParams.toString();
    const currentQuery = searchParams.toString();
    if (nextQuery !== currentQuery) {
      router.replace(nextQuery ? `/properties?${nextQuery}` : "/properties", { scroll: false });
    }
  }, [
    searchTerm,
    selectedLocation,
    searchMode,
    selectedCategory,
    propertyType,
    minPrice,
    maxPrice,
    minArea,
    maxArea,
    beds,
    baths,
    amenities,
    rentFor,
    furnished,
    sort,
    router,
    searchParams,
  ]);

  useEffect(() => {
    if (isFirstFetch.current) {
      isFirstFetch.current = false;
      return;
    }

    const controller = new AbortController();
    const fetchProperties = async () => {
      try {
        setIsLoading(true);
        setFetchError(false);
        const params: Record<string, string> = {};
        if (searchTerm.trim()) params.searchTerm = searchTerm.trim();
        if (selectedCategory !== "all") params.categoryId = selectedCategory;
        if (propertyType !== "all") params.propertyType = propertyType;
        if (minPrice) params.minPrice = minPrice;
        if (maxPrice) params.maxPrice = maxPrice;
        if (minArea) params.minArea = minArea;
        if (maxArea) params.maxArea = maxArea;
        if (beds && beds !== "all") params.beds = beds;
        if (baths && baths !== "all") params.baths = baths;
        if (amenities.length > 0) params.amenities = amenities.join(",");
        if (rentFor && rentFor !== "all") params.rentFor = rentFor;
        if (furnished && furnished !== "all") params.furnished = furnished;
        if (selectedLocation) params.location = selectedLocation;
        if (searchMode) params.searchMode = searchMode;

        const response = await axiosInstance.get("/properties", {
          params,
          signal: controller.signal,
        });
        if (response.data.success) {
          setProperties(response.data.data);
        }
      } catch {
        if (!controller.signal.aborted) {
          setFetchError(true);
          setProperties([]);
        }
      } finally {
        if (!controller.signal.aborted) setIsLoading(false);
      }
    };

    const timer = setTimeout(fetchProperties, 300);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [
    searchTerm,
    selectedCategory,
    propertyType,
    minPrice,
    maxPrice,
    minArea,
    maxArea,
    beds,
    baths,
    amenities,
    rentFor,
    furnished,
    selectedLocation,
    searchMode,
    retry,
  ]);

  const handleResetFilters = () => {
    setSearchTerm("");
    setSelectedLocation("");
    setSearchMode("classic");
    setViewMode("list");
    setSelectedCategory("all");
    setPropertyType("all");
    setMinPrice("");
    setMaxPrice("");
    setMinArea("");
    setMaxArea("");
    setBeds("all");
    setBaths("all");
    setAmenities([]);
    setRentFor("all");
    setFurnished("all");
    setSort("newest");
    router.replace("/properties", { scroll: false });
  };

  const visibleProperties = useMemo(() => {
    const list = onlySaved ? properties.filter((p) => favorites.includes(p.id)) : [...properties];
    return list.sort((a, b) =>
      sort === "price-low"
        ? a.price - b.price
        : sort === "price-high"
          ? b.price - a.price
          : sort === "area"
            ? (b.floorArea || 0) - (a.floorArea || 0)
            : new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()
    );
  }, [properties, onlySaved, favorites, sort]);

  const paging = usePagination(
    visibleProperties,
    JSON.stringify([
      sort,
      onlySaved,
      searchTerm,
      selectedLocation,
      selectedCategory,
      propertyType,
      minPrice,
      maxPrice,
      minArea,
      maxArea,
      beds,
      baths,
      amenities,
      rentFor,
      furnished,
    ]),
    12
  );

  return (
    <div className="properties-page min-h-screen pt-8 pb-24">
      <div className="site-width">
        <div className="property-heading">
          <div>
            <span className="eyebrow">A SPACE FOR YOUR NEXT CHAPTER</span>
            <h1>Find your kind of home.</h1>
            <p>Explore the possibilities. Make the right move.</p>
          </div>
          <span className="eyebrow">RENTNEST / PROPERTIES</span>
        </div>

        <PropertyFilters
          searchTerm={searchTerm}
          setSearchTerm={setSearchTerm}
          selectedLocation={selectedLocation}
          setSelectedLocation={setSelectedLocation}
          searchMode={searchMode}
          setSearchMode={setSearchMode}
          viewMode={viewMode}
          setViewMode={setViewMode}
          selectedCategory={selectedCategory}
          setSelectedCategory={setSelectedCategory}
          propertyType={propertyType}
          setPropertyType={setPropertyType}
          minPrice={minPrice}
          setMinPrice={setMinPrice}
          maxPrice={maxPrice}
          setMaxPrice={setMaxPrice}
          minArea={minArea}
          setMinArea={setMinArea}
          maxArea={maxArea}
          setMaxArea={setMaxArea}
          beds={beds}
          setBeds={setBeds}
          baths={baths}
          setBaths={setBaths}
          amenities={amenities}
          setAmenities={setAmenities}
          rentFor={rentFor}
          setRentFor={setRentFor}
          furnished={furnished}
          setFurnished={setFurnished}
          categories={categories}
          onReset={handleResetFilters}
        />

        <div className="results-toolbar">
          <div aria-live="polite">
            {isLoading ? "Finding your next home..." : `${visibleProperties.length} properties found`}
            <label className="ml-4 inline-flex gap-2 items-center">
              <input
                type="checkbox"
                checked={onlySaved}
                onChange={(e) => setOnlySaved(e.target.checked)}
              />
              Saved homes
            </label>
          </div>
          <select
            aria-label="Sort properties"
            value={sort}
            onChange={(e) => setSort(e.target.value)}
          >
            <option value="newest">Newest first</option>
            <option value="price-low">Price: low to high</option>
            <option value="price-high">Price: high to low</option>
            <option value="area">Largest area</option>
          </select>
        </div>

        {fetchError ? (
          <div className="glass p-12 rounded-2xl text-center" role="alert">
            <h2 className="text-xl font-semibold">We couldn&apos;t load the properties.</h2>
            <p className="my-4 text-slate-500">Please check your connection and try again.</p>
            <button className="primary-link" onClick={() => setRetry((v) => v + 1)}>
              Try again
            </button>
          </div>
        ) : isLoading ? (
          <PropertySkeleton />
        ) : viewMode === "map" ? (
          <PropertyMap properties={visibleProperties} />
        ) : visibleProperties.length === 0 ? (
          <div className="text-center py-24 bg-white/50 backdrop-blur-xl rounded-3xl border border-white/50 shadow-lg shadow-sky-100/30">
            <h3 className="text-2xl font-bold text-slate-800">No properties found</h3>
            <p className="text-slate-500 mt-2">Try adjusting your search or filters.</p>
            <button
              className="text-link mt-5"
              onClick={() => {
                handleResetFilters();
                setOnlySaved(false);
              }}
            >
              Reset filters
            </button>
          </div>
        ) : (
          <div className="property-results-grid">
            {paging.items.map((property) => (
              <PropertyCard key={property.id} property={property} />
            ))}
          </div>
        )}

        {!isLoading && !fetchError && viewMode === "list" && <Pagination {...paging} />}
      </div>
    </div>
  );
}
