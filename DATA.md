# Data sources, labels and gaps

Checked on 24 December 2026.

Money is in ringgit (RM); 100 sen make RM1. Every value in the game carries one of four labels, shown beside it in the details panel on the right:

- **Sourced**: taken from a named source below.
- **Estimated**: worked out or judged from sourced facts. It could be wrong.
- **Invented**: made up for play.
- **Unverified**: reported by a source, but part of it could not be checked.

## Sources

| Source | Used for | Licence | How it was obtained |
|---|---|---|---|
| [OpenStreetMap](https://www.openstreetmap.org/copyright), planet file of 14 December 2026 | Tracks, stations, coast, roads, rivers, boundaries, place names | ODbL 1.0 | OpenStreetMap Foundation's AWS mirror, filtered to Malaysia. `scripts/data/1_fetch_osm.sh` downloads Geofabrik's Malaysia extract by default, so a rebuild can differ slightly; `run_all.sh planet` uses the mirror |
| [DOSM, population by district](https://open.dosm.gov.my) (`population_district.parquet`) | Official 2026 population of 166 districts | CC BY 4.0 | storage.dosm.gov.my |
| [High Resolution Settlement Layer 1.5](https://registry.opendata.aws/dataforgood-fb-hrsl/), Meta and CIESIN | Where people live inside each district | CC BY 4.0 | AWS open data |
| [Terrain Tiles](https://registry.opendata.aws/terrain-tiles/) | Elevation on the map, and slopes of the new lines | Open data from several agencies; [attribution list](https://github.com/tilezen/joerd/blob/master/docs/attribution.md) | AWS open data |
| [Overture Maps](https://docs.overturemaps.org/attribution/), release 2026-12-16.0 | Buildings within 420 m of stations, level crossings, schools, hospitals and workplaces near stations, and roads for the new lines and for city routes | ODbL 1.0 | Overture's public storage on AWS. The buildings come from OpenStreetMap (19,508), Microsoft (22,663) and Google Open Buildings (16,628, CC BY 4.0). The roads come from OpenStreetMap |
| [Natural Earth](https://www.naturalearthdata.com/) 1:10m countries and states | Cutting track at the national border, Sabah's outline, neighbouring countries | Public domain | GitHub |
| News reports and reference pages, listed below | Services, fares, ridership, money | Facts only, no text copied | Web search |

`public/data/` holds a database derived from OpenStreetMap. It is available under the
[ODbL](https://opendatacommons.org/licenses/odbl/1-0/): if you publish a changed version of that data,
you must share it under the same licence and credit "© OpenStreetMap contributors".

## Official data still missing

The computer the game was built on could not reach these, so **their data is not in the game yet**:

- `api.data.gov.my`: timetable of KTMB, the national rail operator, in the standard GTFS format
- `storage.data.gov.my`: KTMB monthly ridership (CC BY 4.0)

`scripts/data/0_fetch_gov.py` downloads both when run on a machine that can reach them. The game does not use the files yet. The news and
reference pages below were also blocked: their facts were read through web search summaries, not the
full pages.

## Facts behind the opening state

These were read as search summaries (see above). A word after "sourced" says why to be careful with the fact.

| Fact | Label | Source |
|---|---|---|
| Kempas Baru - Pasir Gudang passenger service began 16 June 2026 | sourced | [paultan.org](https://paultan.org/2026/06/15/ktm-shuttle-selatan-starts-operations-tomorrow-june-16-kulai-kempas-baru-pasir-gudang-jb-sentral/) |
| It ran 4 trips a day in all (2 each way), 25 km, 40 to 45 minutes | sourced | [KTMB fact sheet](https://www.ktmb.com.my/assets/pdf/2026/240626%20Fact%20Sheet%20Shuttle%20Selatan.pdf) |
| It averaged no more than six passengers a day and is paused from 1 January 2027 | sourced | [NST](https://www.nst.com.my/news/regional/2026/12/1604087/kempas-baru-pasir-gudang-train-service-temporarily-suspended-jan-1) |
| Halts at Taman Daya, Bandar Baru Seri Alam and Pasir Putih are planned, expected 2028 | sourced | [NST](https://www.nst.com.my/news/regional/2026/12/1604087/kempas-baru-pasir-gudang-train-service-temporarily-suspended-jan-1), [Malay Mail](https://www.malaymail.com/news/malaysia/2026/01/05/three-sites-proposed-for-kempas-barupasir-gudang-commuter-rail-stations-says-johor-exco/204405) |
| Departures at 05:20 and 18:40, fare RM7 (promotion RM3.30) | sourced | [Malay Wikipedia](https://ms.wikipedia.org/wiki/Stesen_kereta_api_Kempas_Baru), [RTM](https://berita.rtm.gov.my/nasional/senarai-berita-nasional/senarai-artikel/ktmb-tambang-promosi-shuttle-selatan-serendah-rm3-30/) |
| Paloh - JB Sentral rises from 10 to 16 trips a day from 1 January 2027 | sourced | [NST](https://www.nst.com.my/news/regional/2026/12/1604087/kempas-baru-pasir-gudang-train-service-temporarily-suspended-jan-1) |
| 62 northern commuter trains a day from 24 July 2026 | sourced | [NST](https://www.nst.com.my/amp/news/regional/2026/07/1494137/ktmb-adds-six-ktm-komuter-northern-sector-services-friday) |
| 44 express trains a day in 2026, of which 8 KL - JB | sourced | [Bernama](https://bernama.com/en/news.php?id=2627291) |
| 13.2 million passengers and RM294 million passenger revenue in the first half of 2026 | sourced | [Bernama](https://bernama.com/en/news.php?id=2588168), [The Star](https://www.thestar.com.my/news/nation/2026/07/31/new-ceo-on-a-mission-to-make-ktm-sustainable) |
| Freight revenue RM96 million and 1.3 million tonnes in nine months of 2026 | sourced | [The Edge](https://theedgemalaysia.com/node/824001) |
| Two freight trains a day between Pasir Gudang and Tanjung Pelepas | sourced (2024) | [The Star via PressReader](https://www.pressreader.com/malaysia/the-star-malaysia/20240416/282759181710510) |
| Sabah fares of 5 sen a km, up to RM7.20 | sourced | [RinggitPlus](https://ringgitplus.com/ms/blog/berita-kewangan-peribadi/kereta-api-sabah-bakal-beralih-kepada-pembayaran-tanpa-tunai-mulai-jun-2026.html) |
| Sabah carried 505,651 passengers in 2015, the latest figure found | sourced, old | [FMT](https://www.freemalaysiatoday.com/category/nation/2016/07/10/new-trains-for-better-services-on-sabah-railway) |
| Kuching's urban transit is a trackless system of long road vehicles, called Autonomous Rapid Transit (ART), about 38% built in April 2026, with full service expected in 2027 | sourced | [Sarawak Ministry of Transport](https://mot.sarawak.gov.my/web/subpage/news_view/750), [The Star](https://www.thestar.com.my/business/business-news/2026/12/14/kuchings-first-hydrogen-powered-art-vehicle-begins-on-site-testing) |
| The rail link from Johor Bahru to Singapore is expected to open in February 2027 | sourced | [Singapore's Land Transport Authority](https://www.lta.gov.sg/content/ltagov/en/newsroom/2026/10/news-releases/grantors-informed-rts-link-service-targeted-feb-2027.html), [Malay Mail](https://malaymail.com/news/malaysia/2026/12/05/jb-singapore-rts-link-clears-key-hurdles-ahead-of-expected-february-2027-opening-say-anwar-and-wong/246071) |
| About 242,000 people a day pass Woodlands Checkpoint, close to 100,000 of them by bus | sourced | [ICA Singapore](https://www.ica.gov.sg/news-and-publications/newsroom/media-release/introduction-of-a-new-passenger-clearance-hall-in-the-departure-cargo-zone-to-improve-traveller-flow-at-woodlands-checkpoint) |
| RON95 petrol costs RM1.99 a litre with the subsidy and RM3.42 without it, early December 2026 | sourced | [paultan.org](https://paultan.org/fuel-price/ron95/) |
| Sarawak had a railway of about 16 km from Kuching. Closure is given as 1931 or 1947 | sourced, disputed | [Wikipedia](https://en.wikipedia.org/wiki/Sarawak_Railway_Line), [borneohistory.net](https://borneohistory.net/rail-roads-coal-and-infrastructure-in-kuching/) |

### Where sources disagree or were not found

- **Pasir Gudang line length.** The fact sheet says 25 km. Several news reports say about 40 km. Measured on the map, Kempas Baru to Pasir Gudang is 28.6 km, and the game uses that.
- **Taman Abad, Kampung Melayu Majidee and Larkin.** No source was found for a station proposal at any of them. The player can propose a halt at each of them, and the game labels these invented.
- **Tanjung Pelepas passenger service.** Only an outside suggestion to serve Skudai, Bukit Indah, Iskandar Puteri and Gelang Patah was found, not an approved plan.
- **Kuching.** The urban transit project runs on rubber tyres, so it is not rail.

## How the game's starting position compares with real figures

`tests/calibration.test.ts` checks that the game stays near these figures. All of them were looked at while the model was
tuned, so none of the matches is independent evidence.

| Figure | Game | Reality | Note |
|---|---|---|---|
| Commuter riders a day | about 48,400 | about 44,000 | The model was tuned to this figure |
| Express riders a day | about 10,200 | about 17,000 | Too low, see README |
| Kempas Baru - Pasir Gudang, 2 trips each way | about 10 a day | no more than 6 | The service is paused when the game starts. This row is a test with those two trips running |
| Sabah riders a day | about 890 | about 1,385 in 2015 | No newer figure found, and today's timetable is uncertain |
| Freight income a month | about RM10.2 million in a 31-day month | about RM10.7 million (RM96 million over nine months) | The rate per train-km was set to match |

The 44,000 and 17,000 are daily averages worked out from reported totals for the first half of 2026.
The model has separate settings for the Peninsula and Sabah, because one setting could not match both.

## Invented for play

Opening cash, grants, credit limits, every train's build year, distance and condition, depot locations, and the
opening condition of track, signals, wire, bridges and stations. No public data was found for any of them.

Also invented: failure rates, repair times and costs, the number of crews, project costs and lengths,
residents' views, XP and skill effects, building firms and their offers, soil, the price of steel and cement, the chance of winning a grant, bus firms, developers, what land plans do, public support, and the places where electric trains get their power, with their limits. All the people, villages and firms in the requests are made up.

## Holidays and events

The dates of Hari Raya Aidilfitri and Chinese New Year are worked out from the lunar calendar and can be a day or two off
(estimated). The harvest festivals at the end of May and the start of June and the holidays at the end of the year have fixed dates. How many people travel, how often
events such as haze or a closed highway happen, and what the answers cost are invented.

## Trains and their prices

| What the game uses | Source | Label |
|---|---|---|
| Ten new electric trains (sets) for the Shuttle Selatan service in Johor, more than RM200 million | [RTM, June 2026](https://berita.rtm.gov.my/nasional/senarai-berita-nasional/senarai-artikel/peruntukan-rm200-juta-untuk-10-set-tren-baharu-shuttle-selatan/), read through a search summary | sourced |
| Two to three years from order to delivery | [Malay Mail, 20 June 2026](https://www.malaymail.com/news/malaysia/2026/06/20/why-diesel-anthony-loke-defends-shuttle-selatan-choice-to-avoid-years-of-waiting/224511), read through a search summary | sourced |
| Prices of all other kinds of train, wagons, buses and trams | Worked out from the first row by length and kind, or judged | estimated |
| Four payments, penalties by the day, lifetimes, training times | Common in such contracts, not taken from one of them | estimated |
| Builders, bids, managers, depot sizes, grants, chances of delay and failure, electricity faults | None | invented |

One June 2026 report gave about RM2 billion for the same ten sets, ten times the figure in the others. The game does not use it.
A plan from 2024 to lease 62 sets for RM10.7 billion over 30 years includes maintenance, so it says little about the price of one train
([paultan.org, August 2024](https://paultan.org/2024/08/16/malaysia-to-lease-62-train-sets-from-china-for-rm10-7b-30-year-instalment-plan-maintenance-covered-loke/)).

### The train museum

Every exhibit is labelled **unverified**, because it rests on encyclopedia pages and press reports that partly disagree. None was checked against the railways' own records.

| Exhibits | Source |
|---|---|
| Classes of the national railway | [docs/ktmb-fleet.md](docs/ktmb-fleet.md), from the Wikipedia article on [Keretapi Tanah Melayu Berhad](https://en.wikipedia.org/wiki/Keretapi_Tanah_Melayu_Berhad), copy of 21 December 2026 |
| Two types of the Sabah railway | [Sabah State Railway](https://en.wikipedia.org/wiki/Sabah_State_Railway) and railway enthusiast pages, read through a search summary |
| East Coast Rail Link: 11 passenger trains and 12 locomotives | [Railway Gazette](https://www.railwaygazette.com/traction-and-rolling-stock/emus-and-freight-locos-shipped-as-malaysias-east-coast-link-nears-completion/70139.article), read through a search summary |
| Airport trains | Wikipedia article on [KLIA Ekspres](https://en.wikipedia.org/wiki/KLIA_Ekspres), read on 24 December 2026 |
| City trains of Kuala Lumpur | Wikipedia article on [Rapid Rail](https://en.wikipedia.org/wiki/Rapid_Rail), the [Kajang line](https://www.mymrt.com.my/projects/kajang-line/trains/) and [Putrajaya line](https://www.mymrt.com.my/projects/putrajaya-line/trains/) pages, read through a search summary |

The museum also offers ten designs to order. They are **invented**, and so are the three railways that buy trains together with the player, the old trains that can be taken out of store, and the chances and prices of the checks for whether a train fits.

## The train factory

| What the game uses | Source | Label |
|---|---|---|
| A plant of this kind costs about RM400 million, on 20 hectares, and gives work to about 800 people | [Railway Gazette on the plant at Batu Gajah, Perak](https://railwaygazette.com/business/csr-to-open-malaysian-rolling-stock-plant/37341.article) | sourced |
| 100 to 200 new cars a year | The same report planned 100 to 150. A later one gives 200: [Bernama](https://www.bernama.com/en/news.php/?id=1680988) | sourced, and the two differ |
| Local parts grow from a small share to most of the train | About 30% was asked for when the plant began ([Railway Gazette](https://railwaygazette.com/business/construction-of-malaysian-rolling-stock-plant-gets-underway/37977.article)). The government aims for 70% by 2030 ([MIDA](https://mida.gov.my/?p=117850)) | sourced for these two figures |
| How the cost is split over the stages, wages, hours of work for each car, and 15% less work each time output doubles | Judged | estimated |
| Ratings of the five sites, terms of partners, suppliers, customers abroad, chances of winning an order | None | invented |

The reports were read through search summaries. The factory in the game is not the real plant, and all firms in it are invented.

## New halts in southern Johor

| Halt | Label | Basis |
|---|---|---|
| Taman Daya, Bandar Baru Seri Alam, Pasir Putih | Unverified | Proposed in January 2026: [The Star](https://www.thestar.com.my/news/nation/2026/01/05/three-locations-proposed-for-kempas-baru-pasir-gudang-commuter-stations). The proposal is sourced. No exact positions were published, so each was placed on the track nearest its neighbourhood |
| Taman Abad, Kampung Melayu Majidee, Larkin | Invented | Placed on the main line at the nearest point, which is 0.9 to 1.3 km from each neighbourhood |

Feeder bus costs, speeds and the number of people who use them are estimated. No route data was used: the game picks
stops where many people live.

## How people choose between road and rail

Everyone in the model belongs to one of three groups: people with a car (46%), people with a motorcycle (32%) and people with neither (22%).
These shares, the value each group puts on an hour, and their speeds and costs on the road are **estimated**. Jams and parking prices grow with the number of
people near a station. The game counts the 242,000 travellers a day at Woodlands, Singapore's side of the main crossing from Johor Bahru, but the share of them who would go on by train is a guess.

## New lines

`scripts/data/9_build_lines.py` works out the routes. All 53 lines and all their stops are **invented**; none is an official plan. 24 belong to the acts of the story, and 29 are extra. Eleven belong to Acts 2, 3, 4 and 6. In the Peninsula they run from Kluang to Batu Pahat, Kluang to Mersing, Kempas Baru to Pontian, Seremban to Port Dickson, Tampin to Melaka, and Taiping to Sitiawan. In Sabah they run from Sembulan through Kota Kinabalu to Tuaran, and from Beaufort to Sindumin. In Sarawak they run from Bintulu to Samalaju, from Samalaju to Miri, and from Kuching to Serian.

Thirteen more belong to Act 7, and some of the lines serve two or more of the towns named next. On the west coast they add Muar, Kukup, Masjid Tanah, Teluk Intan, and Kapar to Sabak Bernam by way of Kuala Selangor. In Johor and along the east coast they add Kota Tinggi, Bandar Penawar, Endau, Pekan and Kuantan, and a coach to Muadzam Shah. Across the north they add Kulim, Gerik and Jeli. The coaches to Bandar Penawar and Muadzam Shah have no railway option. 

The other 29 are extra lines, not needed for any act:

- **Johor:** Pontian to Batu Pahat along the coast; Kempas Baru to Senai Airport; Skudai to Tanjung Pelepas; Johor Jaya to Kota Tinggi; Kota Tinggi to Mersing along the sea; Plentong to Desaru and on to Bandar Penawar; Desaru to Pengerang and Tanjung Belungkor.
- **Added after the owner's decisions on lines 1 to 6:** Ayer Hitam to Yong Peng, Yong Peng to Muar, Muar to Tangkak, Kota Tinggi to Desaru, Teluk Intan to Tapah Road, and Jeli to Tanah Merah.
- **Elsewhere in the Peninsula:** Shah Alam to Kapar, and Pasir Mas to Rantau Panjang. The second follows a track that carries only freight today.
- **Sarawak:** Kuching to Sematan; Kuching to Kota Samarahan and Serian; Serian to Sarikei; Sarikei to Sibu; Sibu to Bintulu.
- **Sabah:** Sindumin to Lawas, which lies in Sarawak; Tuaran to Kota Belud and on to Kudat; Tuaran to Tamparuli, Ranau, Sandakan, Tawau and Semporna; the cableway from Ranau to Kundasang.

Lines in the mountains are held to a slope of 25 in 1,000 (**estimated**, a common limit for lines with goods trains). Where the ground is steeper, the script adds tunnels and bridges, so their lengths depend on rough elevation points. Protected land comes from Overture Maps. Crocker Range Park is missing from that data. The elevation tiles put Ranau at 569 m and Kundasang at 1,286 m. All figures for the cableway and the border check are **invented**.

A railway from Bintulu to Samalaju has been proposed in life. News reports of May 2026 say Sarawak wants to build it first, as part of the Trans-Borneo Railway ([The Borneo Post](https://www.theborneopost.com/2026/05/30/sarawak-to-prioritise-bintulu-samalaju-rail-link-under-trans-borneo-railway-plan/)). No route was published in the reports found, so the route and stops in the game are invented.

The Lines tab offers up to three routes for a railway:

- **Beside the road** follows the main roads.
- **New route** looks for the way with the lowest cost over open ground, from slopes, homes, rivers and roads.
- **Old bed** uses closed track from OpenStreetMap, and exists only for Port Dickson and Melaka.

How the other figures were made:

- **Stops** were placed by hand in or near existing towns. The people around them come from the same population map as the rest of the game.
- **Slopes, cuttings and curves** come from elevation tiles with points tens of metres apart, so they are rough. A real survey would differ.
- **Residents in the way** counts the people in a strip 120 m wide.
- **Wet ground** in Sabah and Sarawak is taken from height and slope, not from a soil map, so it is rough.
- **Goods customers**, their tonnes and their road prices are invented.
- **Building costs** are estimated from public figures for other projects in Malaysia, which vary widely. The share paid by the governments is invented.

## City routes

The streets come from OpenStreetMap through Overture Maps. Real bus routes are not used, because their data could not be downloaded.
The number of people who use a city route, and the capacity and cost of rapid buses, trams and metros, are estimated. The cost of a metro, RM400 to 550 million a kilometre, was judged without looking up a source.

## Station layouts

The game uses real station names, but every layout is invented: where the hall, stairs, bridges and plots stand, and how many people
each stair carries. The buildings around a station have real outlines. Only about 2% of them have a known height, so the
other heights are estimated.

## Level crossings

The map has 209 level crossings on track in the game, 11 of them on track with overhead wire. Their positions come from OpenStreetMap through Overture Maps. What
protects each one, and how often a collision happens there, are estimated from the size of the road and the number of trains.

## Known gaps in the processed map

- Track and stations on the Singapore side of the strait are left out.
- The speed limit on the Pasir Gudang line, 50 km/h, is estimated from the published 40 to 45 minute journey.
- Line names come from OpenStreetMap, and any name of an operator in front of them was removed, because the player runs a fictional agency.
- Overhead wire is assumed on about 11 km where electric trains run but the map has no wire tag, or says there is none.
- Five breaks in the track, from 9 m to 590 m, were joined with short links labelled estimated.
- Double track is counted from parallel tracks on the map, so it is an estimate.
- Sabah's outline comes from Natural Earth. Six of 166 districts had no matching boundary, so they share the rest of their state's population.
- The Tanjung Pelepas freight terminal is placed at the end of its line, because the map has no station point there.
- The timetable is assembled from news reports. Several trip counts and most express stopping patterns are estimated.

## Letters, music and sound

- The Chinese and Tamil letters are cut from Noto Sans SC and Noto Sans Tamil, under the SIL Open Font License 1.1 (`src/ui/fonts/LICENSE-OFL.txt`).
- The music and all sounds were written for this game and are made in the browser while it runs. There are no recordings.
