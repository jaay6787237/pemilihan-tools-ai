import React from 'react';

interface UnmaskingHeroIllustrationProps {
  circuitLayerStyle: React.CSSProperties;
  maskLayerStyle: React.CSSProperties;
}

/**
 * Ilustrasi Vektor "Unmasking AI Intelligence"
 * Terdiri atas 2 layer terpisah untuk efek kedalaman paralaks saat digulir:
 * 1) Layer Dalam (speed: 0.28): Papan sirkuit hijau PCB & prosesor emas di balik wajah.
 * 2) Layer Luar (speed: 0.42): Topeng wajah manusia & tangan yang mengangkatnya.
 */
export const UnmaskingHeroIllustration: React.FC<UnmaskingHeroIllustrationProps> = ({
  circuitLayerStyle,
  maskLayerStyle,
}) => {
  return (
    <div
      className="relative mx-auto w-full max-w-[360px] aspect-square select-none pointer-events-none"
      aria-hidden="true"
    >
      {/* Layer 1: Lapisan Dalam — Kepala, Kemeja Oranye, dan Papan Sirkuit Hijau (speed: 0.28) */}
      <div
        className="absolute inset-0"
        style={circuitLayerStyle}
        data-testid="hero-circuit-layer"
      >
        <svg viewBox="0 0 400 400" className="w-full h-full overflow-visible" fill="none">
          {/* Halo Latar Editorial */}
          <circle
            cx="200"
            cy="206"
            r="168"
            fill="#09539F"
            stroke="#93C5FD"
            strokeOpacity="0.4"
            strokeWidth="2"
          />

          {/* Telinga kiri */}
          <path
            d="M112 135 C86 130, 82 192, 114 198"
            fill="#F7A77E"
            stroke="#0F172A"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          <path
            d="M104 152 C96 156, 98 178, 108 182"
            stroke="#0F172A"
            strokeWidth="2.5"
            strokeLinecap="round"
          />

          {/* Rambut gelap */}
          <path
            d="M108 142 C96 95, 116 42, 178 34 C242 26, 282 72, 272 132 L116 142 Z"
            fill="#132238"
            stroke="#0F172A"
            strokeWidth="3.5"
          />

          {/* Leher */}
          <path
            d="M142 230 L142 290 L226 290 L226 230 Z"
            fill="#F7A77E"
            stroke="#0F172A"
            strokeWidth="3.5"
          />

          {/* Kemeja Oranye (#F25C2A) dengan lengkung bahu rapi */}
          <path
            d="M44 352 C54 300, 90 278, 140 268 L184 316 L228 268 C280 278, 320 302, 336 352 C294 378, 248 390, 190 390 C134 390, 86 378, 44 352 Z"
            fill="#F25C2A"
            stroke="#0F172A"
            strokeWidth="3.5"
            strokeLinejoin="round"
          />
          {/* Kerah Kemeja */}
          <path
            d="M140 268 L126 308 L178 318 L140 268 Z"
            fill="#F25C2A"
            stroke="#0F172A"
            strokeWidth="3.5"
            strokeLinejoin="round"
          />
          <path
            d="M228 268 L244 308 L188 318 L228 268 Z"
            fill="#F25C2A"
            stroke="#0F172A"
            strokeWidth="3.5"
            strokeLinejoin="round"
          />
          {/* Plaket & Kancing Kemeja */}
          <line x1="184" y1="316" x2="184" y2="392" stroke="#0F172A" strokeWidth="3" />
          <circle cx="174" cy="342" r="4.5" fill="#132238" />
          <circle cx="174" cy="374" r="4.5" fill="#132238" />

          {/* Bingkai Logam Kepala PCB */}
          <path
            d="M116 106 C116 70, 256 70, 256 106 L252 214 C250 258, 214 274, 184 274 C154 274, 120 258, 116 214 Z"
            fill="#CBD5E1"
            stroke="#0F172A"
            strokeWidth="3.5"
          />

          {/* Papan Sirkuit Hijau (#1FB16E) */}
          <path
            d="M126 112 C126 82, 246 82, 246 112 L242 210 C240 248, 210 264, 184 264 C158 264, 130 248, 126 210 Z"
            fill="#1FB16E"
            stroke="#0F172A"
            strokeWidth="3"
          />

          {/* Sekrup bingkai PCB */}
          <circle cx="136" cy="96" r="2.8" fill="#475569" />
          <circle cx="184" cy="76" r="2.8" fill="#475569" />
          <circle cx="234" cy="96" r="2.8" fill="#475569" />
          <circle cx="122" cy="170" r="2.8" fill="#475569" />
          <circle cx="138" cy="242" r="2.8" fill="#475569" />

          {/* Jalur Sirkuit PCB & Node Emas */}
          <g stroke="#0F172A" strokeWidth="2.2" strokeLinecap="round">
            <path d="M138 118 L156 118 L156 102" />
            <path d="M142 136 L168 136" />
            <path d="M214 102 L226 114 L226 130" />
            <path d="M144 216 L144 240" />
            <path d="M168 232 L168 252" />
            <path d="M196 232 L196 252" />
          </g>
          <g fill="#F59E0B" stroke="#0F172A" strokeWidth="1.8">
            <circle cx="138" cy="118" r="3.5" />
            <circle cx="142" cy="136" r="3.5" />
            <circle cx="226" cy="130" r="3.5" />
            <circle cx="144" cy="240" r="3.5" />
            <circle cx="168" cy="252" r="3.5" />
            <circle cx="196" cy="252" r="3.5" />
          </g>

          {/* Prosesor Emas di Dahi (#F59E0B) */}
          <rect
            x="168"
            y="88"
            width="32"
            height="32"
            rx="5"
            fill="#94A3B8"
            stroke="#0F172A"
            strokeWidth="2.5"
          />
          <rect
            x="175"
            y="95"
            width="18"
            height="18"
            rx="2.5"
            fill="#F59E0B"
            stroke="#0F172A"
            strokeWidth="2"
          />
          {/* Pin prosesor */}
          <line x1="176" y1="88" x2="176" y2="82" stroke="#0F172A" strokeWidth="2.2" />
          <line x1="184" y1="88" x2="184" y2="82" stroke="#0F172A" strokeWidth="2.2" />
          <line x1="192" y1="88" x2="192" y2="82" stroke="#0F172A" strokeWidth="2.2" />
          <line x1="176" y1="120" x2="176" y2="126" stroke="#0F172A" strokeWidth="2.2" />
          <line x1="184" y1="120" x2="184" y2="126" stroke="#0F172A" strokeWidth="2.2" />
          <line x1="192" y1="120" x2="192" y2="126" stroke="#0F172A" strokeWidth="2.2" />

          {/* Kabel Warna di Bawah Mata Robot */}
          <path
            d="M150 170 C142 195, 134 218, 136 244"
            stroke="#F25C2A"
            strokeWidth="5"
            strokeLinecap="round"
          />
          <path
            d="M158 172 C154 198, 152 220, 154 248"
            stroke="#F59E0B"
            strokeWidth="5"
            strokeLinecap="round"
          />
          <path
            d="M168 172 C172 196, 178 214, 176 238"
            stroke="#38BDF8"
            strokeWidth="5"
            strokeLinecap="round"
          />

          {/* Mata Siber */}
          <circle
            cx="156"
            cy="154"
            r="17"
            fill="#FFFBF7"
            stroke="#0F172A"
            strokeWidth="3"
          />
          <path
            d="M142 145 C148 136, 166 136, 171 145 Z"
            fill="#F25C2A"
            stroke="#0F172A"
            strokeWidth="2"
          />
          <circle cx="154" cy="156" r="6.5" fill="#0F172A" />
          <circle cx="152" cy="153" r="2" fill="#FFFFFF" />

          {/* Hidung & Mulut Robot */}
          <path
            d="M180 176 L172 200 C172 204, 186 206, 190 200 L185 176 Z"
            fill="#132238"
            stroke="#0F172A"
            strokeWidth="2.2"
          />
          <rect
            x="164"
            y="214"
            width="40"
            height="14"
            rx="7"
            fill="#CBD5E1"
            stroke="#0F172A"
            strokeWidth="2.5"
          />
          <line x1="166" y1="221" x2="202" y2="221" stroke="#0F172A" strokeWidth="2.2" />
        </svg>
      </div>

      {/* Layer 2: Lapisan Luar — Topeng Wajah & Tangan Terangkat (speed: 0.42) */}
      <div
        className="absolute inset-0"
        style={maskLayerStyle}
        data-testid="hero-mask-layer"
      >
        <svg viewBox="0 0 400 400" className="w-full h-full overflow-visible" fill="none">
          {/* Tangkai Mikrofon Headset di kanan topeng */}
          <path
            d="M322 162 C334 195, 326 226, 294 234"
            stroke="#94A3B8"
            strokeWidth="7"
            strokeLinecap="round"
          />
          <path
            d="M322 162 C334 195, 326 226, 294 234"
            stroke="#0F172A"
            strokeWidth="2.5"
            strokeLinecap="round"
          />

          {/* Topeng Wajah Manusia */}
          <path
            d="M196 124 C196 92, 232 94, 258 106 C284 96, 322 96, 322 132 L320 208 C318 250, 292 276, 258 276 C224 276, 198 250, 196 208 Z"
            fill="#F9B48E"
            stroke="#0F172A"
            strokeWidth="3.5"
            strokeLinejoin="round"
          />

          {/* Rona Pipi Hangat */}
          <ellipse cx="222" cy="196" rx="16" ry="10" fill="#F25C2A" fillOpacity="0.22" />
          <ellipse cx="294" cy="196" rx="16" ry="10" fill="#F25C2A" fillOpacity="0.22" />

          {/* Alis */}
          <path
            d="M214 148 Q228 140 244 148"
            stroke="#132238"
            strokeWidth="6"
            strokeLinecap="round"
          />
          <path
            d="M272 148 Q288 140 304 148"
            stroke="#132238"
            strokeWidth="6"
            strokeLinecap="round"
          />

          {/* Kelopak Mata Tertutup */}
          <path
            d="M216 162 Q230 170 242 162"
            stroke="#0F172A"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <path
            d="M274 162 Q288 170 300 162"
            stroke="#0F172A"
            strokeWidth="3"
            strokeLinecap="round"
          />

          {/* Hidung Topeng */}
          <path
            d="M258 164 L268 196 C264 202, 252 202, 248 196"
            stroke="#0F172A"
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Mulut Topeng */}
          <path
            d="M234 224 C236 244, 280 244, 282 224 Z"
            fill="#132238"
            stroke="#0F172A"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          <path
            d="M244 236 C252 230, 264 230, 272 236 C266 242, 250 242, 244 236 Z"
            fill="#F25C2A"
          />

          {/* Kapsul Mikrofon di Dekat Mulut */}
          <rect
            x="276"
            y="224"
            width="22"
            height="14"
            rx="7"
            fill="#CBD5E1"
            stroke="#0F172A"
            strokeWidth="2.5"
          />

          {/* Tangan yang Memegang Topeng & Lengan Kemeja Oranye */}
          <path
            d="M218 286 C214 268, 224 256, 242 256 L274 256 C286 256, 290 274, 276 280 C286 286, 284 304, 274 310 C282 320, 276 340, 258 348 L222 344 Z"
            fill="#F9B48E"
            stroke="#0F172A"
            strokeWidth="3.5"
            strokeLinejoin="round"
          />
          {/* Jari & kuku */}
          <path
            d="M242 274 L274 274"
            stroke="#0F172A"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
          <path
            d="M252 292 L274 292"
            stroke="#0F172A"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
          <rect
            x="266"
            y="260"
            width="10"
            height="9"
            rx="3"
            fill="#FFFBF7"
            stroke="#0F172A"
            strokeWidth="1.8"
          />
          {/* Manset Lengan Baju Oranye */}
          <path
            d="M178 386 L214 328 L266 344 L242 384 C222 390, 198 390, 178 386 Z"
            fill="#F25C2A"
            stroke="#0F172A"
            strokeWidth="3.5"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    </div>
  );
};
