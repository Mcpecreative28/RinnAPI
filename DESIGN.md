# RinnAPI — Design System

> A payment infrastructure brand built around clear routes, accountable movement, and financial precision.

## 1. Visual direction

**Swiss financial terminal, made approachable.** The interface combines editorial restraint with the density and clarity of a financial instrument. It should feel engineered, calm, and legible rather than futuristic or ornamental.

Reference synthesis:
- **Sensus** — a human, natural visual identity for complex payment infrastructure; use warmth without becoming lifestyle branding.
- **Corefy** — a repeatable grid and illustration system that can scale across a large product site.
- **PayAtlas** — navigation and routing as a memorable brand metaphor.
- **Stripe / Adyen** — direct product storytelling and disciplined technical communication, not copied visual styling.

No reference is copied literally. RinnAPI uses its own mark, proportions, palette, and information architecture.

## 2. Brand mark

The RinnAPI symbol is an original routing-knot: two continuous paths crossing through a central transaction point, with a deliberate open exit. It represents a payment request entering the network, being routed, and returning with a clear state.

Rules:
- The symbol must work without the wordmark at 16px, 24px, 32px, and 64px.
- Use the standalone symbol for favicon, app icon, loading state, and dashboard rail.
- Use the custom symbol beside the RinnAPI wordmark in the main navigation.
- Never replace the symbol with plain text, a generic coin, card, shield, or lightning icon.
- Keep geometry simple enough to reproduce in monochrome and at small sizes.

## 3. Color system

Use OKLCH tokens only. Do not hardcode hex values in components.

| Token | Value | Role |
|---|---|---|
| paper | `oklch(0.97 0.008 85)` | Warm page canvas |
| paper-2 | `oklch(0.945 0.010 85)` | Raised paper surfaces |
| ink | `oklch(0.18 0.012 80)` | Main paper text |
| ink-soft | `oklch(0.42 0.010 80)` | Secondary paper text |
| void | `oklch(0.14 0.006 80)` | Warm dark canvas |
| void-2 | `oklch(0.185 0.008 80)` | Raised dark surfaces |
| on-void | `oklch(0.94 0.006 80)` | Main dark text |
| on-void-soft | `oklch(0.66 0.008 80)` | Secondary dark text |
| signal | `oklch(0.62 0.22 38)` | Vermilion action accent |
| signal-hi | `oklch(0.70 0.20 38)` | Hover accent |
| data | `oklch(0.78 0.11 210)` | Charts and sparklines only |
| ok | `oklch(0.72 0.15 150)` | Success state |
| warn | `oklch(0.80 0.14 85)` | Warning state |
| err | `oklch(0.62 0.20 27)` | Error state |

The signal accent may appear on at most two prominent elements in one viewport. Dark surfaces are warm, never navy.

## 4. Typography

- Display: Instrument Serif, 400; italic only for selected emphasis.
- Interface: Inter, 400 / 500 / 600.
- Metadata and code: JetBrains Mono, 400 / 500.

Fluid scale:
- Display 1: `clamp(3.5rem, 9vw, 8rem)`, line-height .95, tracking -.03em.
- Display 2: `clamp(2.5rem, 5.5vw, 4.5rem)`, line-height 1.02, tracking -.025em.
- H3: `clamp(1.25rem, 2vw, 1.625rem)`, line-height 1.2.
- Body: 1rem / 1.6.
- Small: .8125rem / 1.5.
- Meta: .6875rem / 1.4, tracking .12em, uppercase.

Metric values use tabular numerals. Body copy stays within 60–72ch.

## 5. Layout and surfaces

- Maximum container width: 1360px.
- Inline padding: `clamp(20px, 4vw, 64px)`.
- 12-column editorial grid, 24px gutter, `minmax(0, 1fr)`.
- Section vertical padding: `clamp(72px, 10vw, 160px)`.
- Spacing follows a 4pt scale.
- Paper sections alternate with warm-black data sections.
- Section boundaries use a 1px hairline, not a shadow.
- Raised surfaces use a lightness step and a 1px inset top highlight.
- Shadows are reserved for floating overlays and remain soft and neutral.

## 6. Components

- Buttons: verb + object labels, minimum 44px touch target, visible focus ring.
- Cards: varied editorial layouts; avoid repeated identical feature tiles.
- Code panels: JetBrains Mono, horizontal scrolling, copy action, clear language label.
- Tables: semantic headers, row dividers, mobile overflow wrapper.
- Navigation: sticky 60px shell, active route state, keyboard-accessible mobile menu.
- Status indicators: textual state plus restrained color; never color alone.
- Empty, loading, success, and error states are designed as first-class states.

## 7. Motion and interaction

Motion should explain relationships, not decorate every element.
- Component transitions use Motion.
- Scroll choreography is reserved for one hero visual.
- Lenis is disabled for reduced motion and touch where it harms usability.
- No more than three animated elements per viewport at once.
- No infinite animation except a single status pulse and code cursor.
- Durations and easing live in `lib/motion.ts`.
- Pointer effects run only on fine pointers with reduced motion disabled.
- Every pointer listener and animation loop must clean up.

## 8. Responsive and accessibility

- Test 320, 375, 768, 1024, 1440, and 1920px widths.
- No horizontal page overflow at 320px.
- Wide tables and code blocks scroll inside their own containers.
- Use semantic HTML, skip link, keyboard navigation, and visible focus.
- Focus ring: 2px signal, 2px offset.
- Meet WCAG AA contrast for text and controls.
- Respect `prefers-reduced-motion`.
- Do not hide essential information behind hover-only interactions.

## 9. Do / don't

### Do
- Make payment flows understandable through diagrams and real interface states.
- Use restrained vermilion for the primary action.
- Let data density and typography create visual character.
- Keep navigation and documentation predictable.
- Make every metric traceable to the database.

### Don't
- Use purple/blue gradient blobs or gradient text.
- Apply glassmorphism to ordinary surfaces.
- Use emoji as icons.
- Repeat identical cards in a generic bento grid.
- Add decorative shadows or infinite animations.
- use fake production metrics, fake customer logos, or placeholder testimonials.
- Use a text-only logo in place of the custom routing mark.
