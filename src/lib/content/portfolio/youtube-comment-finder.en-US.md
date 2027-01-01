title: Free Tool Design: YouTube Comment Finder | ADM
description: How we designed and built youtubecommentfinder.app, a free tool that searches the comments on any public YouTube video, with no sign-in or extension.

# YouTube Comment Finder, | a free search tool

We built this tool for anyone who remembers a YouTube comment and can't find it again.

[Visit youtubecommentfinder.app](https://youtubecommentfinder.app/)

- **Type** Free web tool, our own product
- **Built with** SvelteKit, TypeScript, SQLite

![YouTube Comment Finder: homepage on desktop](finder-home)

![YouTube Comment Finder: homepage on a phone](finder-phone)

## The brief

YouTube doesn't give viewers a search box for comments, so we built one. Paste a video link, type a word, a phrase or an @mention, and read the matches. It also introduces creators to Moderaty.

## The design

The tool is the homepage. The search box sits at the top and the explanation waits below it. It shares Moderaty's dark background and red, so the two read as one family. When something goes wrong, the message says what happened and what to do next.

## What we left out

- **Sign-in.** You can search without an account.
- **A browser extension.** It's a web page, so it works on a phone too.
- **A sales page before the tool.** The search box is the first thing on the screen.

## How it's built

It's built with SvelteKit and YouTube's official data service. YouTube limits how much we can ask for each day, so each visitor gets three videos a day and can keep searching those. The daily count uses a scrambled code in place of an IP address.

## Could a free tool bring you customers?

[See app plans](/services/web-development/#apps)
