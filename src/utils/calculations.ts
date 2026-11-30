import {GAS_BOTTLES, GAS_SEASONS, WATER_STYLES, WEATHER_MODES} from '../data/presets';
import type {
  BatteryCalculationResult,
  BatterySetupState,
  DayForecast,
  GasWaterResult,
  GasWaterState,
  SmartTip,
} from '../types';

/** Format number with Swedish comma decimal separator */
export function formatSv(value: number, decimals = 1): string {
  if (!Number.isFinite(value)) return '∞';
  return value.toLocaleString('sv-SE', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

export function formatIntSv(value: number): string {
  return Math.round(value).toLocaleString('sv-SE');
}

function computeCoreMetrics(state: BatterySetupState) {
  const nominalVoltage = state.batteryType === 'lifepo4' ? 12.8 : 12.0;
  const usableRatio = state.batteryType === 'lifepo4' ? 0.9 : 0.5;

  const usableAh = state.capacityAh * usableRatio;
  const usableWh = usableAh * nominalVoltage;
  const totalWh = state.capacityAh * nominalVoltage;

  const solarSunHours = WEATHER_MODES[state.weatherMode].sunHours;
  const solarWhPerDay = state.solarWatts * solarSunHours;
  const solarAhPerDay = solarWhPerDay / nominalVoltage;

  const drivingWhPerDay = state.drivingHoursPerDay * state.alternatorAmps * nominalVoltage;
  const drivingAhPerDay = state.drivingHoursPerDay * state.alternatorAmps;

  const totalChargeWhPerDay = solarWhPerDay + drivingWhPerDay;
  const totalChargeAhPerDay = totalChargeWhPerDay / nominalVoltage;

  const standardConsumptionWh = state.consumers.reduce(
    (sum, item) => (item.enabled ? sum + item.watts * item.hoursPerDay : sum),
    0
  );
  const customConsumptionWh = state.customConsumers.reduce(
    (sum, item) => (item.enabled ? sum + item.watts * item.hoursPerDay : sum),
    0
  );

  const totalConsumptionWhPerDay = standardConsumptionWh + customConsumptionWh;
  const totalConsumptionAhPerDay = totalConsumptionWhPerDay / nominalVoltage;

  const netWhPerDay = totalChargeWhPerDay - totalConsumptionWhPerDay;
  const netAhPerDay = netWhPerDay / nominalVoltage;

  const isSelfSufficient = totalConsumptionWhPerDay === 0 || netWhPerDay >= 0;
  const daysAutonomous = isSelfSufficient ? null : usableWh / Math.abs(netWhPerDay);

  const noSunDaysReserve =
    totalConsumptionWhPerDay > 0 ? usableWh / totalConsumptionWhPerDay : 99;

  return {
    nominalVoltage,
    usableRatio,
    usableAh,
    usableWh,
    totalWh,
    solarSunHours,
    solarWhPerDay,
    solarAhPerDay,
    drivingWhPerDay,
    drivingAhPerDay,
    totalChargeWhPerDay,
    totalChargeAhPerDay,
    totalConsumptionWhPerDay,
    totalConsumptionAhPerDay,
    netWhPerDay,
    netAhPerDay,
    isSelfSufficient,
    daysAutonomous,
    noSunDaysReserve,
  };
}

function buildSmartTips(
  state: BatterySetupState,
  metrics: ReturnType<typeof computeCoreMetrics>
): SmartTip[] {
  const tips: SmartTip[] = [];
  const {
    usableWh,
    netWhPerDay,
    isSelfSufficient,
    daysAutonomous,
    nominalVoltage,
    solarSunHours,
    totalConsumptionWhPerDay,
    noSunDaysReserve,
  } = metrics;

  const currentDays = daysAutonomous ?? 99;

  // Tip 1: Inverter savings
  const inverter = state.consumers.find((c) => c.id === 'inverter');
  if (inverter && inverter.enabled && inverter.watts * inverter.hoursPerDay >= 80) {
    const savedWh = Math.round(inverter.watts * inverter.hoursPerDay);
    const newNet = netWhPerDay + savedWh;
    if (isSelfSufficient) {
      const reserveBoost =
        totalConsumptionWhPerDay - savedWh > 0
          ? usableWh / (totalConsumptionWhPerDay - savedWh) - noSunDaysReserve
          : 0;
      tips.push({
        id: 'tip-inverter-self',
        title: 'Skippa invertern mulna dagar',
        body: `Invertern drar ${formatIntSv(savedWh)} Wh/dygn. Brygger du kaffe på gasol vid regnväder vinner du +${formatSv(Math.max(0.2, reserveBoost), 1)} extra dygn i batterireserv.`,
        impactLabel: `Sparar ${formatIntSv(savedWh)} Wh/dygn`,
        category: 'save',
      });
    } else if (newNet >= 0) {
      tips.push({
        id: 'tip-inverter-unlimited',
        title: 'Brygg kaffe på gasol istället för inverter',
        body: `Stänger du av invertern sparar du ${formatIntSv(savedWh)} Wh/dygn — då blir du helt självförsörjande utan elstolpe!`,
        impactLabel: 'Blir självförsörjande',
        category: 'save',
      });
    } else {
      const newDays = usableWh / Math.abs(newNet);
      const diff = newDays - currentDays;
      tips.push({
        id: 'tip-inverter-days',
        title: 'Stäng av invertern & brygg kaffe på gasol',
        body: `Stänger du av invertern sparar du ${formatIntSv(savedWh)} Wh/dygn och får +${formatSv(diff, 1)} extra dygn (totalt ${formatSv(newDays, 1)} dygn).`,
        impactLabel: `+${formatSv(diff, 1)} extra dygn`,
        category: 'save',
      });
    }
  }

  // Tip 2: Starlink vs 4G/5G router
  const conn = state.consumers.find((c) => c.id === 'connectivity');
  if (conn && conn.enabled && conn.connectivityVariant === 'starlink' && conn.hoursPerDay >= 4) {
    const savedWh = Math.round((45 - 15) * conn.hoursPerDay);
    const newNet = netWhPerDay + savedWh;
    if (!isSelfSufficient) {
      if (newNet >= 0) {
        tips.push({
          id: 'tip-starlink-unlimited',
          title: 'Byt Starlink mot 4G/5G-router där täckning finns',
          body: `En 4G/5G-router drar 15 W istället för Starlinks 45 W. Det sparar ${formatIntSv(savedWh)} Wh/dygn och gör dig självförsörjande!`,
          impactLabel: 'Blir självförsörjande',
          category: 'save',
        });
      } else {
        const newDays = usableWh / Math.abs(newNet);
        const diff = newDays - currentDays;
        tips.push({
          id: 'tip-starlink-days',
          title: 'Använd 4G/5G-router istället för Starlink',
          body: `Du sparar ${formatIntSv(savedWh)} Wh/dygn genom att bara köra Starlink när mobiltäckning saknas — ger +${formatSv(diff, 1)} extra dygn.`,
          impactLabel: `+${formatSv(diff, 1)} extra dygn`,
          category: 'save',
        });
      }
    }
  }

  // Tip 3: Upgrade AGM -> LiFePO4
  if (state.batteryType === 'agm' && !isSelfSufficient) {
    const liUsableWh = state.capacityAh * 0.9 * 12.8;
    const newDays = liUsableWh / Math.abs(netWhPerDay);
    tips.push({
      id: 'tip-agm-to-lifepo4',
      title: `Uppgradera från AGM till ${state.capacityAh} Ah Litium (LiFePO4)`,
      body: `Med ett ${state.capacityAh} Ah Litiumbatteri kan du nyttja 90 % istället för 50 %. Din fricampingtid ökar från ${formatSv(currentDays, 1)} till ${formatSv(newDays, 1)} dygn!`,
      impactLabel: `${formatSv(currentDays, 1)} → ${formatSv(newDays, 1)} dygn`,
      category: 'upgrade',
    });
  }

  // Tip 4: Add +100 Ah LiFePO4 battery (when already LiFePO4 and not self-sufficient)
  if (state.batteryType === 'lifepo4' && !isSelfSufficient) {
    const extraWh = 100 * 0.9 * 12.8;
    const newDays = (usableWh + extraWh) / Math.abs(netWhPerDay);
    tips.push({
      id: 'tip-extra-100ah',
      title: 'Utöka batteribanken med +100 Ah Litium',
      body: `Med ett extra 100 Ah Litiumbatteri ökar din tid utan elstolpe från ${formatSv(currentDays, 1)} till ${formatSv(newDays, 1)} dygn (+${formatSv(newDays - currentDays, 1)} dygn).`,
      impactLabel: `${formatSv(currentDays, 1)} → ${formatSv(newDays, 1)} dygn`,
      category: 'upgrade',
    });
  }

  // Tip 5: Solar panel boost (if < 400W and not self-sufficient)
  if (!isSelfSufficient && state.solarWatts < 400) {
    const addedSolarW = 200;
    const addedWh = Math.round(addedSolarW * solarSunHours);
    const newNet = netWhPerDay + addedWh;
    if (newNet >= 0) {
      tips.push({
        id: 'tip-solar-unlimited',
        title: `Lägg till ${addedSolarW} W solcell på taket`,
        body: `Ytterligare ${addedSolarW} W solceller ger +${formatIntSv(addedWh)} Wh/dygn i valt väderläge — tillräckligt för att bli helt självförsörjande!`,
        impactLabel: 'Blir självförsörjande',
        category: 'solar',
      });
    } else if (addedWh >= 100) {
      const newDays = usableWh / Math.abs(newNet);
      const diff = newDays - currentDays;
      tips.push({
        id: 'tip-solar-days',
        title: `Komplettera med +${addedSolarW} W solcell (eller vikbar panel)`,
        body: `Ger +${formatIntSv(addedWh)} Wh/dygn i detta väderläge och förlänger din fricamping från ${formatSv(currentDays, 1)} till ${formatSv(newDays, 1)} dygn.`,
        impactLabel: `+${formatSv(diff, 1)} extra dygn`,
        category: 'solar',
      });
    }
  }

  // Tip 6: Short daily drive boost
  if (!isSelfSufficient && state.drivingHoursPerDay < 1 && tips.length < 3) {
    const addedDriveWh = Math.round(1 * state.alternatorAmps * nominalVoltage);
    const newNet = netWhPerDay + addedDriveWh;
    if (newNet >= 0) {
      tips.push({
        id: 'tip-drive-unlimited',
        title: '1 timmes körning ger full återhämtning',
        body: `En timmes bilfärd med DC-DC-laddare (${state.alternatorAmps} A) fyller på ca ${formatIntSv(addedDriveWh)} Wh och täcker hela ditt dagliga underskott.`,
        impactLabel: `+${formatIntSv(addedDriveWh)} Wh/tim`,
        category: 'info',
      });
    } else {
      const newDays = usableWh / Math.abs(newNet);
      tips.push({
        id: 'tip-drive-days',
        title: 'Utflykt med bilen laddar batteriet snabbt',
        body: `Kör du 1 timme om dagen får du +${formatIntSv(addedDriveWh)} Wh via generatorn/DC-DC och ökar tiden till ${formatSv(newDays, 1)} dygn.`,
        impactLabel: `→ ${formatSv(newDays, 1)} dygn`,
        category: 'info',
      });
    }
  }

  // Self-sufficient tips (always helpful & concrete!)
  if (isSelfSufficient) {
    tips.push({
      id: 'tip-cloudy-reserve',
      title: 'Din regnväders-reserv utan sol',
      body: `Skulle det bli helt regnmulet utan någon sol eller körning klarar batteribanken din förbrukning i ca ${formatSv(noSunDaysReserve, 1)} dygn på ren lagrad energi.`,
      impactLabel: `${formatSv(noSunDaysReserve, 1)} dygn reserv`,
      category: 'info',
    });

    if (state.weatherMode === 'summer') {
      const autumnSolar = state.solarWatts * WEATHER_MODES.spring_autumn.sunHours;
      const autumnNet = autumnSolar + metrics.drivingWhPerDay - totalConsumptionWhPerDay;
      if (autumnNet < 0) {
        const autumnDays = usableWh / Math.abs(autumnNet);
        tips.push({
          id: 'tip-autumn-check',
          title: 'Så funkar det under vår & sensommar',
          body: `Vid växlande molnighet (vår/höst) räcker samma utrustning i ca ${formatSv(autumnDays, 1)} dygn. Testa att klicka på väderläget i Steg 1 för att planera höstresan!`,
          impactLabel: `${formatSv(autumnDays, 1)} dygn vår/höst`,
          category: 'solar',
        });
      } else {
        tips.push({
          id: 'tip-surplus-ebike',
          title: 'Du har ett fint energiöverskott',
          body: `Med +${formatIntSv(metrics.netWhPerDay)} Wh/dygn i överskott kan du passa på att ladda elcykelbatterier eller powerbanks mitt på dagen när solen står som högst.`,
          impactLabel: `+${formatIntSv(metrics.netWhPerDay)} Wh överskott`,
          category: 'solar',
        });
      }
    } else if (tips.length < 3) {
      tips.push({
        id: 'tip-mppt-angle',
        title: 'Maximera solen med ren panel & skuggfri parkering',
        body: `Även en smal gren som skuggar en del av solcellen kan halvera effekten. Parkera fritt mot söder och håll panelen ren från pollen.`,
        impactLabel: 'Upp till +30 % sol',
        category: 'solar',
      });
    }
  }

  // Fallback tip if we still have fewer than 3
  if (tips.length < 3) {
    const fridge = state.consumers.find((c) => c.id === 'fridge');
    if (fridge && fridge.enabled) {
      tips.push({
        id: 'tip-fridge-night',
        title: 'Spara ström på kompressorkylen',
        body: `Ställ kylen i nattläge efter solnedgång och kyl ner mat & dryck ordentligt före avfärd — det kan minska kylens förbrukning med 15–20 %.`,
        impactLabel: 'Sparar ~70 Wh/dygn',
        category: 'save',
      });
    } else {
      tips.push({
        id: 'tip-battery-monitor',
        title: 'Håll koll med en shunt / batterimonitor',
        body: `En smart batterimonitor med Bluetooth (shunt) visar exakt hur många ampere du drar i realtid så du slipper gissa hur mycket som är kvar.`,
        impactLabel: 'Full kontroll',
        category: 'info',
      });
    }
  }

  return tips.slice(0, 3);
}

export function calculateBatteryResult(state: BatterySetupState): BatteryCalculationResult {
  const metrics = computeCoreMetrics(state);
  const {
    usableWh,
    usableRatio,
    netWhPerDay,
    isSelfSufficient,
    daysAutonomous,
  } = metrics;

  // Build day-by-day battery forecast (Start + Dag 1 to Dag 6)
  const dayForecasts: DayForecast[] = [];
  const minPhysicalPercent = Math.round((1 - usableRatio) * 100); // 10% for LiFePO4, 50% for AGM

  for (let day = 0; day <= 6; day++) {
    let whLeft = usableWh;
    if (day > 0) {
      if (isSelfSufficient) {
        whLeft = usableWh;
      } else {
        whLeft = Math.max(0, usableWh + netWhPerDay * day);
      }
    }
    const usablePercent = usableWh > 0 ? Math.round((whLeft / usableWh) * 100) : 0;
    const physicalPercent = Math.round(
      minPhysicalPercent + (usablePercent / 100) * (100 - minPhysicalPercent)
    );

    dayForecasts.push({
      day,
      label: day === 0 ? 'Start' : `Dag ${day}`,
      usablePercent,
      physicalPercent,
      usableWhRemaining: Math.round(whLeft),
    });
  }

  let statusLevel: 'great' | 'moderate' | 'low' = 'great';
  if (!isSelfSufficient && daysAutonomous !== null) {
    if (daysAutonomous < 2) {
      statusLevel = 'low';
    } else if (daysAutonomous < 4) {
      statusLevel = 'moderate';
    } else {
      statusLevel = 'great';
    }
  }

  const tips = buildSmartTips(state, metrics);

  return {
    ...metrics,
    statusLevel,
    dayForecasts,
    tips,
  };
}

export function calculateGasWaterResult(state: GasWaterState): GasWaterResult {
  const bottle = GAS_BOTTLES[state.bottleType];
  const season = GAS_SEASONS[state.seasonTemp];
  const waterStyle = WATER_STYLES[state.waterUsageStyle];

  const gasCapacityKg = bottle.kg;
  const gasRemainingKg = (gasCapacityKg * state.bottleFillPercent) / 100;

  // Cooking + hot water scales modestly with people
  const cookingAndHotWaterKg = 0.14 + (state.peopleCount - 1) * 0.04;
  const heatingKg = state.gasHeating ? season.heatingKgPerDay : 0;
  const fridgeKg = state.gasFridge ? 0.35 : 0;

  const gasKgPerDay = Math.max(0.1, cookingAndHotWaterKg + heatingKg + fridgeKg);
  const gasDays = gasRemainingKg / gasKgPerDay;

  const waterRemainingLiters = (state.waterTankLiters * state.waterFillPercent) / 100;
  const waterLitersPerDay = state.peopleCount * waterStyle.litersPerPersonPerDay;
  const waterDays = waterLitersPerDay > 0 ? waterRemainingLiters / waterLitersPerDay : 0;

  return {
    gasCapacityKg,
    gasRemainingKg,
    gasKgPerDay,
    gasDays,
    waterRemainingLiters,
    waterLitersPerDay,
    waterDays,
  };
}

export function buildShareSummaryText(
  batteryState: BatterySetupState,
  batteryResult: BatteryCalculationResult,
  gasWaterState: GasWaterState,
  gasWaterResult: GasWaterResult
): string {
  const batteryLabel =
    batteryState.batteryType === 'lifepo4' ? 'Litium (LiFePO4)' : 'AGM / Gel / Bly-syra';
  const weather = WEATHER_MODES[batteryState.weatherMode];
  const bottle = GAS_BOTTLES[gasWaterState.bottleType];

  const autonomyHeadline = batteryResult.isSelfSufficient
    ? '♾️ Obegränsat (Självförsörjande!)'
    : `🏕 ${formatSv(batteryResult.daysAutonomous ?? 0, 1)} dygn utan elstolpe`;

  const netSign = batteryResult.netWhPerDay >= 0 ? '+' : '';

  return [
    '⚡ Min fricamping-uträkning (Crazy Camper)',
    '──────────────────────────',
    `Resultat el: ${autonomyHeadline}`,
    `🔋 Batteri: ${batteryState.capacityAh} Ah ${batteryLabel} (${formatIntSv(batteryResult.usableWh)} Wh användbart)`,
    `☀️ Solceller: ${batteryState.solarWatts} W (${weather.emoji} ${weather.label} → +${formatIntSv(batteryResult.solarWhPerDay)} Wh/dygn)`,
    batteryState.drivingHoursPerDay > 0
      ? `🚐 Körning: ${formatSv(batteryState.drivingHoursPerDay, 1)} h/dygn (+${formatIntSv(batteryResult.drivingWhPerDay)} Wh/dygn)`
      : null,
    `📉 Förbrukning: ${formatIntSv(batteryResult.totalConsumptionWhPerDay)} Wh/dygn (${formatSv(batteryResult.totalConsumptionAhPerDay, 1)} Ah)`,
    `⚖️ Energibalans: ${netSign}${formatIntSv(batteryResult.netWhPerDay)} Wh/dygn (${netSign}${formatSv(batteryResult.netAhPerDay, 1)} Ah)`,
    '',
    `🔥 Gasol (${bottle.label}, ${gasWaterState.bottleFillPercent} %): ca ${formatSv(gasWaterResult.gasDays, 1)} dygn`,
    `💧 Färskvatten (${gasWaterState.waterTankLiters} L, ${gasWaterState.peopleCount} pers): ca ${formatSv(gasWaterResult.waterDays, 1)} dygn`,
    '',
    'Räkna ut ditt eget fordon gratis hos Crazy Camper: https://app.crazycamper.org',
  ]
    .filter((line): line is string => line !== null)
    .join('\n');
}
