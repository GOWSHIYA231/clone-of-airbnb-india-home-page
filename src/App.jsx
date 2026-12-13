import { Minus, Plus, Search, Star, X } from 'lucide-react'
import { useCallback, useMemo, useState } from 'react'
import CategoryBar from './components/CategoryBar'
import FiltersModal from './components/FiltersModal'
import Footer from './components/Footer'
import Header from './components/Header'
import ListingGrid from './components/ListingGrid'
import MobileNav from './components/MobileNav'
import { listings as allListings } from './data/listings'

const initialGuests = {
  adults: 0,
  children: 0,
  infants: 0,
  pets: 0,
}

const initialFilters = {
  maxPrice: 20000,
  propertyType: 'All',
  amenities: [],
  guestFavouriteOnly: false,
}

export default function App() {
  const [activeTab, setActiveTab] = useState('Stays')
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [likedIds, setLikedIds] = useState([])
  const [locationQuery, setLocationQuery] = useState('')
  const [checkIn, setCheckIn] = useState('')
  const [checkOut, setCheckOut] = useState('')
  const [guests, setGuests] = useState(initialGuests)
  const [filters, setFilters] = useState(initialFilters)
  const [isFiltersOpen, setIsFiltersOpen] = useState(false)
  const [isMobileSearchOpen, setIsMobileSearchOpen] = useState(false)
  const [mobileNav, setMobileNav] = useState('explore')
  const [selectedListing, setSelectedListing] = useState(null)
  const [infoModal, setInfoModal] = useState(null)

  const handleUpdateGuest = (key, delta) => {
    setGuests((prev) => ({
      ...prev,
      [key]: Math.max(0, prev[key] + delta),
    }))
  }

  const handleToggleLike = (id) => {
    setLikedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    )
  }

  const filterListings = useCallback(
    (customFilters) => {
      const query = locationQuery.trim().toLowerCase()
      const totalGuests = guests.adults + guests.children

      return allListings.filter((item) => {
        if (mobileNav === 'wishlists' && !likedIds.includes(item.id)) {
          return false
        }

        if (
          selectedCategory !== 'All' &&
          item.category !== selectedCategory &&
          !item.categories.includes(selectedCategory)
        ) {
          return false
        }

        if (
          query &&
          !item.location.toLowerCase().includes(query) &&
          !item.description.toLowerCase().includes(query)
        ) {
          return false
        }

        if (totalGuests > 0 && item.maxGuests < totalGuests) {
          return false
        }

        if (item.price > customFilters.maxPrice) {
          return false
        }

        if (
          customFilters.propertyType !== 'All' &&
          item.propertyType !== customFilters.propertyType
        ) {
          return false
        }

        if (
          customFilters.amenities.length > 0 &&
          !customFilters.amenities.every((am) => item.amenities.includes(am))
        ) {
          return false
        }

        if (customFilters.guestFavouriteOnly && !item.guestFavourite) {
          return false
        }

        return true
      })
    },
    [selectedCategory, locationQuery, guests, mobileNav, likedIds],
  )

  const filteredListings = useMemo(
    () => filterListings(filters),
    [filterListings, filters],
  )

  const activeFilterCount =
    (filters.maxPrice < 20000 ? 1 : 0) +
    (filters.propertyType !== 'All' ? 1 : 0) +
    filters.amenities.length +
    (filters.guestFavouriteOnly ? 1 : 0)

  const handleResetAll = () => {
    setSelectedCategory('All')
    setLocationQuery('')
    setCheckIn('')
    setCheckOut('')
    setGuests(initialGuests)
    setFilters(initialFilters)
    setMobileNav('explore')
  }

  const handleProfileAction = (action) => {
    const messages = {
      login: {
        title: 'Log in or sign up',
        body: 'Welcome to Airbnb India. Sign in to save wishlists, message hosts, and manage trips.',
      },
      signup: {
        title: 'Welcome to Airbnb',
        body: 'Create an account to book unique stays and experiences across India.',
      },
      host: {
        title: 'Airbnb your home',
        body: 'List your villa, cabin, or spare room on Airbnb and earn extra income.',
      },
      experience: {
        title: 'Host an experience',
        body: 'Share local culture, food walks, or outdoor adventures with travellers.',
      },
      help: {
        title: 'Help Centre',
        body: 'Need support with a booking or hosting question? 24/7 assistance is available.',
      },
      language: {
        title: 'Language & Currency',
        body: 'Currently viewing Airbnb India in English (IN) with prices in ₹ INR.',
      },
    }
    setInfoModal(messages[action] || null)
  }

  const handleMobileNavSelect = (id) => {
    if (id === 'login') {
      handleProfileAction('login')
      return
    }
    setMobileNav(id)
  }

  const gridTitle =
    mobileNav === 'wishlists'
      ? 'Your Wishlists'
      : activeTab === 'Experiences'
        ? 'Featured stays & local experiences'
        : selectedCategory !== 'All'
          ? `${selectedCategory} stays`
          : null

  return (
    <div className="min-h-screen bg-white font-sans text-neutral-900">
      <Header
        activeTab={activeTab}
        onTabChange={setActiveTab}
        locationQuery={locationQuery}
        onLocationChange={setLocationQuery}
        checkIn={checkIn}
        onCheckInChange={setCheckIn}
        checkOut={checkOut}
        onCheckOutChange={setCheckOut}
        guests={guests}
        onUpdateGuest={handleUpdateGuest}
        onClearGuests={() => setGuests(initialGuests)}
        onResetAll={handleResetAll}
        onOpenFilters={() => setIsFiltersOpen(true)}
        onOpenMobileSearch={() => setIsMobileSearchOpen(true)}
        onProfileAction={handleProfileAction}
      />

      <CategoryBar
        selectedCategory={selectedCategory}
        onSelectCategory={(cat) => {
          setMobileNav('explore')
          setSelectedCategory(cat)
        }}
        onOpenFilters={() => setIsFiltersOpen(true)}
        activeFilterCount={activeFilterCount}
      />

      <main>
        <ListingGrid
          listings={filteredListings}
          likedIds={likedIds}
          onToggleLike={handleToggleLike}
          onSelectListing={setSelectedListing}
          onClearFilters={handleResetAll}
          title={gridTitle}
        />
      </main>

      <Footer />

      <MobileNav
        activeNav={mobileNav}
        onSelectNav={handleMobileNavSelect}
        wishlistCount={likedIds.length}
      />

      {/* Filters Modal */}
      {isFiltersOpen && (
        <FiltersModal
          onClose={() => setIsFiltersOpen(false)}
          filters={filters}
          onApplyFilters={setFilters}
          matchingCountPreview={(draft) => filterListings(draft).length}
        />
      )}

      {/* Mobile Search Sheet */}
      {isMobileSearchOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Search stays"
          className="fixed inset-0 z-50 flex flex-col bg-neutral-100 md:hidden"
        >
          <div className="flex items-center justify-between px-4 py-4">
            <button
              type="button"
              onClick={() => setIsMobileSearchOpen(false)}
              aria-label="Close search"
              className="font-sans flex h-9 w-9 items-center justify-center rounded-full border border-neutral-300 bg-white text-neutral-800 shadow-sm"
            >
              <X className="h-4.5 w-4.5" />
            </button>
            <span className="text-sm font-semibold text-neutral-900">
              Stays
            </span>
            <div className="w-9" />
          </div>

          <div className="flex-1 space-y-4 overflow-y-auto px-4 pb-6">
            <div className="rounded-2xl bg-white p-5 shadow-md">
              <h2 className="text-lg font-bold text-neutral-900">Where to?</h2>
              <div className="mt-3 flex items-center gap-2.5 rounded-xl border border-neutral-300 px-3.5 py-2.5">
                <Search className="h-4 w-4 text-neutral-600" />
                <input
                  type="text"
                  value={locationQuery}
                  onChange={(e) => setLocationQuery(e.target.value)}
                  placeholder="Search destinations (e.g. Goa, Manali)"
                  className="font-sans w-full text-sm text-neutral-900 placeholder:text-neutral-500 focus:outline-none"
                />
              </div>
            </div>

            <div className="rounded-2xl bg-white p-5 shadow-md">
              <h2 className="text-lg font-bold text-neutral-900">Who&apos;s coming?</h2>
              <div className="mt-3 divide-y divide-neutral-200">
                {[
                  { key: 'adults', title: 'Adults', sub: 'Ages 13 or above' },
                  { key: 'children', title: 'Children', sub: 'Ages 2–12' },
                  { key: 'infants', title: 'Infants', sub: 'Under 2' },
                  { key: 'pets', title: 'Pets', sub: 'Service animals' },
                ].map((item) => (
                  <div
                    key={item.key}
                    className="flex items-center justify-between py-3"
                  >
                    <div>
                      <p className="text-sm font-semibold text-neutral-900">
                        {item.title}
                      </p>
                      <p className="text-xs text-neutral-500">{item.sub}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        disabled={guests[item.key] === 0}
                        onClick={() => handleUpdateGuest(item.key, -1)}
                        className={`font-sans flex h-8 w-8 items-center justify-center rounded-full border ${
                          guests[item.key] === 0
                            ? 'border-neutral-200 text-neutral-300'
                            : 'border-neutral-400 text-neutral-700'
                        }`}
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="w-4 text-center text-sm font-medium">
                        {guests[item.key]}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleUpdateGuest(item.key, 1)}
                        className="font-sans flex h-8 w-8 items-center justify-center rounded-full border border-neutral-400 text-neutral-700"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between border-t border-neutral-200 bg-white px-5 py-3.5">
            <button
              type="button"
              onClick={handleResetAll}
              className="font-sans text-sm font-semibold underline"
            >
              Clear all
            </button>
            <button
              type="button"
              onClick={() => setIsMobileSearchOpen(false)}
              className="font-sans flex items-center gap-2 rounded-xl bg-[#FF385C] px-5 py-2.5 text-sm font-semibold text-white"
            >
              <Search className="h-4 w-4" />
              <span>Search</span>
            </button>
          </div>
        </div>
      )}

      {/* Listing Quick Preview Modal */}
      {selectedListing && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setSelectedListing(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[1px]"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-2xl"
          >
            <div className="relative aspect-[16/10] w-full bg-neutral-200">
              <img
                src={selectedListing.images[0]}
                alt={selectedListing.location}
                className="h-full w-full object-cover"
              />
              <button
                type="button"
                onClick={() => setSelectedListing(null)}
                aria-label="Close listing details"
                className="font-sans absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-white/95 text-neutral-900 shadow"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="p-6">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h2 className="text-lg font-bold text-neutral-900">
                    {selectedListing.location}
                  </h2>
                  <p className="text-sm text-neutral-500">
                    {selectedListing.propertyType} · Up to{' '}
                    {selectedListing.maxGuests} guests ·{' '}
                    {selectedListing.bedrooms}{' '}
                    {selectedListing.bedrooms === 1 ? 'bedroom' : 'bedrooms'}
                  </p>
                </div>
                <div className="flex items-center gap-1 text-sm font-semibold">
                  <Star className="h-4 w-4 fill-neutral-900" />
                  <span>{selectedListing.rating.toFixed(2)}</span>
                </div>
              </div>
              <p className="mt-3 text-sm text-neutral-700">
                {selectedListing.description} ({selectedListing.dates})
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                {selectedListing.amenities.map((am) => (
                  <span
                    key={am}
                    className="rounded-full bg-neutral-100 px-3 py-1 text-xs font-medium text-neutral-700"
                  >
                    {am}
                  </span>
                ))}
              </div>
              <div className="mt-6 flex items-center justify-between border-t border-neutral-200 pt-4">
                <p className="text-base">
                  <span className="font-bold">
                    ₹{selectedListing.price.toLocaleString('en-IN')}
                  </span>{' '}
                  <span className="text-sm text-neutral-500">night</span>
                </p>
                <button
                  type="button"
                  onClick={() => setSelectedListing(null)}
                  className="font-sans rounded-xl bg-[#FF385C] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#E00B41] cursor-pointer"
                >
                  Reserve
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Account / Info Modal */}
      {infoModal && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setInfoModal(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[1px]"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-neutral-900">
                {infoModal.title}
              </h2>
              <button
                type="button"
                onClick={() => setInfoModal(null)}
                aria-label="Close modal"
                className="font-sans flex h-8 w-8 items-center justify-center rounded-full text-neutral-600 hover:bg-neutral-100 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-neutral-600">
              {infoModal.body}
            </p>
            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={() => setInfoModal(null)}
                className="font-sans rounded-xl bg-neutral-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-neutral-800 cursor-pointer"
              >
                Got it
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
