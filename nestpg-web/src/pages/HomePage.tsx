"use client"

import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  BatteryCharging,
  Building2,
  Car,
  Camera,
  MapPin,
  MessageCircle,
  Search,
  ShieldCheck,
  Snowflake,
  Sparkles,
  Users,
  UtensilsCrossed,
  Wallet,
  WashingMachine,
  Wifi,
} from 'lucide-react'

import { CustomDropdown } from '@/components/ui/CustomDropdown'
import { ListingCard } from '@/components/ui/ListingCard'
import { fetchLiveListings } from '@/api/listings-api'
import { areaGradientClass, neighborhoodMeta } from '@/lib/mock-data'
import { inr } from '@/helpers/format'
import sectionVisual from '@/assets/section2.png'
import type { Listing } from '@/lib/types'
import { NumberTicker } from '@/registry/magicui/number-ticker'

export function HomePage() {
  const [listings, setListings] = useState<Listing[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [area, setArea] = useState('')
  const [gender, setGender] = useState('')
  const [newsHeadlines, setNewsHeadlines] = useState<Array<{ title?: string; url?: string; socialimage?: string }>>([])

  useEffect(() => {
    fetchLiveListings()
      .then((items) => {
        setListings(items)
        setLoadError('')
      })
      .catch((error) => {
        setLoadError(error instanceof Error ? error.message : 'Unable to load listings')
      })
      .finally(() => setIsLoading(false))
  }, [])

  useEffect(() => {
    const apiBase = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:4000/api/v1'
    fetch(`${apiBase}/news`, { headers: { Accept: 'application/json' } })
      .then((response) => response.ok ? response.json() : Promise.reject(new Error('News unavailable')))
      .then((data: { articles?: Array<{ title?: string; url?: string; socialimage?: string }> }) => setNewsHeadlines((data.articles ?? []).filter((article) => article.title && article.url).slice(0, 10)))
      .catch(() => setNewsHeadlines([]))
  }, [])

  const popular = useMemo(() => listings.slice(0, 4), [listings])
  const areas = useMemo(
    () => Array.from(new Set(listings.map((item) => item.area))).sort((a, b) => a.localeCompare(b)),
    [listings],
  )

  const areaStats = useMemo(() => {
    const stats = new Map<string, { count: number; startAt: number }>()
    for (const listing of listings) {
      const current = stats.get(listing.area)
      if (!current) {
        stats.set(listing.area, { count: 1, startAt: listing.baseRent })
      } else {
        stats.set(listing.area, {
          count: current.count + 1,
          startAt: Math.min(current.startAt, listing.baseRent),
        })
      }
    }
    return stats
  }, [listings])

  const areaPreviewImage = useMemo(() => {
    const preview = new Map<string, string>()
    for (const listing of listings) {
      if (preview.has(listing.area)) {
        continue
      }
      const firstPhoto = listing.photos[0]
      if (firstPhoto) {
        preview.set(listing.area, firstPhoto)
      }
    }
    return preview
  }, [listings])

  const homeStats = useMemo(() => {
    const verifiedCount = listings.length
    const areaCount = areas.length

    const ratedListings = listings.filter((item) => Number.isFinite(item.rating) && item.rating > 0)
    const totalReviews = ratedListings.reduce((sum, item) => sum + Math.max(item.reviewCount, 0), 0)

    const averageRatingRaw =
      totalReviews > 0
        ? ratedListings.reduce((sum, item) => sum + item.rating * Math.max(item.reviewCount, 0), 0) / totalReviews
        : ratedListings.length > 0
          ? ratedListings.reduce((sum, item) => sum + item.rating, 0) / ratedListings.length
          : 0

    return {
      verifiedCount,
      areaCount,
      averageRating: Number(averageRatingRaw.toFixed(1)),
    }
  }, [areas.length, listings])

  const searchParams = new URLSearchParams()
  if (area) {
    searchParams.set('area', area)
  }
  if (gender) {
    searchParams.set('gender', gender)
  }
  const searchHref = `/listings${searchParams.size ? `?${searchParams.toString()}` : ''}`

  const amenities = [
    { label: 'Wi-Fi', icon: Wifi },
    { label: 'Food included', icon: UtensilsCrossed },
    { label: 'AC / Non-AC', icon: Snowflake },
    { label: 'Washing machine', icon: WashingMachine },
    { label: 'Housekeeping', icon: Sparkles },
    { label: 'Power backup', icon: BatteryCharging },
    { label: 'CCTV security', icon: Camera },
    { label: 'Parking', icon: Car },
  ]
  const heroHighlights = [
    { title: 'Verified PGs', subtitle: 'Genuine listings only', icon: ShieldCheck },
    { title: 'Real Photos', subtitle: "See what you'll get", icon: Camera },
    { title: 'Transparent Pricing', subtitle: 'No hidden charges', icon: Wallet },
    { title: 'Quick Support', subtitle: "We're here to help", icon: MessageCircle },
  ]

  return (
    <div className="home-page">
      <section className="hero-block">
        <div className="app-wrap home-wrap hero-grid">
          <div className="hero-copy">
            <p className="eyebrow hero-anim hero-anim-eyebrow">PGINN Editorial Collection</p>
            <h1 className="hero-anim hero-anim-title">
              Find a place
              <br />
              worth calling home.
            </h1>
            <p className="hero-anim hero-anim-subtext">
              Verified PGs across Bangalore, with real photographs, transparent pricing, and people you can
              actually call.
            </p>

            <div className="glass-search hero-anim hero-anim-search" role="search" aria-label="Search PGs">
              <div className="search-field">
                <MapPin size={16} />
                <CustomDropdown
                  className="search-dropdown"
                  ariaLabel="Area"
                  searchable
                  searchPlaceholder="Search area..."
                  minSearchOptions={1}
                  value={area}
                  onChange={setArea}
                  placeholder="Where in Bangalore?"
                  options={[
                    { label: 'Where in Bangalore?', value: '' },
                    ...areas.map((areaOption) => ({ label: areaOption, value: areaOption })),
                  ]}
                />
              </div>
              <div className="search-field">
                <Users size={16} />
                <CustomDropdown
                  className="search-dropdown"
                  ariaLabel="Gender"
                  value={gender}
                  onChange={setGender}
                  placeholder="Who's staying?"
                  options={[
                    { label: "Who's staying?", value: '' },
                    { label: 'Men', value: 'Men' },
                    { label: 'Women', value: 'Women' },
                    { label: 'Co-Living', value: 'Co-Living' },
                  ]}
                />
              </div>
              <Link to={searchHref} className="btn btn-brand search-btn">
                <Search size={16} />
                Search
              </Link>
            </div>
          </div>

          <div className="hero-photo-wrap">
            <div className="hero-photo" aria-hidden="true" />
          </div>
        </div>

        <div className="app-wrap home-wrap hero-highlights" aria-label="Home hero highlights">
          {heroHighlights.map(({ title, subtitle, icon: Icon }) => (
            <article key={title} className="hero-highlight-item">
              <span className="hero-highlight-icon" aria-hidden="true">
                <Icon size={28} />
              </span>
              <div>
                <h3>{title}</h3>
                <p>{subtitle}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="app-wrap home-wrap page-section">
        <h2 className="home-section-heading">Where do you want to <em>live</em>?</h2>
        <p className="section-sub">Explore Bangalore's most connected neighbourhoods.</p>
        {loadError ? <p className="section-sub">{loadError}</p> : null}
        <div className="areas-grid">
          {areas.map((areaName, idx) => {
            const key = areaName.toLowerCase().replace(/\s+/g, '-')
            const count = areaStats.get(areaName)?.count ?? 0
            const startAt = neighborhoodMeta[key]?.startAt ?? areaStats.get(areaName)?.startAt ?? 8000
            const variant = idx === 0 || idx === 1 ? 'area-card area-card-large' : 'area-card'
            const preview = areaPreviewImage.get(areaName)
            return (
              <Link key={areaName} to={`/listings?area=${encodeURIComponent(areaName)}`} className={variant}>
                <div
                  className={`area-thumb ${areaGradientClass[key]}`}
                  style={preview ? { backgroundImage: `url(${preview})` } : undefined}
                  aria-hidden="true"
                />
                <span className="area-verified-badge">
                  <ShieldCheck size={12} aria-hidden="true" />
                  Verified by PGINN
                </span>
                <div className="area-content">
                  <strong>{areaName}</strong>
                  <span>{String(count).padStart(2, '0')} verified PGs</span>
                  <small>{`Starts ${inr(startAt)}`}</small>
                </div>
                <span className="area-action" aria-hidden="true">
                  →
                </span>
              </Link>
            )
          })}
        </div>
      </section>

      <section className="app-wrap home-wrap page-section">
        <h2 className="home-section-heading">Popular this <em>week</em></h2>
        <p className="section-sub">Curated stays with transparent rent and direct owner contact.</p>
        {isLoading ? (
          <p className="section-sub">Loading listings...</p>
        ) : (
          <div className="listing-grid">
            {popular.map((listing) => (
              <ListingCard key={listing.id} listing={listing} withGlare />
            ))}
          </div>
        )}
      </section>

      <section className="app-wrap home-wrap page-section amenities-showcase" aria-labelledby="great-stay-title">
        <div className="amenities-head">
          <h2 id="great-stay-title" className="home-section-heading">
            What makes a great <em>stay</em>?
          </h2>
          <p className="section-sub">The essentials that turn a room into a reliable everyday home.</p>
        </div>

        <div className="amenities-grid" role="list" aria-label="Important amenities">
          {amenities.map(({ label, icon: Icon }) => (
            <article key={label} className="amenity-card" role="listitem">
              <span className="amenity-icon" aria-hidden="true">
                <Icon size={18} />
              </span>
              <p>{label}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="app-wrap home-wrap page-section why-og-section">
        <p className="eyebrow"><em>WHY PGINN?</em></p>
        <h2 className="home-section-heading">
          More than just a <em>stay</em>.
        </h2>
        <p className="section-sub why-og-sub">A simpler, safer and smarter way to find your next home in Bangalore.</p>

        <div className="why-og-grid">
          <div className="why-og-visual-wrap">
            <img src={sectionVisual} alt="Resident exploring Bangalore with PGINN highlights" className="why-og-visual" loading="lazy" />

            <div className="why-og-float-card top-left">
              <span className="why-og-float-icon"><Building2 size={24} /></span>
              <div>
                <strong>23K+</strong>
                <small>Verified PGs</small>
              </div>
            </div>

            <div className="why-og-float-card top-right">
              <span className="why-og-float-icon"><MapPin size={24} /></span>
              <div>
                <strong>350+</strong>
                <small>Areas in Bangalore</small>
              </div>
            </div>

            <div className="why-og-float-card bottom-left">
              <span className="why-og-float-icon"><Users size={24} /></span>
              <div>
                <strong>100K+</strong>
                <small>Happy Residents</small>
              </div>
            </div>
          </div>

          <div className="why-og-points">
            <article>
              <span className="why-og-point-icon"><Building2 size={24} /></span>
              <div>
                <h3>Wide Choice</h3>
                <p>Explore 23K+ verified PGs across 350+ areas in Bangalore. Find the right stay that fits your lifestyle and budget.</p>
              </div>
            </article>

            <article>
              <span className="why-og-point-icon"><Wallet size={24} /></span>
              <div>
                <h3>Transparent Pricing</h3>
                <p>See the actual rent, amenities and charges upfront. No brokerage, no hidden costs.</p>
              </div>
            </article>

            <article>
              <span className="why-og-point-icon"><ShieldCheck size={24} /></span>
              <div>
                <h3>Safe & Secure</h3>
                <p>Verified properties with proper documentation and round-the-clock security for a worry-free stay.</p>
              </div>
            </article>

            <article>
              <span className="why-og-point-icon"><MessageCircle size={24} /></span>
              <div>
                <h3>Direct Communication</h3>
                <p>Talk directly to owners and managers. No middlemen, no unnecessary delays.</p>
              </div>
            </article>
          </div>
        </div>
      </section>

      <section className="app-wrap home-wrap page-section trust-block" id="about">
        <p className="trust-headline">REAL HOMES. REAL PEOPLE. NO SURPRISES.</p>
        <div className="trust-columns">
          <article>
            <h3>VERIFIED</h3>
            <p>Every property is reviewed before appearing.</p>
          </article>
          <article>
            <h3>TRANSPARENT</h3>
            <p>See the actual rent and key details upfront.</p>
          </article>
          <article>
            <h3>DIRECT</h3>
            <p>Talk directly to owners and managers.</p>
          </article>
        </div>
      </section>

      <section className="app-wrap home-wrap page-section home-news-preview">
        <div className="home-news-heading"><div><p className="eyebrow"><em>THE CITY EDITION</em></p><h2 className="home-section-heading">Bangalore <em>Bulletin</em></h2><p className="section-sub">The latest available headlines from around your city.</p></div></div>
        {newsHeadlines.length ? <><div className="home-news-track" aria-label="Latest Bangalore news headlines">{newsHeadlines.map((article, index) => {
          let imageUrl: string | undefined
          try {
            const parsed = new URL(article.socialimage || '')
            if (parsed.protocol === 'https:' || parsed.protocol === 'http:') imageUrl = parsed.toString()
          } catch { /* GDELT image is optional. */ }
          return <a className="home-news-card" key={article.url} href={article.url} target="_blank" rel="noopener noreferrer">
            {imageUrl ? <img className="home-news-image" src={imageUrl} alt="" loading="lazy" onError={(event) => { const fallback = document.createElement('div'); fallback.className = 'home-news-image-fallback'; fallback.textContent = 'Bangalore Bulletin'; event.currentTarget.replaceWith(fallback) }} /> : <div className="home-news-image-fallback">Bangalore Bulletin</div>}
            <div className="home-news-card-copy"><span className="home-news-index">{String(index + 1).padStart(2, '0')}</span><span className="home-news-title">{article.title}</span><span className="home-news-open" aria-hidden="true">↗</span></div>
          </a>
        })}</div><div className="home-news-footer"><span>Scroll to browse the latest stories</span><Link to="/news" className="home-news-more">+ More <span aria-hidden="true">→</span></Link></div></> : <p className="home-news-empty">Explore city headlines and neighbourhood updates.</p>}
      </section>

      <section className="app-wrap home-wrap page-section editorial-stats">
        <div>
          <strong>
            <NumberTicker value={homeStats.verifiedCount} />
          </strong>
          <span>VERIFIED PGs</span>
        </div>
        <div>
          <strong>
            <NumberTicker value={homeStats.areaCount} />
          </strong>
          <span>BANGALORE AREAS</span>
        </div>
        <div>
          <strong>
            <NumberTicker value={homeStats.averageRating} decimalPlaces={1} suffix="/5" />
          </strong>
          <span>AVERAGE RATING</span>
        </div>
      </section>
    </div>
  )
}
