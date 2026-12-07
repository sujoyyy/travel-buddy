import {
  AccommodationPreference,
  BudgetBreakdown,
  BudgetCategoryItem,
  PlannedDay,
  TransportMode,
  TripPlanInput,
} from "./types";

interface BudgetModelHints {
  estimatedOneWayTransportPerPersonInr?: number;
  estimatedNightlyHotelInr?: number;
  estimatedDailyLocalTransitPerPersonInr?: number;
  estimatedDailyFoodPerPersonInr?: number;
  estimatedActivitiesTotalInr?: number;
}

const ACCOMMODATION_RATES: Record<AccommodationPreference, number> = {
  "Hostel / Budget": 1100,
  "Boutique Homestay": 2200,
  "3-Star Hotel": 3500,
  "4-Star / Resort": 6200,
  "Luxury Heritage": 13000,
};

function defaultOneWayTransportCost(mode: TransportMode, distanceKm: number | null): number {
  const km = distanceKm ?? 650;
  switch (mode) {
    case "Flight + Cab":
      return Math.round(Math.min(11500, Math.max(3800, 2600 + km * 3.1)) / 100) * 100;
    case "Train (IRCTC)":
      return Math.round(Math.min(2800, Math.max(550, 250 + km * 1.15)) / 50) * 50;
    case "Volvo / Bus":
      return Math.round(Math.min(2400, Math.max(500, 250 + km * 1.1)) / 50) * 50;
    case "Self-drive / Road Trip":
      return Math.round(Math.max(1200, km * 9.5) / 100) * 100;
  }
}

export function calculateTripBudget(
  input: TripPlanInput,
  days: PlannedDay[],
  distanceKm: number | null,
  hints: BudgetModelHints
): BudgetBreakdown {
  const { travellers, travellerType, nights, totalDays, transport, accommodationPreference, pace, budget } = input;

  // 1. Outbound & Return transport
  const isRoadTrip = transport === "Self-drive / Road Trip";
  const baseOneWay =
    hints.estimatedOneWayTransportPerPersonInr && hints.estimatedOneWayTransportPerPersonInr > 300
      ? Math.round(
          (hints.estimatedOneWayTransportPerPersonInr +
            defaultOneWayTransportCost(transport, distanceKm)) /
            2
        )
      : defaultOneWayTransportCost(transport, distanceKm);

  const outboundTotal = isRoadTrip
    ? Math.max(1200, Math.round(((distanceKm ?? 500) * 9.5) / 100) * 100 * Math.ceil(travellers / 4))
    : baseOneWay * travellers;

  const returnTotal = outboundTotal;

  // 2. Accommodation (rooms needed based on travellerType + count, never double-counted)
  const roomsNeeded =
    travellerType === "Solo"
      ? 1
      : Math.max(1, Math.ceil(travellers / 2));

  const baselineNightly = ACCOMMODATION_RATES[accommodationPreference];
  const nightlyRate =
    hints.estimatedNightlyHotelInr && hints.estimatedNightlyHotelInr > 500
      ? Math.round((hints.estimatedNightlyHotelInr + baselineNightly) / 2)
      : baselineNightly;

  const accommodationTotal = nights > 0 ? nights * nightlyRate * roomsNeeded : 0;

  // 3. Local transportation (cabs/autos/metro scaled by pace & group size)
  const dailyLocalBase =
    hints.estimatedDailyLocalTransitPerPersonInr && hints.estimatedDailyLocalTransitPerPersonInr > 100
      ? hints.estimatedDailyLocalTransitPerPersonInr
      : pace === "Packed"
        ? 650
        : pace === "Balanced"
          ? 450
          : 300;
  const localGroups = Math.ceil(travellers / 3);
  const localTransportTotal = Math.round(dailyLocalBase * totalDays * localGroups);

  // 4. Food & dining (scales with travellers, days, food preference & tier)
  const isPremiumStay =
    accommodationPreference === "4-Star / Resort" || accommodationPreference === "Luxury Heritage";
  const defaultFoodPerDay = isPremiumStay
    ? 1600
    : accommodationPreference === "Hostel / Budget"
      ? 600
      : 1000;
  const dailyFood =
    hints.estimatedDailyFoodPerPersonInr && hints.estimatedDailyFoodPerPersonInr > 250
      ? Math.round((hints.estimatedDailyFoodPerPersonInr + defaultFoodPerDay) / 2)
      : defaultFoodPerDay;
  const foodTotal = Math.round(dailyFood * totalDays * travellers);

  // 5. Attraction entry fees summed directly from planned stops × travellers
  const perPersonEntryFees = days.reduce(
    (sum, d) => sum + d.stops.reduce((s, stop) => s + Math.max(0, stop.entryFeeInr || 0), 0),
    0
  );
  const entryFeesTotal = Math.max(0, Math.round(perPersonEntryFees * travellers));

  // 6. Activities & experiences
  const activitiesTotal =
    hints.estimatedActivitiesTotalInr && hints.estimatedActivitiesTotalInr >= 0
      ? Math.round(hints.estimatedActivitiesTotalInr)
      : (pace === "Packed" ? 900 : pace === "Balanced" ? 600 : 350) * travellers;

  // 7. Miscellaneous & 8. Contingency (5%)
  const miscTotal = Math.round(300 * totalDays * travellers);
  const subtotal =
    outboundTotal +
    returnTotal +
    accommodationTotal +
    localTransportTotal +
    foodTotal +
    entryFeesTotal +
    activitiesTotal +
    miscTotal;
  const contingencyTotal = Math.round(subtotal * 0.05);

  const items: BudgetCategoryItem[] = [
    {
      category: "Outbound transport",
      amountInr: outboundTotal,
      perPersonInr: Math.round(outboundTotal / travellers),
      basis: isRoadTrip
        ? `Estimated fuel & tolls for ${Math.ceil(travellers / 4)} vehicle(s) (~${distanceKm ?? 500} km)`
        : `${travellers} × est. ₹${Math.round(outboundTotal / travellers).toLocaleString("en-IN")} (${transport})`,
      isEstimate: true,
    },
    {
      category: "Return transport",
      amountInr: returnTotal,
      perPersonInr: Math.round(returnTotal / travellers),
      basis: `Return leg via ${transport} for ${travellers} traveller(s)`,
      isEstimate: true,
    },
    {
      category: "Accommodation",
      amountInr: accommodationTotal,
      perPersonInr: Math.round(accommodationTotal / travellers),
      basis:
        nights > 0
          ? `${nights} night(s) × ${roomsNeeded} room(s) × est. ₹${nightlyRate.toLocaleString("en-IN")}/night (${accommodationPreference})`
          : "Same-day return (0 nights)",
      isEstimate: true,
    },
    {
      category: "Local transportation",
      amountInr: localTransportTotal,
      perPersonInr: Math.round(localTransportTotal / travellers),
      basis: `${totalDays} days local cabs/metro/auto (${pace} pace)`,
      isEstimate: true,
    },
    {
      category: "Food and dining",
      amountInr: foodTotal,
      perPersonInr: Math.round(foodTotal / travellers),
      basis: `${totalDays} days × ${travellers} traveller(s) × est. ₹${dailyFood.toLocaleString("en-IN")}/day`,
      isEstimate: true,
    },
    {
      category: "Attraction entry fees",
      amountInr: entryFeesTotal,
      perPersonInr: Math.round(entryFeesTotal / travellers),
      basis: `Sum of planned stop entry fees (est. ₹${perPersonEntryFees.toLocaleString("en-IN")}/person × ${travellers})`,
      isEstimate: true,
    },
    {
      category: "Activities and experiences",
      amountInr: activitiesTotal,
      perPersonInr: Math.round(activitiesTotal / travellers),
      basis: "Guided walks, boating, or local cultural experiences",
      isEstimate: true,
    },
    {
      category: "Miscellaneous",
      amountInr: miscTotal,
      perPersonInr: Math.round(miscTotal / travellers),
      basis: `Bottled water, tips, snacks (~₹300/person/day × ${totalDays}d)`,
      isEstimate: true,
    },
    {
      category: "Contingency",
      amountInr: contingencyTotal,
      perPersonInr: Math.round(contingencyTotal / travellers),
      basis: "5% buffer for fare fluctuations & last-minute changes",
      isEstimate: true,
    },
  ];

  const totalCostInr = items.reduce((s, item) => s + item.amountInr, 0);
  const costPerPersonInr = Math.round(totalCostInr / travellers);
  const differenceInr = budget - totalCostInr;
  const withinBudget = differenceInr >= 0;

  const overBudgetReasons: string[] = [];
  const overBudgetAlternatives: string[] = [];

  if (!withinBudget) {
    const sorted = [...items].sort((a, b) => b.amountInr - a.amountInr).slice(0, 2);
    overBudgetReasons.push(
      `Estimated total (₹${totalCostInr.toLocaleString("en-IN")}) exceeds your ₹${budget.toLocaleString("en-IN")} budget by ₹${Math.abs(differenceInr).toLocaleString("en-IN")}, mainly driven by ${sorted.map((s) => `${s.category} (₹${s.amountInr.toLocaleString("en-IN")})`).join(" and ")}.`
    );

    if (transport === "Flight + Cab") {
      overBudgetAlternatives.push(
        "Switch outbound & return transport from Flight + Cab to Train (IRCTC) or overnight Volvo to reduce transit spend significantly."
      );
    }
    if (
      accommodationPreference === "4-Star / Resort" ||
      accommodationPreference === "Luxury Heritage" ||
      accommodationPreference === "3-Star Hotel"
    ) {
      overBudgetAlternatives.push(
        "Choose Boutique Homestays or Hostel / Budget stays to cut nightly room costs by 35–60%."
      );
    }
    if (nights >= 3) {
      overBudgetAlternatives.push(
        `Shorten the trip by 1 night (${nights - 1} nights) or prioritize free public heritage walks over paid experiences.`
      );
    }
  }

  return {
    items,
    totalCostInr,
    costPerPersonInr,
    userBudgetInr: budget,
    differenceInr,
    withinBudget,
    overBudgetReasons,
    overBudgetAlternatives,
  };
}
