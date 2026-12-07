---
title: "The Generalised Gauthier Coefficient Rule (GGC)"
description: "How a one-day job became two and a half days, and why I think AI warrants a small revision to the maths."
slug: "the-generalised-gauthier-coefficient"
publishedAt: "2026-12-07T12:22:35.945Z"
draft: false
tags: []
---

I started working on this rule a number of years ago. Back then I knew a very good engineer whose name I shall, of course, withhold for privacy reasons.

As he gained experience and seniority, he began handing off some of his work to other people. He'd look at a ticket and say, “That would take me a day.” For some reason, it always took two and a half days in someone else's hands.

He was right about the day. The word that tended to go missing was *me*. He knew which bit of the system to touch. The person picking up the ticket spent the morning finding out why the obvious place to start was the wrong one.

Call his solo estimate <math><mi>A</mi></math> and the time it takes after one handoff <math><msub><mi>T</mi><mn>1</mn></msub></math>. The classical Gauthier Coefficient, <math><mi>g</mi></math>, is the time the job took divided by his solo estimate.

<p class="equation"><math><mi>g</mi><mo>=</mo><msub><mi>T</mi><mn>1</mn></msub><mo>/</mo><mi>A</mi><mo>=</mo><mn>2.5</mn><mtext> days</mtext><mo>÷</mo><mn>1</mn><mtext> day</mtext><mo>=</mo><mn>2.5</mn></math></p>

The days cancel, so the coefficient is dimensionless. It works just as well in hours. For example, a two-hour job comes out at five.<sup><a href="#note-lunch" id="ref-lunch" data-footnote-ref aria-label="Footnote 1: Two-hour estimate" role="doc-noteref">1</a></sup>

## The Classical Gauthier Coefficient Rule

Over the years I've seen that 2.5 turn up often enough to keep it. Sometimes the person who picked up the ticket needs a third person and has to explain a job they've only just had explained to them. A question can travel all the way back to the person who said “a day”.

Let <math><mi>n</mi></math> count the handoffs. When our engineer works alone, <math><msub><mi>T</mi><mn>0</mn></msub><mo>=</mo><mi>A</mi></math>. If each handoff works much like the first, the next estimate is <math><msub><mi>T</mi><mrow><mi>n</mi><mo>+</mo><mn>1</mn></mrow></msub><mo>=</mo><mi>g</mi><mo>×</mo><msub><mi>T</mi><mi>n</mi></msub></math>.<sup><a href="#note-handoff" id="ref-handoff" data-footnote-ref aria-label="Footnote 2: Counting handoffs" role="doc-noteref">2</a></sup>

By induction (a particularly economical way of avoiding further fieldwork), we multiply by <math><mi>g</mi></math> once per handoff. Putting in our original 2.5 gives

<p class="equation"><math><msub><mi>T</mi><mi>n</mi></msub><mo>=</mo><mi>A</mi><mo>×</mo><msup><mi>g</mi><mi>n</mi></msup><mo>=</mo><mi>A</mi><mo>×</mo><msup><mn>2.5</mn><mi>n</mi></msup></math></p>

For a one-day job and two handoffs, that comes to <math><mrow><mn>1</mn><mtext> day</mtext></mrow><mo>×</mo><msup><mn>2.5</mn><mn>2</mn></msup><mo>=</mo><mrow><mn>6.25</mn><mtext> days</mtext></mrow></math>.<sup><a href="#note-quarter-day" id="ref-quarter-day" data-footnote-ref aria-label="Footnote 3: The quarter day" role="doc-noteref">3</a></sup>

## In steps AI-Native

These days, though, if an engineer that good tells me how long a job would take him, I assume he's already figured a coding agent into his estimate. He knows which part of the job he can give it and what to check when it comes back. In other words, it really supercharges this already great engineer.

The ticket usually lands with someone closer to average. Say that's me. I can use the same agent and get the same green tests. I might spend the morning getting it to change the wrong bit of the system, which it will quite happily do. I'd expect us both to finish sooner with AI, but I'd expect him to get more out of it than I do.

## The Generalised Gauthier Coefficient Rule

I'll call the Generalised Gauthier Coefficient <math><mi>γ</mi></math> (gamma).<sup><a href="#note-gamma" id="ref-gamma" data-footnote-ref aria-label="Footnote 4: Gamma" role="doc-noteref">4</a></sup> The engineer's solo estimate, <math><mi>A</mi></math>, already includes whatever help he expects from his coding agent. Given how much he gets out of it, I'd add half a point to the original coefficient. With <math><mi>γ</mi><mo>=</mo><mn>3</mn></math>, the rule becomes

<p class="equation"><math><msub><mi>T</mi><mi>n</mi></msub><mo>=</mo><mi>A</mi><mo>×</mo><msup><mi>γ</mi><mi>n</mi></msup><mo>=</mo><mi>A</mi><mo>×</mo><msup><mn>3</mn><mi>n</mi></msup></math></p>

Take that two-hour job again. If our engineer hands it to me, we're looking at six hours. If I pass it along to someone else, that's two handoffs, so the estimate comes to <math><mn>2</mn><mo>×</mo><msup><mn>3</mn><mn>2</mn></msup><mo>=</mo><mn>18</mn></math> hours.

And now you know. As long as you've got a good engineer's estimate and you remember the GGC rule, you can skip *The Mythical Man-Month* and whatever book covers the project management methodology you're interested in.

<section data-footnotes role="doc-endnotes" aria-label="Footnotes">
  <h2>Footnotes</h2>
  <ol>
    <li id="note-lunch">
      <p>Which would have been handy to know before lunch. <a href="#ref-lunch" data-footnote-backref aria-label="Back to reference 1" role="doc-backlink">↩</a></p>
    </li>
    <li id="note-handoff">
      <p>The little number next to <em>T</em> counts handoffs. To get from one estimate to the next, multiply by <em>g</em>. A one-day job becomes 2.5 days after the first handoff. The second handoff multiplies those 2.5 days by 2.5 again. <a href="#ref-handoff" data-footnote-backref aria-label="Back to reference 2" role="doc-backlink">↩</a></p>
    </li>
    <li id="note-quarter-day">
      <p>I particularly like the quarter day here. It gives the impression that somebody has measured something. <a href="#ref-quarter-day" data-footnote-backref aria-label="Back to reference 3" role="doc-backlink">↩</a></p>
    </li>
    <li id="note-gamma">
      <p>I think we're entitled to a Greek letter by now. <a href="#ref-gamma" data-footnote-backref aria-label="Back to reference 4" role="doc-backlink">↩</a></p>
    </li>
  </ol>
</section>
