import HomeSections from "@/components/shared/HomeSections";
import Link from "next/link";
import {
  ArrowUpRight,
  Search,
  MapPin,
  ShieldCheck,
  KeyRound,
  SlidersHorizontal,
  ArrowRight,
  Building2,
  Wallet,
  CheckCircle2,
} from "lucide-react";
import { Property, Category } from "@/types";

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL ||
  process.env.NEXT_PUBLIC_API_BASE_URL ||
  "https://rentnest-backend-iota.vercel.app/api";

const neighborhoods = [
  {
    name: "Gulshan",
    tag: "Diplomatic & Lakefront",
    detail: "Spacious residences with serene lake views",
    image: "photo-1600607687920-4e2a09cf159d",
  },
  {
    name: "Dhanmondi",
    tag: "Central & Vibrant",
    detail: "Tree-lined avenues & classic family living",
    image: "photo-1600566753190-17f0baa2a6c3",
  },
  {
    name: "Banani",
    tag: "Modern Urban Hub",
    detail: "Walkable cafes, offices & contemporary flats",
    image: "photo-1600210492486-724fe5c67fb0",
  },
  {
    name: "Uttara",
    tag: "Planned & Peaceful",
    detail: "Wide sectors, parks & modern duplex homes",
    image: "photo-1600585154340-be6161a56a0c",
  },
];

async function getHomeCatalog() {
  try {
    const [propRes, catRes] = await Promise.all([
      fetch(`${API_BASE}/properties`, { next: { revalidate: 60 } }),
      fetch(`${API_BASE}/categories`, { next: { revalidate: 300 } }),
    ]);

    const propJson = propRes.ok ? await propRes.json() : null;
    const catJson = catRes.ok ? await catRes.json() : null;

    return {
      properties: (propJson?.success ? propJson.data : []) as Property[],
      categories: (catJson?.success ? catJson.data : []) as Category[],
      hasInitialData: Boolean(propJson?.success),
    };
  } catch {
    return {
      properties: [] as Property[],
      categories: [] as Category[],
      hasInitialData: false,
    };
  }
}

export default async function HomePage() {
  const { properties, categories, hasInitialData } = await getHomeCatalog();

  return (
    <div className="home-page">
      <section className="hero-shell site-width">
        <div className="hero-copy">
          <span className="eyebrow">
            <span className="status-dot" /> VERIFIED RENTAL MARKETPLACE
          </span>
          <h1>
            Great spaces.
            <br />
            Fresh starts.
            <br />
            <span>A place for you.</span>
          </h1>
          <p>
            From your first city apartment to a spacious family home—explore verified
            listings with transparent pricing and direct landlord tours.
          </p>
          <div className="hero-actions">
            <Link className="primary-link" href="/properties">
              Explore homes <ArrowUpRight size={19} />
            </Link>
            <Link className="text-link" href="/about">
              Meet RentNest <ArrowRight size={17} />
            </Link>
          </div>
          <div className="hero-trust-pills" aria-label="Platform highlights">
            <span>
              <CheckCircle2 size={15} /> Verified Landlords
            </span>
            <span>
              <CheckCircle2 size={15} /> Zero Hidden Fees
            </span>
            <span>
              <CheckCircle2 size={15} /> Instant Tour Requests
            </span>
          </div>
          <div className="hero-note">
            <ShieldCheck size={20} />
            <span>
              Your search, simplified.
              <br />
              <strong>One trusted place to find your next home.</strong>
            </span>
          </div>
        </div>

        <div className="hero-visual">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1400&q=85"
            alt="Bright contemporary living room with natural textures and generous windows"
            fetchPriority="high"
          />
          <div className="hero-image-label">
            <span className="status-dot" /> CURATED LIVING SPACES
          </div>
          <Link href="/properties" className="hero-floating glass">
            <span className="icon-tile">
              <KeyRound size={23} />
            </span>
            <div>
              <strong>
                {properties.length > 0
                  ? `${properties.length} Verified Homes Ready`
                  : "Your next chapter starts here"}
              </strong>
              <p>Browse apartments, flats &amp; duplexes</p>
            </div>
            <ArrowUpRight size={22} />
          </Link>
          <div className="image-caption">Thoughtful spaces. Everyday comfort.</div>
        </div>
      </section>

      <form action="/properties" className="home-search glass site-width">
        <label>
          <span>LOCATION</span>
          <div>
            <MapPin size={19} />
            <input
              name="location"
              placeholder="Gulshan, Dhanmondi, Banani..."
              aria-label="City or neighborhood"
            />
          </div>
        </label>
        <label>
          <span>PROPERTY TYPE</span>
          <div>
            <Building2 size={19} />
            <select name="type" aria-label="Property type">
              <option value="all">All property types</option>
              {["Apartment", "Flat", "Duplex", "Studio", "Villa", "Penthouse"].map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>
        </label>
        <label>
          <span>MAX BUDGET</span>
          <div>
            <Wallet size={19} />
            <select name="maxPrice" aria-label="Maximum monthly budget">
              <option value="">Any budget</option>
              <option value="500">Up to $500 / mo</option>
              <option value="1000">Up to $1,000 / mo</option>
              <option value="2000">Up to $2,000 / mo</option>
              <option value="5000">Up to $5,000 / mo</option>
            </select>
          </div>
        </label>
        <button className="primary-link" type="submit">
          <Search size={19} /> Search homes
        </button>
      </form>

      <section className="site-width section-space">
        <div className="section-heading">
          <div>
            <span className="eyebrow">FIND YOUR NEIGHBORHOOD</span>
            <h2>A location you&apos;ll love.</h2>
            <p className="section-description">
              Explore sought-after residential neighborhoods with verified apartments and
              family homes.
            </p>
          </div>
          <Link className="text-link" href="/properties">
            Explore all properties <ArrowUpRight size={19} />
          </Link>
        </div>
        <div className="neighborhood-grid">
          {neighborhoods.map((place) => (
            <Link
              href={`/properties?location=${encodeURIComponent(place.name)}`}
              className="neighborhood-card"
              key={place.name}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={`https://images.unsplash.com/${place.image}?auto=format&fit=crop&w=800&q=80`}
                alt={`${place.name} residential neighborhood`}
                loading="lazy"
              />
              <span className="neighborhood-tag">{place.tag}</span>
              <div>
                <span>
                  <h3>{place.name}</h3>
                  <p>{place.detail}</p>
                </span>
                <span className="circle-arrow">
                  <ArrowUpRight size={20} />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="site-width section-space steps-section">
        <div>
          <span className="eyebrow">LESS SEARCHING. MORE LIVING.</span>
          <h2>
            A better move,
            <br />
            from the very start.
          </h2>
          <p className="section-description">
            The details matter. We bring your home search, landlord tours, and rental
            requests together in one workspace.
          </p>
          <Link className="text-link" href="/help">
            How it works <ArrowRight size={18} />
          </Link>
        </div>
        <div className="steps-list">
          {[
            {
              icon: SlidersHorizontal,
              title: "Find your fit",
              text: "Filter by neighborhood, monthly budget, and the amenities that matter most.",
            },
            {
              icon: Building2,
              title: "Take a closer look",
              text: "Inspect full photo galleries, floor specs, and request an in-person tour.",
            },
            {
              icon: KeyRound,
              title: "Start your next chapter",
              text: "Submit a rental request and track approvals and payments from your dashboard.",
            },
          ].map((item, i) => (
            <div key={item.title} className="step-row">
              <span className="step-number">0{i + 1}</span>
              <item.icon size={24} />
              <div>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <HomeSections
        initialProperties={properties}
        initialCategories={categories}
        hasInitialData={hasInitialData}
      />

      <section className="site-width cta-panel">
        <div>
          <span className="eyebrow">A GREAT SPACE DESERVES A GREAT TENANT</span>
          <h2>
            Your property.
            <br />
            Someone&apos;s next home.
          </h2>
          <p>
            Publish your listing on RentNest with high-resolution photos and manage tenant
            requests effortlessly.
          </p>
        </div>
        <Link
          href="/login?redirect=/dashboard/landlord/properties/new"
          className="primary-link light-link"
        >
          List your property <ArrowUpRight size={20} />
        </Link>
      </section>
    </div>
  );
}
