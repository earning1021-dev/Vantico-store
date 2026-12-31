export const VANTICO_PROFILE_IMAGE = '/assets/aistudio/1798390207314_55934878.jpg';

interface VanticoLogoProps {
  variant?: 'horizontal' | 'stacked' | 'emblem';
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

export function VanticoHorseEmblem({
  className = 'w-8 h-8',
  withRing = false,
}: {
  className?: string;
  withRing?: boolean;
}) {
  return (
    <span
      className={`relative inline-block overflow-hidden rounded-full bg-[#080808] shrink-0 select-none ${
        withRing ? 'ring-1 ring-[#D4AF37]/65' : ''
      } ${className}`}
      aria-hidden="true"
    >
      <img
        src={VANTICO_PROFILE_IMAGE}
        alt=""
        draggable={false}
        referrerPolicy="no-referrer"
        className="w-full h-full object-cover object-center pointer-events-none"
        style={{
          transform: 'scale(2.45) translateY(12%)',
          transformOrigin: '50% 50%',
        }}
      />
    </span>
  );
}

export function VanticoLogo({
  variant = 'horizontal',
  size = 'md',
  className = '',
}: VanticoLogoProps) {
  if (variant === 'emblem') {
    const emblemSize = {
      sm: 'w-7 h-7',
      md: 'w-10 h-10',
      lg: 'w-16 h-16',
      xl: 'w-24 h-24',
    }[size];
    return <VanticoHorseEmblem className={`${emblemSize} ${className}`} withRing />;
  }

  if (variant === 'stacked') {
    const bannerWidth = {
      sm: 'max-w-[200px]',
      md: 'max-w-[280px]',
      lg: 'max-w-[380px]',
      xl: 'max-w-[460px]',
    }[size];
    return (
      <div
        className={`inline-block w-full ${bannerWidth} overflow-hidden border border-[#D4AF37]/30 bg-[#080808] select-none ${className}`}
      >
        <img
          src={VANTICO_PROFILE_IMAGE}
          alt="VANTICO emblem on black fabric"
          referrerPolicy="no-referrer"
          className="w-full aspect-[16/9] object-cover object-center block"
        />
      </div>
    );
  }

  const iconClasses = {
    sm: 'w-6 h-6',
    md: 'w-8 h-8',
    lg: 'w-10 h-10',
    xl: 'w-12 h-12',
  }[size];

  const textClasses = {
    sm: 'text-sm tracking-[0.24em]',
    md: 'text-base tracking-[0.28em]',
    lg: 'text-xl tracking-[0.3em]',
    xl: 'text-2xl tracking-[0.32em]',
  }[size];

  return (
    <span className={`inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 select-none ${className}`}>
      <VanticoHorseEmblem className={iconClasses} withRing />
      <span className={`font-display font-semibold text-gold-gradient leading-none ${textClasses}`}>
        VANTICO
      </span>
    </span>
  );
}
