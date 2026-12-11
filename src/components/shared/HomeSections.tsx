"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Building2,
  KeyRound,
  ShieldCheck,
  ArrowUpRight,
  MapPin,
  Wallet,
  ClipboardCheck,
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

  const places = new Set(homes.map((p) => p.location.trim().toLowerCase())).size;
  const owners = new Set(homes.map((p) => p.landlordId).filter(Boolean)).size;
  const latestHomes = [...homes]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 4);

  return (
    <>
      <section className="site-width section-space home-extra" aria-labelledby="latest-homes">
        <div className="section-heading">
          <div>
            <span className="eyebrow">FRESH POSSIBILITIES</span>
            <h2 id="latest-homes">The latest places to call home.</h2>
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

      <section className="site-width section-space home-extra" aria-labelledby="home-categories">
        <span className="eyebrow">ROOM FOR YOUR LIFESTYLE</span>
        <h2 id="home-categories">Start with your kind of space.</h2>
        <p className="section-description">
          Browse verified property categories currently available on RentNest.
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

      <section className="site-width section-space home-extra" aria-labelledby="live-catalog">
        <span className="eyebrow">THE COMMUNITY TODAY</span>
        <h2 id="live-catalog">A live look at RentNest.</h2>
        <p className="section-description">
          Real-time figures from our active public rental catalog.
        </p>
        {state === "error" ? (
          errorBanner
        ) : (
          <div className="home-info-grid">
            {[
              { label: "Verified listings", value: homes.length, Icon: Building2 },
              { label: "Active neighborhoods", value: places, Icon: MapPin },
              { label: "Registered landlords", value: owners, Icon: KeyRound },
            ].map(({ label, value, Icon }) => (
              <div className="glass home-info-card catalog-stat-card" key={label}>
                <Icon size={28} />
                <strong className="home-stat">
                  {state === "loading" ? "…" : value.toLocaleString()}
                </strong>
                <span>{label}</span>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="site-width section-space home-extra" aria-labelledby="tenant-guide">
        <span className="eyebrow">YOUR FIRST MOVE</span>
        <h2 id="tenant-guide">A practical guide for renters.</h2>
        <div className="home-info-grid">
          {[
            {
              title: "Set your complete budget",
              text: "Compare monthly rent, service charges, and deposit terms upfront with the landlord.",
              Icon: Wallet,
            },
            {
              title: "Visit before deciding",
              text: "Request an in-person tour to inspect natural light, utilities, and neighborhood access.",
              Icon: MapPin,
            },
            {
              title: "Keep every detail clear",
              text: "Track your rental request, lease dates, and payments from one personal dashboard.",
              Icon: ClipboardCheck,
            },
          ].map(({ title, text, Icon }) => (
            <article key={title} className="glass home-info-card">
              <Icon size={28} />
              <h3>{title}</h3>
              <p>{text}</p>
            </article>
          ))}
        </div>
        <Link className="text-link" href="/help">
          Read the help center <ArrowUpRight size={18} />
        </Link>
      </section>

      <section className="site-width section-space home-extra" aria-labelledby="landlord-tools">
        <span className="eyebrow">MORE CLARITY. LESS ADMIN.</span>
        <h2 id="landlord-tools">Your property, thoughtfully managed.</h2>
        <div className="home-info-grid">
          {[
            {
              title: "Tell the full story",
              text: "Showcase high-resolution photos, amenities, and exact map pins renters trust.",
              Icon: Building2,
            },
            {
              title: "Review incoming interest",
              text: "Manage tour schedules and rental applications directly from your landlord workspace.",
              Icon: ClipboardCheck,
            },
            {
              title: "Keep your profile verified",
              text: "Maintain accurate contact details so serious tenants can reach you seamlessly.",
              Icon: ShieldCheck,
            },
          ].map(({ title, text, Icon }) => (
            <article key={title} className="glass home-info-card">
              <Icon size={28} />
              <h3>{title}</h3>
              <p>{text}</p>
            </article>
          ))}
        </div>
        <Link className="text-link" href="/register">
          Create a landlord account <ArrowUpRight size={18} />
        </Link>
      </section>

      <section className="site-width section-space home-extra" aria-labelledby="home-faq">
        <span className="eyebrow">A LITTLE HELP BEFORE YOU START</span>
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
