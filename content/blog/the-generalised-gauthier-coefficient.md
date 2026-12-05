---
title: "The Generalised Gauthier Coefficient"
description: "How a one-day job became two and a half days, and why I think AI warrants a small revision to the maths."
slug: "the-generalised-gauthier-coefficient"
draft: true
tags: []
---

I knew a very good engineer whose name I shall, of course, withhold for privacy reasons. I named the Gauthier Coefficient after him.

I started working on the coefficient when he went from building things himself to delegating some of the work. He knew his domain well enough to say, quite accurately, “That would take me a day.” And sure enough, when he handed it to someone else, it took two and a half.

He was right about the day. The word that tended to go missing was *me*. He already knew which bit of the system to touch and, more usefully, which bit looked like the obvious place to start but would cost you the morning. The person picking up the ticket got the estimate and spent the morning finding out.

Over the years I've seen that factor of 2.5 hold up often enough to keep using it. Where it gets interesting is when the person doing the work needs someone else involved. Now they have to explain a problem they've only just had explained to them. There's usually a question. There's a decent chance it has to go all the way back to the person who said “a day”.

This calls for an exponent. Let *A* be the time the original engineer would need on their own, and *n* the number of additional people the job has to go through. My estimate for the elapsed time is

> *T* ≈ *A* × 2.5<sup><i>n</i></sup>

Working alone, *n* = 0 and our engineer gets their one day. Delegate once and we're at 2.5 days. Bring in one more person and it's 6.25 days. I particularly like the quarter day. It gives the impression that somebody has measured something.

Lately I've been leaning towards 3. An engineer who knows a system inside out and works with AI as a matter of course can give an agent a very small, very specific job. They can look at the diff and see in a minute that it breaks the one customer setup the tests don't cover. Give me the same agent in a codebase where I'm thoroughly average and I can get a green test suite just as quickly. I may even be quite pleased with it.

I think AI saves that engineer a bigger chunk of their day than it saves me of mine. That would explain why the gap feels wider even when we're both getting faster. I've given this revision the suitably modest name of the *Generalised Gauthier Coefficient* (GGC).

> *T* ≈ *A* × 3<sup><i>n</i></sup>

I used this in a WhatsApp conversation recently. Say it takes two hours to set something up. We need two other people involved. Two times three times three. Eighteen hours.

I'd ask the original engineer to check my maths, but I've only budgeted eighteen hours.
