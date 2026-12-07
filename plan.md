# VFX Keys — implementation and design plan

## Product direction

VFX Keys is a fast, expressive mobile keyboard companion for exploring animated keyboard themes, switching between normal and decorative font styles, previewing typing interactions live, and receiving device-friendly notifications when a new app update is available.

## Design

**Chosen direction: Neon kinetic utility deck.** The interface treats keyboard styling like a compact creative instrument: dark ink surfaces, bright signal colors, restrained glow, and small motion cues that make controls feel alive without slowing one-handed use.

- **Design Movement:** Neo-brutalist mobile control surface with arcade-grade neon accents.
- **Core Principles:** Make the keyboard preview the hero; keep every control within thumb reach; use contrast and rhythm instead of heavy decoration; make state changes obvious in one glance.
- **Color Philosophy:** Ink navy and graphite create a calm canvas for expressive choices. Electric violet, cyan, and acid-lime accents signal interaction and separate theme families without making the app feel noisy.
- **Layout Paradigm:** A vertical studio rail: identity and update signal at the top, one dominant preview, then short horizontal control rails and theme cards. Avoid dense dashboards and oversized centered marketing blocks.
- **Signature Elements:** A slanted “VFX” wordmark treatment, tiny live status LEDs, and keycaps with a soft inner glow that changes with the active theme.
- **Interaction Philosophy:** Taps should feel immediate. Theme selection applies instantly, favorites persist, motion can be softened or paused, and every control has a clear active state.
- **Animation:** Use low-amplitude opacity and scale loops in the preview, with no animation on the main navigation. Motion presets are “Off”, “Soft”, and “Pulse” so the user controls energy and accessibility.
- **Typography System:** Use a bold system display face for headings, system sans for UI labels, and monospace or serif previews for decorative text. Font controls are explicitly labeled rather than inferred from visual styling.
- **Brand Essence:** A tiny keyboard lab for people who want their everyday typing to look and feel more like them. Personality: kinetic, precise, expressive.
- **Brand Voice:** Short, confident, and tactile. Example lines: “Make every key feel like yours.” and “Motion on. Noise off.”
- **Wordmark & Logo:** A compact “VFX” monogram built from three offset keycap blocks, with a small signal spark breaking the top-right edge.
- **Signature Brand Color:** Electric violet `#8B5CF6`, paired with cyan `#22D3EE` as the active interaction light.

## Implementation approach

- Preserve the fixed Expo Router / React Native / TypeScript / NativeWind starter and use platform-safe React Native components.
- Add a shared `KeyboardStudioProvider` backed by AsyncStorage for the selected theme, font style, motion preset, and favorite themes.
- Define keyboard themes, font styles, key rows, and preset combinations in `constants/keyboard.ts` so the gallery and studio use the same source of truth.
- Build a reusable `KeyboardPreview` component with Animated opacity/scale layers and a realistic compact key grid.
- Replace the starter tab with a three-tab mobile flow: Studio, Themes, and Updates.
- Add a small public `/api/app/update` server route that returns the latest app version and release notes. The client checks it on the Updates tab, falls back to bundled update metadata if offline, and persists the last checked version.
- Use `expo-notifications` on native platforms for opt-in device alerts. Web/Preview remains fully usable with an in-app notification center and explains when native alerts are unavailable.
- Keep dependencies within the installed starter set; no extra library is needed for gradients because the visual system uses layered Views and Animated opacity.

## Project structure

- `app/(tabs)/_layout.tsx` — tab navigation and update badge.
- `app/(tabs)/index.tsx` — main Studio screen with live preview and controls.
- `app/(tabs)/themes.tsx` — theme gallery, quick apply, and favorites.
- `app/(tabs)/updates.tsx` — update feed, check-now flow, and device alert preference.
- `components/keyboard-preview.tsx` — reusable animated keyboard preview.
- `constants/keyboard.ts` — theme, font, key row, and preset definitions.
- `lib/keyboard-context.tsx` — persisted studio state shared by all tabs.
- `lib/updates.ts` — update metadata, version comparison, and API fallback logic.
- `lib/notifications.ts` — platform-gated notification permission and scheduling helpers.
- `server/_core/index.ts` — lightweight update metadata endpoint.
- `assets/images/*` — VFX Keys launcher, splash, adaptive icon, and favicon artwork.

## Serving and verification

Metro and the API remain platform-managed on ports 8081 and 3000. The app will be checked with TypeScript diagnostics, the existing package check, the database sync command required by the starter, and HTTP health/update endpoint requests. The delivered code will be committed to the managed canonical remote on `main`.
