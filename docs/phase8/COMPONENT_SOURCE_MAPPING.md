# Component and evidence mapping

The reference exposes a rendered site and public assets, not a verified readable source repository. Do not treat minified/public browser resources as the original source. Local ownership was checked in the React tree.

| Feature | Local owner | Evidence / open point |
|---|---|---|
| Routing, shared frame, navigation | `src/App.tsx`, `src/components/layout/SiteFrame.tsx`, `Navigation.tsx` | Routes verified by `phase8-browser-results.json`; transition timing needs per-route capture. |
| Homepage/profile and entrance | `src/pages/HomePage.tsx`, `src/components/home/HeroIntroduction.tsx`, `src/components/layout/EntranceOverlay.tsx` | Prior frame clips and ten-load summary: `docs/phase7-1g-qa/local/phase7-1g-results.json`; this run did not repeat throttled trials. |
| Art renderer | `src/components/home/PaintingCanvas.tsx`, `src/data/artwork.ts` | Reference and local captures from Phase 7; shader/texture parity needs fresh interaction diff. |
| Character | `src/components/home/ProfileAvatar.tsx`, `src/components/layout/CharacterPresence.tsx`, `src/data/toyReactions.ts` | Reactions in `docs/CHARACTER_REACTION_INVENTORY.md`; exhaustive reaction matrix remains open. |
| Audio | `src/components/audio/SoundProvider.tsx`, `AudioControls.tsx` | `docs/CHARACTER_AUDIO_PARITY.md`; generated tone playback is not acoustic proof. |
| Physics and toys | `src/components/layout/DraggableScene.tsx`, `DraggablePile.css`, `src/data/footerToys.ts`, `SceneOverlays.tsx` | 13 objects, camera, magnifier, flute and cassette in `docs/TOY_INTERACTION_MATRIX.md`; exact physical constants unverified. Scene is now deferred by `DeferredPlayground.tsx`. |
| About/work/testimonials | `src/pages/AboutPage.tsx`, `WorkPage.tsx`, `src/components/home/TestimonialsCarousel.tsx` | Existing `docs/ABOUT_WORK_REFERENCE_AUDIT.md`; homepage route capture. |
| Case studies | `src/pages/CaseStudiesPage.tsx`, `src/pages/case-studies/*`, `src/data/caseStudies.ts` | Local index and two authored studies load; direct reference study URL currently 404. |
| Human/gallery/player | `src/pages/HumanPage.tsx`, `src/data/humanGallery.ts`, `ReadingAudioPlayer.tsx` | `docs/HUMAN_GALLERY_PARITY.md` and `docs/HUMAN_AUDIO_PLAYER_PARITY.md`; 54-item count is from existing QA. |
| Postcards | `src/pages/PostcardPage.tsx`, `src/features/postcards/postcardService.ts`, `src/lib/firebase*.ts` | `POSTCARD_LIVE_STATUS.md`; emulator evidence does not establish live persistence. |
| Tokens and shared styles | `src/styles/tokens.css`, `typography.css`, `global.css` | Shared 720px frame token and dotted shell edge; per-token pixel comparison remains incomplete. |

There is no separate local page source for the reference; reference implementation comparison is limited to browser-observable behaviour, response metadata, and authorized assets already documented in `docs/ASSET_MANIFEST.md`.
