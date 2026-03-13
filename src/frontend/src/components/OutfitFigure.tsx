interface OutfitColors {
  top: string;
  bottom: string;
  shoes: string;
  accessory: string;
}

interface OutfitFigureProps {
  colors: OutfitColors;
  topStyle?: string;
  bottomStyle?: string;
  shoesStyle?: string;
  accessoryStyle?: string;
  size?: "sm" | "md" | "lg";
}

export default function OutfitFigure({
  colors,
  topStyle = "T-Shirt",
  bottomStyle = "Jeans",
  shoesStyle = "Sneakers",
  accessoryStyle = "Hat",
  size = "md",
}: OutfitFigureProps) {
  const skinTone = "#D4A88A";
  const hairColor = "#2C1810";

  const sizeMap = { sm: 180, md: 280, lg: 380 };
  const h = sizeMap[size];
  const w = h * 0.6;

  const isSkirt = bottomStyle === "Skirt" || bottomStyle === "Shorts";
  const isHoodie = topStyle === "Hoodie";
  const isJacket = topStyle === "Jacket";
  const isHeels = shoesStyle === "Heels";
  const hasHat = accessoryStyle === "Hat";
  const hasGlasses = accessoryStyle === "Glasses";
  const hasScarf = accessoryStyle === "Scarf";
  const hasBag = accessoryStyle === "Bag";

  const label = `Outfit: ${topStyle}, ${bottomStyle}, ${shoesStyle}, ${accessoryStyle}`;

  return (
    <svg
      viewBox="0 0 120 280"
      width={w}
      height={h}
      xmlns="http://www.w3.org/2000/svg"
      style={{ transition: "all 0.3s ease" }}
      role="img"
      aria-label={label}
    >
      <title>{label}</title>
      {/* HAIR / HAT */}
      {hasHat ? (
        <>
          <ellipse cx="60" cy="32" rx="28" ry="5" fill={colors.accessory} />
          <rect
            x="42"
            y="10"
            width="36"
            height="24"
            rx="4"
            fill={colors.accessory}
          />
        </>
      ) : (
        <>
          <ellipse cx="60" cy="26" rx="22" ry="18" fill={hairColor} />
          <ellipse cx="46" cy="38" rx="8" ry="12" fill={hairColor} />
          <ellipse cx="74" cy="38" rx="8" ry="12" fill={hairColor} />
        </>
      )}

      {/* HEAD */}
      <ellipse cx="60" cy="34" rx="18" ry="20" fill={skinTone} />

      {/* GLASSES */}
      {hasGlasses && (
        <g fill="none" stroke={colors.accessory} strokeWidth="2">
          <rect x="46" y="32" width="12" height="8" rx="3" />
          <rect x="62" y="32" width="12" height="8" rx="3" />
          <line x1="58" y1="36" x2="62" y2="36" />
          <line x1="44" y1="36" x2="40" y2="35" />
          <line x1="74" y1="36" x2="78" y2="35" />
        </g>
      )}

      {/* NECK */}
      <rect x="54" y="52" width="12" height="14" fill={skinTone} />

      {/* SCARF */}
      {hasScarf && (
        <>
          <ellipse
            cx="60"
            cy="66"
            rx="18"
            ry="8"
            fill={colors.accessory}
            opacity="0.9"
          />
          <ellipse cx="60" cy="62" rx="14" ry="6" fill={colors.accessory} />
        </>
      )}

      {/* TOP / TORSO */}
      {isJacket ? (
        <g>
          <path
            d="M30 68 L22 140 L98 140 L90 68 Q75 60 60 62 Q45 60 30 68Z"
            fill={colors.top}
          />
          <path
            d="M60 62 L54 80 L60 85 L66 80 Z"
            fill={skinTone}
            opacity="0.7"
          />
          <path
            d="M30 68 L40 68 L54 80 L60 62"
            fill="none"
            stroke={skinTone}
            strokeWidth="1"
            opacity="0.4"
          />
          <path
            d="M90 68 L80 68 L66 80 L60 62"
            fill="none"
            stroke={skinTone}
            strokeWidth="1"
            opacity="0.4"
          />
        </g>
      ) : isHoodie ? (
        <g>
          <path
            d="M32 68 L24 140 L96 140 L88 68 Q74 58 60 62 Q46 58 32 68Z"
            fill={colors.top}
          />
          <path
            d="M44 62 Q48 45 60 44 Q72 45 76 62 Q68 58 60 58 Q52 58 44 62Z"
            fill={colors.top}
          />
          <rect
            x="48"
            y="115"
            width="24"
            height="14"
            rx="3"
            fill={colors.top}
            stroke="rgba(0,0,0,0.15)"
            strokeWidth="1"
          />
        </g>
      ) : (
        <path
          d="M34 68 L26 140 L94 140 L86 68 Q72 60 60 62 Q48 60 34 68Z"
          fill={colors.top}
        />
      )}

      {/* LEFT ARM */}
      <path
        d="M34 68 Q18 75 14 115 Q18 118 24 116 Q26 85 38 74Z"
        fill={colors.top}
      />
      <ellipse cx="19" cy="118" rx="6" ry="8" fill={skinTone} />

      {/* RIGHT ARM */}
      <path
        d="M86 68 Q102 75 106 115 Q102 118 96 116 Q94 85 82 74Z"
        fill={colors.top}
      />
      <ellipse cx="101" cy="118" rx="6" ry="8" fill={skinTone} />

      {/* BAG */}
      {hasBag && (
        <g>
          <rect
            x="96"
            y="100"
            width="22"
            height="28"
            rx="4"
            fill={colors.accessory}
          />
          <path
            d="M100 100 Q100 92 108 92 Q116 92 116 100"
            fill="none"
            stroke={colors.accessory}
            strokeWidth="2.5"
          />
          <rect
            x="100"
            y="112"
            width="14"
            height="8"
            rx="2"
            fill="rgba(0,0,0,0.15)"
          />
        </g>
      )}

      {/* BOTTOM */}
      {isSkirt ? (
        bottomStyle === "Shorts" ? (
          <path d="M26 140 L32 185 L60 185 L60 140 Z" fill={colors.bottom} />
        ) : (
          <path d="M26 140 L18 210 L102 210 L94 140 Z" fill={colors.bottom} />
        )
      ) : (
        <g>
          <path d="M26 140 L30 225 L54 225 L56 140 Z" fill={colors.bottom} />
          <path d="M94 140 L90 225 L66 225 L64 140 Z" fill={colors.bottom} />
          <path d="M56 140 L60 165 L64 140 Z" fill={colors.bottom} />
        </g>
      )}

      {/* SHOES */}
      {isSkirt && bottomStyle === "Skirt" ? (
        <g>
          {isHeels ? (
            <>
              <path
                d="M38 210 Q32 215 30 222 L52 222 L54 210 Z"
                fill={colors.shoes}
              />
              <rect x="30" y="222" width="3" height="10" fill={colors.shoes} />
            </>
          ) : (
            <>
              <path
                d="M34 210 Q28 215 28 222 L54 222 L54 210 Z"
                fill={colors.shoes}
              />
              <path
                d="M66 210 Q72 215 72 222 L92 222 L86 210 Z"
                fill={colors.shoes}
              />
            </>
          )}
        </g>
      ) : isSkirt ? (
        <g>
          <path
            d="M28 185 Q22 195 22 204 L50 204 L52 185 Z"
            fill={colors.shoes}
          />
          <path
            d="M68 185 Q74 195 74 204 L50 204 L48 185 Z"
            fill={colors.shoes}
          />
        </g>
      ) : (
        <g>
          {isHeels ? (
            <>
              <path
                d="M30 225 Q24 230 22 238 L52 238 L54 225 Z"
                fill={colors.shoes}
              />
              <rect x="22" y="238" width="3" height="10" fill={colors.shoes} />
              <path
                d="M90 225 Q96 230 98 238 L68 238 L66 225 Z"
                fill={colors.shoes}
              />
              <rect x="96" y="238" width="3" height="10" fill={colors.shoes} />
            </>
          ) : shoesStyle === "Boots" ? (
            <>
              <path
                d="M30 210 L30 240 Q24 244 22 250 L54 250 L56 210 Z"
                fill={colors.shoes}
              />
              <path
                d="M90 210 L90 240 Q96 244 98 250 L66 250 L64 210 Z"
                fill={colors.shoes}
              />
            </>
          ) : (
            <>
              <path
                d="M30 225 Q24 230 22 238 L54 238 L56 225 Z"
                fill={colors.shoes}
              />
              <path
                d="M90 225 Q96 230 98 238 L66 238 L64 225 Z"
                fill={colors.shoes}
              />
            </>
          )}
        </g>
      )}
    </svg>
  );
}
