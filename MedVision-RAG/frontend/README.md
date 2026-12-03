# MedX AI — MedVision-RAG (Phase 1: Design Foundation & Landing Page)

> **See the Evidence. Understand the Insight.**  
> A multimodal AI research prototype designed to help patients and non-specialist users understand chest X-rays and medical reports in simple, evidence-grounded language.

---

## Phase 1 Scope

This phase implements the complete design system and responsive landing page using **HTML5**, **CSS3**, and **Vanilla JavaScript (ES6+)** with zero frontend frameworks:

- **Design System**: CSS custom properties (`css/variables.css`) for brand colors (`#073B63` Deep Navy, `#19B5D8` Cyan, `#159A9C` Teal), responsive typography (`Inter` & `Manrope`), spacing, elevation, and transitions.
- **Navigation**: Sticky glassmorphic navbar (`backdrop-filter: blur(16px)`), active section tracking, underline hover animations, and accessible mobile drawer.
- **Hero & 3D Visualization**: Layered Chest X-ray SVG with scanning animation, Grad-CAM attention overlay toggle, floating demo cards, animated confidence bar, and subtle desktop mouse parallax.
- **Landing Sections**: Trust Principles Strip, Problem & Interactive Synthesis Diagram, 5-Step Interactive Timeline, Mixed-Size Features Bento Grid, Interactive AI Pipeline Inspector, Technology Stack Modal, Safety & Responsible AI Section, CTA, and Dark Navy Footer.
- **Accessibility & Motion**: Semantic landmarks, `:focus-visible` outlines, keyboard-accessible modals/tabs, and full `prefers-reduced-motion` support.

---

## Project Structure

```text
MedX-AI/
├── index.html
├── assets/
│   └── logo/
│       ├── medx-logo.svg
│       └── medx-logo-white.svg
├── css/
│   ├── variables.css
│   ├── reset.css
│   ├── global.css
│   ├── components.css
│   ├── landing.css
│   ├── animations.css
│   └── responsive.css
├── js/
│   ├── main.js
│   ├── navigation.js
│   ├── animations.js
│   └── interactions.js
└── README.md
```

---

## Running Locally

Because `js/main.js` uses ES6 modules (`type="module"`), serve the project via any local HTTP server:

```bash
# Python
python -m http.server 5500

# or Node.js
npx serve .
```

Then open `http://localhost:5500` in your browser.

---

## Medical Safety Disclaimer

MedX AI is an AI research and decision-support prototype. All visualizations on this landing page are simulated demo examples for educational purposes only and do not represent real medical diagnoses.
