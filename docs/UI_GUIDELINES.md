# UI Design Guidelines & Visual Style Sheet — Project One: Life RPG

This document outlines the styling design system, custom typography, HSL color tokens, background effects, card structures, and visual constraints for UI components.

---

## 1. Aesthetic Identity (Theme & Tone)
The visual layout implements a **dark-ocean, gold-accented pirate interface** inspired by *One Piece*. Elements utilize heavy textures, sharp borders, gold frames, parchment card textures, and micro-animations to create a premium, gamified dashboard experience.

---

## 2. Color System & Design Tokens
Styles utilize HSL global variables defined in `src/app/globals.css`:

```css
:root {
  /* Core Palette */
  --background: 220 30% 6%;         /* Dark nautical navy */
  --background-secondary: 220 25% 10%; /* Card backing */
  --foreground: 210 20% 90%;        /* Crisp light gray text */
  --foreground-muted: 215 15% 60%;  /* Secondary text label */

  /* Brand Accents */
  --primary: 45 70% 50%;            /* Bounty gold (#D4AF37) */
  --primary-hover: 45 80% 55%;
  --primary-glow: 45 70% 50% 0.15;

  /* State indicators */
  --success: 142 70% 45%;           /* Devil Fruit green */
  --danger: 355 75% 50%;            /* Marine red */
  
  /* Borders */
  --border: 220 15% 15%;
  --border-strong: 220 15% 22%;
  --border-gold: 45 40% 30%;
}
```

---

## 3. Custom Typography
* **Primary Fonts**: Outfit, Geist, system-ui fallback.
* **Heading Style**: Strict uppercase letter-spacings for headers:
  `text-xs font-bold tracking-[0.2em] uppercase`
* **Wanted Poster Style**: Bold, serif/monospace lettering for titles and bounties:
  `font-black uppercase tracking-widest font-mono`

---

## 4. Components & Layout Specs

### 4.1 Cards & Containers
* Background: `--background-secondary` with `0.7` opacity backdrop filter (Glassmorphism):
  `bg-card/70 backdrop-blur-md`
* Borders: Fine borders with transition glows:
  `border border-border-strong hover:border-primary/20 transition-all duration-300`

### 4.2 Buttons
* **Primary Gold Button**:
  `bg-primary text-background hover:bg-primary-hover font-bold shadow-[0_4px_12px_var(--primary-glow)] hover:shadow-[0_4px_20px_rgba(212,175,55,0.3)] transition-all`
* **Ghost Danger Button**:
  `border border-danger/25 text-danger hover:bg-danger/10 text-xs font-bold transition-all`

### 4.3 Custom Progress Bars
* Progress bars use standard layout heights (`h-1.5` or `h-2`) with custom fills:
  * **Haki Progress**: Fills styled with Haki tracks (Observation: Blue/Indigo; Armament: Purple/Gray; Conqueror: Gold/Red).
  * **Island Timeline Progress**: Fills styled with a continuous gold color representing progress along the timeline path.

### 4.4 Particle Canvas Background
* Renders an interactive canvas container behind the layouts, generating subtle, slow-drifting dust or ocean embers to make the dark layout feel responsive and alive.
* Transits opacity changes on page redirects.
