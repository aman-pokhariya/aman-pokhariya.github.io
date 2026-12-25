---
title: Courtside Legends
summary: A 3D basketball game that runs in the browser. Pick a legend and one of eight courts, then play 1 on 1, HORSE, or 3 on 3 with NBA rules.
category: Frontend
stack: [React, Three.js, React Three Fiber, GLSL, Web Audio API, Tailwind CSS, Vite]
order: 2
featured: true
year: 2026
live: https://aman-pokhariya.github.io/courtside/
liveLabel: Play
code: https://github.com/aman-pokhariya/courtside
figure: court
cover: ../../assets/work/courtside-legends/arena.webp
coverAlt: A player in a blue O'Neal jersey dunks in a full 3D arena, and the glass of the backboard shatters
video:
  src: /videos/courtside-legends.mp4
  seconds: 17
  caption: "17 seconds of play: picking a legend, 1 on 1 on the beach, a three through the player’s eyes, and 3 on 3 in the arena. The computer plays both sides here."
---

## Overview

Courtside Legends is a basketball game that opens like any other web page, with nothing to install and no account. You pick one of eight NBA legends, such as Michael Jordan or LeBron James, and one of eight courts, then play against the computer or chase your own records.

It grew out of [Courtside](/work/courtside), my playable portfolio. The projects, the dashboard and the database are gone, and the court became a game of its own. It needs no server: everything runs in the visitor's browser.

## How it plays

- **Against the computer.** 1 on 1, 3 on 3 with two teammates, or HORSE, where you copy each other's shots. Each has three levels of difficulty.
- **NBA rules.** 3 on 3 has quarters, a 24-second shot clock, fouls, and free throws that you shoot yourself. If that's too strict, there are street rules too.
- **On your own.** Free shooting, a 60-second blitz, a three-point contest and a race around seven spots.
- **Timing decides.** Hold the button and let go while the needle is in the green. A good shooter gets a wider window, and a defender close to you makes it narrower.
- **Mouse, keyboard or touch.** The mouse turns the view, over the shoulder or through your player's eyes. Phones get a joystick and buttons.

![The screen where you choose a legend: a close-up of LeBron James with a white headband, eight player cards on the left and seven ratings on the right](../../assets/work/courtside-legends/legends.webp)
*Every legend has their own body, face, ratings and special ability.*

![LeBron James jumps for a layup past Kyrie Irving on a court by the sea at sunset](../../assets/work/courtside-legends/beach.webp) ![Kevin Durant dribbles past Allen Iverson on a blue rooftop court, with a colourful city skyline behind the hoop](../../assets/work/courtside-legends/rooftop.webp)
*Two of the eight courts: Sunset Beach and Skyline Rooftop.*

## Engineering notes

### Clothes that follow physics

The jersey and shorts are a net of about 3,500 points, joined by 16,000 threads. Several times per frame, every point keeps moving the way it did and falls a little:

```js
// How far it moved last time,
// slowed a little by the air
const speed = (point - previous) * 0.99;
previous = point;
point += speed + gravity * step * step;
```

Then every thread that got too long pulls its two ends back together, and points that ended up inside a leg are pushed out again. This is called Position Based Dynamics, and many games move cloth this way.

It takes 3 to 5 milliseconds per player and frame. That's fine for one player, but not for six. So in games against others, only your own player has the full physics, and the clothes of everybody else swing on a few extra bones. That took 3 on 3 from 21 to 56 frames per second on a PC with integrated graphics.

### 3,600 fans in the stands

Moving the bones of every fan in every frame would leave no time for the game. So the movements of 16 different people, such as clapping or jumping up, are worked out once and stored as an image. Its pixels aren't colours: each one says where a point of a body is at one moment. While you play, the game only says "person 812 started clapping now", and the graphics card looks up the rest for all of them at once.

### One second instead of nine

Early versions made you wait after you pressed Start, because the court only began to load then. Now it loads and warms up while you're still in the menus, and smaller picture formats cut the whole site from 84 to 19 MB. On a simulated 30 Mbit/s connection, the wait dropped from 9.1 to 1.1 seconds in the park, and from 7.6 to 1.3 in the arena.

### The computer plays itself

The rules, the ball and the computer players work without a screen, so a whole game can run in Node in about a second, with the computer on both sides. More than 2,000 of these games showed how much each legend adds to a team, and the game uses that to mix two fair teams. The automatic tests play whole games on every level too, and nothing is published until they pass.

## What's behind it

| Part | What it does |
| --- | --- |
| React 19 and React Three Fiber | The menus, the score display and the 3D scene |
| Three.js and GLSL | The graphics, with small programs for the graphics card that draw things like skin, hair and the crowd |
| MakeHuman | One free human model, bent into eight different bodies and faces |
| Motion capture | Layups and blocks are recordings of real people, from the free library of Carnegie Mellon University. A dunk starts like a recorded layup, and code moves the hands to the rim |
| Web Audio API | Every sound and both music tracks are made in code, so there are no audio files |
| Poly Haven | Free photos of skies and surfaces for the courts |
| GitHub Actions and Pages | Test, build and publish the game after every push |

The players are fan tributes in a personal, non-commercial project. Their names and likenesses belong to them, and the game uses no team names or logos.
