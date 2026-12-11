"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  MapPin,
  Heart,
  BedDouble,
  Bath,
  SquareSquare,
  ChevronLeft,
  ChevronRight,
  ArrowUpRight,
} from "lucide-react";
import { Property } from "@/types";
import { useFavoritesStore } from "@/lib/store/favoritesStore";
import toast from "react-hot-toast";

const FALLBACK_IMAGE = "/property-placeholder.svg";

export default function PropertyCard({ property }: { property: Property }) {
  const [index, setIndex] = useState(0);
  const [mounted, setMounted] = useState(false);
  const [brokenUrls, setBrokenUrls] = useState<Record<string, boolean>>({});
  const { ids, toggle } = useFavoritesStore();

  useEffect(() => {
    setMounted(true);
  }, []);

  const favorite = mounted && ids.includes(property.id);

  const rawImages = Array.from(
    new Set(
      [property.image, ...(property.images || [])]
        .map((src) => src?.trim())
        .filter((src): src is string => Boolean(src))
    )
  );

  const images = rawImages.length > 0 ? rawImages : [FALLBACK_IMAGE];
  const safeIndex = index % images.length;
  const activeSrc = brokenUrls[images[safeIndex]] ? FALLBACK_IMAGE : images[safeIndex];

  const handlePrev = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIndex((prev) => (prev - 1 + images.length) % images.length);
  };

  const handleNext = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIndex((prev) => (prev + 1) % images.length);
  };

  const handleFavorite = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    toggle(property.id);
    toast.success(favorite ? "Removed from saved homes" : "Saved on this device");
  };

  return (
    <article className="property-card glass">
      <div className="property-card-image">
        <Link href={`/properties/${property.id}`} aria-label={`View ${property.title}`}>
          <Image
            key={`${property.id}-${safeIndex}-${activeSrc}`}
            src={activeSrc}
            alt={property.title}
            fill
            unoptimized
            sizes="(max-width: 767px) 100vw, (max-width: 1100px) 50vw, 25vw"
            onError={() => {
              const currentUrl = images[safeIndex];
              if (currentUrl !== FALLBACK_IMAGE) {
                setBrokenUrls((prev) => ({ ...prev, [currentUrl]: true }));
              }
            }}
          />
        </Link>

        <span className="property-badge">
          {property.propertyType || property.category?.name || "Property"}
        </span>

        <button
          type="button"
          className="favorite-button"
          aria-label={`${favorite ? "Unsave" : "Save"} ${property.title}`}
          aria-pressed={favorite}
          onClick={handleFavorite}
        >
          <Heart size={17} fill={favorite ? "currentColor" : "none"} />
        </button>

        {images.length > 1 && (
          <>
            <button
              type="button"
              className="photo-arrow prev"
              aria-label="Previous photo"
              onClick={handlePrev}
            >
              <ChevronLeft size={16} />
            </button>
            <button
              type="button"
              className="photo-arrow next"
              aria-label="Next photo"
              onClick={handleNext}
            >
              <ChevronRight size={16} />
            </button>
            <span className="photo-count">
              {safeIndex + 1} / {images.length}
            </span>
          </>
        )}
      </div>

      <div className="property-card-body">
        <Link href={`/properties/${property.id}`}>
          <h3>{property.title}</h3>
        </Link>
        <p className="property-card-location">
          <MapPin size={14} />
          {property.location}
        </p>
        <p className="property-card-description">
          {property.description ||
            `${property.propertyType || "Rental home"} in ${property.location}, with ${property.bedrooms ?? "unspecified"} bedrooms.`}
        </p>
        <div className="property-specs">
          <span>
            <BedDouble size={15} />
            {property.bedrooms ?? "—"} beds
          </span>
          <span>
            <Bath size={15} />
            {property.bathrooms ?? "—"} baths
          </span>
          <span>
            <SquareSquare size={15} />
            {property.floorArea?.toLocaleString() ?? "—"} sqft
          </span>
        </div>
        <div className="property-card-bottom">
          <div>
            <strong>$ {property.price.toLocaleString()}</strong>
            <small> / {property.rentType === "Per Year" ? "year" : "month"}</small>
          </div>
          <Link href={`/properties/${property.id}`} aria-label={`View details of ${property.title}`}>
            <span>View Details</span>
            <ArrowUpRight size={18} />
          </Link>
        </div>
      </div>
    </article>
  );
}
