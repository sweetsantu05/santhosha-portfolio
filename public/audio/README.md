Place an authorized copy of the MP3 at `public/audio/local-forecast.mp3`, then set `available` to `true` in `src/components/audio/SoundProvider.tsx`. The player constructs its Audio object only after the user chooses play (`preload="none"`) and preserves state across client-side route changes.

Track credit:

- Title: Local Forecast
- Artist: Kevin MacLeod (incompetech.com)
- Source: https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1300010
- License: Creative Commons Attribution 4.0 (CC BY 4.0), https://creativecommons.org/licenses/by/4.0/
- Modifications: none to a supplied file; no track file has been supplied or included.

The reference credits an edited version, but that edited audio file was not provided. The player is disabled until the local file and availability flag are updated.
