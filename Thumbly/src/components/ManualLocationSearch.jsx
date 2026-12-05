import { useState, useEffect, useRef } from 'react';
import { Search, MapPin, Navigation, X, Loader2, ChevronDown } from 'lucide-react';
import { getAllLocations } from '../features/location/location';
import { useStateContext } from '../context/stateContext';
import { useLocationContext } from '../context/locationContext';

export default function ManualLocationSearch({ onUseCurrentLocation }) {
  const { setCurrentLocation } = useStateContext();
  const {setManualLocation} = useLocationContext();
  const [searchTerm, setSearchTerm] = useState('');
  const [locations, setLocations] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const wrapperRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Dropdown 
  useEffect(() => {
    if (!isOpen) return;

    const timer = setTimeout(async () => {
      try {
        setLoading(true);
        // searchTerm
        const res = await getAllLocations({ search: searchTerm.trim(), limit: 15 });
        console.log(res)
        // 
        const list = res?.data?.locations || res?.locations || res?.data || [];
        setLocations(Array.isArray(list) ? list : []);
      } catch (err) {
        console.error('Failed to search locations:', err);
        setLocations([]);
      } finally {
        setLoading(false);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [searchTerm, isOpen]);

  const handleSelect = (loc) => {
    setCurrentLocation(loc._id);
    // demy set ?
    setManualLocation({
      Lat: loc.lat,
      Lon: loc.lng,
      place: loc.place || loc.name,
    })
    setIsOpen(false);
  };

  return (
    <div ref={wrapperRef} className="relative w-full max-w-md">
      {/* Search Input Box */}
      <div className="relative flex items-center">
        <Search className="w-4 h-4 text-white/70 absolute left-4 pointer-events-none" />

        <input
          type="text"
          value={searchTerm}
          onFocus={() => setIsOpen(true)}
          onChange={(e) => {
            setSearchTerm(e.target.value);
            setIsOpen(true);
          }}
          placeholder="Search or select a location..."
          className="w-full pl-5 pr-10 py-3.5 rounded-xl bg-white/10 hover:bg-white/15 focus:bg-white/20 backdrop-blur-md border border-white/25 focus:border-white/50 text-white placeholder:text-white/60 text-sm sm:text-base outline-none transition"
        />

        {/* Right Side Icons: Loading / Clear / Dropdown Arrow */}
        <div className="absolute right-3.5 flex items-center gap-1.5">
          {loading ? (
            <Loader2 className="w-4 h-4 text-white/70 animate-spin" />
          ) : searchTerm ? (
            <button
              type="button"
              onClick={() => {
                setSearchTerm('');
                setIsOpen(true);
              }}
              className="text-white/70 hover:text-white p-0.5 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setIsOpen((prev) => !prev)}
              className="text-white/70 hover:text-white p-0.5 cursor-pointer"
            >
              <ChevronDown
                className={`w-4 h-4 transition-transform duration-200 ${
                  isOpen ? 'rotate-180' : ''
                }`}
              />
            </button>
          )}
        </div>
      </div>

      {/* Searchable Dropdown Menu */}
      {isOpen && (
        <div className="absolute z-50 w-full mt-2 rounded-xl bg-slate-900/95 backdrop-blur-xl border border-white/20 shadow-2xl overflow-hidden text-left">
          {/* Current GPS Location Button (Optional) */}
          {onUseCurrentLocation && (
            <button
              type="button"
              onClick={() => {
                setIsOpen(false);
                onUseCurrentLocation();
              }}
              className="w-full flex items-center gap-3 px-4 py-3 text-sm text-emerald-400 hover:bg-white/10 border-b border-white/10 transition cursor-pointer"
            >
              <Navigation className="w-4 h-4 shrink-0" />
              <span className="font-medium">Use my current GPS location</span>
            </button>
          )}

          {/* Locations List */}
          <div className="sm:max-h-30 max-h-full overflow-y-auto divide-y divide-white/5">
            {loading && locations.length === 0 ? (
              <div className="px-4 py-6 text-center text-sm text-white/60">
                Loading locations...
              </div>
            ) : locations.length > 0 ? (
              locations.map((loc) => (
                <button
                  key={loc._id}
                  type="button"
                  onClick={() => handleSelect(loc)}
                  className="w-full flex items-center gap-3 px-4 py-3 hover:bg-white/10 transition text-left cursor-pointer"
                >
                  <MapPin className="w-6 h-6 text-white/60 mt-0.5 shrink-0" />
                  <div>
                    <p className=" capitalize text-md font-medium text-white/60">
                      {loc.place || loc.name}
                    </p>
                    {/* <p className="text-xs text-white/60">
                      {[loc.district, loc.state].filter(Boolean).join(', ')}
                    </p> */}
                  </div>
                </button>
              ))
            ) : (
              <div className="px-4 py-6 text-center text-sm text-white/60">
                {searchTerm.trim()
                  ? `"${searchTerm}" not found. Try another city or district.`
                  : 'No locations available.'}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}