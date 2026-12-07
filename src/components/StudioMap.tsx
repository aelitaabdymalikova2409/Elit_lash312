import { useState } from 'react';
import { MapPin, Navigation, Plus, Minus, RotateCcw } from 'lucide-react';
import { StudioContacts } from '../data/studioData';
import { UiStrings } from '../data/translations';

interface StudioMapProps {
  contacts: StudioContacts;
  strings: UiStrings['contacts'];
}

export function StudioMap({ contacts, strings }: StudioMapProps) {
  const [zoom, setZoom] = useState(1);
  const [showTooltip, setShowTooltip] = useState(true);

  const handleZoomIn = () => setZoom((z) => Math.min(1.45, Number((z + 0.15).toFixed(2))));
  const handleZoomOut = () => setZoom((z) => Math.max(0.85, Number((z - 0.15).toFixed(2))));
  const handleReset = () => {
    setZoom(1);
    setShowTooltip(true);
  };

  return (
    <div className="relative flex flex-col h-full min-h-[380px] rounded-2xl overflow-hidden border border-[#B68D52]/25 bg-[#F5EFE8]">
      {/* Interactive Architectural Map Canvas */}
      <div className="relative flex-1 overflow-hidden bg-[#EFE6DD]">
        <svg
          viewBox="0 0 800 520"
          className="w-full h-full object-cover transition-transform duration-300 ease-out"
          style={{ transform: `scale(${zoom})`, transformOrigin: 'center center' }}
          role="img"
          aria-label={contacts.fullAddress}
        >
          <rect width="800" height="520" fill="#F2EAE0" />

          <rect x="40" y="36" width="180" height="110" rx="8" fill="#FAF6F1" stroke="#DFD2C2" strokeWidth="1.5" />
          <rect x="255" y="36" width="230" height="110" rx="8" fill="#FAF6F1" stroke="#DFD2C2" strokeWidth="1.5" />
          <rect x="520" y="36" width="240" height="110" rx="8" fill="#FAF6F1" stroke="#DFD2C2" strokeWidth="1.5" />

          <rect x="40" y="180" width="180" height="145" rx="8" fill="#FAF6F1" stroke="#DFD2C2" strokeWidth="1.5" />
          <rect x="255" y="180" width="230" height="145" rx="8" fill="#FFFDF9" stroke="#C9A875" strokeWidth="1.5" />
          <rect x="520" y="180" width="240" height="145" rx="8" fill="#FAF6F1" stroke="#DFD2C2" strokeWidth="1.5" />

          <rect x="40" y="360" width="180" height="120" rx="8" fill="#FAF6F1" stroke="#DFD2C2" strokeWidth="1.5" />
          <rect x="255" y="360" width="230" height="120" rx="8" fill="#FAF6F1" stroke="#DFD2C2" strokeWidth="1.5" />
          <rect x="520" y="360" width="240" height="120" rx="8" fill="#FAF6F1" stroke="#DFD2C2" strokeWidth="1.5" />

          <rect x="545" y="200" width="90" height="65" rx="10" fill="#E6E7DC" />

          <path d="M 0 162 L 800 162" stroke="#E5D7C6" strokeWidth="22" />
          <path d="M 0 162 L 800 162" stroke="#FFFDF9" strokeWidth="16" />

          <path d="M 0 342 L 800 342" stroke="#D5B88E" strokeWidth="26" />
          <path d="M 0 342 L 800 342" stroke="#FFFDF9" strokeWidth="18" />

          <path d="M 238 0 L 238 520" stroke="#E5D7C6" strokeWidth="20" />
          <path d="M 238 0 L 238 520" stroke="#FFFDF9" strokeWidth="14" />

          <path d="M 502 0 L 502 520" stroke="#E5D7C6" strokeWidth="22" />
          <path d="M 502 0 L 502 520" stroke="#FFFDF9" strokeWidth="16" />

          <text x="64" y="167" fill="#6E5F55" fontSize="13" fontWeight="600" letterSpacing="0.04em">
            {strings.streetTolstoy}
          </text>
          <text x="58" y="347" fill="#2A211C" fontSize="14" fontWeight="700" letterSpacing="0.05em">
            {strings.streetGagarina}
          </text>
          <text x="560" y="347" fill="#2A211C" fontSize="14" fontWeight="700" letterSpacing="0.05em">
            {strings.streetGagarina}
          </text>
          <text
            x="243"
            y="128"
            fill="#6E5F55"
            fontSize="12"
            fontWeight="600"
            transform="rotate(-90 243 128)"
          >
            {strings.streetBakha}
          </text>
          <text
            x="507"
            y="138"
            fill="#6E5F55"
            fontSize="12"
            fontWeight="600"
            transform="rotate(-90 507 138)"
          >
            {strings.streetAsanalieva}
          </text>

          <text x="275" y="96" fill="#96703B" fontSize="15" fontWeight="600" letterSpacing="0.08em">
            {strings.districtUpper}
          </text>

          <rect x="342" y="254" width="66" height="44" rx="6" fill="#E9DAC7" stroke="#B68D52" strokeWidth="2" />
          <text x="375" y="281" textAnchor="middle" fill="#2A211C" fontSize="12" fontWeight="700">
            74/1
          </text>

          <g transform="translate(375, 250)">
            <circle cx="0" cy="0" r="24" fill="#B68D52" fillOpacity="0.18" />
            <circle cx="0" cy="0" r="14" fill="#2A211C" stroke="#FFFDF9" strokeWidth="3" />
            <circle cx="0" cy="0" r="4.5" fill="#B68D52" />
          </g>
        </svg>

        {showTooltip && (
          <div className="absolute top-4 left-4 right-16 sm:right-auto sm:max-w-xs bg-[#FFFDF9]/96 backdrop-blur-sm border border-[#B68D52]/30 rounded-xl p-4 shadow-sm">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="font-display text-lg font-semibold text-[#2A211C]">
                  {contacts.studioName}
                </div>
                <p className="text-xs text-[#6E5F55] mt-0.5 leading-relaxed">
                  {contacts.fullAddress}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowTooltip(false)}
                aria-label={strings.hideAddressCard}
                className="text-xs text-[#6E5F55] hover:text-[#2A211C] px-1.5 py-0.5 rounded"
              >
                ×
              </button>
            </div>
          </div>
        )}

        <div className="absolute top-4 right-4 flex flex-col gap-1.5 bg-[#FFFDF9]/95 border border-[#B68D52]/25 rounded-xl p-1 shadow-sm">
          <button
            type="button"
            onClick={handleZoomIn}
            aria-label={strings.zoomIn}
            className="w-9 h-9 flex items-center justify-center rounded-lg text-[#2A211C] hover:bg-[#EFE6DD] transition-colors"
          >
            <Plus className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={handleZoomOut}
            aria-label={strings.zoomOut}
            className="w-9 h-9 flex items-center justify-center rounded-lg text-[#2A211C] hover:bg-[#EFE6DD] transition-colors"
          >
            <Minus className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={handleReset}
            aria-label={strings.zoomReset}
            className="w-9 h-9 flex items-center justify-center rounded-lg text-[#6E5F55] hover:text-[#2A211C] hover:bg-[#EFE6DD] transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="bg-[#FFFDF9] border-t border-[#B68D52]/20 px-5 py-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2.5 text-sm text-[#2A211C]">
          <MapPin className="w-4 h-4 text-[#B68D52] shrink-0" />
          <span>
            {contacts.district}, {contacts.streetAddress}
          </span>
        </div>

        <a
          href={contacts.googleMapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-[#2A211C] bg-[#EFE6DD] hover:bg-[#B68D52] hover:text-[#FFFDF9] rounded-lg transition-colors duration-200 whitespace-nowrap shrink-0 min-h-[40px]"
        >
          <Navigation className="w-3.5 h-3.5" />
          {strings.openGoogleMaps}
        </a>
      </div>
    </div>
  );
}
