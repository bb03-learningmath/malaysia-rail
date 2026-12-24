# Third swarm playtest, 24 December 2026

60 Haiku players with different personalities played version 0.17.0 for up to 45 minutes. All 60 were done after about 22. Then 15 Sonnet checkers tried to disprove what they had reported. The players and their names are invented: every review below was written by a bot playing a role, not by a person.

The players reported 218 findings: 44 confirmed, 49 working as designed, 36 matters of taste, 87 refuted and 2 that could not be verified. Many confirmed findings are the same fault seen by several players. [playtest-3-findings.json](playtest-3-findings.json) has all of them, with the verdicts.

Most players drove the game with text commands and saw the screens as pictures. Their command for jumping several days does not stop for messages, as the real game does. That made requests run out more often than a person would see.

## Marks

Averages of 30 reviewers, out of 10. **These marks are for version 0.17.0, before the changes below. The new version has not been marked.** The players had more time than in the second swarm, so the two rows are not a strict comparison.

| Version | Looks | Clear text | Controls | People and story | Fun |
|---|---|---|---|---|---|
| 0.13.0 (second swarm) | 5.4 | 3.7 | 5.2 | 3.0 | 5.2 |
| 0.17.0 (this swarm) | 6.6 | 5.0 | 5.8 | 7.3 | 5.2 |

## Fixed

| Fault | Change |
|---|---|
| "The offer ends in 0 days" while it could still be accepted | "Last day" |
| Accepting a request that had run out said "This service no longer exists" | "This request is no longer open" |
| Two requests were called "Night Shift" | One is now "Forty Cleaners" |
| "Of which waiting" could be longer than the whole journey | Only waiting on the way counts |
| The same person could lead several governments | Seven different leaders, also after elections |
| A region without trains counted as 0% on time, which cut its chance of a grant from 65% to 25% | A month without trains says nothing about being on time |
| "Washed-out track near Slow Machang, 21 times" added up faults from many places | Only the same news is counted together |
| A culvert survey cost RM60,000 and showed no result | A message names the weakest culvert and says that a survey does not repair it |
| The button for overhead wire was offered where it could only be refused | It is off there, and the reason stands below it |
| A paused service still showed a loss and an offer of support | Neither is shown |
| The support offer did not say that it depends on the number of riders | It names the limit for each passenger |
| The step to Mersing did not say that Kluang must become a meeting point | It says so, with the name of the button |
| The bus estimate looked like a figure for one line | "On all trains together" |
| "Invented" beside numbers the player had chosen, and a tick beside "Paused" | No label there |
| "Sabah comes next" after Sabah had opened | Removed |
| "17 of 11 needed", "1 steps done", double full stops, a cut-off train type | Reworded or widened |
| On a phone, the speed buttons slid out of view and the top bar took four rows | All five speeds show, and Alerts, Find and Menu are small signs |
| In Malay, the Menu button dropped to a second row | The top bar stays on one row |

## Built from the reviews

1. **People and everyday life (0.18.0).** People now come to you: their faces wait in the top bar, and a card on the map brings the first one. Requests are conversations. A reminder stops the clock seven days before a request runs out. If nobody answers, or you say no, you read what became of the person. After a good ending, a letter comes two months later. A book holds everybody you have met. Twelve short encounters, a small newspaper every three months and milestones for the first line fill the quiet weeks. They change no money, riders or level. In Story, "What would bring more people?" compares halts, buses and more trains for the Pasir Gudang line. In a service, "What would lose less money?" does the same for its loss.
2. **Clear text in four languages (0.19.0).** Every step of the story says where to go and what to do. The other tabs have a button to the next step. Warnings come with advice and, where there is one, a button that helps. The signs for sourced, estimated and invented numbers are explained behind the **?** button. The game can be played in English, Malay, Simplified Chinese and Tamil.
3. **Sound and music (0.20.0).** Trains, building works, small effects, wordless voices for the people, and original music with a different tune for each region. Music and sounds have separate switches at the top of the screen and separate volumes in the menu.

The screens did not get longer: the 44 screens counted in the second swarm have 2,714 words together, against 2,690 in 0.17.0. Most tabs grew by the two words "Next step", the first Story screen from 44 to 57 words and the menu from 94 to 103. Story with a request fell from 81 to 57 words, and in Sabah from 130 to 72.

## Checked

- All automated tests pass, among them new ones for the faults above.
- Scripted bots played 18 new games on the new version, 6,946 days with 1,153 button presses. They found no fault.
- The game was opened in Chromium in all four languages, on a desktop size and at the width of a phone, and played for four to five months in Chinese and in Tamil without an error.

## Not checked, and open

- Malay, Chinese and Tamil are drafts. No fluent speaker has read them.
- Nobody has listened to the sound. It was measured (loudness, length, no clipping), and the switches were tested in a browser.
- No person has played this version. The players and reviewers are bots.
- The checkers judged 36 findings to be matters of taste, many about balance: the first line loses money for a long time, and late in the game cash piles up. No prices, costs or rider numbers were changed.
- The three choices about money from [the first swarm](playtest-1.md) are still open: debt after a takeover, neglect that pays, and cutting trains that pays.

## The 30 reviews

Thirty of the 60 players were drawn at random. Scores are out of 10.

### 1. Bala, 41, rail engineer

Knows real railways. Checks whether timetables, speeds, trains and track rules make sense.

**Looks 7 · Clear text 5 · Controls 6 · People and story 8 · Fun 6**

**Clear text.** As a railway man, most of the words made sense to me. Journey time, trains needed, the ministry's rule of at least 27 trips each way and 65 percent on time, all read the way I would expect. But 'of which waiting for other trains 6 h 45 min' is longer than the whole journey of 3 h 51 min, and the sentence never says which trains. The little words 'sourced', 'estimated' and 'invented' sit inside the value lines, so 'Status | Running sourced' reads like a glitch. The screenshot shows green ticks beside the same fields, and nothing tells me what a tick means. Fares of RM18,799 against train costs of RM4.31m needed no reading at all to show the line was losing money. Say plainly where a number comes from, and explain what the ticks mean.

**People and story.** The people were the best part. Encik Ravi's School Run came with real detail: forty pupils, eleven minutes, two kilometres and a main road. Afterwards the note said 'Thirty-eight of the forty were on time all term', and Nur Imani asked how old you must be to drive a train. When I chose paid leave for Azman, the driver who stopped forty metres from a car, the reply was 'He says he does not need it. He goes.' Makcik Yah's cleaners 'will stop work on Friday' because their firm paid late, and that made my choice feel real. Aina's Night Shift ended with Mr Lim asking whether you also carry goods. I wanted to know what happened to the people whose requests I let expire, and the lines 'ran out without an answer' gave me nothing about them.

**Fun.** The first two years had a rhythm: a timetable, a bus, a request, a choice, then a holiday rush and a money squeeze. Restarting Pasir Gudang felt like something I had done, since riders went from zero to 37 within about two months and a 'Step done' line appeared. The choices carried weight, such as the RM14,000 a month school bus against a RM420,000 safe path. The Gap in the Fence footbridge option and the Forty Metres choice both stayed with me. But requests came and went faster than I could read them. Eleven ended with 'You did not answer in time', and the critical ones gave about three days. Cash fell from RM136m in July 2027 to RM22.5m in January 2029 with no warning long enough to plan a response. I wanted a slower pace and more time to decide.

*Would change first:* Show, in one row per service, what it costs against what it earns, and put a short note beside any figure that looks wrong.

### 2. Devi, 52, retired teacher

First management game ever. Reads everything slowly, is afraid of breaking something.

**Looks 7 · Clear text 4 · Controls 6 · People and story 8 · Fun 6**

**Clear text.** I read the Story and Money tabs slowly, and most words were plain, though 'Riders count when their trip starts or ends at Pasir Gudang, at a planned halt or at Tanjung Pelepas' took me three goes. The word 'invented' sits in the middle of ordinary labels, such as 'Status Running invented' and 'Trips each way a day invented', while 'Journey time 38 min estimated' is labelled differently. I did not know whether those numbers were real. The 'Accounts for January 2027' block is clear. The 'Public support' line, 'Agree on RM4,000 a month' beside a loss of RM916,196, made me doubt my own reading. Please explain 'invented' and 'estimated' once, in plain words, on the first screen, and show every amount with the same units.

**People and story.** The people felt real to me. Puan Rohani's line 'Forty children use that gap every morning' made me want to help, and the count of '43 children between 6:50 and 7:20' is the kind of detail a teacher trusts. Encik Ravi's 'I have stopped writing it down' moved me, and after I chose the school bus the outcome read 'Thirty-eight of the forty were on time all term. Nur Imani asks how old you must be to drive a train.' That made me smile. But most requests ran out while I was still reading them, and their names went into a long Finished list marked 'You did not answer in time.' I felt I was failing people I had come to care about.

**Fun.** The first two years were calm, and I was never bored in them. Restarting the Pasir Gudang line and watching riders climb from 0 to 127 a day felt satisfying. The feeder bus choice ('Pasir Gudang to Masai... RM116,023 a month') gave me a real decision, and the ready-made timetable buttons were easy to try. What flattened me was time. Advancing the calendar took many clicks, and cash fell from RM123m to RM82m during 2028 with little I could see to do about it. Breakdown alerts such as 'Train T5 broke down and no spare is free' came often and felt like weather, not choices. I would like more moments where my decisions visibly change what happens next.

*Would change first:* A small counter in the top bar that says how many requests are waiting for my answer, so I see them before they run out.

### 3. Farah, 29, accountant

Loves ledgers. Compares every sum between Money, Reports and the services.

**Looks 6 · Clear text 5 · Controls 6 · People and story 8 · Fun 6**

**Clear text.** Most words were clear. The Story card and the one-line step text told me what to do next, and the cash line at the top was easy to read. The requests were the clearest part: each had a name, a short quote and a plain price such as RM58,000 a month. Two things stopped me. The halt cards say \"Trains to Pasir Gudang pass here only if they run from JB Sentral..\" with a double full stop, and a request reads \"The offer ends in 0 days.\" while its Help button is still live. The Services dropdown also cuts the train name to \"diesel shuttle trai\". I would make the expired offers disappear and fix the punctuation, and put a one-line explanation under \"Published counts for 2026 disagree.\"

**People and story.** The people are the strongest part of the game. Aina and Cik Aida felt like real people with real problems, and Encik Razak's line \"The repair was sound. Something else is putting too much water through this culvert\" made me want to look into it. Encik Muda's \"Fish is worth less every hour. At noon it is a different fish\" made me laugh. The annoying part is that many of them ran out before I could answer, and the finished list says only \"You did not answer in time.\" I would like a note of what happened to them, like the \"Eleven Steps\" card gives. The deputy's text, \"Clinic Day: they need a decision from you\", is fine. The quotes do the work and I cared what happened to the cat.

**Fun.** The best moments were the requests with real choices and prices, such as picking between a late train and a timed bus for Night Shift, or between a van and benches at Clinic Day. Starting the feeder bus from Pasir Gudang and watching the line climb from 72 to 90 riders a day gave me a small rush. The Lunar New Year and Hari Raya busy-day counts ran through the Report nicely, with the unmet-passenger figures rising each time. The flat part was the long wait with nothing to do between requests, and the goal of 500 riders on a single 2-train shuttle felt far away. The monthly ledger is satisfying to read, but only when the numbers tie out. On the East Coast line they did not, and that spoiled the moment for me.

*Would change first:* A short ledger line on every service showing fares, train cost, support and the net, so I can tie it to the Report without a calculator.

### 4. Gopal, 60, grandfather

Weak eyes, slow with computers, plays with a grandchild. Needs big clear signs.

**Looks 6 · Clear text 5 · Controls 5 · People and story 8 · Fun 5**

**Clear text.** Most of the words were clear enough, but my eyes struggled with the small text. Buttons such as "Save changes", "Pause service" and "Restart service" are easy to find. The small print under them is not: "Fare a km, RM", "Ready-made timetables" and the grey "estimated" and "invented" tags next to the numbers are tiny. I did not know what "invented" meant at first, and I still do not. The money page confused me: "Running the railway, average month −RM398,107" and "At this pace the cash lasts more than ten years" was later replaced by "+RM1.69m ... Cash is not falling". Please make the small print larger and say in one line what those tags mean.

**People and story.** The people feel alive to me. Aina on the night shift said, "The train takes me to work. Then it goes to sleep before I finish." Encik Razak said, "We fixed it. Then we fixed it again." Kak Ros with her bananas, Belang the cat on the ticket counter, and Azman who stopped forty metres from a car and has not slept well since all stayed in my mind. I cared what happened to them. But eleven requests ran out while I was away, and I never learned what became of Aina, Kak Ros or the school children. When a request runs out, a single line of follow-up would tell me they were not forgotten.

**Fun.** Restarting the Pasir Gudang line and watching the first trains run was satisfying, and the Story steps ticked off in a way a grandfather can follow. Buying the feeder bus and seeing "Timed to the trains" was pleasant too. The money side felt flat. The line still carried about 77 riders a day after more than a year, and paying RM15,000 a month of support against a loss of RM242,088 did not make me want to change anything. The day jumps passed whole seasons in seconds, so I was watching more than playing. I would play one more month to see the Lunar New Year rush, but my choices felt small.

*Would change first:* Let me see one big button for the most important next step, with the cost and the days left written next to it in large print.

### 5. Hui Min, 26, story lover

Plays for characters and drama. Follows requests and talks, and wants to know the people.

**Looks 7 · Clear text 5 · Controls 6 · People and story 8 · Fun 6**

**Clear text.** The top bar and the phone service card read easily: 'Riders a day now 70 estimated' and 'Loses RM235,260 a month' are plain. The words are harder. The Story tab says 'Run a feeder bus timed to the trains .' with a space before the full stop, and the halt list says 'Trains to Pasir Gudang pass here only if they run from JB Sentral..' with two. 'Plan for a halt here: invented' sits beside 'unverified' on other places, and I could not tell what either meant. 'The clinic is counting missed appointments. 0 days left' made me stop and reread it. The expiry dates were easy to miss, because 'The offer ends in 6 days' sat under a card I had not opened. What should change: say plainly what each label means, and fix the punctuation.

**People and story.** Aina, Encik Razak, Encik Ravi, Tok Minah and Kak Ros felt like real people. Tok Minah's line 'After the train I have to sit on somebody's wall' made me laugh and then worry for her. Belang the cat on the ticket counter was the best thing in the game, and I was sorry to decline him. Sixty Lorries gave Puan Chong three real choices, and I liked that she wanted to know where her boxes were, not a low price. But Forty Metres (Azman) and Four Days of Rice in Sabah ran out with no word afterwards, so I never learned what happened to them. What should change: let each person's story come back with a short result, even after the offer has expired, so the choice still counts.

**Fun.** The Night Shift problem was the highlight. Factory workers finish at 11 pm, I had three priced options, and two game years later the story said 'After 90 days the seats are filling.' That pay-off felt earned. Watching coloured trains move over the map at Fast speed was calm and satisfying. But the rhythm is uneven. I typed day 30, day 60, day 120 and day 200, and in between I missed a critical request and a builder choice. The Taman Daya halt sat waiting while the stories rolled on, so the choices that mattered most slipped past without a fight. More choices should feel like they matter, and fewer should slip away. What should change: make a time skip stop when a request or an offer arrives, and show the deadline on the Projects card.

*Would change first:* A line at the top of Requests saying which one runs out soonest and how many days are left, so I can choose which to answer first.

### 6. Marcus, 36, Factorio fan

Loves production chains. Goes straight for the Factory tab in Act 5.

**Looks 7 · Clear text 5 · Controls 6 · People and story 8 · Fun 6**

**Clear text.** Most of the Peninsula screens read cleanly. Lines like 'Cash lasts about 57 months' and the Governments panel with 'Relations: 50 of 100' are easy to follow. The factory is the weak spot: 'Learning speed 160%', 'Fee on each train 3.0%' and 'Work for one car, against a trained shop: overhaul workshop 160%' are numbers I had to guess at, and 'Halls in use last month: 0%' sits next to a RM559,000 account with no hint of how to make it pay. The countdown 'The offer ends in 0 days.' appeared on requests that were still open (Night Shift, School Run, Ice), so I could not tell when to act. Money forecasts swing between +RM1.27m and −RM1.93m a month with no reason given. Trim the factory text to the three things a new player needs, and fix the countdown.

**People and story.** This is the strongest part of the game. Tok Minah's 'Clinic Day' lays out the uphill 900 metres and the clinic's forty villages, and 'Belang, a cat' hiding in the lamp room made me laugh. Encik Razak's line 'The repair is good, boss. Something else is wrong.' carried through to the 'Third Time This Year' follow-up about rain and the culvert, which felt earned. The Gap in the Fence ended well with Puan Rohani saying she would speak for me at the halt hearing. Aina's Night Shift went badly when I picked the cheap vans, and the game said 'Aina is back on a borrowed motorbike.' I cared what happened to them. The weak point is that many of these people lapse unanswered, so their stories end on 'You did not answer in time' with no sign of who was let down.

**Fun.** The Kamunting workshop was the most satisfying thread. Proposing the site, watching the regulator step and the public display, offering a town hall and fair compensation to bring objections to 0%, then choosing Tukang Lembah as a local builder at RM47.8m felt like a real production chain being built. The People tab's 'Chance of formal objections: about 20%' dropping to 0% after my offers made the choice matter. The resident requests were the other fun part, since each option had a visible cost and a consequence later. What flattened it was the factory afterwards: nothing to build, no orders, and a loss every month, so the chain I had built had nothing to feed it. More orders or a starting contract would make the next stage worth waiting for.

*Would change first:* A short 'what do I do now' line for the factory, with its next three steps and what each one costs per month.

### 7. Nadia, 28, environmentalist

Cares about nature, communities and land claims in Sabah. Prefers renewing track to building new.

**Looks 7 · Clear text 6 · Controls 6 · People and story 8 · Fun 5**

**Clear text.** Most of the words were easy: Renewal, Step 2 of 4, the offers, and the request cards with their Help, Not now and Show the place buttons. The builder cards were easy to compare: RM15.5m, 264 days, 93 per cent on time, workmanship 95 of 100. The goods cards were harder. The line RM19.30 a tonne with result minus RM4.64m a year, greyed out, tells me the price is wrong but not what would make it right, and the greyed buttons do not say why. Act 3 still says Sabah comes next, from level 250, while I am at level 279. The track upkeep line said 4 per cent never inspected, and a year later 0 per cent, with no explanation. The tabs were easy to find.

**People and story.** The people are the best part. Aina's Night Shift, Encik Razak saying something else is wrong, Puan Rohani's forty children and Hafiz asking whether the children will take the short way all felt real. Cik Aida's cat Belang, Henry's rice for four days and Pak Ngah's goat made me laugh and care. But the people kept waiting. Several requests ran out with 'You did not answer in time', including the critical Water at Kampung Seri Lembah, and I was never told what that cost the village. Henry came back months later with 'a decision is waiting'. I wanted to be there for each one, and the game let them slip while I was watching the timetable.

**Fun.** The first year was satisfying when a request landed well: the footbridge build, Night Shift's 'it ended well', and Acting Stationmaster's 'Nobody mentions it' made me want to keep going. The renewal with three builders, cheap against reliable, was a real choice, and my pick of Payung Senja (93 per cent on time) felt like it counted. But Sabah's ridership stayed between about 880 and 970 riders a day against a goal of 4,000 for the whole time, so the main goal felt flat. Goods looked like a dead end, with every offer losing money. I kept pressing Next to see what would happen, but after the first year I was less pulled in. The map in the screenshots is calm and pleasant to look at.

*Would change first:* I would want each request to say what happens if I do nothing, with a date I can plan around, and to see a Sabah line grow visibly with each renewal.

### 8. Priya, 34, project manager

Runs many projects at once, checks stages, costs and dates.

**Looks 6 · Clear text 5 · Controls 6 · People and story 7 · Fun 5**

**Clear text.** The numbers are easy for a project manager to read. Cash, 'This month so far', 'Result' and 'Change in cash' sit where I look first, and 'Cash lasts about 26 months' was clear. The 'estimated' and 'invented' tags told me what to trust. The Story card is harder. 'Act 2: The Southern Network' lists seven steps, then '0 steps done; the act asks for 4, in any order.', then 'Services that call at a new southern stop count, and so do rapid buses and trams in Johor.' I could not tell which step was next. 'Go to Lines' opened a long page of studies with prices, and the words 'Months at the goal in a row: 0 of 3' hid behind a question mark. The sentences are fine, but there are too many of them in one card.

**People and story.** The people are the strongest part of this game. Aina's 'The train takes me to work. Then it goes to sleep before I finish.' gave me a job and a deadline. Tok Minah's 'After the train I have to sit on somebody's wall' made the clinic bench a real choice. Odu Suling's 'You will have to sell the ginger' made the luggage rule feel personal. Each request has a 'Why now, and who' block naming a person and their job. But the follow-ups were thin. 'Aina's whole line comes by train now' was nice, and then I heard nothing back from most of them. 'Four Days of Rice' ran out twice with nobody following up.

**Fun.** The early game had a real pull. The Lunar New Year and Hari Raya tables showed trips in the millions and people left behind in the thousands, and 'Money warning: cash runs out in about 5 months' made me want to act. Accepting the Night Shift request and seeing it finish after 90 days felt satisfying. But by early 2029 the Southern Network was still at 138 riders a day against a goal of 500, with no steps done. I never started the study the act asks for, so part of the stall is mine, though nothing pulled me toward it. Peninsula cash went from RM77m to RM50m in a year with little warning, which felt random rather than earned. My choices mattered most in the requests and least in the big numbers.

*Would change first:* Before anything else, a one-line 'Next step' under the act title that names the first unfinished step and the button that starts it, so I do not have to hunt through the Lines tab.

### 9. Raj, 27, chaos agent

Tries silly input: zero, huge numbers, impossible times, pressing everything twice.

**Looks 7 · Clear text 5 · Controls 6 · People and story 7 · Fun 5**

**Clear text.** The words are mostly plain, and the map and cards read at a glance. 'Encik Razak: Third Time This Year' tells me the problem in one line, and the Story panel is short, which I liked. But the figures come with tags I kept tripping on. 'Grant each month RM55.0m invented' and 'Riders a day once settled 73 estimated' sit in the same list as hard figures, so I had to ask which numbers to believe. 'Cash lasts about 42 months. With all the credit still open: 144' is clear and useful. The Requests card gives 'The offer ends in 78 days' but no hint of what waiting costs. Trim the tags to one note, and put each countdown beside its request. The refusal text 'This service no longer exists' for a request also made me stop and wonder what I had typed wrong.

**People and story.** The people are the best part. Puan Zaleha, Encik Ravi, Nur Imani, 14, Kak Som, Belang the cat, Pak Ngah Dollah with his goat, and Mei Ling with Encik Razak all feel specific and a bit funny. Encik Razak said 'The repair is good, boss. Something else is wrong.' and the game later printed 'The repair was sound. Something else is putting too much water through this culvert', after I had let his request expire. I did care. But I never talked to any of them. I only got to pick one of three buttons on a card, and most of them just went away. The School Run ending, 'Thirty-eight of the forty were on time all term. Nur Imani asks how old you must be to drive a train', made me want to see more of her.

**Fun.** The first two game years felt slow. I started the Pasir Gudang line, sent trains, and then mostly watched the date jump with 'day 330' and 'day 400'. The best moment was the School Run: I paid RM14,000 a month for a school bus that meets the train, and the ending note landed. That made the choice feel like it mattered. The Pasir Gudang feeder bus and the Sabah renewal offers gave me real choices too, with prices and builders to compare. But most requests timed out while I was reading the Finished list, so the clock felt more important than my decisions. The map is pleasant to drag around. Give me a reason to stop the clock and I would play longer.

*Would change first:* A request inbox that holds the offer until I answer, or at least stops the clock when a new one arrives. I kept missing people I wanted to help.

### 10. Tan, 47, gambler

Hard mode, borrows to the limit, takes every risk.

**Looks 7 · Clear text 5 · Controls 6 · People and story 7 · Fun 5**

**Clear text.** Most of the basics read well at first. Riders a day, cash this month, and buttons that show their cost, such as Hold a briefing: RM60,000 and Start the study: RM150,000, are plain. It gets hard in the Story panel. Lines such as Months at the goal in a row: 0 of 3 and Riders count when their trip starts or ends at Pasir Gudang, at a planned halt or at Tanjung Pelepas stack up under the goal bar. The hidden until ? texts make me hunt. The Look ahead forecast changed from +RM7.12m to -RM3.26m with no reason. I would cut the rule text to one line and show why the forecast changed.

**People and story.** The people are the best part. Encik Razak, Puan Rohani, Aina and Azman all come back in the story, and Puan Rohani later says she will speak for me at a halt hearing. Azman's line "Forty metres is a lot... It is nearly two carriages" stayed with me, and so did "The count: 43 children between 6:50 and 7:20". But many requests went unanswered. For Azman I chose "Give him paid leave", and the next text said "He says he does not need it. He goes." It reads as if my choice did not matter. Let the outcome show what the answer did.

**Fun.** The fun was in borrowing. I took RM300m on day one and cash went from RM120m to RM430m in a month, which is exactly what a gambler wants to see. The breakdowns and the Third Time This Year culvert story kept me reading. But the stakes stayed soft: the interest was RM1.22m in March 2027 and nothing else pushed back. Requests ran out before I saw them, and the Pasir Gudang line stayed at 38 to 90 riders for two years while the goal stayed at 500. I want a real risk, not just a number going up.

*Would change first:* A visible risk for the gambler: a loan should feel like it can break me, with a warning line or a bar showing how many months of cash are left before trouble.

### 11. Victor, 55, train spotter

Loves train types. Museum, buying, renting, restoring and rebuilding trains, fit checks.

**Looks 6 · Clear text 4 · Controls 6 · People and story 8 · Fun 5**

**Clear text.** The fit checks read well: \"Track gauge ✓ fits\", \"Couplers ! better changed, RM120,000\", \"Signals in the cab ! must change, RM300,000\". I could tell what to change and what it cost. The trouble is the bulk. Typing \"look trains\" printed about 150 lines, with \"(hidden until ? is pressed)\" notes between the builders, depots, managers and wagons, and \"look lines\" was cut at about 100. Terms like \"Trips each way a day\", \"Train type\" and \"Times, fares and carriages\" are clear, but \"Act 2\" steps and the header \"Southern Network 0 of 5,000 riders\" beside \"Riders yesterday 49,124\" needed two readings. Cut the hidden notes out of the first screen and say what a number means in one line.

**People and story.** The people are the best part. Aina wrote \"The train takes me to work. Then it goes to sleep before I finish.\" Encik Ravi: \"Forty of my pupils come by train. All forty are late, every day. I have stopped writing it\", and I read that with a lump in my throat. Mr Raj: \"They are kind men. I would like to be late on my own one day.\" Odu Suling: \"If one basket is allowed, which one do I leave with you?\" I did not answer most of them in time, and each expired one says \"You did not answer in time\" with nothing else. I want to hear what happened to Aina and the others, and I want the kind men who carry Mr Raj to get a thank-you.

**Fun.** The fleet side pulled me in: pick a builder, check each class against the gauge and the 25 kV wire, and see what restoring an old set costs (\"Restore for RM22.9m\", \"Restore for RM32.3m\"). The moment the Night Shift offer came up and I accepted it felt like a decision that mattered, and the Sabah projects on the screenshot show three builders with real offers to weigh. But the stretch from March to September 2027 was flat: days went by, the header number fell from 85,346 to 49,124 riders, and nothing I did seemed to change that. I wanted more choices that cost something in the middle of the run.

*Would change first:* Tell me what each train type in the catalog does for the line before I buy one, and let me sort the fleet by family and gauge so I can spot the fit problems at a glance.

### 12. Xavier, 42, project sceptic

Compares coach and railway in Act 3 and wants proof in the numbers.

**Looks 6 · Clear text 5 · Controls 5 · People and story 8 · Fun 5**

**Clear text.** The numbers are easy to read on the main screens. Money shows Cash RM62.0m, Loans owed RM0 and Credit limit RM424m, and the monthly Result line is plain. The Look ahead line says 'Running the railway, average month −RM1.04m', but This month so far shows Result +RM8.62m after 'Government grant +RM55.0m'. I cannot tell whether the average includes the grant, and that decides whether the railway runs at a loss. The Story step 'Bring a service to Port Dickson' with [Go to Lines] sends me to a list cut off at '… (cut)' before any Act 3 entry. Say what the average includes, and show the lost lines in full.

**People and story.** The people are the strongest part. Encik Ravi's 'The School Run' has a cost I can count: forty pupils late every day, and the card names Nur Imani, 14, and Kak Som, who has driven the school van for 22 years. Azman's 'Forty Metres' line stayed with me: 'It is nearly two carriages.' Each card has a picture and a 'Why now' paragraph. But the requests lapse before I can act. 'The Gap in the Fence', 'Clinic Day' and 'Sixty Lorries' all ended with 'ran out without an answer', and I never reached the Act 3 people at all.

**Fun.** The best moment was the Sabah renewal at Tanjung Aru to Papar, where three builders bid. Tukang Lembah asked RM14.6m for 358 days with 78% on-time deliveries, Jejak Besi Civil asked RM15.5m for 322 days at 80%, and Payung Senja Track asked RM17.7m for 278 days at 93%. That is a real trade-off, and I wanted to weigh it. Holiday peaks look like pressure: Hari Raya gave 1,066,940 trips and about 53,376 people found no place. Most of my two game years, though, were spent watching the timetable run itself. Act 3 never moved from 0 of 6, so the choices did not feel like they mattered.

*Would change first:* I would want to see the numbers behind each lost line before I commit a train to it: the riders, the cost of reopening, and what public support would pay.

### 13. Zul, 35, grumpy veteran

Played every tycoon game since 1990. Act 7, long play, looks for the point where it gets dull.

**Looks 6 · Clear text 5 · Controls 4 · People and story 7 · Fun 3**

**Clear text.** The headline numbers are easy to read: Cash, Riders yesterday, Former Glory network 31 of 60, Level. The words that stop me are the small ones. In the Story I read \"Serve two more stretches of the west coast .\" with a stray space before the full stop, and a bus note ends \"JB Sentral..\" with two full stops. The alerts say \"The request “Ice” ran out without an answer\", but no screen shows me the way to answer it. Money is clear: \"Bills are paid and there is room to plan\" tells me what I need to know. The Service panel for a line cuts off \"Times, fares and carriages\" at the bottom of the screen. Fix the request answers first; then the numbers can stay as they are.

**People and story.** The people are the best thing here, when the game lets them talk. Encik Ravi writes: \"Forty of my pupils come by train. All forty are late, every day. I have stopped writing it\", and I believed him at once. The builders have names and records: Pak Lah of Tukang Lembah, who delivers on time only 78% of the time, Wong Kar Yee of Jejak Besi Civil, and Rajeswari of Payung Senja, with 93% and workmanship 95 of 100. Puan Zaleha, my deputy, tells me what to do next in a plain voice. But once the requests run out unanswered, the people stop being people and become a list of expired alerts. Their stories need a way for me to act.

**Fun.** The first hour is satisfying. The map lights up, the Pasir Gudang line goes from 0 to 90 riders, and the builder offers in Sabah give me a real choice between a cheap local firm and a fast, well-built one. Then the game turns flat. I spent most of 2027 to 2029 advancing days and reading alerts about heavy rain, broken rails and Lunar New Year crowds that I could not stop. My choices seemed to matter only at the start, and the Story counter never moved from 0 of 8. Cash climbed to RM412m, and nothing I could buy changed the picture. It should be a game of trade-offs, and for me it became a clock.

*Would change first:* I would want the requests to be the heart of the game: a short choice I make, with a face and a reason, that I can answer on the spot, and a reward I can see.

### 14. Benny, 48, freight man

Goods only. Sarawak, terminals, contracts, prices against lorries.

**Looks 7 · Clear text 5 · Controls 6 · People and story 6 · Fun 4**

**Clear text.** Most words are plain: 'Sign the agreement', 'Propose this railway', 'Your own crew'. The numbers were the hard part. The Kuching to Serian study said 'Your part is about RM202m; the governments pay 85%'. After I proposed the line, the agreement page said 'You pay 20% of the price, about RM285m', and after the survey it said about RM290m. Nothing on the study screen warned me the split was a guess. The goods table lists '237,587 t a year' for both railway options but never gives a rail price per tonne, so I could not set it against Serian Stone's RM22.36 a tonne by lorry. Keep the same share figure from study to agreement, and show a rail rate per tonne next to the lorry figure.

**People and story.** Aina, Puan Selvi, Encik Ravi and Sita Gurung were the people I cared about, and the game gave them real stakes. Aina's factory shift had no train home. Encik Ravi said 'Forty of my pupils come by train. All forty are late, every day.' Puan Selvi's technician retires in eighteen months. I accepted Night Shift and The School Run, but The Last One Who Knows and Third Time This Year ran out while I was busy. Sita Gurung, who leads the welders, has a line I liked: 'Saves for a house for the family 9 of 18 good months'. The builders are mostly numbers, though. Mr Lim asks 'whether you also carry goods', which is my whole job, and the game gave me no goods line to answer him with.

**Fun.** The moment I liked was signing the Kuching to Serian agreement in August 2027 and watching the ground survey find peat, which did move the bill. The Night Shift choice gave three real prices, RM58,000, RM21,000 or RM4,000 a month, and that felt like a decision. But for a goods man the first two years were flat. Sarawak's account rose by the same RM600,000 every month whatever I did, goods sat at 0 of 45,000 tonnes, and the Samalaju metal, Niah palm oil and Serian stone all still said 'No railway joins these places yet' in March 2029. I stayed curious, but nothing pulled me to carry the first tonne. Show a first goods train earlier in the act, even a small one.

*Would change first:* A freight comparison screen: for each customer, the rail price per tonne against the lorry price, so I can judge a line on one page.

### 15. Carmen, 37, transport planner

City routes, land around stations, last-mile options, who can reach a train.

**Looks 7 · Clear text 5 · Controls 6 · People and story 7 · Fun 4**

**Clear text.** Most words were plain. In the Money tab, 'Running trains', 'Track and wires' and 'Head office' made sense to me at once, and the accounts for September 2028 (Result -RM1.15m) were easy to read. Harder was 'Long-distance trains at long holidays: Normal timetable' with the three rush options. Each says what it costs, but 'More trains are late' does not say how late, or what happens to my riders. Upkeep and the grant chance say 'invented' and 'estimated', which is useful, but the tags are small and crowded next to the figures. The Story panel repeats 'the goal is 5,000' and 'riders yesterday' in several places. Change: give the rush options a number of minutes late, and state one clear next step for each act.

**People and story.** Aina, the machine operator, and Puan Rohani, the headteacher, came through in their own words: 'The train takes me to work. Then it goes to sleep before I finish' and 'Forty children use that gap every morning.' The Gap request gave a real count: '43 children between 6:50 and 7:20, and about 30 people through the day, one of them in a wheelchair who goes the long way round.' That is the detail I want as a planner. Kumar on the radio, with 'A baby called Alya', made me care. But I lost most of them: over 21 months about 27 requests expired with 'You did not answer in time', so the people I was meant to serve lost their turn while I advanced the clock. Change: hold each request until answered, or show its deadline in days on the card.

**Fun.** The best moment was the first big jump in riders after Lunar New Year: 'Riders yesterday 86,961' on 2 Jan 2027 and 757,835 trips for the busy period. The Gap bridge choice (RM1.8m footbridge with ramps, RM0.3m guarded crossing, RM40,000 school bus) felt like a real trade-off. The JB Sentral plan was the most useful screen for me: 'Walk between two trains 4.0 min' and 'Step-free route not to every platform' is exactly what I would check. But the middle of the game was flat. Days passed, alerts scrolled by, and the offers I wanted to act on were gone before I could answer. The Mersing coach finished in May 2027, and after that nothing I did moved the Southern Network off 0 of 5,000 riders. Change: give each finished project a visible next step, and let requests wait for me.

*Would change first:* A request queue that holds unanswered offers until I am ready, with the days left shown on each card.

### 16. Danish, 16, achievement hunter

Wants levels quickly. Studies XP, the skill tree and unlocks.

**Looks 6 · Clear text 5 · Controls 6 · People and story 7 · Fun 6**

**Clear text.** The short labels are easy to read: Services, Projects, Money and Skills are clear and the buttons say what they do. The numbers are harder. The money screen can say 'Credit limit RM400m' and 'Loans owed RM0' while the header shows cash at -RM5.33m and the alert says 'The account is overdrawn. Borrow, cut costs or raise fares.' I could not tell whether I was really out of credit. The Story card says 'The offer ends in 8 days' but never says what happens if I ignore it, and two requests are both called 'Night Shift'. The line 'Riders a day once settled 66 estimated' also needs a clearer meaning. In the screenshots the request cards are large illustrated blocks that push the rest of the Story panel below the fold, which makes the text-heavy panel harder to scan.

**People and story.** The people are the best part. Encik Ravi's 'All forty are late, every day. I have stopped writing it' and Puan Selvi's 'I can teach the boy' felt like real people with real problems, and the screenshot of the three figures on the request card gives them faces. Daniel, 19, who applied twice and was turned down, shows up later as the person Puan Selvi trains, and I cared what happened to him. Makcik Yah's line 'We are not angry with you. We only thought you should know what cheap is made of' made me want to answer it. But the requests I did not answer in time just disappear with no word from them, so they feel like they were never there. The officials are mostly names with a line of text, and I did not get a sense of their voices.

**Fun.** The best moment was watching the level counter jump: level 3 at the end of February 2027, level 5 by April, level 12 by May 2027 and level 19 by October 2028. Each step gave me a skill point to spend and a new unlock, so I always had something to aim at. Turnround drill and Drain clearing were fun to pick. The flat part is the Pasir Gudang line itself. For most of the first two years it stayed in the 60s to 90s of 500 riders, and the feeder bus gave me its step the moment I built it, without any change in the number that the story is about. That took the satisfaction out of the one goal that the whole first act is built around. My choices on requests did not seem to change the map much, which made the decisions feel less important than the level bar.

*Would change first:* A score panel that shows my XP gain for each request and project, so I can chase the best ones instead of guessing.

### 17. Fikri, 32, colour-blind gamer

Looks at whether states are shown by words and signs or by colour only.

**Looks 6 · Clear text 5 · Controls 6 · People and story 8 · Fun 6**

**Clear text.** Most text is easy to follow: 'Paused', 'Finished', 'Running' and 'Result' are plain words, and the alerts carry the words [warning] and [critical] so I did not rely on colour there. The trouble is volume. The service screen runs to about forty lines with 'invented' and 'estimated' tags after almost every figure, and the 'Public support' section says 'loses RM248,382 a month, about RM100.75 for each rider' in one long sentence. The Paused status has a green tick beside it, which reads as good news. The Help button on requests refused me with 'This service no longer exists' when I tried to accept an open request. Plain labels with a short sentence for each number would help most.

**People and story.** The people are the best part. Puan Zaleha, the deputy, gives the next step in a sentence, and the requests have real names and reasons: Encik Razak says 'We fixed it. Then we fixed it again', Kak Ros offers bananas to a platform full of hungry people, and Mei Ling is the young engineer the culvert story depends on. The 'Why now, and who' cards make me care who lives near the line. Then they expire in days with 'You did not answer in time', and nobody I cared about gets an answer. I wanted the Platform in the Grass and the goat back. Could the offers last longer, or wait for the player to be ready?

**Fun.** Restarting the Pasir Gudang line and watching the ridership bar move from 0 to 90 of 500 was satisfying in a slow way, and the feeder bus being timed to the trains gave a clear first win ('Run a feeder bus timed to the trains', ticked off). Year-end and Lunar New Year rushes gave a sense of a busy network, with trips and people left behind counted in the alerts. But the choices felt flat after the first hour: the timetable buttons are three ready-made options, the money screen is mostly a list of folded sections, and the big events came as text alerts. The map is pleasant to look at, and a broken rail near Pasir Gudang or a power failure at Gemas made the network feel real. I would like my choices to matter more than the wait for the next event.

*Would change first:* A plain line on the map saying which colour is which service type, with a dashed pattern as well as colour, visible without opening a folded key.

### 18. Hafiz, 29, ruthless boss

Highest fares, lowest upkeep, skips checks, closes weak lines. Should have consequences.

**Looks 6 · Clear text 6 · Controls 6 · People and story 8 · Fun 5**

**Clear text.** The words are mostly plain and the numbers have their units. The Story card's deputy quote, 'What I would do next: Run a feeder bus timed to the trains .', has a stray space before the full stop, and the Taman Abad line says 'pass here only if they run from JB Sentral..' with a double full stop. The money screen's 'Look ahead' line 'Cash is not falling.' is clear. The Dear oil text, 'One answer, or none. Before it starts, an answer costs 30% less,' is harder to follow. The ticket option 'One ticket and a promise' price changed from RM5.40m to RM900,000 after I bought option 1, and nothing explains why. Abbreviations like 'estimated' and 'invented' next to the numbers help me trust them.

**People and story.** The people are the best part of this game. Encik Ravi's school run came back with 'Thirty-eight of the forty were on time all term. Nur Imani asks how old you must be to drive a train,' and Puan Selvi's lines about teaching the boy pay off as 'Any technician can now fix the common faults.' I did not answer most of the other requests, and they ran out with 'You did not answer in time.' That line felt cold, but it is the right outcome for a ruthless boss. The requests read like real people: Aina, the machine operator, and Makcik Yah, speaking for forty cleaners, both have stakes that feel clear. I wanted more of their follow-up, not just a footer.

**Fun.** The first two years had a pleasant rhythm: the Pasir Gudang line grew from 6 riders to about 120, the feeder bus went in, and the story steps ticked over. The tension disappeared once the cash stopped mattering. From 2028 I was just pressing 'day 90' and reading breakdown lines, and my choices felt like they did little, because a neglected track and a missing spare train cost me nothing I could see. The Sabah project screen with three builders' offers (RM14.6m, RM15.5m, RM17.7m, each with a different delivery record) was the most interesting decision on the screen, and I liked it. More of that kind of choice, with real money at stake, would keep me playing.

*Would change first:* A plain 'requests waiting' count in the header, so I can see which offers are about to run out without scrolling the story panel.

### 19. Jamal, 26, idler

Does nothing for years and sees what the game does by itself.

**Looks 6 · Clear text 5 · Controls 7 · People and story 7 · Fun 4**

**Clear text.** Most labels read plainly: 'Trains needed', 'On time last month', 'Riders a day now' and 'Cash is not falling' were easy to understand. The hard one is on the Public support panel, 'loses RM603,526 a month, about RM205.25 for each rider' at 95 riders, against 'RM1,081 for each rider' when there were 36. The per-rider figure does not divide by riders. 'Riders a day once settled' sits beside 'Riders a day now' without saying how they differ. Many numbers end with small grey 'estimated' or 'invented' tags that I only saw after pressing '?'. Change: name the divisor for the per-rider figure, and put a short meaning next to 'once settled'.

**People and story.** The people felt real. Aina's night-shift request became three priced choices, and two years later the follow-up said 'Aina's whole line comes by train now'. Puan Rohani's 'Forty children use that gap every morning' came back as 'Six months on, nobody crosses the track on foot', which made my guard-crossing choice matter. Pak Ngah's grass line and the goat stayed with me, and Azman's forty metres made me pick a roster option. But the requests I let lapse just became 'You did not answer in time', with no line about who waited or what happened to them. Change: send a short follow-up to the person when a request lapses, and show it in the Finished list.

**Fun.** The first hour was satisfying: restarting the Pasir Gudang line, setting a 30-minute timetable, then watching the Lunar New Year busy days and the 'Step done' messages tick off the Story list. Choices mattered in small ways, such as a guarded crossing against a footbridge. The Sabah renewal offers were a real decision, with three builders, different deadlines and workmanship scores. But by 2028 the line sat around 100 riders while costing about RM600,000 a month, and nothing I did moved that number. The map is pleasant to watch. What would pull me on is a visible reason the line grows, and a small win between requests, such as a halt study that finishes within a few months instead of sitting in a list.

*Would change first:* A short panel on the Pasir Gudang line that says why it is small: which halt is missing, how many riders it would add, and how long it takes to open.

### 20. Kelly, 33, map lover

Looks up places, stations and lines, checks names, distances and populations.

**Looks 7 · Clear text 5 · Controls 6 · People and story 7 · Fun 6**

**Clear text.** The Story text is mostly easy to follow. Puan Zaleha's line 'What I would do next: Finish a study for one of the southern lines' tells me where to go, and 'Batu Pahat, Pontian and Mersing have no station' is plain. The Lines tab reads well too: 'Cross-Johor 0 of 5 open', 'Kluang – Batu Pahat Act 2 Not studied yet', and 'Start a study: RM2.50m, 120 days'. But the Story counter reads '1 steps done; the act asks for 4', which is wrong grammar. Taman Abad's note ends '..', with two full stops. Many panels are folded and the hints are 'hidden until ? is pressed', so a new player sees bare words like 'estimated' and 'invented' with no reason. The change: fix the plural, fix the stop, and show the short hint without needing to press '?'.

**People and story.** The people are the best part of this game. Mr Raj's 'Eleven Steps' card says 'They are kind men. I would like to be late on my own one day', and the lift at Sungai Buloh has been 'out of service until further notice' for 14 months. Puan Chong in 'Sixty Lorries' says 'The railway lost four of my boxes in 1998. I still have the letter saying they would look', and I cared where her boxes were. Encik Razak's 'The repair is good, boss. Something else is wrong' made me want to follow the culvert. But I missed most of them. About twenty-five requests ran out with 'You did not answer in time', and I never heard from Odu Suling or Puan Selvi again. The change: when a request runs out, show the person's follow-up once, so they keep their story.

**Fun.** The map is the fun. Watching the Peninsula trains move over the real OpenStreetMap base, with the Pasir Gudang and East Coast lines drawn in colour, made me want to zoom in and look. The first two years had a good rhythm: a breakdown, a holiday rush, a level up. Choosing a study for the Kluang to Batu Pahat line felt like a real choice, because the cost and time are listed, RM2.50m and 120 days, and the line's '57.6 km' and 'Residents in the way 3,100' let me compare. The JB Sentral 3D plan is the best screen, and 'Weakest point: the walk round from the far side of the track' gave me a reason to want a footbridge. Less fun: the Act 2 steps barely moved, so the wait felt long, and after the first year I stopped feeling my choices changed much.

*Would change first:* Click a request's place and have the map highlight that station and its nearest line, so I can see what I am choosing from the map.

### 21. Nizam, 46, energy man

Electricity: wires, feeding points, solar roofs, batteries, electric against diesel trains.

**Looks 7 · Clear text 5 · Controls 6 · People and story 7 · Fun 6**

**Clear text.** The Story tab gives me a clear next step: 'What I would do next: Finish a study for one of the southern lines.' The steps list is plain, and the header figures are easy to read at a glance. The money screen is harder. The line 'Cash this month RM0' on 1 June sat under a cash figure that had dropped from RM115m to RM55.3m, and nothing on the page says where the difference went. Money numbers carry 'estimated' and 'invented' tags after almost every figure, and the hidden text needs a question mark to open. The Goods options say 'greyed out' without saying why. Please say in one line why a button is greyed out, and show the grant and month-end costs as separate lines so the cash figure makes sense.

**People and story.** The people are the best part. Puan Rohani's 'Forty children use that gap every morning' came with a count of 43 children and a wheelchair user who goes the long way round, and that made me pick the guarded crossing. Encik Ravi's 'Forty of my pupils come by train. All forty are late, every day' gave a real place, Jalan Templer, and a real school van driver, Kak Som, with 22 years behind the wheel. Mr Raj's 'I would like to be late on my own one day' is a line I remember. The Night Shift story ended with Aina's whole line coming by train. What lets the people down is the follow-up: after I said yes, the consequences came back as one-line alerts such as 'it ended well', and I never heard what happened to Puan Rohani's children or to Kak Som.

**Fun.** Accepting Night Shift and watching the late train fill with factory workers over 90 days was satisfying, and the alert 'After 90 days the seats are filling. Aina's whole line comes by train now' pulled me on. The Gap in the Fence choice felt real: three options with prices and a clear trade-off between a footbridge that takes nine months and a cheaper guarded crossing. The hard part is the rhythm. Between requests I mostly watched numbers, and the offers expire while I read. I wanted more reasons to come back to the same people. The map is pleasant to look at, but I did not feel it changed much between requests.

*Would change first:* I would want the railway to feel like it belongs to the people on the line, so the request pages should let me see what the town got after I said yes, a short follow-up that says the school van is now running or the crossing keeper still stands at the gate.

### 22. Olivia, 20, exchange student

Plays in simple English, stops at every hard word or jargon.

**Looks 7 · Clear text 4 · Controls 6 · People and story 8 · Fun 6**

**Clear text.** Some words were hard for me. On the Story tab I saw "feeder bus timed to the trains", "upkeep", "ridership" and "access score", and I had to stop at each one. In the Trains tab, "track gauge", "couplers" and "25 kV wire" were new to me, so I just pressed on without knowing what they mean. The numbers are easy to read, like "Cash RM78.6m" and "Riders yesterday 89,722". The Requests cards were clear, because they say "Help" or "Not now" with a short sentence. What should change: put a plain line under each jargon word, for example "feeder bus: a bus that waits for the train". Also say in the alert what the request is about, not only its name.

**People and story.** The people felt real to me. Tok Minah said "After the train I have to sit on somebody's wall", and Mr Raj wrote "I would like to be late on my own one day", which made me laugh and also feel sad. Doctor Leong said the helicopter "is sorry", and I liked that. Puan Chong's letter from 1998 came back in a Clinic Day outcome: "She frames the letter from 1998 and hangs it in your goods office." I cared what happened to them. The problem is that many requests "ran out without an answer", and I never got to help Pak Ngah or Azman in time. What should change: give a little more time to answer, and show the person's name on the alert.

**Fun.** It was fun at the start to watch the trains on the map and read the Story. The Clinic Day and Horn choices made me think. The horn one hurt: "A boy on a bicycle did not hear the train. It missed him." That was a real moment for me. But the money side went flat. Peninsula cash fell from RM120m to about RM46m, and most services showed red numbers in the Report, and I had no clear idea what to do about it. My choices did matter in the people stories, though, and that pulls me on to see what happens next. What should change: show one clear goal for each act, so I know what to do next week.

*Would change first:* A short sentence under each choice that says what happens in plain words, with the cost and one example, so I do not have to guess.

### 23. Teck, 30, optimiser

Wants to win Act 6 as fast as possible.

**Looks 7 · Clear text 5 · Controls 7 · People and story 8 · Fun 5**

**Clear text.** Most of the words are easy. 'What I would do next' and 'Show me' are clear, and the Sarawak Act 6 step list is short and useful. Some texts are not. 'REFUSED: This service no longer exists.' is wrong for a request that had only run out, and 'Meet their wish, or do more to earn their trust' does not say what the wish is. The Sarawak money page says 'Sound' yet gives a grant chance of 'about 24%' with no reason. The rule text says the chance falls when the region is short of money, which it is not. Show the cause next to each number, name the wish, and say when an offer has lapsed.

**People and story.** The people are the best part. Aina says 'The train takes me to work. Then it goes to sleep before I finish.' Cik Aida's cat Belang made me laugh, and 'He is on the counter again. Nobody mentions it.' was a good closing line. Encik Razak's 'The repair is good, boss. Something else is wrong.' feels real. Farah, 'I have added it eleven times,' stayed with me. Many requests expired while I was focused on Sarawak, and I did not feel guilty, because the optimiser in me wanted speed. The people still feel alive and I would care what happens to them.

**Fun.** The start is good: the intro is calm, Puan Zaleha's welcome sets the tone, and the first alerts come quickly. Sarawak opens at level 500 with a clear 6-step goal, and the study, agreement and survey steps give small wins. The fun drops in the long waits. A study takes 84 days, a grant 154, and the environment report 103, so for an optimiser the choices matter less than the calendar. The Sarawak deal screen with its percentages was the most satisfying moment, because I could see which choice each government would sign. The Peninsula holiday peaks and breakdown alerts gave a sense of a busy network, but they did not change my plan. I want faster ways to shorten the waits.

*Would change first:* A plain list in the Story tab of what I need to do next to get Sarawak's first tonne moving, with the days each step takes, so I can plan the fastest route to 45,000 tonnes.

### 24. Vivian, 36, tourist

Wants the cableway, mountain line and scenic places in Sabah.

**Looks 6 · Clear text 5 · Controls 6 · People and story 7 · Fun 6**

**Clear text.** Most words were easy for me. The line 'Trains cannot climb like cars, so much of this line is in tunnels or on bridges' made the Crocker Range line clear at once. What was hard was the tags. 'estimated', 'invented' and 'sourced' sit beside almost every number, and 'Your part is about RM257m; the governments pay 79%' needed two readings before I understood what I would pay. Two government leaders share the name 'Teja Lembayung', which confused me. The refusal 'REFUSED: It is too late for that at this stage' did not say which stage had passed. Shorter tags, and a clear reason for each refusal, would help a lot.

**People and story.** The people felt alive. Tok Minah said 'After the train I have to sit on somebody's wall. He is kind about it, but it is his wall,' and I cared what happened to her clinic trip. Odu Suling wrote 'You will have to sell the ginger,' which made me laugh. The Kaamatan line that 4,965 people found no place on a train made me feel the demand was real. But I missed many of them because the requests ran out while I was busy with projects, and Puan Chong's tile lorry story ended with 'You did not answer in time' and nothing else.

**Fun.** The best moment was the Sabah timetable change. After I set the Tanjung Aru to Beaufort line to a 30-minute timetable with public support, the riders went from about 880 to nearly 3,000 a day, and the progress bar moved. The Crocker Range line, with its tunnels and long bridges, pulled me in as a tourist. But long stretches felt flat: the renewal sat waiting for a builder choice, and when the project card showed 'Work has stopped' nothing I did could move it, only a foundations choice. There is no scenic or visitor lever at all, so the mountain line felt like a cost, not a trip. Choices mattered, but the waiting did not feel like play.

*Would change first:* Show me what a train over the Crocker Range would carry, and what visitors would ride it for, before I spend money on the tunnels.

### 25. Wan, 49, bank manager

Loans, interest, grants, rescue by the ministry, bankruptcy.

**Looks 7 · Clear text 5 · Controls 6 · People and story 7 · Fun 6**

**Clear text.** As Wan, I read the Money tab first. The top block is plain: Cash, Loans owed, Credit limit and Grant each month. "Cash lasts about 64 months" under Look ahead is the kind of line I want. The monthly accounts are clear too, with Running trains, Result and Change in cash in a column. But the numbers carry too many labels. "Cash lasts about 46 months. With all the credit still open: 226. estimated" makes me read twice. The Dear oil card says "One answer, or none. Before it starts, an answer costs 30% less." I could not tell what an answer is or what it gives in riders or ringgit. The Story card lines run long, such as "Riders count when their trip starts or ends at Pasir Gudang, at a planned halt or at Tanjung Pelepas." Shorter sentences, and one number per line, would help.

**People and story.** The people were the strongest part for me. Aina and Mr Lim's Night Shift ended well, and the reply "Aina's whole line comes by train now" felt earned. Encik Razak's line "We fixed it. Then we fixed it again. The repair is good, boss. Something else is wrong." made me stop and think. Tok Minah's "After the train I have to sit on somebody's wall" was sharp and sad. Against that, Azman's Forty Metres ended with "Azman resigned in March", and I never saw the choice that led there. Several requests simply ran out while I jumped time, so people I never heard from were lost. I would want a short note when a request expires, so I know who I let down.

**Fun.** The best moments were small wins. The Pasir Gudang line came back from 6 people a day to about 69 riders once the trains ran, and the feeder bus step ticked off as "Run a feeder bus timed to the trains (Finished)". Night Shift paying off after 90 days felt good. The feeder bus card, with its "Expected: 21 to 36 more train riders a day", gave me a clear choice with a price. But long stretches of "day 120" were flat. The Pasir Gudang line sat at 108 of 500 riders after two years, and my decisions felt like they barely moved the one number the Story kept pointing to. The Third Time This Year card stopped me from feeling any progress at all. The on-screen text is readable, but I was not pulled forward by it.

*Would change first:* A month-by-month cash history on the Money tab, with the largest outflows named, so I can see why cash moves before I decide anything.

### 26. Xin Yi, 18, anime fan

Wants characters with faces and personality. Judges how alive the world feels.

**Looks 7 · Clear text 5 · Controls 6 · People and story 8 · Fun 6**

**Clear text.** The first screen was easy: 'Welcome, boss. Nobody else wanted this railway. The line to Pasir Gudang carries six people a day. Let us bring it back.' I got that at once. The words that tripped me were the tags. Almost every number carries a label such as 'invented', 'estimated' or 'sourced'. On the Services screen the same service says 'Trips each way a day sourced' before I changed it and 'invented' after. The bus line says 'Expected: 32 to 55 more train riders a day estimated', and I read that sentence twice. 'Halt at Taman Daya Step 7 of 9: offers from builders' was clear, and 'Lunar New Year: the busy days begin in 14 days' was clear too. The tags need a single plain word, or a '?' button that explains them, the way the game already hides some text.

**People and story.** This is the part I liked best. Aina's night shift request said 'The train takes me to work. Then it goes to sleep before I finish.' Encik Razak wrote 'We fixed it. Then we fixed it again. The repair is good, boss.' I wanted to find the cause. Cik Aida's cat Belang is asleep on the ticket counter, and I chose to find him a home. Tok Minah has to sit on somebody's wall after the train, and Mei Yee's grandfather is stuck on page forty. They have faces and real quotes. Then the requests I skipped turned into 'You did not answer in time' with nothing else, and I never learned what happened to Aina. What should change is a short outcome line for every person, answered or not, so the people feel alive after I move on.

**Fun.** The first two years had real moments. The Pasir Gudang line went from six passengers to '90 of 500 riders', the feeder bus route promised '32 to 55 more train riders a day', and the Lunar New Year rush ended with '745,239 trips'. Those numbers made me want to see the next holiday. The loop turned into waiting, though. The halt study sat at 'Step 5 of 9: land approval and compensation 70 days left' and the line stayed near 70 riders, so my choices stopped feeling important. When I jumped with 'day 200' and 'day 365', requests came and went, and a critical 'Four Days of Rice' expired before I could look. Let the big jumps stop for critical requests, and let a halt or a line pay back sooner so I want to keep playing.

*Would change first:* I want the people to come back: a short note when a halt opens and Aina's shift finally has a train home, so the requests feel like they changed something.

### 27. Adam, 34, contrarian

Refuses every request, cancels every promise, does the opposite of what the game suggests.

**Looks 7 · Clear text 5 · Controls 6 · People and story 6 · Fun 4**

**Clear text.** Most numbers were easy to read on the Money and Services tabs: 'Cash RM151m', 'Result +RM53.4m', 'Trips each way a day' and the stop lists are plain. The words got in the way. Almost every control or value carries a tag: 'Trips each way a day invented ‹trips=2›', 'Riders a day now 10 estimated', 'Plan for a halt here: unverified', and folded lines like 'Chance of success now: about 69% invented'. I could not tell which figures were real and which were guessed, and a player who refuses everything needs to know what he is refusing. The Story panel stacks a progress list, a folded 'What is happening' block and a Requests card in one column, so the single thing to do sits under three other blocks. Remove the tags from controls, say once what they mean, and put the next action first.

**People and story.** The people were the strongest part for me, even though I turned down the ones I could. Encik Razak, who has run the track gang for 30 years, wrote 'Something else is wrong', and I refused him on 23 March 2027. Azman's 'Forty metres is a lot. I tell myself that.' and Tok Minah, 71, who 'has to sit on somebody's wall' after the train, are short and dry in a way I liked. They also do not forget. The Kemubu culvert washed out again in November 2028, and the alert said 'Something else is putting too much water through this culvert.' Nothing on screen tells me that my refusal and that culvert are linked. The people feel alive, but the consequences of saying no feel like a lecture rather than a result. Let the alert name the person again, so I know who paid.

**Fun.** Not much pulled me on, and I was refusing most of it. The first hour is a checklist: restart Pasir Gudang, then wait. The line showed 'Riders a day now 0', then 'Riders a day once settled 10', and the header badge 'Pasir Gudang line 9 of 500 riders' hardly moved for two years. Declining every request was easy and changed little on the map, so my choices felt flat. The ready-made timetable buttons ('Every 60 minutes') did the thinking for me in one click. The best moment was the top bar in January 2027: 'Peninsula cash RM120m' climbing as the grant arrived with no effort from me. The map itself is calm and pleasant to look at. I would like a refusal to cost something visible on that map, so that saying no feels like a decision.

*Would change first:* I want to see what my refusals did to the people, not just a 'You did not answer in time' line.

### 28. Bella, 29, event planner

Holidays, extra trains, events, haze, cup final and other answers.

**Looks 7 · Clear text 5 · Controls 6 · People and story 7 · Fun 5**

**Clear text.** Most of the text is easy to follow. 'Riders yesterday 50,462' and 'Cash this month +RM26.3m' sit at the top, and 'Run at least 6 trips each way for 30 days' is plain. The timetable buttons are not. 'Every 60 minutes' says nothing about how many trains it adds, and I only learned it was 17 each way when I opened the service panel. The 'Public support' box says 'loses RM918,699 a month, about RM312.05 for each rider' but not why I should agree. Words such as 'invented', 'estimated' and 'sourced' sit next to numbers, and I could not tell what they meant for me. Where a card says 'The offer ends in 0 days' and still shows Help and Not now, I did not know whether to trust it. A plain line such as 'This is a guess' would help a lot.

**People and story.** The people feel real. Aina's 'The train takes me to work. Then it goes to sleep before I finish' made me care about the night shift, and Puan Rohani's 'Forty children use that gap every morning' felt urgent. Tok Minah's 'After the train I have to sit on somebody's wall' is funny and sad, and Odu Suling and her ginger made me laugh. Later, 'Night Shift: it ended well' and 'Mr Lim asks whether you also carry goods' showed that choices come back. But the critical ones just ran out. 'Water at Kampung Seri Lembah' and 'Coach Three, 38 Degrees' went by, and I never saw who was asking. I wanted to answer them, and that is the part that stung.

**Fun.** The best moments were the three-choice requests, such as 'The Horn at 5:40' where 'The horn stays: it saves lives' was a real decision, and 'Sixty Lorries', where the cheap option means losing money on every box. Picking felt good, and the results came back later: 'Market Day: The carriages are tidy and half empty on market days' and 'Third Time This Year: The larger culvert is in.' The busy holiday days with people left behind created pressure. But the core loop went flat for me. After two game years the Pasir Gudang line still sat at 97 to 102 riders against 500, I had only two of six steps done, and trains kept breaking down with 'no spare is free'. I had little to do about that, so I stopped feeling that my choices mattered.

*Would change first:* A short line under each timetable choice that says how many trains it adds and what it costs each month, so I can decide myself.

### 29. Fatimah, 31, Malay speaker

Switches to Bahasa Melayu in the Menu and judges the Malay text and the layout.

**Looks 7 · Clear text 6 · Controls 5 · People and story 5 · Fun 5**

**Clear text.** The Malay text reads naturally to me. "Babak 1: Enam Penumpang", "Tunjukkan", "Kini 0 penumpang sehari di laluan ini. Sasaran ialah 500." and "Tiada permintaan buat masa ini." are plain and correct. "Jeda", "Laju" and "Peristiwa berikut" are clear for the clock controls. "Tunai bulan ini" and "Penumpang semalam" are good labels. The day abbreviations "Isn" and "Kha" look right to me. Numbers such as RM150,000 and 13,890 orang dalam 1 km are easy to read. The one weak spot is the header: the second Menu button wraps onto its own line, so the top looks unfinished in Malay. Please fix that wrap and keep the labels as they are.

**People and story.** Puan Zaleha is warm and clear: "Welcome, boss. Nobody else wanted this railway," and "Langkah saya seterusnya: Jalankan semula tren penumpang ke Pasir Gudang" both sound like a real deputy. Her face is small in the Malay view but easy to see in the English one. I did not meet any residents, builders or passengers in my short run, so I cannot judge how alive they feel. The story has not yet given me a reason to care about specific people.

**Fun.** The map is pleasant to look at. The coloured train lines run down the peninsula from Padang Besar to Johor Bahru, and the trains move along them when the clock runs. Watching the lines glow and the cash tick up (Tunai Semenanjung from RM151 juta to RM157 juta) is satisfying in a quiet way. The Projek panel shows two halt sites with a study cost of RM150,000 and a clear "Mulakan kajian" button, which gives me something to aim for. Still, with zero riders on the Pasir Gudang line for the stretch I watched, nothing pulled me to act, and I did not feel my choices mattered yet.

*Would change first:* Put the Pasir Gudang line's daily riders in the header with a small arrow so I see at once whether my choice helped.

### 30. Hana, 22, 3D fan

Opens station plans, turns and zooms them, changes speeds, looks at the map and trains.

**Looks 7 · Clear text 5 · Controls 4 · People and story 6 · Fun 5**

**Clear text.** The words on the Story card are simple and warm: \"Run passenger trains to Pasir Gudang again\" with a Show me button, and the deputy says \"Welcome, boss\". What is hard to read is the top bar. Riders yesterday 63,547 sits beside Pasir Gudang line 0 of 500 riders, and the Story panel says 0 riders a day on the line now. I could not tell which number I am judged on. Cash moved from RM120m to RM140m with no trains of mine running, and that also confused me. The halt project card is clearer: Makcik Jamilah says \"Nobody has asked us yet\", with Skip the talks and a note about what it saves. The circled approximation badges at JB Sentral have no legend. Shorter labels in the top bar would help most.

**People and story.** The people feel real. Puan Zaleha, the deputy, speaks in first person and says \"Nobody else wanted this railway\". At Taman Daya the halt project brings in Makcik Jamilah for families living on railway land, who says \"Nobody has asked us yet\", and I could see what each group thinks and what I could offer them before I chose. On the Sabah story card Puan Rohani appears in a village scene with The Gap in the Fence, and her face shows worry. The JB Sentral station has small figures walking across the tracks. I did want to know what Makcik Jamilah would answer after the talks, which I did not reach.

**Fun.** The 3D station view is the most fun thing I touched. I could turn and zoom the JB Sentral plan, see the footbridge marked with an orange alert, and read the weakest point, \"the walk round from the far side of the track\". The option list of motorcycle parking for RM3.50m up to a bus bay for RM600,000 gives a real choice. The halt study with its 45 days left and the Skip the talks shortcut gave me a small decision to make. The map of Malaysia with coloured trains moving in Fast mode is pleasant to watch. But I did not feel any reward yet, because the Pasir Gudang line stayed at zero for the whole session, so the choices I made did not feel like they counted.

*Would change first:* I would want to see my first train run on the map straight away, with its riders counted as they board, instead of waiting in the Story tab.
