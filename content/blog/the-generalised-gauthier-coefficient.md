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

Let *A* be the time our engineer needs to do the job himself, and *T*₁ the time it takes after one handoff. We can now recover the classical Gauthier Coefficient, *g*, from the available data.

> *g* = *T*₁ / *A* = 2.5 days / 1 day = 2.5

The days cancel, which is convenient if you'd like to apply the result to a two-hour job. This establishes that the coefficient is dimensionless. Its applicability outside the vicinity of this one engineer requires a little more optimism.

## The general case

Over the years I've seen that 2.5 turn up often enough to keep it. The interesting case is when the person who picked up the ticket needs a third person. They now have to explain something they've only just had explained to them. If there's a question, it can travel all the way back to the person who said “a day”.

Let *n* count the extra people the job has to go through. Our engineer working alone gives us the initial condition *T*₀ = *A*. Assuming each handoff does roughly what the first one did, the recurrence is

> *T*ₙ₊₁ = *g T*ₙ

and, by induction (a particularly economical way of avoiding further fieldwork),

> *T*ₙ = *A* × *g*<sup><i>n</i></sup>.

For a one-day job, two extra people get us to 6.25 days. I particularly like the quarter day. It gives the impression that somebody has measured something.

## A small AI correction

Lately I've been leaning towards 3. An engineer who knows a system inside out can give an agent a very specific job and spot the line in the diff that breaks one customer's unusual setup. Give me the same agent in a codebase where I'm thoroughly average and I can get a green test suite just as quickly. I may even be quite pleased with it.

Suppose AI speeds the expert up by a factor of *s* and the person taking over by a factor of *r*. The expert now quotes *A* / *s*. The delegated job takes *g* × *A* / *r*. Divide one by the other and we get the *Generalised Gauthier Coefficient* (GGC), for which I think we can justify a Greek letter.

> γ = (*g* × *A* / *r*) / (*A* / *s*) = *g* × *s* / *r*

If AI doubles my speed and makes the expert 2.4 times as fast, we both get to go home earlier and the coefficient goes *up*.

> γ = 2.5 × (2.4 / 2) = 3

Those speedups are illustrative. I worked backwards from 3, a considerable saving on the research budget.

## Corollary (one more pair of eyes)

Call the expert's new solo estimate *B* = *A* / *s*. The revised model gives us *T*ₙ = *B* × γ<sup><i>n</i></sup>, which lets us price a phrase like “could we get one more pair of eyes on this?” fairly precisely.

> Δ*T*ₙ = *T*ₙ₊₁ − *T*ₙ = (γ − 1) *T*ₙ

At γ = 3, one more person adds twice the entire estimate so far. I used the model in a WhatsApp conversation recently. The setup itself would take two hours. We needed two other people. Substituting the contents of WhatsApp into the equation,

> *T*₂ = 2 hours × 3² = 18 hours.

I'd send this to the original engineer for peer review, but that would bring us to 54 hours. You'll have to make do with the preprint.
