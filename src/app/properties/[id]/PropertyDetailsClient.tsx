"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import {
  MapPin,
  User,
  CalendarDays,
  BedDouble,
  Bath,
  Square,
  Mail,
  Phone,
  MessageCircle,
  ChevronRight,
  ChevronLeft,
  X,
  ArrowUpRight,
  ArrowLeft,
  Heart,
  Share2,
  Images,
  Check,
  Building2,
  Armchair,
  Compass,
  Car,
  Flame,
  Layers,
  Users,
  Wind,
  Wrench,
  ArrowUpDown,
} from "lucide-react";
import { Property, User as PropertyUser } from "@/types";
import { axiosInstance } from "@/lib/api/axiosInstance";
import { useAuthStore } from "@/lib/store/authStore";
import { useFavoritesStore } from "@/lib/store/favoritesStore";
import PropertyCard from "@/components/properties/PropertyCard";
import PropertyReviews from "@/components/properties/PropertyReviews";
import toast from "react-hot-toast";
import "./details.css";

const FALLBACK_IMAGE = "/property-placeholder.svg";

type Contact = PropertyUser & {
  phone?: string;
  whatsapp?: string;
  profile?: { photo?: string; phone?: string; whatsapp?: string };
};

interface PropertyDetailsClientProps {
  id: string;
  initialProperty: Property | null;
  initialSimilar: Property[];
  hasInitialData: boolean;
}

export default function PropertyDetailsClient({
  id,
  initialProperty,
  initialSimilar,
  hasInitialData,
}: PropertyDetailsClientProps) {
  const router = useRouter();
  const { isAuthenticated, user } = useAuthStore();
  const { ids, toggle } = useFavoritesStore();

  const [property, setProperty] = useState<Property | null>(initialProperty);
  const [similar, setSimilar] = useState<Property[]>(initialSimilar);
  const [loading, setLoading] = useState(!hasInitialData);
  const [error, setError] = useState(false);
  const [retry, setRetry] = useState(0);
  const [photo, setPhoto] = useState(0);
  const [mobileIndex, setMobileIndex] = useState(0);
  const [brokenUrls, setBrokenUrls] = useState<Record<string, boolean>>({});
  const [tourLoading, setTourLoading] = useState(false);
  const [tourSent, setTourSent] = useState(false);

  const gallery = useRef<HTMLDialogElement>(null);
  const tour = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (hasInitialData && retry === 0) return;

    const abort = new AbortController();
    axiosInstance
      .get("/properties/" + encodeURIComponent(id), { signal: abort.signal })
      .then((res) => {
        if (!res.data.success || !res.data.data) throw new Error("Property not found");
        setProperty(res.data.data);
        return axiosInstance
          .get("/properties", {
            params: { categoryId: res.data.data.categoryId },
            signal: abort.signal,
          })
          .then((list) =>
            setSimilar(
              (list.data.data || []).filter((p: Property) => p.id !== id).slice(0, 3)
            )
          )
          .catch(() => {});
      })
      .catch(() => {
        if (!abort.signal.aborted) setError(true);
      })
      .finally(() => {
        if (!abort.signal.aborted) setLoading(false);
      });

    return () => abort.abort();
  }, [id, retry, hasInitialData]);

  const photos = Array.from(
    new Set(
      [property?.image, ...(property?.images || [])]
        .map((src) => src?.trim())
        .filter((src): src is string => Boolean(src))
    )
  );

  const resolveSrc = (src?: string) => {
    if (!src || brokenUrls[src]) return FALLBACK_IMAGE;
    return src;
  };

  const markBroken = (src?: string) => {
    if (src && src !== FALLBACK_IMAGE) {
      setBrokenUrls((prev) => ({ ...prev, [src]: true }));
    }
  };

  const sidePhotos = photos.slice(1, 5);

  const showPhoto = (index: number) => {
    setPhoto(index);
    gallery.current?.showModal();
  };

  const movePhoto = (delta: number) => {
    if (!photos.length) return;
    setPhoto((current) => (current + delta + photos.length) % photos.length);
  };

  const moveMobilePhoto = (e: React.MouseEvent<HTMLButtonElement>, delta: number) => {
    e.stopPropagation();
    if (!photos.length) return;
    setMobileIndex((current) => (current + delta + photos.length) % photos.length);
  };

  const requireTenant = () => {
    if (!isAuthenticated) {
      router.push("/login?redirect=" + encodeURIComponent("/properties/" + id));
      return false;
    }
    if (user?.role !== "TENANT") {
      toast.error("Please use a tenant account to send a request.");
      return false;
    }
    return true;
  };

  const requestRent = () => {
    if (requireTenant()) {
      router.push("/dashboard/tenant/requests/new?propertyId=" + encodeURIComponent(id));
    }
  };

  const requestTour = async () => {
    if (tourLoading) return;
    setTourLoading(true);
    try {
      await axiosInstance.post("/tours", { propertyId: id });
      setTourSent(true);
      tour.current?.close();
      toast.success("Tour requested. The landlord can now review your request.");
    } catch (err) {
      const message = (err as { response?: { data?: { message?: string } } }).response?.data
        ?.message;
      toast.error(message || "Could not request a tour. Please try again.");
    } finally {
      setTourLoading(false);
    }
  };

  const share = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast.success("Property link copied.");
    } catch {
      toast.error("Copy the property URL from your address bar to share it.");
    }
  };

  if (loading) {
    return (
      <div className="detail-loading" role="status">
        <Building2 size={38} />
        <h1>Loading property details...</h1>
        <p>Please wait a moment.</p>
      </div>
    );
  }

  if (error || !property) {
    return (
      <div className="detail-loading" role="alert">
        <Building2 size={38} />
        <h1>This home couldn&apos;t be loaded.</h1>
        <p>The listing may be unavailable. Try again or explore other homes.</p>
        <button
          type="button"
          onClick={() => {
            setLoading(true);
            setError(false);
            setRetry((n) => n + 1);
          }}
        >
          Try again
        </button>
        <Link href="/properties">Browse properties</Link>
      </div>
    );
  }

  const owner = property.landlord as Contact | undefined;
  const phone = owner?.phone || owner?.profile?.phone;
  const rawWhatsApp = owner?.whatsapp || owner?.profile?.whatsapp || phone;
  let whatsapp = rawWhatsApp?.replace(/\D/g, "");
  if (whatsapp?.startsWith("01") && whatsapp.length === 11) {
    whatsapp = "88" + whatsapp;
  }

  const features = [
    { label: "Ideal for", value: property.rentFor?.join(", "), icon: Users },
    { label: "Balconies", value: property.balcony, icon: Wind },
    { label: "Floor", value: property.floorLevel, icon: Layers },
    { label: "Gas", value: property.gas, icon: Flame },
    { label: "Parking", value: property.parking, icon: Car },
    { label: "Lift", value: property.lift, icon: ArrowUpDown },
    { label: "Furnishing", value: property.furnished, icon: Armchair },
    { label: "Facing", value: property.facing, icon: Compass },
    {
      label: "Service charge",
      value:
        property.serviceCharge != null
          ? "$" + property.serviceCharge.toLocaleString()
          : undefined,
      icon: Wrench,
    },
  ];

  const mainPhotoSrc = photos[mobileIndex] || photos[0];

  return (
    <div className="property-detail">
      <div className="detail-width">
        <nav className="detail-breadcrumb" aria-label="Breadcrumb">
          <Link href="/properties">
            <ArrowLeft size={16} />
            All properties
          </Link>
          <ChevronRight size={14} />
          <span>{property.propertyType || "Home"}</span>
        </nav>

        <header className="detail-heading">
          <div>
            <span className="detail-eyebrow">VERIFIED LISTING</span>
            <h1>{property.title}</h1>
            <p>
              <MapPin size={18} />
              {property.location}
            </p>
          </div>
          <div className="detail-heading-actions">
            <button type="button" onClick={() => toggle(id)} aria-pressed={ids.includes(id)}>
              <Heart size={18} fill={ids.includes(id) ? "currentColor" : "none"} />
              {ids.includes(id) ? "Saved" : "Save home"}
            </button>
            <button type="button" onClick={share}>
              <Share2 size={18} />
              Share
            </button>
          </div>
        </header>

        <section
          className="detail-gallery"
          data-side-count={sidePhotos.length}
          aria-label="Property photos"
        >
          <div className="detail-main-photo">
            <button
              type="button"
              className="detail-main-photo-trigger"
              onClick={() => photos.length && showPhoto(mobileIndex)}
              disabled={!photos.length}
              aria-label="Open property photo gallery"
            >
              <Image
                key={`main-${mobileIndex}-${resolveSrc(mainPhotoSrc)}`}
                src={resolveSrc(mainPhotoSrc)}
                alt={property.title}
                fill
                priority
                unoptimized
                sizes="(max-width: 760px) 100vw, 60vw"
                onError={() => markBroken(mainPhotoSrc)}
              />
            </button>
            <span className="detail-type">
              {property.propertyType || property.category?.name || "Property"}
            </span>
            {photos.length > 1 && (
              <div className="detail-mobile-nav">
                <button
                  type="button"
                  aria-label="Previous photo"
                  onClick={(e) => moveMobilePhoto(e, -1)}
                >
                  <ChevronLeft size={18} />
                </button>
                <span className="detail-mobile-counter">
                  {mobileIndex + 1} / {photos.length}
                </span>
                <button
                  type="button"
                  aria-label="Next photo"
                  onClick={(e) => moveMobilePhoto(e, 1)}
                >
                  <ChevronRight size={18} />
                </button>
              </div>
            )}
          </div>

          {sidePhotos.length > 0 && (
            <div className="detail-side-photos" data-count={sidePhotos.length}>
              {sidePhotos.map((src, index) => (
                <button
                  type="button"
                  key={`${src}-${index}`}
                  onClick={() => showPhoto(index + 1)}
                  aria-label={`View property photo ${index + 2}`}
                >
                  <Image
                    src={resolveSrc(src)}
                    alt={`${property.title} — photo ${index + 2}`}
                    fill
                    unoptimized
                    sizes="25vw"
                    onError={() => markBroken(src)}
                  />
                </button>
              ))}
            </div>
          )}

          {photos.length > 0 && (
            <button
              type="button"
              className="detail-all-photos"
              onClick={() => showPhoto(0)}
            >
              <Images size={18} />
              View all {photos.length} photos
            </button>
          )}
        </section>

        <div className="detail-layout">
          <div className="detail-main">
            <div className="detail-stats">
              {[
                { label: "Bedrooms", value: property.bedrooms ?? "—", icon: BedDouble },
                { label: "Bathrooms", value: property.bathrooms ?? "—", icon: Bath },
                {
                  label: "Living space",
                  value: property.floorArea
                    ? property.floorArea.toLocaleString() + " sqft"
                    : "—",
                  icon: Square,
                },
              ].map(({ label, value, icon: Icon }) => (
                <div key={label}>
                  <Icon size={24} />
                  <span>
                    <small>{label}</small>
                    <strong>{value}</strong>
                  </span>
                </div>
              ))}
            </div>

            <nav className="detail-section-nav" aria-label="Property sections">
              <a href="#overview">Overview</a>
              <a href="#features">Features</a>
              <a href="#amenities">Amenities</a>
              <a href="#location">Location</a>
              <a href="#reviews">Reviews</a>
            </nav>

            <section id="overview" className="detail-panel">
              <span className="detail-eyebrow">OVERVIEW</span>
              <h2>About this property</h2>
              <p className="detail-description">
                {property.description || "The landlord has not added a description yet."}
              </p>
            </section>

            <section id="features" className="detail-panel">
              <div className="detail-section-heading">
                <div>
                  <span className="detail-eyebrow">SPECIFICATIONS</span>
                  <h2>Property details</h2>
                </div>
                <Building2 size={26} />
              </div>
              <dl className="detail-features">
                {features.map(({ label, value, icon: Icon }) => (
                  <div key={label}>
                    <dt>
                      <Icon size={17} />
                      {label}
                    </dt>
                    <dd>{value ?? "Not specified"}</dd>
                  </div>
                ))}
              </dl>
            </section>

            <section id="amenities" className="detail-panel">
              <span className="detail-eyebrow">AMENITIES</span>
              <h2>What this place offers</h2>
              <div className="detail-amenities">
                {property.amenities?.length ? (
                  property.amenities.map((item) => (
                    <div key={item}>
                      <span>
                        <Check size={17} />
                      </span>
                      {item}
                    </div>
                  ))
                ) : (
                  <p>No amenities have been listed.</p>
                )}
              </div>
            </section>

            <section id="location" className="detail-panel detail-location">
              <div className="detail-section-heading">
                <div>
                  <span className="detail-eyebrow">LOCATION</span>
                  <h2>Neighborhood map</h2>
                </div>
                <a
                  href={
                    "https://www.google.com/maps/search/?api=1&query=" +
                    encodeURIComponent(property.location)
                  }
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Open map
                  <ArrowUpRight size={17} />
                </a>
              </div>
              <p>
                <MapPin size={17} />
                {property.location}
              </p>
              <iframe
                title="Property neighborhood map"
                src={
                  "https://maps.google.com/maps?q=" +
                  encodeURIComponent(property.location) +
                  "&z=13&output=embed"
                }
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
              />
              <small>
                Map shows the listed area. Confirm the exact address with the landlord.
              </small>
            </section>

            <section id="reviews" className="detail-panel detail-reviews">
              <PropertyReviews propertyId={property.id} />
            </section>
          </div>

          <aside className="detail-booking">
            <div className="detail-booking-card">
              <span className="detail-eyebrow">RENT SUMMARY</span>
              <div className="detail-price">
                ${property.price.toLocaleString()}
                <span>/ {property.rentType || "month"}</span>
              </div>
              <span className="detail-price-tag">
                {property.rentNegotiable ? "Negotiable rent" : "Fixed rent"}
              </span>
              <div className="detail-costs">
                <span>Service charge</span>
                <strong>
                  {property.serviceCharge != null
                    ? "$" + property.serviceCharge.toLocaleString()
                    : "Ask landlord"}
                </strong>
              </div>
              <button type="button" className="detail-rent-button" onClick={requestRent}>
                Request to rent
                <ArrowUpRight size={20} />
              </button>
              <button
                type="button"
                className="detail-tour-button"
                disabled={tourSent}
                onClick={() => {
                  if (requireTenant()) tour.current?.showModal();
                }}
              >
                <CalendarDays size={19} />
                {tourSent ? "Tour requested" : "Schedule a tour"}
              </button>
              <p className="detail-booking-note">
                Send a rental request to connect directly with the landlord.
              </p>

              <div className="detail-owner">
                <span className="detail-eyebrow">LANDLORD CONTACT</span>
                <div className="detail-owner-profile">
                  {owner?.profile?.photo ? (
                    <Image
                      src={owner.profile.photo}
                      alt={owner.name || "Landlord"}
                      width={50}
                      height={50}
                      unoptimized
                    />
                  ) : (
                    <span>
                      <User size={25} />
                    </span>
                  )}
                  <div>
                    <strong>{owner?.name || "Property owner"}</strong>
                    <small>Listing contact</small>
                  </div>
                </div>
                <div className="detail-contact-links">
                  {owner?.email && (
                    <a
                      href={
                        "mailto:" +
                        owner.email +
                        "?subject=" +
                        encodeURIComponent("Inquiry about " + property.title)
                      }
                    >
                      <Mail size={17} />
                      Email landlord
                    </a>
                  )}
                  {phone && (
                    <a href={"tel:" + phone.replace(/[^+\d]/g, "")}>
                      <Phone size={17} />
                      Call
                    </a>
                  )}
                  {whatsapp && (
                    <a
                      className="detail-whatsapp"
                      href={"https://wa.me/" + whatsapp}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <MessageCircle size={17} />
                      WhatsApp
                    </a>
                  )}
                  {!owner?.email && !phone && !whatsapp && (
                    <p>Contact details have not been provided.</p>
                  )}
                </div>
              </div>
            </div>
          </aside>
        </div>

        {similar.length > 0 && (
          <section className="detail-similar">
            <div className="detail-section-heading">
              <div>
                <span className="detail-eyebrow">SIMILAR LISTINGS</span>
                <h2>More properties nearby</h2>
              </div>
              <Link
                href={"/properties?categoryId=" + encodeURIComponent(property.categoryId)}
              >
                View all
                <ArrowUpRight size={18} />
              </Link>
            </div>
            <div className="detail-similar-grid">
              {similar.map((item) => (
                <PropertyCard key={item.id} property={item} />
              ))}
            </div>
          </section>
        )}
      </div>

      <dialog
        ref={gallery}
        className="detail-photo-dialog"
        aria-label="Property photo gallery"
        onClick={(e) => {
          if (e.target === gallery.current) gallery.current?.close();
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") movePhoto(1);
          if (e.key === "ArrowLeft") movePhoto(-1);
        }}
      >
        <div className="detail-photo-toolbar">
          <span>
            {photo + 1} / {photos.length}
          </span>
          <button
            type="button"
            aria-label="Close photo gallery"
            onClick={() => gallery.current?.close()}
          >
            <X size={24} />
          </button>
        </div>
        <div className="detail-photo-stage">
          {photos.length > 0 && (
            <Image
              key={`modal-${photo}-${resolveSrc(photos[photo])}`}
              src={resolveSrc(photos[photo] || photos[0])}
              alt={`${property.title} — photo ${photo + 1}`}
              fill
              unoptimized
              sizes="95vw"
              onError={() => markBroken(photos[photo])}
            />
          )}
        </div>
        {photos.length > 1 && (
          <div className="detail-photo-thumbs">
            {photos.map((src, idx) => (
              <button
                type="button"
                key={`thumb-${src}-${idx}`}
                className={idx === photo ? "active" : ""}
                onClick={() => setPhoto(idx)}
                aria-label={`Jump to photo ${idx + 1}`}
              >
                <Image
                  src={resolveSrc(src)}
                  alt={`Thumbnail ${idx + 1}`}
                  fill
                  unoptimized
                  sizes="80px"
                  onError={() => markBroken(src)}
                />
              </button>
            ))}
          </div>
        )}
        <div className="detail-photo-controls">
          <button
            type="button"
            aria-label="Previous photo"
            onClick={() => movePhoto(-1)}
            disabled={photos.length < 2}
          >
            <ChevronLeft size={23} />
          </button>
          <p>Use arrows or thumbnails to browse</p>
          <button
            type="button"
            aria-label="Next photo"
            onClick={() => movePhoto(1)}
            disabled={photos.length < 2}
          >
            <ChevronRight size={23} />
          </button>
        </div>
      </dialog>

      <dialog ref={tour} className="detail-tour-dialog" aria-labelledby="tour-title">
        <button
          type="button"
          className="detail-dialog-close"
          aria-label="Close tour request"
          onClick={() => tour.current?.close()}
        >
          <X size={21} />
        </button>
        <CalendarDays size={32} />
        <h2 id="tour-title">Schedule a property tour</h2>
        <p>
          Send a tour request for <strong>{property.title}</strong>. The landlord will review it;
          this does not confirm a date or time.
        </p>
        <button
          type="button"
          className="detail-rent-button"
          disabled={tourLoading}
          onClick={requestTour}
        >
          {tourLoading ? "Sending request..." : "Send tour request"}
          <ArrowUpRight size={18} />
        </button>
      </dialog>
    </div>
  );
}
