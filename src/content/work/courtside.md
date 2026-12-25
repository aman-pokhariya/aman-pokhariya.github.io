---
title: Courtside
summary: A portfolio you can play. Walk a 3D basketball court, pick a project from the ball rack and sink a shot to open it.
category: Full-stack
stack: [React, Three.js, React Three Fiber, Node.js, Express, MongoDB, WebSockets]
order: 5
featured: false
year: 2026
role: Solo project, design to deployment
code: https://github.com/aman-pokhariya/courtside/tree/ad744698f2b169b0653cb69069799490e074fd01
figure: court
cover: ../../assets/work/courtside.webp
coverAlt: A player in a dark 3D arena, seen from behind, shoots a gold basketball towards the hoop
video:
  src: /videos/courtside.mp4
  seconds: 18
  caption: "18 seconds of play: walk to the ball rack, pick up the gold ball, dribble to the spot and shoot. The basket opens the project."
---

## Overview

Courtside began as my portfolio and became the biggest thing I've built. The front door is a 3D basketball arena: you walk a player around a court with regulation proportions, pick a project from the ball rack and shoot to open it. Behind it is a full MERN application with a private dashboard, so every project, skill and post on the court is real data rather than hard-coded scenery.

For visitors who would rather just read, a classic scrolling view is one click away.

The court has since become a game of its own, [Courtside Legends](/work/courtside-legends), in the same repository. This page is about the portfolio it started as, and "Source code" opens that version.

## How it plays

- **Move** with WASD or the arrow keys, hold F to sprint, and drag to look around. On a phone, a virtual joystick appears.
- **Shoot** by holding Space to charge and letting go at the right power. A made basket opens the project you're holding.
- **Projects are balls on a rack**, graded from a rubber ball up to a gold championship ball by how significant the project is.
- **Explore the arena.** Centre court introduces me, the whiteboard holds skills, the team bench holds experience and education, the trophy case holds certificates, and a few secrets are hidden around the court.
- **Play.** There are free-throw and three-spot streak challenges, a map on the M key, and a guided tour.

## What's behind it

| Layer | What it does |
| --- | --- |
| React 19 and React Three Fiber | The court, player animation, crowd, heads-up display and the classic view |
| Express 5 and Zod | A REST API that checks every request before it reaches the database |
| MongoDB and Mongoose | Projects, skills, experience, posts and anonymous daily counters |
| Private dashboard | Create, edit, reorder and upload everything; JWT in an httpOnly cookie and optional two-factor login |
| WebSockets | A live count of people on the site |
| Claude API | An assistant that answers questions about the portfolio |

## Engineering notes

### One animation frame for every scroll effect

The classic view has several effects tied to scrolling: a progress bar, the navigation bar, the active-section dots and a marquee. If each effect reads the layout and then writes styles on its own, every read after a write makes the browser lay the page out again, several times per frame. That's layout thrashing, and it makes scrolling stutter.

So every effect registers with one shared loop. On each frame, all of them measure first, and only then do they all write:

```js
function runFrame() {
  frame = 0;
  const measured = [...effects].map((effect) => [effect, effect.measure()]);
  for (const [effect, value] of measured) effect.apply(value);
}

// The navigation bar, for example: read the scroll position, then set state.
onScrollFrame(() => window.scrollY > 16, setScrolled);
```

### Hiding a sleeping server

The API runs on Render's free plan, which sleeps when nobody is using it, so the first visitor of the day could wait a long time. The public data is also cached on Vercel's CDN, so visitors see content straight away while the server wakes up in the background.

### Configuration instead of repetition

Six kinds of content (projects, skills, experience, education, certificates and posts) share one create-read-update-delete factory on the server and one resource description on the client. Adding a new kind of content is mostly configuration, not new screens.

### Tested where it matters

More than 40 API tests run against an in-memory MongoDB, including the two-factor login flow, the AI assistant (against a fake Claude) and live WebSocket counts. The court's maths (camera, shot arcs, dribbling, crowd placement) has its own unit tests.

### Privacy as a feature

Visitors never sign up and nothing identifies them. Views and visits are anonymous counters, contact messages go straight to email, and conversations with the assistant are never stored.

## What I learned

Courtside taught me more than any tutorial: 3D maths, real-time servers, careful authentication, and how to keep a large codebase organised. It also taught me that a portfolio's first job is to be read quickly. That's why the site you're reading now is deliberately quiet, and the court carries on as what it's best at: a game.
