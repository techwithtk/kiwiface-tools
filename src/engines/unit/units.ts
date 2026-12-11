/**
 * Unit data. Each unit maps a value v to the quantity's base unit:
 *   linear:  base = v * factor + offset
 *   inverse: base = factor / v          (fuel consumption in L/100 km)
 */
export interface Unit {
  id: string;
  slug: string;
  name: string;
  plural: string;
  symbol: string;
  factor: number;
  offset?: number;
  inverse?: boolean;
  note: string;
}

export interface Quantity {
  id: string;
  name: string;
  slug: string;
  intro: string;
  samples?: number[];
  units: Unit[];
}

const u = (id: string, slug: string, name: string, plural: string, symbol: string, factor: number, note: string, extra: Partial<Unit> = {}): Unit =>
  ({ id, slug, name, plural, symbol, factor, note, ...extra });

export const QUANTITIES: Quantity[] = [
  {
    id: 'length', name: 'Length', slug: 'length-converter',
    intro: 'Length measures distance. The metric system builds every length unit from the meter in steps of ten, while the imperial and US customary systems use inches, feet, yards and miles with less regular ratios.',
    units: [
      u('um', 'micrometers', 'micrometer', 'micrometers', 'µm', 1e-6, 'A micrometer, also called a micron, is one millionth of a meter, the scale of bacteria, dust and the thickness of a hair.'),
      u('mm', 'mm', 'millimeter', 'millimeters', 'mm', 0.001, 'A millimeter is one thousandth of a meter, used for screws, rainfall, jewellery and engineering drawings.'),
      u('cm', 'cm', 'centimeter', 'centimeters', 'cm', 0.01, 'A centimeter is one hundredth of a meter and the everyday metric unit for body height, clothing and small objects.'),
      u('m', 'meters', 'meter', 'meters', 'm', 1, 'The meter is the SI base unit of length, defined by the distance light travels in 1/299,792,458 of a second.'),
      u('km', 'km', 'kilometer', 'kilometers', 'km', 1000, 'A kilometer is 1,000 meters, the standard unit for road distances and running races in most of the world.'),
      u('in', 'inches', 'inch', 'inches', 'in', 0.0254, 'An inch is exactly 2.54 centimeters by international agreement and is used for screens, tyres and paper sizes in the US.'),
      u('ft', 'feet', 'foot', 'feet', 'ft', 0.3048, 'A foot is 12 inches, exactly 30.48 centimeters, and is still used for height and building measurements in the US and UK.'),
      u('yd', 'yards', 'yard', 'yards', 'yd', 0.9144, 'A yard is 3 feet, exactly 0.9144 meters, used for fabric, American football fields and golf distances.'),
      u('mi', 'miles', 'mile', 'miles', 'mi', 1609.344, 'A mile is 5,280 feet, exactly 1,609.344 meters, and is the road distance unit in the US and UK.'),
      u('nmi', 'nautical-miles', 'nautical mile', 'nautical miles', 'nmi', 1852, 'A nautical mile is exactly 1,852 meters, about one minute of latitude, and is used at sea and in aviation.'),
      u('dm', 'decimeters', 'decimeter', 'decimeters', 'dm', 0.1, 'A decimeter is one tenth of a meter, 10 centimeters, used in schools and some European technical drawings.'),
      u('hand', 'hands', 'hand', 'hands', 'hh', 0.1016, 'A hand is exactly 4 inches and is still used to measure the height of horses at the shoulder.'),
      u('furlong', 'furlongs', 'furlong', 'furlongs', 'fur', 201.168, 'A furlong is 220 yards, one eighth of a mile, used for horse racing distances.'),
      u('au', 'astronomical-units', 'astronomical unit', 'astronomical units', 'au', 149597870700, 'An astronomical unit is the average Earth to Sun distance, exactly 149,597,870,700 meters.'),
      u('ly', 'light-years', 'light-year', 'light-years', 'ly', 9460730472580800, 'A light-year is the distance light travels in a Julian year, about 9.46 trillion kilometers, used for distances to stars.'),
    ],
  },
  {
    id: 'weight', name: 'Weight', slug: 'weight-converter',
    intro: 'Weight, strictly mass, tells you how much matter something contains. Metric units step up by thousands from milligrams to tonnes, while ounces, pounds and stone come from the older avoirdupois system.',
    units: [
      u('mg', 'mg', 'milligram', 'milligrams', 'mg', 1e-6, 'A milligram is one thousandth of a gram, the unit used for medicine doses and nutrients on food labels.'),
      u('g', 'grams', 'gram', 'grams', 'g', 0.001, 'A gram is one thousandth of a kilogram, used for cooking ingredients, letters and small parcels.'),
      u('kg', 'kg', 'kilogram', 'kilograms', 'kg', 1, 'The kilogram is the SI base unit of mass, used worldwide for body weight, groceries and luggage allowances.'),
      u('t', 'metric-tons', 'metric ton', 'metric tons', 't', 1000, 'A metric ton, or tonne, is 1,000 kilograms, used for vehicles, cargo and industrial quantities.'),
      u('oz', 'ounces', 'ounce', 'ounces', 'oz', 0.028349523125, 'An avoirdupois ounce is one sixteenth of a pound, about 28.35 grams, common in US recipes and postage.'),
      u('lb', 'lbs', 'pound', 'pounds', 'lb', 0.45359237, 'A pound is exactly 0.45359237 kilograms and is the everyday weight unit in the United States.'),
      u('st', 'stone', 'stone', 'stone', 'st', 6.35029318, 'A stone is 14 pounds, about 6.35 kilograms, still used in the UK and Ireland for body weight.'),
      u('ust', 'us-tons', 'US ton', 'US tons', 'ton', 907.18474, 'A US short ton is 2,000 pounds, about 907 kilograms, used for trucks and freight in the United States.'),
      u('ug', 'micrograms', 'microgram', 'micrograms', 'µg', 1e-9, 'A microgram is one millionth of a gram, used for vitamins, medicine doses and trace elements.'),
      u('ct', 'carats', 'carat', 'carats', 'ct', 0.0002, 'A metric carat is exactly 200 milligrams, used to weigh diamonds and gemstones.'),
      u('gr', 'grains', 'grain', 'grains', 'gr', 0.00006479891, 'A grain is exactly 64.79891 milligrams, used for bullets, arrows and some medicines.'),
      u('ozt', 'troy-ounces', 'troy ounce', 'troy ounces', 'oz t', 0.0311034768, 'A troy ounce is about 31.1 grams, about 10 percent heavier than an ordinary ounce. Gold, silver and platinum prices are quoted per troy ounce.'),
    ],
  },
  {
    id: 'temperature', name: 'Temperature', slug: 'temperature-converter',
    samples: [-40, -10, 0, 10, 20, 25, 30, 37, 100],
    intro: 'Temperature scales do not share a common zero, so converting between them needs an offset as well as a multiplier. Water freezes at 0 °C, 32 °F and 273.15 K.',
    units: [
      u('c', 'celsius', 'degree Celsius', 'degrees Celsius', '°C', 1, 'Celsius sets water\'s freezing point at 0 and boiling point at 100 degrees at sea level, and is used in almost every country.'),
      u('f', 'fahrenheit', 'degree Fahrenheit', 'degrees Fahrenheit', '°F', 5 / 9, 'Fahrenheit puts freezing water at 32 and boiling water at 212 degrees and is used for weather and cooking in the US.', { offset: (-32 * 5) / 9 }),
      u('k', 'kelvin', 'kelvin', 'kelvins', 'K', 1, 'Kelvin is the SI temperature scale used in science. It starts at absolute zero, so 0 K is the coldest possible temperature.', { offset: -273.15 }),
    ],
  },
  {
    id: 'volume', name: 'Volume', slug: 'volume-converter',
    intro: 'Volume measures how much space a liquid or solid takes up. Cooking volumes in the US (teaspoons, cups, fluid ounces) differ from metric milliliters and liters, and US gallons are smaller than imperial gallons.',
    units: [
      u('ml', 'ml', 'milliliter', 'milliliters', 'mL', 0.001, 'A milliliter is one thousandth of a liter, equal to one cubic centimeter, used for drinks, medicine and cosmetics.'),
      u('l', 'liters', 'liter', 'liters', 'L', 1, 'A liter is the volume of a 10 cm cube, the metric unit for bottled drinks, fuel and engine size.'),
      u('m3', 'cubic-meters', 'cubic meter', 'cubic meters', 'm³', 1000, 'A cubic meter holds 1,000 liters and is used for water bills, concrete, gas and shipping volume.'),
      u('tsp', 'teaspoons', 'teaspoon', 'teaspoons', 'tsp', 0.00492892159375, 'A US teaspoon is one third of a tablespoon, about 4.93 milliliters, used in recipes and medicine.'),
      u('tbsp', 'tablespoons', 'tablespoon', 'tablespoons', 'tbsp', 0.01478676478125, 'A US tablespoon is half a fluid ounce, about 14.79 milliliters.'),
      u('floz', 'fl-oz', 'US fluid ounce', 'US fluid ounces', 'fl oz', 0.0295735295625, 'A US fluid ounce is about 29.57 milliliters, used on drink cans, bottles and baby formula.'),
      u('cup', 'cups', 'US cup', 'US cups', 'cup', 0.2365882365, 'A US customary cup is 8 fluid ounces, about 236.6 milliliters, the standard measure in American recipes.'),
      u('pt', 'pints', 'US pint', 'US pints', 'pt', 0.473176473, 'A US pint is 16 fluid ounces, about 473 milliliters. A British pint is larger, at 568 milliliters.'),
      u('qt', 'quarts', 'US quart', 'US quarts', 'qt', 0.946352946, 'A US quart is two pints, or a quarter of a gallon, about 0.946 liters.'),
      u('gal', 'gallons', 'US gallon', 'US gallons', 'gal', 3.785411784, 'A US gallon is exactly 3.785411784 liters, used for fuel and milk in the United States.'),
      u('impgal', 'uk-gallons', 'UK gallon', 'UK gallons', 'imp gal', 4.54609, 'An imperial (UK) gallon is exactly 4.54609 liters, about 20 percent larger than a US gallon.'),
      u('cl', 'cl', 'centiliter', 'centiliters', 'cL', 0.01, 'A centiliter is 10 milliliters, common on wine bottles (75 cl) and cocktail recipes in Europe.'),
      u('dl', 'dl', 'deciliter', 'deciliters', 'dL', 0.1, 'A deciliter is 100 milliliters, used in Scandinavian and Central European recipes and blood tests.'),
      u('cc', 'cc', 'cubic centimeter', 'cubic centimeters', 'cm³', 0.001, 'A cubic centimeter (cc) is exactly one milliliter, the unit for engine displacement and syringe doses.'),
      u('in3', 'cubic-inches', 'cubic inch', 'cubic inches', 'in³', 0.016387064, 'A cubic inch is about 16.39 milliliters, used for US engine sizes and small containers.'),
      u('ft3', 'cubic-feet', 'cubic foot', 'cubic feet', 'ft³', 28.316846592, 'A cubic foot is about 28.3 liters, used for fridges, freezers, gas and storage space in the US.'),
      u('ukfloz', 'uk-fl-oz', 'UK fluid ounce', 'UK fluid ounces', 'UK fl oz', 0.0284130625, 'A UK fluid ounce is about 28.41 milliliters, slightly smaller than a US fluid ounce.'),
      u('ukpt', 'uk-pints', 'UK pint', 'UK pints', 'UK pt', 0.56826125, 'A UK pint is 20 UK fluid ounces, about 568 milliliters, the size of a pint of beer or milk in Britain.'),
      u('bbl', 'barrels', 'oil barrel', 'oil barrels', 'bbl', 158.987294928, 'An oil barrel is 42 US gallons, about 159 liters, the unit for crude oil prices and production.'),
    ],
  },
  {
    id: 'area', name: 'Area', slug: 'area-converter',
    intro: 'Area measures the size of a surface. Because area is length squared, conversion factors are the square of the length factors: one meter is about 3.28 feet, so one square meter is about 10.76 square feet.',
    units: [
      u('cm2', 'square-cm', 'square centimeter', 'square centimeters', 'cm²', 1e-4, 'A square centimeter is the area of a 1 cm by 1 cm square, used for small surfaces such as labels and tiles.'),
      u('in2', 'square-inches', 'square inch', 'square inches', 'in²', 0.00064516, 'A square inch is exactly 6.4516 square centimeters, used in the US for small surfaces and screen areas.'),
      u('ft2', 'square-feet', 'square foot', 'square feet', 'ft²', 0.09290304, 'A square foot is about 0.0929 square meters and is the standard unit for home and office floor space in the US.'),
      u('yd2', 'square-yards', 'square yard', 'square yards', 'yd²', 0.83612736, 'A square yard is 9 square feet, used for carpet, turf and fabric.'),
      u('m2', 'square-meters', 'square meter', 'square meters', 'm²', 1, 'A square meter is the SI unit of area, used for apartments, rooms and land plots in most countries.'),
      u('ha', 'hectares', 'hectare', 'hectares', 'ha', 1e4, 'A hectare is 10,000 square meters, a 100 m by 100 m square, used for farms, forests and parks.'),
      u('acre', 'acres', 'acre', 'acres', 'ac', 4046.8564224, 'An acre is 43,560 square feet, about 4,047 square meters, the traditional land unit in the US and UK.'),
      u('km2', 'square-km', 'square kilometer', 'square kilometers', 'km²', 1e6, 'A square kilometer is one million square meters, used for cities, lakes and countries.'),
      u('mi2', 'square-miles', 'square mile', 'square miles', 'mi²', 2589988.110336, 'A square mile is 640 acres, about 2.59 square kilometers.'),
      u('mm2', 'square-mm', 'square millimeter', 'square millimeters', 'mm²', 1e-6, 'A square millimeter is used for wire cross-sections, sensor sizes and small components.'),
    ],
  },
  {
    id: 'speed', name: 'Speed', slug: 'speed-converter',
    intro: 'Speed is distance travelled per unit of time. Road signs use km/h or mph, science uses meters per second, and ships and aircraft use knots.',
    units: [
      u('ms', 'meters-per-second', 'meter per second', 'meters per second', 'm/s', 1, 'Meters per second is the SI unit of speed, used in physics, wind measurements and sport science.'),
      u('kmh', 'kmh', 'kilometer per hour', 'kilometers per hour', 'km/h', 1 / 3.6, 'Kilometers per hour is the road speed unit in most of the world. Divide by 3.6 to get meters per second.'),
      u('mph', 'mph', 'mile per hour', 'miles per hour', 'mph', 0.44704, 'Miles per hour is the road speed unit in the US and UK. One mph is exactly 0.44704 meters per second.'),
      u('kn', 'knots', 'knot', 'knots', 'kn', 1852 / 3600, 'A knot is one nautical mile per hour, about 1.852 km/h, used by ships, aircraft and weather reports.'),
      u('fts', 'feet-per-second', 'foot per second', 'feet per second', 'ft/s', 0.3048, 'Feet per second is used in US engineering, ballistics and fluid flow.'),
    ],
  },
  {
    id: 'time', name: 'Time', slug: 'time-converter',
    intro: 'Time units grow by sixties up to an hour, then by 24 to a day and 7 to a week. Months and years vary in length, so this converter uses the average Gregorian year of 365.2425 days and a month of one twelfth of that.',
    units: [
      u('ms', 'milliseconds', 'millisecond', 'milliseconds', 'ms', 0.001, 'A millisecond is one thousandth of a second, the unit for computer timings, network latency and reaction times.'),
      u('s', 'seconds', 'second', 'seconds', 's', 1, 'The second is the SI base unit of time, defined by vibrations of the caesium-133 atom.'),
      u('min', 'minutes', 'minute', 'minutes', 'min', 60, 'A minute is 60 seconds.'),
      u('h', 'hours', 'hour', 'hours', 'h', 3600, 'An hour is 60 minutes or 3,600 seconds, the unit for working time, travel time and billing.'),
      u('d', 'days', 'day', 'days', 'd', 86400, 'A day is 24 hours or 86,400 seconds.'),
      u('wk', 'weeks', 'week', 'weeks', 'wk', 604800, 'A week is 7 days, the cycle used for work schedules, pregnancy and project planning.'),
      u('mo', 'months', 'month', 'months', 'mo', 2629746, 'An average month is 30.436875 days, one twelfth of a Gregorian year. Real months have 28 to 31 days.'),
      u('yr', 'years', 'year', 'years', 'yr', 31556952, 'An average Gregorian year is 365.2425 days, which accounts for leap years.'),
      u('us', 'microseconds', 'microsecond', 'microseconds', 'µs', 1e-6, 'A microsecond is one millionth of a second, used for electronics, CPU timings and camera flashes.'),
      u('ns', 'nanoseconds', 'nanosecond', 'nanoseconds', 'ns', 1e-9, 'A nanosecond is one billionth of a second. Light travels about 30 cm in one nanosecond.'),
      u('dec', 'decades', 'decade', 'decades', 'dec', 315569520, 'A decade is 10 years.'),
      u('cen', 'centuries', 'century', 'centuries', 'c.', 3155695200, 'A century is 100 years.'),
    ],
  },
  {
    id: 'data', name: 'Data Storage', slug: 'data-storage-converter',
    intro: 'Data storage is counted in bytes of 8 bits. Drive makers and network speeds use decimal prefixes (1 GB = 1,000,000,000 bytes), while operating systems often use binary prefixes (1 GiB = 1,073,741,824 bytes), which is why a new drive looks smaller than advertised.',
    units: [
      u('bit', 'bits', 'bit', 'bits', 'bit', 0.125, 'A bit is a single binary digit, 0 or 1, the smallest unit of digital information.'),
      u('B', 'bytes', 'byte', 'bytes', 'B', 1, 'A byte is 8 bits, enough to store one character of plain English text.'),
      u('KB', 'kb', 'kilobyte', 'kilobytes', 'KB', 1e3, 'A kilobyte (KB) is 1,000 bytes in the decimal system used by drive makers.'),
      u('MB', 'mb', 'megabyte', 'megabytes', 'MB', 1e6, 'A megabyte (MB) is 1,000,000 bytes, roughly one minute of MP3 music or a high-quality photo.'),
      u('GB', 'gb', 'gigabyte', 'gigabytes', 'GB', 1e9, 'A gigabyte (GB) is one billion bytes, the unit for phone storage, RAM and mobile data plans.'),
      u('TB', 'tb', 'terabyte', 'terabytes', 'TB', 1e12, 'A terabyte (TB) is 1,000 gigabytes, a common size for hard drives and cloud backups.'),
      u('PB', 'pb', 'petabyte', 'petabytes', 'PB', 1e15, 'A petabyte (PB) is 1,000 terabytes, used for data centres and large archives.'),
      u('KiB', 'kib', 'kibibyte', 'kibibytes', 'KiB', 1024, 'A kibibyte (KiB) is 1,024 bytes, the binary unit some operating systems label as KB.'),
      u('MiB', 'mib', 'mebibyte', 'mebibytes', 'MiB', 1048576, 'A mebibyte (MiB) is 1,048,576 bytes (1,024 KiB).'),
      u('GiB', 'gib', 'gibibyte', 'gibibytes', 'GiB', 1073741824, 'A gibibyte (GiB) is 1,073,741,824 bytes. Windows shows GiB values but labels them GB.'),
      u('TiB', 'tib', 'tebibyte', 'tebibytes', 'TiB', 1099511627776, 'A tebibyte (TiB) is 1,024 GiB, about 1.1 TB.'),
    ],
  },
  {
    id: 'datarate', name: 'Data Transfer Rate', slug: 'data-transfer-rate-converter',
    intro: 'Internet speeds are sold in bits per second (Mbps), while download managers and browsers usually show bytes per second (MB/s). Because a byte is 8 bits, a 100 Mbps connection downloads at most about 12.5 MB/s.',
    units: [
      u('kbps', 'kbps', 'kilobit per second', 'kilobits per second', 'kbps', 1e3, 'Kilobits per second (kbps) measure slow connections and audio bitrates such as 320 kbps MP3.'),
      u('mbps', 'mbps', 'megabit per second', 'megabits per second', 'Mbps', 1e6, 'Megabits per second (Mbps) is how broadband and mobile internet speeds are advertised.'),
      u('gbps', 'gbps', 'gigabit per second', 'gigabits per second', 'Gbps', 1e9, 'Gigabits per second (Gbps) describe fibre internet, Wi-Fi 6 and local network links.'),
      u('kBps', 'kilobytes-per-second', 'kilobyte per second', 'kilobytes per second', 'kB/s', 8e3, 'Kilobytes per second (kB/s) are often shown by browsers for slower downloads.'),
      u('MBps', 'megabytes-per-second', 'megabyte per second', 'megabytes per second', 'MB/s', 8e6, 'Megabytes per second (MB/s) is the download speed most apps and game launchers display.'),
      u('GBps', 'gigabytes-per-second', 'gigabyte per second', 'gigabytes per second', 'GB/s', 8e9, 'Gigabytes per second (GB/s) describe SSD and memory speeds.'),
    ],
  },
  {
    id: 'pressure', name: 'Pressure', slug: 'pressure-converter',
    intro: 'Pressure is force per unit area. Tyre gauges use psi or bar, weather maps use hectopascals, blood pressure uses millimeters of mercury, and science uses the pascal.',
    units: [
      u('pa', 'pascals', 'pascal', 'pascals', 'Pa', 1, 'The pascal is the SI unit of pressure, one newton per square meter. It is very small, so kilopascals are more common.'),
      u('kpa', 'kpa', 'kilopascal', 'kilopascals', 'kPa', 1000, 'A kilopascal is 1,000 pascals, used for tyre pressure in Canada and Australia and in engineering.'),
      u('mpa', 'mpa', 'megapascal', 'megapascals', 'MPa', 1e6, 'A megapascal is one million pascals, used for material strength and hydraulic systems.'),
      u('bar', 'bar', 'bar', 'bar', 'bar', 1e5, 'One bar is 100,000 pascals, roughly atmospheric pressure at sea level, used for tyres, diving and espresso machines.'),
      u('psi', 'psi', 'pound per square inch', 'pounds per square inch', 'psi', 6894.757293168, 'Pounds per square inch (psi) is the US unit for tyre pressure, air compressors and pressure washers.'),
      u('atm', 'atm', 'standard atmosphere', 'standard atmospheres', 'atm', 101325, 'A standard atmosphere is exactly 101,325 pascals, the average air pressure at sea level.'),
      u('mmhg', 'mmhg', 'millimeter of mercury', 'millimeters of mercury', 'mmHg', 133.322387415, 'Millimeters of mercury (mmHg) are used for blood pressure and vacuum measurements.'),
      u('inhg', 'inhg', 'inch of mercury', 'inches of mercury', 'inHg', 3386.389, 'Inches of mercury (inHg) are used for barometric pressure in US weather reports and aviation.'),
      u('hpa', 'hpa', 'hectopascal', 'hectopascals', 'hPa', 100, 'A hectopascal is 100 pascals, the unit on weather maps. Sea-level pressure is about 1013 hPa.'),
      u('mbar', 'millibars', 'millibar', 'millibars', 'mbar', 100, 'A millibar is one thousandth of a bar and exactly equal to a hectopascal, used in older weather reports.'),
      u('torr', 'torr', 'torr', 'torr', 'Torr', 101325 / 760, 'A torr is 1/760 of a standard atmosphere, almost the same as 1 mmHg, used for vacuum systems.'),
    ],
  },
  {
    id: 'energy', name: 'Energy', slug: 'energy-converter',
    intro: 'Energy appears on food labels in kilocalories or kilojoules, on electricity bills in kilowatt-hours, and on heating equipment in BTU. All of them measure the same thing and convert with fixed factors.',
    units: [
      u('j', 'joules', 'joule', 'joules', 'J', 1, 'The joule is the SI unit of energy, the work done by a force of one newton over one meter.'),
      u('kj', 'kj', 'kilojoule', 'kilojoules', 'kJ', 1000, 'A kilojoule is 1,000 joules and is the food energy unit on labels in Australia and the EU.'),
      u('cal', 'calories', 'calorie', 'calories', 'cal', 4.184, 'A small calorie is 4.184 joules, the energy needed to warm one gram of water by one degree Celsius.'),
      u('kcal', 'kcal', 'kilocalorie', 'kilocalories', 'kcal', 4184, 'A kilocalorie, the "Calorie" on food labels, is 1,000 small calories or 4.184 kilojoules.'),
      u('wh', 'wh', 'watt-hour', 'watt-hours', 'Wh', 3600, 'A watt-hour is the energy of one watt for one hour, used for batteries and power banks.'),
      u('kwh', 'kwh', 'kilowatt-hour', 'kilowatt-hours', 'kWh', 3.6e6, 'A kilowatt-hour is 3.6 million joules, the unit on electricity bills and EV battery specs.'),
      u('btu', 'btu', 'British thermal unit', 'British thermal units', 'BTU', 1055.05585262, 'A British thermal unit is about 1,055 joules, used for heating, air conditioning and natural gas in the US.'),
      u('mj', 'megajoules', 'megajoule', 'megajoules', 'MJ', 1e6, 'A megajoule is one million joules, used for fuel energy content and gas bills in some countries.'),
      u('ftlb', 'foot-pounds', 'foot-pound', 'foot-pounds', 'ft·lbf', 1.3558179483314004, 'A foot-pound is the energy of one pound-force over one foot, used for bullet and impact energy.'),
      u('therm', 'therms', 'therm', 'therms', 'thm', 105505585.262, 'A therm is 100,000 BTU, about 29.3 kWh, the unit on US and UK natural gas bills.'),
      u('ev', 'electronvolts', 'electronvolt', 'electronvolts', 'eV', 1.602176634e-19, 'An electronvolt is the energy an electron gains across one volt, used in particle and atomic physics.'),
    ],
  },
  {
    id: 'power', name: 'Power', slug: 'power-converter',
    intro: 'Power is the rate of using or producing energy. Engines are rated in horsepower or kilowatts, appliances in watts, and air conditioners in BTU per hour.',
    units: [
      u('w', 'watts', 'watt', 'watts', 'W', 1, 'The watt is the SI unit of power, one joule per second, used for light bulbs, chargers and appliances.'),
      u('kw', 'kw', 'kilowatt', 'kilowatts', 'kW', 1000, 'A kilowatt is 1,000 watts, used for car engines in Europe, solar panels and electric heaters.'),
      u('hp', 'hp', 'horsepower', 'horsepower', 'hp', 745.69987158227022, 'Mechanical horsepower is about 745.7 watts and is the usual engine rating in the US and UK.'),
      u('ps', 'metric-hp', 'metric horsepower', 'metric horsepower', 'PS', 735.49875, 'Metric horsepower (PS or CV) is about 735.5 watts, slightly less than mechanical horsepower, used by European carmakers.'),
      u('btuh', 'btu-per-hour', 'BTU per hour', 'BTU per hour', 'BTU/h', 0.29307107, 'BTU per hour rates the capacity of air conditioners and furnaces. 12,000 BTU/h is one "ton" of cooling.'),
      u('mw', 'megawatts', 'megawatt', 'megawatts', 'MW', 1e6, 'A megawatt is one million watts, used for power stations, wind turbines and data centres.'),
      u('tr', 'refrigeration-tons', 'ton of refrigeration', 'tons of refrigeration', 'TR', 3516.8528420667, 'A ton of refrigeration is 12,000 BTU per hour, about 3.517 kW, the capacity unit for air conditioners.'),
    ],
  },
  {
    id: 'angle', name: 'Angle', slug: 'angle-converter',
    samples: [1, 15, 30, 45, 60, 90, 180, 270, 360],
    intro: 'Angles measure rotation. Everyday geometry uses degrees, mathematics and programming use radians, and surveying sometimes uses gradians.',
    units: [
      u('deg', 'degrees', 'degree', 'degrees', '°', 1, 'A degree is 1/360 of a full turn, the familiar unit for geometry, maps and compasses.'),
      u('rad', 'radians', 'radian', 'radians', 'rad', 180 / Math.PI, 'A radian is the angle where the arc equals the radius, about 57.2958 degrees. Programming languages expect radians in trig functions.'),
      u('grad', 'gradians', 'gradian', 'gradians', 'gon', 0.9, 'A gradian (gon) is 1/400 of a turn, so a right angle is exactly 100 gradians. It is used in surveying.'),
      u('turn', 'turns', 'turn', 'turns', 'tr', 360, 'A turn is one full rotation, 360 degrees or 2π radians.'),
    ],
  },
  {
    id: 'fuel', name: 'Fuel Economy', slug: 'fuel-economy-converter',
    samples: [5, 10, 15, 20, 25, 30, 40, 50],
    intro: 'Fuel economy is stated two opposite ways: distance per amount of fuel (mpg, km/L, where higher is better) or fuel per distance (L/100 km, where lower is better). Converting between them uses division, not multiplication.',
    units: [
      u('kml', 'km-per-liter', 'kilometer per liter', 'kilometers per liter', 'km/L', 1, 'Kilometers per liter is used in India, Japan and Latin America. Higher numbers mean better economy.'),
      u('mpg', 'mpg', 'mile per US gallon', 'miles per US gallon', 'mpg', 0.425143707, 'US miles per gallon uses the 3.785-liter US gallon. Higher is better.'),
      u('mpguk', 'uk-mpg', 'mile per UK gallon', 'miles per UK gallon', 'mpg (UK)', 0.354006189, 'UK miles per gallon uses the larger 4.546-liter imperial gallon, so UK mpg figures are about 20 percent higher than US mpg for the same car.'),
      u('l100', 'l-per-100km', 'liter per 100 km', 'liters per 100 km', 'L/100 km', 100, 'Liters per 100 kilometers is the official figure in Europe, Canada and Australia. Lower is better.', { inverse: true }),
    ],
  },
  {
    id: 'force', name: 'Force', slug: 'force-converter',
    intro: 'Force is what changes an object\'s motion. The SI unit is the newton. Engineering in the US uses pound-force, and kilogram-force is the weight of one kilogram under standard gravity.',
    units: [
      u('n', 'newtons', 'newton', 'newtons', 'N', 1, 'A newton is the force that accelerates one kilogram by one meter per second squared, roughly the weight of a small apple.'),
      u('kn', 'kilonewtons', 'kilonewton', 'kilonewtons', 'kN', 1000, 'A kilonewton is 1,000 newtons, used for climbing gear ratings, anchors and structural loads.'),
      u('lbf', 'pound-force', 'pound-force', 'pounds-force', 'lbf', 4.4482216152605, 'A pound-force is the weight of one pound under standard gravity, about 4.448 newtons.'),
      u('kgf', 'kilogram-force', 'kilogram-force', 'kilograms-force', 'kgf', 9.80665, 'A kilogram-force is the weight of one kilogram under standard gravity, exactly 9.80665 newtons.'),
      u('dyn', 'dynes', 'dyne', 'dynes', 'dyn', 1e-5, 'A dyne is the CGS unit of force, 0.00001 newtons, used in older physics texts and for surface tension.'),
    ],
  },
  {
    id: 'torque', name: 'Torque', slug: 'torque-converter',
    intro: 'Torque is turning force: force multiplied by the distance from the pivot. Wrench settings and engine specs use newton-meters in metric countries and pound-feet in the US.',
    units: [
      u('nm', 'newton-meters', 'newton-meter', 'newton-meters', 'N·m', 1, 'A newton-meter is the SI unit of torque, used for engine output, bolt tightening and e-bike motors.'),
      u('lbft', 'pound-feet', 'pound-foot', 'pound-feet', 'lb·ft', 1.3558179483314004, 'A pound-foot is about 1.356 newton-meters, the torque unit for US engines and wheel nuts.'),
      u('lbin', 'pound-inches', 'pound-inch', 'pound-inches', 'lb·in', 0.1129848290276167, 'A pound-inch is one twelfth of a pound-foot, used for small fasteners and bicycle parts.'),
      u('kgfm', 'kilogram-force-meters', 'kilogram-force meter', 'kilogram-force meters', 'kgf·m', 9.80665, 'A kilogram-force meter is about 9.81 newton-meters, still seen in older Japanese and Asian car specs.'),
      u('ozin', 'ounce-inches', 'ounce-inch', 'ounce-inches', 'oz·in', 0.00706155181422604, 'An ounce-inch is used for small motors, servos and stepper motors.'),
    ],
  },
  {
    id: 'frequency', name: 'Frequency', slug: 'frequency-converter',
    intro: 'Frequency counts how often something repeats each second. Radio, audio and processors use hertz with metric prefixes, while engines and motors use revolutions per minute.',
    units: [
      u('hz', 'hertz', 'hertz', 'hertz', 'Hz', 1, 'One hertz is one cycle per second. Mains electricity runs at 50 or 60 Hz.'),
      u('khz', 'khz', 'kilohertz', 'kilohertz', 'kHz', 1e3, 'A kilohertz is 1,000 hertz, used for audio sample rates and AM radio.'),
      u('mhz', 'mhz', 'megahertz', 'megahertz', 'MHz', 1e6, 'A megahertz is one million hertz, used for FM radio and older processor speeds.'),
      u('ghz', 'ghz', 'gigahertz', 'gigahertz', 'GHz', 1e9, 'A gigahertz is one billion hertz, the unit for processor clock speeds and Wi-Fi bands.'),
      u('rpm', 'rpm', 'revolution per minute', 'revolutions per minute', 'rpm', 1 / 60, 'Revolutions per minute measure engine, fan, drill and hard drive speed. 60 rpm is 1 Hz.'),
    ],
  },
  {
    id: 'density', name: 'Density', slug: 'density-converter',
    intro: 'Density is mass per unit volume. Water has a density of about 1 g/cm³, which is 1,000 kg/m³ or about 62.4 lb/ft³.',
    units: [
      u('kgm3', 'kg-per-m3', 'kilogram per cubic meter', 'kilograms per cubic meter', 'kg/m³', 1, 'Kilograms per cubic meter is the SI unit of density. Air is about 1.2 kg/m³ and water about 1,000 kg/m³.'),
      u('gcm3', 'g-per-cm3', 'gram per cubic centimeter', 'grams per cubic centimeter', 'g/cm³', 1000, 'Grams per cubic centimeter, the same as grams per milliliter, are used in chemistry and materials science.'),
      u('lbft3', 'lb-per-ft3', 'pound per cubic foot', 'pounds per cubic foot', 'lb/ft³', 16.018463373960138, 'Pounds per cubic foot are used for concrete, soil, timber and insulation in the US.'),
      u('lbgal', 'lb-per-gallon', 'pound per US gallon', 'pounds per US gallon', 'lb/gal', 119.82642731689663, 'Pounds per gallon are used for fuels, paints and drilling mud. Water is about 8.34 lb/gal.'),
    ],
  },
  {
    id: 'flow', name: 'Flow Rate', slug: 'flow-rate-converter',
    intro: 'Volumetric flow rate is how much fluid passes per unit of time. Pumps and taps use liters per minute or gallons per minute, and fans and ventilation use cubic feet per minute or cubic meters per hour.',
    units: [
      u('ls', 'l-per-second', 'liter per second', 'liters per second', 'L/s', 60, 'Liters per second are used for rivers, fire hydrants and large pumps.'),
      u('lmin', 'l-per-minute', 'liter per minute', 'liters per minute', 'L/min', 1, 'Liters per minute rate showers, taps, garden hoses and oxygen concentrators.'),
      u('lh', 'l-per-hour', 'liter per hour', 'liters per hour', 'L/h', 1 / 60, 'Liters per hour are used for drip irrigation, aquarium pumps and fuel injectors.'),
      u('m3h', 'm3-per-hour', 'cubic meter per hour', 'cubic meters per hour', 'm³/h', 1000 / 60, 'Cubic meters per hour rate ventilation, extractor fans, pool pumps and water meters.'),
      u('gpm', 'gpm', 'US gallon per minute', 'US gallons per minute', 'gpm', 3.785411784, 'US gallons per minute rate pumps, well yields and plumbing fixtures in the US.'),
      u('cfm', 'cfm', 'cubic foot per minute', 'cubic feet per minute', 'CFM', 28.316846592, 'Cubic feet per minute (CFM) rate fans, range hoods, air compressors and HVAC systems.'),
    ],
  }
];

export const quantity = (id: string) => QUANTITIES.find((q) => q.id === id);
export const unitOf = (q: Quantity, id: string) => q.units.find((x) => x.id === id);

export function toBase(v: number, a: Unit): number {
  return a.inverse ? a.factor / v : v * a.factor + (a.offset ?? 0);
}
export function fromBase(b: number, z: Unit): number {
  return z.inverse ? z.factor / b : (b - (z.offset ?? 0)) / z.factor;
}
export function convert(v: number, a: Unit, z: Unit): number {
  if (a === z) return v;
  return fromBase(toBase(v, a), z);
}

/** Describe the conversion in words: kind 'multiply' | 'divide' | 'reciprocal' | 'formula'. */
export function rule(a: Unit, z: Unit): { kind: 'multiply' | 'divide' | 'reciprocal' | 'formula'; k: number; text: string } {
  const sym = (x: Unit) => x.symbol;
  if (a.offset !== undefined || z.offset !== undefined) {
    const T: Record<string, string> = {
      'c>f': `multiply by 9/5 (1.8) and add 32: °F = °C × 1.8 + 32`,
      'f>c': `subtract 32 and then divide by 1.8: °C = (°F − 32) ÷ 1.8`,
      'c>k': `add 273.15: K = °C + 273.15`,
      'k>c': `subtract 273.15: °C = K − 273.15`,
      'f>k': `subtract 32, divide by 1.8 and add 273.15: K = (°F − 32) ÷ 1.8 + 273.15`,
      'k>f': `subtract 273.15, multiply by 1.8 and add 32: °F = (K − 273.15) × 1.8 + 32`,
    };
    return { kind: 'formula', k: 0, text: T[`${a.id}>${z.id}`] ?? `use ${sym(z)} = convert(${sym(a)})` };
  }
  if (a.inverse || z.inverse) {
    const k = a.inverse ? a.factor / z.factor : z.factor / a.factor;
    return { kind: 'reciprocal', k, text: `divide ${fmt(k)} by the value: ${sym(z)} = ${fmt(k)} ÷ ${sym(a)}` };
  }
  const r = a.factor / z.factor;
  return r >= 1
    ? { kind: 'multiply', k: r, text: `multiply by ${fmt(r)}: ${sym(z)} = ${sym(a)} × ${fmt(r)}` }
    : { kind: 'divide', k: 1 / r, text: `divide by ${fmt(1 / r)}: ${sym(z)} = ${sym(a)} ÷ ${fmt(1 / r)}` };
}

/** Human formatting with up to `sig` significant digits; exponent form for extremes. */
export function fmt(n: number, sig = 6): string {
  if (!Number.isFinite(n)) return '—';
  if (n === 0) return '0';
  const abs = Math.abs(n);
  if (abs >= 1e15 || abs < 1e-6) return n.toExponential(Math.max(0, sig - 1)).replace(/\.?0+e/, 'e');
  return Number(n.toPrecision(sig)).toLocaleString('en-US', { maximumFractionDigits: 12 });
}

export const DEFAULT_SAMPLES = [1, 2, 5, 10, 20, 50, 100, 1000];
export const samplesFor = (q: Quantity) => q.samples ?? DEFAULT_SAMPLES;

/** 5.75 ft -> "5 ft 9 in" */
export function feetInches(feet: number): string {
  if (!Number.isFinite(feet)) return '';
  const sign = feet < 0 ? '−' : '';
  let ft = Math.floor(Math.abs(feet));
  let inch = Math.round((Math.abs(feet) - ft) * 12 * 10) / 10;
  if (inch >= 12) { ft += 1; inch -= 12; }
  return `${sign}${ft} ft ${fmt(inch, 3)} in`;
}
