---
title: "`/goal keep solving github issues` is perhaps enough"
description: "Could one dedicated machine running Codex with one long-term goal serve as an AI-native software factory for a whole team?"
slug: "goal-keep-solving-github-issues-is-perhaps-enough"
draft: true
tags: []
---

I've been using Astra 6.3 quite a bit in goal mode lately and it's been very impressive. Somewhat ironically, one of the things I used it for was a major refactor of an AI-native SDLC studio I'm tinkering with.<sup><a href="#note-studio" id="ref-studio" data-footnote-ref aria-label="Footnote 1" role="doc-noteref">1</a></sup>

The idea is to give the whole team one place to work with agents throughout the software development lifecycle (SDLC). The *AI-native* bit, to me, is that once we've decided what's worth building, the agents get on with it. They rope in the right person when they need a decision or a second pair of eyes.

For this to work, everyone on the team needs to see at a glance which agent sessions are running, what each agent is working on and whose input it needs. Whoever gets pinged should be able to respond without having to read through the entire session.

A question I've been working on is “How do I make the studio generic enough for most development teams to adopt, while keeping the mental model as simple as possible for the developer using it?”

I've been nibbling away at this problem over a few too many coffees. Given how good Codex has become in goal mode, do I actually still need a studio for this? Or would a single long-running agent be good enough?

Say I run Codex on a dedicated machine<sup><a href="#note-machine" id="ref-machine" data-footnote-ref aria-label="Footnote 2" role="doc-noteref">2</a></sup> and give it one long-term goal.<sup><a href="#note-goal" id="ref-goal" data-footnote-ref aria-label="Footnote 3" role="doc-noteref">3</a></sup>

```text
/goal keep solving github issues
```

Give it access to the repository, the documentation, the logs and whatever else you use to develop and debug your application. Make sure it can actually run the thing. It picks up an issue, implements the change, tries it out, runs the tests, opens a pull request and moves on to the next issue.

<figure class="article-image">
  <img src="/media/goal-keep-solving-github-issues-is-perhaps-enough/issue-loop.svg" width="720" height="400" alt="Your team talks to customers and files GitHub issues. One Codex session on its own Mac mini runs /goal “keep solving issues”. It asks for input as needed, opens a PR and picks up the next issue. The team reviews PRs that need human validation. CI/CD tests and deploys changes. Customer feedback helps the team decide what to build next." />
</figure>

That little word *keep* used to involve quite a bit of plumbing. You had to keep track of where the agent left off and figure out what context to pass along to the next session.<sup><a href="#note-jira" id="ref-jira" data-footnote-ref aria-label="Footnote 4" role="doc-noteref">4</a></sup>

Codex has got so good at working for long stretches and managing its own context<sup><a href="#note-questions" id="ref-questions" data-footnote-ref aria-label="Footnote 5" role="doc-noteref">5</a></sup> that you can get surprisingly far with a single session, a few skills and the right instructions.

As the age-old adage goes, “If you want to get something done, just wait for the agents to get good enough.”

Perhaps they just did?<sup><a href="#note-leuven" id="ref-leuven" data-footnote-ref aria-label="Footnote 6" role="doc-noteref">6</a></sup>

## An AI-native software factory?

Could that one machine, running Codex with that goal active, serve as an AI-native software factory for a whole team?

You'd obviously have to tweak a few things to get this to work for your team.<sup><a href="#note-process" id="ref-process" data-footnote-ref aria-label="Footnote 7" role="doc-noteref">7</a></sup>

- Let the agent pick up only one issue at a time.<sup><a href="#note-one-issue" id="ref-one-issue" data-footnote-ref aria-label="Footnote 8" role="doc-noteref">8</a></sup>
- Only let the agent pick up well-defined issues that add value and fit with where you want to take the product.
- Give it clear guidelines on architecture and coding conventions.
- If a change is complex or could have a big impact, have it run the plan by you first.
- Let routine changes go live as soon as the checks pass. When a PR does need a second pair of eyes, make it easy to assign it to the right person.
- Be prepared to live with the occasional minor regression. Catch it quickly and have the agent add a test so you don't ship the same bug twice.
- Perhaps have the agent stop picking up new issues once you have <math><mi>x</mi></math> PRs waiting for review<sup><a href="#note-review-limit" id="ref-review-limit" data-footnote-ref aria-label="Footnote 9" role="doc-noteref">9</a></sup> and start again when you're below that limit.

If you can keep up with the reviews, scaling this should be fairly straightforward. Just add another machine running Codex. You'd want to make sure they don't both pick up the same issue.

Mind you, I suspect one agent running round the clock could already solve issues faster than your product managers can write them up, and open PRs faster than your developers can review them.

Some of this will probably require a bit of custom tooling. You could create a GitHub issue for that as well.

> Whenever a PR fixes a bug, have CI deploy a preview and post the link in the original issue. If the fix needs validating, ask whoever reported the bug to try it out. Run our PR review skill and link to the report from the PR.

I suspect I'd spend quite a bit more time figuring out how to make this configurable for everyone than it would take you to have Codex set it up for your team.

Say I reported that my new delivery address disappears as soon as I refresh the page. I can try that again in the preview.

The report groups related code changes by what they do. A developer reviewing the PR can expand “Change delivery address” and follow the change from the form through the API to the database, with the relevant tests alongside it.

Once the fix is live, ask me whether my address sticks and I'll tell you it does. Ask me why I changed it in the first place and you'll find out I was trying to get the order I placed yesterday delivered to the right house.

Perhaps we should let people change the delivery address on an open order. That might be worth a GitHub issue.

As someone trying to move the product forward,<sup><a href="#note-roles" id="ref-roles" data-footnote-ref aria-label="Footnote 10" role="doc-noteref">10</a></sup> I'd be talking to customers. I can turn those conversations into issues, answer questions and validate changes where needed, all in GitHub.<sup><a href="#note-input" id="ref-input" data-footnote-ref aria-label="Footnote 11" role="doc-noteref">11</a></sup>

Perhaps that's enough. With this setup, you basically have a virtual teammate who never gets tired.

## How I'd actually get this show on the road

I'd start with one agent and one repo. In `AGENTS.md` I'd explain the architecture, how to run the tests, which changes need a review and who to ask. I'd set up CI/CD to merge and deploy routine changes once the checks pass.

Codex needs a working checkout and [GitHub CLI](https://cli.github.com/) (`gh`) with permission to manage labels, push branches, open PRs and request reviews.

If we run out of issues at 10 in the morning and I add one after lunch, I'd like Codex to pick it up without me having to set the [goal](https://developers.openai.com/cookbook/examples/codex/using_goals_in_codex) again.

<pre style="white-space: pre-wrap"><code>/goal Keep solving GitHub issues in this repo, one at a time. Follow AGENTS.md.

Before starting work, use gh to check the open issues and PRs. If fewer than three PRs are waiting for review, pick the oldest open issue with no assignee, linked PR or blocked label.

If the expected behaviour is unclear, ask for clarification. For complex or high-impact changes, get the maintainer's approval on a short plan before coding.

When you need input, add the blocked label to the issue. Create the label if it doesn't exist. Send the issue link and your question or plan to the Slack or Telegram contact in AGENTS.md, or ask here. Move on to the next eligible issue.

Each time you check the queue, look for replies to your questions on GitHub and wherever you asked. Once you have the answer or approval you need, remove the blocked label you added and put the issue back in the queue.

Start a fresh branch from the latest default branch. For a bug, reproduce it with a failing test first. Make the smallest change that solves the issue. Run the relevant checks and try it out against the acceptance criteria.

Once the checks and acceptance criteria pass, push your branch and open a PR against the default branch. Include "Fixes #N" with the actual issue number, what you tested and how to verify the change. Only request a review if AGENTS.md calls for one. Never merge or deploy.

After each PR, check GitHub again. If there are no eligible issues or three or more PRs are waiting for review, report any new PR links and anything waiting on me.

Keep the goal active. While idle, check every 15 minutes for new issues, replies and changes to the review queue. Stay quiet if nothing has changed. Resume work as soon as an eligible issue is available and fewer than three PRs are waiting for review.</code></pre>

<section data-footnotes role="doc-endnotes" aria-label="Footnotes">
  <h2>Footnotes</h2>
  <ol>
    <li id="note-studio" role="doc-endnote">
      <p>On the studio's project board, one of the agents is asking whether to include the original images in a Markdown export. <a href="#ref-studio" data-footnote-backref aria-label="Back to reference 1" role="doc-backlink">↩</a></p>
      <figure class="article-image">
        <a href="/media/goal-keep-solving-github-issues-is-perhaps-enough/studio-issue-review.png"><img src="/media/goal-keep-solving-github-issues-is-perhaps-enough/studio-issue-review.png" alt="Project board with a question about a Markdown export and the review panel open for a keyboard focus fix." /></a>
      </figure>
    </li>
    <li id="note-machine" role="doc-endnote">
      <p>A Mac mini, a VM with a rich desktop environment, whatever you fancy. <a href="#ref-machine" data-footnote-backref aria-label="Back to reference 2" role="doc-backlink">↩</a></p>
    </li>
    <li id="note-goal" role="doc-endnote">
      <p>Sure, you could skip the goal and trigger an agent on each GitHub event. The nice thing about having it stick around is that you could send it a screenshot on Slack and have it ping you when there's a fix to try. Or whatever else saves your team a bit of time.</p>
      <p>In theory, you could have one agent coordinate things, another write the code and let the two talk to each other. <a href="#ref-goal" data-footnote-backref aria-label="Back to reference 3" role="doc-backlink">↩</a></p>
    </li>
    <li id="note-jira" role="doc-endnote">
      <p>At most companies, setting up the workflow in that diagram used to involve a Jira ticket to configure Jira. You really didn't want to pick that one up. <a href="#ref-jira" data-footnote-backref aria-label="Back to reference 4" role="doc-backlink">↩</a></p>
    </li>
    <li id="note-questions" role="doc-endnote">
      <p>Even if you keep bothering it with extra questions while it's at it. <a href="#ref-questions" data-footnote-backref aria-label="Back to reference 5" role="doc-backlink">↩</a></p>
    </li>
    <li id="note-leuven" role="doc-endnote">
      <p>I built a good chunk of <a href="https://leuven.site/">leuven.site</a> with Codex in goal mode. <a href="#ref-leuven" data-footnote-backref aria-label="Back to reference 6" role="doc-backlink">↩</a></p>
      <figure class="article-image">
        <a href="/media/goal-keep-solving-github-issues-is-perhaps-enough/leuven-grote-markt.jpg"><img src="/media/goal-keep-solving-github-issues-is-perhaps-enough/leuven-grote-markt.jpg" alt="A 3D view of Leuven's Grote Markt on leuven.site, looking across the rooftops towards the town hall." /></a>
      </figure>
    </li>
    <li id="note-process" role="doc-endnote">
      <p>In other words, you need a mature software development process. <a href="#ref-process" data-footnote-backref aria-label="Back to reference 7" role="doc-backlink">↩</a></p>
    </li>
    <li id="note-one-issue" role="doc-endnote">
      <p>Debatable, but let's assume this for the time being. <a href="#ref-one-issue" data-footnote-backref aria-label="Back to reference 8" role="doc-backlink">↩</a></p>
    </li>
    <li id="note-review-limit" role="doc-endnote">
      <p><math><mi>x</mi></math> is the number of PRs you can review before “Looks good to me” becomes an act of faith. <a href="#ref-review-limit" data-footnote-backref aria-label="Back to reference 9" role="doc-backlink">↩</a></p>
    </li>
    <li id="note-roles" role="doc-endnote">
      <p>That could be a developer, a product manager, an analyst, etc. <a href="#ref-roles" data-footnote-backref aria-label="Back to reference 10" role="doc-backlink">↩</a></p>
    </li>
    <li id="note-input" role="doc-endnote">
      <p>To be fair, I don't particularly like going back and forth with an agent in GitHub issue comments. It's sloooow and intransparent. I'd probably hook the agent up to Slack or Telegram so it can ping the right person and get an answer straight away. <a href="#ref-input" data-footnote-backref aria-label="Back to reference 11" role="doc-backlink">↩</a></p>
    </li>
  </ol>
</section>
