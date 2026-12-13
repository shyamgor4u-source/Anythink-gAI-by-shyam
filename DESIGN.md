# Anythink/g AI · DESIGN.md (v2)

The design contract for the redesigned promo site, written from `storyboard-v1.tsx` (decisions as of 7 Dec 2026, assistant renamed to **Friday** on 11 Dec 2026). A coding agent should follow it exactly.

## Concept
One thought becomes everything. The visitor drops a single gold thought into a liquid ocean and follows one career as it turns into hiring, dashboards, small builds, a love story and the platforms being built now, ending with the person who built it all.

- **The Thinker**: a faceless body of flowing liquid chrome with a gold rim light. It stands for the builder; in F12 it turns and resolves into Shyam (Formal / Leadership outfit).
- **The visitor** holds the thought and chooses what kind it is. Each choice reshapes the liquid world.
- **One linear story** (updated 12 Dec 2026): career start → CIGNEX → reports → small projects → The Parallel Us → now building → Friday → the Builder → the last question.
- **Scene rule**: one headline, at most three short lines, one click that visibly changes the world. 100dvh, no scrolling inside a scene.

## Identity (centralized)
| Item | Value | Where |
|---|---|---|
| Wordmark | `Anythink/g AI`: italic Instrument Serif, the `/` in Gold #E0B15A, a space before AI | `src/config/brand.ts` (`BRAND`), `src/components/Wordmark.tsx` |
| Assistant | **Friday** (wake phrase "Wake up Friday"). One edit to `ASSISTANT_NAME` renames it everywhere | `src/config/brand.ts` |
| Person | Shyam Gor · Global Manager, Resource & Talent Management at CIGNEX, Ahmedabad · 13+ years | `PERSON` |
| Contact | shyam.gor@outlook.com | `PERSON.email` |

## Palette
| Token | Hex | Role |
|---|---|---|
| Night | #070605 | Page canvas; the liquid floor |
| Paper | #F3EFE6 | Headlines, body text, solid buttons |
| Gold | #E0B15A | The slash, rim light, the droplet; the gold branch (molten gold in F08–F10) |
| Ribbon red | #A3221C | The Parallel Us chapter only (F06–F07) |
| Signal cyan | #7FD3E6 | Career, reports, co-pilot and Friday |
| Ash | #A39C91 | Eyebrows, captions, inactive story thread |

Red and cyan appear only inside their own branch, so a click visibly changes the world's colour. F07 hands red over to gold as its cards flip.

## Typography (Google Fonts, loaded in `index.html`)
| Role | Face | Used for |
|---|---|---|
| Logotype + accent word | Instrument Serif (italic) | `Anythink/g AI`, one accent word per headline |
| Display | Space Grotesk | Scene headlines: very large, short, tight tracking |
| Body / UI | Inter | Lines, buttons, captions |
| Hindi | Tiro Devanagari Hindi | The Parallel Us line in F06 |

## Motion principles
1. **One click, one change.** Every click visibly changes the world: colour, figure, or the liquid itself. Never a dead click.
2. **Liquid is the transition.** Scenes never cut: a radial liquid wipe with a noisy, glowing rim expands from the click point while the old scene melts out (blur + fade) and the new one rises in.
3. **The figure anchors the camera.** It stays in the right two-thirds; text lives in the empty left third (on phones the key frame is a band above, text below).
4. **Slow world, quick response.** Ambient loops run 8–12 s; click reactions start within 100 ms.
5. **Light, not shadow.** Depth from rim light, god rays, reflections and glows. No drop shadows.
6. **Reduced motion is a still film.** Same scenes, still key frames, crossfades.

## The living stage (`src/stage`)
- Three.js full-screen quad with one fragment shader (`liquid.glsl.ts`): procedural sky, breathing god rays, a horizon line, a perspective mirror ocean with fbm waves and glints, up to 16 cursor/click ripples, film grain, a slow vignette, and a legibility shade on the text side.
- Key frames (`/images/f01-thinker.jpg`, `f02-crossroads.jpg`, `f04-parallel-us.jpg`, `f10-director-studio.jpg`) are sampled *through* the liquid (noise flow + ripple refraction), graded toward the branch light.
- Mood light per scene: Night+Gold (entry, career start, ending), Ribbon red (F06–F07), Signal cyan (F03–F04, F08, F11 with a sound-wave floor), Molten gold (F05, F09–F10).
- Scenes steer the stage through `stageControl.ts` (tint, drain, boost, wave, wipe origin) and `lib/bus.ts` (`ripple(x, y, strength)`).
- **Fallback**: `prefers-reduced-motion`, no WebGL, or a lost context → `StaticStage` (key frames + atmospheric gradients + CSS grain, 1.2 s crossfades). Canvas scenes render a single still frame.

## Sound (`src/audio/foley.ts`)
Off by default; the corner toggle turns it on. Pure Web Audio synthesis, zero audio files: droplet plop (pitch-swept sine), ripple shimmer (detuned sines with tremolo), orb swell, metallic liquid click (inharmonic partials), pour/rain (filtered noise), HUD tone (F11), a reveal swell (F12) and keystroke drips (F13), all through a short synthetic reverb.

## Persistent chrome
- Top-left wordmark → F01. Top-right **Sound** toggle and **Index** (full scene map overlay, visited marks, Esc closes).
- Bottom **story thread**: one segment per scene (14), coloured by branch; visited ones fill, the current one glows.
- Navigation: URL hash per scene, browser back/forward, ←/→ keys, horizontal swipe. Old hashes (`#ojas`, `#crossroads`, `#banaras-2005`, `#hiring`, `#services`) redirect.

| Scene | Hash |
|---|---|
| F00 Prelude | `/#prelude` |
| F01 The Thinker | `/#thinker` |
| F02 Where it started, 2010 | `/#career-start` |
| F03 CIGNEX, 2014 to today | `/#cignex` |
| F04 Power BI, Looker Studio & reports | `/#reports` |
| F05 Small projects | `/#projects` |
| F06 The Parallel Us | `/#parallel-us` |
| F07 Made with AI | `/#made-with-ai` |
| F08 Workforce management & recruiter co-pilot | `/#copilot` |
| F09 The Creative Intelligence Platform | `/#creative-intelligence` |
| F10 Video & image generation | `/#studio` |
| F11 Friday wakes | `/#friday` |
| F12 The Builder | `/#builder` |
| F13 A gift for you | `/#gift` (aliases /#free, /#pack, /#skills) |
| F14 Your thought next | `/#contact` |

## Scenes (one linear story, in Shyam's order)
**F00 Prelude** and **F01 The Thinker**: unchanged look. *Drop the thought* → F02.

**F02 Where it started** (night/gold). Timeline 2010 Mumbai (Vodafone, CSR) → 2010–12 (R.K. Associates, first recruiting and training staff) → 2013 Ahmedabad (Equuleus, Senior Consultant → Team Manager, Recruitment & HR Supervisor). Click a stop to read it.

**F03 CIGNEX** (cyan). A six-rung role ladder from Talent Acquisition Executive (Annual Award 2015) to Global Manager, Resource & Talent Management (Oct 2023–present). Reaching the top lights the verified outcomes: 75–85% offer-to-join (12+ quarters), bench under 8%, 50%+ non-agency hiring. LinkedIn link; HRAI and topmate.io mentioned.

**F04 Reports** (cyan). Four tabs morph one board: Spreadsheets → Power BI → Looker Studio → Leadership reports. Charts are labelled *Illustrative*.

**F05 Small projects** (gold). Six moulds: AI Survey Platform, Reconcify, AI Resource Management App, Websites, Landing pages, AI agents & workflows.

**F06 The Parallel Us** (red). Hindi line typed grapheme by grapheme, a gallery of four real stills from Episode 1 (`/images/parallel-us-snap-1..4.jpg`) plus the Episode 1 thumbnail; YouTube channel and Instagram links. **F07 Made with AI** flips the filmstrip.

**F08–F10 Now building** (three capabilities, described, not named): AI-powered workforce management & AI recruiter co-pilot; The Creative Intelligence Platform (business brain, coming later); Video & image generation with prompt writing and director's cuts (*Getting ready for Pilot*).

**F11 Friday**, **F12 The Builder** (links: LinkedIn, X, YouTube, Instagram TheParallelUs, Email), **F13 A gift for you** (unwrap the box, 10 skill chips, download gift/anythinkg-ai-everyday-skills.zip), **F14 Contact**.

**F10 reel**: four AI-generated movie stills of Shyam on the Empire State Building, framed as film takes (letterbox, slate, timecode). Click, Enter or arrow keys cycle with a crossfade; the active 16:9 still becomes the stage key frame via stage.still.

## Guardrails
- No live prices, checkout or payment UI anywhere. The studio stays *Getting ready for Pilot*; the co-pilot stays *In development*; the business brain stays *Coming later*.
- The three platforms are described by what they do; no product or brand names for them.
- Friday is the assistant Shyam is building for himself, not a product.
- Only verified career facts from linkedin.com/in/shyamgor and the verified links above. External links open in a new tab.
