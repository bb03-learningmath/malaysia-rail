# 3. Northern Line

**Sungai Petani - Baling - Gerik - Jeli - Tanah Merah, with Bukit Mertajam - Kulim and Pasir Mas - Rantau Panjang**

Reviewed, 24 December 2026. Planning only: the line is invented and none of it is promised to the player.

**Main finding.** The two ends work as separate local lines. The middle does not work as a railway: the straightest route between Gerik and Jeli climbs to about 1,030 m, and about 95% of it would need tunnels or high viaducts. A timed bus is this draft's recommended permanent answer there.

![Route map](03-northern-map.png)

Labels, measuring method and test assumptions are the same as in [line 1](01-cross-johor.md#labels): **S** sourced, **E** estimated, **I** invented, **U** unverified. Distances, building counts and heights are **E**, measured from [Overture Maps, 16 December 2026 release](https://overturemaps-us-west-2.s3.amazonaws.com/?list-type=2&prefix=release/2026-12-16.0/) and [Terrain Tiles](https://registry.opendata.aws/terrain-tiles/). Population is **E**, scaled to [DOSM 2026 district totals](https://storage.dosm.gov.my/population/population_district.parquet).

## 1. Route, stations and distances

| Station | Km | Class | People within 3 km | Within 8 km |
|---|---|---|---|---|
| Sungai Petani | 0 | interchange | 122,900 | 375,700 |
| Kuala Ketil | 21.5 | local | 12,500 | 35,900 |
| Kupang | 45.2 | halt | 11,300 | 46,100 |
| Baling | 56.2 | regional | 11,500 | 37,400 |
| Gerik | 110.2 | regional | 13,200 | 26,400 |
| Jeli | 205.5 | local | 10,000 | 24,900 |
| Tanah Merah | 259.2 | interchange | 34,100 | 97,100 |
| Bukit Mertajam | branch, 0 | interchange | 84,300 | 412,800 |
| Kulim | branch, 19.8 | regional | 104,100 | 257,500 |
| Pasir Mas | branch, 0 | interchange | existing station | |
| Rantau Panjang | branch, about 19 | border station | existing station | |

| Section | Straight line, km | Beside the road, km | New route, km | Buildings within 50 m: road / new | Road on curves under 300 m | Deepest cutting, new route |
|---|---|---|---|---|---|---|
| Sungai Petani - Kuala Ketil | 17.2 | 18.5 | 21.5 | 628 / 147 | 4% | 5 m |
| Kuala Ketil - Kupang | 22.6 | 26.0 | 23.7 | 964 / 221 | 6% | 4 m |
| Kupang - Baling | 9.2 | 10.0 | 11.0 | 875 / 157 | 6% | 6 m |
| **West: Sungai Petani - Baling** | | **54.5** | **56.2** | **2,467 / 525** | | |
| Baling - Gerik | 35.7 | 56.8 | 54.0 | 1,613 / 264 | 19% | 94 m |
| Gerik - Jeli | 84.6 | 123.8 | 95.3 | 980 / 88 | 30% | 231 m |
| Jeli - Tanah Merah | 35.6 | 47.0 | 53.7 | 3,117 / 233 | 8% | 7 m |
| Bukit Mertajam - Kulim | 11.6 | 14.3 | 19.8 | 1,325 / 351 | 9% | 7 m |

The mountain sections were tested at 2% (**I**), steeper than on the other lines. A "deepest cutting" of 94 m or 231 m means a tunnel, not a cutting.

- **Baling - Gerik:** about 39% of the route is more than 15 m above or below ground level, so it needs several tunnels.
- **Gerik - Jeli:** the road is 124 km long and reaches about 1,050 m. Neither it nor the new route suits an ordinary railway.
- **Jeli - Tanah Merah:** a first version clipped Thailand. The route shown was redrawn and stays about 0.9 km inside Malaysia.
- **Bukit Mertajam - Kulim:** the new route is 5.5 km longer than the road but passes far fewer homes.

**Former alignment.** Pasir Mas - Rantau Panjang is a real line that opened in 1920. Cross-border trains ended in 1978 (**S**, [Wikipedia](https://en.wikipedia.org/wiki/Rantau_Panjang_railway_station)). No earlier railway was found on the rest.

## 2. Stages

| Stage | What opens | Works on its own because |
|---|---|---|
| A | Pasir Mas - Rantau Panjang, about 19 km of existing line | Border town link; most of the track bed exists |
| B1 | Bukit Mertajam - Kulim, 19.8 km | Largest towns, shortest line, best ridership |
| B2 | Sungai Petani - Baling, 56.2 km | Serves Kedah's interior from the main line |
| C | Timed bus Baling - Gerik - Jeli - Tanah Merah | Uses the existing road and joins both halves |
| D | Baling - Gerik, 54.0 km | Optional and very expensive |
| E | Jeli - Tanah Merah, 53.7 km | Optional; very low demand in the test |

Stage C can be the final state. The quest should give full credit for a bus that people use.

## 3. Terrain, water and sensitive areas

- **Mountain forest.** The road crosses the Belum-Temengor forest, reported as about 300,000 hectares (**U**, [Seasia, 2 September 2026](https://seasia.co/2026/09/02/east-west-highway-the-road-crossing-malaysias-ancient-belum-temengor-forest)). The computer route passes within 0.4 km of the Royal Belum park on the map and 0.3 km from the Gunung Basur forest reserve. The Kulim branch passes 0.1 km from a forest park at Bukit Mertajam.
- **Elephants.** A calf was killed by a lorry on this road in May 2025 (**U**, [Malay Mail](https://www.malaymail.com/news/what-you-think/2025/05/13/saving-lives-on-the-gerik-jeli-highway-by-putting-wildlife-first-jayaraj-vijaya-kumaran/176571)). A railway would add a second barrier, so crossings would be needed even with tunnels.
- **Landslides** on steep cut slopes, mainly in the northeast monsoon.
- **Rivers:** Muda and Ketil in the west, Perak at Gerik, Pergau and Lanas in Kelantan.
- **Border:** the Golok river marks the border near Jeli and at Rantau Panjang. Work there needs security clearance (**I**).

## 4. Permits and approvals

The eight stages, the federal steps and their sources are in [line 1, section 4](01-cross-johor.md#4-permits-and-approvals). They apply here because the federal land transport law covers the whole Peninsula (**S**, [Act 715](https://www.mot.gov.my/en/Documents/Akta%20715%20%28MUKTAMAD%29.pdf), text as at 15 January 2019). What differs on this line:

- **State land:** Kedah, Penang, Perak and Kelantan each control their own land. The branches involve one or two of them, the full line four.
- **Time before construction (E):** 1 to 3 years for Stage A, 3 to 6 for B1 and B2, and 6 to 10 or more for D.
- **Rantau Panjang:** an upgrade costing RM264 million was announced in October 2025 (**S**, Wikipedia page above). It was reported as approved for 2026, with procurement to begin early that year (**U**, [Bernama](https://bernama.com/en/news.php?id=2518258)). No report of construction was found.
- **ECRL:** the government is reported to be planning an ECRL extension to Rantau Panjang (**U**, [Bernama](https://bernama.com/en/news.php?id=2647229)). That would be standard gauge and separate from this branch.
- **Forest:** state forest and park approvals as well as the environmental assessment (**E**).

## 5. Residents and communities

All people and groups below are invented. No real community's opinion is described.

| Group | What they may support | What they may object to, and why | How the plan can change |
|---|---|---|---|
| Orang Asli communities along the mountain road | Safer transport to school and clinic, if they ask for it | Loss of forest, graves, hunting and farming land; decisions made elsewhere | No railway; bus stops where communities want them; their consent before any survey |
| Rubber smallholders around Baling | Market access, students' travel | Split plots, uncertain payment for trees | Follow plot edges, pay for trees and lost years |
| Kulim factory workers | Trains that match shifts | Noise at night, long walks from the station | Shift-time buses, noise walls |
| Rantau Panjang traders | More visitors | Border delays, clearing of stalls beside the track | New stall area next to the station |
| Wildlife groups | Bus instead of road trips by car | Any new cut through the forest | Night limits, crossings, no Stage D |

- **The right to refuse.** The map shows no Orang Asli village points on the mountain section. That is a gap in the map, and it does not mean nobody lives there. Reports quote Indigenous leaders from the Belum-Temengor area (**U**, [The Vibes, 2025](https://www.thevibes.com/articles/news/111657/mot-intensifies-efforts-to-prevent-wildlife-road-deaths-on-high-risk-eastwest-highway)).
- In the game, a community can refuse a survey, challenge the project in court or ask for something different. If it refuses, Stage D and any Gerik - Jeli railway close for good, and the bus continues.

## 6. Land acquisition and trade-offs

- About 525 buildings stand within 50 m of the new route between Sungai Petani and Baling, against about 2,470 beside the road. Between Bukit Mertajam and Kulim the figures are 351 and 1,325.
- Forest land has no private owner to pay, which makes it look cheap. The real costs are customary rights, wildlife and lost forest, and the game should show them next to the price.
- **Trade-off at Kulim:** the longer route saves homes and adds about five minutes to a trip.

## 7. Funding, costs, income and risk

Construction is **E**, at RM25m (**I**) to RM46m (**U**, method in line 1) per km of single track, without trains or land.

| Stage | New track, km | Low | High |
|---|---|---|---|
| B1 Bukit Mertajam - Kulim | 19.8 | RM0.5bn | RM0.9bn |
| B2 Sungai Petani - Baling | 56.2 | RM1.4bn | RM2.6bn |
| E Jeli - Tanah Merah | 53.7 | RM1.3bn | RM2.5bn |

| Mountain section | Cost |
|---|---|
| D Baling - Gerik | At least RM4bn (**E**) |
| Gerik - Jeli, not proposed | At least RM7bn (**E**) |

These use the ECRL's RM76m per km, from RM50.27bn over 665 km (**S** for the inputs, [Transport Ministry, 22 December 2022](https://www.mot.gov.my/en/Kenyataan%20Media/Year%202022/MEDIA%20RELEASE%2022%20DEC%202022-%20PENJIMATAN%20KOS%20PEMBINAAN%20PROJEK%20LALUAN%20REL%20PANTAI%20TIMUR%20%28EAST%20COAST%20RAIL%20LINK-ECRL%29.pdf)). The real figure would probably be higher, because tunnels would cover much more of the route.

**Running, from the game's own formula:**

| Service tested | Riders a day: low / central / high | Fares a year | Running cost a year | Public support per trip | Trains, without spares |
|---|---|---|---|---|---|
| A, 8 trains each way | 10 / 17 / 33 | RM0.01-0.04m | RM5m | RM410-1,400 | 1 |
| B1, every 30 minutes | 210 / 321 / 433 | RM0.26-0.53m | RM18m | RM110-230 | 2 |
| B2, hourly | 120 / 192 / 289 | RM0.22-0.54m | RM30m | RM280-690 | 3 |
| B2 and D to Gerik, 8 trains each way | 111 / 179 / 270 | RM0.24-0.59m | RM35m | RM350-860 | 2 |
| E, 8 trains each way | 4 / 6 / 11 | RM0.01-0.03m | RM17m | RM4,100-11,400 | 1 |
| Whole line, 4 trains each way | 87 / 141 / 218 | RM0.32-0.83m | RM57m | RM700-1,800 | 2 |

- Extending from Baling to Gerik did not add riders in the test, because the longer service ran half as often.
- **Stage C bus:** about 228 km by road and 4.5 to 5.5 hours. Four trips each way need 5 to 6 buses with a spare, or RM1.6-2.0m a year at the bus rate in line 1 (**E**).
- Stage A leaves out border trade and visitors, which the formula does not know about.

## 8. Rolling stock

- B1 needs 2 trains, B2 needs 3, A and E need 1 each. Add a spare for each separate line.
- B1 could use electric trains if the short branch is wired, because the main line at Bukit Mertajam already is. Elsewhere use two-car diesel units.
- **Steep grades** on Stage D rule out ordinary freight.
- **Depot:** the existing Bukit Mertajam depot serves both western branches; Tumpat serves the east.
- **Buses for Stage C** need good brakes, luggage space and toilets at planned stops, because the trip is long.

## 9. Construction

- **West:** rolling ground with cuttings up to about 7 m. Normal methods.
- **Baling - Gerik:** tunnels and viaducts, with 6 to 10 years of work (**E**).
- **Rantau Panjang:** clear the overgrown track, renew rail, sleepers, drains and signals.
- **Duration (E):** A 1 to 2 years, B1 2 to 4, B2 3 to 5, E 3 to 5.
- **Main delays:** landslides, monsoon rain from November, late steel deliveries on narrow mountain roads.
- **Invented firms:** Gunung Hijau Tunnels (excellent, very expensive), Utara Trackworks (good at renewals).

## 10. Stations and feeder buses

| Station | Work | Feeder buses |
|---|---|---|
| Kulim | New, 2 platforms | High-tech park, hospital, town |
| Kuala Ketil, Baling | New, 1 or 2 platforms with a loop | Villages, schools |
| Kupang | Halt | On request |
| Gerik, Jeli | Bus stations with a railway ticket desk | Local buses; lake jetty near Gerik |
| Tanah Merah | Shelter and timed bus bay | Bus from Jeli meets East Coast trains |
| Rantau Panjang | Repair, 1 or 2 platforms | Border post, market |

Gerik and Jeli can sell through tickets without having a railway. This needs the through-ticket system from `DESIGN.md` D10.

## 11. Staff

All figures **I**, using about 4 to 5 drivers per train in service. Pay is blank because no source was found.

| Stage | Drivers | Station and train staff | Control | Track and train upkeep | Community and land |
|---|---|---|---|---|---|
| A | 4-5 | 13-20 | 6-10 | 8-12 | 4-8 |
| B1 | 8-10 | 11-16 | 6-10 | 10-16 | 4-8 |
| B2 | 12-15 | 24-36 | 6-10 | 23-37 | 4-8 |
| E | 4-5 | 8-12 | 6-10 | 18-30 | 4-8 |

Stage C needs 14 to 20 bus drivers, because long trips need relief drivers.

## 12. Operations

- **Journey times from the test:** Kulim 16 minutes, Baling 51, Rantau Panjang 25.
- **Stage C** meets the trains at Baling and Tanah Merah. Buses should not wait more than 15 minutes for a late train, because drivers' hours run out in the mountains.
- **Fog, elephants and landslides** can close the road. The player needs a rule for turning a bus back at Gerik.
- **Freight:** Kulim industrial traffic is possible but no figures were found.
- **Maintenance:** slope checks after heavy rain, vegetation clearing on the Rantau Panjang line, brake checks on every bus.

## 13. Quests and choices

1. **The Long Way Round (the non-rail option).** Nurse Aminah Deraman travels from Jeli to a hospital in the west.
   - *Choice:* a timed bus, a study for a tunnel, or nothing.
   - *Consequence:* the bus helps within a year. The study costs money and raises hopes that may not be met.
   - *Follow-up:* after three years the player can declare the bus the finished link.
2. **Not Without Us.** Batin Kelah, an invented elder, says no survey team may enter until the community has met and decided.
   - *Choice:* wait for the decision, offer talks on their terms, or send the team anyway.
   - *Consequence:* waiting may end in a refusal, which closes the rail option and is respected. Sending the team leads to a court order.
   - *Follow-up:* the community remembers, and may later propose a bus stop or a clinic van.
3. **Eyes on the Road.** Ranger Lee Mei Fong tracks a herd that crosses at the same place each night.
   - *Choice:* slow the bus at night, fund a crossing, or move the last departure earlier.
   - *Consequence:* each option changes journey time, cost and accidents.
   - *Follow-up:* counts show whether the herd still uses the crossing.
4. **Weeds on the Border Line.** Stallholder Zainab Yaakob has traded beside the closed Rantau Panjang track for 20 years.
   - *Choice:* move the stalls together, clear them, or design the station around them.
   - *Consequence:* clearing them opens the line sooner and loses local support.
   - *Follow-up:* the market helps or harms station income.

## 14. Data model needs, gaps and decisions

**Data model needs** (beyond those in line 1): a long bus as part of a rail trip; a project stage that closes permanently after a refusal; tunnels and viaducts with their own costs; wildlife crossings and night limits; a border station; driver hours.

**Gaps:** Orang Asli villages and customary land on the mountain section; tunnel costs; condition of the Rantau Panjang track; border passenger counts.

**Conflicts**
- The brief lists the whole route as a line. This draft recommends against a railway between Gerik and Jeli.
- The game's map marks Rantau Panjang as an open station, although reports say passenger trains stopped long ago. `services.json` runs none there. The status should be checked.

**Decided by the owner, 24 December 2026** (recommended choices accepted)

1. Gerik - Jeli is a permanent bus. A railway there appears only as a rejected study.
2. Stage E, Jeli - Tanah Merah, stays optional and is never needed to finish the line.
