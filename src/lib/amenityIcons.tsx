import type { LucideIcon } from 'lucide-react';
import {
  Bath,
  BedDouble,
  Car,
  CheckCircle2,
  Coffee,
  Dumbbell,
  Flame,
  LampDesk,
  PawPrint,
  ShieldCheck,
  Snowflake,
  Sparkles,
  Tv,
  Utensils,
  Waves,
  Wifi,
  Wind,
} from 'lucide-react';

const AMENITY_ICON_RULES: { keywords: string[]; icon: LucideIcon }[] = [
  { keywords: ['wifi', 'wi-fi', 'internet', 'broadband'], icon: Wifi },
  { keywords: ['pool', 'swim'], icon: Waves },
  { keywords: ['parking', 'valet', 'garage'], icon: Car },
  { keywords: ['ac', 'air condition', 'air-condition', 'cooling'], icon: Snowflake },
  { keywords: ['breakfast', 'coffee', 'tea', 'cafe'], icon: Coffee },
  { keywords: ['restaurant', 'dining', 'room service', 'kitchen', 'meal'], icon: Utensils },
  { keywords: ['gym', 'fitness', 'workout'], icon: Dumbbell },
  { keywords: ['spa', 'wellness', 'massage', 'sauna'], icon: Sparkles },
  { keywords: ['tv', 'television', 'netflix', 'cable'], icon: Tv },
  { keywords: ['heater', 'heating', 'fireplace', 'geyser'], icon: Flame },
  { keywords: ['bath', 'tub', 'jacuzzi', 'shower'], icon: Bath },
  { keywords: ['balcony', 'terrace', 'fan', 'breeze', 'ventilat'], icon: Wind },
  { keywords: ['desk', 'workspace', 'work'], icon: LampDesk },
  { keywords: ['pet', 'dog', 'cat'], icon: PawPrint },
  { keywords: ['security', 'cctv', 'safe', 'locker', '24/7', 'guard'], icon: ShieldCheck },
  { keywords: ['bed', 'linen', 'king', 'queen'], icon: BedDouble },
];

export function getAmenityIcon(amenity: string): LucideIcon {
  const normalized = amenity.trim().toLowerCase();
  for (const rule of AMENITY_ICON_RULES) {
    if (rule.keywords.some((kw) => normalized.includes(kw))) {
      return rule.icon;
    }
  }
  return CheckCircle2;
}
