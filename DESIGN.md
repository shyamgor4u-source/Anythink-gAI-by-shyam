# Anythink/g AI · DESIGN.md (v2)

The design contract for the redesigned promo site, written from `storyboard-v1.tsx` (decisions as of 7 Dec 2026, assistant renamed to **Friday** on 11 Dec 2026). A coding agent should follow it exactly.

## Concept
One thought becomes everything. The visitor drops a single gold thought into a liquid ocean and follows it as it turns into a love story, an assistant, a business and finally the person who built it all.

- **The Thinker**: a faceless body of flowing liquid chrome with a gold rim light. It stands for the builder; in F11 it turns and resolves into Shyam (Formal / Leadership outfit).
- **The visitor** holds the thought and chooses what kind it is. Each choice reshapes the liquid world.
- **Three branches** from one crossroads: a feeling (The Parallel Us), a problem (Friday, and the hiring co-pilot), a dream (Slatora, SlatoraEdits, build services). Every branch ends in the Builder reveal and the same last question.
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
| Ribbon red | #A3221C | The Parallel Us branch only (F03–F05) |
| Signal cyan | #7FD3E6 | Assistant and hiring branch only (F06–F07) |
| Ash | #A39C91 | Eyebrows, captions, inactive story thread |

Red and cyan appear only inside their own branch, so a click visibly changes the world's colour. F05 hands red over to gold as its cards flip.

## Typography (Google Fonts, loaded in `index.html`)
| Role | Face | Used for |
|---|---|---|
| Logotype + accent word | Instrument Serif (italic) | `Anythink/g AI`, one accent word per headline |
| Display | Space Grotesk | Scene headlines: very large, short, tight tracking |
| Body / UI | Inter | Lines, buttons, captions |
| Hindi | Tiro Devanagari Hindi | The Parallel Us line in F04 |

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
- Mood light per branch: Night+Gold (entry, ending), Ribbon red (F03–F05), Signal cyan (F06–F07, plus a sound-wave floor in F06), Molten gold (F08–F10, stronger horizon).
- Scenes steer the stage through `stageControl.ts` (tint, drain, boost, wave, wipe origin) and `lib/bus.ts` (`ripple(x, y, strength)`).
- **Fallback**: `prefers-reduced-motion`, no WebGL, or a lost context → `StaticStage` (key frames + atmospheric gradients + CSS grain, 1.2 s crossfades). Canvas scenes render a single still frame.

## Sound (`src/audio/foley.ts`)
Off by default; the corner toggle turns it on. Pure Web Audio synthesis, zero audio files: droplet plop (pitch-swept sine), ripple shimmer (detuned sines with tremolo), orb swell, metallic liquid click (inharmonic partials), pour/rain (filtered noise), HUD tone (F06), a reveal swell (F11) and keystroke drips (F12), all through a short synthetic reverb.

## Persistent chrome
- Top-left wordmark → F02. Top-right **Sound** toggle and **Index** (full scene map overlay, visited marks, Esc closes).
- Bottom **story thread**: 13 segments coloured by branch; visited ones fill, the current one glows.
- Navigation: URL hash per scene, browser back/forward, ←/→ keys, horizontal swipe.

| Scene | Hash |
|---|---|
| F00 Prelude | `/#prelude` |
| F01 The Thinker | `/#thinker` |
| F02 Three thoughts | `/#crossroads` |
| F03 Banaras, 2005 | `/#banaras-2005` |
| F04 Mumbai Central, 2026 | `/#parallel-us` |
| F05 Made with AI | `/#made-with-ai` |
| F06 Friday wakes | `/#friday` (old `/#ojas` links redirect) |
| F07 Hiring, with a co-pilot | `/#hiring` |
| F08 Slatora | `/#slatora` |
| F09 SlatoraEdits | `/#slatora-edits` |
| F10 We build it for you | `/#services` |
| F11 The Builder | `/#builder` |
| F12 Your thought next | `/#contact` |

## Scenes
**F00 Prelude: the drop** (Entry). Black; a gold droplet falls into the mirror floor, rings spread, the wordmark forms out of blur and the slash flashes gold once. "Every click changes the story." Button *Enter the story*; click anywhere or Enter → the droplet rises and the camera dives → F01. *Skip intro* jumps to the finished state.

**F01 The Thinker** (Entry). Key frame of the chrome figure through the liquid, cursor parallax + ripple trail, a hovering droplet over the palm. Headline "Anything you can think, you can build." Line: "This is the story of one thought…". *Drop the thought* → the droplet falls, splits into three orbs → F02.

**F02 Three thoughts** (Crossroads). Three liquid orbs over the figure's raised hand: red (ribbon inside) *I feel something*, cyan (holo rings) *I need a hand* (Friday, and a hiring co-pilot), gold (geometry) *I want to make something*. Hover swells one, drains the other two, tints the floor; visited branches carry a thin gold ring. Click → the orb floods the screen → F03 / F06 / F08. *Skip to the person behind it* → F11.

**F03 Banaras, 2005** (red). Sepia rain world: droplets bead and run down the glass, rain streaks, a red silk ribbon drifting toward the cursor. "Two people. One childhood. Different lives." *Jump 21 years* → ribbon pulls taut, the scene smears sideways → F04.

**F04 Mumbai Central, 2026** (red). Platform-light streaks; a red ribbon bookmark. "Twenty-one years later, they meet again." Hindi line typed grapheme by grapheme: प्यार ग़लत नहीं था... बस ज़िंदगी ग़लत वक़्त पर मिली। then the subtitle "The love wasn't wrong. Life just came at the wrong time." *Watch on YouTube* (https://www.youtube.com/watch?v=WWgrFGLodHE&t=215s, Episode 1 at 3:35) and *Follow on Instagram* (https://instagram.com/theparallel_us) open new tabs; *How it was made* → F05.

**F05 Made with AI** (red → gold). Filmstrip of liquid-glass cards (Script, Character sheet, Voice, Final shot) that ripple and flip; each flip shifts the accent from red toward gold. *Open the studio* → F09, *Choose another thought* → F02.

**F06 Friday wakes** (cyan). Holographic HUD ring orb over a cyan sound-wave floor. "Say Friday. It wakes." Four taps: Asleep ("Waiting for 'Wake up Friday', or a clap.") → Listening → Thinking ("Reading only; nothing is sent.") → *Approve, edit or cancel?* card slides up. Approve → F07; Edit makes the draft editable; Cancel returns to Asleep ("Nothing was sent."). Framed as the assistant Shyam is building for himself, not a product for sale.

**F07 Hiring, with a co-pilot** (cyan). Droplet constellation, one per person. Chips *Find* (scan), *Screen for context* (cluster by fit), *Match* (gold threads to a role), *Plan the bench* (groups). Status *In development*. *Meet the builder* → F11, *Choose another thought* → F02.

**F08 Slatora** (gold). Gold horizon, liquid gold gathering toward a pulsing brain-like core labelled *Zenith · Coming later*. Hover/click brightens it and holds the label; it opens nothing. No feature map, no module list. *Open the studio* → F09.

**F09 SlatoraEdits: the Director's studio** (gold). Panes *Prompt to video* (prompt types, motion appears, model choice + "credit cost shown before submit", submit pulse, no prices), *Your media* (your frame slides in, private), *Storyboard and stills* (grid sketches itself), *Director assistance* (brief from prompts + feedback; extend/edit/remake; lipsync, voice, transcript, effects as they're validated). Each changes the preview and the low review-and-download tray. Status *Getting ready for Pilot*. No checkout. *Build with us* → F10.

**F10 We build it for you** (gold). Six moulds pour gold and set into shapes: AI agents (orb), AI workflows (chain), AI automation (gear), Websites (window), Landing pages (slab), Apps (phone), each with its one line. *Start a build* → F12, *Meet the builder* → F11.

**F11 The Builder** (ending). Red, cyan and gold threads wind in; a timeline ribbon unrolls (13+ years); chrome resolves into `/images/shyam-headshot-formal.jpg`. Bio, links (LinkedIn, X, YouTube, Instagram TheParallelUs, Instagram @toolsyourway, Email) in new tabs, *What will you think next?* → F12.

**F12 Your thought next** (ending). The cursor becomes a droplet; each keystroke drips a ripple. Form *Name · Email · Your idea, in one line* → *Send the thought* opens a prefilled mailto to shyam.gor@outlook.com and shows a droplet-drop confirmation. *Replay the story* → F02 (visited orbs ringed).

## Guardrails
- No live prices, checkout or payment UI anywhere. SlatoraEdits stays *Getting ready for Pilot*; the hiring platform stays *In development*; Zenith stays *Coming later*.
- Friday is the assistant Shyam is building for himself, not a product.
- Only the verified links above. External links open in a new tab and keep the scene.
- Reference images are concept frames; the site's world is the real-time liquid.
