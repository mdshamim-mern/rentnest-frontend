"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Building2,
  KeyRound,
  ArrowUpRight,
  MapPin,
  TrendingUp,
} from "lucide-react";
import { axiosInstance } from "@/lib/api/axiosInstance";
import { Property, Category } from "@/types";
import PropertyCard from "@/components/properties/PropertyCard";
import PropertySkeleton from "@/components/properties/PropertySkeleton";

interface HomeSectionsProps {
  initialProperties?: Property[];
  initialCategories?: Category[];
  hasInitialData?: boolean;
}

const KNOWN_AREAS = [
  "Gulshan",
  "Banani",
  "Dhanmondi",
  "Uttara",
  "Mirpur",
  "Bashundhara",
  "Mohammadpur",
  "Baridhara",
  "Badda",
  "Merul",
  "Rampura",
  "Khilgaon",
  "Niketan",
  "Lalmatia",
  "Tejgaon",
  "Farmgate",
  "Motijheel",
  "Mohakhali",
  "Purbachal",
  "Wari",
  "Shyamoli",
  "Agargaon",
  "Malibagh",
  "Moghbazar",
  "Kalabagan",
  "Aftabnagar",
  "Banasree",
];

function extractNeighborhood(location: string): string {
  const lower = location.toLowerCase();
  const matched = KNOWN_AREAS.find((area) => lower.includes(area.toLowerCase()));
  if (matched) return matched;

  const parts = location
    .split(",")
    .map((p) => p.trim())
    .filter((p) => p && !/^dhaka$/i.test(p) && !/^bangladesh$/i.test(p));

  return parts[parts.length - 1] || location.trim();
}

export default function HomeSections({
  initialProperties = [],
  initialCategories = [],
  hasInitialData = false,
}: HomeSectionsProps) {
  const [homes, setHomes] = useState<Property[]>(initialProperties);
  const [categories, setCategories] = useState<Category[]>(initialCategories);
  const [state, setState] = useState<"loading" | "ready" | "error">(
    hasInitialData ? "ready" : "loading"
  );
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    if (hasInitialData && retry === 0) return;

    const abort = new AbortController();
    Promise.all([
      axiosInstance.get("/properties", { signal: abort.signal }),
      axiosInstance.get("/categories", { signal: abort.signal }),
    ])
      .then(([propRes, catRes]) => {
        setHomes(propRes.data.data || []);
        setCategories(catRes.data.data || []);
        setState("ready");
      })
      .catch(() => {
        if (!abort.signal.aborted) setState("error");
      });

    return () => abort.abort();
  }, [hasInitialData, retry]);

  const errorBanner = (
    <div className="home-data-message" role="alert">
      Listings are temporarily unavailable.{" "}
      <button
        type="button"
        onClick={() => {
          setState("loading");
          setRetry((n) => n + 1);
        }}
      >
        Try again
      </button>
    </div>
  );

  const areas = new Set(homes.map((p) => extractNeighborhood(p.location).toLowerCase())).size;
  const owners = new Set(homes.map((p) => p.landlordId).filter(Boolean)).size;
  const avgRent = homes.length
    ? Math.round(homes.reduce((sum, p) => sum + Number(p.price || 0), 0) / homes.length)
    : 0;

  const latestHomes = [...homes]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 4);

  return (
    <>
      <section className="site-width section-space home-extra" aria-labelledby="latest-homes">
        <div className="section-heading">
          <div>
            <span className="eyebrow">FRESH POSSIBILITIES</span>
            <h2 id="latest-homes">Latest verified properties</h2>
          </div>
          <Link className="text-link" href="/properties">
            Explore all homes <ArrowUpRight size={20} />
          </Link>
        </div>
        {state === "loading" ? (
          <PropertySkeleton count={4} />
        ) : state === "error" ? (
          errorBanner
        ) : latestHomes.length ? (
          <div className="property-results-grid">
            {latestHomes.map((p) => (
              <PropertyCard key={p.id} property={p} />
            ))}
          </div>
        ) : (
          <p>No homes are listed yet. Check back soon.</p>
        )}
      </section>

      <section className="site-width section-space home-extra" aria-labelledby="live-catalog">
        <div className="live-stats-shell">
          <div className="live-stats-head">
            <span className="eyebrow">LIVE MARKETPLACE SNAPSHOT</span>
            <h2 id="live-catalog">Real numbers from our active catalog.</h2>
          </div>
          {state === "error" ? (
            errorBanner
          ) : (
            <div className="live-stats-grid">
              {[
                {
                  label: "Verified listings",
                  value: state === "loading" ? "…" : homes.length.toLocaleString(),
                  Icon: Building2,
                },
                {
                  label: "Dhaka areas covered",
                  value: state === "loading" ? "…" : areas.toLocaleString(),
                  Icon: MapPin,
                },
                {
                  label: "Active landlords",
                  value: state === "loading" ? "…" : owners.toLocaleString(),
                  Icon: KeyRound,
                },
                {
                  label: "Avg. monthly rent",
                  value: state === "loading" ? "…" : `$${avgRent.toLocaleString()}`,
                  Icon: TrendingUp,
                },
              ].map(({ label, value, Icon }) => (
                <div className="live-stat-tile" key={label}>
                  <span className="live-stat-icon">
                    <Icon size={20} />
                  </span>
                  <div>
                    <strong>{value}</strong>
                    <span>{label}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="site-width section-space home-extra" aria-labelledby="home-categories">
        <span className="eyebrow">BROWSE BY TYPE</span>
        <h2 id="home-categories">Start with your kind of space.</h2>
        <p className="section-description">
          Jump straight into active categories available right now.
        </p>
        {state === "error" ? (
          errorBanner
        ) : (
          <div className="home-category-grid">
            {state === "loading" ? (
              <p role="status">Loading categories…</p>
            ) : categories.length ? (
              categories.map((c) => (
                <Link
                  className="glass home-category"
                  key={c.id}
                  href={`/properties?categoryId=${encodeURIComponent(c.id)}`}
                >
                  <span className="category-icon-box">
                    <Building2 size={22} />
                  </span>
                  <strong>{c.name}</strong>
                  <ArrowUpRight size={19} />
                </Link>
              ))
            ) : (
              <p>Categories will appear as the catalog grows.</p>
            )}
          </div>
        )}
      </section>

      <section className="site-width section-space home-extra" aria-labelledby="home-faq">
        <span className="eyebrow">FREQUENTLY ASKED QUESTIONS</span>
        <h2 id="home-faq">Questions, answered.</h2>
        <div className="home-faq">
          {[
            {
              q: "Can I browse without an account?",
              a: "Yes. Property listings, photos, and neighborhood details are public. Sign in with a tenant account to submit rental or tour requests.",
            },
            {
              q: "Does a tour request confirm a visit?",
              a: "It sends your visit request directly to the landlord. Confirm the exact date, time, and address with them before visiting.",
            },
            {
              q: "Where can I find homes I saved?",
              a: "Tap the heart icon on any listing. Saved homes are stored on your device and accessible anytime from the Saved tab or tenant dashboard.",
            },
            {
              q: "How do rental payments work?",
              a: "Once a landlord approves your rental request, complete your payment securely via Stripe from your tenant dashboard.",
            },
          ].map(({ q, a }) => (
            <details className="glass" key={q}>
              <summary>{q}</summary>
              <p>{a}</p>
            </details>
          ))}
        </div>
        <Link className="text-link" href="/contact">
          Still have a question? Contact us <ArrowUpRight size={18} />
        </Link>
      </section>
    </>
  );
}
