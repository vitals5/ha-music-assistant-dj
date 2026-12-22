import type { DjIntroSkipMode, DjLanguage, DjOutroTrimMode } from '../types';

export interface DjStrings {
  topBar: {
    menuAriaLabel: string;
    selectPlayerAriaLabel: string;
    noPlayers: string;
    djMode: string;
    on: string;
    off: string;
    limiterTitle: string;
    crossfadeAriaLabel: string;
  };
  banner: {
    disconnectedTitle: string;
    reconnecting: (attempt: number) => string;
  };
  errors: {
    wsFailed: (err: string) => string;
    previewSignFailed: string;
    seekFailed: (err: string) => string;
    configSaveFailed: (err: string) => string;
    enableCrossfadeFailed: (err: string) => string;
    transitionCommandFailed: string;
  };
  flowStatus: {
    already_buffered: string;
    source_changed: string;
    busy: string;
    not_ready: string;
    unavailable: string;
    invalid_cue: string;
    not_mixable: string;
    fallback: string;
  };
  bpm: {
    missing: string;
  };
  deckLive: {
    empty: string;
    playPauseTitle: string;
    unknownArtist: string;
    remaining: string;
    elapsed: string;
    phaseBarAriaLabel: string;
    seekTooltip: string;
    liveNotSeekableTooltip: string;
    outroZoneTitle: (sec: number) => string;
    tapDragToSeek: string;
    outroZoneLegend: (sec: number) => string;
  };
  mixer: {
    checkingTransition: string;
    transitionStarted: string;
    transitionNow: string;
    waitingForServer: string;
    doubleTapGuard: string;
    startAt: (cue: string) => string;
    autoIntroSkip: string;
    bannerStarted: string;
    bannerCrossfading: string;
    remainingShort: (sec: number) => string;
    bannerAutoCrossfadeIn: string;
    warnSkipCrossfade: string;
    warnQueueCrossfade: string;
    infoDeckBBuffered: string;
    transitionPreset: string;
    adaptiveActive: string;
    autoSelected: (label: string, delta: string) => string;
    bpmMissingFallback: (fallback: string) => string;
    presetDisabledTooltip: string;
    adaptiveCrossfadeTooltip: string;
    bpmSyncTooltip: string;
    smartTogglesHint: string;
    introSkipLabel: string;
    outroTrimLabel: string;
    introOptions: Record<DjIntroSkipMode, string>;
    outroOptions: Record<DjOutroTrimMode, string>;
    masterLabel: string;
    masterVolumeAriaLabel: string;
    volumeDownLabel: string;
    volumeUpLabel: string;
    muteTitle: string;
    unmuteTitle: string;
    mutedBtn: string;
    muteBtn: string;
  };
  deckCue: {
    empty: string;
    buffered: string;
    loading: string;
    previewing: string;
    ready: string;
    unknownArtist: string;
    recommended: (label: string) => string;
    bpmAnalysisPending: string;
    cueListenTitle: string;
    stopCue: string;
    cueListen: string;
    previewVolumeAriaLabel: string;
    liveStreamTooltip: string;
    scrubTooltip: string;
    windowLabel: (start: string, end: string) => string;
    emptyRailHint: string;
    cueSectionTitle: string;
    setCueTooltip: string;
    jumpCueTooltip: string;
    clearCueTooltip: string;
    nudgeCueTooltip: (signedDelta: string) => string;
    errSeekUnsupported: string;
    errNotSupported: string;
    errNotAllowed: string;
    errGeneric: (raw: string) => string;
    errAudioLoad: string;
  };
  queue: {
    tabQueue: string;
    tabSearch: string;
    emptyQueue: string;
    dragBanner: (pos: number) => string;
    dragHandleTitle: string;
    unknownArtist: string;
    loadDeckBTitle: string;
    loadDeckB: string;
    playNextTitle: string;
    playNext: string;
    removeTitle: string;
    removeAriaLabel: string;
    searchPlaceholder: string;
    searching: string;
    search: string;
    loadingResults: string;
    emptySearchHint: string;
    searchLoadDeckBTitle: string;
    searchLoadDeckB: string;
    searchAddQueueTitle: string;
    searchAddQueue: string;
  };
}

const DE_STRINGS: DjStrings = {
  topBar: {
    menuAriaLabel: 'Menü',
    selectPlayerAriaLabel: 'Ziel-Player wählen',
    noPlayers: 'Keine Flow-Player verfügbar',
    djMode: 'DJ-Modus',
    on: 'AN',
    off: 'AUS',
    limiterTitle: 'Flow Master Limiter',
    crossfadeAriaLabel: 'Crossfade-Dauer in Sekunden',
  },
  banner: {
    disconnectedTitle: 'Verbindung unterbrochen:',
    reconnecting: (attempt) =>
      `Music-Assistant-Server nicht erreichbar (Versuch ${attempt}). Reconnect läuft…`,
  },
  errors: {
    wsFailed: (err) => `HA-WebSocket-Fehler: ${err}`,
    previewSignFailed: 'Preview-URL konnte nicht signiert werden.',
    seekFailed: (err) => `Sprung im Track fehlgeschlagen: ${err}`,
    configSaveFailed: (err) => `Konfiguration konnte nicht gespeichert werden: ${err}`,
    enableCrossfadeFailed: (err) => `Queue-Crossfade konnte nicht aktiviert werden: ${err}`,
    transitionCommandFailed:
      'Übergang konnte nicht gestartet werden (Befehl fehlgeschlagen – kein Hard-Skip-Fallback).',
  },
  flowStatus: {
    already_buffered:
      'Übergang für diesen Track läuft bereits im Flow-Puffer – bestehender Übergang bleibt unverändert.',
    source_changed: 'Deck A hat gewechselt – Wiedergabestatus wurde aktualisiert.',
    busy: 'Es läuft bereits ein anderer Übergang – Status aktualisiert, bitte kurz warten.',
    not_ready:
      'Flow-Übergang momentan nicht bereit (Wiedergabe, DJ-Modus oder Skip-Crossfade prüfen) – Status aktualisiert.',
    unavailable: 'Ziel-Track ist nicht verfügbar – bitte einen anderen Track für Deck B wählen.',
    invalid_cue: 'Ungültiger Cue-Point für diesen Track – bitte Cue anpassen oder löschen.',
    not_mixable: 'Dieser Track kann nicht gemixt werden – bitte Auswahl prüfen.',
    fallback: 'Übergang wurde vom Server abgelehnt (kein Hard-Skip-Fallback).',
  },
  bpm: {
    missing: 'BPM fehlt',
  },
  deckLive: {
    empty: 'Kein aktiver Track auf Deck A',
    playPauseTitle: 'Play / Pause',
    unknownArtist: 'Unbekannter Interpret',
    remaining: 'Restzeit',
    elapsed: 'Medienzeit',
    phaseBarAriaLabel: 'Fortschritt und Outro-Zone',
    seekTooltip: 'Klicken oder ziehen zum Springen im Track',
    liveNotSeekableTooltip: 'Live-Stream (nicht seekbar)',
    outroZoneTitle: (sec) => `Crossfade / Outro-Zone (${sec}s)`,
    tapDragToSeek: 'TIPPEN / ZIEHEN ZUM SPRINGEN',
    outroZoneLegend: (sec) => `OUTRO-ZONE (${sec}s)`,
  },
  mixer: {
    checkingTransition: 'Prüfe Übergang…',
    transitionStarted: 'Übergang gestartet…',
    transitionNow: 'TRANSITION NOW',
    waitingForServer: 'Warte auf Server…',
    doubleTapGuard: 'Doppelklick-Schutz (1,5s)',
    startAt: (cue) => `Start ab ${cue}`,
    autoIntroSkip: 'Auto Intro-Skip',
    bannerStarted: '⚡ ÜBERGANG GESTARTET',
    bannerCrossfading: '🌊 CROSSFADE LÄUFT',
    remainingShort: (sec) => `NOCH ${sec}s`,
    bannerAutoCrossfadeIn: '⏱ AUTO-CROSSFADE IN',
    warnSkipCrossfade: '⚠ Skip-Crossfade: AUS – aktivieren',
    warnQueueCrossfade: '⚠ Queue-Crossfade: AUS – aktivieren',
    infoDeckBBuffered: '✓ Deck B ist bereits im Flow-Puffer (Übergang läuft bereits)',
    transitionPreset: 'Transition Preset',
    adaptiveActive: 'ADAPTIV AKTIV',
    autoSelected: (label, delta) => `Auto gewählt: ${label} (${delta})`,
    bpmMissingFallback: (fallback) => `BPM fehlt – Fallback: ${fallback}`,
    presetDisabledTooltip:
      'Deaktiviert solange Adaptive Crossfade aktiv ist (MA wählt automatisch nach BPM)',
    adaptiveCrossfadeTooltip:
      'Wählt Preset automatisch nach BPM-Differenz: ≤12% Bass-Swap, ≤20% Echo-Out, >20% Quick-Cut',
    bpmSyncTooltip: 'Passt Tempo von Deck B beim Bass-Swap leicht an Deck A an (max. ±6%)',
    smartTogglesHint:
      'Adaptive Crossfade: ≤12% Bass-Swap · ≤20% Echo-Out · >20% Quick-Cut · BPM Sync: ±6%',
    introSkipLabel: 'Intro-Skip',
    outroTrimLabel: 'Outro-Trim',
    introOptions: {
      off: 'Aus',
      silence: 'Stille',
      quiet_intro: 'Leise',
      aggressive: 'Aggressiv',
      drum_beat: 'Drum Beat',
    },
    outroOptions: {
      off: 'Aus',
      silence: 'Stille',
      energy_drop: 'Energy Drop',
    },
    masterLabel: 'MASTER',
    masterVolumeAriaLabel: 'Master-Lautstärke',
    volumeDownLabel: 'Lautstärke -1%',
    volumeUpLabel: 'Lautstärke +1%',
    muteTitle: 'Stummschalten',
    unmuteTitle: 'Stummschaltung aufheben',
    mutedBtn: '🔇 MUTED',
    muteBtn: '🔊 MUTE',
  },
  deckCue: {
    empty: 'Kein nächster Track in der Warteschlange',
    buffered: 'IM PUFFER',
    loading: '⏳ LÄDT…',
    previewing: '🎧 PREVIEWING',
    ready: 'READY',
    unknownArtist: 'Unbekannter Interpret',
    recommended: (label) => `Empfohlen: ${label}`,
    bpmAnalysisPending: 'BPM-Analyse ausstehend',
    cueListenTitle: 'Nur lokal im Browser vorhören',
    stopCue: '🎧 STOP CUE',
    cueListen: '🎧 CUE LISTEN',
    previewVolumeAriaLabel: 'Preview-Lautstärke',
    liveStreamTooltip: 'Kein Cue-Point für Live-Streams',
    scrubTooltip: 'Klicken oder ziehen zum Vorhören',
    windowLabel: (start, end) => `Fenster ${start}–${end} · überall vorspulbar`,
    emptyRailHint: 'Überall tippen/ziehen · CUE LISTEN hört ab Cursor vor',
    cueSectionTitle: 'Start ab Drop (Cue-Point)',
    setCueTooltip: 'Aktuelle Preview-Position als Cue speichern',
    jumpCueTooltip: 'Im Preview zum gesetzten Cue springen',
    clearCueTooltip: 'Cue löschen (Auto Intro-Skip aktiv)',
    nudgeCueTooltip: (signedDelta) => `Cue um ${signedDelta}s anpassen`,
    errSeekUnsupported: 'Diese Quelle unterstützt kein Vorhören ab einer späteren Position.',
    errNotSupported: 'Preview-Quelle wird von diesem Browser oder Provider nicht unterstützt.',
    errNotAllowed: 'Wiedergabe blockiert – bitte erneut auf CUE LISTEN tippen.',
    errGeneric: (raw) => `Preview konnte nicht gestartet werden: ${raw}`,
    errAudioLoad: 'Audio-Preview konnte nicht geladen werden (Provider oder Netzwerk).',
  },
  queue: {
    tabQueue: 'Warteschlange',
    tabSearch: 'Suche & Playlists',
    emptyQueue: 'Keine kommenden Tracks in der Warteschlange.',
    dragBanner: (pos) =>
      `Verschieben → Position #${pos} (oben/unten am Rand halten zum schnellen Scrollen)`,
    dragHandleTitle: 'Ziehen zum Umsortieren (am Rand schnell scrollen)',
    unknownArtist: 'Unbekannt',
    loadDeckBTitle: 'In Deck B zum Vorhören & Cue setzen laden (ändert Queue nicht)',
    loadDeckB: 'In Deck B',
    playNextTitle: 'Direkt nach dem aktuellen Song einreihen',
    playNext: '↑ Als Nächstes',
    removeTitle: 'Aus Warteschlange entfernen',
    removeAriaLabel: 'Entfernen',
    searchPlaceholder: 'Track oder Interpret über alle MA-Provider suchen…',
    searching: 'Suche…',
    search: 'Suchen',
    loadingResults: 'Ergebnisse werden geladen…',
    emptySearchHint: 'Suche starten oder eine Playlist oben auswählen.',
    searchLoadDeckBTitle: 'Direkt nach dem aktuellen Song einreihen und in Deck B laden',
    searchLoadDeckB: 'In Deck B (Next)',
    searchAddQueueTitle: 'Hinten an die Warteschlange anhängen',
    searchAddQueue: '+ Warteschlange',
  },
};

const EN_STRINGS: DjStrings = {
  topBar: {
    menuAriaLabel: 'Menu',
    selectPlayerAriaLabel: 'Select target player',
    noPlayers: 'No flow players available',
    djMode: 'DJ Mode',
    on: 'ON',
    off: 'OFF',
    limiterTitle: 'Flow Master Limiter',
    crossfadeAriaLabel: 'Crossfade duration in seconds',
  },
  banner: {
    disconnectedTitle: 'Connection lost:',
    reconnecting: (attempt) =>
      `Music Assistant server unreachable (attempt ${attempt}). Reconnecting…`,
  },
  errors: {
    wsFailed: (err) => `HA WebSocket error: ${err}`,
    previewSignFailed: 'Could not sign preview URL.',
    seekFailed: (err) => `Track seek failed: ${err}`,
    configSaveFailed: (err) => `Could not save configuration: ${err}`,
    enableCrossfadeFailed: (err) => `Could not enable queue crossfade: ${err}`,
    transitionCommandFailed:
      'Transition could not be started (command failed – no hard-skip fallback).',
  },
  flowStatus: {
    already_buffered:
      'Transition for this track is already in the flow buffer – keeping the existing transition.',
    source_changed: 'Deck A changed – playback state has been refreshed.',
    busy: 'Another transition is already in progress – state refreshed, please wait briefly.',
    not_ready:
      'Flow transition is currently not ready (check playback, DJ mode, or skip crossfade) – state refreshed.',
    unavailable: 'Target track is unavailable – please pick another track for Deck B.',
    invalid_cue: 'Invalid cue point for this track – please adjust or clear the cue.',
    not_mixable: 'This track cannot be mixed – please check your selection.',
    fallback: 'Transition was rejected by the server (no hard-skip fallback).',
  },
  bpm: {
    missing: 'BPM missing',
  },
  deckLive: {
    empty: 'No active track on Deck A',
    playPauseTitle: 'Play / Pause',
    unknownArtist: 'Unknown Artist',
    remaining: 'Remaining',
    elapsed: 'Elapsed',
    phaseBarAriaLabel: 'Progress and outro zone',
    seekTooltip: 'Click or drag to seek within the track',
    liveNotSeekableTooltip: 'Live stream (not seekable)',
    outroZoneTitle: (sec) => `Crossfade / Outro zone (${sec}s)`,
    tapDragToSeek: 'TAP / DRAG TO SEEK',
    outroZoneLegend: (sec) => `OUTRO ZONE (${sec}s)`,
  },
  mixer: {
    checkingTransition: 'Checking transition…',
    transitionStarted: 'Transition started…',
    transitionNow: 'TRANSITION NOW',
    waitingForServer: 'Waiting for server…',
    doubleTapGuard: 'Double-tap guard (1.5s)',
    startAt: (cue) => `Start at ${cue}`,
    autoIntroSkip: 'Auto Intro-Skip',
    bannerStarted: '⚡ TRANSITION STARTED',
    bannerCrossfading: '🌊 CROSSFADING',
    remainingShort: (sec) => `${sec}s LEFT`,
    bannerAutoCrossfadeIn: '⏱ AUTO-CROSSFADE IN',
    warnSkipCrossfade: '⚠ Skip Crossfade: OFF – Enable',
    warnQueueCrossfade: '⚠ Queue Crossfade: OFF – Enable',
    infoDeckBBuffered: '✓ Deck B is already in flow buffer (transition in progress)',
    transitionPreset: 'Transition Preset',
    adaptiveActive: 'ADAPTIVE ON',
    autoSelected: (label, delta) => `Auto selected: ${label} (${delta})`,
    bpmMissingFallback: (fallback) => `BPM missing – fallback: ${fallback}`,
    presetDisabledTooltip:
      'Disabled while Adaptive Crossfade is active (MA selects automatically by BPM)',
    adaptiveCrossfadeTooltip:
      'Automatically selects preset by BPM delta: ≤12% Bass-Swap, ≤20% Echo-Out, >20% Quick-Cut',
    bpmSyncTooltip: 'Gently adjusts Deck B tempo during Bass-Swap to match Deck A (max ±6%)',
    smartTogglesHint:
      'Adaptive Crossfade: ≤12% Bass-Swap · ≤20% Echo-Out · >20% Quick-Cut · BPM Sync: ±6%',
    introSkipLabel: 'Intro Skip',
    outroTrimLabel: 'Outro Trim',
    introOptions: {
      off: 'Off',
      silence: 'Silence',
      quiet_intro: 'Quiet',
      aggressive: 'Aggressive',
      drum_beat: 'Drum Beat',
    },
    outroOptions: {
      off: 'Off',
      silence: 'Silence',
      energy_drop: 'Energy Drop',
    },
    masterLabel: 'MASTER',
    masterVolumeAriaLabel: 'Master volume',
    volumeDownLabel: 'Volume -1%',
    volumeUpLabel: 'Volume +1%',
    muteTitle: 'Mute',
    unmuteTitle: 'Unmute',
    mutedBtn: '🔇 MUTED',
    muteBtn: '🔊 MUTE',
  },
  deckCue: {
    empty: 'No upcoming track in queue',
    buffered: 'BUFFERED',
    loading: '⏳ LOADING…',
    previewing: '🎧 PREVIEWING',
    ready: 'READY',
    unknownArtist: 'Unknown Artist',
    recommended: (label) => `Recommended: ${label}`,
    bpmAnalysisPending: 'BPM analysis pending',
    cueListenTitle: 'Preview locally in browser only',
    stopCue: '🎧 STOP CUE',
    cueListen: '🎧 CUE LISTEN',
    previewVolumeAriaLabel: 'Preview volume',
    liveStreamTooltip: 'No cue point for live streams',
    scrubTooltip: 'Click or drag to preview',
    windowLabel: (start, end) => `Window ${start}–${end} · seekable anywhere`,
    emptyRailHint: 'Tap/drag anywhere · CUE LISTEN previews from cursor',
    cueSectionTitle: 'Start at Drop (Cue Point)',
    setCueTooltip: 'Save current preview position as cue point',
    jumpCueTooltip: 'Jump preview to saved cue point',
    clearCueTooltip: 'Clear cue point (Auto Intro-Skip active)',
    nudgeCueTooltip: (signedDelta) => `Nudge cue by ${signedDelta}s`,
    errSeekUnsupported: 'This source does not support previewing from a later position.',
    errNotSupported: 'Preview source is not supported by this browser or provider.',
    errNotAllowed: 'Playback blocked – please tap CUE LISTEN again.',
    errGeneric: (raw) => `Preview could not be started: ${raw}`,
    errAudioLoad: 'Audio preview could not be loaded (provider or network).',
  },
  queue: {
    tabQueue: 'Up Next',
    tabSearch: 'Search & Playlists',
    emptyQueue: 'No upcoming tracks in queue.',
    dragBanner: (pos) =>
      `Move → Position #${pos} (hold near top/bottom edge to fast-scroll)`,
    dragHandleTitle: 'Drag to reorder (hold near edge to fast-scroll)',
    unknownArtist: 'Unknown',
    loadDeckBTitle: 'Load into Deck B for preview & cueing (does not change queue)',
    loadDeckB: 'Load Deck B',
    playNextTitle: 'Move directly after the current track',
    playNext: '↑ Play Next',
    removeTitle: 'Remove from queue',
    removeAriaLabel: 'Remove',
    searchPlaceholder: 'Search tracks or artists across all MA providers…',
    searching: 'Searching…',
    search: 'Search',
    loadingResults: 'Loading results…',
    emptySearchHint: 'Start a search or select a playlist above.',
    searchLoadDeckBTitle: 'Queue directly after current track and load into Deck B',
    searchLoadDeckB: 'Load Deck B (Next)',
    searchAddQueueTitle: 'Append to end of queue',
    searchAddQueue: '+ Add to Queue',
  },
};

export function resolveDjLanguage(
  hassLanguage?: string | null,
  navigatorLanguage?: string | null,
): DjLanguage {
  const hassCandidate = typeof hassLanguage === 'string' ? hassLanguage.trim() : '';
  const navCandidate = typeof navigatorLanguage === 'string' ? navigatorLanguage.trim() : '';
  const raw = hassCandidate || navCandidate;
  return raw.toLowerCase().startsWith('de') ? 'de' : 'en';
}

export function getStrings(lang: DjLanguage): DjStrings {
  return lang === 'de' ? DE_STRINGS : EN_STRINGS;
}
