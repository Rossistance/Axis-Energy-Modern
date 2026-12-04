# Axis Energy design framework (prototype D)

The rules the whole site follows, distilled from ten review rounds on the home page with Ross (2026-12-03). Every new template is built to this file; anything it doesn't cover is decided with Ross and added here. Source of truth for the approved look: the home page at `http://localhost:4400/d/`.

---

## 1. Principles

Ross's rules, in his words where he gave them.

1. **Keep the photo open.** Nothing sits in the middle of a photo ("it can't sit in the middle of the screen", round 4). Copy, diagrams and controls hug the edges.
2. **Fades and lines stop at the copy.** A navy fade "only needs to extend out into the photo if the copy extends that far" (round 5). Lines and diagrams never poke into the picture.
3. **Nothing covers copy.** Cards, callouts and pop-ups move off the text they would hide (round 10, map card).
4. **Bold enough to see, never faint.** Subtle motion that reads as "nothing changed" fails ("it still looks bland", round 2). Motion must be visible at a glance, then settle.
5. **Seen, not missed.** Motion starts when the element is well into view and runs slowly enough to watch; nothing finishes before the visitor arrives (round 2).
6. **Motion explains.** Use it for a process (the flow, process steps), proof (figures, projects, history) or place (the globe). Not as decoration.
7. **Copy stays verbatim.** Layout and motion change; words do not, unless Ross rewrites them.
8. **Every effect has an end state.** Reduced motion shows the finished state at once; without JavaScript the page reads in full.

## 2. Tokens

Use these names; never hard-code a value a token covers. (Moved into `src/styles/tokens.css` in step 2.)

### Colour
| Token | Value | Use |
| --- | --- | --- |
| `--d-base` | `#ecf4f5` | Page background behind light sections (faint aqua off-white, round 6/10) |
| `--d-band` | `rgba(233, 242, 246, 0.7)` | Tinted bands; lets the cursor light through |
| `--d-scrim` | `rgba(0, 35, 82, 0.96 → 0)` | Navy fade over photos, measured to `--copy-end` |
| `--d-light` | `rgba(90, 169, 230, 0.3)` | Cursor light and white-space pools: blue, never green on white |
| `--aqua-400` / `--aqua-200` | brand | Lines, beams, active states on navy |
| `--brand-green-bright` | brand | Energized and O&M states on navy |

### Glass
| Token | Recipe | Use |
| --- | --- | --- |
| `--d-glass-light` | white 0.66–0.8, blur 20–24px, saturate 180%, 1px white inner highlight | Header, menus, map card, highlighted key rows, pills |
| `--d-glass-dark` | navy 0.4, blur 18px, saturate 160%, 1px white 0.18 border + inner highlight | Carousel caption and controls, anything on a photo |

Glass only where something floats over content. Never on content cards or text blocks.

### Motion
| Token | Value |
| --- | --- |
| `--m-ease` | `cubic-bezier(0.16, 1, 0.3, 1)` (settle) |
| `--m-snap` | `cubic-bezier(0.2, 0.9, 0.1, 1)` (set in place) |
| Durations | entrances 0.9–1.4 s; wipes 1.25–1.6 s; micro 200–550 ms |
| Stagger | 120 ms between items; 70 ms between heading words |
| Trigger line | element top passes 78% of the viewport (`rootMargin: 0 0 -22% 0`); end-of-page fallback shows anything still waiting |
| Switch cadence | 0.28 s between switches; surge 1.1 s after the last |

## 3. Type and layout

- **Hero and page titles fit on one line** on desktop; size scales with the viewport (`clamp`).
- **Tagline tucked under the title** (≈0.35rem gap). The statement starts a new group with the paragraph it introduces.
- **Body copy beside a photo wraps at ≤ 31rem.** Left-aligned on desktop; centred stacks stay on phones.
- **Actions sit at the bottom of a hero**, above any credentials bar; the content between centres itself.
- **Hero bottom bar**: credentials on the left; caption and controls on the right in one line.
- **Highlight pills**: small (0.66rem), stacked at the far right, swing in, float, colour drifts, stay solid on hover.
- **Desktop heroes fit the first screen** (height = viewport under the header); short screens tighten type before anything is cut.
- **Navigation**: every item follows one spacing rule; a chevron sits inside its item's pill.

## 4. Motion vocabulary

Each move: when to use it, what it does, its rest state. All live in `src/scripts/motion-d.ts` and `src/styles/motion-d.css` and are attached with data attributes.

| Name | Attribute | Use for | Behaviour |
| --- | --- | --- | --- |
| Rise | `data-m="rise"` (default for `data-reveal`) | Single blocks | Up 48px, fade in, 1.1 s |
| Wipe | `data-m="wipe"` / `wipe-x` | Photos, panels, bars | Clip opens from bottom / left, 1.6 s snap |
| Split heading | automatic on section and page `h1`/`h2` | Headings | Each word rises from its own mask, 70 ms apart |
| Stagger | `data-m-stagger` (default for `data-reveal-group`) | Card rows, lists | Children rise one by one, 120 ms |
| Odometer | `data-count` / `data-odometer` | Figures | Digits roll to the exact final text, 2.2 s |
| Scrub | `data-scrub` (sets `--p`) | Timelines, process rails | Fill tracks scroll position |
| Focus list | `data-focus-list` | Commitments, history | Item at the reading line full strength, others 38% (desktop) |
| Parallax | `data-parallax="0.2–0.32"` | Photos inside their frame only | Drifts with scroll, frame extended so no edge shows |
| Stamp · type · comet | partnership label | Section-defining labels | Word stamps in, next word types out, a comet streaks under and leaves a line |
| One-line diagram | `OneLineDiagram` (step 2) | Any process: sources → hub → outcomes | Bracket gathers sources, stem to hub, bus to targets, a switch closes on each drop left to right, wire and target energize, then a surge through all |
| Photo carousel | `HeroCarousel` | Project photos | Wipe in from the right, Ken Burns inside, caption rises after; pauses only on the project link or keyboard focus |
| Globe | `FootprintMap` | Place and footprint | Spin-in, land, phase beams with matching key-row beams, focus, pull back; drag, pinch, hover-dwell zoom, pin cards |
| Shimmer | header | Brand moment | Logo shine, header edge streak, menu glow; home page only, first visit or reload |

## 5. Components

| Component | Rule |
| --- | --- |
| Header | Liquid glass; hides on scroll down, returns on scroll up; never hides while a menu or focus is inside it |
| Menus | Light glass; items arrive 40 ms apart |
| Buttons | Fill sweeps in on hover; pull toward the pointer capped at 4px across, 3px down; press 1px |
| Cards | Tilt toward the pointer (≤ 6–8°) with a soft spotlight; photos inside zoom 6% slowly on hover |
| Text links | Underline draws from the left |
| Page hero | Photo wipes open and settles; words rise; green rule draws under the title; photo drifts with scroll; fade sized to the copy |
| Contact band | Current runs along three lines; a glow follows the pointer |
| Detail card | Opens from a selected point with a drawn line; sits inside its container, in the corner away from the point; never over copy |
| Cursor light | 900px soft blue glow follows the pointer over light sections on `--d-base` |
| Map key | Rows light, gain glass and a running beam while their phase plays |

## 6. Don'ts

- Don't place anything in the middle of a photo.
- Don't let fades, lines or diagrams run past the copy into the picture.
- Don't let a card, callout or pop-up cover copy.
- Don't use green light on white or near-white backgrounds.
- Don't use the same fade-up on every section.
- Don't make motion so subtle it reads as nothing, or so fast it is over before it is seen.
- Don't add counters like "01 / 06", "scroll to explore" cues, or page-wide parallax.
- Don't play the logo shimmer on inner pages.
- Don't add or change copy without Ross.
- Don't ship an effect without its reduced-motion and no-JavaScript end state.

## 7. Applying it to a template

1. List the template's components and map each to a vocabulary row and a component rule above.
2. Check the principles: photo open, fades and lines stop at the copy, nothing covers copy.
3. Build in the prototype worktree (dev server `:4410`, base `/d`).
4. Screenshot at 1440×900, 1280×720, 390×844; run `.shots/check.mjs` on the template's pages (console errors, overflow, nothing left hidden, reduced motion).
5. Send Ross the link and shots; apply his markups; commit; log in `PROGRESS-D.md`.
