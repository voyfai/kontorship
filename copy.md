# Copy: v0, coming soon

First draft. Once `src/data/site.ts` exists it is the only copy source and edits go there.

Scope: one screen (mark, wordmark, one line), a footer link, a 404 and a plain legal page. No call to action, no form, no contact address, no proof, no numbers.

Diagnosis (copywriting skill): situation A, blank brief. Voice and facts come from `.agents/product-marketing.md`. Only its "Cleared for publication" facts are used: the name, Kontor plus -ship, the Hanseatic Kontor history, "Trade in partnership." and "a network of independent freight forwarders".

Markup note: "Kontor" and "Kontore" are German words used as foreign words. Set them as `<span lang="de">Kontor</span>`. "Kontorship" is a name and is exempt.

## The screen

**Mark:** the k in a square (`brand/kontorship-mark.svg`). Accessible name on the link or image: "Kontorship".

**Wordmark:** kontorship

**The line (pick):**

> A Kontor was a Hanseatic trading post. Ours is for independent freight forwarders.

**Footer:**
- Link label: Legal notice and privacy
- Copyright: © 2026 Kontorship

Nothing else on the screen. "Trade in partnership." carries the page title and the share card, so the visible line and the tagline do different jobs and neither sentence repeats on the page.

## The line: six candidates

Each is under 14 words, sentence case, no dashes, built only from cleared facts.

| # | Line | Words | Three-question gate (picture it / provable / competitor could not write it) |
|---|------|-------|------|
| 1 | A Kontor was a Hanseatic trading post. Ours is for independent freight forwarders. | 13 | yes / yes / yes |
| 2 | A network of independent freight forwarders, named for the Hanseatic trading posts. | 12 | partly / yes / yes |
| 3 | London, Bruges, Bergen, Novgorod. The next Kontor belongs to independent freight forwarders. | 12 | yes / yes / yes |
| 4 | Hanseatic merchants shared a Kontor abroad. Independent forwarders are building the next one. | 13 | yes / yes / yes |
| 5 | Trade in partnership. | 3 | no / no / no |
| 6 | Independent freight forwarders, trading in partnership. Opening soon. | 8 | no / partly / partly |

**Pick: 1.**

Why:
- It answers the first question every visitor has, which is what the word means, and it does so in seven words of sourced history.
- The second sentence says who Kontorship is for, in the cleared wording, and "Ours" makes the claim modestly: a post of our own, without claiming descent from the League.
- No other network can write it. The line only works under this name.
- It sets up the signature moment. The page can show what a Kontor was, and the line has already told the visitor why they are looking at it.
- It reads as finished on its own. Nothing in it promises a date or a feature the owner has not cleared.

Why not the others:
- 2 is the safest and the clearest for search, and it is flat. It is used as the OG description instead, where plain wins.
- 3 has the best rhythm, but "the next Kontor" implies a physical place in a list of four real cities, and the concept limits say a list shows only historical Kontore, labelled as history.
- 4 says "are building", a claim about activity that is true only if the owner confirms members are already involved.
- 5 is the tagline. Alone under the wordmark it leaves the visitor not knowing what Kontorship is. It belongs in the title.
- 6 is accurate and could sit under most networks' logos.

Owner checks before the pick ships:
- "independent freight forwarders" is the cleared wording. "Selective" is deliberately absent: `AGENTS.md` uses it to describe the site but the cleared list does not include it.
- No "coming soon" or "opening soon" appears in the pick. If the owner wants the status said in words, add a second small line: "Opening soon." It carries no date.

## Meta

**Page title:** Kontorship. Trade in partnership.

**Meta description (138 characters):** Kontorship is a network of independent freight forwarders, named for the Kontore, the trading posts of the Hanseatic League. Opening soon.

**OG title:** Kontorship. Trade in partnership.

**OG description:** A network of independent freight forwarders, named for the Hanseatic trading posts.

**OG image alt:** The Kontorship mark, a lowercase k in a square, above the wordmark.

**JSON-LD (Organization):** name "Kontorship", url "https://kontorship.com", slogan "Trade in partnership.", description as the meta description. No address, founder, founding date or contact point until the owner supplies them.

## 404

**Title:** Page not found. Kontorship

**Heading:** No Kontor at this address.

**Line:** The Hanseatic League kept four great ones. This page was never among them.

**Link:** Back to the front page

**Meta description:** This page does not exist on kontorship.com. The front page does.

## Legal page

Plain page, not scored. `noindex` is a build decision for awwwards Phase 3.

**Title:** Legal notice and privacy. Kontorship

**Heading:** Legal notice and privacy

**Section heading:** Legal notice

[NEED: legal operator name, address, register entry, contact]

**Section heading:** Privacy

[NEED: privacy notice text]

**Link:** Back to the front page

Notes for the owner:
- Go-live step 1 in `AGENTS.md` needs the operator named, and the ship check fails while either `[NEED:` is in `dist/`. These two are the only placeholders in v0.
- The privacy text depends on facts only the owner has: who hosts (GitHub Pages serves the files and receives visitor IP addresses), whether fonts are self-hosted, and that the page sets no cookies and runs no analytics. The build should make the last two true so the notice can say so.
- The asset pack README shows a contact address. It stays off the site until the owner confirms the mailbox works (Go-live step 5).

## Claims declined

| Claim | Why it is out | What would unlock it |
|-------|---------------|----------------------|
| "Selective", "by invitation", "by application" | Not on the cleared list | Owner clears describing selection in public |
| "Collective power. Operational ease." and anything about procurement, rates, payment terms or automation | Pitch material, not cleared | Owner clears each claim, with the figure's measurement where there is one |
| Any member count, founding member name, launch date or region | Not cleared, and no invented proof | Owner supplies and clears them, with members' consent for names |
| "Heir to", "successor of", "400 years of" | Kontorship is named for the Kontore and does not descend from them | Nothing. This stays out. |
| The name is new, unused or trademark-clear | Barred by `AGENTS.md` | Nothing. This stays out. |

## Self-check (ai-tells.md)

- Contrast reveals, negation lists, colon reveals, stock openers: none.
- Dashes in visible text: none.
- Banned words (elevate, seamless, unleash, cutting-edge, and the rest of the awwwards list): none.
- Sentence case throughout. No exclamation marks. No sentence repeats between the screen, the 404 and the legal page.
- Fragments: one, in line 3 of the candidates only.

## Sources

Historical claims used above, each with where it was checked on 2026-12-02.

| Claim | Used in | Source |
|-------|---------|--------|
| A Kontor was a foreign trading post of the Hanseatic League | The line, meta description, OG description | https://en.wikipedia.org/wiki/Kontor ("Foreign trading post of the Hanseatic League") and https://www.hanse.org/en/the-medieval-hanseatic-league/die-kontore ("Kontor" was the name given to the League's large trading posts abroad) |
| There were four major Kontore: London (the Steelyard), Bruges, Bergen (Bryggen) and Novgorod (the Peterhof) | 404 line, candidate 3 | https://www.hanse.org/en/the-medieval-hanseatic-league/die-kontore and https://en.wikipedia.org/wiki/Hanseatic_League |
| The Steelyard was the League's Kontor in London, on the north bank of the Thames | Background for the concept | https://en.wikipedia.org/wiki/Steelyard |
| The Peterhof in Novgorod was the first of the four, founded in the early 13th century | Background for the concept | https://en.wikipedia.org/wiki/Kontor and https://en.wikipedia.org/wiki/Peterhof_(Novgorod) |
| The Kontor at Bryggen in Bergen closed in 1754 | Background for the concept | https://en.wikipedia.org/wiki/Kontor |
| Hanseatic merchants at Bergen’s wharf imported grain and exported dried cod. Their trading post was a Kontor. | Brand opening, checked 2026-12-06 | [The Hansa, Trading posts, Bergen](https://www.hanse.org/en/the-medieval-hanseatic-league/die-kontore) and [Norwegian Directorate for Cultural Heritage, The context for Bryggen, section 3.1](https://riksantikvaren.no/content/uploads/2024/12/Application-of-the-CVI-to-Bryggen_final.pdf#page=28) |
| The Kontor of Bruges was the exception: unlike the other Kontore it was no enclosed merchant enclave; its merchants lodged with local innkeepers, who also acted as brokers | The cloth's Bruges post line, "No enclave: its merchants lodged with local innkeepers." (checked 2026-12-04) | https://www.hanse.org/en/the-medieval-hanseatic-league/die-kontore ("People did not live in an enclosed area, but with local innkeepers who also acted as brokers.") and https://en.wikipedia.org/wiki/Kontor ("They were usually also merchant enclaves; the Kontor of Bruges was an exception.") |
| The League ran roughly from the 13th to the 17th century; its last formal diet met in 1669 | Background for the concept. No visible v0 line states a span. | https://en.wikipedia.org/wiki/Hanseatic_League |
| Merchants of several towns shared a Kontor (candidate 4, "shared") | Candidate 4 only | https://www.hanse.org/en/the-medieval-hanseatic-league/die-kontore (the Novgorod post as "the first common settlement of the Low German merchants") |

Limits of this check:
- Britannica (https://www.britannica.com/topic/Hanseatic-League) and the UNESCO entry for Bryggen (https://whc.unesco.org/en/list/59/) refused automated access, so neither was read. Check one of them by hand before v1 leans on a date; Wikipedia alone is thin for a page that tells the history at length.
- "Four great ones" in the 404 follows the Hansestädte's own site ("four major kontors"). Smaller Hanseatic posts existed in other towns, so copy must never say "the only four".
- Founding dates differ between sources. v0 states none.

### Historical source for the brand page

The Guildhall served as living quarters, business premises and storage for the Hanseatic merchants in London. The page links this detail to The Hansa’s London entry beside the paragraph. The same source identifies the four major foreign trading posts represented on the wool. The cloth uses the individually checked accounts in the table above. [The Hansa, Trading posts](https://www.hanse.org/en/the-medieval-hanseatic-league/die-kontore)
