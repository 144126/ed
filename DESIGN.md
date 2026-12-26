# 54

54.red9.me is everything ed has made, as a full deck of cards: 52 plus two jokers is 54.
It is a show, not a pitch. No hiring talk, no contact form.

## the idea

- every card is one real thing. hearts = things people use, clubs = machines, spades = films, diamonds = design. jokers = slick and this site.
- the 54 cards spell "54", then get dealt into their slots as you scroll.
- "let me read your mind" is a real card trick: 21 cards, three questions, always right. no ai, no tracking.
- red9 is the 9 of hearts.

## look

- table `#0b0b0c`, text `#f5f3ef`, quiet text `#a5a29b`, one red `#ff4338`.
- straight lines only. corners are cut at 45 degrees. suits are redrawn with straight lines in `src/lib/marks.ts`.
- geist, all lowercase, full sentences.

## code

- `src/lib/deck.ts` the 54 cards and the ones that sat out. `src/lib/wall.ts` everything else, one line each.
- `src/lib/gl.ts` draws every card and shadow in one webgl2 call. 1 unit = 1 css pixel, so a card lines up with its slot in the page.
- `src/lib/table.svelte.ts` moves the cards: scroll dealing, shuffling, the trick, opening one.
- a card at rest in a slot is a normal `<img>`. webgl only draws cards that are moving, and stops when nothing is.
- no webgl: plain images and `og.jpg`. reduced motion: cards jump instead of fly.

## add or change a card

1. edit `src/lib/deck.ts` (keep 13 per suit, 54 in all).
2. put a picture shaped 456x656 in a folder as `{id}.png`.
3. `node scripts/face.mjs <folder> {id}` writes `static/c/{id}.webp` with the rank and suit.

films live in `static/v` (720p mp4 + webp poster), pages that run in the site in `static/play`, pictures in `static/w` and `static/work`.
