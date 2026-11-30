# Manual accessibility checks

The automated suite covers a lot, but it can't tell whether something makes sense. Try these by hand.
AA is the minimum; items marked AAA are the aim.

## Keyboard

- [ ] Do the main tasks without a mouse, including fixing form errors (2.1.1, AAA 2.1.3)
- [ ] Focus order follows reading order, and is somewhere sensible after something opens, closes or is deleted (2.4.3)
- [ ] Dialogs: focus starts inside, stays inside, Escape closes, focus returns to what opened it (2.1.2, 2.4.3)
- [ ] Menus, tabs and other widgets work with the keys people expect: <https://www.w3.org/WAI/ARIA/apg/patterns>
- [ ] Single-key shortcuts can be turned off or only work while focused (2.1.4)
- [ ] Nothing happens just from receiving focus (3.2.1)

## Screen reader

Try Orca (Linux), NVDA (Windows) or TalkBack (Android).

- [ ] Headings, lists, landmarks and tables read as what they look like (1.3.1)
- [ ] Alt text says what an image is for; decorative images are skipped (1.1.1)
- [ ] Controls announce a name, role and state that match what's visible (4.1.2, 2.5.3)
- [ ] Status messages and errors are announced once, without moving focus (4.1.3)
- [ ] Link and button names make sense out of context (2.4.4, AAA 2.4.9)
- [ ] Words in another language are marked up with `lang` (3.1.2)

## Visual

- [ ] Nothing relies on colour, shape or position alone (1.4.1, 1.3.3)
- [ ] 200% text and 400% zoom still work (1.4.4, 1.4.10)
- [ ] Text isn't baked into images (1.4.5, AAA 1.4.9)
- [ ] Works in forced colours / Windows high contrast
- [ ] Nothing flashes; movement can be paused; reduced motion is respected (2.3.1, 2.2.2, AAA 2.3.3)
- [ ] Works in portrait and landscape (1.3.4)

## Pointer

- [ ] Dragging and gestures have a single-click alternative (2.5.1, 2.5.7)
- [ ] Pressing down doesn't trigger anything until release (2.5.2)
- [ ] Shaking or tilting has another way to do it (2.5.4)

## Forms

- [ ] Errors say what's wrong and how to fix it, in text, by the field (3.3.1, 3.3.3)
- [ ] Anything important can be checked, corrected or undone (3.3.4, AAA 3.3.6)
- [ ] People aren't asked for the same thing twice (3.3.7)
- [ ] Signing in doesn't need a puzzle or memory, and pasting works (3.3.8, AAA 3.3.9)
- [ ] Personal details have `autocomplete` (1.3.5)
- [ ] Changing a field doesn't submit or navigate (3.2.2)

## Media

- [ ] Video has accurate captions and audio description or a transcript (1.2.2, 1.2.3, 1.2.5)
- [ ] Audio has a transcript (1.2.1)
- [ ] Nothing plays sound by itself for more than 3 seconds (1.4.2, AAA 1.4.7)
- [ ] Embeds have a title, and Tab gets in and out

## Content

- [ ] Plain language; hard parts have a simpler version (AAA 3.1.5)
- [ ] Abbreviations and unusual words are explained (AAA 3.1.3, 3.1.4)
- [ ] Time limits can be extended, and people are warned about losing work (2.2.1, AAA 2.2.6)
- [ ] There's more than one way to find a page, and help is in the same place (2.4.5, 3.2.6)
