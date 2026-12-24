# Restoring Malayan Rail

A browser game about running a fictional rail agency in Peninsular Malaysia, Sabah and Sarawak.
**Status:** the game can be played, and the story has a beginning and an end. You run the
existing network, rebuild stations, add new lines and city routes, buy trains, build your own trains, and play the seven chapters of the story, called
acts. Test programs have played every act on its own. No person has played the game to the end yet.
[DESIGN.md](DESIGN.md) has the full plan.

The agency, its budget and its decisions are fictional. The game has no link to any real operator or
government body.

## Run it

You need Node.js 22 or later. Run these commands in the folder that holds this file.

```bash
npm install
```

```bash
npm start
```

The game opens at http://localhost:5173. After installing, it needs no internet connection. Press Ctrl+C in the terminal to stop it.

Run the tests:

```bash
npm test
```

## How to play

The map fills the screen. A panel with tabs stands on the left, the details of whatever you choose appear on the right, the
calendar is at the bottom, and money, goal, level and Menu are at the top. Good results raise your level, and some tools open
only at a certain level. Each town also has a level of trust in your agency. It falls after broken promises, forced land purchase or noise at night, and people who trust you less support your next project there less. A game year takes about an hour at Normal speed and about 12 minutes at Fast.

The left panel starts with six tabs: Story, Services, Projects, Buses, Trains and Money. **More** shows the other seven: Lines, Goods, Repairs, Skills, Factory, Reports and Alerts.
The game brings Lines, Goods and Factory into view when the story needs them. In a panel, a heading with a small triangle opens when you
click it, and the game remembers which ones you left open until you close the page. The round **?** button shows
or hides the explanations in both side panels. It also spells out the small signs beside numbers: ✓ from a source, ≈ estimated, ✎ invented, ? not verified.

At the top of the Story tab your deputy, Puan Zaleha, names the one thing that helps most now, says where to go and what to do, and often has a button that leads there. **Next step** on the other tabs brings you back to it. Residents, officials, builders, customers and staff are drawn, and their faces show how they feel. All of them are invented.

The first game opens with eight short steps that point at the right buttons. You can close them, and the Menu shows them again.

The calendar starts paused on 1 January 2027. A service is a train route with its own timetable and fares.
Choose one in the left panel to change it, or start a new one between two stations on working track. Under the timetable the game shows how many riders to expect, what they pay and what the trains cost, before you save. Then pick a speed:

| Speed | One day takes | What you see |
|---|---|---|
| Dispatcher | 5 minutes | Every train of that day, with its delays |
| Normal | 10 seconds | Trains running to the timetable without delays. The map repeats one sample day at a readable pace, because at this speed a calendar day lasts only 10 seconds |
| Fast | 2 seconds | The same, quicker |

The **Next event** button in the bottom bar runs to the next alert or the end of the month. The Alerts tab sets which alerts pause the
game. It shows the five latest important ones, and keeps older and small news behind two buttons. The Peninsula, Sabah and Sarawak each have their own money, with a report every month. Sarawak has no railway at the start. You can build the first one in Act 6.

The game has 750 levels. Each third opens a region for large projects:

| Levels | Projects open in | Acts |
|---|---|---|
| 1 to 249 | Peninsula | 1 to 3 |
| 250 to 499 | Sabah | 4 and 5 |
| 500 to 750 | Sarawak | 6 and 7 |

Sabah's existing trains are yours from the first day. If you finish an act before the next region opens, requests, stations and better services raise your level. After level 750 only new colours for your trains follow.

### Act 1: Six Passengers

The line from Kempas Baru to Pasir Gudang in southern Johor is paused, because it carried about six people a day. The real
service is due to pause on 1 January 2027, the day the game starts. Win by reaching 500
riders a day for three months in a row, with at least one feeder bus (a local bus that brings people to the station) running and the Peninsula's cash above zero. The Story tab lists the steps.
Each step below starts with the tab in the left panel where you do it, or **Map**.

1. **Services:** under **South**, choose **Kempas Baru – Pasir Gudang**, set about 8 trips each way, save, and press **Restart service**. Few people ride until the first halt opens.
2. **Projects:** propose halts (small stations) at Taman Daya, Bandar Baru Seri Alam and Pasir Putih. Each needs a study, talks with
   residents, approvals, offers from builders and building work, about 15 to 18 months in all. Most stages run by themselves; the project's card shows a choice when it needs one from you. Several can run at once.
3. **Buses:** add feeder buses and time them to the trains.
4. **Map:** when a halt opens, choose it on the map, press **Station plan**, and then press **Make this train stop here** beside the Pasir Gudang service.

A win takes about two game years. It opens Act 2.

### Acts 2 and 3: new lines

Act 2 is about Batu Pahat, Pontian and Mersing in Johor, and Act 3 about Port Dickson, Melaka and Sitiawan. The Story tab lists
the steps of each act. The numbered points under each act below are tips for getting there, not those steps. You need four of Act 2's six steps, or three of Act 3's five, and then 5,000 riders a day (Act 2) or 3,000 (Act 3) for three months in a row. The federal and state governments pay most of the cost of large projects.

1. **Lines:** start a study of a line. After 120 days it compares doing nothing, a road coach that meets the trains, a road coach on its own lanes, and a railway on up to three routes. Each answer shows its cost, your part of the cost, the time, the riders and the result a year.
2. **Lines:** reserve a strip of land early if you may want a railway later. Otherwise homes are built on it and the land gets dearer.
3. **Lines:** prepare the coach line, or propose the railway. A railway goes through talks, approvals, an environment report, land purchase and building, and takes about three years or more.
4. **Lines:** when it opens, press **Start a first timetable**, then adjust the service like any other.
5. **Map:** choose a station where two services stop and press **Make trains meet here**, so that people who change wait about 5 minutes.

### Act 4: Across the Sea

Act 4 is about Sabah. It opens when you win Act 3, and its large projects open at level 250. You need three of its four steps, which the Story tab lists, and then 4,000 riders a day in Sabah, three months in a row. Choose Sabah at the top of the screen first.

1. **Projects:** renew the old line from Tanjung Aru to Beaufort and Tenom in three parts, so that trains can run faster and more often.
2. **Lines:** study the lines to Tuaran and Sindumin, then propose a railway or prepare a coach.
3. **Projects:** before the route of a railway is fixed, meet the communities and map who uses the land. Then propose an agreement to the federal and state governments. The card shows what each of them thinks of your terms. Later you settle each claim to land: pay, share the income, move the route, or ask the state to take the land. The last is slow, and people remember it.
4. **Money:** see who leads each government, what they care about and when the next election is.

### Act 5: Made in Malaysia

Act 5 opens when you win Act 4. You need four of its seven steps, which the Story tab lists, and then a train of your own design in service and a factory that has made a profit over its last 12 months. Everything is in the Factory tab.

1. **Choose a site:** compare five places by land, port, power, workers and public money. The factory needs the usual studies, talks and approvals.
2. **Grow in stages:** the repair work in your depots counts as the first of six stages. After it come rebuilding old trains, putting together imported kits with a foreign partner, using local parts, building whole trains, and designing your own. Each stage needs experience from the one before.
3. **Choose a partner:** a licence leaves you in charge but teaches slowly. A partner with a larger part teaches faster and takes more of the profit. You can buy its part later.
4. **Fill the order book:** take repair work, make offers to railways abroad, or let your own agency order a few trains every half year. Empty halls still cost money every month.
5. **Compare prices:** the tab shows what a train costs at home and imported. With few trains a year, importing is cheaper.

You can also leave the factory to a manager for a monthly wage.

### Act 6: First Rails

Act 6 is about Sarawak. It opens when you win Act 5, and its lines open at level 500. You need three of its five steps, which the Story tab lists, and then 45,000 tonnes of goods a month, three months in a row. Choose Sarawak at the top of the screen first.

1. **Lines:** start with the railway from Bintulu to Samalaju.
2. **Projects:** meet the communities, agree with both governments and settle the claims to land, as in Act 4.
3. **Goods:** when a line reaches a customer, build the terminals and sign a contract. Customers compare the whole price by train with the price by lorry.
4. **Lines:** Miri and Serian can be reached by coach as well as by train.

### Act 7: Former Glory

Act 7 opens when you win Act 6. You need four of its seven steps, which the Story tab lists, and a network score of at least 60 of 100 for six months in a row. The score covers six layers: long-distance trains, expresses, regional trains, commuter trains, city lines and buses. The Lines tab shows each of them.

1. **Lines:** thirteen more lines are ready to study. Three of the seven steps ask for lines on the west coast, across the north and along the east coast. A coach that meets the trains counts as much as a railway.
2. **Lines, trains that run through:** two trains that end at the same station can become one line, so that people in the middle no longer change.
3. **Buses:** metros open at level 400. The game shows how many people would ride in the busiest hour and how many a metro is meant for, and a metro with too few riders loses money every year.
4. **Story, the last test:** the railway runs for 90 days without you, through a flood, a freeze of public money and a loss of staff. You can only watch. It is judged by money, punctuality, repairs, trust, staff, safety and small towns. If it fails, you can try again after half a year.

There are five endings. The one you get depends on what your railway does best. The game goes on after it.

### All lines

The Lines tab sorts the 53 lines you can build into eleven groups, such as West Coast or Kota Kinabalu to the east coast. Each line shows the act it belongs to. The 29 lines marked **extra** are not needed for any act. In the Peninsula they open when you win Act 3 or reach level 250. In Sabah and Sarawak they open with the region, at levels 250 and 500.

- **Mountains:** some lines need long tunnels and bridges, because a train climbs at most 25 metres in a kilometre. The line's card lists their length, and any length through protected land. Protected land makes the environment stage longer.
- **Order of building:** some lines wait for others. The coast north of Kota Tinggi and the line to Teluk Intan need a bus first, and the bridge line to Desaru comes after the line by way of Kota Tinggi. The card of each line says what it waits for.
- **Gerik to Jeli:** only a bus crosses these mountains. The card shows what a railway would cost, and why the agency's study rejected it.
- **Passing loops:** a passing loop is a second track where trains meet. Passenger trains to Tanjung Pelepas, and trains on the west coast that skip stations, need loops first. You buy them on the line's card.
- **Winter on the coast:** from November to January floods can wash out the lines along the east coast. You can close those lines for the three months, and buses run instead.
- **Cableway:** Kundasang in Sabah, 717 m above the nearest railway town, can have a coach or a cableway. A study compares them. Wind, lightning and a yearly check stop the cableway on some days, and landslides close the road on others. Better equipment halves the stops for weather.
- **The way to Lawas:** the line crosses from Sabah into Sarawak, so both state governments have to agree to the terms. Every train waits 16 minutes while papers are checked. You can pay for checks before people board, which cuts the wait to 5 minutes.

Every railway you build has 1,000 mm track, called metre gauge, and overhead wire from the first day, and the price includes both. Its first timetable uses electric trains if the wire reaches every stop of the service, and diesel trains otherwise. Many existing lines have no wire. To run electric trains on one of them, on the map choose a piece of its track that touches a wire, and build the wire one piece at a time. Diesel trains can run under the wire.

A railway usually loses more money each year than a coach. The Money and Services tabs show where public support can cover part of a loss.

### Towns and streets

- **City routes:** in the Buses tab, choose a station and press **Draw your own route**. Add stops from the list or by clicking the map, and the route follows real streets. Rapid buses with their own lanes open at level 60 and trams at level 80. The game compares the busiest hour with what the route can carry.
- **Drivers and managers:** you find both at the end of the Buses tab. Your own buses need drivers. Other firms bring theirs, but cancel more trips. From level 62 a manager can look after the timetables, and from level 90 also open new routes within a budget. You can keep single routes in your own hands.
- **Land around a station:** choose a station to see jams, parking and land value. From level 70 you can agree with the local council on what gets built there, such as affordable homes, towers or nothing new. Each plan brings a different number of homes, and pushes out a different number of residents and traders. More roofs and car parks also mean more flood water on the track.
- **The way to a station:** choose a station to add bicycle parking, a place for booked cars, or vans that come when called. **Show on the map** marks who can reach it in 15, 30 and 45 minutes. The Reports tab gives the share of people in the region who can reach a useful train within 30 minutes.
- **Tickets and timetables:** the Money tab sells one ticket for trains and buses, and live times at stations. A service's own page has ready-made timetables with a train every 60, 30 or 15 minutes.
- **Low incomes:** the Money tab shows how many trips are not made because the fare is too high, and can start a cheaper fare for people on low incomes.

### Stations, building and money

- **Station plan:** choose a station on the map and press **Station plan**. In the busiest minutes people queue at the narrowest place. The game names the station's weakest point, such as the stairs, and marks it in the picture. Work anywhere else does not shorten the queue there. Choose a job from the list, pick its place on the plan, and read the expected effect before you pay.
- **Small works:** the station plan also lists nine cheaper jobs, such as a departure sheet, a help button, fans and drinking water, covered walks and ramps. A bus station next door needs a bus bay first. People may cross the track on foot only where at most 40 trains a day pass each way. Lifts break now and then, and a station with ramps stays usable for wheelchairs while they do.
- **Offers:** for larger works, three of five invented building firms make an offer. The offers differ in price, speed and quality. A ground survey beforehand lowers the risk of a surprise during the work. The Projects tab holds the survey, the offers and the choice between working at night and closing the place.
- **Track:** choose a piece of track on the map to add a second track (from level 45), four tracks (from level 100) or overhead wire. The same place shows the load on the power supply and the level crossings, which can be replaced with bridges.
- **Money:** the Money tab shows how many months the cash lasts, separates running costs from building costs, and takes one application a year for a building grant. If the money runs out, the ministry puts in just enough to pay the bills and cuts your monthly grant. If the accounts are not back in order after a year, it takes over for another year: it writes off half the loan, sets the fares and allows no large works. In hard mode a takeover ends the game.

### Economy, goods trains and building workers

- **Good and bad years:** from the second year on, a boom, a slump, high interest or dear oil can change prices, riders and goods for some months. The Money tab announces each one three months ahead, and about one forecast in five is wrong. Each hurts in one place and helps in another, and you can pay for one measure against it. A button in the Money tab turns on calm mode, in which every year is ordinary.
- **Goods trains and homes:** after you sign a contract in the Goods tab, **Compare the ways** shows four ways to run the trains: by day, at night, with more passing loops, or on their own track round the largest towns. The table gives the cost, the waiting time and how many people hear the trains. Trains at night cost trust in the towns every month. Noise walls cut the noise, and the loss of trust, by about half.
- **The people who build:** in the Projects tab, after Act 1, you decide what building firms must do for their workers. From level 45 you can keep a crew of your own, with workers from abroad and local apprentices. A crew makes large works faster and a little cheaper. Workers hired through a cheap agent arrive in debt, many leave, and when it comes to light you pay them back with a fine.

### Trains and the people who run them

When a timetable needs more trains, the game leases them by the month. No act needs bought trains, except that Act 5 asks for one of your own design. Buying is slower but costs less in the long run. All of this is in the Trains tab.

- **New trains (from level 20):** choose the kind, the number and any extras, and ask for offers. After three months, three invented builders answer. The table compares what each train costs over 30 years. Then choose the terms, such as penalties for delay, a longer warranty or paying in ringgit. Each demand uses up the builder's goodwill, and after three refusals it leaves. You pay in four parts, the ministry pays a share of passenger trains, and the trains arrive after two to three years.
- **Buying together:** another railway may want the same kind of train. A joint order gets a lower price and cheaper upkeep, but takes 75 days longer to agree, leaves out special designs, and the partner may pull out.
- **Faster ways:** used trains (from level 5) take five to seven months but break down more. A few old trains wait in store and can be restored. A five-year hire costs less than a monthly lease. An older train of your own can be rebuilt.
- **Does it fit:** every train on offer is checked against nine points, such as track gauge, width, weight, platform height and signals. A used train may need changes, which cost money and time. Some changes are required. You can leave out the others, and then the train breaks down more. A train that is too wide cannot be bought.
- **Train museum:** a button in the Trains tab opens it. One wing shows real metre gauge trains, the other real trains for 1,435 mm track, called standard gauge. Real trains cannot be ordered. The metre gauge wing also has ten invented designs that you can order.
- **Types and families:** you can have at most 50 types of train, and any number of trains. Trains of the same kind from the same builder form a family and share parts, which makes a new type cheaper to add. Buses, trams and cableway cabins do not count. Your own design counts as a type.
- **Depots and checks:** a depot has a fixed number of places. If you skip checks, trains wear down, and an inspector can stop them.
- **Drivers, technicians and managers:** staff hire and train people in time unless you turn that off. You can also give four posts to invented managers, each with a different strength.
- **Your own buses and trams:** they replace hired ones. Buses need places in the bus depot.
- **Electricity:** this part shows the bill and sells solar roofs, a fixed price, braking power that goes back to the wires, and backup supplies for the places where power enters the overhead wires.
- **Let the fleet office do it:** for a monthly wage, it orders new trains in place of leased ones, signs safe terms and rebuilds tired trains.

### Repairs, requests and skills

- **Repairs:** track, signals, wires, bridges and trains wear out and break down. The game plans the repairs for you unless you
  turn that off in the Repairs tab. To plan a job yourself, choose a piece of track on the map.
- **Requests:** people come to you with requests for help. Their faces wait in the top bar and in the Story tab, and a card on the map brings the first one. You can say no. Some promises cost money every month. Seven days before a request runs out, a reminder stops the clock. Afterwards you read what became of the person, and some write to you months later. **Everyone you have met** in the Story tab keeps them all.
- **Everyday life:** in quiet weeks somebody may stop you for a short talk, and every three months a small newspaper, The Track Post, looks back. Neither changes money, riders or your level.
- **More riders, lower costs:** "What would bring more people?" in the Story tab compares halts, buses and more trains for the Pasir Gudang line. "What would lose less money?" does the same for the costs of a service that loses money.
- **Power failures:** the overhead wires get their power at feeding points, and one can fail for a few days. Trains and trams around it slow down, and people trust you less. The Repairs tab then offers five measures, such as telling passengers, sending a diesel engine or borrowing power from the next feeding point. In the Trains tab, under electricity, you can buy a second supply, which prevents failures, or batteries, which halve the harm. A button there turns random failures off.
- **Holidays and events:** the Story tab announces long holidays, when long-distance trains fill up, and you can plan extra trains for them. Haze, heat, a cup final and other events last some days, and you can pay for a measure against most of them.
- **Let staff do it:** for a monthly wage, staff keep the timetables or the feeder buses in order. You switch this on at the end of the Services tab, and can keep single services in your own hands.
- **Skills:** good results earn experience points (XP). Each level brings a point to spend in the Skills tab, and larger unlocks come at every tenth level up to 80 and at level 100. From level 51, most levels bring a point for small lasting gains, such as track that wears more slowly. Larger skills go on up to level 750, and each level after that opens a colour for your trains.

The Menu starts a sandbox game with every skill open, with or without money. It also holds hard mode, and a low-detail setting for slower computers.

The game saves in the browser. The Menu at the top right can save it to a file or
load one, switch between English, Malay, Simplified Chinese and Tamil, and list the keyboard shortcuts.

### Sound

The game has music, train and building sounds, and wordless voices for the people. The two buttons with a note and a loudspeaker at the top of the screen turn music and sounds on or off, and the Menu sets how loud they are. The browser remembers both. Sound starts after your first click and stops while the page is hidden. Everything it tells you is also on the screen.

## Known limitations

- The estimate under a timetable leaves out breakdowns, festivals, weekday swings and upkeep of stations. Real months differ.

**The game and its rules**

- New halts can be built at only six places in southern Johor. Three are real proposals. The halts at Taman Abad, Kampung Melayu Majidee and Larkin are invented.
- Station layouts are invented, even at real stations. Only the buildings around them come from map data.
- For the first 18 months or so of Act 1 the line stays below about 80 riders a day, because no halt is open yet.
- Act 1 may be too easy if trains to Pasir Gudang start at JB Sentral, the main station of Johor Bahru, instead of Kempas Baru.
- The skill for building a passing loop, where trains on single track can pass each other, comes at level 40, and second tracks come at level 45. A scripted player, a test program that plays by fixed rules, wins Act 1 at about level 50, so both come late in that act.
- A service that needs more trains leases them at once, whatever their number. In life such trains would be hard to find.
- The price of a new train starts from one press report about ten electric sets for Johor. All other prices are estimated from it. The builders, their quality, the managers, depot sizes and the effect of each contract term are invented.
- When a feeding point fails, diesel trains in the same area slow down too. How often points fail, what each answer costs and how much it helps are invented.
- What the small station works do to waiting times and passenger numbers is estimated, not measured. In the station picture these works are plain boxes.
- The electric trains for new lines are general types. Their prices are estimated, and no real train of 1,000 mm track was checked for Sabah or Sarawak.
- Accidents are not simulated. Skipped checks lead to breakdowns and trains being stopped, never to injuries.
- The routes the game suggests for feeder buses are drawn as straight lines. Only routes you draw yourself follow streets.
- The 53 new lines, their stops and their routes are invented. Costs are judged from public figures, which vary widely.
- Nobody, and no test program, has played with the 29 extra lines for years at a time. Tests check that each one can be built and carries passengers.
- Good and bad years, what builders do to their workers, and the people named in the crew are invented. Wages, fees and quotas are rough guesses, not real figures.
- The track for goods trains round the largest towns is not drawn on the map, and nobody living beside it is counted.
- No person has played through several good and bad years, and the scripted players do not answer them.
- Crocker Range Park in Sabah is missing from the map data for protected land, so the line to Ranau shows too little of it.
- All figures for the cableway are invented. It is drawn as a line on the map, without pylons.
- The checks for whether a train fits are simplified. Which used trains fail which check is decided by chance, not by real measurements.
- The museum's facts come from encyclopedia pages and press reports, and some counts disagree. No entry was checked with the railways.
- Trams and rapid buses are simplified: jams slow them, but single junctions, tram depots and accidents are not simulated.
- A study assumes one simple timetable. Your own timetable can do much better or worse, mostly because trains wait for each other on single track.
- The new railway across the strait to Singapore only changes how many people start a trip at JB Sentral. Its trains are not shown.
- A scripted player won Act 2 in about 3 game years and Act 3 in about 2, with coaches and rapid buses only. It won Act 4 in Sabah in about 4, and Act 6 in Sarawak in about 5. Nobody has played any of these acts by hand from start to finish.
- In Sabah and Sarawak, goods customers, claims to land, leaders and elections are invented. The state governments there are judged by the same rules as every other government in the game.
- Approvals are simplified, and the laws behind them were not read in full. See [APPROVALS.md](APPROVALS.md).
- The train factory is simplified. The ratings of its sites, the partners, the customers abroad and the local suppliers are invented. Costs and output are judged from reports about one real plant.
- Making trains at home is cheaper than importing only with many orders a year. The scripted player needed about 12 game years for Act 5.
- Trains that run through a city must already end at the same station. Rush-hour delays on shared track are estimated for the hour as a whole.
- A metro is simplified in the same way as a tram: no single stations, tunnels or depots are drawn. The existing metros stay with their operators.
- High-speed trains are not in the game.
- The scripted player won Act 7 in about 3 game years, with coaches and rapid buses. Its game began with the money and level expected at that point, not with a game played through from Act 1.
- The game aims for about 100 hours of play. A calculation from the scripted players gives about 76 hours of running time to level 750. The story fills about 27 of them, and the rest is free play. It leaves out the time a person needs to read and decide, and no person has played that far.
- The dates of moving holidays such as Hari Raya and Chinese New Year are estimates and can be a day or two off. How many people travel then is invented.
- An overnight train and an early train of the next day can overlap on single track, because each game day starts at 4 am.

**The numbers**

- Express ridership is too low: about 10,200 riders a day against about 17,000 in reality. The timetable comes from news reports, not the official one, so it may have too few trains.
- Passenger income is about RM22 million a month. The published figure is about RM49 million, which
  includes services the game leaves out, such as the cross-border shuttle to Singapore.
- The Paloh - JB Sentral shuttle in Johor carries about 480 riders a day. Reports suggest the real figure is lower.
- Who owns a car or motorcycle, how people weigh cost against time, and how many use city buses are estimated. The game has no real survey behind them.
- How often things break, repair times and most project costs are invented, because no public figures were found. Bus ridership is estimated.

**Language and browsers**

- The Malay, Chinese and Tamil texts are drafts that no fluent speaker has reviewed. Station names, map labels, people's names and sources are not translated.
- Nobody has listened to the music and the sounds yet. They were only measured.
- Tested in Chromium at 1280 x 800 and at the width of a phone. Other browsers and real phones are untested.
- The station picture needs WebGL, the browser's 3D drawing. Without it the works can still be chosen from the list.

## Where things are

Each file in `src/config/` from `m3.ts` on is named after the milestone that added it.

| Path | Contents |
|---|---|
| `src/config/balance.ts` | Balance numbers for trains, riders and money, commented and tagged sourced, estimated or invented |
| `src/config/works.ts` | The same for repairs, buses, projects, levels and Act 1 |
| `src/config/m3.ts` | The same for station works, builders, grants, second tracks and level crossings |
| `src/config/m4.ts` | The same for roads, new lines, city routes, land, support, power and Acts 2 and 3 |
| `src/config/m4b.ts` | The same for Sabah and Sarawak, governments, goods, tickets and Acts 4 and 6 |
| `src/config/m5.ts` | The same for holidays, events, staff help and levels beyond 50 |
| `src/config/m6.ts` | The same for buying trains, contracts, depots, crews, own buses and electricity |
| `src/config/m7.ts` | The same for the train factory and Acts 5 and 7 |
| `src/config/m8.ts` | The same for power failures, lifts and small station works |
| `src/config/m9.ts` | The same for the extra lines, tunnels, the state border and the cableway |
| `src/config/m10.ts` | The same for train types, joint orders, fit checks and museum designs |
| `src/config/m11.ts` | The same for good and bad years, goods trains near homes, building workers and winter closures |
| `src/data/` | Halt sites, skills, story steps, requests, museum exhibits and what each person looks like (`cast.ts`) |
| `src/sim/` | The simulation. No browser code, no UI imports |
| `src/i18n/` | All text. English and Malay stand side by side in the `.ts` files, Chinese and Tamil in `zh.json` and `ta.json` |
| `src/ui/` | Map, trains, panels. `faces.ts` draws the people, `score.ts` and `sound.ts` make the music and the sounds, `fonts/` holds the Chinese and Tamil letters |
| `public/data/`, `public/terrain/` | Processed map data, committed so the game runs offline |
| `scripts/data/` | Scripts that rebuild that data. `run_all.sh` runs them in order |
| `scripts/fonts.py` | Cuts the Chinese and Tamil fonts to the letters the game uses. Run it after changing a translation |
| `tests/` | Tests, including checks against real figures |
| `playtest/` | Bots that play the game without a browser, and the tools they use. Not part of the game |
| `docs/` | Sketches and source notes from the planning of the game, and the reports of three playtests by bots ([1](docs/playtest-1.md), [2](docs/playtest-2.md), [3](docs/playtest-3.md)) |
| `DESIGN.md` | Full plan and requirements |
| `DATA.md` | Sources, licences, labels and gaps |
| `APPROVALS.md` | How railway approval works in life, and how the game simplifies it |

