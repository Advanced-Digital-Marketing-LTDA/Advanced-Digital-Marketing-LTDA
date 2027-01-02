title: Web App Design: Moderaty for YouTube Creators | ADM
description: How we built Moderaty, a comment moderation app for YouTube creators. Your rules run first, AI scores the rest, and you review the close calls.

# Moderaty, | comment moderation for YouTube creators

Moderaty is our own app for creators who want to read their comments again without going through the hateful ones first.

[Visit moderaty.com](https://moderaty.com/)

- **Type** Web app, our own product
- **Built with** SvelteKit, TypeScript, OpenAI, Stripe
- **License** PolyForm Shield, source-available

![Moderaty: homepage on desktop](moderaty-home)

![Moderaty: review queue with made-up comments](moderaty-queue)

![Moderaty: homepage on a phone](moderaty-phone)

## The brief

A busy creator can't read every comment, and a blocked-word list misses what people mean. Moderaty had to handle the obvious ones alone, ask about the rest, and show why it did what it did.

## The design

- **Color:** Dark, flat, and one red.
- **Type:** Archivo for reading, JetBrains Mono for the stamps.
- **The stamp:** Each verdict lands like a rubber stamp. Cards and buttons have rounded corners, and the stamp is square.
- **Homepage:** Made-up comments arrive one by one and get judged while you watch.

## What we turned down

- **AI for everything.** Your own keywords and blocked users run first, because you already decided those.
- **Acting on a guess.** When the score is uncertain, the comment waits for a person.
- **Gradients, glows and shadows.** Thin borders and two shades of dark do that job.

## How it's built

A creator connects a channel with Google sign-in. New comments pass through the creator's rules, then an OpenAI model scores what's left. An audit log records each action and its reason. A dry run shows what Moderaty would do before it touches a comment. Channel access keys are stored encrypted.

## What the creator controls

The rules, the blocked list, how strict the scoring is, and the queue of undecided comments. Creators can use our hosted version or run Moderaty on their own server.

## Tell us about the app you need

[See app plans](/services/web-development/#apps)
