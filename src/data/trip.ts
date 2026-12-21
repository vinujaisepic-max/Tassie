// Single source of truth for the trip. Built from "Tasmania Tour Plan" (Sanura sheet).
// Coordinates are [longitude, latitude] and APPROXIMATE (pins and route only). Google Maps links use
// names and addresses, so they stay exact.

export type LngLat = [number, number];
export type Tier = "plan" | "must" | "great" | "optional" | "skip";

export interface Activity { name: string; tier: Tier; detail: string; query: string }
export interface Place { name: string; address?: string; query?: string; time?: string }
export interface Stay { name: string; address: string; detail: string; query: string }
export interface Day {
  n: number;
  date: string; // YYYY-MM-DD (Australia/Hobart)
  title: string;
  summary: string;
  start: Place;
  end: Place;
  distance?: string;
  seaCrossing?: boolean;
  stay?: Stay;
  overnight?: string;
  activities: Activity[];
  path: LngLat[]; // approximate road (or sea) route for this day
  pin: string; // id of the pin highlighted for this day
  focus?: { center: LngLat; zoom: number; pitch: number; bearing: number };
}

export const OVERVIEW = { center: [146.6, -41.75] as LngLat, zoom: 6.45, zoomMobile: 5.7 };

export const PINS: { id: string; label: string; lngLat: LngLat; ferry?: boolean }[] = [
  { id: "geelong", label: "Geelong terminal", lngLat: [144.372, -38.113], ferry: true },
  { id: "devonport", label: "Devonport terminal", lngLat: [146.37, -41.18], ferry: true },
  { id: "launceston", label: "Launceston", lngLat: [147.14, -41.437] },
  { id: "sthelens", label: "St Helens", lngLat: [148.247, -41.3205] },
  { id: "hobart", label: "Hobart", lngLat: [147.314, -42.866] },
  { id: "strahan", label: "Strahan", lngLat: [145.3265, -42.155] },
  { id: "granary", label: "Promised Land", lngLat: [146.2045, -41.4278] },
];

const SEA: LngLat[] = [[144.372, -38.113], [144.62, -38.3], [145.5, -40.0], [146.37, -41.18]];
const q = (s: string) => s;

export const DAYS: Day[] = [
  {
    n: 1, date: "2026-12-23", title: "Home to the Spirit of Tasmania",
    summary: "Drive to Geelong (about 70 km from Melbourne CBD), check in by 6:00 PM and sail at 6:45 PM with both cars. The ferry crosses Bass Strait overnight and arrives in Devonport at 6:00 AM on 24 Dec.",
    start: { name: "Home" },
    end: { name: "Spirit of Tasmania terminal, Geelong", address: "136 Corio Quay Road, North Geelong VIC 3215", query: q("Spirit of Tasmania Terminal, 136 Corio Quay Road, North Geelong VIC"), time: "Check in by 6:00 PM" },
    seaCrossing: true, overnight: "Overnight on board (departs 6:45 PM, arrives Devonport 6:00 AM)",
    activities: [],
    path: SEA, pin: "devonport",
    focus: { center: [146.37, -41.18], zoom: 12.3, pitch: 60, bearing: -20 },
  },
  {
    n: 2, date: "2026-12-24", title: "Devonport to Launceston",
    summary: "Disembark around 6:30 AM and drive the Bass Highway to Launceston, with cheese and chocolate stops on the way. Buy all food and fuel today, because most shops are closed on Christmas Day.",
    start: { name: "Spirit of Tasmania terminal, Devonport", address: "112 Wright St, East Devonport TAS 7310", query: q("Spirit of Tasmania Terminal, 112 Wright St, East Devonport TAS"), time: "Arrive 6:00 AM" },
    end: { name: "Hotel Grand Chancellor Launceston", address: "Launceston CBD", query: q("Hotel Grand Chancellor Launceston TAS") },
    distance: "100 km, about 1h 10m",
    stay: { name: "Hotel Grand Chancellor Launceston", address: "Launceston CBD (see booking confirmation for the street address)", detail: "Night 1 of 2 · 2 rooms, $889.20 for both nights · check-in 2 PM, out 10 AM · on-site parking · ask for early check-in or bag storage", query: q("Hotel Grand Chancellor Launceston TAS") },
    activities: [
      { name: "Ashgrove Cheese Dairy Door (Elizabeth Town)", tier: "must", detail: "25–35 min · free entry, tastings extra · about 2 min detour. Cheese tastings and milkshakes.", query: "Ashgrove Cheese Dairy Door, Elizabeth Town TAS" },
      { name: "Anvers Chocolate Factory (Latrobe)", tier: "great", detail: "30–45 min · free entry · about 2 min detour. Opens 7 AM for waffles and chocolate.", query: "Anvers Chocolate Factory, Latrobe TAS" },
      { name: "Woolworths Wellington St (groceries and fuel)", tier: "plan", detail: "36–40 Wellington St · open 7 AM–11 PM normally, closes earlier today and is closed 25 Dec.", query: "Woolworths Wellington St, 36-40 Wellington St, Launceston TAS" },
      { name: "Cataract Gorge, First Basin", tier: "plan", detail: "72 Basin Rd · free entry · car park $1/hr or $6/day (9am–5pm). Pool is free, but check the water-quality alert before swimming in the gorge.", query: "Cataract Gorge Reserve First Basin, 72 Basin Rd, West Launceston TAS" },
      { name: "City Park playground", tier: "plan", detail: "45–55 Tamar St · free · 8am–4:30pm.", query: "City Park, Tamar St, Launceston TAS" },
      { name: "Gorge Scenic Chairlift", tier: "optional", detail: "69 Basin Rd · 9am–6pm (last ride 5:45pm) · one way $15 adult / $10 child, return $20 / $12, under 3 free.", query: "Gorge Scenic Chairlift, 69 Basin Rd, West Launceston TAS" },
      { name: "Marakoopa Cave (Mole Creek)", tier: "optional", detail: "About 1h 15m · adult $32, child $16, family $80 · detour about 55–60 min. Glow worms and an underground river.", query: "Marakoopa Cave, Mole Creek TAS" },
      { name: "Trowunna Wildlife Sanctuary (Mole Creek)", tier: "optional", detail: "1.5–2 hrs · adult about $30, child about $18 · detour about 45 min.", query: "Trowunna Wildlife Sanctuary, Mole Creek TAS" },
      { name: "Woolmers Estate (Longford)", tier: "skip", detail: "1.5 hrs · entry fee · detour about 25 min. Less engaging for kids than Cataract Gorge.", query: "Woolmers Estate, Longford TAS" },
    ],
    path: [[146.37, -41.18], [146.41, -41.24], [146.65, -41.53], [146.84, -41.52], [147.14, -41.44]], pin: "launceston",
  },
  {
    n: 3, date: "2026-12-25", title: "Christmas Day in Launceston",
    summary: "An easy Christmas Day around Launceston: a picnic or BBQ at Cataract Gorge or City Park. Most shops, the Visitor Centre and QVMAG are closed, so use the food bought yesterday.",
    start: { name: "Hotel Grand Chancellor Launceston", query: q("Hotel Grand Chancellor Launceston TAS") },
    end: { name: "Cataract Gorge / City Park", address: "72 Basin Rd, West Launceston TAS 7250", query: q("Cataract Gorge Reserve, 72 Basin Rd, West Launceston TAS") },
    stay: { name: "Hotel Grand Chancellor Launceston", address: "Launceston CBD", detail: "Night 2 of 2", query: q("Hotel Grand Chancellor Launceston TAS") },
    activities: [
      { name: "Christmas Day picnic / BBQ", tier: "plan", detail: "Cataract Gorge or City Park. Self-cater with food from 24 Dec.", query: "Cataract Gorge Reserve, 72 Basin Rd, West Launceston TAS" },
      { name: "Gorge Scenic Chairlift and Alexandra Suspension Bridge", tier: "great", detail: "45–60 min · bridge free, chairlift $15–$20 adult / $10–$12 child · open Christmas Day.", query: "Alexandra Suspension Bridge, Cataract Gorge, Launceston TAS" },
      { name: "Duck Reach Power Station Walk", tier: "great", detail: "1–1.5 hrs return · free · scenic bushwalk from First Basin.", query: "Duck Reach Power Station, Cataract Gorge, Launceston TAS" },
    ],
    path: [[147.14, -41.437], [147.1205, -41.4488]], pin: "launceston",
    focus: { center: [147.13, -41.443], zoom: 11.4, pitch: 58, bearing: 30 },
  },
  {
    n: 4, date: "2026-12-26", title: "Launceston to St Helens",
    summary: "Drive via Scottsdale and the Tasman Highway, with lavender, a suspension bridge and a waterfall on the way. Finish with beaches at Binalong Bay and the Bay of Fires.",
    start: { name: "Hotel Grand Chancellor Launceston", query: q("Hotel Grand Chancellor Launceston TAS") },
    end: { name: "Bayside Hotel St Helens", address: "2 Cecilia Street, St Helens TAS 7216", query: q("Bayside Hotel St Helens, 2 Cecilia Street, St Helens TAS") },
    distance: "166 km, about 2h 35m",
    stay: { name: "Bayside Hotel St Helens", address: "2 Cecilia Street, St Helens TAS 7216 · 03 6376 1466", detail: "1 night · 2 rooms, $354.96 · check-in 2–8 PM, out 10 AM · bistro open daily", query: q("Bayside Hotel St Helens, 2 Cecilia Street, St Helens TAS") },
    activities: [
      { name: "Bridestowe Lavender Estate (Nabowla)", tier: "must", detail: "45–60 min · $20 (16+), under 16 free · detour about 20 min. Peak purple bloom in late December; lavender ice cream.", query: "Bridestowe Lavender Estate, Nabowla TAS" },
      { name: "St Columba Falls (Pyengana)", tier: "must", detail: "30–40 min · free · detour about 20 min. Short rainforest walk to the 90 m falls.", query: "St Columba Falls, Pyengana TAS" },
      { name: "Derby Suspension Bridge and Lake Derby", tier: "great", detail: "30–45 min · free · on the way. Leg-stretch and lake views.", query: "Derby Suspension Bridge, Derby TAS" },
      { name: "Little Blue Lake (South Mount Cameron)", tier: "great", detail: "15–20 min · free · detour about 25 min. Electric-blue mineral lake.", query: "Little Blue Lake, South Mount Cameron TAS" },
      { name: "Groceries: Hillys IGA, St Helens", tier: "plan", detail: "23 Cecilia St · normally 7am–7pm. Call 03 6376 1161 to confirm Boxing Day hours.", query: "Hillys IGA, 23 Cecilia St, St Helens TAS" },
      { name: "Binalong Bay beach (Bay of Fires)", tier: "plan", detail: "Binalong Bay Rd, about 12 km NE of St Helens · free. Buy food and fuel in St Helens first.", query: "Binalong Bay, TAS" },
      { name: "Cosy Corner", tier: "plan", detail: "Sheltered white-sand beach. Swimcart Beach has strong currents, so swim with caution. Campfire ban active. Allow about 2 hrs at the beaches (2WD is fine).", query: "Cosy Corner, Bay of Fires, TAS" },
      { name: "Weldborough Pass Rainforest Walk", tier: "optional", detail: "20 min · free · right on the A3. Quick rainforest loop.", query: "Weldborough Pass Rainforest Walk, TAS" },
      { name: "Peron Dunes (St Helens)", tier: "skip", detail: "1 hr+ · free · detour about 15 min. Better for 4WD and sandboarding; the Bay of Fires beaches are nicer.", query: "Peron Dunes, St Helens TAS" },
    ],
    path: [[147.14, -41.44], [147.22, -41.27], [147.52, -41.16], [147.8, -41.18], [147.93, -41.21], [148.247, -41.3205]], pin: "sthelens",
  },
  {
    n: 5, date: "2026-12-27", title: "St Helens to Hobart",
    summary: "A long drive down the east coast (about 255 km), so leave around 8 AM. Stop at the Bicheno Blowhole, have lunch in Swansea and see Spiky Bridge before arriving in Hobart.",
    start: { name: "Bayside Hotel St Helens", query: q("Bayside Hotel St Helens, 2 Cecilia Street, St Helens TAS"), time: "Leave about 8:00 AM" },
    end: { name: "Rydges Hobart", address: "393 Argyle St, North Hobart TAS 7000", query: q("Rydges Hobart, 393 Argyle St, North Hobart TAS") },
    distance: "About 255 km (St Helens–Bicheno 77, –Swansea 43, –Hobart 134)",
    stay: { name: "Rydges Hobart", address: "393 Argyle St, North Hobart TAS 7000 · 03 6231 1588", detail: "Night 1 of 3 (27–30 Dec) · check-in 3–10:30 PM, out 10 AM · free parking · about 2 km from the CBD", query: q("Rydges Hobart, 393 Argyle St, North Hobart TAS") },
    activities: [
      { name: "Bicheno Blowhole and foreshore walk", tier: "plan", detail: "Redbill Beach to The Gulch. Best at high tide or swell.", query: "Bicheno Blowhole, Bicheno TAS" },
      { name: "Lunch in Swansea: Bark Mill Tavern", tier: "plan", detail: "Open daily 11am–9pm. Kate’s Berry Farm is reported closed until 23 Jan and Melshell Oyster Shack is closed on weekends and public holidays.", query: "Bark Mill Tavern, Swansea TAS" },
      { name: "Spiky Bridge (south of Swansea)", tier: "great", detail: "10–15 min · free · on the A3. Convict-built bridge from 1843; quick photo stop.", query: "Spiky Bridge, Swansea TAS" },
      { name: "Groceries in Hobart", tier: "plan", detail: "Open Sunday 27 Dec: Woolworths New Town 7am–11pm, Coles New Town 7am–10pm, Woolworths CBD 7am–10pm.", query: "Woolworths New Town, Hobart TAS" },
      { name: "Wineglass Bay Lookout (Freycinet NP)", tier: "optional", detail: "Extra 53 km and 1h 15m drive plus a 1–1.5 hr walk. Only if leaving St Helens about 8 AM. Parks Pass needed.", query: "Wineglass Bay Lookout, Freycinet National Park TAS" },
      { name: "East Coast Natureworld (Bicheno)", tier: "optional", detail: "1.5–2 hrs · adult about $32, child about $19. Overlaps with Bonorong on Day 7.", query: "East Coast Natureworld, Bicheno TAS" },
      { name: "Maria Island Ferry (Triabunna)", tier: "skip", detail: "5–7 hrs minimum · adult $59, child $36.50 plus Parks Pass. Needs a full day.", query: "Maria Island Ferry, Triabunna TAS" },
    ],
    path: [[148.247, -41.3205], [148.3, -41.87], [148.07, -42.12], [147.87, -42.55], [147.56, -42.78], [147.314, -42.866]], pin: "hobart",
  },
  {
    n: 6, date: "2026-12-28", title: "Port Arthur and the Tasman Peninsula",
    summary: "A public holiday (Boxing Day observed). Leave about 7:30 AM for the 9 AM opening of Port Arthur, then stop at the Remarkable Cave, Tasman Arch and Eaglehawk Neck on the way back.",
    start: { name: "Rydges Hobart", query: q("Rydges Hobart, 393 Argyle St, North Hobart TAS"), time: "Leave about 7:30 AM" },
    end: { name: "Port Arthur Historic Site", address: "Arthur Highway, Port Arthur TAS 7182", query: q("Port Arthur Historic Site, Arthur Highway, Port Arthur TAS"), time: "Opens 9:00 AM" },
    distance: "92 km each way, about 1h 30m",
    stay: { name: "Rydges Hobart", address: "393 Argyle St, North Hobart TAS 7000", detail: "Night 2 of 3. Book dinner ahead (public holiday).", query: q("Rydges Hobart, 393 Argyle St, North Hobart TAS") },
    activities: [
      { name: "Port Arthur Historic Site", tier: "plan", detail: "9am–5pm, open 28 Dec · $55 adult / $27.50 child = $330 for 4 adults and 4 children · includes a 20 min cruise and talks, valid 2 days · book ahead. 1800 659 101.", query: "Port Arthur Historic Site, Arthur Highway, Port Arthur TAS" },
      { name: "Remarkable Cave", tier: "plan", detail: "15 min return, 115 stairs · Parks Pass required.", query: "Remarkable Cave, Tasman Peninsula TAS" },
      { name: "Tasman Arch and Devils Kitchen", tier: "plan", detail: "Reopened after the winter upgrade (Parks Tasmania, 19 Oct 2026).", query: "Tasman Arch, Tasman Peninsula TAS" },
      { name: "Eaglehawk Neck: Tessellated Pavement, Doo Town, Pirates Bay lookout", tier: "plan", detail: "Tessellated Pavement is a 10 min return walk, best at low tide and slippery when wet · Pirates Bay parking · Parks Pass.", query: "Tessellated Pavement, Eaglehawk Neck TAS" },
      { name: "Coal Mines Historic Site (Saltwater River)", tier: "great", detail: "45–60 min · free · detour about 30–35 min. Crowd-free UNESCO convict ruins if energy remains.", query: "Coal Mines Historic Site, Saltwater River TAS" },
      { name: "Tasmanian Devil Unzoo (Taranna)", tier: "optional", detail: "1.5–2 hrs · adult $65, child $38, family $160. Much dearer than Bonorong next day.", query: "Tasmanian Devil Unzoo, Taranna TAS" },
      { name: "Cape Hauy / Cape Raoul walks", tier: "skip", detail: "4–5 hrs · Parks Pass. Too long and strenuous to add to Port Arthur day.", query: "Cape Hauy Track, Fortescue Bay TAS" },
    ],
    path: [[147.314, -42.866], [147.56, -42.78], [147.94, -43.02], [147.85, -43.147]], pin: "hobart",
  },
  {
    n: 7, date: "2026-12-29", title: "kunanyi, Bonorong and Richmond",
    summary: "Mountain, wildlife and history around Hobart: kunanyi / Mount Wellington (it is about 6°C colder with wind, so bring layers), Bonorong Wildlife Sanctuary, then Richmond before returning to Hobart. MONA is closed on Tuesdays.",
    start: { name: "Rydges Hobart", query: q("Rydges Hobart, 393 Argyle St, North Hobart TAS"), time: "Leave about 9:00 AM" },
    end: { name: "Rydges Hobart", query: q("Rydges Hobart, 393 Argyle St, North Hobart TAS") },
    distance: "About 48 km in total",
    stay: { name: "Rydges Hobart", address: "393 Argyle St, North Hobart TAS 7000", detail: "Night 3 of 3", query: q("Rydges Hobart, 393 Argyle St, North Hobart TAS") },
    activities: [
      { name: "kunanyi / Mount Wellington summit (1,271 m)", tier: "plan", detail: "Pinnacle Road · 21 km, about 30 min. Check road status on 03 6238 2711. Bring layers.", query: "kunanyi Mount Wellington Pinnacle, Pinnacle Road, TAS" },
      { name: "Bonorong Wildlife Sanctuary", tier: "plan", detail: "593 Briggs Road, Brighton · 9am–5pm · adult $37, child (6–17) $22, under 6 free, family $105 · 03 6268 1184.", query: "Bonorong Wildlife Sanctuary, 593 Briggs Road, Brighton TAS" },
      { name: "Richmond Bridge (1825) and village", tier: "plan", detail: "Oldest bridge in Australia. Lolly Shop open 10am–5pm.", query: "Richmond Bridge, Richmond TAS" },
      { name: "Royal Tasmanian Botanical Gardens", tier: "must", detail: "1–1.5 hrs · free · open 8am–6:30pm · near Rydges. Subantarctic Plant House.", query: "Royal Tasmanian Botanical Gardens, Hobart TAS" },
      { name: "Old Hobart Town Model Village (Richmond)", tier: "great", detail: "30–45 min · about $15 adult / $8 child. 1820s miniature village.", query: "Old Hobart Town Model Village, Richmond TAS" },
      { name: "Richmond Gaol", tier: "optional", detail: "37 Bathurst St · 9am–5pm · adult $12, child $6, family $30 · 03 6260 2127.", query: "Richmond Gaol, 37 Bathurst St, Richmond TAS" },
      { name: "MONA (Berriedale)", tier: "skip", detail: "Closed on Tuesdays (29 Dec is a Tuesday).", query: "MONA, Berriedale TAS" },
    ],
    path: [[147.314, -42.866], [147.236, -42.896], [147.265, -42.7], [147.44, -42.735], [147.314, -42.866]], pin: "hobart",
  },
  {
    n: 8, date: "2026-12-30", title: "Hobart to Strahan",
    summary: "The big drive west on the Lyell Highway (about 300 km), leaving by 7:30 AM. Refuel before the west coast and keep stops short, because the Gordon River cruise leaves at 9 AM tomorrow.",
    start: { name: "Rydges Hobart", query: q("Rydges Hobart, 393 Argyle St, North Hobart TAS"), time: "Leave about 7:30 AM" },
    end: { name: "Strahan Village", address: "The Esplanade, Strahan TAS 7468", query: q("Strahan Village, The Esplanade, Strahan TAS") },
    distance: "300 km, about 4h 30m without stops",
    stay: { name: "Strahan Village (NRMA Parks & Resorts)", address: "The Esplanade, Strahan TAS 7468 · 1300 061 836", detail: "1 night · 2 rooms, $459 · check-in 2–9 PM, out 10 AM · near the wharf. Book dinner ahead.", query: q("Strahan Village, The Esplanade, Strahan TAS") },
    activities: [
      { name: "Mount Field National Park: Russell Falls", tier: "must", detail: "45–60 min (20–30 min walk) · Parks Pass · detour about 25 min. Paved rainforest walk to the waterfall.", query: "Russell Falls, Mount Field National Park TAS" },
      { name: "Lake St Clair and The Wall in the Wilderness (Derwent Bridge)", tier: "plan", detail: "The Wall: 15352 Lyell Hwy, about $18 adult / $4 child (cafe closed). Lake St Clair Visitor Centre 8:15am–4:45pm. Holiday Parks Pass $95.50 per car.", query: "The Wall in the Wilderness, 15352 Lyell Hwy, Derwent Bridge TAS" },
      { name: "Iron Blow Lookout (Gormanston)", tier: "must", detail: "15–20 min · free · detour about 5 min. Lookout over a flooded copper mine.", query: "Iron Blow Lookout, Gormanston TAS" },
      { name: "Franklin River Nature Trail", tier: "great", detail: "25–30 min (1 km loop) · Parks Pass · on the Lyell Hwy. Boardwalk, toilets.", query: "Franklin River Nature Trail, Lyell Highway TAS" },
      { name: "Nelson Falls", tier: "plan", detail: "20 min return (1.4 km easy boardwalk). Keep stops short.", query: "Nelson Falls, Lyell Highway TAS" },
      { name: "Patrick’s IGA, Strahan", tier: "plan", detail: "1 Reid St · 7:30am–7:30pm Mon–Fri, 8am–6:30pm Sat–Sun.", query: "Patrick's IGA, 1 Reid St, Strahan TAS" },
      { name: "Donaghys Hill Lookout Walk", tier: "optional", detail: "45–60 min (2.2 km return) · Parks Pass · steeper than Nelson Falls.", query: "Donaghys Hill Lookout, Lyell Highway TAS" },
      { name: "West Coast Wilderness Railway (Queenstown)", tier: "skip", detail: "1.5–4 hrs · $55–$110 adult / $35–$55 child. Too long on a 300 km drive day.", query: "West Coast Wilderness Railway, Queenstown TAS" },
    ],
    path: [[147.314, -42.866], [147.06, -42.78], [146.71, -42.68], [146.54, -42.49], [146.22, -42.13], [145.55, -42.08], [145.3265, -42.155]], pin: "strahan",
  },
  {
    n: 9, date: "2026-12-31", title: "Gordon River cruise, then Promised Land",
    summary: "Board the Gordon River Heritage Cruise at 8:30 AM (9 AM to 3 PM, lunch included). Leave Strahan at 3:15 PM and drive about 215 km via Zeehan, Tullah and the Cradle Mountain turnoff, arriving around 7–7:30 PM for New Year’s Eve.",
    start: { name: "Strahan Wharf", address: "18 Esplanade, Strahan TAS 7468", query: q("World Heritage Cruises, 18 Esplanade, Strahan TAS"), time: "Board 8:30 AM" },
    end: { name: "AAA Granary Accommodation", address: "575 Staverton Road, Promised Land TAS 7306", query: q("AAA Granary Accommodation, 575 Staverton Road, Promised Land TAS"), time: "Arrive about 7:00–7:30 PM" },
    distance: "About 215 km, about 4h. Not via Queenstown.",
    stay: { name: "AAA Granary Accommodation", address: "575 Staverton Road, Promised Land TAS 7306 · 03 6491 1689", detail: "Night 1 of 2 · 2 rooms, $747 · check-in 2–6 PM, so arrange a late check-in for about 7 PM · out 10 AM", query: q("AAA Granary Accommodation, 575 Staverton Road, Promised Land TAS") },
    activities: [
      { name: "Gordon River Heritage Cruise (World Heritage Cruises)", tier: "plan", detail: "18 Esplanade, Strahan Wharf · 9am–3pm, board 8:30am · 2 × family $350 = $700, lunch included · 03 6471 7174. Book online well ahead.", query: "World Heritage Cruises, 18 Esplanade, Strahan TAS" },
      { name: "Fuel stops: Zeehan and Tullah", tier: "plan", detail: "Route: B27 to Zeehan, A10 to Rosebery and Tullah, Cradle Mountain turnoff, then Promised Land. Fill up at both.", query: "Zeehan TAS" },
      { name: "NYE dinner", tier: "plan", detail: "Zeehan Bush Camp is cancelled. Self-cater or book a New Year’s Eve dinner ahead.", query: "Promised Land TAS" },
      { name: "West Coast Heritage Centre (Zeehan)", tier: "optional", detail: "1.5–2 hrs · adult $25, family $55. Closes 4 PM, so unlikely if leaving Strahan at 3:15 PM.", query: "West Coast Heritage Centre, Zeehan TAS" },
      { name: "Montezuma Falls (near Rosebery)", tier: "skip", detail: "3 hrs return · free · detour 30–40 min on unsealed road. Too late in the afternoon.", query: "Montezuma Falls, Rosebery TAS" },
    ],
    path: [[145.3265, -42.155], [145.33, -41.88], [145.61, -41.75], [145.98, -41.62], [146.2045, -41.4278]], pin: "granary",
  },
  {
    n: 10, date: "2027-01-01", title: "Cradle Mountain",
    summary: "Leave around 8 AM for Cradle Mountain on New Year’s Day (buy the Parks Pass online beforehand). Take the shuttle, walk the Dove Lake Circuit and the Enchanted Walk, then drive back to the Granary.",
    start: { name: "AAA Granary Accommodation", query: q("AAA Granary Accommodation, 575 Staverton Road, Promised Land TAS"), time: "Leave about 8:00 AM" },
    end: { name: "Cradle Mountain Visitor Centre", address: "Cradle Mountain-Lake St Clair National Park", query: q("Cradle Mountain Visitor Centre, Cradle Mountain TAS") },
    distance: "54.1 km each way, about 38 min",
    stay: { name: "AAA Granary Accommodation", address: "575 Staverton Road, Promised Land TAS 7306", detail: "Night 2 of 2", query: q("AAA Granary Accommodation, 575 Staverton Road, Promised Land TAS") },
    activities: [
      { name: "Cradle Mountain shuttle", tier: "plan", detail: "8:10am–7pm · $15.50 per adult (4 adults = $62), under 18 free · park at the Visitor Centre.", query: "Cradle Mountain Visitor Centre, Cradle Mountain TAS" },
      { name: "Dove Lake Circuit", tier: "plan", detail: "6 km, Grade 3, 2–3 hrs, clockwise. Check roadworks and alerts; pack layers, rain gear, food and water.", query: "Dove Lake, Cradle Mountain TAS" },
      { name: "Enchanted Walk", tier: "must", detail: "20–30 min · Parks Pass · near the Interpretation Centre. Short mossy rainforest loop for kids.", query: "Enchanted Walk, Cradle Mountain TAS" },
      { name: "Devils@Cradle", tier: "great", detail: "1–1.5 hrs · adult about $19, child about $10.30, family about $55 · about 3 min detour. Devil and quoll sanctuary.", query: "Devils@Cradle, Cradle Mountain TAS" },
    ],
    path: [[146.2045, -41.4278], [146.0, -41.55], [145.9395, -41.65]], pin: "granary",
  },
  {
    n: 11, date: "2027-01-02", title: "Tasmazia, Sheffield and the ferry home",
    summary: "Tasmazia in the morning, Sheffield murals and lunch, then refuel and reach the Devonport terminal by about 4:30 PM for check-in. The Spirit of Tasmania sails at 6:45 PM.",
    start: { name: "AAA Granary Accommodation", query: q("AAA Granary Accommodation, 575 Staverton Road, Promised Land TAS"), time: "Leave about 9:00 AM" },
    end: { name: "Spirit of Tasmania terminal, Devonport", address: "112 Wright St, East Devonport TAS 7310", query: q("Spirit of Tasmania Terminal, 112 Wright St, East Devonport TAS"), time: "Arrive about 4:30 PM" },
    distance: "37 km, about 30 min (Sheffield to Devonport)",
    overnight: "Overnight on board (departs 6:45 PM, arrives Geelong 6:00 AM on 3 Jan)",
    activities: [
      { name: "Tasmazia and The Village of Lower Crackpot", tier: "plan", detail: "500 Staverton Rd · 10am–4pm (last maze entry 3pm; cafe 10am–3pm) · adult $34, child $16, family $90 (+$10 per extra child) · allow 2–3 hrs · 03 6491 1934.", query: "Tasmazia, 500 Staverton Rd, Promised Land TAS" },
      { name: "Sheffield, Town of Murals, and lunch", tier: "plan", detail: "About 10 min from the Granary. The Epicurean Cafe (68–72 Main St) is open Sat 8am–3:30pm.", query: "Sheffield Mural Park, Sheffield TAS" },
      { name: "Anvers Chocolate Factory (Latrobe)", tier: "great", detail: "30–45 min · free entry · detour about 10 min. Only if skipped on Day 2.", query: "Anvers Chocolate Factory, Latrobe TAS" },
      { name: "Railton Town of Topiary", tier: "optional", detail: "20–30 min · free · detour about 15 min. Only if finishing Tasmazia early.", query: "Railton TAS" },
      { name: "Mole Creek Caves", tier: "skip", detail: "1.5 hrs+ · $32 adult / $16 child · detour about 50 min. Too tight before the 4:30 PM check-in.", query: "Mole Creek Karst National Park, Mole Creek TAS" },
    ],
    path: [[146.2045, -41.4278], [146.32, -41.39], [146.37, -41.18]], pin: "devonport",
  },
  {
    n: 12, date: "2027-01-03", title: "Geelong and home",
    summary: "The ferry arrives in Geelong around 6:00 AM. Disembark shortly after and drive home.",
    start: { name: "Spirit of Tasmania terminal, Geelong", address: "136 Corio Quay Road, North Geelong VIC 3215", query: q("Spirit of Tasmania Terminal, 136 Corio Quay Road, North Geelong VIC"), time: "Arrive 6:00 AM" },
    end: { name: "Home" },
    seaCrossing: true,
    activities: [],
    path: [...SEA].reverse(), pin: "geelong",
    focus: { center: [144.372, -38.113], zoom: 10.5, pitch: 50, bearing: 15 },
  },
];

export const TRIP_START = DAYS[0].date;
export const TRIP_END = DAYS[DAYS.length - 1].date;

export const mapsSearch = (query: string) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
export const mapsDirections = (from: string, to: string) =>
  `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(from)}&destination=${encodeURIComponent(to)}&travelmode=driving`;

export function dateLabel(date: string, long = false): string {
  return new Date(`${date}T00:00:00Z`).toLocaleDateString("en-AU", {
    weekday: long ? "long" : "short", day: "numeric", month: long ? "long" : "short", timeZone: "UTC",
  });
}

/** Today's date in the trip's time zone, or a ?day=YYYY-MM-DD override (handy for previews). */
export function tripToday(search = window.location.search): string {
  const o = new URLSearchParams(search).get("day");
  if (o && /^\d{4}-\d{2}-\d{2}$/.test(o)) return o;
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Australia/Hobart" }).format(new Date());
}

/** Catmull-Rom smoothing so the approximate route reads as a road, not a ruler line. */
export function smoothPath(pts: LngLat[], seg = 10): LngLat[] {
  if (pts.length < 3) return pts;
  const out: LngLat[] = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
    for (let s = 0; s < seg; s++) {
      const t = s / seg, t2 = t * t, t3 = t2 * t;
      const f = (a: number, b: number, c: number, d: number) =>
        0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3);
      out.push([f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])]);
    }
  }
  out.push(pts[pts.length - 1]);
  return out;
}

/** Overnight stops shown on the overview map (hover or tap a stop). */
export interface StopInfo { pin: string; place: string; name: string; dates: string; query: string }
export const STOP_INFO: StopInfo[] = [
  { pin: "devonport", place: "Devonport", name: "Spirit of Tasmania terminal", dates: "Arrive 24 Dec · depart 2 Jan", query: "Spirit of Tasmania Terminal, 112 Wright St, East Devonport TAS" },
  { pin: "launceston", place: "Launceston", name: "Hotel Grand Chancellor Launceston", dates: "24–26 Dec", query: "Hotel Grand Chancellor Launceston TAS" },
  { pin: "sthelens", place: "St Helens", name: "Bayside Hotel St Helens", dates: "26–27 Dec", query: "Bayside Hotel St Helens, 2 Cecilia Street, St Helens TAS" },
  { pin: "hobart", place: "Hobart", name: "Rydges Hobart", dates: "27–30 Dec", query: "Rydges Hobart, 393 Argyle St, North Hobart TAS" },
  { pin: "strahan", place: "Strahan", name: "Strahan Village", dates: "30–31 Dec", query: "Strahan Village, The Esplanade, Strahan TAS" },
  { pin: "granary", place: "Promised Land", name: "AAA Granary Accommodation", dates: "31 Dec – 2 Jan", query: "AAA Granary Accommodation, 575 Staverton Road, Promised Land TAS" },
];

/* ---------- Stage 2: facts used under the map ---------- */
export type Phase = "before" | "during" | "after";
export const tripPhase = (today: string): Phase => (today < TRIP_START ? "before" : today > TRIP_END ? "after" : "during");
export const dayIndexFor = (today: string) => DAYS.findIndex((d) => d.date === today);

/** The Spirit of Tasmania sails from Geelong at 6:45 PM Melbourne time (AEDT, UTC+11). */
export const FERRY_DEPARTURE_MS = Date.parse("2026-12-23T18:45:00+11:00");
export const TRAVELLERS = { adults: 4, kids: 4, total: 8 };

// Driving distances from the plan, in km (days without driving are left out).
const KM_BY_DAY: Record<number, number> = { 2: 100, 4: 166, 5: 255, 6: 184, 7: 48, 8: 300, 9: 215, 10: 108, 11: 37 };
export const TOTAL_KM = Math.round(Object.values(KM_BY_DAY).reduce((a, b) => a + b, 0) / 50) * 50; // distances are approximate
export const TRIP_NIGHTS = DAYS.length - 1;
export const STAY_COUNT = STOP_INFO.filter((s) => s.pin !== "devonport").length;
export const LAND_NIGHTS = 9; // Launceston 2, St Helens 1, Hobart 3, Strahan 1, Promised Land 2

/** Phone numbers taken from the tour plan sheet (for the footer). */
export const KEY_CONTACTS: { name: string; phone: string }[] = [
  { name: "Bayside Hotel, St Helens", phone: "03 6376 1466" },
  { name: "Rydges Hobart", phone: "03 6231 1588" },
  { name: "Strahan Village", phone: "1300 061 836" },
  { name: "AAA Granary, Promised Land", phone: "03 6491 1689" },
  { name: "Gordon River cruise, Strahan", phone: "03 6471 7174" },
  { name: "kunanyi road status", phone: "03 6238 2711" },
];
