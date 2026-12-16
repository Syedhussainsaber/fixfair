// Sample catalog for the price guide. Every car, repair, shop and price here is invented.
// Prices are whole US dollars.

export interface Car {
  id: string;
  label: string;
  /** Bigger or more complex cars cost more in parts and take longer to work on. */
  partsFactor: number;
  laborFactor: number;
}

export interface Symptom {
  id: string;
  label: string;
  /** The repair that usually fixes it. */
  repair: string;
  explanation: string;
  checkFirst: string;
  partsLow: number;
  partsHigh: number;
  laborHours: number;
}

export interface Shop {
  id: string;
  name: string;
  area: string;
}

export const CARS: Car[] = [
  { id: "compact-2016", label: "2016 compact sedan", partsFactor: 1, laborFactor: 1 },
  { id: "hybrid-2020", label: "2020 hybrid hatchback", partsFactor: 1.15, laborFactor: 1.1 },
  { id: "suv-2019", label: "2019 midsize SUV", partsFactor: 1.2, laborFactor: 1.15 },
  { id: "minivan-2018", label: "2018 minivan", partsFactor: 1.15, laborFactor: 1.2 },
  { id: "pickup-2014", label: "2014 full-size pickup", partsFactor: 1.3, laborFactor: 1.25 },
];

export const SYMPTOMS: Symptom[] = [
  {
    id: "brake-squeal",
    label: "Squealing when I brake",
    repair: "Front brake pads and rotors",
    explanation: "A steady squeal when braking usually means the pads are worn down to their wear indicator.",
    checkFirst: "Pad thickness and rotor surface on the front wheels.",
    partsLow: 120,
    partsHigh: 260,
    laborHours: 1.5,
  },
  {
    id: "no-start",
    label: "Clicks but won't start",
    repair: "Battery test and replacement",
    explanation: "A fast clicking sound with no crank is most often a battery that can no longer hold a charge.",
    checkFirst: "Battery voltage, cable connections and the charging system.",
    partsLow: 140,
    partsHigh: 260,
    laborHours: 0.5,
  },
  {
    id: "check-engine",
    label: "Check-engine light and rough idle",
    repair: "Spark plugs and one ignition coil",
    explanation: "A shaking idle with the light on is often a misfire from a worn spark plug or a failing coil.",
    checkFirst: "Stored trouble codes, then the plugs and coils on the misfiring cylinder.",
    partsLow: 60,
    partsHigh: 220,
    laborHours: 1.2,
  },
  {
    id: "ac-warm",
    label: "AC blows warm air",
    repair: "Leak check and refrigerant recharge",
    explanation: "Warm air from the vents usually means the system is low on refrigerant because of a small leak.",
    checkFirst: "System pressure and a dye test to find the leak.",
    partsLow: 50,
    partsHigh: 180,
    laborHours: 1,
  },
  {
    id: "clicking-turns",
    label: "Clicking when I turn",
    repair: "Front CV axle",
    explanation: "A clicking noise during tight turns usually comes from a worn joint on a front axle.",
    checkFirst: "The rubber boots on each front axle for tears and leaking grease.",
    partsLow: 90,
    partsHigh: 240,
    laborHours: 1.8,
  },
  {
    id: "overheating",
    label: "Engine running hot",
    repair: "Thermostat and coolant",
    explanation: "A temperature gauge creeping up is often a stuck thermostat or low coolant.",
    checkFirst: "Coolant level, leaks under the car and whether the thermostat opens.",
    partsLow: 40,
    partsHigh: 140,
    laborHours: 1.6,
  },
];

export const SHOPS: Shop[] = [
  { id: "northside", name: "Northside Auto Care", area: "North end (invented)" },
  { id: "harbor", name: "Harbor Street Garage", area: "Downtown (invented)" },
];

/** Hourly labor rates used for the published range. */
export const LABOR_RATE_LOW = 120;
export const LABOR_RATE_HIGH = 160;

export interface PriceEstimate {
  car: Car;
  symptom: Symptom;
  partsLow: number;
  partsHigh: number;
  laborHours: number;
  laborLow: number;
  laborHigh: number;
  totalLow: number;
  totalHigh: number;
}

const roundTo = (value: number, step: number) => Math.round(value / step) * step;

export function estimate(carId: string, symptomId: string): PriceEstimate {
  const car = CARS.find((c) => c.id === carId);
  const symptom = SYMPTOMS.find((s) => s.id === symptomId);
  if (!car) throw new Error(`Unknown car: ${carId}`);
  if (!symptom) throw new Error(`Unknown symptom: ${symptomId}`);

  const partsLow = roundTo(symptom.partsLow * car.partsFactor, 10);
  const partsHigh = roundTo(symptom.partsHigh * car.partsFactor, 10);
  // Labor hours are shown to one decimal place, and the dollar figures use that same rounded number.
  const laborHours = roundTo(symptom.laborHours * car.laborFactor, 0.1);
  const laborLow = roundTo(laborHours * LABOR_RATE_LOW, 10);
  const laborHigh = roundTo(laborHours * LABOR_RATE_HIGH, 10);

  return {
    car,
    symptom,
    partsLow,
    partsHigh,
    laborHours: Number(laborHours.toFixed(1)),
    laborLow,
    laborHigh,
    totalLow: partsLow + laborLow,
    totalHigh: partsHigh + laborHigh,
  };
}

export function formatUSD(dollars: number): string {
  return `$${dollars.toLocaleString("en-US")}`;
}
