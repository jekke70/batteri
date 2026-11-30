import type {
  BatterySetupState,
  ConsumerItem,
  CrazyCamperApp,
  GasBottleType,
  GasSeasonTemp,
  GasWaterState,
  VehiclePreset,
  WaterUsageStyle,
  WeatherMode,
} from '../types';

export const CRAZY_CAMPER_APPS: CrazyCamperApp[] = [
  {
    id: 'campsite-swe',
    emoji: '🗺',
    name: 'Campsite Swe',
    url: 'https://crazycamper.org',
    description: 'Hitta tusentals svenska ställplatser, campingar & tömningsstationer.',
  },
  {
    id: 'fricamping-kalkylatorn',
    emoji: '⚡',
    name: 'Fricamping- & Batterikalkylatorn',
    url: 'https://crazycamper.org',
    description: 'Räkna ut hur många dygn batteri, solceller & gasol räcker utan elstolpe.',
    isCurrent: true,
  },
  {
    id: 'lastviktskollen',
    emoji: '⚖️',
    name: 'Lastvikts- & Totalviktskollen',
    url: 'https://crazycamper.org',
    description: 'Räkna ut exakt lastvikt i husbil, plåtis och husvagn.',
  },
  {
    id: 'vart-ska-vi-aka',
    emoji: '🎲',
    name: 'Vart ska vi åka i helgen?',
    url: 'https://crazycamper.org',
    description: 'Snurra fram helgens perfekta campingmål med live-väder.',
  },
  {
    id: 'campingquizet',
    emoji: '🧠',
    name: 'Stora Camping- & Husbilsquizet',
    url: 'https://crazycamper.org',
    description: '550+ frågor på 7 språk & månadstävling.',
  },
  {
    id: 'campingchefen',
    emoji: '🏕',
    name: 'Crazy Camper: Campingchefen',
    url: 'https://crazycamper.org',
    description: 'Bygg och driv svenska campingplatser i ett mysigt tycoon-spel.',
  },
  {
    id: 'packa-overlev',
    emoji: '🚐',
    name: 'Packa & Överlev',
    url: 'https://crazycamper.org',
    description: 'Pussla ihop packningen i husbilen och klara vägäventyr.',
  },
  {
    id: 'campingcheck',
    emoji: '✅',
    name: 'CampingCheck',
    url: 'https://crazycamper.org',
    description: 'Smarta packlistor och avfärdskontroller inför resan.',
  },
];

export const WEATHER_MODES: Record<
  WeatherMode,
  {
    label: string;
    emoji: string;
    sunHours: number;
    rangeLabel: string;
    shortDesc: string;
  }
> = {
  summer: {
    label: 'Högsommar & Sol',
    emoji: '☀️',
    sunHours: 4.75,
    rangeLabel: 'ca 4,5–5 tim full effekt/dag',
    shortDesc: 'Klart sommarväder juni–augusti i Sverige',
  },
  spring_autumn: {
    label: 'Vår / Sensommar / Växlande',
    emoji: '⛅',
    sunHours: 2.75,
    rangeLabel: 'ca 2,5–3 tim/dag',
    shortDesc: 'Solglimtar och moln, maj eller september',
  },
  winter_cloudy: {
    label: 'Höst / Vinter / Mulet',
    emoji: '🌧',
    sunHours: 0.75,
    rangeLabel: 'ca 0,5–1 tim/dag',
    shortDesc: 'Låg sol eller gråmulet regnväder',
  },
};

export function createDefaultConsumers(): ConsumerItem[] {
  return [
    {
      id: 'fridge',
      name: 'Kompressorkylskåp',
      emoji: '❄️',
      description: 'Kylen står på dygnet runt, men kompressorn jobbar ca 8–10 h effektivt.',
      watts: 45,
      enabled: true,
      hoursPerDay: 9,
      minHours: 4,
      maxHours: 14,
      stepHours: 0.5,
    },
    {
      id: 'heater',
      name: 'Dieselvärmare / Truma-fläkt',
      emoji: '🔥',
      description: '12V styrning, bränslepump och cirkulationsfläkt under kyliga kvällar.',
      watts: 25,
      enabled: true,
      hoursPerDay: 4,
      minHours: 1,
      maxHours: 24,
      stepHours: 1,
    },
    {
      id: 'led',
      name: 'LED-belysning',
      emoji: '💡',
      description: 'Takspotlights, läslampor och mysbelysning i bodelen.',
      watts: 15,
      enabled: true,
      hoursPerDay: 4,
      minHours: 1,
      maxHours: 12,
      stepHours: 0.5,
    },
    {
      id: 'usb',
      name: 'Mobiler, surfplattor & kamera (USB)',
      emoji: '📱',
      description: 'Laddning av 2–3 enheter via 12V USB-uttag.',
      watts: 15,
      enabled: true,
      hoursPerDay: 3,
      minHours: 1,
      maxHours: 12,
      stepHours: 0.5,
    },
    {
      id: 'connectivity',
      name: '4G/5G-router / Starlink',
      emoji: '📡',
      description: 'Uppkoppling i husbilen — välj mellan strömsnål 4G/5G-router eller Starlink.',
      watts: 15,
      enabled: true,
      hoursPerDay: 8,
      minHours: 1,
      maxHours: 24,
      stepHours: 1,
      isConnectivity: true,
      connectivityVariant: 'router4g',
    },
    {
      id: 'tv',
      name: '12V TV / Streaming',
      emoji: '📺',
      description: 'Kvällsfilm eller nyheter på 12V-TV eller Chromecast.',
      watts: 30,
      enabled: false,
      hoursPerDay: 2,
      minHours: 0.5,
      maxHours: 10,
      stepHours: 0.5,
    },
    {
      id: 'inverter',
      name: 'Inverter: Kaffe / Hårfön / Elcykel',
      emoji: '☕',
      description: '230V via omvandlare — hög effekt under kort tid (t.ex. 1000 W i 15 min = 250 Wh).',
      watts: 1000,
      enabled: true,
      hoursPerDay: 0.25, // 15 minuter
      minHours: 5 / 60,
      maxHours: 120 / 60,
      stepHours: 5 / 60,
      isInverter: true,
    },
  ];
}

function buildConsumers(overrides: Record<string, Partial<ConsumerItem>>): ConsumerItem[] {
  return createDefaultConsumers().map((item) => ({
    ...item,
    ...(overrides[item.id] ?? {}),
  }));
}

export const DEFAULT_BATTERY_STATE: BatterySetupState = {
  batteryType: 'lifepo4',
  capacityAh: 200,
  solarWatts: 200,
  weatherMode: 'spring_autumn',
  drivingHoursPerDay: 0,
  alternatorAmps: 25,
  consumers: createDefaultConsumers(),
  customConsumers: [],
  activePresetId: 'platis-litium',
};

export const VEHICLE_PRESETS: VehiclePreset[] = [
  {
    id: 'platis-litium',
    label: 'Plåtis med Litium',
    shortDesc: '200 Ah LiFePO4 · 200 W solcell',
    state: {
      batteryType: 'lifepo4',
      capacityAh: 200,
      solarWatts: 200,
      weatherMode: 'spring_autumn',
      drivingHoursPerDay: 0,
      alternatorAmps: 25,
      consumers: buildConsumers({
        fridge: {enabled: true, hoursPerDay: 9},
        heater: {enabled: true, hoursPerDay: 4},
        led: {enabled: true, hoursPerDay: 4},
        usb: {enabled: true, hoursPerDay: 3},
        connectivity: {enabled: true, hoursPerDay: 8, watts: 15, connectivityVariant: 'router4g'},
        tv: {enabled: false, hoursPerDay: 2},
        inverter: {enabled: true, hoursPerDay: 0.25, watts: 1000},
      }),
      customConsumers: [],
    },
  },
  {
    id: 'husbil-agm-solcell',
    label: 'Husbil med AGM & Solcell',
    shortDesc: '180 Ah AGM · 160 W solcell',
    state: {
      batteryType: 'agm',
      capacityAh: 180,
      solarWatts: 160,
      weatherMode: 'spring_autumn',
      drivingHoursPerDay: 0.5,
      alternatorAmps: 25,
      consumers: buildConsumers({
        fridge: {enabled: true, hoursPerDay: 9},
        heater: {enabled: true, hoursPerDay: 3},
        led: {enabled: true, hoursPerDay: 4},
        usb: {enabled: true, hoursPerDay: 3},
        connectivity: {enabled: true, hoursPerDay: 6, watts: 15, connectivityVariant: 'router4g'},
        tv: {enabled: true, hoursPerDay: 2},
        inverter: {enabled: false, hoursPerDay: 0.25, watts: 1000},
      }),
      customConsumers: [],
    },
  },
  {
    id: 'husvagn-standard',
    label: 'Husvagn standard',
    shortDesc: '100 Ah AGM · Gasolkyl (ej 12V-kyl)',
    state: {
      batteryType: 'agm',
      capacityAh: 100,
      solarWatts: 0,
      weatherMode: 'summer',
      drivingHoursPerDay: 0,
      alternatorAmps: 20,
      consumers: buildConsumers({
        fridge: {enabled: false, hoursPerDay: 9},
        heater: {enabled: true, hoursPerDay: 2},
        led: {enabled: true, hoursPerDay: 4},
        usb: {enabled: true, hoursPerDay: 3},
        connectivity: {enabled: false, hoursPerDay: 6, watts: 15, connectivityVariant: 'router4g'},
        tv: {enabled: true, hoursPerDay: 2},
        inverter: {enabled: false, hoursPerDay: 0.25, watts: 1000},
      }),
      customConsumers: [],
    },
  },
];

export const GAS_BOTTLES: Record<GasBottleType, {label: string; kg: number; desc: string}> = {
  p11: {label: 'P11 Stål', kg: 11, desc: 'Klassisk svensk 11 kg flaska'},
  pc10: {label: 'PC10 Komposit', kg: 10, desc: 'Lättviktsflaska med 10 kg gasol'},
  p6: {label: 'P6 Kompakt', kg: 6, desc: 'Mindre 6 kg flaska för plåtis/sommar'},
  dual_p11: {label: '2× P11 (Duocontrol)', kg: 22, desc: 'Dubbla P11-flaskor (22 kg totalt)'},
};

export const GAS_SEASONS: Record<
  GasSeasonTemp,
  {label: string; emoji: string; tempRange: string; heatingKgPerDay: number}
> = {
  summer: {
    label: 'Sommar',
    emoji: '☀️',
    tempRange: '+15° till +25°C',
    heatingKgPerDay: 0.1,
  },
  cool_autumn: {
    label: 'Vår / Kylig höst',
    emoji: '🍂',
    tempRange: '+5° till +14°C',
    heatingKgPerDay: 1.0,
  },
  freezing: {
    label: 'Sen höst / Nollgradigt',
    emoji: '❄️',
    tempRange: '-2° till +4°C',
    heatingKgPerDay: 2.4,
  },
  deep_winter: {
    label: 'Vintercamping',
    emoji: '🥶',
    tempRange: '-10°C och kallare',
    heatingKgPerDay: 4.0,
  },
};

export const WATER_STYLES: Record<
  WaterUsageStyle,
  {label: string; emoji: string; litersPerPersonPerDay: number; desc: string}
> = {
  frugal: {
    label: 'Sparsam',
    emoji: '💧',
    litersPerPersonPerDay: 12,
    desc: 'Dryck, lätt disk & handtvätt (ingen dusch i bilen)',
  },
  normal: {
    label: 'Normal',
    emoji: '🚿',
    litersPerPersonPerDay: 22,
    desc: 'Matlagning, disk & snabb dusch varannan dag',
  },
  comfort: {
    label: 'Bekväm',
    emoji: '🛁',
    litersPerPersonPerDay: 36,
    desc: 'Daglig kort dusch, matlagning & normal disk',
  },
};

export const DEFAULT_GAS_WATER_STATE: GasWaterState = {
  bottleType: 'p11',
  bottleFillPercent: 100,
  seasonTemp: 'cool_autumn',
  gasHeating: true,
  gasFridge: false,
  waterTankLiters: 100,
  waterFillPercent: 100,
  peopleCount: 2,
  waterUsageStyle: 'normal',
};
