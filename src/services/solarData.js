const cities = [
  "Ahmedabad",
  "Surat",
  "Vadodara",
  "Rajkot",
  "Bhavnagar",
];

const operators = [
  "Adani Green",
  "Tata Power",
  "NTPC Solar",
  "ReNew Energy",
  "Suzlon",
];

const statuses = [
  "Online",
  "Offline",
  "Maintenance",
];

const solarData = Array.from({ length: 150 }, (_, index) => ({
  id: `PL${String(index + 1).padStart(3, "0")}`,

  plant: `Solar Farm ${index + 1}`,

  city: cities[index % cities.length],

  energy: `${900 + ((index * 8) % 500)} kWh`,

  efficiency: `${94 + (index % 6)}%`,

  capacity: `${50 + (index % 40)} MW`,

  voltage: `${400 + (index % 25)} V`,

  current: `${110 + (index % 40)} A`,

  temperature: `${28 + (index % 10)}°C`,

  irradiance: `${650 + (index % 200)} W/m²`,

  inverter: `INV-${100 + index}`,

  status: statuses[index % statuses.length],

  operator: operators[index % operators.length],
}));

export default solarData;