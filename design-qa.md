**Findings**
- [P1] Visual comparison blocked
  Location: splash screen.
  Evidence: selected visual target is the generated World Select Deck concept at `/Users/ammulureddy143/.codex/generated_images/019efed5-6a58-7643-b6cb-b4ef596de62e/exec-1c0eff99-389c-4cce-9249-996b91b71244.png`. The in-app browser required to capture the local implementation reports that it is unavailable.
  Impact: desktop layout, text wrapping, and selected-world interaction cannot be visually compared to the target at the matching viewport.
  Fix: reopen the local app in an available browser surface and capture a 2048x1024 splash screenshot for comparison.

**Open Questions**
- The selected reference contains generated scene imagery; the implementation deliberately retains the app's existing live canvas previews so world cards remain interactive.

**Implementation Checklist**
- [x] Replace the static splash panel with a World Select Deck.
- [x] Add selectable world cards that update the live mission preview.
- [x] Preserve Guest Quest and Google Sync actions.
- [x] Run lint and production build.
- [ ] Capture and compare the splash screen once a browser surface is available.

**Follow-up Polish**
- Compare the desktop splash against the selected target and tune preview height, card density, and typography if needed.

Source visual truth path: `/Users/ammulureddy143/.codex/generated_images/019efed5-6a58-7643-b6cb-b4ef596de62e/exec-1c0eff99-389c-4cce-9249-996b91b71244.png`

Implementation screenshot path: unavailable (in-app browser not available).

Viewport: intended desktop 2048x1024.

State: splash screen, World 1 selected.

Full-view comparison evidence: unavailable because browser capture is blocked.

Focused region comparison evidence: unavailable because browser capture is blocked.

Patches made since the previous QA pass: replaced `SplashScreen` with the interactive World Select Deck and changed `HeroCanvas` to preview the selected world.

final result: blocked
