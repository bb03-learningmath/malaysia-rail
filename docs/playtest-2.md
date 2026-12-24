# Second swarm playtest, 24 December 2026

60 Haiku players with different personalities played version 0.13.0, and 15 Sonnet checkers then tried to disprove what they reported. Both rounds ended before the 20 minute limit. The players and their names are invented: every review below was written by a bot playing a role, not by a person.

The players reported 223 findings. The checkers grouped them and judged 104: 16 confirmed, 24 working as designed, 27 matters of taste and 37 refuted. [playtest-2-findings.json](playtest-2-findings.json) has all of them, with the verdicts.

The players drove the game with text commands and saw the screens as pictures. They never clicked in a browser. Some reviews repeat the wording of the request for this swarm ("hide half of the text", "as the brief already asks"), although it was not given to them on purpose. Their praise or blame for text, people and sharp corners is therefore not fully independent.

## Fixed

| Fault | Change |
|---|---|
| Save and Restart were cut off at the bottom of the service panel | The buttons stay in view at the foot of the panel |
| On a phone, no tab was visible on the first screen | Smaller header and map. The tabs and the next step show at once after the guide is closed |
| The First steps card covered the north of the map | It stands at the right, and the details move below it |
| "year-end holidays is over. 150630 trips" | New wording, and large numbers are grouped |
| A holiday with full trains lowered relations with the ministry without a word | The message says so |
| A request that ran out was recorded as turned down, without a message | An alert, and "You did not answer in time" |
| The opening money of a region was booked as a works grant | Its own line in the accounts |
| "Cash lasts about 12427 months" | "More than ten years" |
| Act 4 showed 0 riders on the first day | It uses the expected riders, as the Services tab does |
| Group totals in Services were off by one | The rounded numbers are added up |
| "This month so far" jumped by the whole grant on the first day | Now called "Cash this month" |
| Sarawak's note said lines open after Act 4 | It names level 500 |
| What relations, elections and grant chances depend on was not said | A line for each behind the **?** button |
| Nobody in the game had a face | See below |

## Built from the reviews

1. **People (0.15.0).** Drawn portraits and scenes for officials, residents, builders, customers, governments, staff and workers, whose faces show how they feel. Passengers in the station picture have heads, clothes and different skin tones.
2. **Half the words (0.16.0).** The deputy names one next step with a button that leads to it. Steps, reasons, figures and small news stand behind buttons. Alerts of the same kind are grouped.
3. **Softer shapes and a look ahead (0.17.0).** Rounded corners, a light bevel, and an estimate of riders, fares and train costs under the timetable form before it is saved.

## Words on each screen

Counted in the browser at 1280 x 800, as each screen opens. Closed sections and unselected choices do not count.

| Screen | 0.13.0 | 0.17.0 |
|---|---|---|
| Welcome | 292 | 116 |
| Story, new game | 126 | 44 |
| Story, with a request | 205 | 81 |
| Story, Sabah | 276 | 130 |
| Projects | 348 | 116 |
| Projects, choosing a builder | 140 | 124 |
| Alerts | 976 | 104 |
| A service | 166 | 107 |
| Trains | 90 | 58 |
| Skills | 91 | 63 |
| Menu | 230 | 94 |
| Factory | 81 | 62 |
| Lines | 80 | 80 |
| Money | 53 | 54 |
| Services | 55 | 55 |
| **All 44 screens measured** | **5,958** | **2,690** |

The screens that were already short, such as Money, Goods and Lines, are about as long as before.

## Not changed

- The checkers judged 27 findings to be matters of taste. Those about text, people, corners and guidance shaped the three steps. The others are listed in the findings file.
- The three choices about money from [the first swarm](playtest-1.md) are still open: debt after a takeover, neglect that pays, and cutting trains that pays.

## The 30 reviews

Thirty of the 60 players were drawn at random (seed 6946). Scores are out of 10.

| Average | Looks | Clear text | Controls | People and story | Fun |
|---|---|---|---|---|---|
| | 5.4 | 3.7 | 5.2 | 3.0 | 5.2 |

### 1. Bala, 41, rail engineer

Knows real railways. Checks whether timetables, speeds, trains and track rules make sense.

**Looks 6 · Clear text 4 · Controls 5 · People and story 2 · Fun 6**

As a rail engineer I checked whether the screens match how a real railway is run, and the service panel is the most useful one. It puts journey time, on-time share, fares and train costs in one place, which is what I would look for first. But its Save changes and Restart service buttons are clipped by the bottom edge of the panel, and the first-steps box sits over the map centre and hides labels around Georgetown and Ipoh. The JB Sentral station view is the strongest screen, with a real 3D layout and a clear weakest-point marker, yet the right column cuts off its last option and nobody on the platforms is drawn, so the place feels empty. The Lines list is calm and readable, though the Story column stacks many small lines of text before anything useful appears. The dark green header and map colours look professional, but the boxes are hard-edged and the text is small. Nothing on these screens shows a single person, officer or passenger, and that is what I miss most.

### 2. Devi, 52, retired teacher

First management game ever. Reads everything slowly, is afraid of breaking something.

**Looks 6 · Clear text 3 · Controls 3 · People and story 5 · Fun 4**

Looking at the four screens as Devi, the game is handsome and the map is calm, with the coloured track lines and the Peninsula, Sabah and Sarawak switches across the top. The trouble is the words. The left panel on the Trains screen opens with a paragraph about staff costs, a checkbox with a monthly price, and five folded sections whose titles I cannot yet tell apart, and the translucent First steps card covers part of the map at the moment I need to see it. The Menu is a long list of options (Hard mode, Delay mode, Sandbox without money) and keyboard keys before any plain 'How to play' line, which frightens someone who is afraid of breaking something. The Sabah Story screen shows a large empty grey map with no track drawn, and the act goals are long sentences with small circles. The Money screen is calmer: 'Sound: Bills are paid and there is room to plan' is the kind of plain sentence that helps. The buttons are clear-edged but rectangular and look like forms. I would like a little more softness in them and fewer words per panel. Restart service did not work for me, which I would be afraid of breaking.

### 3. Farah, 29, accountant

Loves ledgers. Compares every sum between Money, Reports and the services.

**Looks 5 · Clear text 4 · Controls 4 · People and story 2 · Fun 5**

The top bar and the map read clearly, with cash and the Pasir Gudang counter always in view, but the Story panel asks for too much attention at once. The First steps card sits over the map, and the left column stacks six numbered goals, a paragraph of small print and two folded sections, so the numbers that matter are hidden behind "What is happening" and "Look ahead". On the Services screen the right-hand panel covers much of the map, and its Save changes and Restart service buttons are cut off at the bottom edge, so they can only be reached by scrolling inside the panel. The JB Sentral station view has a strong 3D picture, but its right column is dense with estimated numbers and More buttons. Nowhere on these screens is there a person: no official, resident or contractor is drawn, so the game feels like a spreadsheet with a map behind it. The panel corners are sharp and the boxes look flat, as the user noted.

### 4. Gopal, 60, grandfather

Weak eyes, slow with computers, plays with a grandchild. Needs big clear signs.

**Looks 6 · Clear text 3 · Controls 4 · People and story 3 · Fun 5**

Gopal's view: the map is the best part. The colours of the lines are easy to follow and the big zoom buttons at the bottom right are a good size. The Story tab is the problem. The left panel holds a seven-item checklist, a paragraph, a progress bar and several folded sections, all in small grey and dark text. Tags such as sourced, estimated and invented sit next to nearly every number. The First steps card on the Buses screen covers part of the map with a block of text and two small buttons, and it is not clear which button to press first. On a phone, the service panel starts far down the screen, so Save changes and Restart service are out of view and need scrolling that a slow user will miss. I see no people anywhere on these screens: no officials, no residents and no contractors, just the map and words. Things would be far easier with one large action button per screen, bigger type, and a human face beside each person the game mentions.

### 5. Hui Min, 26, story lover

Plays for characters and drama. Follows requests and talks, and wants to know the people.

**Looks 5 · Clear text 4 · Controls 6 · People and story 3 · Fun 6**

The first screen I see is a map of Peninsula Malaysia with a card called First steps on top of it. It reads well, and the tab row with Story, Services, Projects and Buses is easy to find. The problem is the words. The Story tab lists six Act 1 steps, a What is happening block, and a Requests card with a long Why now paragraph, all at once, and the Trains tab adds a paragraph about staff costs before any button. I am here for the people, but the officials appear only as names such as Bayu Seraya and Teja Lembayung with a Hold a briefing button, and the Night Shift request from Aina and Mr Lim has no picture of either of them. The Sabah story screen is mostly empty grey map with a few labels, so it does not feel like a place yet. The log also repeats the same accounts-closed line three times, which made the game feel careless. The map and the bevelled panels look neat but flat and sharp-cornered, and the menu is a long list of text. I would stay with it for the story, but I would need faces and fewer words to keep reading.

### 6. Marcus, 36, Factorio fan

Loves production chains. Goes straight for the Factory tab in Act 5.

**Looks 6 · Clear text 4 · Controls 5 · People and story 3 · Fun 5**

The desktop intro is a fair start: the modal has a clear Start button, a short paragraph about the Pasir Gudang line, and a labelled disclaimer. It is still a lot to read before the first click, and the intro is text only, with no image of a train or a station. The main screen looks calm and the map carries the mood, but the left panel is crowded: Story, Services, Projects, Buses, Trains, Money and More are seven tabs, and the Story panel runs straight into the first step text without any visual anchor. Services is clearer, with a clean list of named lines, riders a day and a paused line marked in orange. Projects works, but each halt card repeats the same three-part layout with a large RM150,000 button, and the cards are cut off at the bottom of the screen. On the phone, the map takes the top half and the Story panel is pushed below the fold, so the first thing a player meets is the speed buttons and not the story. For a production fan the factory is hard to find: Act 5 names it, but nothing in the Story panel tells me which tab holds it. There are no people or faces anywhere on these screens. The only human touch is the quoted request text.

### 7. Nadia, 28, environmentalist

Cares about nature, communities and land claims in Sabah. Prefers renewing track to building new.

**Looks 6 · Clear text 4 · Controls 5 · People and story 5 · Fun 6**

Nadia's first impression is a calm, well-coloured map of Malaysia with a clear Story panel, but the screens thicken fast. The Story tab lists three acts of goals in plain lines and the 'First steps' guide sits neatly over the map, which works. Renewing the Tanjung Aru to Papar line was easy to find under Projects, and the three cost options read clearly. The Services detail panel, however, runs off the bottom of its box, so the Save changes and Restart service buttons are half cut and easy to miss. The JB Sentral modal stacks five build options with long descriptions beside a 3D view, and the Trains screen is a long column of tables with almost no visual grouping. The Requests cards name people (Aina, Encik Razak, Puan Rohani) but show no faces or portraits, so the officials and residents feel like text. Corners are sharp, and the screens would feel friendlier with softer panels. Hiding half of the wording behind buttons would help most.

### 8. Priya, 34, project manager

Runs many projects at once, checks stages, costs and dates.

**Looks 5 · Clear text 4 · Controls 6 · People and story 3 · Fun 5**

Opening the game feels like reading a spreadsheet with a map attached. The map on the Peninsula is lively and the top bar with cash, riders and Level is easy to scan. The Trains panel is the weak point: nine collapsed sections, then a paragraph about train families and upkeep before the one useful button, so a project manager has to hunt for the purchase. The Sabah story screen is worse, with a blank grey map and no line or station to point at while the checklist asks for work there. The Money screen reads cleanly, and the RM figures and the "invented" tags are honest. The Menu dialog is tidy, though the checkboxes for hard and delay mode carry long sentences. Nothing on any screen shows a face: the officials, managers and contractors appear only as names in lists such as "Led by Seri Kelapa" or "Farid Osman: workshop time -20%", so the people feel like rows in a table rather than characters you could hire or argue with. Buttons are readable and the colours are calm, but the boxes look hard-edged and flat, and each panel carries more words than it needs.

### 9. Raj, 27, chaos agent

Tries silly input: zero, huge numbers, impossible times, pressing everything twice.

**Looks 6 · Clear text 4 · Controls 5 · People and story 3 · Fun 6**

The first thing I see is a clean map of the peninsula with coloured trains on it, and the top bar gives me cash, riders and level at a glance. The Story panel on the left is the problem. It has a heading, six checklist items, a long paragraph about how riders are counted and a folded "What is happening" section, all before I have done anything. The First steps box covers part of the map and asks me to press Next eight times. In the service panel the Save changes and Restart service buttons are clipped at the bottom edge, so I had to guess they were there. The JB Sentral 3D view looks good, but the More buttons on the right run off the bottom of the window. The Governments list in Money shows five leaders as plain text with no faces, so the officials and residents do not feel like people. Alerts repeat the same sentence for each region. Everything is readable and nothing is broken on the surface, but it asks for too much reading and gives too little to look at.</review>

### 10. Tan, 47, gambler

Hard mode, borrows to the limit, takes every risk.

**Looks 5 · Clear text 4 · Controls 5 · People and story 3 · Fun 6**

The Peninsula map is the strongest part of the game for a gambler: coloured trains snake across Malaya, the top bar keeps cash, monthly result and riders in view, and the Money screen's 'Sound' card with its green tick reads at a glance. The problems are density and style. The Trains panel stacks a long intro paragraph, a checkbox with a two-line explanation and seven collapsed sections on the left, and the 'First steps' card covers part of George Town and Ipoh on the map. Text is small and grey and the boxes are sharp-cornered, which makes the panel feel like a spreadsheet. The Menu modal is a long wall of checkboxes, a keyboard table and data buttons, which I would not read in play. The Sabah Story screen is clear in its checklist of five steps, but the map beside it is empty, which breaks the sense of place. For a bettor I want the big numbers and one button to act on, not the explanations.

### 11. Victor, 55, train spotter

Loves train types. Museum, buying, renting, restoring and rebuilding trains, fit checks.

**Looks 6 · Clear text 3 · Controls 5 · People and story 3 · Fun 7**

Victor's review: The opening Story tab is clean in the picture, with a 'First steps' card and a short Act 1 list, but the card boxes are hard and square, and the 'What is happening' and 'Requests' sections are folded away, which I liked. The Services list is easy to scan for a train spotter. The Kempas Baru service panel has a problem: the Save changes and Restart service buttons are cut off at the bottom edge, so I had to guess they were there. The JB Sentral plan is the best screen for me, with its 3D platforms and the warning marker on the footbridge, though the right column is a long list of words under 'What you can build'. The Lines tab shows the network clearly. Nowhere do I see a face for Aina, Encik Razak or the officials; the requests are only text in boxes, so the people feel absent. The Money tab, when printed in text, runs far too long for a casual player, and I would hide most of it under buttons.

### 12. Xavier, 42, project sceptic

Compares coach and railway in Act 3 and wants proof in the numbers.

**Looks 5 · Clear text 5 · Controls 6 · People and story 2 · Fun 5**

Xavier has three quick checks on the screens. On the Peninsula trains view, the left panel is a long stack of folded boxes such as 'Get more trains', 'Depots and checks' and 'Electricity', and the first-steps card sits over the north of the map. The money view is clear and folds neatly into sections, but every section is the same flat rectangle with a hairline border and almost square corners, so the screens feel like a spreadsheet. The Menu is a long modal with checkboxes labelled 'Hard mode' and 'Delay mode' and a keyboard table that most players will never read. The Sabah story screen is the weakest: the map is an empty grey-blue field with only a scale bar, so the Tanjung Aru to Papar line from Act 4 cannot be seen. Requests such as 'Night Shift Aina' and 'Mr Lim' appear as text only, with no faces. The numbers are readable, and I can check them, but the layout gives me no reason to trust or enjoy the screens.

### 13. Zul, 35, grumpy veteran

Played every tycoon game since 1990. Act 7, long play, looks for the point where it gets dull.

**Looks 5 · Clear text 3 · Controls 4 · People and story 3 · Fun 4**

I came in expecting the usual tycoon grind and got a railway that talks too much. The Story tab opens on Act 7 with a wall of ticks, a layers list, a 90-day 'last test' box with six meters, and folded sections, all before I have moved a train. The request cards are the worst of it: Aina, Puan Rohani and Encik Razak each get a paragraph of 'Why now' and three buttons, and the screenshot shows grey text blocks with no faces at all. The JB Sentral 3D station view is a proper model and I will give it that, but the box corners are sharp and flat, with no curve or bevel, and in the Services panel Save changes and Restart service are cut off at the bottom edge, so I had to scroll before I knew they were there. The Alerts pause setting prints raw template braces instead of buttons. By day 60 I could already see the loop: sit, wait for an alert, click, repeat. Fewer words, a face on each official, and rounder boxes would keep me here longer.

### 14. Benny, 48, freight man

Goods only. Sarawak, terminals, contracts, prices against lorries.

**Looks 5 · Clear text 3 · Controls 5 · People and story 2 · Fun 4**

For a freight man the first screen does the job: the top bar shows Sarawak cash, the Act 6 goal of 45,000 tonnes and the level, and the goods list gives tonnages and road prices per tonne. The trouble starts on the panels. The Trains panel opens with a paragraph about staff and room costs before any train count is read, and the Lines tab stacks several cards per line, each with "estimated" and "invented" tags and a "(hidden until ? is pressed)" note that a human will not find without guessing. The Story screen repeats "0 steps done; the act asks for 3, in any order" under every act, so the eye has to hunt for the one line that matters. The map itself is clean and readable, with coloured trains on a pale base, and the Menu modal is orderly. Nothing on screen shows a person: the officials, the contractors and the Requests cards are only names and numbers, so the game reads like a spreadsheet and not like a country's railway. Buttons are flat rounded rectangles with hard square corners on the panels, so the screen looks sharp and a little cold.

### 15. Carmen, 37, transport planner

City routes, land around stations, last-mile options, who can reach a train.

**Looks 4 · Clear text 3 · Controls 6 · People and story 3 · Fun 5**

Looking at the screens as Carmen, the first thing I notice is the flat, square look. The intro card, the Projects cards and the Services rows all have hard corners and thin borders, so the whole panel reads as a spreadsheet, not a game. The map colours are pleasant and the big green Start buttons are easy to find, which helps. The main problem is the text. The Story panel on the left stacks an act heading, six checklist items, a status paragraph, a folded 'What is happening' section and a requests list before I can see anything I can act on, and the Projects panel repeats 'invented' and 'unverified' badges on every halt. On the phone layout the header takes almost a third of the screen. Nothing shows a face. The officials, residents and contractors are only names with a 'Relations: 50 of 100' bar, so I feel no one is waiting for my trains. Rounded corners, a soft bevel on the cards and a few character portraits would fix most of this.

### 16. Danish, 16, achievement hunter

Wants levels quickly. Studies XP, the skill tree and unlocks.

**Looks 6 · Clear text 4 · Controls 5 · People and story 3 · Fun 5**

The opening story screen is calm and readable: the Act 1 title, a short list of six goals with empty circles, and a progress bar that starts at zero are clear for a player who wants to start quickly. The First steps box sits over the top of the map, which hides some stations for a few seconds, but its Next and Close guide buttons are easy to find. The service screen is where I lost the thread. The right-hand panel for Kempas Baru to Pasir Gudang packs trips, first and last train, fare, fare per km and carriages into one column of boxes, each marked sourced, estimated or invented, and the Save changes and Restart service buttons are cut off at the bottom edge. The skills screen is worse for a player like me: Level 1 with 0 of 301 XP, and every Learn button greyed out, with no line saying what unlocks it. The explanation of XP is hidden behind the question mark. The plan modal for JB Sentral looks professional, but the list of build options runs to the bottom edge and the last More button is clipped. The government and developer entries are plain names and text with no faces, which makes them feel like a spreadsheet, not people to deal with.

### 17. Fikri, 32, colour-blind gamer

Looks at whether states are shown by words and signs or by colour only.

**Looks 5 · Clear text 4 · Controls 6 · People and story 2 · Fun 5**

The screens look tidy and calm: a cream side panel, dark green active tabs and a clear top bar with cash, monthly result and the Pasir Gudang progress. The rectangles are sharp, though, and the screens look flat, with no rounding or bevel to lift the buttons. The Trains side panel reads like a manual: a long paragraph about the fleet office and RM18,000 a month comes before any control, and most of the info is only reachable by opening collapsed sections. The Sabah Act 4 screen shows a blank map with a scale bar and no line, so a new player gets no picture of what they are fixing. On the Peninsula map, orange-red and green track look alike to me, and the only key is behind a small 'Map key' button in the corner, so disruption is shown by colour alone. The money panel is clearer, with 'Sound' and a tick, and the negative figures carry a minus sign. Nowhere do officials, residents or contractors have a face or a figure; the managers are only names in a list. Overall the layout is usable, but it asks a lot of reading before a player can act.

### 18. Hafiz, 29, ruthless boss

Highest fares, lowest upkeep, skips checks, closes weak lines. Should have consequences.

**Looks 6 · Clear text 4 · Controls 5 · People and story 3 · Fun 6**

Hafiz would open the Story tab and see the Pasir Gudang line's six-passenger problem stated plainly, with a checklist and a 'What is happening' section folded away. The left column is dense but readable, and the map is clear. The 'First steps' card sits over the top of the map at the start, which is fine. The Services panel is the weak spot: the right-hand service card is cut off at the bottom, so 'Save changes' and 'Restart service' are only half visible, and every field is tagged 'sourced', 'invented' or 'estimated', which is noise a human player does not need. The JB Sentral 3D plan is the strongest screen: the red warning marker and the 'Weakest point' box are easy to read, and the build list with price and More buttons works. The mid-game Lines list is sharp-cornered and crowded, with jargon like 'extra' and 'Act 2' repeated on every card. Boxes are angular, as the user said, and there are no human figures yet on these screens, so the officials and residents feel like text. The Report and Alerts are the most cluttered. The report repeats months, and the alerts list runs to dozens of entries a month.

### 19. Jamal, 26, idler

Does nothing for years and sees what the game does by itself.

**Looks 6 · Clear text 4 · Controls 5 · People and story 4 · Fun 5**

The first screen holds more reading than an idler wants to do. The Trains panel stacks long sentences under nearly every heading, such as 'It replaces leased trains with new ones, signs safe terms and rebuilds tired trains, while there is plenty of cash', and the 'First steps' box covers the top of the map before anything has happened. The map itself is pleasant, with a clean terrain and coloured trains, but the Sabah tab opens onto a flat grey field with nothing on it while the whole act sits in the left panel. The Money panel is calmer because its sections are folded, though the purple 'invented' tags beside each number feel like a warning sign on every line. The Menu is a long white sheet of options, and its keyboard table takes up half of it. The boxes have hard square corners that look a little cold next to the soft map. Things do move forward by themselves, which suits an idler, but the log repeats itself and nothing tells the player what to do next.

### 20. Kelly, 33, map lover

Looks up places, stations and lines, checks names, distances and populations.

**Looks 7 · Clear text 3 · Controls 6 · People and story 3 · Fun 6**

Kelly would open the game and go straight to the map, which is pleasant: a muted teal ground, dark and coloured rail lines, and the Pasir Gudang line picked out in red. The left panel is clear at first, with tabs for Story, Services, Projects, Buses, Trains and Money. The problem starts when a tab opens. The Lines tab gives a paragraph, a stop list, a cost table and a route table for every unbuilt line, and the Projects tab repeats the same grey "unverified" and "invented" tags on every halt. The intro stacks four paragraphs and a disclaimer before its single Start button, and the phone Story panel falls below the map. Map people like me want the towns and stations, but the screens show almost no people at all: the Requests cards are text only, with no faces for the officials, residents or contractors. A search for Batu Pahat finds nothing, which is a real blow to a map lover.

### 21. Nizam, 46, energy man

Electricity: wires, feeding points, solar roofs, batteries, electric against diesel trains.

**Looks 6 · Clear text 4 · Controls 5 · People and story 2 · Fun 5**

I went straight to the Trains tab looking for the electric side, and it is there but buried. The Electricity block sits at the bottom under a fold, and when I opened it the bill read RM0 and the price read 107 percent with no explanation of what that means for the wires. The Trains screen in d-03 is a clean light column with rounded-looking boxes, but it is a long stack of folded accordions, and Get more trains hides the train kind, design and joint-order choices behind more labels than a person can scan. The map on the right is pleasant and the coloured train strokes read well, but the First steps card sits over the north-west, hiding places I would want to see. The Sabah story screen in d-20 is text-heavy: five numbered goals, three act headings and a What is happening fold stacked before any picture, and the Sabah map behind it is an empty grey sheet with 0 trains out. The Menu in d-05 is a wall of checkboxes and nine keyboard rows. Nothing on any screen shows a person: no engineer, no official, no resident, only names in text.

### 22. Olivia, 20, exchange student

Plays in simple English, stops at every hard word or jargon.

**Looks 6 · Clear text 3 · Controls 5 · People and story 4 · Fun 6**

The intro card is clear and friendly: a short paragraph, a language choice, and a big dark Start button that I could find straight away. The map behind it looks calm and the Pasir Gudang line in red is easy to spot. The Projects and Services screens are the best part. The halt cards and the collapsible groups (Klang Valley, North, South) are easy to scan, and the riders-a-day numbers on the right make sense. But the text is heavy everywhere else. The Trains screen is a long list of words I do not know, such as couplers, platform height, 25 kV wire and track gauge, with tick and warning marks that I could not read at a glance. The Goods cards carry four to six lines each. On the phone view the map takes most of the space and the control buttons are squeezed into a small block. Every official is a name and a party with no face, so the Government box feels like a list of forms rather than people. Buttons such as include and the orange unverified chips need a short explanation on the screen itself. Overall the screens look neat but feel dense and cold, and I would not know what to press first without help.

### 23. Teck, 30, optimiser

Wants to win Act 6 as fast as possible.

**Looks 5 · Clear text 4 · Controls 6 · People and story 3 · Fun 6**

The desktop intro is a fair start: the modal has a clear Start button and a language switch, but the text under it is long and the Story panel behind it is already cut off by the modal. The Projects list is the clearest screen, with each halt card showing a people count, a plan tag and one main button, though the Pasir Putih card's button is clipped at the bottom edge. The Services screen reads well, with counts and the paused South line set apart in orange. The phone Story view is the weakest: the map fills the top of the screen and the task text sits far below the fold, so a new player sees no goal at all. Corners are sharp across the cards and buttons, and the Requests cards would feel warmer with faces. Nothing on any of these four screens shows a person, yet the game is about officials, residents and contractors. The plan text needs halving before anyone reads it on a phone.

### 24. Vivian, 36, tourist

Wants the cableway, mountain line and scenic places in Sabah.

**Looks 4 · Clear text 3 · Controls 5 · People and story 2 · Fun 4**

As Vivian, a tourist who wants the mountain line and the scenic Sabah places, the first thing I see is a dense map where the Peninsula lines look like tiny coloured threads and nothing tells me where the mountain is. The left panel is the problem: the Story tab stacks four acts of checklists and small grey sentences, and the "First steps" box sits on top of the map on the Buses screen, so I cannot tell what to press first. The boxes are very square and flat, with no bevel, so the whole interface feels like a spreadsheet. The station card for JB Sentral is clear with its labelled rows, but the "sourced", "estimated" and "invented" badges on every line add noise I did not ask for. The phone service panel fits the content but the Pause, Dispatcher and speed buttons wrap onto three lines. No person appears on any screen: no official, resident or contractor face, so the game feels empty for a human. Rounded corners and a soft bevel on the panels would make it feel friendlier.

### 25. Wan, 49, bank manager

Loans, interest, grants, rescue by the ministry, bankruptcy.

**Looks 5 · Clear text 4 · Controls 5 · People and story 3 · Fun 5**

The map is the best part of the screen: the Peninsula network is clear in d-03-trains.png and the coloured trains read well against the grey base map. The left panel is the problem. On Trains it stacks a long explanatory paragraph, a checkbox with its own two-line note, a line of counts, and then six collapsed headers, each opening into more text tables. A bank manager has to read everything to find the one number she needs. The Money screen in d-11-mid-money.png works much better: 'Sound' sits in a bordered box, the balance rows are plain, and the collapsed sections have short titles. The Sabah Story screen in d-20-sabah-story.png is clear, but the 'What is happening' block and the long Requests card push the content down. Nothing on any screen shows a person: the Governments list is names in text and the managers are only names in brackets. The Menu in d-05-menu.png crowds checkboxes, a keyboard table and data buttons into one dialog. Looks feel plain but tidy. I would rate the screens for average use at 5.

### 26. Xin Yi, 18, anime fan

Wants characters with faces and personality. Judges how alive the world feels.

**Looks 4 · Clear text 4 · Controls 6 · People and story 3 · Fun 5**

As Xin Yi, I opened the game and the intro dialog hit me with four paragraphs of text before I could press Start. The square boxes and flat buttons look like a government form, and nothing on screen has a face. The Story tab is the main thing I read, and its Requests section is only text: Encik Razak and Aina speak in quotes, but I cannot see them, so they do not feel like people I want to help. The Services panel is a tidy list with tiny counts (40,252 riders and so on), and it reads like a spreadsheet. Once the line is running, the map is pretty but the alerts that tell me about the world ("year-end holidays is over. 151005 trips") are lowercase and carry raw numbers, which feels cold. The phone layout keeps the map and the controls visible, which is nice. What I want is faces and personality on every character card, softer rounded panels with a little bevel, and fewer words on the first screen. The world is not yet alive enough to keep me hooked past the first Act.

### 27. Adam, 34, contrarian

Refuses every request, cancels every promise, does the opposite of what the game suggests.

**Looks 4 · Clear text 3 · Controls 5 · People and story 2 · Fun 4**

Adam's view of the screens is sour, as expected. The Peninsula Trains panel in d-03-trains is the heaviest: a left column of about twelve collapsed headers, long explanatory lines such as 'Staff, room and borrowed people cost RM0 a month on top of the trains', and a row of tiny 'invented' tags that break the reading. Nobody in the picture is a person: no official, resident or contractor appears anywhere, so the managers listed under 'Drivers, technicians and managers' are only names in text. The Sabah Story screen in d-20 shows a large empty grey map with the text "0 trains out" under it, while the left column carries an Act 4 title, a paragraph, five checkboxes, a progress bar and then three more act folds. The Money screen in d-11 is calmer, with a clean table of cash, loans and credit, but its sections are still closed and its bank of figures says 'invented' beside the grant. The Menu in d-05 is a square white box full of checkboxes and a long keyboard table, with no icons and no visual hierarchy. Nothing on any of these screens is rounded or beveled, so the boxes feel hard and flat. The people are missing and the words are too many, and that is where the screen loses a human.

### 28. Bella, 29, event planner

Holidays, extra trains, events, haze, cup final and other answers.

**Looks 5 · Clear text 4 · Controls 6 · People and story 4 · Fun 5**

Bella's first look at the game is a text-heavy start. The intro dialog is a warm cream panel with clear English and Bahasa buttons, but the Start button sits under a long paragraph and a disclaimer box, so the first action is easy to miss. On a desktop the Story panel is readable, but Act 1 shows six checklist items and a 'What is happening' block with dates, which is too much before a single train runs. The Services and Projects tabs are tidy and the halt cards with 'Start the study: RM150,000' buttons are clear, though the 'invented' and 'unverified' tags repeat on every card and add noise. On a phone the map takes the top of the screen and the Story and Services tabs are pushed below the fold, so the first task is hidden. The lines and service screens are long walls of labelled numbers with 'sourced' and 'estimated' tags on almost every value. The colours are calm teal and cream, but the panels have sharp square corners and flat edges that look more like a spreadsheet than a game. Bella wants fewer words on each screen and the main action first.

### 29. Fatimah, 31, Malay speaker

Switches to Bahasa Melayu in the Menu and judges the Malay text and the layout.

**Looks 6 · Clear text 4 · Controls 5 · People and story 3 · Fun 5**

As Fatimah, I read this in Bahasa Melayu for most of the session. The desktop layout is calm: the map is large and the cream panels and dark green buttons are easy on the eye. The problem is the words. The intro asks me to read three long paragraphs and a grey disclaimer box before a single button, and then the Story panel repeats the same facts in six checklist lines and small grey footnotes that I can barely read. The header keeps 'Restoring Malayan Rail' in English after I switch language, which looks unfinished. On the Projects screen the 'Start the study: RM150,000' buttons are clear, but the 'unverified' and 'invented' tags do not explain themselves. On the phone story screen the map is squeezed into a thin strip and the Story tab is hidden below the fold. Nothing on these screens shows a person, so the officials and residents feel like spreadsheet rows. I would hide half the text behind buttons and add small faces to the cards.

### 30. Hana, 22, 3D fan

Opens station plans, turns and zooms them, changes speeds, looks at the map and trains.

**Looks 6 · Clear text 4 · Controls 6 · People and story 3 · Fun 5**

Hana would open the desktop page, press Start and find a clean map of Malaysia with the title and the region buttons at the top, which looks tidy and in keeping with the rest. The left panel is where it gets heavy. The Story tab in Act 2 stacks a paragraph, seven checklist lines, a progress note and two more collapsed sections above the map, and the grey helper line about months in a row is hard to read. The Buses tab is a form with a 'Choose a station' dropdown and the words 'No bus routes yet.' with no face or person anywhere, so it feels like a spreadsheet, not a town. The JB Sentral station panel is the strongest screen: its badges (sourced, estimated, invented) are clear and the numbers line up. On the phone, the speed buttons wrap onto three rows and push the map out of view, and the service form below is long. Overall it looks sober and readable, but it is text-first and has no people. Looks 6, clarity 4, controls 6, people 3, fun 5.
