# Approvals: how it works in life, and what the game does

Researched on 24 December 2026. This is background for a game, not legal advice.

**How far to trust it.** The computer this game was built on cannot reach most of the websites that hold the laws and
government pages. Nearly everything here comes from the summaries that a web search returned, so no Act was
read in full. Each point is marked:

- **Reported**: a search result for the linked page said this.
- **Unclear**: sources disagree, or the wording of the law was not found.
- **Not found**: nothing usable turned up. The game makes an assumption.

## The real process

### Railway approval (Peninsular Malaysia)

| Point | Mark | Source |
|---|---|---|
| A railway needs the Minister of Transport's approval under the Railways Act 1991 (Act 463). Section 7 covers the application and its map. Section 8 allows approval with conditions | Reported | [Act 463, Railway Assets Corporation](https://www.rac.gov.my/rac/resources/user_1/PDF/Act_463_-_Railways_Act_1991.pdf), [CommonLII](https://www.commonlii.org/my/legis/consol_act/ra1991121/) |
| Plans are deposited for the public to inspect. Land in an approved plan counts as needed for a public purpose under the Land Acquisition Act | Reported | Same |
| The public display lasts three months. The display for MRT3, a Kuala Lumpur metro line, ran from 2 September to 2 December 2024, and approval came on 17 July 2025 | Reported as practice. Whether the Act sets three months is unclear | [MRT Corp report](https://www.mymrt.com.my/wp-content/uploads/2025/12/Stakeholder-Management-Report-MRT3-5DEC_Final.pdf), [TRANSIT commentary, 2009](https://transitmalaysia.com/2009/09/15/lrt-public-display/) |
| Written objections go to the land public transport agency (APAD). Notices cite sections 84 and 85 of the Land Public Transport Act 2010 | Reported. The sections were not read | [Public inspection notice](https://www.mymrt.com.my/wp-content/uploads/2026/02/PML-PI-Notice-BW-ENG-1.pdf) |

### Environmental assessment

| Point | Mark | Source |
|---|---|---|
| The current list of activities is in the Environmental Quality (Prescribed Activities) (Environmental Impact Assessment) Order 2015, in force from 29 August 2015 | Reported | [Skrine newsletter](https://www.skrine.com/insights/newsletter/december-2015/a-new-prescription-for-the-ailing-environment) |
| A new railway route needs an assessment. The East Coast Rail Link was put under the Second Schedule, which requires public display and comment | Reported | [ECRL assessment, chapters 1 to 3](https://govdocs.sinarproject.org/documents/ministry-of-natural-resources-and-environment/eia-reports/east-coast-rail-link-phase-2-project/4-ecrl-phase-2-eia-chapter-1-3.pdf) |
| Another source lists new railway routes and branches under the First Schedule, a separate list. What that changes was not confirmed | Unclear | [MIDA booklet](https://www.mida.gov.my/wp-content/uploads/2023/11/Booklet-7-Environmental-Management-2021.pdf) |
| A minimum length, or a rule for a halt on a line already open | Not found | |

### Land

| Point | Mark | Source |
|---|---|---|
| Under the Land Acquisition Act 1960 a first notice (Form A) lapses after 12 months. A declaration (Form D) lapses after two years without an award, except once possession has been taken | Reported | [Mondaq article](https://www.mondaq.com/landlord-tenant-leases/967114/compulsory-land-acquisition-in-malaysia-compensation-and-disputes), [Malay Mail letter](https://www.malaymail.com/news/what-you-think/2025/09/21/abcs-of-land-acquisition-in-malaysia-no-turning-back-after-possession-of-acquired-land-hafiz-hassan/191869) |
| A hearing is held at least 21 days after notice, followed by a written decision on compensation, called an award | Reported | Same |

### Local planning

| Point | Mark | Source |
|---|---|---|
| The Town and Country Planning Act 1976 covers Peninsular Malaysia. Building needs planning permission from the local authority | Reported | [CommonLII](https://www.commonlii.org/my/legis/consol_act/tacpa1976293/) |
| Neighbours have 21 days to object and get a hearing. Some sources say this applies only where there is no local plan | Unclear | Same |
| How this Act treats federal railway works | Not found | |

### Sabah and Sarawak

| Point | Mark | Source |
|---|---|---|
| Whether the Railways Act covers the Sabah railway. The Act names Sabah, Sarawak and Labuan, but a law firm's note says its definition leaves out the Sabah railway, which has its own older Ordinance | Unclear | [Naqiz & Partners](https://naqiz.com/2017/09/11/applicable-laws-and-regulations-for-rail-transportation-in-malaysia/) |
| Land is taken under state law, not the Peninsular Act | Reported | [Act 463](https://www.commonlii.org/my/legis/consol_act/ra1991121/) |
| Time limits under those state laws, and Sarawak's own environmental rules. These are needed before new lines are planned there | Not found | |

### The three planned halts on the Pasir Gudang line

Taman Daya, Bandar Baru Seri Alam and Pasir Putih, in southern Johor, were proposed in January 2026 by the Johor state government and expected in 2028.
No cost was published. Sources: [The Star](https://www.thestar.com.my/news/nation/2026/01/05/three-locations-proposed-for-kempas-baru-pasir-gudang-commuter-stations),
[Malay Mail](https://www.malaymail.com/news/malaysia/2026/01/05/three-sites-proposed-for-kempas-barupasir-gudang-commuter-rail-stations-says-johor-exco/204405).

## Approval in the game

The times below are invented, and most are shorter than in life. A halt adds up to about 14 months if nothing goes wrong.
Extra talks, objections and rain can add months. A passing loop is a stretch of second track where trains on a single line can pass. The numbers are in `src/config/works.ts`.

| Stage | Halt | Passing loop | What can go wrong |
|---|---|---|---|
| Feasibility study | 45 days | 45 days | |
| Talks with residents and the council | 40 days | none | Skipping them saves the time, lowers residents' trust and makes objections likelier |
| Review by the regulator and ministry | 60 days | 60 days | |
| Public display and objections | 45 days | none | A formal objection stops the case until you answer. Pressing on can lead to court, about 120 days |
| Land approval and compensation | 50 days | 40 days | Slower if families on railway land have no fair offer |
| Funding and permits | 25 days | 25 days | Stops if there is not enough cash |
| Building | 150 days | 240 days | Slower in the wet season |
| Safety inspection | 14 days | 21 days | May ask for small repairs first |

Simplified on purpose:

- A halt on an open line needs no environmental assessment, and the game says so. No rule was found either way. New lines in Milestone 4 will need one.
- The public display is shorter than the three months seen in practice.
- The council, state and ministry are not separate steps, and planning permission is part of the regulator's review.
- One application can cover up to three small halts once the player reaches level 20. This is a game rule.
- Station improvements such as a shelter or bus bay need no approval, except a second gate, which waits 21 days for a permit.
- Resident groups are homeowners, traders, commuters, landowners and families living on railway land. Their views depend on the site and on
  what you offer. Ethnicity and religion are not in the model.
