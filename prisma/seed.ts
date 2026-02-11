import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaLibSql } from "@prisma/adapter-libsql";
import bcrypt from "bcryptjs";

const adapter = new PrismaLibSql({ url: `file:${process.cwd()}/dev.db` });
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log("Cleaning existing data...");
  await prisma.trackerItem.deleteMany();
  await prisma.tracker.deleteMany();
  await prisma.place.deleteMany();
  await prisma.visit.deleteMany();
  await prisma.tripCity.deleteMany();
  await prisma.tripCountry.deleteMany();
  await prisma.trip.deleteMany();
  await prisma.majorCity.deleteMany();
  await prisma.city.deleteMany();
  await prisma.state.deleteMany();
  await prisma.country.deleteMany();
  await prisma.shareLink.deleteMany();
  await prisma.user.deleteMany();

  // ═══════════════════════════════════════════════════════════════════════
  // 1. COUNTRIES - Create individually for those we need references to
  // ═══════════════════════════════════════════════════════════════════════
  console.log("Creating countries...");

  const us = await prisma.country.create({
    data: { isoCode: "US", name: "United States", region: "Americas" },
  });
  const jp = await prisma.country.create({
    data: { isoCode: "JP", name: "Japan", region: "Asia" },
  });
  const fr = await prisma.country.create({
    data: { isoCode: "FR", name: "France", region: "Europe" },
  });
  const gb = await prisma.country.create({
    data: { isoCode: "GB", name: "United Kingdom", region: "Europe" },
  });
  const mx = await prisma.country.create({
    data: { isoCode: "MX", name: "Mexico", region: "Americas" },
  });
  const ca = await prisma.country.create({
    data: { isoCode: "CA", name: "Canada", region: "Americas" },
  });
  const it = await prisma.country.create({
    data: { isoCode: "IT", name: "Italy", region: "Europe" },
  });
  const de = await prisma.country.create({
    data: { isoCode: "DE", name: "Germany", region: "Europe" },
  });
  const es = await prisma.country.create({
    data: { isoCode: "ES", name: "Spain", region: "Europe" },
  });
  const au = await prisma.country.create({
    data: { isoCode: "AU", name: "Australia", region: "Oceania" },
  });
  const br = await prisma.country.create({
    data: { isoCode: "BR", name: "Brazil", region: "Americas" },
  });

  // All remaining countries by region
  const africaCountries = [
    { isoCode: "DZ", name: "Algeria", region: "Africa" },
    { isoCode: "AO", name: "Angola", region: "Africa" },
    { isoCode: "BJ", name: "Benin", region: "Africa" },
    { isoCode: "BW", name: "Botswana", region: "Africa" },
    { isoCode: "BF", name: "Burkina Faso", region: "Africa" },
    { isoCode: "BI", name: "Burundi", region: "Africa" },
    { isoCode: "CV", name: "Cabo Verde", region: "Africa" },
    { isoCode: "CM", name: "Cameroon", region: "Africa" },
    { isoCode: "CF", name: "Central African Republic", region: "Africa" },
    { isoCode: "TD", name: "Chad", region: "Africa" },
    { isoCode: "KM", name: "Comoros", region: "Africa" },
    { isoCode: "CG", name: "Congo", region: "Africa" },
    { isoCode: "CD", name: "Congo (Democratic Republic)", region: "Africa" },
    { isoCode: "CI", name: "Cote d'Ivoire", region: "Africa" },
    { isoCode: "DJ", name: "Djibouti", region: "Africa" },
    { isoCode: "EG", name: "Egypt", region: "Africa" },
    { isoCode: "GQ", name: "Equatorial Guinea", region: "Africa" },
    { isoCode: "ER", name: "Eritrea", region: "Africa" },
    { isoCode: "SZ", name: "Eswatini", region: "Africa" },
    { isoCode: "ET", name: "Ethiopia", region: "Africa" },
    { isoCode: "GA", name: "Gabon", region: "Africa" },
    { isoCode: "GM", name: "Gambia", region: "Africa" },
    { isoCode: "GH", name: "Ghana", region: "Africa" },
    { isoCode: "GN", name: "Guinea", region: "Africa" },
    { isoCode: "GW", name: "Guinea-Bissau", region: "Africa" },
    { isoCode: "KE", name: "Kenya", region: "Africa" },
    { isoCode: "LS", name: "Lesotho", region: "Africa" },
    { isoCode: "LR", name: "Liberia", region: "Africa" },
    { isoCode: "LY", name: "Libya", region: "Africa" },
    { isoCode: "MG", name: "Madagascar", region: "Africa" },
    { isoCode: "MW", name: "Malawi", region: "Africa" },
    { isoCode: "ML", name: "Mali", region: "Africa" },
    { isoCode: "MR", name: "Mauritania", region: "Africa" },
    { isoCode: "MU", name: "Mauritius", region: "Africa" },
    { isoCode: "YT", name: "Mayotte", region: "Africa" },
    { isoCode: "MA", name: "Morocco", region: "Africa" },
    { isoCode: "MZ", name: "Mozambique", region: "Africa" },
    { isoCode: "NA", name: "Namibia", region: "Africa" },
    { isoCode: "NE", name: "Niger", region: "Africa" },
    { isoCode: "NG", name: "Nigeria", region: "Africa" },
    { isoCode: "RE", name: "Reunion", region: "Africa" },
    { isoCode: "RW", name: "Rwanda", region: "Africa" },
    { isoCode: "SH", name: "Saint Helena", region: "Africa" },
    { isoCode: "ST", name: "Sao Tome and Principe", region: "Africa" },
    { isoCode: "SN", name: "Senegal", region: "Africa" },
    { isoCode: "SC", name: "Seychelles", region: "Africa" },
    { isoCode: "SL", name: "Sierra Leone", region: "Africa" },
    { isoCode: "SO", name: "Somalia", region: "Africa" },
    { isoCode: "ZA", name: "South Africa", region: "Africa" },
    { isoCode: "SS", name: "South Sudan", region: "Africa" },
    { isoCode: "SD", name: "Sudan", region: "Africa" },
    { isoCode: "TZ", name: "Tanzania", region: "Africa" },
    { isoCode: "TG", name: "Togo", region: "Africa" },
    { isoCode: "TN", name: "Tunisia", region: "Africa" },
    { isoCode: "UG", name: "Uganda", region: "Africa" },
    { isoCode: "ZM", name: "Zambia", region: "Africa" },
    { isoCode: "ZW", name: "Zimbabwe", region: "Africa" },
  ];

  const americasCountries = [
    { isoCode: "AG", name: "Antigua and Barbuda", region: "Americas" },
    { isoCode: "AR", name: "Argentina", region: "Americas" },
    { isoCode: "BS", name: "Bahamas", region: "Americas" },
    { isoCode: "BB", name: "Barbados", region: "Americas" },
    { isoCode: "BZ", name: "Belize", region: "Americas" },
    { isoCode: "BO", name: "Bolivia", region: "Americas" },
    { isoCode: "CL", name: "Chile", region: "Americas" },
    { isoCode: "CO", name: "Colombia", region: "Americas" },
    { isoCode: "CR", name: "Costa Rica", region: "Americas" },
    { isoCode: "CU", name: "Cuba", region: "Americas" },
    { isoCode: "DM", name: "Dominica", region: "Americas" },
    { isoCode: "DO", name: "Dominican Republic", region: "Americas" },
    { isoCode: "EC", name: "Ecuador", region: "Americas" },
    { isoCode: "SV", name: "El Salvador", region: "Americas" },
    { isoCode: "GD", name: "Grenada", region: "Americas" },
    { isoCode: "GT", name: "Guatemala", region: "Americas" },
    { isoCode: "GY", name: "Guyana", region: "Americas" },
    { isoCode: "HT", name: "Haiti", region: "Americas" },
    { isoCode: "HN", name: "Honduras", region: "Americas" },
    { isoCode: "JM", name: "Jamaica", region: "Americas" },
    { isoCode: "NI", name: "Nicaragua", region: "Americas" },
    { isoCode: "PA", name: "Panama", region: "Americas" },
    { isoCode: "PY", name: "Paraguay", region: "Americas" },
    { isoCode: "PE", name: "Peru", region: "Americas" },
    { isoCode: "KN", name: "Saint Kitts and Nevis", region: "Americas" },
    { isoCode: "LC", name: "Saint Lucia", region: "Americas" },
    { isoCode: "VC", name: "Saint Vincent and the Grenadines", region: "Americas" },
    { isoCode: "SR", name: "Suriname", region: "Americas" },
    { isoCode: "TT", name: "Trinidad and Tobago", region: "Americas" },
    { isoCode: "UY", name: "Uruguay", region: "Americas" },
    { isoCode: "VE", name: "Venezuela", region: "Americas" },
    // Territories
    { isoCode: "AI", name: "Anguilla", region: "Americas" },
    { isoCode: "AW", name: "Aruba", region: "Americas" },
    { isoCode: "BM", name: "Bermuda", region: "Americas" },
    { isoCode: "BQ", name: "Bonaire, Sint Eustatius and Saba", region: "Americas" },
    { isoCode: "VG", name: "British Virgin Islands", region: "Americas" },
    { isoCode: "KY", name: "Cayman Islands", region: "Americas" },
    { isoCode: "CW", name: "Curacao", region: "Americas" },
    { isoCode: "FK", name: "Falkland Islands", region: "Americas" },
    { isoCode: "GF", name: "French Guiana", region: "Americas" },
    { isoCode: "GL", name: "Greenland", region: "Americas" },
    { isoCode: "GP", name: "Guadeloupe", region: "Americas" },
    { isoCode: "MQ", name: "Martinique", region: "Americas" },
    { isoCode: "MS", name: "Montserrat", region: "Americas" },
    { isoCode: "PR", name: "Puerto Rico", region: "Americas" },
    { isoCode: "BL", name: "Saint Barthelemy", region: "Americas" },
    { isoCode: "MF", name: "Saint Martin (French)", region: "Americas" },
    { isoCode: "PM", name: "Saint Pierre and Miquelon", region: "Americas" },
    { isoCode: "SX", name: "Sint Maarten (Dutch)", region: "Americas" },
    { isoCode: "TC", name: "Turks and Caicos Islands", region: "Americas" },
    { isoCode: "VI", name: "US Virgin Islands", region: "Americas" },
    { isoCode: "GU", name: "Guam", region: "Americas" },
    { isoCode: "AS", name: "American Samoa", region: "Americas" },
  ];

  const asiaCountries = [
    { isoCode: "AF", name: "Afghanistan", region: "Asia" },
    { isoCode: "AM", name: "Armenia", region: "Asia" },
    { isoCode: "AZ", name: "Azerbaijan", region: "Asia" },
    { isoCode: "BH", name: "Bahrain", region: "Asia" },
    { isoCode: "BD", name: "Bangladesh", region: "Asia" },
    { isoCode: "BT", name: "Bhutan", region: "Asia" },
    { isoCode: "BN", name: "Brunei", region: "Asia" },
    { isoCode: "KH", name: "Cambodia", region: "Asia" },
    { isoCode: "CN", name: "China", region: "Asia" },
    { isoCode: "CY", name: "Cyprus", region: "Asia" },
    { isoCode: "GE", name: "Georgia", region: "Asia" },
    { isoCode: "HK", name: "Hong Kong", region: "Asia" },
    { isoCode: "IN", name: "India", region: "Asia" },
    { isoCode: "ID", name: "Indonesia", region: "Asia" },
    { isoCode: "IR", name: "Iran", region: "Asia" },
    { isoCode: "IQ", name: "Iraq", region: "Asia" },
    { isoCode: "IL", name: "Israel", region: "Asia" },
    { isoCode: "JO", name: "Jordan", region: "Asia" },
    { isoCode: "KZ", name: "Kazakhstan", region: "Asia" },
    { isoCode: "KW", name: "Kuwait", region: "Asia" },
    { isoCode: "KG", name: "Kyrgyzstan", region: "Asia" },
    { isoCode: "LA", name: "Laos", region: "Asia" },
    { isoCode: "LB", name: "Lebanon", region: "Asia" },
    { isoCode: "MO", name: "Macau", region: "Asia" },
    { isoCode: "MY", name: "Malaysia", region: "Asia" },
    { isoCode: "MV", name: "Maldives", region: "Asia" },
    { isoCode: "MN", name: "Mongolia", region: "Asia" },
    { isoCode: "MM", name: "Myanmar", region: "Asia" },
    { isoCode: "NP", name: "Nepal", region: "Asia" },
    { isoCode: "KP", name: "North Korea", region: "Asia" },
    { isoCode: "OM", name: "Oman", region: "Asia" },
    { isoCode: "PK", name: "Pakistan", region: "Asia" },
    { isoCode: "PS", name: "Palestine", region: "Asia" },
    { isoCode: "PH", name: "Philippines", region: "Asia" },
    { isoCode: "QA", name: "Qatar", region: "Asia" },
    { isoCode: "SA", name: "Saudi Arabia", region: "Asia" },
    { isoCode: "SG", name: "Singapore", region: "Asia" },
    { isoCode: "KR", name: "South Korea", region: "Asia" },
    { isoCode: "LK", name: "Sri Lanka", region: "Asia" },
    { isoCode: "SY", name: "Syria", region: "Asia" },
    { isoCode: "TW", name: "Taiwan", region: "Asia" },
    { isoCode: "TJ", name: "Tajikistan", region: "Asia" },
    { isoCode: "TH", name: "Thailand", region: "Asia" },
    { isoCode: "TL", name: "Timor-Leste", region: "Asia" },
    { isoCode: "TR", name: "Turkey", region: "Asia" },
    { isoCode: "TM", name: "Turkmenistan", region: "Asia" },
    { isoCode: "AE", name: "United Arab Emirates", region: "Asia" },
    { isoCode: "UZ", name: "Uzbekistan", region: "Asia" },
    { isoCode: "VN", name: "Vietnam", region: "Asia" },
    { isoCode: "YE", name: "Yemen", region: "Asia" },
  ];

  const europeCountries = [
    { isoCode: "AL", name: "Albania", region: "Europe" },
    { isoCode: "AD", name: "Andorra", region: "Europe" },
    { isoCode: "AT", name: "Austria", region: "Europe" },
    { isoCode: "BY", name: "Belarus", region: "Europe" },
    { isoCode: "BE", name: "Belgium", region: "Europe" },
    { isoCode: "BA", name: "Bosnia and Herzegovina", region: "Europe" },
    { isoCode: "BG", name: "Bulgaria", region: "Europe" },
    { isoCode: "HR", name: "Croatia", region: "Europe" },
    { isoCode: "CZ", name: "Czech Republic", region: "Europe" },
    { isoCode: "DK", name: "Denmark", region: "Europe" },
    { isoCode: "EE", name: "Estonia", region: "Europe" },
    { isoCode: "FI", name: "Finland", region: "Europe" },
    { isoCode: "GR", name: "Greece", region: "Europe" },
    { isoCode: "HU", name: "Hungary", region: "Europe" },
    { isoCode: "IS", name: "Iceland", region: "Europe" },
    { isoCode: "IE", name: "Ireland", region: "Europe" },
    { isoCode: "XK", name: "Kosovo", region: "Europe" },
    { isoCode: "LV", name: "Latvia", region: "Europe" },
    { isoCode: "LI", name: "Liechtenstein", region: "Europe" },
    { isoCode: "LT", name: "Lithuania", region: "Europe" },
    { isoCode: "LU", name: "Luxembourg", region: "Europe" },
    { isoCode: "MT", name: "Malta", region: "Europe" },
    { isoCode: "MD", name: "Moldova", region: "Europe" },
    { isoCode: "MC", name: "Monaco", region: "Europe" },
    { isoCode: "ME", name: "Montenegro", region: "Europe" },
    { isoCode: "NL", name: "Netherlands", region: "Europe" },
    { isoCode: "MK", name: "North Macedonia", region: "Europe" },
    { isoCode: "NO", name: "Norway", region: "Europe" },
    { isoCode: "PL", name: "Poland", region: "Europe" },
    { isoCode: "PT", name: "Portugal", region: "Europe" },
    { isoCode: "RO", name: "Romania", region: "Europe" },
    { isoCode: "RU", name: "Russia", region: "Europe" },
    { isoCode: "SM", name: "San Marino", region: "Europe" },
    { isoCode: "RS", name: "Serbia", region: "Europe" },
    { isoCode: "SK", name: "Slovakia", region: "Europe" },
    { isoCode: "SI", name: "Slovenia", region: "Europe" },
    { isoCode: "SE", name: "Sweden", region: "Europe" },
    { isoCode: "CH", name: "Switzerland", region: "Europe" },
    { isoCode: "UA", name: "Ukraine", region: "Europe" },
    { isoCode: "VA", name: "Vatican City", region: "Europe" },
    // Territories
    { isoCode: "AX", name: "Aland Islands", region: "Europe" },
    { isoCode: "FO", name: "Faroe Islands", region: "Europe" },
    { isoCode: "GI", name: "Gibraltar", region: "Europe" },
    { isoCode: "GG", name: "Guernsey", region: "Europe" },
    { isoCode: "IM", name: "Isle of Man", region: "Europe" },
    { isoCode: "JE", name: "Jersey", region: "Europe" },
    { isoCode: "SJ", name: "Svalbard and Jan Mayen", region: "Europe" },
  ];

  const oceaniaCountries = [
    { isoCode: "FJ", name: "Fiji", region: "Oceania" },
    { isoCode: "KI", name: "Kiribati", region: "Oceania" },
    { isoCode: "MH", name: "Marshall Islands", region: "Oceania" },
    { isoCode: "FM", name: "Micronesia", region: "Oceania" },
    { isoCode: "NR", name: "Nauru", region: "Oceania" },
    { isoCode: "NZ", name: "New Zealand", region: "Oceania" },
    { isoCode: "PW", name: "Palau", region: "Oceania" },
    { isoCode: "PG", name: "Papua New Guinea", region: "Oceania" },
    { isoCode: "WS", name: "Samoa", region: "Oceania" },
    { isoCode: "SB", name: "Solomon Islands", region: "Oceania" },
    { isoCode: "TO", name: "Tonga", region: "Oceania" },
    { isoCode: "TV", name: "Tuvalu", region: "Oceania" },
    { isoCode: "VU", name: "Vanuatu", region: "Oceania" },
    // Territories
    { isoCode: "CK", name: "Cook Islands", region: "Oceania" },
    { isoCode: "PF", name: "French Polynesia", region: "Oceania" },
    { isoCode: "NC", name: "New Caledonia", region: "Oceania" },
    { isoCode: "NU", name: "Niue", region: "Oceania" },
    { isoCode: "NF", name: "Norfolk Island", region: "Oceania" },
    { isoCode: "MP", name: "Northern Mariana Islands", region: "Oceania" },
    { isoCode: "TK", name: "Tokelau", region: "Oceania" },
    { isoCode: "WF", name: "Wallis and Futuna", region: "Oceania" },
  ];

  await prisma.country.createMany({
    data: [
      ...africaCountries,
      ...americasCountries,
      ...asiaCountries,
      ...europeCountries,
      ...oceaniaCountries,
    ],
      });

  const totalCountries = await prisma.country.count();
  console.log(`Created ${totalCountries} countries`);

  // ═══════════════════════════════════════════════════════════════════════
  // 2. US STATES (50 + DC)
  // ═══════════════════════════════════════════════════════════════════════
  console.log("Creating US states...");

  const usStatesData = [
    { code: "AL", name: "Alabama" },
    { code: "AK", name: "Alaska" },
    { code: "AZ", name: "Arizona" },
    { code: "AR", name: "Arkansas" },
    { code: "CA", name: "California" },
    { code: "CO", name: "Colorado" },
    { code: "CT", name: "Connecticut" },
    { code: "DE", name: "Delaware" },
    { code: "DC", name: "District of Columbia" },
    { code: "FL", name: "Florida" },
    { code: "GA", name: "Georgia" },
    { code: "HI", name: "Hawaii" },
    { code: "ID", name: "Idaho" },
    { code: "IL", name: "Illinois" },
    { code: "IN", name: "Indiana" },
    { code: "IA", name: "Iowa" },
    { code: "KS", name: "Kansas" },
    { code: "KY", name: "Kentucky" },
    { code: "LA", name: "Louisiana" },
    { code: "ME", name: "Maine" },
    { code: "MD", name: "Maryland" },
    { code: "MA", name: "Massachusetts" },
    { code: "MI", name: "Michigan" },
    { code: "MN", name: "Minnesota" },
    { code: "MS", name: "Mississippi" },
    { code: "MO", name: "Missouri" },
    { code: "MT", name: "Montana" },
    { code: "NE", name: "Nebraska" },
    { code: "NV", name: "Nevada" },
    { code: "NH", name: "New Hampshire" },
    { code: "NJ", name: "New Jersey" },
    { code: "NM", name: "New Mexico" },
    { code: "NY", name: "New York" },
    { code: "NC", name: "North Carolina" },
    { code: "ND", name: "North Dakota" },
    { code: "OH", name: "Ohio" },
    { code: "OK", name: "Oklahoma" },
    { code: "OR", name: "Oregon" },
    { code: "PA", name: "Pennsylvania" },
    { code: "RI", name: "Rhode Island" },
    { code: "SC", name: "South Carolina" },
    { code: "SD", name: "South Dakota" },
    { code: "TN", name: "Tennessee" },
    { code: "TX", name: "Texas" },
    { code: "UT", name: "Utah" },
    { code: "VT", name: "Vermont" },
    { code: "VA", name: "Virginia" },
    { code: "WA", name: "Washington" },
    { code: "WV", name: "West Virginia" },
    { code: "WI", name: "Wisconsin" },
    { code: "WY", name: "Wyoming" },
  ];

  // Create each state individually to get IDs
  const stateMap: Record<string, string> = {};
  for (const s of usStatesData) {
    const state = await prisma.state.create({
      data: { code: s.code, name: s.name, countryId: us.id },
    });
    stateMap[s.code] = state.id;
  }
  console.log(`Created ${Object.keys(stateMap).length} US states + DC`);

  // ═══════════════════════════════════════════════════════════════════════
  // 3. MAJOR CITIES FOR US STATES
  // ═══════════════════════════════════════════════════════════════════════
  console.log("Creating US major cities...");

  const usMajorCitiesByState: Record<string, string[]> = {
    AL: ["Birmingham", "Montgomery", "Huntsville", "Mobile", "Tuscaloosa"],
    AK: ["Anchorage", "Fairbanks", "Juneau"],
    AZ: ["Phoenix", "Tucson", "Mesa", "Scottsdale", "Chandler", "Tempe", "Flagstaff"],
    AR: ["Little Rock", "Fort Smith", "Fayetteville", "Springdale", "Jonesboro"],
    CA: ["Los Angeles", "San Francisco", "San Diego", "San Jose", "Sacramento", "Oakland", "Long Beach", "Fresno", "Anaheim", "Santa Barbara"],
    CO: ["Denver", "Colorado Springs", "Aurora", "Fort Collins", "Boulder", "Aspen"],
    CT: ["Hartford", "New Haven", "Stamford", "Bridgeport", "Waterbury"],
    DE: ["Wilmington", "Dover", "Newark"],
    DC: ["Washington"],
    FL: ["Miami", "Orlando", "Tampa", "Jacksonville", "Fort Lauderdale", "St. Petersburg", "Naples", "Tallahassee", "Key West", "Sarasota"],
    GA: ["Atlanta", "Savannah", "Augusta", "Athens", "Macon", "Columbus"],
    HI: ["Honolulu", "Hilo", "Kailua", "Pearl City"],
    ID: ["Boise", "Meridian", "Idaho Falls", "Nampa"],
    IL: ["Chicago", "Aurora", "Naperville", "Springfield", "Rockford", "Peoria"],
    IN: ["Indianapolis", "Fort Wayne", "Evansville", "South Bend", "Bloomington"],
    IA: ["Des Moines", "Cedar Rapids", "Davenport", "Iowa City", "Sioux City"],
    KS: ["Wichita", "Overland Park", "Kansas City", "Topeka", "Lawrence"],
    KY: ["Louisville", "Lexington", "Bowling Green", "Frankfort"],
    LA: ["New Orleans", "Baton Rouge", "Shreveport", "Lafayette", "Lake Charles"],
    ME: ["Portland", "Bangor", "Augusta"],
    MD: ["Baltimore", "Annapolis", "Frederick", "Rockville", "Bethesda"],
    MA: ["Boston", "Cambridge", "Worcester", "Springfield", "Salem", "Plymouth"],
    MI: ["Detroit", "Grand Rapids", "Ann Arbor", "Lansing", "Kalamazoo", "Traverse City"],
    MN: ["Minneapolis", "St. Paul", "Rochester", "Duluth", "Bloomington"],
    MS: ["Jackson", "Gulfport", "Biloxi", "Hattiesburg"],
    MO: ["Kansas City", "St. Louis", "Springfield", "Columbia", "Branson"],
    MT: ["Billings", "Missoula", "Great Falls", "Bozeman"],
    NE: ["Omaha", "Lincoln", "Grand Island"],
    NV: ["Las Vegas", "Reno", "Henderson", "Carson City"],
    NH: ["Manchester", "Concord", "Nashua", "Portsmouth"],
    NJ: ["Newark", "Jersey City", "Atlantic City", "Princeton", "Hoboken", "Trenton"],
    NM: ["Albuquerque", "Santa Fe", "Las Cruces", "Roswell", "Taos"],
    NY: ["New York City", "Buffalo", "Rochester", "Albany", "Syracuse", "Ithaca", "Saratoga Springs"],
    NC: ["Charlotte", "Raleigh", "Durham", "Asheville", "Greensboro", "Wilmington", "Chapel Hill"],
    ND: ["Fargo", "Bismarck", "Grand Forks"],
    OH: ["Columbus", "Cleveland", "Cincinnati", "Toledo", "Akron", "Dayton"],
    OK: ["Oklahoma City", "Tulsa", "Norman", "Broken Arrow"],
    OR: ["Portland", "Eugene", "Salem", "Bend", "Ashland"],
    PA: ["Philadelphia", "Pittsburgh", "Harrisburg", "Allentown", "Erie", "Lancaster"],
    RI: ["Providence", "Newport", "Warwick"],
    SC: ["Charleston", "Columbia", "Greenville", "Myrtle Beach", "Hilton Head"],
    SD: ["Sioux Falls", "Rapid City", "Deadwood"],
    TN: ["Nashville", "Memphis", "Knoxville", "Chattanooga", "Gatlinburg"],
    TX: ["Houston", "Austin", "Dallas", "San Antonio", "Fort Worth", "El Paso", "Galveston", "Amarillo", "Corpus Christi", "Lubbock"],
    UT: ["Salt Lake City", "Park City", "Provo", "Moab", "St. George"],
    VT: ["Burlington", "Montpelier", "Stowe"],
    VA: ["Richmond", "Virginia Beach", "Norfolk", "Arlington", "Alexandria", "Charlottesville", "Williamsburg"],
    WA: ["Seattle", "Spokane", "Tacoma", "Olympia", "Bellevue", "Vancouver"],
    WV: ["Charleston", "Morgantown", "Huntington"],
    WI: ["Milwaukee", "Madison", "Green Bay", "Kenosha", "Racine"],
    WY: ["Cheyenne", "Jackson", "Casper"],
  };

  // Create MajorCity and City records for each US state
  const cityIdMap: Record<string, string> = {}; // "StateName:CityName" -> cityId

  for (const [stateCode, cityNames] of Object.entries(usMajorCitiesByState)) {
    const stateId = stateMap[stateCode];
    for (const cityName of cityNames) {
      // Create MajorCity
      await prisma.majorCity.create({
        data: {
          cityName,
          entityType: "state",
          stateId,
        },
      });

      // Create corresponding City record
      const city = await prisma.city.create({
        data: {
          name: cityName,
          countryId: us.id,
          stateId,
        },
      });
      cityIdMap[`${stateCode}:${cityName}`] = city.id;
    }
  }

  const usMajorCityCount = await prisma.majorCity.count({ where: { entityType: "state" } });
  console.log(`Created ${usMajorCityCount} US major cities`);

  // ═══════════════════════════════════════════════════════════════════════
  // 4. MAJOR CITIES FOR INTERNATIONAL COUNTRIES
  // ═══════════════════════════════════════════════════════════════════════
  console.log("Creating international major cities...");

  const intlMajorCities: { countryRef: typeof jp; countryCode: string; cities: string[] }[] = [
    {
      countryRef: jp,
      countryCode: "JP",
      cities: ["Tokyo", "Osaka", "Kyoto", "Yokohama", "Nagoya", "Sapporo", "Fukuoka", "Kobe", "Hiroshima", "Nara"],
    },
    {
      countryRef: fr,
      countryCode: "FR",
      cities: ["Paris", "Marseille", "Lyon", "Toulouse", "Nice", "Nantes", "Strasbourg", "Bordeaux", "Lille", "Montpellier"],
    },
    {
      countryRef: gb,
      countryCode: "GB",
      cities: ["London", "Manchester", "Birmingham", "Edinburgh", "Glasgow", "Liverpool", "Bristol", "Oxford", "Cambridge", "Bath"],
    },
    {
      countryRef: mx,
      countryCode: "MX",
      cities: ["Mexico City", "Cancun", "Guadalajara", "Monterrey", "Puebla", "Tijuana", "Playa del Carmen", "Oaxaca", "Merida", "San Miguel de Allende"],
    },
    {
      countryRef: ca,
      countryCode: "CA",
      cities: ["Toronto", "Vancouver", "Montreal", "Calgary", "Ottawa", "Edmonton", "Quebec City", "Winnipeg", "Halifax", "Victoria"],
    },
    {
      countryRef: it,
      countryCode: "IT",
      cities: ["Rome", "Florence", "Venice", "Milan", "Naples", "Turin", "Bologna", "Amalfi"],
    },
    {
      countryRef: de,
      countryCode: "DE",
      cities: ["Berlin", "Munich", "Hamburg", "Frankfurt", "Cologne", "Stuttgart", "Dresden", "Dusseldorf"],
    },
    {
      countryRef: es,
      countryCode: "ES",
      cities: ["Madrid", "Barcelona", "Seville", "Valencia", "Granada", "Bilbao", "Malaga", "San Sebastian"],
    },
    {
      countryRef: au,
      countryCode: "AU",
      cities: ["Sydney", "Melbourne", "Brisbane", "Perth", "Adelaide", "Gold Coast", "Cairns", "Canberra"],
    },
    {
      countryRef: br,
      countryCode: "BR",
      cities: ["Rio de Janeiro", "Sao Paulo", "Brasilia", "Salvador", "Fortaleza", "Manaus", "Curitiba", "Recife"],
    },
  ];

  for (const { countryRef, countryCode, cities } of intlMajorCities) {
    for (const cityName of cities) {
      // Create MajorCity
      await prisma.majorCity.create({
        data: {
          cityName,
          entityType: "country",
          countryId: countryRef.id,
        },
      });

      // Create corresponding City record
      const city = await prisma.city.create({
        data: {
          name: cityName,
          countryId: countryRef.id,
        },
      });
      cityIdMap[`${countryCode}:${cityName}`] = city.id;
    }
  }

  const intlMajorCityCount = await prisma.majorCity.count({ where: { entityType: "country" } });
  console.log(`Created ${intlMajorCityCount} international major cities`);

  // ═══════════════════════════════════════════════════════════════════════
  // 5. DEMO USER
  // ═══════════════════════════════════════════════════════════════════════
  console.log("Creating demo user...");

  const hashedPassword = await bcrypt.hash("password123", 10);
  const demoUser = await prisma.user.create({
    data: {
      email: "demo@example.com",
      name: "Demo User",
      hashedPassword,
    },
  });

  // ═══════════════════════════════════════════════════════════════════════
  // 6. SAMPLE TRIPS
  // ═══════════════════════════════════════════════════════════════════════
  console.log("Creating sample trips...");

  const trip1 = await prisma.trip.create({
    data: {
      userId: demoUser.id,
      name: "Japan Adventure 2024",
      startDate: new Date("2024-03-15"),
      endDate: new Date("2024-03-29"),
      notes: "Cherry blossom season in Japan. Visited Tokyo, Kyoto, and Osaka. Incredible food and temples.",
    },
  });

  const trip2 = await prisma.trip.create({
    data: {
      userId: demoUser.id,
      name: "European Summer 2023",
      startDate: new Date("2023-06-10"),
      endDate: new Date("2023-07-05"),
      notes: "Backpacking through France, Italy, and Spain. Amazing architecture, art, and cuisine.",
    },
  });

  const trip3 = await prisma.trip.create({
    data: {
      userId: demoUser.id,
      name: "US West Coast Road Trip",
      startDate: new Date("2024-07-01"),
      endDate: new Date("2024-07-14"),
      notes: "Drove from Seattle to San Diego along the Pacific Coast Highway. Stunning views!",
    },
  });

  const trip4 = await prisma.trip.create({
    data: {
      userId: demoUser.id,
      name: "Mexico City Weekend",
      startDate: new Date("2024-11-08"),
      endDate: new Date("2024-11-11"),
      notes: "Quick weekend getaway. Street food, museums, and Lucha Libre.",
    },
  });

  // ═══════════════════════════════════════════════════════════════════════
  // 7. TRIP COUNTRY ASSOCIATIONS
  // ═══════════════════════════════════════════════════════════════════════
  console.log("Creating trip-country associations...");

  await prisma.tripCountry.createMany({
    data: [
      { tripId: trip1.id, countryId: jp.id },
      { tripId: trip2.id, countryId: fr.id },
      { tripId: trip2.id, countryId: it.id },
      { tripId: trip2.id, countryId: es.id },
      { tripId: trip3.id, countryId: us.id },
      { tripId: trip4.id, countryId: mx.id },
    ],
      });

  // ═══════════════════════════════════════════════════════════════════════
  // 8. TRIP CITY ASSOCIATIONS
  // ═══════════════════════════════════════════════════════════════════════
  console.log("Creating trip-city associations...");

  await prisma.tripCity.createMany({
    data: [
      // Japan trip
      { tripId: trip1.id, cityId: cityIdMap["JP:Tokyo"] },
      { tripId: trip1.id, cityId: cityIdMap["JP:Kyoto"] },
      { tripId: trip1.id, cityId: cityIdMap["JP:Osaka"] },
      // Europe trip
      { tripId: trip2.id, cityId: cityIdMap["FR:Paris"] },
      { tripId: trip2.id, cityId: cityIdMap["FR:Lyon"] },
      { tripId: trip2.id, cityId: cityIdMap["IT:Rome"] },
      { tripId: trip2.id, cityId: cityIdMap["IT:Florence"] },
      { tripId: trip2.id, cityId: cityIdMap["ES:Barcelona"] },
      { tripId: trip2.id, cityId: cityIdMap["ES:Madrid"] },
      // West Coast trip
      { tripId: trip3.id, cityId: cityIdMap["WA:Seattle"] },
      { tripId: trip3.id, cityId: cityIdMap["OR:Portland"] },
      { tripId: trip3.id, cityId: cityIdMap["CA:San Francisco"] },
      { tripId: trip3.id, cityId: cityIdMap["CA:Los Angeles"] },
      { tripId: trip3.id, cityId: cityIdMap["CA:San Diego"] },
      // Mexico trip
      { tripId: trip4.id, cityId: cityIdMap["MX:Mexico City"] },
    ],
      });

  // ═══════════════════════════════════════════════════════════════════════
  // 9. COUNTRY VISITS (~12)
  // ═══════════════════════════════════════════════════════════════════════
  console.log("Creating country visits...");

  const visitedCountries = [
    { ref: us, date: "2020-01-01", note: "Home country" },
    { ref: jp, date: "2024-03-15", note: "Cherry blossom trip" },
    { ref: fr, date: "2023-06-10", note: "European summer" },
    { ref: it, date: "2023-06-20", note: "European summer" },
    { ref: es, date: "2023-06-28", note: "European summer" },
    { ref: mx, date: "2024-11-08", note: "Weekend getaway" },
    { ref: ca, date: "2022-08-15", note: "Vancouver trip" },
    { ref: gb, date: "2022-12-20", note: "Christmas in London" },
    { ref: de, date: "2021-10-01", note: "Oktoberfest" },
    { ref: au, date: "2023-01-10", note: "New Year's in Sydney" },
    { ref: br, date: "2022-02-25", note: "Carnival in Rio" },
  ];

  // Look up Thailand
  const thailand = await prisma.country.findUnique({ where: { isoCode: "TH" } });
  if (thailand) {
    visitedCountries.push({ ref: thailand, date: "2023-11-15", note: "Beach holiday in Thailand" });
  }

  for (const vc of visitedCountries) {
    await prisma.visit.create({
      data: {
        userId: demoUser.id,
        entityType: "country",
        entityId: vc.ref.id,
        dateFirstVisited: new Date(vc.date),
        dateLastVisited: new Date(vc.date),
        notes: vc.note,
      },
    });
  }

  console.log(`Created ${visitedCountries.length} country visits`);

  // ═══════════════════════════════════════════════════════════════════════
  // 10. STATE VISITS (~8)
  // ═══════════════════════════════════════════════════════════════════════
  console.log("Creating state visits...");

  const visitedStates = [
    { code: "CA", date: "2020-06-15", note: "West Coast road trip" },
    { code: "NY", date: "2019-12-28", note: "New Year's Eve" },
    { code: "WA", date: "2024-07-01", note: "Pacific coast road trip start" },
    { code: "OR", date: "2024-07-04", note: "Portland stop on road trip" },
    { code: "TX", date: "2021-03-10", note: "SXSW festival" },
    { code: "FL", date: "2022-04-01", note: "Spring break" },
    { code: "MA", date: "2020-10-05", note: "Fall foliage" },
    { code: "CO", date: "2023-02-15", note: "Skiing in Aspen" },
  ];

  for (const vs of visitedStates) {
    await prisma.visit.create({
      data: {
        userId: demoUser.id,
        entityType: "state",
        entityId: stateMap[vs.code],
        dateFirstVisited: new Date(vs.date),
        dateLastVisited: new Date(vs.date),
        notes: vs.note,
      },
    });
  }

  console.log(`Created ${visitedStates.length} state visits`);

  // ═══════════════════════════════════════════════════════════════════════
  // 11. CITY VISITS (~20)
  // ═══════════════════════════════════════════════════════════════════════
  console.log("Creating city visits...");

  const visitedCities = [
    // US Cities
    { key: "CA:Los Angeles", date: "2020-06-15", note: "Hollywood and beaches" },
    { key: "CA:San Francisco", date: "2024-07-08", note: "Golden Gate Bridge" },
    { key: "CA:San Diego", date: "2024-07-12", note: "Amazing zoo and Gaslamp Quarter" },
    { key: "NY:New York City", date: "2019-12-28", note: "Times Square NYE" },
    { key: "WA:Seattle", date: "2024-07-01", note: "Pike Place Market" },
    { key: "OR:Portland", date: "2024-07-04", note: "Food trucks and breweries" },
    { key: "TX:Austin", date: "2021-03-10", note: "Live music capital" },
    { key: "FL:Miami", date: "2022-04-01", note: "South Beach" },
    { key: "MA:Boston", date: "2020-10-05", note: "Freedom Trail" },
    { key: "CO:Denver", date: "2023-02-15", note: "Gateway to the Rockies" },
    // International Cities
    { key: "JP:Tokyo", date: "2024-03-15", note: "Shibuya crossing, Akihabara, Tsukiji" },
    { key: "JP:Kyoto", date: "2024-03-20", note: "Fushimi Inari, bamboo forest" },
    { key: "JP:Osaka", date: "2024-03-25", note: "Street food in Dotonbori" },
    { key: "FR:Paris", date: "2023-06-10", note: "Eiffel Tower, Louvre" },
    { key: "FR:Lyon", date: "2023-06-14", note: "Gastronomy capital" },
    { key: "IT:Rome", date: "2023-06-20", note: "Colosseum, Vatican" },
    { key: "IT:Florence", date: "2023-06-23", note: "Renaissance art" },
    { key: "ES:Barcelona", date: "2023-06-28", note: "Sagrada Familia, La Rambla" },
    { key: "ES:Madrid", date: "2023-07-01", note: "Prado Museum, tapas" },
    { key: "MX:Mexico City", date: "2024-11-08", note: "Zocalo, Chapultepec, tacos al pastor" },
  ];

  for (const vc of visitedCities) {
    const cityId = cityIdMap[vc.key];
    if (cityId) {
      await prisma.visit.create({
        data: {
          userId: demoUser.id,
          entityType: "city",
          entityId: cityId,
          dateFirstVisited: new Date(vc.date),
          dateLastVisited: new Date(vc.date),
          notes: vc.note,
        },
      });
    }
  }

  console.log(`Created ${visitedCities.length} city visits`);

  // ═══════════════════════════════════════════════════════════════════════
  // 12. SAMPLE PLACES (~15)
  // ═══════════════════════════════════════════════════════════════════════
  console.log("Creating sample places...");

  const places = [
    // Tokyo
    {
      cityKey: "JP:Tokyo",
      name: "Tsukiji Outer Market",
      category: "restaurant",
      visitedOn: "2024-03-16",
      recommendation: "loved",
      notes: "Best sushi breakfast ever",
      tags: "sushi,breakfast,market",
      tripId: trip1.id,
    },
    {
      cityKey: "JP:Tokyo",
      name: "Senso-ji Temple",
      category: "landmark",
      visitedOn: "2024-03-17",
      recommendation: "loved",
      notes: "Beautiful ancient temple in Asakusa",
      tags: "temple,historic,free",
      tripId: trip1.id,
    },
    {
      cityKey: "JP:Kyoto",
      name: "Fushimi Inari Shrine",
      category: "landmark",
      visitedOn: "2024-03-20",
      recommendation: "loved",
      notes: "Thousands of vermillion torii gates",
      tags: "shrine,hiking,iconic",
      tripId: trip1.id,
    },
    // Paris
    {
      cityKey: "FR:Paris",
      name: "Louvre Museum",
      category: "museum",
      visitedOn: "2023-06-11",
      recommendation: "loved",
      notes: "Saw the Mona Lisa and Venus de Milo",
      tags: "museum,art,historic",
      tripId: trip2.id,
    },
    {
      cityKey: "FR:Paris",
      name: "Le Petit Cler",
      category: "restaurant",
      visitedOn: "2023-06-12",
      recommendation: "loved",
      notes: "Perfect French bistro near Eiffel Tower",
      tags: "french,bistro,dinner",
      tripId: trip2.id,
    },
    // Rome
    {
      cityKey: "IT:Rome",
      name: "Colosseum",
      category: "landmark",
      visitedOn: "2023-06-20",
      recommendation: "loved",
      notes: "Ancient gladiatorial arena, skip-the-line tickets are a must",
      tags: "historic,roman,iconic",
      tripId: trip2.id,
    },
    {
      cityKey: "IT:Rome",
      name: "Trattoria Da Enzo",
      category: "restaurant",
      visitedOn: "2023-06-21",
      recommendation: "loved",
      notes: "Best cacio e pepe in Trastevere",
      tags: "italian,pasta,trattoria",
      tripId: trip2.id,
    },
    // Florence
    {
      cityKey: "IT:Florence",
      name: "Uffizi Gallery",
      category: "museum",
      visitedOn: "2023-06-23",
      recommendation: "loved",
      notes: "Botticelli's Birth of Venus in person",
      tags: "museum,art,renaissance",
      tripId: trip2.id,
    },
    // Barcelona
    {
      cityKey: "ES:Barcelona",
      name: "Sagrada Familia",
      category: "landmark",
      visitedOn: "2023-06-28",
      recommendation: "loved",
      notes: "Gaudi's masterpiece, book tickets months in advance",
      tags: "gaudi,church,architecture",
      tripId: trip2.id,
    },
    // San Francisco
    {
      cityKey: "CA:San Francisco",
      name: "Golden Gate Bridge",
      category: "landmark",
      visitedOn: "2024-07-08",
      recommendation: "loved",
      notes: "Walked across on a clear day, stunning views",
      tags: "bridge,iconic,walk",
      tripId: trip3.id,
    },
    {
      cityKey: "CA:San Francisco",
      name: "Tartine Bakery",
      category: "restaurant",
      visitedOn: "2024-07-09",
      recommendation: "loved",
      notes: "Morning bun is legendary",
      tags: "bakery,breakfast,pastry",
      tripId: trip3.id,
    },
    // NYC
    {
      cityKey: "NY:New York City",
      name: "Metropolitan Museum of Art",
      category: "museum",
      visitedOn: "2019-12-29",
      recommendation: "loved",
      notes: "Could spend days here. Egyptian Temple of Dendur is breathtaking",
      tags: "museum,art,historic",
      tripId: null,
    },
    {
      cityKey: "NY:New York City",
      name: "Joe's Pizza",
      category: "restaurant",
      visitedOn: "2019-12-30",
      recommendation: "loved",
      notes: "Classic NYC slice",
      tags: "pizza,nyc,quick",
      tripId: null,
    },
    // Mexico City
    {
      cityKey: "MX:Mexico City",
      name: "Museo Nacional de Antropologia",
      category: "museum",
      visitedOn: "2024-11-09",
      recommendation: "loved",
      notes: "Aztec Sun Stone and Maya exhibits are incredible",
      tags: "museum,history,aztec",
      tripId: trip4.id,
    },
    {
      cityKey: "MX:Mexico City",
      name: "Taqueria Los Cocuyos",
      category: "restaurant",
      visitedOn: "2024-11-10",
      recommendation: "loved",
      notes: "Late-night street tacos, unforgettable suadero",
      tags: "tacos,street-food,late-night",
      tripId: trip4.id,
    },
  ];

  for (const p of places) {
    const cityId = cityIdMap[p.cityKey];
    if (cityId) {
      await prisma.place.create({
        data: {
          userId: demoUser.id,
          cityId,
          tripId: p.tripId,
          name: p.name,
          category: p.category,
          visitedOn: new Date(p.visitedOn),
          recommendation: p.recommendation,
          notes: p.notes,
          tags: p.tags,
        },
      });
    }
  }

  console.log(`Created ${places.length} sample places`);

  // ═══════════════════════════════════════════════════════════════════════
  // 13. WONDERS OF THE WORLD TRACKER
  // ═══════════════════════════════════════════════════════════════════════
  console.log("Creating Wonders of the World tracker...");

  const tracker = await prisma.tracker.create({
    data: {
      userId: demoUser.id,
      name: "Wonders of the World",
      type: "bucket-list",
    },
  });

  // Look up countries for the wonders
  const peru = await prisma.country.findUnique({ where: { isoCode: "PE" } });
  const jordan = await prisma.country.findUnique({ where: { isoCode: "JO" } });
  const india = await prisma.country.findUnique({ where: { isoCode: "IN" } });
  const china = await prisma.country.findUnique({ where: { isoCode: "CN" } });
  const egypt = await prisma.country.findUnique({ where: { isoCode: "EG" } });

  const wonders = [
    {
      name: "Great Wall of China",
      location: "Beijing, China",
      countryId: china?.id ?? null,
      visited: false,
      visitedOn: null,
      notes: "One of the most iconic structures in human history",
      imageUrl: null,
    },
    {
      name: "Petra",
      location: "Ma'an, Jordan",
      countryId: jordan?.id ?? null,
      visited: false,
      visitedOn: null,
      notes: "Ancient city carved into rose-red cliffs",
      imageUrl: null,
    },
    {
      name: "Christ the Redeemer",
      location: "Rio de Janeiro, Brazil",
      countryId: br.id,
      visited: true,
      visitedOn: new Date("2022-02-26"),
      notes: "Visited during Carnival, incredible views from the top",
      imageUrl: null,
    },
    {
      name: "Machu Picchu",
      location: "Cusco Region, Peru",
      countryId: peru?.id ?? null,
      visited: false,
      visitedOn: null,
      notes: "Inca citadel high in the Andes",
      imageUrl: null,
    },
    {
      name: "Chichen Itza",
      location: "Yucatan, Mexico",
      countryId: mx.id,
      visited: true,
      visitedOn: new Date("2024-11-10"),
      notes: "Day trip from Cancun, the pyramid is massive",
      imageUrl: null,
    },
    {
      name: "Colosseum",
      location: "Rome, Italy",
      countryId: it.id,
      cityId: cityIdMap["IT:Rome"],
      visited: true,
      visitedOn: new Date("2023-06-20"),
      notes: "Walked through the underground chambers",
      imageUrl: null,
    },
    {
      name: "Taj Mahal",
      location: "Agra, India",
      countryId: india?.id ?? null,
      visited: false,
      visitedOn: null,
      notes: "Must see at sunrise",
      imageUrl: null,
    },
    {
      name: "Great Pyramid of Giza",
      location: "Giza, Egypt",
      countryId: egypt?.id ?? null,
      visited: false,
      visitedOn: null,
      notes: "The oldest and only surviving ancient wonder",
      imageUrl: null,
    },
  ];

  for (const w of wonders) {
    await prisma.trackerItem.create({
      data: {
        trackerId: tracker.id,
        name: w.name,
        location: w.location,
        countryId: w.countryId,
        cityId: "cityId" in w ? (w as { cityId?: string }).cityId : undefined,
        visited: w.visited,
        visitedOn: w.visitedOn,
        notes: w.notes,
        imageUrl: w.imageUrl,
      },
    });
  }

  const visitedWonders = wonders.filter((w) => w.visited).length;
  console.log(`Created Wonders tracker with ${wonders.length} items (${visitedWonders} visited)`);

  // ═══════════════════════════════════════════════════════════════════════
  // SUMMARY
  // ═══════════════════════════════════════════════════════════════════════
  const counts = {
    countries: await prisma.country.count(),
    states: await prisma.state.count(),
    cities: await prisma.city.count(),
    majorCities: await prisma.majorCity.count(),
    users: await prisma.user.count(),
    trips: await prisma.trip.count(),
    visits: await prisma.visit.count(),
    places: await prisma.place.count(),
    trackers: await prisma.tracker.count(),
    trackerItems: await prisma.trackerItem.count(),
  };

  console.log("\n=== Seed Complete ===");
  console.log(`Countries:    ${counts.countries}`);
  console.log(`States:       ${counts.states}`);
  console.log(`Cities:       ${counts.cities}`);
  console.log(`Major Cities: ${counts.majorCities}`);
  console.log(`Users:        ${counts.users}`);
  console.log(`Trips:        ${counts.trips}`);
  console.log(`Visits:       ${counts.visits}`);
  console.log(`Places:       ${counts.places}`);
  console.log(`Trackers:     ${counts.trackers}`);
  console.log(`Tracker Items:${counts.trackerItems}`);
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
