---
title: CampusSwap
summary: A marketplace where verified students buy, sell, rent, swap and give things away on their own campus, with chat, offers and a QR-code handover.
category: Full-stack
stack: [React, Redux Toolkit, Node.js, Express, MongoDB, Socket.io, Tailwind CSS]
order: 1
featured: true
year: 2026
live: https://campus-swap-ivory.vercel.app
code: https://github.com/aman-pokhariya/CampusSwap
figure: layers
layers: [React · Tailwind CSS, Express API · Node.js, MongoDB]
cover: ../../assets/work/campusswap/feed.png
coverAlt: "The Explore page: a search bar, filters for selling, renting, swapping and more, and a grid of listings such as an umbrella, a lab coat and a cycle"
video:
  src: /videos/campusswap.mp4
  seconds: 23
  caption: "A 23-second tour: browse the feed, search for a cycle, check its seller, then see the QR code that finishes a deal."
demo:
  accounts:
    - { role: Buyer, email: buyer@campusswap.dev }
    - { role: Seller, email: seller@campusswap.dev }
  password: Demo@1234
  note: The free server sleeps when nobody is using it, so the first load can take up to a minute.
---

## Overview

Textbooks, cycles, lab coats and hostel gear change hands every semester. CampusSwap gives that trade a proper home: students sign up with their college email, see what's on offer on their own campus, agree on a price in the chat and meet at a safe spot to hand the item over.

## What it does

- **Six ways to trade.** Sell an item, rent it out by the day, week or month, swap it, give it away, post a "wanted" request, or bundle a whole semester's books into a kit.
- **Verified students only.** Your college email decides which campus you join, and a one-time code confirms the account.
- **Search by distance.** Besides filters and sorting, "nearest" orders listings by how far they are from your hostel.
- **Offers inside the chat.** Make an offer, counter it, accept or decline. Accepting reserves the item and closes every other negotiation on it.
- **Reports and moderation.** Anyone can report or block someone, and reports from several different students hide a listing until an admin has checked it.

## How a deal works

### 1. Agree on a price

An offer arrives in the chat as a card with its own buttons. The seller accepts, counters or declines, and an offer nobody answers expires after 48 hours.

![A chat about a bicycle. The buyer's offer sits in the conversation as a card with Accept, Counter and Decline buttons](../../assets/work/campusswap/chat.png)
*A buyer offers ₹2,800 for a ₹3,500 cycle, and it's the seller's turn to reply.*

### 2. Meet and hand over

Both people settle on a campus spot and a time. When they meet, the seller opens a QR code, and the buyer scans it or types the six digits below it. That finishes the deal.

![The seller's handover screen, with a large QR code, a six-digit code and a countdown](../../assets/work/campusswap/handover.png)
*The code works for 10 minutes and locks after five wrong tries.*

### 3. Build trust

After the handover, both sides can review each other. Reviews, finished deals and time on the site add up to a trust score out of 100, shown on every listing. The score counts different people, so two friends trading back and forth can't push it up.

![A seller's profile with a trust score of 62, a five-star rating and a row of badges, some earned and some locked](../../assets/work/campusswap/trust.png)
*A profile shows the score, the rating behind it and badges such as "First deal".*

The whole flow is designed for phones first, with a dark mode:

![On a phone, the chat shows the accepted offer of ₹800 and the confirmed meetup](../../assets/work/campusswap/phone-chat.png) ![On a phone, the deal page shows three steps: agreed, meetup set and handed over](../../assets/work/campusswap/phone-deal.png)
*The same deal on the buyer's phone: the agreed price in the chat, and the plan to meet.*

## Engineering notes

### Two buyers, one cycle

Accepting an offer takes several steps: mark the offer as accepted, reserve the listing, create the deal. Someone else's request can land between any two of them. So each step is a single MongoDB update that also names the state it expects, and it changes nothing if that state is gone:

```js
// Reserves a listing for one deal, only if it's still available.
export const reserveListing = (listingId, dealId) =>
  Listing.findOneAndUpdate(
    { _id: listingId, ...discoverable() },
    { $set: { status: LISTING_STATUS.RESERVED, reservedFor: dealId } },
    { returnDocument: 'after' },
  );
```

If a later step fails, the earlier ones are undone. As a last line of defence, a unique index in the database refuses a second open deal for the same listing.

### A handover code that's useless if stolen

The server never stores the QR code or the six digits, only an HMAC of them: a fingerprint made with a secret key. An ordinary hash of six digits can be cracked in milliseconds, but not without that key. The deal's id is part of the fingerprint too, so a code from one deal means nothing to another.

### Private by default

Every lookup of another student goes through one short list of public fields, such as name, photo, hostel and trust score. Emails, roles and moderation records aren't on it, so they can't end up in a response by accident.

## What's behind it

| Layer | What it does |
| --- | --- |
| React 19, Redux Toolkit and Tailwind CSS | The interface. RTK Query caches what the server sends, so pages open quickly the second time |
| Express 5 and Zod | The API. It checks every request and limits how often an account can call it |
| MongoDB and Mongoose | Listings, chats, offers, deals and reviews, with a geospatial index for distances |
| Socket.io | Live messages, typing indicators, "seen" receipts and notifications |
| Cloudinary and Brevo | Photo storage, and the emails that carry one-time codes |
| Render, Vercel and MongoDB Atlas | Hosting for the API, the website and the database |
