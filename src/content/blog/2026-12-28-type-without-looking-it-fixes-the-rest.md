---
title: Type Without Looking, It Fixes The Rest
date: 2026-12-28T14:33:00
draft: false
tags:
  - Rust
  - Typeahead
  - Windows
  - Machine Learning
  - Side Project
quote: "Brother. I asked you to fix my grammar, not to write fan fiction."
cover: /uploads/cover-typeahead.webp
---

Yooo, I am back.

No, the half-written drafts in my backlog are still not finished. Yes, I am starting a new one anyway. At this point it is less of a habit and more of a personality trait.

And the timing ? Impeccable. I have an exam coming up. A responsible person would be studying right now. I have instead been hard at work cooking, and this is one of the more interesting things to come out of that kitchen.

![Meme: a car labelled me swerves away from study for the exam to write a spell checker in Rust](/uploads/typeahead-meme-exit.webp)

So this time I have a proper excuse : I was busy building something. It is called **[Typeahead](https://github.com/SpreadSheets600/Typeahead)**, it is written in Rust, and it fixes your spelling while you type, in every Windows app.

```
you type      i wsa thinkin gwe shuold of went yesterday
it becomes    I was thinking we should of went yesterday
it offers     I was thinking we should have gone yesterday     Tab
```

Look at that first line. That is a crime scene. That is also roughly how typing goes when your fingers are faster than your brain.

And before you say _"Just paste it into a chatbot bro"_ : no. I am not copying every WhatsApp message into a giant model running in somebody's data centre to find out that I meant `was`. I wanted one tiny thing that sits in the tray, does **one single job**, does it well, and never sends a single word of mine anywhere.

Sounds simple, right ? Yea. About that.

### How It All Started

It did not start as a grand plan. It started as a small command line tool, lazily named `ac`, that learned words from my own notes. That was it. That was the whole idea.

Then on the _same day_ it grew an editor, a tiny transformer I was training, and ghost text in every app. You know how it goes. One `"what if it could also..."` and suddenly you are not stopping.

Then came Hinglish and Banglish, then emoji search, then themes, then demo GIFs. I was having the time of my life. And then came the humbling : fixes garbling words while I was still typing, and my helper "correcting" `cd` and `git` in the terminal. Nothing deflates your ego like your own project fighting you.

![Meme: Gru presents a plan to make a tiny spell checker, then finds out that it corrects cd and git](/uploads/typeahead-meme-gru.webp)

So I did the painful thing. I threw it out and started v2 from scratch, keeping only the data and the parts that had actually earned their place. The old one had two separate copies of the typing pipeline and held every word list in memory. It worked, but I could not look it in the eye.

![Two weeks of Typeahead, from a small command line tool on 14 December to version 2.3.0 on 27 December](/uploads/typeahead-journey.webp)

Two weeks. It felt like a lot longer, and also like one very long evening.

There is a particular kind of joy in this, and also a particular kind of pain : you fix one word, three others break, you stare at the screen questioning your life choices, then one test goes green and you are a genius again. Repeat.

### The Rules I Set For Myself ( And Then Suffered Under )

A keyboard helper is not an app you open. It runs all day, behind everything else, while you are doing something you actually care about. So it does not get to be greedy.

- **Stay under 200 MB of RAM.** It currently sits at around 120 MB.
- **Never get in the way.** `Enter` sends immediately. No "please wait, checking your grammar".
- **A wrong fix is worse than a missed one.** You may not even be looking at the screen.
- **Everything stays on your PC.**

The memory limit is the interesting one. When you have unlimited memory, every problem looks like it needs a bigger model. When you have a budget, you are forced to ask the annoying question : _does this even need a model ?_

![Memory: the dictionary of one grammar library takes 134 MB, all of Typeahead takes 120 MB, and the limit is 200 MB](/uploads/typeahead-budget.webp)

Mostly, it does not.

Put together, the whole thing looks like this :

![Space checks the spelling with word lists, a pause of 0.7 seconds wakes two small models, and Tab takes the better sentence they offer](/uploads/typeahead-together.webp)

### Stealing Homework From Your Phone

Your phone has been solving this for years, on hardware much weaker than your laptop. So I read how Gboard does it.

It is not one giant brain. It is a chain of small parts : a model for where your finger actually landed, a [finite state transducer decoder with an n-gram language model](https://research.google/blog/the-machine-intelligence-behind-gboard/) to work out the word, and for grammar on Pixel phones, a [20 MB model that runs on the device](https://research.google/blog/grammar-correction-as-you-type-on-pixel-6/).

20 MB. Let that sink in.

A desktop keyboard has no touch coordinates, so my version of the "where did the finger land" model is simply knowing which keys are neighbours on a QWERTY board and which slips are easy to make.

### Phase 1 : Spelling, Or Why There Is No AI Here

Every time you press `Space`, the last word gets looked up. That is it. No model. No thinking face.

The word lists ( 82,000 English words and 242,000 word pairs ) are turned into **FSTs** using the `fst` crate when the app is built. Think of it as a dictionary squeezed so that words share their common parts. It lives inside the exe's read-only data, so it costs no heap, and Windows only loads the bits a lookup actually touches.

Here is the trick with just four words :

![talking, talked, walking and walked share the letters a, l and k, so 10 letters are stored and not 26](/uploads/typeahead-fst.webp)

If your word is not a word, Typeahead lists everything you could have meant, up to two slips away, and scores each one :

- How common is it ?
- Does it make sense after the previous word ?
- How easy is that slip to make ?

![wrok could be work, wrote or wrong. A clear winner is put in, and if it is too close the word stays as typed](/uploads/typeahead-spelling.webp)

And it fixes the word **only if one answer clearly wins**. If it is a close fight, your word stays exactly as you typed it. It also handles missing and misplaced spaces, so `ofthe`, `impor tant` and `lik eit` all get sorted.

95% of words are checked in 3.6 ms or less. You will not notice it, which is the whole point.

It also learns you. `Ctrl+Z` right after a fix puts your word back, and it will not make that fix again. All of this is just counts in a text file on your machine that you can open and read. No mystery.

![A fix you take is done for you next time, a fix you undo is not made again, and a word you keep using is left alone](/uploads/typeahead-learning.webp)

### Phase 2 : The Boss Fight That Is Grammar

Spelling asks _"is this a word ?"_. Grammar asks _"is this what you meant ?"_, and that is a completely different beast.

Here I failed a few times, so allow me to show you the bodies.

**Attempt 1 : harper-core.** A really nice Rust grammar library. But its dictionary alone peaked at **134 MB** in my app, which left no room for anything else under 200. So I replaced it with my own small set of rules.

![Meme: grammar is really hard, panik. There is a nice Rust library for it, kalm. Its dictionary alone eats 134 MB, panik](/uploads/typeahead-meme-panik.webp)

**Attempt 2 : t5-tiny.** A tiny model that rewrites your sentence, about 33 MB when squeezed into 8-bit ( INT8 ). Tiny, fast enough, perfect on paper. Except it sometimes changed the meaning, turning `have went` into `have been`. Another one I tested fixed loads of mistakes and also changed **203 out of 400 perfectly fine chat lines**. It turned "a book fair" into "a fair book".

![Meme: the rewriting model looks at a book fair and asks, is this a fair book?](/uploads/typeahead-meme-pigeon.webp)

Brother. I asked you to fix my grammar, not to write fan fiction.

That is when it clicked. A model that rewrites the whole sentence can rewrite _anything_. So do not let it write. Only let it **mark**.

![The reader marks have, cat and look in a sentence, and they become has, cats and looking](/uploads/typeahead-grammar.webp)

So now there are two small models checking each other, plus the rules :

- **The reader** ( ELECTRA-small, 14 MB ) looks at your sentence and puts a tag on every word : keep it, it is a typo, make it plural, make it past tense, drop it, and so on.
- **The guesser** ( BERT-mini, 20 MB ) hides a word and says what should fit there. In `i got it ___ the shop` it expects `from`, not `form`.

They run through ONNX Runtime, on your CPU, only when you pause for 0.7 seconds. And they **never touch your text**. The better sentence shows up in a small window. Press `Tab` to take it, or keep typing and it disappears.

Spelling changes your text. Grammar only asks.

### The Bug That Made Everything Look Fine

This one deserves its own section.

Squeezing a model into INT8 makes it much smaller. But on CPUs without a certain instruction set ( VNNI ), the numbers overflow. My build machines were exactly such CPUs.

And it did not crash. No error, no warning, nothing. The reader just looked at every single word and went _"yep, looks fine to me"_. The most supportive friend ever, and completely useless.

![Meme: a dog in a burning room. Numbers overflowing on every word. Yep, looks fine to me](/uploads/typeahead-meme-fine.webp)

The fix was one flag : `reduce_range=True`. One. Flag. TT

It keeps the numbers inside the model smaller, so the sums fit again :

![Two products of 255 and 127 add up to 64,770, more than the 32,767 that fits. With weights up to 63 the sum is 32,130, which fits](/uploads/typeahead-int8.webp)

Grammar was not the only thing that fought back. Here is the full wall of shame, and the workarounds :

![Six things that broke while building Typeahead, and how each one was worked around](/uploads/typeahead-workarounds.webp)

### The Part Most English-Only Tools Forget

I do not only type in English. A lot of chat is Hindi or Bengali written in English letters, and to a normal spell checker that is just a wall of typos waiting to be "corrected".

Nothing kills trust faster than your keyboard confidently turning a perfectly good Bengali word into some random English one.

So Typeahead keeps word counts for romanized Hindi and Bengali too, looks at your last 12 words to work out which language you are writing in ( newer words count more ), and fixes each word in _that_ language. On the 86 test lines in romanized Bengali, Hindi or a mix, it changed **zero**.

![ami bhalo achi kintu office jabo na: newer words count more, the line is mostly Bengali, so bhalo and office are both left alone](/uploads/typeahead-language.webp)

No transliteration model, no 2 GB multilingual monster. Just word lists, used properly.

### So Does It Actually Work ?

The same tests run on every change :

| Test | Result |
| :-- | :-- |
| Correct words changed | 0 of 4,361 |
| Chat lines with one slip | 308 of 393 repaired, 2 made worse |
| Chat lines with two slips | 269 of 375 repaired, 15 made worse |
| Grammar mistakes offered the right fix | 89 of 115 |
| Fine casual lines that still got an offer | 5 of 102 |

Being honest, since I hate blogs that only show the good numbers : the spelling was tuned against these tests, so expect slightly worse on your own text. It can still change a name it does not know ( `aniket` became `anime`, which, fair, but no ). And `do she know` still walks right past it.

### One Job. That's It.

The thing I keep coming back to is that almost none of this is "big AI". It is a good dictionary, some scoring, a few rules, and two small models that are only woken up for the one thing the simple parts cannot do.

I keep liking this pattern. [TidyTabs](https://github.com/SpreadSheets600/TidyTabs), my browser extension, is another example : it has one job, grouping your messy tab strip into named groups, and its built-in option does it with two small models ( about 90 MB ) running right inside your browser. No chatbot, no novel about your 47 open tabs. Just groups.

Small tool, one job, your machine. What more could a man ask for ?

If you want to try it, grab `typeahead.exe` from the [latest release](https://github.com/SpreadSheets600/Typeahead/releases/latest). No installer, just run it. Break it, then tell me how.

Now if you will excuse me, I have an exam to study for and some half-written drafts to continue ignoring. Wish me luck, I will need it for at least one of those.

Thanks for reading this far! Drop a comment or reach out if Typeahead "corrects" something it really should not have, and have an awesome day ahead!
