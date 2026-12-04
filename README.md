# Portfolio · Daniel Pinteño Guerra

Personal portfolio of Daniel Pinteño Guerra, Web Application Development (DAW) student in Jerez de la Frontera, Spain.

Live at **[pg7daniel.me](https://pg7daniel.me)**.

- Plain HTML, CSS and JavaScript, no frameworks or build step.
- Dark design with an animated chessboard floor drawn on a canvas, scroll reveals, counters and other effects (`js/effects.js`). Animations are turned off for visitors who prefer reduced motion.
- English and Spanish, switched with the button in the header.
- The chessboard on the home page replays the Opera Game (Paul Morphy, 1858) with pieces drawn in SVG and moved with JavaScript (`js/board.js`).
- Font: Schibsted Grotesk (Google Fonts, SIL Open Font License).

## Structure

```
index.html        page content (both languages)
css/styles.css    styles (desktop, tablet and phone)
js/board.js       animated chessboard
js/effects.js     hero floor, 3D tilt, scroll effects, counters
js/main.js        language switch, copy email, footer year
assets/           favicon, project video and screenshots
```

## Run locally

Open `index.html` in a browser. Deployed on Vercel as a static site.
