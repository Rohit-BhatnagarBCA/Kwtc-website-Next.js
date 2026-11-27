// ============================================================
// Kite.js
// Ye ek SVG patang hai. Sirf drawing hai, animation Hero.js me hoti hai.
// Animation ke liye alag-alag groups ke classNames rakhe hain:
//   .kite-bob   -> upar neeche tairna
//   .kite-sway  -> patang ka hawa me jhoolna (rotate)
//   .kite-tail  -> poonch ka lehrana
//   .kite-bow   -> poonch ke chhote bow-ties ka hilna
// ============================================================

export default function Kite() {
  // Poonch ke bows ki positions [x, y]
  const bows = [
    [188, 348],
    [212, 398],
    [190, 450],
    [208, 502],
  ];

  return (
    <svg
      viewBox="0 0 400 640"
      xmlns="http://www.w3.org/2000/svg"
      className="kite-svg"
      aria-hidden="true"
    >
      <g className="kite-bob">
        <g className="kite-sway">
          {/* ---- Patang ke 4 rangeen panels ---- */}
          <polygon points="200,20 200,150 80,150" fill="#ff5a36" />
          <polygon points="200,20 320,150 200,150" fill="#ffc857" />
          <polygon points="80,150 200,150 200,300" fill="#3a86ff" />
          <polygon points="320,150 200,150 200,300" fill="#f4efe6" />

          {/* ---- Kaandi (patang ke beech ki sticks) ---- */}
          <line x1="200" y1="20" x2="200" y2="300" stroke="#0b0b0f" strokeWidth="3" />
          <line x1="80" y1="150" x2="320" y2="150" stroke="#0b0b0f" strokeWidth="3" />

          {/* ---- Poonch (tail) ---- */}
          <g className="kite-tail">
            <path
              d="M200 300 C 170 340, 230 380, 200 420 S 170 500, 200 560"
              fill="none"
              stroke="#f4efe6"
              strokeWidth="3"
              strokeLinecap="round"
            />
            {bows.map(([x, y], i) => (
              // Bahar wala g position set karta hai, andar wala g animate hota hai
              <g key={i} transform={`translate(${x} ${y})`}>
                <g className="kite-bow">
                  <polygon points="-12,-7 0,0 -12,7" fill={i % 2 ? "#ffc857" : "#ff5a36"} />
                  <polygon points="12,-7 0,0 12,7" fill={i % 2 ? "#ffc857" : "#ff5a36"} />
                </g>
              </g>
            ))}
          </g>
        </g>
      </g>
    </svg>
  );
}