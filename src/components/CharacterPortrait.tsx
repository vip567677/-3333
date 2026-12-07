import type { Appearance, EducationStage, Gender } from '../sim/types';

interface CharacterPortraitProps {
  age: number;
  gender: Gender;
  appearance: Appearance;
  happiness: number;
  health: number;
  isAlive: boolean;
  prisonYearsLeft?: number;
  jobDefinitionId?: string | null;
  educationStage?: EducationStage;
  fame?: number;
  netWorth?: number;
  size?: number;
}

export function CharacterPortrait({
  age,
  gender,
  appearance,
  happiness,
  health,
  isAlive,
  prisonYearsLeft = 0,
  jobDefinitionId = null,
  educationStage = 'none',
  fame = 0,
  netWorth = 0,
  size = 84,
}: CharacterPortraitProps) {
  const isBaby = age < 3;
  const isChild = age >= 3 && age < 12;
  const isSenior = age >= 60;
  const hairColor = isSenior ? '#CBD5E1' : appearance.hairColor;
  const isDoctor = jobDefinitionId === 'car_doctor';
  const isSuit =
    jobDefinitionId === 'car_lawyer' ||
    jobDefinitionId === 'car_analyst' ||
    jobDefinitionId === 'car_sales';
  const isCool = isAlive && prisonYearsLeft === 0 && (fame >= 35 || netWorth >= 250000);
  const inUni = isAlive && prisonYearsLeft === 0 && educationStage === 'university';

  const bgColor = !isAlive
    ? '#E2E8F0'
    : prisonYearsLeft > 0
      ? '#FEE2E2'
      : isCool
        ? '#FEF3C7'
        : health < 30
          ? '#FFEDD5'
          : '#ECFDF5';

  const shirtColor =
    prisonYearsLeft > 0
      ? '#EA580C'
      : isDoctor
        ? '#F8FAFC'
        : isSuit
          ? '#1E293B'
          : gender === 'female'
            ? '#0D9488'
            : '#2563EB';

  const mouthPath = !isAlive
    ? 'M 42 64 Q 50 61 58 64'
    : happiness >= 65
      ? 'M 40 61 Q 50 70 60 61'
      : happiness >= 35
        ? 'M 42 63 L 58 63'
        : 'M 41 66 Q 50 59 59 66';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      className="rounded-2xl border border-slate-200 shrink-0"
      aria-hidden="true"
    >
      <rect width="100" height="100" rx="18" fill={bgColor} />

      {/* Shoulders / Clothing */}
      <path
        d="M 18 100 C 20 79, 34 74, 50 74 C 66 74, 80 79, 82 100 Z"
        fill={shirtColor}
      />

      {/* Suit collar & tie */}
      {isSuit && prisonYearsLeft === 0 && (
        <g>
          <polygon points="44,74 56,74 50,89" fill="#FFFFFF" />
          <polygon points="48.5,77 51.5,77 52,93 50,96 48,93" fill="#DC2626" />
        </g>
      )}

      {/* Doctor coat lapels & stethoscope */}
      {isDoctor && prisonYearsLeft === 0 && (
        <g>
          <polygon points="43,74 57,74 50,90" fill="#0EA5E9" />
          <path
            d="M 38 77 Q 36 90, 46 92 M 62 77 Q 64 90, 54 92"
            stroke="#334155"
            strokeWidth="2.2"
            fill="none"
          />
          <circle cx="50" cy="92" r="3" fill="#475569" />
        </g>
      )}

      {/* Prison stripes if incarcerated */}
      {prisonYearsLeft > 0 && (
        <g stroke="#FFFFFF" strokeWidth="2.5" strokeOpacity="0.7">
          <line x1="28" y1="86" x2="72" y2="86" />
          <line x1="24" y1="93" x2="76" y2="93" />
        </g>
      )}

      {/* Neck */}
      <rect x="43" y="65" width="14" height="14" rx="5" fill={appearance.skinTone} />

      {/* Back Hair for female */}
      {!isBaby && gender === 'female' && (
        <path
          d="M 24 44 C 22 65, 24 76, 32 78 L 68 78 C 76 76, 78 65, 76 44 C 75 24, 65 18, 50 18 C 35 18, 25 24, 24 44 Z"
          fill={hairColor}
        />
      )}

      {/* Ears */}
      <circle cx="27" cy="49" r="5" fill={appearance.skinTone} />
      <circle cx="73" cy="49" r="5" fill={appearance.skinTone} />

      {/* Head */}
      <ellipse
        cx="50"
        cy={isBaby ? 51 : 48}
        rx={isBaby ? 23 : isChild ? 21 : 20}
        ry={isBaby ? 22 : 24}
        fill={appearance.skinTone}
      />

      {/* Rosy cheeks when healthy & happy */}
      {isAlive && health > 50 && happiness > 50 && (
        <g fill="#F43F5E" fillOpacity="0.16">
          <ellipse cx="37" cy="54" rx="4.5" ry="2.6" />
          <ellipse cx="63" cy="54" rx="4.5" ry="2.6" />
        </g>
      )}

      {/* Senior subtle laugh lines */}
      {isSenior && (
        <g stroke="#94A3B8" strokeWidth="1.2" strokeLinecap="round" opacity="0.55">
          <path d="M 35 42 Q 42 40 46 42" fill="none" />
          <path d="M 54 42 Q 58 40 65 42" fill="none" />
        </g>
      )}

      {/* Eyes */}
      {!isAlive ? (
        <g stroke="#475569" strokeWidth="2.2" strokeLinecap="round">
          <line x1="38" y1="45" x2="44" y2="51" />
          <line x1="44" y1="45" x2="38" y2="51" />
          <line x1="56" y1="45" x2="62" y2="51" />
          <line x1="62" y1="45" x2="56" y2="51" />
        </g>
      ) : (
        <g>
          <circle cx="41" cy="47" r="3.2" fill={appearance.eyeColor} />
          <circle cx="59" cy="47" r="3.2" fill={appearance.eyeColor} />
          <circle cx="42" cy="46" r="1" fill="#FFFFFF" />
          <circle cx="60" cy="46" r="1" fill="#FFFFFF" />
        </g>
      )}

      {/* Eyebrows */}
      <path
        d="M 36 41 Q 41 39 45 41"
        stroke={hairColor}
        strokeWidth="2"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M 55 41 Q 59 39 64 41"
        stroke={hairColor}
        strokeWidth="2"
        strokeLinecap="round"
        fill="none"
      />

      {/* Sunglasses when rich/famous, otherwise regular glasses */}
      {isCool ? (
        <g>
          <rect x="33" y="42" width="15" height="10" rx="3" fill="#0F172A" />
          <rect x="52" y="42" width="15" height="10" rx="3" fill="#0F172A" />
          <line x1="48" y1="46" x2="52" y2="46" stroke="#0F172A" strokeWidth="2" />
          <line x1="36" y1="45" x2="41" y2="45" stroke="#FFFFFF" strokeWidth="1" strokeOpacity="0.45" />
          <line x1="55" y1="45" x2="60" y2="45" stroke="#FFFFFF" strokeWidth="1" strokeOpacity="0.45" />
        </g>
      ) : (
        !isBaby &&
        appearance.hasGlasses && (
          <g stroke="#1E293B" strokeWidth="1.8" fill="none">
            <rect x="34" y="42" width="14" height="10" rx="3" />
            <rect x="52" y="42" width="14" height="10" rx="3" />
            <line x1="48" y1="47" x2="52" y2="47" />
          </g>
        )
      )}

      {/* Nose */}
      <path
        d="M 50 48 L 48.5 54 L 51.5 54"
        stroke="#0F172A"
        strokeOpacity="0.22"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />

      {/* Mouth / Baby Pacifier */}
      {isBaby && isAlive ? (
        <g>
          <ellipse cx="50" cy="61" rx="5.5" ry="4" fill="#38BDF8" />
          <circle cx="50" cy="61" r="2.2" fill="#E0F2FE" />
        </g>
      ) : (
        <path
          d={mouthPath}
          stroke="#1E293B"
          strokeWidth="2.2"
          strokeLinecap="round"
          fill="none"
        />
      )}

      {/* Front Hair */}
      {isBaby ? (
        <path
          d="M 46 29 C 48 21, 55 21, 54 29"
          stroke={hairColor}
          strokeWidth="3"
          strokeLinecap="round"
          fill="none"
        />
      ) : gender === 'female' ? (
        <path
          d="M 28 42 C 29 26, 40 21, 50 22 C 62 21, 71 27, 72 42 C 66 33, 57 31, 50 32 C 42 31, 34 33, 28 42 Z"
          fill={hairColor}
        />
      ) : (
        <path
          d="M 29 41 C 29 24, 41 20, 51 20 C 63 20, 71 26, 71 41 C 66 32, 58 29, 49 30 C 40 30, 34 34, 29 41 Z"
          fill={hairColor}
        />
      )}

      {/* University Mortarboard Cap */}
      {inUni && (
        <g>
          <polygon points="50,11 76,20 50,28 24,20" fill="#1E293B" />
          <rect x="35" y="21" width="30" height="6" rx="2" fill="#334155" />
          <line x1="72" y1="21" x2="72" y2="33" stroke="#F59E0B" strokeWidth="2" />
          <circle cx="72" cy="34" r="2" fill="#F59E0B" />
        </g>
      )}

      {/* Halo if deceased */}
      {!isAlive && (
        <ellipse
          cx="50"
          cy="14"
          rx="14"
          ry="4"
          fill="none"
          stroke="#F59E0B"
          strokeWidth="2.5"
        />
      )}
    </svg>
  );
}
