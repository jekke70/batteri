export type BatteryType = 'lifepo4' | 'agm';

export type WeatherMode = 'summer' | 'spring_autumn' | 'winter_cloudy';

export type ConnectivityVariant = 'router4g' | 'starlink';

export interface ConsumerItem {
  id: string;
  name: string;
  emoji: string;
  description: string;
  watts: number;
  enabled: boolean;
  /** Hours per day (for inverter, stored as hours e.g. 0.25 = 15 min) */
  hoursPerDay: number;
  minHours: number;
  maxHours: number;
  stepHours: number;
  /** Special mode for inverter (displays minutes + wattage options) */
  isInverter?: boolean;
  /** Special mode for 4G/5G Router vs Starlink */
  isConnectivity?: boolean;
  connectivityVariant?: ConnectivityVariant;
}

export interface CustomConsumer {
  id: string;
  name: string;
  watts: number;
  hoursPerDay: number;
  enabled: boolean;
}

export interface BatterySetupState {
  batteryType: BatteryType;
  capacityAh: number;
  solarWatts: number;
  weatherMode: WeatherMode;
  drivingHoursPerDay: number;
  alternatorAmps: number;
  consumers: ConsumerItem[];
  customConsumers: CustomConsumer[];
  activePresetId: string | null;
}

export type GasBottleType = 'p11' | 'pc10' | 'p6' | 'dual_p11';

export type GasSeasonTemp = 'summer' | 'cool_autumn' | 'freezing' | 'deep_winter';

export type WaterUsageStyle = 'frugal' | 'normal' | 'comfort';

export interface GasWaterState {
  bottleType: GasBottleType;
  bottleFillPercent: number;
  seasonTemp: GasSeasonTemp;
  gasHeating: boolean;
  gasFridge: boolean;
  waterTankLiters: number;
  waterFillPercent: number;
  peopleCount: number;
  waterUsageStyle: WaterUsageStyle;
}

export interface DayForecast {
  day: number;
  label: string;
  /** Usable battery percentage remaining (0-100%) */
  usablePercent: number;
  /** Physical total state of charge (e.g. 50-100% for AGM, 10-100% for LiFePO4) */
  physicalPercent: number;
  usableWhRemaining: number;
}

export interface SmartTip {
  id: string;
  title: string;
  body: string;
  impactLabel: string;
  category: 'save' | 'upgrade' | 'solar' | 'info';
}

export interface BatteryCalculationResult {
  nominalVoltage: number;
  usableRatio: number;
  usableAh: number;
  usableWh: number;
  totalWh: number;
  solarSunHours: number;
  solarWhPerDay: number;
  solarAhPerDay: number;
  drivingWhPerDay: number;
  drivingAhPerDay: number;
  totalChargeWhPerDay: number;
  totalChargeAhPerDay: number;
  totalConsumptionWhPerDay: number;
  totalConsumptionAhPerDay: number;
  netWhPerDay: number;
  netAhPerDay: number;
  isSelfSufficient: boolean;
  /** null if self-sufficient (unlimited) */
  daysAutonomous: number | null;
  /** Days without solar or driving (rainy stationary reserve) */
  noSunDaysReserve: number;
  statusLevel: 'great' | 'moderate' | 'low';
  dayForecasts: DayForecast[];
  tips: SmartTip[];
}

export interface GasWaterResult {
  gasCapacityKg: number;
  gasRemainingKg: number;
  gasKgPerDay: number;
  gasDays: number;
  waterRemainingLiters: number;
  waterLitersPerDay: number;
  waterDays: number;
}

export interface VehiclePreset {
  id: string;
  label: string;
  shortDesc: string;
  state: Omit<BatterySetupState, 'activePresetId'>;
}

export interface CrazyCamperApp {
  id: string;
  emoji: string;
  name: string;
  url: string;
  description: string;
  isCurrent?: boolean;
}
