import { Suspense } from "react";
import type { Metadata } from "next";
import PropertiesClient from "@/components/properties/PropertiesClient";
import PropertySkeleton from "@/components/properties/PropertySkeleton";
import { Property, Category } from "@/types";

export const metadata: Metadata = {
  title: "Browse Rental Properties | RentNest",
  description:
    "Search verified rental apartments, family flats, and homes by location, budget, bedrooms, and amenities.",
};

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL ||
  process.env.NEXT_PUBLIC_API_BASE_URL ||
  "https://rentnest-backend-iota.vercel.app/api";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

async function fetchInitialData(rawParams: Record<string, string | string[] | undefined>) {
  const query = new URLSearchParams();
  const allowedKeys = [
    "searchTerm",
    "location",
    "categoryId",
    "propertyType",
    "minPrice",
    "maxPrice",
    "minArea",
    "maxArea",
    "beds",
    "baths",
    "amenities",
    "rentFor",
    "furnished",
    "searchMode",
  ];

  for (const key of allowedKeys) {
    const value = rawParams[key];
    if (typeof value === "string" && value && value !== "all") {
      query.set(key, value);
    }
  }

  if (!query.has("propertyType") && typeof rawParams.type === "string" && rawParams.type !== "all") {
    query.set("propertyType", rawParams.type);
  }

  try {
    const [propRes, catRes] = await Promise.all([
      fetch(`${API_BASE}/properties${query.toString() ? `?${query.toString()}` : ""}`, {
        next: { revalidate: 30 },
      }),
      fetch(`${API_BASE}/categories`, {
        next: { revalidate: 300 },
      }),
    ]);

    const propJson = propRes.ok ? await propRes.json() : null;
    const catJson = catRes.ok ? await catRes.json() : null;

    return {
      initialProperties: (propJson?.success ? propJson.data : []) as Property[],
      initialCategories: (catJson?.success ? catJson.data : []) as Category[],
      hasInitialData: Boolean(propJson?.success),
    };
  } catch {
    return {
      initialProperties: [] as Property[],
      initialCategories: [] as Category[],
      hasInitialData: false,
    };
  }
}

export default async function PropertiesPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const resolvedParams = await searchParams;
  const { initialProperties, initialCategories, hasInitialData } =
    await fetchInitialData(resolvedParams);

  return (
    <Suspense
      fallback={
        <div className="properties-page min-h-screen pt-8 pb-24">
          <div className="site-width">
            <PropertySkeleton />
          </div>
        </div>
      }
    >
      <PropertiesClient
        initialProperties={initialProperties}
        initialCategories={initialCategories}
        hasInitialData={hasInitialData}
      />
    </Suspense>
  );
}
