const cities = [
  "Ahmedabad",
  "Surat",
  "Vadodara",
  "Rajkot",
  "Bhavnagar",
];

const solarData = Array.from({ length: 150 }, (_, index) => ({
  id: `PL${String(index + 1).padStart(3, "0")}`,
  plant: `Solar Farm ${index + 1}`,
  city: cities[index % cities.length],
  energy: 900 + (index * 8) % 500,
  efficiency: `${94 + (index % 6)}%`,
}));

export default solarData;