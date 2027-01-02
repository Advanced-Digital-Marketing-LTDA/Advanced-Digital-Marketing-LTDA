title: test-lock: Protect Tests From AI Coding Tools | ADM
description: test-lock is a Claude Code plugin and GitHub check that stops AI coding tools from weakening a project's tests. See what it refuses and how it's built.

# test-lock, | a guard for your software tests

test-lock is for developers who let AI write code and still need tests they can trust.

[See test-lock on GitHub](https://github.com/Advanced-Digital-Marketing-LTDA/test-lock)

- **Type** Developer tool, our own project
- **Works with** Claude Code, GitHub
- **Built with** Python
- **License** PolyForm Shield, source-available

![test-lock: test-lock refusing an edit](test-lock-refusal)

## The brief

Ask an AI tool to make a failing test pass and it can fix the code or soften the test. Either way, the test passes. We run AI coding tools every day, so we built test-lock to block the second one.

## The design

test-lock says no in plain words. Each refusal names the file, what the edit would have weakened, and what to do about it.

## What we turned down

- **Trusting instructions.** test-lock checks the edit itself.
- **Locking bad tests.** It reviews the tests you have first and points out the ones that can't fail.
- **Checking in one place.** It works while the AI is editing and again on GitHub before the change goes in.

## How it's built

It's written in Python and refuses 31 behaviors, such as removing a check, skipping a test or claiming a pass without a full run. It also breaks your code on purpose to find tests that stay green when they shouldn't. Some of its patterns come from two open-source projects, credited in the code.

## Need software built with checks like these?

[See app plans](/services/web-development/#apps)
