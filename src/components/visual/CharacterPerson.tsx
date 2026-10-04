import Image from 'next/image';

export type CharacterPose =
  | 'raise-hand'
  | 'thoughtful'
  | 'arms-crossed'
  | 'presenting'
  | 'wrist-device'
  | 'open-gesture'
  | 'photographer'
  | 'editor'
  | 'director';

export type LegacyCharacterVariant = 'creator' | 'reader' | 'coordinator' | 'graduate';

export type CharacterPersonProps = {
  variant?: CharacterPose | LegacyCharacterVariant;
  title?: string;
  className?: string;
  priority?: boolean;
};

type CharacterConfig = {
  src: string;
  width: number;
  height: number;
  defaultAlt: string;
};

const CHARACTER_CONFIGS: Record<CharacterPose | LegacyCharacterVariant, CharacterConfig> = {
  // 6 Primary Approved Contra Gesture Sheet Personas
  'raise-hand': {
    src: '/images/characters/01-raise-hand.svg',
    width: 300,
    height: 293,
    defaultAlt: 'Ilustrasi karakter mengangkat tangan antusias',
  },
  'thoughtful': {
    src: '/images/characters/02-thoughtful.svg',
    width: 240,
    height: 283,
    defaultAlt: 'Ilustrasi karakter berefleksi memikirkan ide buku tahunan',
  },
  'arms-crossed': {
    src: '/images/characters/03-arms-crossed.svg',
    width: 240,
    height: 291,
    defaultAlt: 'Ilustrasi karakter melipat tangan dengan percaya diri',
  },
  'presenting': {
    src: '/images/characters/04-presenting.svg',
    width: 240,
    height: 283,
    defaultAlt: 'Ilustrasi karakter memandu dan mempresentasikan solusi',
  },
  'wrist-device': {
    src: '/images/characters/05-wrist-device.svg',
    width: 240,
    height: 290,
    defaultAlt: 'Ilustrasi karakter dengan jam tangan memantau jadwal',
  },
  'open-gesture': {
    src: '/images/characters/06-open-gesture.svg',
    width: 300,
    height: 291,
    defaultAlt: 'Ilustrasi karakter membuka tangan menyambut diskusi',
  },

  // Field Production Crew
  'photographer': {
    src: '/images/characters/production-photographer.svg',
    width: 240,
    height: 324,
    defaultAlt: 'Ilustrasi fotografer buku tahunan dengan kamera studio',
  },
  'editor': {
    src: '/images/characters/production-editor.svg',
    width: 240,
    height: 324,
    defaultAlt: 'Ilustrasi editor meninjau lembar layout cetak',
  },
  'director': {
    src: '/images/characters/production-director.svg',
    width: 240,
    height: 324,
    defaultAlt: 'Ilustrasi pengarah produksi memberi instruksi lapangan',
  },

  // Backward compatibility aliases for existing codebase
  'creator': {
    src: '/images/characters/04-presenting.svg',
    width: 240,
    height: 283,
    defaultAlt: 'Ilustrasi karakter memandu dan mempresentasikan solusi',
  },
  'reader': {
    src: '/images/characters/02-thoughtful.svg',
    width: 240,
    height: 283,
    defaultAlt: 'Ilustrasi karakter berefleksi memikirkan konsep',
  },
  'coordinator': {
    src: '/images/characters/03-arms-crossed.svg',
    width: 240,
    height: 291,
    defaultAlt: 'Ilustrasi koordinator siap mengatur jalannya proyek',
  },
  'graduate': {
    src: '/images/characters/01-raise-hand.svg',
    width: 300,
    height: 293,
    defaultAlt: 'Ilustrasi karakter merayakan momen kelulusan',
  },
};

export function CharacterPerson({
  variant = 'open-gesture',
  title,
  className = '',
  priority = false,
}: CharacterPersonProps) {
  const config = CHARACTER_CONFIGS[variant] || CHARACTER_CONFIGS['open-gesture'];
  const isDecorative = !title;

  return (
    <Image
      src={config.src}
      alt={title || config.defaultAlt}
      width={config.width}
      height={config.height}
      unoptimized
      priority={priority}
      aria-hidden={isDecorative ? true : undefined}
      role={title ? 'img' : undefined}
      className={`h-auto w-full object-contain select-none pointer-events-none ${className}`}
    />
  );
}
