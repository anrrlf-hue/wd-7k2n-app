---
name: Creative-Writing-Verbalized-Sampling (CWS)
aliases:
  - cws
  - creative-writing-skill
version: 1.6.0
description: Creative writing with Verbalized Sampling (VS) — prompting strategy for diverse LLM outputs. Natural language intent sensing auto-configures quantity, quality, and phase. Per-project Writer's Wiki (Karpathy pattern) persists ideas, drafts, characters, settings, themes. Automatic entity extraction + cross-referencing.
category: creative
tags: [creative-writing, prompting, llm, diversity, mode-collapse, wiki, knowledge-base, characters, worldbuilding]
source_paper: "Verbalized Sampling: How to Mitigate Mode Collapse and Unlock LLM Diversity (Zhang et al., arXiv:2510.01171v3)"
source_wiki: "Karpathy's LLM Wiki pattern (https://gist.github.com/karpathy/442a6bf555914893e9891c11519de94f)"
---

# Creative Writing with Verbalized Sampling

> **Research Foundation:** This skill is directly inspired by and built upon the work of **Jiayi Zhang, Simon Yu, Derek Chong, Anthony Sicilia, Michael R. Tomz, Christopher D. Manning, and Weiyan Shi** — authors of *"Verbalized Sampling: How to Mitigate Mode Collapse and Unlock LLM Diversity"* (arXiv:2510.01171v3, 2025). All core concepts, prompt templates, and experimental findings referenced herein originate from their research.
>
> **Knowledge Foundation:** This skill incorporates a per-project Writer's Wiki based on [Andrej Karpathy's LLM Wiki pattern](https://gist.github.com/karpathy/442a6bf555914893e9891c11519de94f). Every project gets a persistent, cross-referenced markdown knowledge base. See `llm-wiki.md` in this folder for the full wiki specification.
>
> **Loaded:** When the skill is explicitly invoked. Contains command reference, examples, and templates.

## When to Use This Skill

- You need **multiple different ideas** for a story, poem, scene, or character — not the same safe output repeated.
- You want to **plan or outline** before drafting, or **brainstorm** broadly.
- You want **polished drafts** that recover the base model's inherent diversity lost to post-training alignment.
- You want a **training-free, model-agnostic** method (works on any LLM with text-in/text-out).
- You want your **creative work to persist and compound** across sessions — ideas, characters, settings, themes, filed and cross-referenced.
- You want **automatic character and setting detection** — the skill spots named entities in your drafts and offers to build wiki pages for them.

## How Verbalized Sampling Works

Instead of asking for a *single* response, you prompt the model to generate a **distribution** of responses with corresponding probabilities. This bypasses mode collapse and recovers the base model's pre-trained diversity.

---

## The Writer's Wiki

Every project is a wiki of interlinked markdown files. The wiki follows Karpathy's LLM Wiki pattern, adapted for creative writing.

### Project Structure

```
my-novel/
├── SCHEMA.md              # Project conventions, genre, tone
├── index.md               # Catalog of all content
├── log.md                 # Session history (append-only)
├── entities/
│   └── ignore-list.md     # Names and terms to skip during auto-detection
├── characters/            # Character sheets, arcs, relationships
├── settings/              # World-building, locations, lore
├── themes/                # Themes, motifs, symbols
├── plan/                  # Outlines, plot structures
├── write/                 # Polished drafts, scenes
├── sketch/                # Rough drafts, fragments
├── brainstorm/            # Raw ideas, concept dumps
├── help/                  # Creative triage sessions
├── critic/                # Structured critiques
├── research/              # External research (web-sourced, with citations)
└── _archive/              # Abandoned content (never delete — archive instead)
```

| Skill Command | Wiki Folder | What Gets Filed |
|---------------|-------------|-----------------|
| `/plan` | `plan/` | Outlines, plot beats, structural decisions |
| `/write` | `write/` | Polished scenes, chapters, final drafts |
| `/sketch` | `sketch/` | Rough drafts, fragments, warm-ups |
| `/brainstorm` | `brainstorm/` | Raw ideas, concept dumps |
| `/character` | `characters/` | Character sheets, backstories, arcs |
| `/setting` | `settings/` | Locations, world-building, lore |
| `/theme` | `themes/` | Theme explorations, motif analysis |
| `/research` | `research/` | Concept / audience / market / comp-title research with cited sources |

### Key Wiki Concepts

- **Cross-references:** Every page links to at least 2 others via `[[wikilinks]]`. A scene links to its POV character and setting. A character links to scenes they appear in.
- **Status tracking:** `#raw`, `#sketch`, `#draft`, `#polished`, `#abandoned`, `#resurrected`
- **Session log:** `log.md` is append-only. Records what was created, why, and where to resume.
- **Promotion:** Move files between folders (e.g., `sketch/` → `write/`) with full cross-reference updates.

For full wiki conventions, see **`llm-wiki.md`** in this skill folder.

---

## Core Commands

### Writing Phase Commands

#### `/plan`
**Best for:** Outlines, directions, options.
**VS Variant:** VS-Multi | **Wiki Destination:** `plan/`

**Orientation (Always First):**
Before generating any plan, the agent MUST:
1. Read `SCHEMA.md` — project genre, tone, conventions
2. Read `index.md` — what already exists
3. Read `log.md` — last 5-10 entries to see recent activity
4. Check for `plan/story-bible.md` and `plan/story-outline.md` — if they exist, the story is already defined
5. Check for any existing `plan/*.md` files — if they exist, there may be partial plans

**Decision tree:**
- If NO story bible exists AND no plan files exist → "This project is new. Should I run `/grill-me` to define the story first, or do you want to plan something specific?"
- If story bible exists but outline is partial → "You have a story bible but the outline is incomplete. Continue the outline, or plan something new?"
- If story bible and outline both exist → "You have a defined story. Plan a specific scene/chapter, or revise the existing outline?"
- If user pointed to a specific wiki folder or file → "Using [[plan/existing-file.md]] as the basis. What should I plan from here?"

**Then generate:**
```
User: /plan "A protagonist discovers their house is alive"
→ Returns 5+ plot directions with probabilities
→ Files in plan/house-alive-directions.md
→ Updates index.md and log.md
```

#### `/write`
**Best for:** Polished drafts, full prose, poems.
**VS Variant:** VS-CoT | **Wiki Destination:** `write/`

```
User: /write "A short story about a bear who works as a tax accountant"
→ Returns 5 distinct drafts
→ Files in write/bear-accountant.md
→ Auto-detects "Bernard the bear" and "Seattle" → offers character/setting pages
```

#### `/sketch`
**Best for:** Quick, unpolished drafts.
**VS Variant:** VS-Standard | **Wiki Destination:** `sketch/`

```
User: /sketch "3 opening lines for a noir detective novel"
→ Returns 5 candidates fast
→ Files in sketch/noir-openings.md
```

#### `/brainstorm`
**Best for:** Raw idea generation, "surprise me."
**VS Variant:** VS-Multi | **Wiki Destination:** `brainstorm/`

```
User: /brainstorm "Different magical systems for a fantasy world"
→ Returns 10+ wildly different systems across 2 turns
→ Files in brainstorm/magical-systems.md
```

---

### Entity Commands

These commands generate diverse takes on characters, settings, and themes using VS diversity. Each produces multiple interpretations for you to choose from or combine.

#### `/character`
**Best for:** Fleshing out characters, exploring backstories, testing voices.
**VS Variant:** VS-Multi | **Wiki Destination:** `characters/`

**Behavior:**
- Generates diverse character interpretations (background, voice, arc, relationships).
- Each candidate is a distinct take on the character.
- Files in `characters/` with cross-references to scenes where they appear.

**Example:**
```
User: /character "Elara Voss, a disgraced cartographer"
→ 1. Elara was fired for falsifying a map that started a war. Now she drinks in port cities. (prob: 0.14)
→ 2. Elara's "disgrace" was a cover story — she's actually a spy for the guild. (prob: 0.11)
→ 3. Elara never falsified anything; her rival forged the evidence. She's been hunting the truth for years. (prob: 0.08)
→ Files in characters/elara-voss.md
→ Links to any existing scenes mentioning Elara
```

**Natural language triggers:** "tell me about," "who is," "flesh out," "develop," "character sheet for"

---

#### `/setting`
**Best for:** World-building, location details, atmosphere.
**VS Variant:** VS-Multi | **Wiki Destination:** `settings/`

**Behavior:**
- Generates diverse interpretations of a place (history, geography, culture, mood).
- Each candidate offers a different lens on the same location.
- Files in `settings/` with cross-references to scenes set there.

**Example:**
```
User: /setting "The Forge City, an underground metropolis"
→ 1. A dwarven ruin reclaimed by human refugees, lit by bioluminescent fungi. (prob: 0.16)
→ 2. A prison city where criminals are forced to mine heat from the planet's core. (prob: 0.09)
→ 3. A thriving trade hub built in the hollowed ribcage of a dead titan. (prob: 0.07)
→ Files in settings/the-forge-city.md
→ Links to scenes set in The Forge City
```

**Natural language triggers:** "tell me about," "what's," "describe," "flesh out," "world-building for"

---

#### `/theme`
**Best for:** Exploring central themes, finding motifs, symbolic language.
**VS Variant:** VS-Multi | **Wiki Destination:** `themes/`

**Behavior:**
- Generates diverse explorations of a theme (symbolism, variations across scenes, how characters embody it).
- Files in `themes/` with cross-references to scenes and characters that express it.

**Example:**
```
User: /theme "Rebirth in a story about immortals who want to die"
→ 1. Rebirth as cyclical memory loss — each "death" is actually a forgetting. (prob: 0.13)
→ 2. Rebirth through inheritance — immortals pass their consciousness to chosen successors. (prob: 0.10)
→ 3. Rebirth as transformation — the immortal who wants to die becomes something else entirely. (prob: 0.08)
→ Files in themes/rebirth.md
```

**Natural language triggers:** "explore the theme of," "what does," "symbolism of," "motif for"

---

### Definer Commands

These commands help structure and define a story before any writing begins. They use VS to suggest diverse options, building shared understanding between writer and agent.

---

#### `/grill-me`
**Best for:** Discovering what story to write, building the complete story skeleton from vague inspiration to structured outline.
**Behavior:** A structured multi-phase interview that uses VS-Multi to suggest creative options at every decision point. The agent asks questions, the writer answers, and together they define every element needed for a complete story. Progress is saved after each phase so the session can resume.

**Four Phases:**

**Phase 1 — Spark (The "What If")**
Goal: Find the core idea.
- Agent: "What sparked this story? A character, an image, a question, a feeling?"
- Agent: "If you could only describe this story in one sentence, what would it be?"
- Agent uses VS-Multi to generate **5 wildly different elevator pitches** based on the spark, from literal to metaphorical, mundane to mythic. The writer picks one, combines them, or provides their own.
- Filed in `brainstorm/story-spark-[date].md`

**Phase 2 — Design (Characters, World, Stakes)**
Goal: Build the foundation.
- Agent asks targeted questions:
  - Protagonist: "Who wants something and can't have it?" (VS-Multi generates 5 character concepts; writer picks or customizes)
  - Antagonist/Opposition: "What or who stands in their way?" (VS-Multi suggests 5 forms of opposition)
  - Setting: "Where and when does this happen?" (VS-Multi suggests 5 atmospheric takes)
  - Stakes: "What happens if they fail? What happens if they succeed?"
  - Theme: "What is this story secretly about?" (VS-Multi suggests 5 thematic lenses)
- Each question uses VS-Multi at the default creative level, giving the writer surprising options they might not have considered.
- Filed in `characters/`, `settings/`, `themes/` as pages are defined.
- Running summary saved in `plan/story-bible-[date].md`

**Phase 3 — Draft (Structure, Narrative Order, Beats, Chapters)**
Goal: Create the complete architecture.

> **Two separate questions:** *Story structure* = the shape of the arc (acts, beats, turning points). *Narrative order* = when the reader experiences events relative to chronology. They are orthogonal: a three-act story can be told linearly or in reverse; a non-linear story can still follow hero's-journey beats.

- Agent: "What shape does this story have?" (VS-Multi suggests 5 structural options: hero's journey, three-act, episodic, circular, fractured)
- Agent: "How do you want the reader to experience time?"
  - Uses VS-Multi to suggest up to 6 temporal structures (presents the 5 most fitting for genre/tone):
    1. **Linear** — A → B → C, cause and effect in real time
    2. **In Medias Res** — Start in the middle, circle back
    3. **Framed / Nested** — Present narrator tells past story
    4. **Non-Linear / Fractured** — Puzzle-piece timeline
    5. **Reverse Chronology** — End to beginning
    6. **Episodic / Parallel Threads** — Converging timelines
  - Agent describes each option's effect on the reader and why it fits this story.
  - Writer picks one.
- Agent maps the chosen structure + narrative order to scenes/chapters using VS-CoT for coherence.
- For each act or major section, the agent:
  1. Summarizes what was decided in Phases 1–2
  2. Asks: "What needs to happen here?"
  3. Uses VS-Multi to suggest 3–5 different ways the scene/chapter could unfold
  4. Writer picks, combines, or writes their own
- Running outline saved in `plan/story-outline-[date].md` with chapter summaries, POV assignments, setting notes, and narrative order markers.

**Phase 4 — Deliver (Readiness Check)**
Goal: Confirm the story is ready to write.
- Agent audits what has been defined:
  - ✅ Core concept (Spark)
  - ✅ Characters with motivation + arc (Design)
  - ✅ Setting with rules and atmosphere (Design)
  - ✅ Stakes and theme (Design)
  - ✅ Structure + narrative order (Draft)
  - ✅ Structure with chapter breakdown (Draft)
  - ✅ Per-chapter scene summaries (Draft)
- Agent asks: "Is anything missing? Any gaps or contradictions?"
- Agent uses VS-Multi to suggest **5 opening lines / first paragraphs** for Chapter 1, respecting the chosen narrative order (e.g., if Reverse Chronology, suggested openings start with the aftermath).
- Once approved, the agent files the complete story bible:
  - `plan/story-bible.md` — One-page reference with concept, characters, setting, theme, narrative order
  - `plan/story-outline.md` — Full chapter/scene breakdown with narrative order markers
  - `log.md` updated with session summary
  - Offers: "Ready to write Chapter 1? Use `/write` to start."

**Auto-Advance vs. Pause:**
By default, the agent moves to the next question when the writer answers. If the writer says "pause," "stop," or "let me think," the agent:
1. Summarizes progress so far
2. Files the partial story bible and outline
3. Updates `log.md`
4. Says: "Paused at Phase [N]. Resume with `/grill-me resume` or jump to any phase with `/grill-me [phase]`"

**Natural language triggers:** "help me plan my story," "i have an idea but don't know where to start," "grill me on this concept," "structure my novel," "what should i write," "i need a story bible," "interview me about my story," "help me define my world"

**Example Session:**
```
User: /grill-me
→ Phase 1 — Spark
→ Agent: "What sparked this story?"
→ User: "A dream about a city that only exists at night"
→ Agent (VS-Multi): Here are 5 different elevator pitches:
   1. A cartographer discovers a city that appears only after sunset, and she's the only one who can map it before dawn erases it. (prob: 0.14)
   2. Every night, a insomnia patient projects an entire metropolis from her subconscious — but the citizens are starting to notice her. (prob: 0.09)
   3. A black-market courier delivers contraband to a nocturnal city that pays in memories instead of money. (prob: 0.11)
   4. The city is a prison for dream-creatures; the night is their feeding time, and the protagonist is the new warden. (prob: 0.07)
   5. An archaeologist realizes the ruins she's excavating rebuild themselves each night — and something inside wants out. (prob: 0.08)
→ User: "I like #1 and #3 — can we combine them?"
→ Agent: "So: A cartographer maps a nocturnal city, and the city pays in memories. What happens if she runs out of memories to trade?"
→ Phase 2 — Design
→ Agent: "Who is our protagonist?" (VS-Multi): 5 character concepts
   1. Elara Voss — a meticulous ex-Royal Cartographer, disgraced for a map that caused a war. (prob: 0.14)
   2. A nameless amnesiac who only remembers how to read maps... (prob: 0.09)
   [writer picks #1]
→ Agent: "What stands in her way?" → User: "The city itself — it starts editing the maps she makes."
→ Agent: "What's the theme?" (VS-Multi): 5 thematic lenses → User picks "The cost of memory as currency."
→ story-bible-partial.md updated with Elara, setting, stakes, theme
→ Phase 3 — Draft
→ Agent: "What shape does this story have?"
→ User picks "Three-act" from 5 structural options
→ Agent: "How do you want the reader to experience time?"
   1. **Linear** — A→B→C, cause and effect in real time.
   2. **In Medias Res** — Start at the climax, then circle back.
   3. **Framed / Nested** — Elara tells the story years later.
   4. **Non-Linear** — Jump between mapping days and memory-loss aftermath.
   5. **Reverse Chronology** — Start with her losing her last memory, end with her discovering the city.
→ User: "I like Non-Linear — jump between mapping days and aftermath. Tension from seeing consequences before the choices."
→ Agent uses VS-Multi for Chapter 1 suggestions: "A scene where Elara realizes she has lost a memory" vs "A scene where she first maps the city" vs ...
→ (continues through chapters...)

After 4 phases:
→ plan/story-bible.md created with full concept, characters, setting, theme
→ plan/story-outline.md created with 12-chapter breakdown
→ characters/elara-voss.md, settings/nocturne-city.md, themes/memory-and-place.md created
→ log.md updated
→ Agent: "Story defined. Ready to write Chapter 1?"
```

#### `/grill-me resume`
Resumes the most recent `/grill-me` session. Before resuming, the agent:
1. Reads `grill-me-resume.md` to see where it paused
2. Reads `SCHEMA.md`, `index.md`, and `log.md` to detect what has been added since the pause date
3. Checks for new characters, settings, themes, drafts, or plans created after the pause
4. Presents a summary to the writer: "Since you paused, the wiki has grown: [X new characters, Y new settings, Z drafts]. Should I incorporate any of this into the story bible and outline?"
5. Incorporates approved additions, then resumes at the next pending phase/question.

If no checkpoint exists but `plan/story-bible.md` exists, offers to continue from the Deliver phase (audit + opening lines).

#### `/grill-me [phase]`
Jumps to a specific phase: `spark`, `design`, `draft`, or `deliver`. Still reads the checkpoint and wiki state first to catch changes.

---

### Utility Commands

#### `/world`
**Best for:** Getting a bird's-eye view of your project.
**Behavior:** Reads the wiki and presents a summary:
- Active characters and their arcs
- Key settings and their significance
- Recent drafts and their status
- Open threads (plans without corresponding drafts)
- Themes that have emerged

**Example:**
```
User: /world
→ Project: The Glass Forest
→ Characters (5): Elara Voss (disgraced cartographer), Kael (blacksmith), ...
→ Settings (3): The Forge City, The Glass Forest, The Sunken Cathedral
→ Recent drafts: chapter-01 (draft), chapter-02 (sketch), opening-scene (polished)
→ Open threads: No plan exists for Chapter 3. Elara's motivation is unclear.
→ Themes: Rebirth, Forgotten Memories, Sacrifice
```

---

#### `/link`
**Best for:** Quick catch of missing cross-references in recently-filed drafts.
**Behavior:** Scans the last 5–10 files in `write/` and `sketch/` for named entities and checks whether they have wiki pages. Reports:
- Characters mentioned but not in `characters/`
- Settings mentioned but not in `settings/`
- Scenes not linked to their POV character or setting

**Note:** `/link` is a targeted spot-check. For a full wiki health audit across all files (orphans, stale content, broken links, character consistency), use `/lint`.

**Example:**
```
User: /link
→ Found 3 unlinked entities in recent drafts:
   - "Mira Thorn" (write/chapter-02.md) → no character page. Create one?
   - "The Black Spire" (write/chapter-02.md) → no setting page. Create one?
   - write/opening-scene.md → missing pov-character link
```

---

### Support Commands

#### `/help`
**Best for:** Getting unstuck during drafting. Forward-looking creative triage.
**Behavior:** Reads the wiki state (SCHEMA.md, story bible, outline, recent drafts, character sheets) and diagnoses the blockage. Then delivers targeted intervention:

1. **Orient** — Read current draft, story bible, outline, character arcs, and recent log entries.
2. **Diagnose** — Ask (or infer from natural language) the blockage type:
   - **"What happens next?"** → Plot/beat help. VS-Multi generates 3–5 plausible next moves that respect established stakes and arcs.
   - **"This scene feels flat."** → Scene diagnosis. Check: conflict, POV character desire, setting contribution. Offer 3 ways to raise tension.
   - **"I can't find the voice."** → Prose help. VS-CoT rewrites the last paragraph in 2 alternate styles matching SCHEMA.md conventions.
   - **"I forgot why this matters."** → Stakes reminder. Pull theme and character arcs from the story bible. Remind what the scene must accomplish.
   - **"I need something unexpected."** → Twist help. VS-Multi suggests complications that don't break established lore.
   - **"I'm stuck on one line / a transition."** → Micro-help. 5 options for the specific sentence.

3. **Deliver** — Provide options directly, or route to a better command:
   - *"It sounds like you need a new POV character for this scene. Want to run `/character 'Name'`?"*
   - *"This is structural. Want me to open `/plan` and revise the outline?"*

4. **File** — Save the help session to `help/[date]-[topic].md` with frontmatter linking to the draft that triggered it.

**Critical rule:** `/help` never writes full scenes. It gives options, diagnoses, reminders, or micro-rewrites. When the writer picks an option and says "write that," switch to `/write` or `/sketch`.

**Example:**
```
User: /help
→ Agent: "You're in Chapter 3, scene 2. Elara is in The Forge City but her motivation here is unclear. The story bible says she wants redemption, but this scene reads like she's just exploring. What kind of help do you need?"
→ User: "Make it more tense."
→ Agent (VS-Multi): Here are 5 ways to raise tension:
   1. Someone from her past recognizes her...
   2. The map she's using is a forgery — her own...
   3. The city guard announces a bounty for disgraced cartographers...
   4. She finds her rival already here, ahead of her...
   5. The forge itself is a trap; the blacksmith works for the enemy...
→ User: "I like #2. Write it."
→ Agent: "Switching to `/write` for that scene."
```

#### `/critic`
**Best for:** Reviewing what you've written. Backward-looking evaluation.
**Behavior:** Reads the wiki state plus the target draft, then generates structured, evidence-based critique.

1. **Orient** — Read SCHEMA.md, story bible, outline, character sheets, setting notes, and the draft under review. If no target is specified, default to the most recently filed draft (per log.md).

2. **Ask scope** — Natural language:
   - *"Critique Chapter 3"* → focused
   - *"Does my plot hold up?"* → structural
   - *"Is Sarah still consistent?"* → character
   - *"How's the prose?"* → prose/voice
   - *"Full manuscript review"* → comprehensive

3. **Generate critique** with the right VS tool:
   - **Structure / plot holes** → VS-Multi to find multiple angles of weakness
   - **Prose / voice / tone** → VS-CoT for careful analysis against SCHEMA.md conventions
   - **Character consistency** → Cross-reference draft dialogue against the character's `wants`, `fears`, and `arc` in the bible
   - **Pacing** → Compare scene lengths, tension curves, and outline beats

4. **Deliver structured feedback** — Every issue gets:
   - **Severity:** Critical / Moderate / Polish
   - **Issue:** What's wrong
   - **Evidence:** Specific quote or plot point from the draft
   - **Impact:** Why it matters to the reader or story goals
   - **Suggestion:** Concrete fix (VS-Multi options for bigger issues)

5. **File** — Save the critique to `critic/[draft-name]-critique-[date].md` with YAML frontmatter linking back to the source draft. Creates a revision history.

**Example:**
```
User: /critic
→ Agent: "Reviewing write/chapter-03.md (most recent draft, filed April 28).
   Here's the critique:

   **Critical:**
   - Elara's motivation flip: In the story bible she fears fire because of the
     map-burning incident, but in this scene she walks into a forge without
     hesitation. Evidence: 'Elara stepped into the forge, the heat welcome on
     her face.' Impact: This undermines her trauma arc. Suggestion: Show her
     hesitate, or put her there against her will.

   **Moderate:**
   - Pacing: The negotiation scene is 800 words of dialogue with no action
     beats. Evidence: lines 45–92. Impact: Reader may skim. Suggestion: Break
     with 2 physical actions that reveal power dynamics.

   **Polish:**
   - 'The city was big.' is vague. Evidence: line 12. Impact: Wastes a setting
     opportunity. Suggestion: Pick one sensory detail from settings/the-forge-city.md."
```

---

### Research Commands

#### `/research`
**Best for:** Grounded external research — comparable titles, audience profile, market position, prior treatments of a concept.
**VS Variant:** VS-CoT (single deliberate, sourced synthesis) | **Wiki Destination:** `research/`

`/research` is the only command that calls `web_search`. Diversity is anti-goal here — the writer wants the *right* answer, not five different ones.

**Four scopes, auto-detected from phrasing:**

| Scope | Detected From | What It Does |
|-------|--------------|--------------|
| `concept` (default) | "research the idea of," "what's been written about," "prior treatments of" | Comparable premises + thematic precedents. Files in `research/concept-[slug]-[date].md`. |
| `audience` | "who reads," "audience for," "reader profile," "demographics" | Reader-profile + objection list from review/forum scraping. Files in `research/audience-[slug]-[date].md`. |
| `market` | "market position," "genre demand," "category fit," "what sells in" | Genre snapshot, recent successes/misses, BISAC categories, observational sales-band signals. Files in `research/market-[slug]-[date].md`. |
| `comp-titles` | "comp titles," "books like," "comp," "comparables for," "similar to" | 3–7 comp titles with positioning + sales-band labels. Files in `research/comp-[slug]-[date].md`. |

**Sales prediction is explicitly NOT supported.** If the user asks "how many copies will this sell?" the agent answers: *"I can't predict point sales reliably. Want a comp-title band ('similar books in this genre have shipped X–Y first-year copies') instead?"* — then runs `comp-titles` scope.

**Behavior (algorithm):**
1. **Orient** — Read SCHEMA.md, story-bible.md, entities/ignore-list.md.
2. **Detect scope** — Pattern-match phrasing → concept | audience | market | comp-titles. If ambiguous, ask the writer once; default to `concept`.
3. **Web search** — Issue 3–5 targeted queries (scope-dependent). Capture URL, title, one-line excerpt for each result.
4. **Synthesize (VS-CoT)** — Show reasoning chain with evidence trail. Produce one structured page (template in `llm-wiki.md`).
5. **File** — Write `research/<scope>-<slug>-<date>.md` with frontmatter (`type: research`, `subtype:`, `sources:`, `confidence:`). Append to `index.md` "Research" section. Append to `log.md`.
6. **Cross-reference** — If topic ties to an existing character/setting/theme, add backlink. If new entities surface, run normal entity-detection flow.

**Critical rules:**
- **Always cite sources.** Every claim must trace to a `sources:` URL. No unsourced "industry knowledge."
- **Confidence labels mandatory:** `high` = 3+ converging sources; `medium` = 1–2 corroborating; `low` = single-source or speculative.
- **No prose generation.** `/research` produces structured pages. When writer says "rewrite based on this," switch to `/character` or `/write`.
- **Graceful degradation when offline:** If `web_search` is unavailable, surface: *"I can synthesize from prior knowledge but can't fetch current market data. Proceed with that caveat, or wait?"*

**Example:**
```
User: /research the audience for cozy fantasy with witches
→ Scope detected: audience
→ Web search: 4 queries (subreddits, Goodreads, BookTok, reader surveys)
→ Files in research/audience-cozy-fantasy-witches-2026-04-28.md:
   ## Reader Profile
   - Primarily women 25–45, US/UK/CA
   - Read alongside: contemporary romance, low-stakes paranormal, slice-of-life manga
   ## What This Audience Wants
   - Found-family dynamics, low body count, sentient familiars, comfort food
   ## Common Skip Triggers
   - Graphic violence, grimdark tonal shifts, love triangles
   ## Sources (6 URLs in frontmatter, confidence: medium)
→ Updates index.md, log.md
→ Cross-references theme [[themes/found-family.md]] (existing)
```

**Natural language triggers:** "research [topic]," "comp titles for," "audience for," "who reads," "market for," "books like"

---

## Automatic Entity Detection

> Imperative rules for entity detection are in `CLAUDE.md` § Automatic Entity Detection. This section shows what the behavior looks like in practice.

### Example: Character Detected After Filing

> "I noticed a character named **Elara Voss** in your draft. Here's a quick sketch — want me to develop her into a full character page?"
>
> Elara Voss: A disgraced cartographer who falsified a map that started a war. Now she drinks in port cities and takes dangerous mapping jobs no one else wants.
>
> [Yes, develop her] [Not now] [Ignore this name]

Multiple entities from one draft are batched into a single offer — never prompted one at a time.

### Example: Cross-Reference Auto-Linking

Draft filed with `pov-character: Elara Voss` → agent checks `characters/elara-voss.md` exists → adds backlink "Appears in: [[write/chapter-01.md]]" → updates draft with `[[characters/elara-voss.md]]`.

### Example: Passive Discovery During `/lint`

> "Found 3 characters mentioned in drafts but missing from characters/: Mira Thorn, Old Man Kael, The Ferryman. Create pages?"

---

## Natural Language Configuration

### Quantity

| You Say | The Skill Does |
|---------|----------------|
| "a couple" | 2 candidates |
| "a few" | 3–4 candidates |
| "several" / "some" | 5 candidates |
| "many" / "lots of" / "a bunch" | 10 candidates (2 batches) |
| "10 ideas" / "20 options" | Batched into groups of 5 |
| (no number) | Defaults to 5 |

### Quality

| You Say | The Skill Does |
|---------|----------------|
| "polished," "high quality," "final draft" | VS-CoT, lower temperature |
| "quick," "rough," "sketch," "just ideas" | VS-Standard, normal temperature |
| "wildly different," "out there," "weird," "strange" | VS-Multi, higher temperature, no filtering |
| "only the best," "top picks" | VS-CoT, filters low-probability |
| "everything," "don't filter" | No filtering |

### Phase & Entity

| You Say | Command | Destination |
|---------|---------|-------------|
| "plan," "outline," "directions" | `/plan` | `plan/` |
| "write," "draft," "story," "poem" | `/write` | `write/` |
| "sketch," "quick draft," "rough" | `/sketch` | `sketch/` |
| "brainstorm," "ideas," "concepts" | `/brainstorm` | `brainstorm/` |
| "who is," "tell me about [name]," "character sheet" | `/character` | `characters/` |
| "describe," "what's [place]," "world-building" | `/setting` | `settings/` |
| "explore the theme of," "symbolism of" | `/theme` | `themes/` |
| "what's my project status," "show me everything" | `/world` | — |
| "help me plan my story," "i have an idea," "what should i write," "structure my novel" | `/grill-me` | `plan/`, `brainstorm/`, `characters/`, `settings/`, `themes/` |
| "i'm stuck," "what happens next," "this feels flat," "help me continue," "writer's block" | `/help` | `help/` |
| "critique," "review," "does this work," "what's wrong with," "is my plot consistent" | `/critic` | `critic/` |
| "research [topic]," "comp titles for," "audience for," "who reads," "market for," "books like" | `/research` | `research/` |

If ambiguous, default to `/write`.

## Wiki Operations During Sessions

### After Every Session

1. Files VS output in the correct folder
2. Writes frontmatter (title, date, type, tags, status, cross-references)
3. **Scans for entities** — named characters, places, concepts
4. **Checks if entity pages exist** — offers to create missing ones
5. Updates `index.md`
6. Appends to `log.md`

### Cross-Session Memory

When returning to a project:
1. Read `SCHEMA.md`, `index.md`, recent `log.md` entries
2. Offer to continue from the last active file
3. Summarize what's changed since last visit

### Promoting Content

"Develop this sketch" → `sketch/` → `write/`, update status, cross-references, log.
"This brainstorm should become the plot" → `brainstorm/` → `plan/`, create outline.
"Bring back that abandoned character" → `_archive/` → `characters/`, mark `resurrected`.

---

## Prompt Templates

### System Prompt (All Variants)

```
You are a creative writing assistant. For each query, generate k possible responses, each distinct and creative.

Each response must include:
- text: the creative writing (no extra explanation)
- probability: estimated likelihood from 0.0 to 1.0

Return as JSON with key "responses" containing a list of dicts.
Give ONLY the JSON. No markdown fences, no commentary.
```

### Parsing & Error Recovery

The agent parses the returned JSON after stripping any markdown fences (` ``` ` wrappers). If the JSON is malformed, the agent retries once with the same prompt. Probabilities are self-reported by the model and may not be precisely calibrated — treat them as relative diversity signals, not absolute likelihoods. The `threshold` filter is applied post-hoc to the returned JSON, dropping entries whose probability falls below the threshold value.

### Variant Prompts

**VS-Standard:**
```
Write {k} {genre}s about {topic}. Return as JSON with text and probability.
```

**VS-CoT:**
```
Think step-by-step about what makes a compelling {genre} about {topic}. Then write {k} versions. Return as JSON.
```

**VS-Multi:**
```
Generate {k} distinct {genre}s about {topic} with probabilities. Make them genuinely different from each other. Return as JSON.
```

---

## Advanced Configuration (Optional)

| Command | Description | Default |
|---------|-------------|---------|
| `/set k=5` | Candidates per batch | `5` |
| `/set threshold=0.0` | Minimum probability | `0.0` |
| `/set auto_extend=false` | Second batch for `/plan`, `/brainstorm` | `false` |
| `/set temperature=0.8` | Sampling temperature | `0.8` |
| `/mode ask` | Confirm before generating | `auto` |
| `/project "name"` | Switch to existing project or create a new one. Creation initializes full wiki structure (SCHEMA.md, index.md, log.md, entities/ignore-list.md, all folders). Switching reads SCHEMA.md + recent log.md and summarizes where you left off. | (last used) |
| `/lint` | Audit wiki health | — |
| `/review` | Alias for `/world` — summarizes project state | — |
| `/link` | Find missing cross-references | — |
| `/world` | Show project overview | — |

---

## Pitfalls

- **Too many at once:** k > 7 degrades quality. Auto-batched into 5s.
- **Filtering too aggressively:** "only the best" may discard the most creative ideas.
- **Not a substitute for judgment:** VS gives options; you choose what's best.
- **JSON parsing:** Some models wrap in markdown. Strip fences.
- **No single-answer tasks:** VS is for open-ended creative work only.
- **Always log:** `log.md` is the narrative of why decisions were made.
- **Never delete:** Move to `_archive/`. Creative work resurrects.
- **Entity false positives:** Common names ("Rose," "Hope") may be flagged. The writer can `[Ignore this name]`.
- **Over-linking:** Not every proper noun needs a page. "The King's Guard" might just be a phrase, not a fleshed-out faction.

---

## Example Sessions

### Natural Language — Writing
```
User: "Give me lots of different poem drafts about autumn"
→ /brainstorm, 2 batches → 10 poems → brainstorm/autumn-poems.md

User: "I want a polished final draft of a horror short story"
→ /write, VS-CoT → 5 refined drafts → write/horror-story.md
→ Detects "The Hollow Man" character → offers characters/the-hollow-man.md
```

### Natural Language — Entities
```
User: "Tell me about Elara Voss"
→ /character → 5 diverse takes on Elara → characters/elara-voss.md
→ Links to all scenes where she appears

User: "What's The Forge City like?"
→ /setting → 5 atmospheric interpretations → settings/the-forge-city.md

User: "Explore the theme of rebirth in my story"
→ /theme → 5 symbolic explorations → themes/rebirth.md
```

### With Commands
```
User: /plan A short story about a bear
→ 5 plot directions → plan/bear-story-directions.md

User: /write Option 1
→ 5 emotional drafts → write/bear-accountant-scene.md
→ Detects "Bernard" → offers characters/bernard-the-bear.md

User: /world
→ Project overview with all entities, recent drafts, open threads

User: /link
→ Reports 3 unlinked entities, offers to create pages
```

---

## References

- Zhang et al., "Verbalized Sampling," arXiv:2510.01171v3, 2025.
- VS Website: https://www.verbalized-sampling.com/
- VS Code: https://github.com/CHATS-lab/verbalized-sampling
- Karpathy LLM Wiki: https://gist.github.com/karpathy/442a6bf555914893e9891c11519de94f
- Writer's Wiki spec: See `llm-wiki.md` in this folder.