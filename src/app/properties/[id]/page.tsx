import { cache } from "react";
import type { Metadata } from "next";
import PropertyDetailsClient from "./PropertyDetailsClient";
import { Property } from "@/types";

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL ||
  process.env.NEXT_PUBLIC_API_BASE_URL ||
  "https://rentnest-backend-iota.vercel.app/api";

type PageProps = {
  params: Promise<{ id: string }>;
};

const getPropertyById = cache(async (id: string): Promise<Property | null> => {
  try {
    const res = await fetch(`${API_BASE}/properties/${encodeURIComponent(id)}`, {
      next: { revalidate: 60 },
    });
    if (!res.ok) return null;
    const json = await res.json();
    return json?.success && json?.data ? (json.data as Property) : null;
  } catch {
    return null;
  }
});

async function getSimilarProperties(categoryId: string, currentId: string): Promise<Property[]> {
  try {
    const res = await fetch(
      `${API_BASE}/properties?categoryId=${encodeURIComponent(categoryId)}&limit=4`,
      { next: { revalidate: 60 } }
    );
    if (!res.ok) return [];
    const json = await res.json();
    if (!json?.success || !Array.isArray(json.data)) return [];
    return (json.data as Property[]).filter((p) => p.id !== currentId).slice(0, 3);
  } catch {
    return [];
  }
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const property = await getPropertyById(id);

  if (!property) {
    return {
      title: "Property Details | RentNest",
      description: "Explore verified rental properties on RentNest.",
    };
  }

  const title = `${property.title} — $${property.price.toLocaleString()}/${property.rentType || "month"} | RentNest`;
  const description =
    property.description?.slice(0, 155) ||
    `Rent ${property.title} in ${property.location} on RentNest.`;
  const previewImage = property.image || property.images?.[0];

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "website",
      ...(previewImage ? { images: [{ url: previewImage, alt: property.title }] } : {}),
    },
  };
}

export default async function PropertyDetailsPage({ params }: PageProps) {
  const { id } = await params;
  const property = await getPropertyById(id);
  const similar = property?.categoryId
    ? await getSimilarProperties(property.categoryId, id)
    : [];

  return (
    <PropertyDetailsClient
      key={id}
      id={id}
      initialProperty={property}
      initialSimilar={similar}
      hasInitialData={Boolean(property)}
    />
  );
}
