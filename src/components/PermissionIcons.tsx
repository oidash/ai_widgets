import flowers from '@/assets/widgets/flowers.jpg'

/**
 * Soft 3D-style object icons for the permission alerts (after Daria's reference of rendered objects):
 * lit from the top-left, gentle gradients, a specular highlight and a soft contact shadow.
 */

/** Location: a small world (blue sea, a bit of green land) with a dark map pin on top */
export function GlobePinIcon({ size = 72 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" aria-hidden>
      <defs>
        <radialGradient id="gp-sea" cx="38%" cy="32%" r="75%">
          <stop offset="0" stopColor="#B9E6FF" />
          <stop offset="0.45" stopColor="#5BB4F5" />
          <stop offset="1" stopColor="#1F6FCB" />
        </radialGradient>
        <linearGradient id="gp-land" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#9BE07A" />
          <stop offset="1" stopColor="#3FA55A" />
        </linearGradient>
        <radialGradient id="gp-shine" cx="34%" cy="26%" r="40%">
          <stop offset="0" stopColor="#fff" stopOpacity="0.85" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="gp-rim" cx="50%" cy="50%" r="50%">
          <stop offset="0.82" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#0B3E86" stopOpacity="0.35" />
        </radialGradient>
        <linearGradient id="gp-pin" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#5A5D66" />
          <stop offset="0.55" stopColor="#2A2C31" />
          <stop offset="1" stopColor="#131417" />
        </linearGradient>
        <clipPath id="gp-clip"><circle cx="58" cy="64" r="40" /></clipPath>
        <filter id="gp-soft" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="3" /></filter>
      </defs>
      {/* contact shadow */}
      <ellipse cx="60" cy="110" rx="34" ry="5" fill="#000" opacity="0.16" filter="url(#gp-soft)" />
      {/* globe */}
      <circle cx="58" cy="64" r="40" fill="url(#gp-sea)" />
      <g clipPath="url(#gp-clip)">
        <path fill="url(#gp-land)" d="M24 50c6-10 16-14 24-12 6 2 7 8 3 12-5 4-3 9 3 11 6 3 4 10-3 12-8 2-14-2-17-8-3-5-13-6-10-15Z" />
        <path fill="url(#gp-land)" d="M70 34c7-2 16 1 21 7 3 4-1 7-6 6-5-1-6 4-2 8 4 5 1 10-5 9-6-1-8-8-12-12-4-5-3-16 4-18Z" />
        <path fill="url(#gp-land)" d="M62 88c5-3 13-2 17 2 3 4-2 8-8 8s-12-6-9-10Z" />
        <circle cx="58" cy="64" r="40" fill="url(#gp-rim)" />
      </g>
      <circle cx="58" cy="64" r="40" fill="url(#gp-shine)" />
      {/* pin */}
      <ellipse cx="74" cy="60" rx="9" ry="3" fill="#000" opacity="0.28" filter="url(#gp-soft)" />
      <path fill="url(#gp-pin)" d="M74 59c-2-6-15-17-15-30a15 15 0 0 1 30 0c0 13-13 24-15 30Z" />
      <circle cx="74" cy="29" r="6" fill="#fff" />
      <path d="M64 20a12 12 0 0 1 9-5" stroke="#fff" strokeOpacity="0.45" strokeWidth="2.5" strokeLinecap="round" fill="none" />
    </svg>
  )
}

/** Photos: a colourful nature photo in a round frame */
export function FramedPhotoIcon({ size = 72 }: { size?: number }) {
  return (
    <div className="relative" style={{ width: size, height: size }} aria-hidden>
      {/* contact shadow */}
      <div className="absolute inset-x-[14%] -bottom-[6%] h-[10%] rounded-[50%] bg-black/20 blur-[4px]" />
      {/* frame: warm light wood/ivory rim, lit from the top-left */}
      <div
        className="absolute inset-0 rounded-full p-[11%]"
        style={{
          background: 'linear-gradient(145deg,#FFF4DC 0%,#E9C98F 45%,#B98A4B 100%)',
          boxShadow: 'inset 0 2px 2px rgba(255,255,255,0.8), inset 0 -3px 4px rgba(90,55,15,0.35), 0 4px 10px rgba(0,0,0,0.15)',
        }}
      >
        <div className="relative size-full overflow-hidden rounded-full" style={{ boxShadow: 'inset 0 3px 6px rgba(0,0,0,0.35)' }}>
          <img src={flowers} alt="" className="size-full scale-125 object-cover saturate-[1.35]" style={{ objectPosition: '40% 50%' }} />
          {/* glass highlight */}
          <div className="absolute inset-0 rounded-full bg-[radial-gradient(circle_at_30%_22%,rgba(255,255,255,0.55),rgba(255,255,255,0)_45%)]" />
        </div>
      </div>
    </div>
  )
}
