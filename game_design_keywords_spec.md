# Game Design & Engineering Keywords Spec (Agent Handoff)

> **Scope:** Context-free, style-agnostic design and engineering keywords for auditing, prototyping, and refining a **one-thumb, mobile-portrait, split-arena action-parry arcade game**.

---

## 1. Kinesthetics & Zero-Latency Input Craft
- **Zero-inertia displacement:** direct positional delta vs. velocity integration (zero acceleration ramp, zero deceleration coasting, zero knockback drift)
- **Control topology:** 1:1 relative trackpad drag, tethered/dynamic-follow stick, fixed floating stick, deadzone shaping, **reversal slack elimination**
- **One-thumb input overloading:** hold-to-steer vs. release-to-execute disambiguation, **sub-threshold safe abort** (repositioning thumb without false penalty)
- **Portrait thumb-occlusion ergonomics:** bottom-third touch comfort, sightline clearance above thumb
- **Input resilience:** `pointercapture` safety guards, window-scoped move/up/cancel listeners, window `blur` cleanup, `touch-action: none`, modal tap-debouncing
- **Input-to-photon discipline:** fixed/clamped delta-time simulation, DPR-aware canvas scaling, zero visual-lag sprite smoothing

## 2. Parry Frame Data & Combat Economy
- **Frame-data anatomy:** startup frames, active parry window, whiff/recovery vulnerability
- **Tiered timing windows:** forgiving outer guard window vs. tight inner "just-frame" perfect sweet spot
- **Bowstring tension loop:** hold/move-to-charge buildup, graze-to-spike acceleration, spend-on-release commitment
- **Anti-spam gating:** minimum charge floor, whiff resource burn vs. earned combo/cooldown resets
- **Risk-reward proximity economy:** grazing / near-miss rewards, greed-vs-safety positioning, multiplier retention timers
- **Input buffering & grace windows:** preventing perceived "dropped releases" during hitstop or micro-stutters

## 3. Split-Arena & Volley Geometry
- **Territorial zoning:** hard centerline divider, boundary pressure, lane control, cross-arena spacing
- **Volley kinematics:** reflection angle control, subtle aim-assist magnetism vs. manual directional deflection
- **Rally escalation:** speed, size, pierce, and damage ramping on consecutive returns
- **Movement forcing:** patterns that punish corner-camping vs. patterns that reward weaving across lanes
- **Asymmetric threat taxonomy:** steady lane pressure, telegraphed snipers, re-parryable heavy projectiles, split-arena area denial

## 4. Combat Readability, Telemetry & Fairness
- **Figure-ground contrast:** clear visual separation between low-noise playable floor, static arena boundaries, and high-priority moving threats
- **Functional state signaling:** unmistakable visual differentiation separating hostile, heavy/re-parryable, friendly/reflected, and max-charge states
- **Hurtbox-hitbox asymmetry:** tiny precision core hurtbox paired with generous graze and parry envelopes
- **Swept / continuous collision detection:** segment-to-circle checks to eliminate fast-drag tunneling
- **Anticipation & telegraphing:** wind-up poses, aim sightlines, shrinking timing rings, pitch-rising audio tells
- **Diegetic world-space UI:** avatar-anchored charge arcs, threshold ticks, and active stance indicators so eyes never leave the character
- **VFX restraint:** capping particle density, flash opacity, and trail lifetime so effects never obscure incoming hitboxes

## 5. Game Feel ("Juice") & Sensory Payoff
- **Hitstop / impact freeze-frames:** brief pause scaled to parry tier (Good vs. Perfect vs. Max)
- **Impact frames:** 1–2 frame high-contrast flash or silhouette snap on critical deflects
- **Trauma-based micro camera shake:** sharp impulse with fast exponential decay (never disorienting spatial tracking)
- **Motion language:** squash-and-stretch, directional spark cones, concentric shockwave rings, clean projectile trails
- **Harmonic audio scaling:** ascending pitch/chordal clangs tied to streak length, rising tension cues on charge milestones

## 6. Boss Choreography, Pacing & Score-Attack Depth
- **Accessible survival floor vs. high-score mastery ceiling:** approachable clear path paired with deep streak, precision, and multi-parry scoring hooks
- **Attack cadence & breathing room:** alternating tense dodge phases with explosive counter-volley payoff windows
- **Multi-phase boss choreography:** distinct readable attack phases, volley exchanges where bosses return shots, escalating tempo
- **Herd-and-harvest scoring:** rewarding players who weave to cluster threats into a single multi-parry release
- **Build-breaking synergy modifiers:** stackable upgrades that transform shot geometry (splits, ricochets, trails, novas)
- **Competitive mode isolation:** separating meta-progression perks from a clean "Pure Score" leaderboard mode

## 7. Prototyping & Mobile Production Discipline
- **Toy-first validation:** prove raw control snap and parry feel in a stripped sandbox before layering progression
- **Live feel-tuning instrumentation:** runtime sliders/toggles for sensitivity, stick leash, and charge curve
- **Explicit finite state machine:** strict state transitions (`title` / `play` / `pause` / `draft` / `gameover`)
- **Human-thumb playtest simulation:** accounting for human reaction latency (~200–250ms), thumb fatigue, and recovery beats