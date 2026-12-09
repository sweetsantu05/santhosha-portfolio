# Human audio player parity

## Reference and local state

The supplied screenshot shows the original Human article's rounded player card, circular play affordance, 64 static waveform bars, elapsed time and duration. The local Human page uses that composition and the reference's deterministic 64-bar shape. Bars remain stable between renders. The static bar chart and disabled play affordance are clearly identified as unavailable; no fake duration or progress is shown.

The source page points at `/music.mp3`. The track was not copied: no redistribution license was established, and Phase 7.1D requires the exact authorized music rather than a substitute. The unrelated CC BY 4.0 Kevin MacLeod track remains in the global cassette control, not this player. Thus the Human player cannot play, pause, seek, or report duration yet. This is an intentional license-bound limitation, not a tested playback success.

The player has been checked for overflow in 11 viewport widths in both themes. The exact waveform contour is a stable local reconstruction rather than extracted audio data.
