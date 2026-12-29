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
    liveTransitions: string;
    liveTransitionsTitle: string;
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
    hard_cut: string;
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
    playLabel: string;
    pauseLabel: string;
    playTitle: string;
    pauseTitle: string;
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
    bannerLiveBuffering: string;
    bannerCrossfading: string;
    remainingShort: (sec: number) => string;
    bannerAutoCrossfadeIn: string;
    warnSkipCrossfade: string;
    warnQueueCrossfade: string;
    warnLiveTransitionsOff: string;
    liveTransitionSub: string;
    directSwitchSub: string;
    directSwitchAt: (cue: string) => string;
    infoRadioNoFlow: string;
    hardCutStarted: (title: string) => string;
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
    stickyMixBtn: string;
    stickyCutBtn: string;
    stickyJumpToMixerTitle: string;
    stickyCueBadge: (cue: string) => string;
    stickyAutoBadge: string;
    stickyHardCutBadge: string;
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
    liveStreamNoCue: string;
    connectingLiveStream: string;
    singleStreamBlocked: string;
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
    stageNextTitle: string;
    stageNext: string;
    setBadge: (pos: number) => string;
    setResetChip: (count: number) => string;
    setResetTitle: string;
    playNextTitle: string;
    playNext: string;
    removeTitle: string;
    removeAriaLabel: string;
    searchPlaceholder: string;
    playlistSearchPlaceholder: string;
    searching: string;
    search: string;
    loadingResults: string;
    emptySearchHint: string;
    emptyRadioHint: string;
    emptyPlaylistSearchHint: string;
    emptyBrowseHint: string;
    modeAll: string;
    modeTracks: string;
    modeRadio: string;
    modePlaylists: string;
    modeBrowse: string;
    sourceAll: string;
    sourceLibrary: string;
    radioLibrary: string;
    radioPopular: string;
    radioGenres: string;
    playlistsLibrary: string;
    playlistsSearchResults: string;
    genreFilterPlaceholder: string;
    noGenresAvailable: string;
    filterGenreAll: string;
    filterGenreAria: string;
    yearFromPlaceholder: string;
    yearToPlaceholder: string;
    yearFromAria: string;
    yearToAria: string;
    filterReset: string;
    filterResetTitle: string;
    decadeLabel: (decade: number) => string;
    browseProviderBtn: (name: string) => string;
    backBtn: string;
    openContainer: string;
    albumBadge: string;
    playlistBadge: string;
    searchLoadDeckBTitle: string;
    searchLoadDeckB: string;
    searchStageNextTitle: string;
    searchStageNext: string;
    searchAddQueueTitle: string;
    searchAddQueue: string;
    pinTitle: string;
    unpinTitle: string;
    clearQueue: string;
    clearQueueTitle: string;
    clearConfirmPlaying: string;
    clearConfirmIdle: string;
    clearConfirmYes: string;
    clearConfirmCancel: string;
    queueCleared: string;
    queueClearedKeepingDeckA: string;
    containerAddQueue: string;
    containerAddQueueTitle: string;
    containerPlayNext: string;
    containerPlayNextTitle: string;
    addAllInView: string;
    playAllNextInView: string;
    emptyPlaylistsHint: string;
    folderBadge: string;
    addedToQueueFeedback: (label: string) => string;
    addedNextFeedback: (label: string) => string;
    loadedDeckBFeedback: (label: string) => string;
    stagedFeedback: (label: string, pos: number | null) => string;
    actionFailed: (err: string) => string;
    shuffleOn: string;
    shuffleOff: string;
    shuffleTitle: string;
    dynamicLockedTitle: string;
    repeatLabel: string;
    repeatOff: string;
    repeatOne: string;
    repeatAll: string;
    repeatOffTitle: string;
    repeatOneTitle: string;
    repeatAllTitle: string;
    showMoreQueue: (step: number, remaining: number) => string;
    showAllQueue: (total: number) => string;
  };
  guestHost: {
    topBtnLabel: string;
    statusOff: string;
    statusActive: (count: number) => string;
    modalTitle: string;
    close: string;
    tabSession: string;
    tabPermissions: string;
    tabInbox: string;
    tabPwa: string;
    masterLabel: string;
    masterOn: string;
    masterOff: string;
    partyNameLabel: string;
    autoExpireLabel: string;
    expireOff: string;
    expireHours: (h: number) => string;
    expiresAt: (iso: string) => string;
    publicHaUrlLabel: string;
    publicHaUrlHint: string;
    publicHaUrlPlaceholder: string;
    qrHint: string;
    copyLink: string;
    copied: string;
    fullscreenQr: string;
    exitFullscreen: string;
    localFallbackLabel: string;
    rotateToken: string;
    rotateConfirm: string;
    permQueueAdd: string;
    permQueueAddDesc: string;
    permRequireApproval: string;
    permRequireApprovalDesc: string;
    permPlayNext: string;
    permPlayNextDesc: string;
    permLoadDeckB: string;
    permLoadDeckBDesc: string;
    permSkip: string;
    permSkipDesc: string;
    cooldownReqLabel: string;
    cooldownSkipMinLabel: string;
    cooldownSkipGlobalLabel: string;
    cooldownSkipGuestLabel: string;
    secondsSuffix: string;
    inboxEmpty: string;
    inboxApproveAdd: string;
    inboxApproveNext: string;
    inboxApproveDeckB: string;
    inboxReject: string;
    deckBLock: string;
    deckBLocked: string;
    deckBLockTitle: string;
    guestLoadedDeckBToast: (title: string) => string;
    pwaTitle: string;
    pwaDesc: string;
    pwaOpenHosted: string;
    pwaInstallBtn: string;
    pwaConnectedTitle: string;
    pwaRunningStandalone: string;
    pwaInstallCardDesc: string;
    pwaBrowserInstallHint: string;
    pwaIosHint: string;
    pwaLocalLink: string;
    pwaLogout: string;
    pwaTopBtn: string;
  };
  guestApp: {
    loading: string;
    connecting: string;
    endedTitle: string;
    endedDesc: string;
    retry: string;
    nowPlaying: string;
    upNext: string;
    deckBLockedHint: string;
    emptyQueue: string;
    emptyDeckA: string;
    skipBtn: string;
    skipping: string;
    skipCooldown: (label: string) => string;
    tabSearch: string;
    tabQueue: string;
    searchPlaceholder: string;
    searchBtn: string;
    searching: string;
    searchHint: string;
    noResults: string;
    addQueue: string;
    suggest: string;
    playNext: string;
    loadDeckB: string;
    reqCooldown: (label: string) => string;
    addedMsg: string;
    pendingMsg: string;
    playNextMsg: string;
    loadedDeckBMsg: string;
    upvotedExistingMsg: string;
    alreadyInInboxMsg: string;
    deckBLockedMsg: string;
    pinnedBadge: string;
    deckBBadge: string;
    vote: string;
    voted: string;
    offlineBanner: string;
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
    liveTransitions: 'Live (Radio)',
    liveTransitionsTitle: 'Live-Übergänge für Internetradio & Echtzeit-Streams',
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
    hard_cut:
      'Direkter Wechsel (Hard Cut) zu Deck B gestartet – Flow-Übergang war nicht aktiv.',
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
    playLabel: 'PLAY',
    pauseLabel: 'PAUSE',
    playTitle: 'Wiedergabe starten',
    pauseTitle: 'Wiedergabe pausieren',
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
    bannerLiveBuffering: '📡 PUFFERE LIVESTREAM & ÜBERBLENDE…',
    bannerCrossfading: '🌊 CROSSFADE LÄUFT',
    remainingShort: (sec) => `NOCH ${sec}s`,
    bannerAutoCrossfadeIn: '⏱ AUTO-CROSSFADE IN',
    warnSkipCrossfade: '⚠ Skip-Crossfade: AUS – aktivieren',
    warnQueueCrossfade: '⚠ Queue-Crossfade: AUS – aktivieren',
    warnLiveTransitionsOff: '⚠ Live-Übergänge (Radio): AUS – aktivieren',
    liveTransitionSub: 'Live-Übergang (Radio)',
    directSwitchSub: 'Direkter Wechsel (kein Flow)',
    directSwitchAt: (cue) => `Direkt ab ${cue} (Hard Cut)`,
    infoRadioNoFlow:
      'ℹ Radio läuft außerhalb des Flow-Modus → TRANSITION NOW wechselt direkt (Hard Cut). Für weiches Überblenden Radio neu starten, während „Live (Radio)“ aktiv ist.',
    hardCutStarted: (title) =>
      `⚡ Direkter Wechsel (Hard Cut) zu „${title}“ gestartet (kein Flow aktiv).`,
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
    stickyMixBtn: '⚡ MIX',
    stickyCutBtn: '⚡ CUT',
    stickyJumpToMixerTitle: 'Zum Mixer & Deck A scrollen',
    stickyCueBadge: (cue) => `CUE ${cue}`,
    stickyAutoBadge: 'AUTO',
    stickyHardCutBadge: 'HARD CUT',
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
    liveStreamNoCue: 'LIVE STREAM – KEIN CUE-POINT',
    connectingLiveStream: 'Verbinde Livestream…',
    singleStreamBlocked: 'Vorhören nicht möglich – Quelle erlaubt nur einen Stream',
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
    tabSearch: 'Suche & Quellen',
    emptyQueue: 'Keine kommenden Tracks in der Warteschlange.',
    dragBanner: (pos) =>
      `Verschieben → Position #${pos} (oben/unten am Rand halten zum schnellen Scrollen)`,
    dragHandleTitle: 'Ziehen zum Umsortieren (am Rand schnell scrollen)',
    unknownArtist: 'Unbekannt',
    loadDeckBTitle: 'Auf Platz #1 verschieben und in Deck B laden',
    loadDeckB: 'In Deck B',
    stageNextTitle: 'Direkt nach dem zuletzt eingereihten Song (bzw. Deck B) einreihen',
    stageNext: '+ Einreihen',
    setBadge: (pos) => `SET #${pos}`,
    setResetChip: (count) => `Set: ${count} · ✕`,
    setResetTitle: 'Set-Cursor zurücksetzen (nächstes „+ Einreihen“ wieder direkt nach Deck B)',
    playNextTitle: 'Direkt nach dem aktuellen Song einreihen',
    playNext: '↑ Als Nächstes',
    removeTitle: 'Aus Warteschlange entfernen',
    removeAriaLabel: 'Entfernen',
    searchPlaceholder: 'Track, Interpret, Genre oder Jahr suchen…',
    playlistSearchPlaceholder: 'Playlist suchen (z. B. YouTube Music, Spotify, Bibliothek)…',
    searching: 'Suche…',
    search: 'Suchen',
    loadingResults: 'Ergebnisse werden geladen…',
    emptySearchHint: 'Suche starten, Genre/Jahr wählen oder oben eine Quelle bzw. Playlist öffnen.',
    emptyRadioHint:
      'Radiosender per Name oder Genre suchen – oder oben „Meine Radios“, „Beliebt“ bzw. „Genres“ wählen.',
    emptyPlaylistSearchHint:
      'Keine passenden Playlists gefunden – anderen Suchbegriff oder Quelle wählen.',
    emptyBrowseHint: 'Quelle oder Ordner oben auswählen zum Durchsuchen.',
    modeAll: 'Alle',
    modeTracks: '🎵 Tracks',
    modeRadio: '📻 Radio',
    modePlaylists: '📋 Playlists',
    modeBrowse: '📂 Quellen',
    sourceAll: 'Alle Quellen',
    sourceLibrary: 'Bibliothek',
    radioLibrary: '⭐ Meine Radios',
    radioPopular: '🔥 Beliebt',
    radioGenres: '🏷️ Genres',
    playlistsLibrary: '⭐ Meine Playlists',
    playlistsSearchResults: '🔍 Suchergebnisse',
    genreFilterPlaceholder: 'Genre filtern (z. B. House, Techno, 80s)…',
    noGenresAvailable:
      'Keine RadioBrowser-Genres verfügbar (RadioBrowser-Provider in MA prüfen).',
    filterGenreAll: 'Alle Genres',
    filterGenreAria: 'Genre filtern',
    yearFromPlaceholder: 'Jahr / von',
    yearToPlaceholder: 'bis',
    yearFromAria: 'Jahr oder Startjahr',
    yearToAria: 'Endjahr (optional)',
    filterReset: '✕ Filter',
    filterResetTitle: 'Genre- und Jahresfilter zurücksetzen',
    decadeLabel: (decade) => (decade < 2000 ? `${decade % 100}er` : `${decade}er`),
    browseProviderBtn: (name) => `📂 ${name} durchsuchen`,
    backBtn: '← Zurück',
    openContainer: 'Öffnen →',
    albumBadge: 'ALBUM',
    playlistBadge: 'PLAYLIST',
    searchLoadDeckBTitle: 'Auf Platz #1 einfügen und in Deck B laden',
    searchLoadDeckB: 'In Deck B',
    searchStageNextTitle: 'Direkt nach dem zuletzt eingereihten Song (bzw. Deck B) einfügen',
    searchStageNext: '+ Einreihen',
    searchAddQueueTitle: 'Hinten an die Warteschlange anhängen',
    searchAddQueue: '+ Queue',
    pinTitle: 'Position fixieren (Voting sortiert diesen Track nicht um)',
    unpinTitle: 'Fixierung aufheben',
    clearQueue: '🗑 Leeren',
    clearQueueTitle: 'Warteschlange und Deck B leeren (Deck A läuft weiter)',
    clearConfirmPlaying:
      'Warteschlange und Deck B leeren? Das aktuelle Lied auf Deck A läuft weiter.',
    clearConfirmIdle: 'Komplette Warteschlange wirklich leeren?',
    clearConfirmYes: 'Ja, leeren',
    clearConfirmCancel: 'Abbrechen',
    queueCleared: 'Warteschlange geleert.',
    queueClearedKeepingDeckA: 'Warteschlange & Deck B geleert – Deck A läuft weiter.',
    containerAddQueue: '+ Warteschlange',
    containerAddQueueTitle: 'Alle Titel hinten an die Warteschlange anhängen',
    containerPlayNext: '↑ Als Nächstes',
    containerPlayNextTitle: 'Alle Titel direkt nach dem aktuellen Song einreihen',
    addAllInView: '+ Alle in Queue',
    playAllNextInView: '↑ Alle als Nächstes',
    emptyPlaylistsHint: 'Keine Playlists in der Bibliothek gefunden.',
    folderBadge: 'ORDNER',
    addedToQueueFeedback: (label) => `„${label}“ zur Warteschlange hinzugefügt.`,
    addedNextFeedback: (label) => `„${label}“ als Nächstes eingereiht.`,
    loadedDeckBFeedback: (label) => `„${label}“ in Deck B (Platz #1) geladen.`,
    stagedFeedback: (label, pos) =>
      pos ? `„${label}“ als Set #${pos} eingereiht.` : `„${label}“ ins Set eingereiht.`,
    actionFailed: (err) => `Aktion fehlgeschlagen: ${err}`,
    shuffleOn: '🔀 Shuffle: AN',
    shuffleOff: '🔀 Shuffle: AUS',
    shuffleTitle: 'Zufallswiedergabe umschalten',
    dynamicLockedTitle: 'Im dynamischen Mix-Modus fest vorgegeben',
    repeatLabel: 'Wiederholen',
    repeatOff: 'Keine',
    repeatOne: '🔂 1 Track',
    repeatAll: '🔁 Alle',
    repeatOffTitle: 'Wiederholen aus',
    repeatOneTitle: 'Aktuellen Track wiederholen',
    repeatAllTitle: 'Komplette Warteschlange wiederholen',
    showMoreQueue: (step, remaining) => `+ ${step} weitere anzeigen (noch ${remaining})`,
    showAllQueue: (total) => `Alle ${total} anzeigen`,
  },
  guestHost: {
    topBtnLabel: 'Gäste',
    statusOff: 'AUS',
    statusActive: (count) => `AKTIV · ${count} ${count === 1 ? 'Gast' : 'Gäste'}`,
    modalTitle: 'Gästemodus & App',
    close: 'Schließen',
    tabSession: 'Session & QR',
    tabPermissions: 'Rechte & Limits',
    tabInbox: 'Inbox',
    tabPwa: 'PWA App',
    masterLabel: 'Gästemodus (QR-Code)',
    masterOn: 'AKTIV',
    masterOff: 'AUS',
    partyNameLabel: 'Party-Titel',
    autoExpireLabel: 'Automatisches Ablaufdatum',
    expireOff: 'Kein Ablauf',
    expireHours: (h) => `Nach ${h} Std.`,
    expiresAt: (iso) => `Läuft ab: ${iso}`,
    publicHaUrlLabel: 'Öffentliche Home-Assistant-URL (HTTPS)',
    publicHaUrlHint:
      'Optional, falls Home Assistant nicht automatisch erkannt wird. Wird als Ziel-API an den QR-Code angehängt.',
    publicHaUrlPlaceholder: 'https://ha.beispiel.de',
    qrHint: 'Mit der Smartphone-Kamera scannen – kein Home-Assistant-Login erforderlich.',
    copyLink: 'Link kopieren',
    copied: 'Kopiert!',
    fullscreenQr: 'Vollbild-QR',
    exitFullscreen: 'Schließen',
    localFallbackLabel: 'Lokaler WLAN-Link:',
    rotateToken: 'Token rotieren / Alle trennen',
    rotateConfirm: 'Neues Token erzeugen, alle Gäste trennen sowie Votes und Inbox leeren?',
    permQueueAdd: 'Warteschlange erweitern',
    permQueueAddDesc: 'Gäste dürfen Songs suchen, anhängen oder bestehende hochvoten.',
    permRequireApproval: 'Inbox-Modus (Freigabe nötig)',
    permRequireApprovalDesc: 'Wünsche landen zuerst in der Host-Inbox statt direkt in der Queue.',
    permPlayNext: 'Als Nächstes einreihen (Play Next)',
    permPlayNextDesc: 'Gäste dürfen Tracks direkt hinter Deck A einreihen.',
    permLoadDeckB: 'In Deck B laden',
    permLoadDeckBDesc: 'Gäste dürfen Tracks direkt als nächstes Übergangsziel vorbereiten.',
    permSkip: 'Skip / Transition Now',
    permSkipDesc: 'Gäste dürfen sanft per Crossfade (Flow-Skip) zum nächsten Track springen.',
    cooldownReqLabel: 'Wunsch-Cooldown pro Gast',
    cooldownSkipMinLabel: 'Mindestlaufzeit vor Skip',
    cooldownSkipGlobalLabel: 'Globaler Skip-Cooldown',
    cooldownSkipGuestLabel: 'Persönlicher Skip-Cooldown',
    secondsSuffix: 's',
    inboxEmpty: 'Keine offenen Songwünsche in der Inbox.',
    inboxApproveAdd: '+ Queue',
    inboxApproveNext: 'Als Nächstes',
    inboxApproveDeckB: 'In Deck B',
    inboxReject: 'Ablehnen',
    deckBLock: 'Deck B Sperre',
    deckBLocked: 'Deck B Gesperrt',
    deckBLockTitle: 'Verhindert, dass Gäste Deck B während des Vorhörens überschreiben',
    guestLoadedDeckBToast: (title) => `Gast hat „${title}“ in Deck B geladen`,
    pwaTitle: 'Eigenständige PWA (ma-dj.vs-net.uk)',
    pwaDesc:
      'Öffne das DJ Desk auf ma-dj.vs-net.uk, um es als eigene App neben der Home-Assistant-App auf iPhone, iPad, Android und Desktop zu installieren – ohne manuelles CORS-Setup oder Token.',
    pwaOpenHosted: 'In PWA öffnen (ma-dj.vs-net.uk)',
    pwaInstallBtn: 'App installieren',
    pwaConnectedTitle: 'Mit Home Assistant verbunden',
    pwaRunningStandalone: 'Als App installiert (Standalone-Modus).',
    pwaInstallCardDesc:
      'Installiere DJ Desk direkt als eigenständige App auf diesem Gerät.',
    pwaBrowserInstallHint:
      'Falls kein automatisches Installationsfenster erscheint, öffne das Browser-Menü (⋮ / ☰) und wähle „App installieren“ bzw. „Zum Startbildschirm hinzufügen“.',
    pwaIosHint: 'Auf iPhone / iPad in Safari auf „Teilen“ tippen und „Zum Home-Bildschirm“ wählen.',
    pwaLocalLink: 'Alternativ lokal auf Home Assistant (/ma-dj-app/)',
    pwaLogout: 'Abmelden',
    pwaTopBtn: 'PWA',
  },
  guestApp: {
    loading: 'Party-Session wird verbunden…',
    connecting: 'Verbinde…',
    endedTitle: 'Party-Session beendet',
    endedDesc: 'Die Party-Session ist beendet oder der QR-Code ist abgelaufen.',
    retry: 'Erneut versuchen',
    nowPlaying: 'Läuft gerade',
    upNext: 'Als Nächstes bereit',
    deckBLockedHint: 'Host hört Deck B gerade vor',
    emptyQueue: 'Keine kommenden Tracks in der Warteschlange.',
    emptyDeckA: 'Aktuell läuft kein Track.',
    skipBtn: 'SKIP / NÄCHSTER SONG',
    skipping: 'Übergang läuft…',
    skipCooldown: (label) => `Skip verfügbar in ${label}`,
    tabSearch: 'Wünschen',
    tabQueue: 'Queue & Votes',
    searchPlaceholder: 'Song oder Interpret suchen…',
    searchBtn: 'Suchen',
    searching: 'Suche…',
    searchHint: 'Suche nach einem Song und reihe ihn in die Party-Queue ein.',
    noResults: 'Keine passenden Tracks gefunden.',
    addQueue: '+ Warteschlange',
    suggest: 'Vorschlagen',
    playNext: 'Als Nächstes',
    loadDeckB: 'In Deck B',
    reqCooldown: (label) => `Nächster Wunsch in ${label}`,
    addedMsg: 'Zur Warteschlange hinzugefügt!',
    pendingMsg: 'Vorschlag an den Host gesendet!',
    playNextMsg: 'Als nächster Track eingereiht!',
    loadedDeckBMsg: 'In Deck B vorbereitet!',
    upvotedExistingMsg: 'Schon in der Queue – automatisch hochgevotet!',
    alreadyInInboxMsg: 'Liegt bereits in der Host-Inbox.',
    deckBLockedMsg: 'Deck B ist gerade vom Host gesperrt.',
    pinnedBadge: 'FIXIERT',
    deckBBadge: 'DECK B',
    vote: 'Vote',
    voted: 'Gevotet',
    offlineBanner: 'Verbindung wird wiederhergestellt…',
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
    liveTransitions: 'Live (Radio)',
    liveTransitionsTitle: 'Live transitions for internet radio & realtime streams',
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
    hard_cut:
      'Direct switch (Hard Cut) to Deck B started – Flow transition was not active.',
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
    playLabel: 'PLAY',
    pauseLabel: 'PAUSE',
    playTitle: 'Start playback',
    pauseTitle: 'Pause playback',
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
    bannerLiveBuffering: '📡 BUFFERING LIVE STREAM & BLENDING…',
    bannerCrossfading: '🌊 CROSSFADING',
    remainingShort: (sec) => `${sec}s LEFT`,
    bannerAutoCrossfadeIn: '⏱ AUTO-CROSSFADE IN',
    warnSkipCrossfade: '⚠ Skip Crossfade: OFF – Enable',
    warnQueueCrossfade: '⚠ Queue Crossfade: OFF – Enable',
    warnLiveTransitionsOff: '⚠ Live Transitions (Radio): OFF – Enable',
    liveTransitionSub: 'Live Transition (Radio)',
    directSwitchSub: 'Direct switch (no Flow)',
    directSwitchAt: (cue) => `Direct at ${cue} (Hard Cut)`,
    infoRadioNoFlow:
      'ℹ Radio is playing outside Flow mode → TRANSITION NOW switches directly (Hard Cut). Restart the radio with “Live (Radio)” enabled for smooth blending.',
    hardCutStarted: (title) =>
      `⚡ Direct switch (Hard Cut) to “${title}” started (Flow not active).`,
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
    stickyMixBtn: '⚡ MIX',
    stickyCutBtn: '⚡ CUT',
    stickyJumpToMixerTitle: 'Scroll to Mixer & Deck A',
    stickyCueBadge: (cue) => `CUE ${cue}`,
    stickyAutoBadge: 'AUTO',
    stickyHardCutBadge: 'HARD CUT',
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
    liveStreamNoCue: 'LIVE STREAM – NO CUE POINT',
    connectingLiveStream: 'Connecting live stream…',
    singleStreamBlocked: 'Preview unavailable – source allows only one stream',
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
    tabSearch: 'Search & Sources',
    emptyQueue: 'No upcoming tracks in queue.',
    dragBanner: (pos) =>
      `Move → Position #${pos} (hold near top/bottom edge to fast-scroll)`,
    dragHandleTitle: 'Drag to reorder (hold near edge to fast-scroll)',
    unknownArtist: 'Unknown',
    loadDeckBTitle: 'Move to #1 and load into Deck B',
    loadDeckB: 'To Deck B',
    stageNextTitle: 'Line up right after the last staged track (or Deck B)',
    stageNext: '+ Add to Set',
    setBadge: (pos) => `SET #${pos}`,
    setResetChip: (count) => `Set: ${count} · ✕`,
    setResetTitle: 'Reset set cursor (next "+ Add to Set" goes right after Deck B)',
    playNextTitle: 'Move directly after the current track',
    playNext: '↑ Play Next',
    removeTitle: 'Remove from queue',
    removeAriaLabel: 'Remove',
    searchPlaceholder: 'Search track, artist, genre, or year…',
    playlistSearchPlaceholder: 'Search playlists (e.g. YouTube Music, Spotify, library)…',
    searching: 'Searching…',
    search: 'Search',
    loadingResults: 'Loading results…',
    emptySearchHint: 'Start a search, pick a genre/year, or open a source or playlist above.',
    emptyRadioHint:
      'Search stations by name or genre – or pick My Radios, Popular, or Genres above.',
    emptyPlaylistSearchHint:
      'No matching playlists found – try another search term or source.',
    emptyBrowseHint: 'Select a source or folder above to browse.',
    modeAll: 'All',
    modeTracks: '🎵 Tracks',
    modeRadio: '📻 Radio',
    modePlaylists: '📋 Playlists',
    modeBrowse: '📂 Sources',
    sourceAll: 'All sources',
    sourceLibrary: 'Library',
    radioLibrary: '⭐ My Radios',
    radioPopular: '🔥 Popular',
    radioGenres: '🏷️ Genres',
    playlistsLibrary: '⭐ My Playlists',
    playlistsSearchResults: '🔍 Search Results',
    genreFilterPlaceholder: 'Filter genre (e.g. House, Techno, 80s)…',
    noGenresAvailable:
      'No RadioBrowser genres available (check RadioBrowser provider in MA).',
    filterGenreAll: 'All genres',
    filterGenreAria: 'Filter by genre',
    yearFromPlaceholder: 'Year / from',
    yearToPlaceholder: 'to',
    yearFromAria: 'Year or start year',
    yearToAria: 'End year (optional)',
    filterReset: '✕ Clear',
    filterResetTitle: 'Reset genre and year filters',
    decadeLabel: (decade) => (decade < 2000 ? `${decade % 100}s` : `${decade}s`),
    browseProviderBtn: (name) => `📂 Browse ${name}`,
    backBtn: '← Back',
    openContainer: 'Open →',
    albumBadge: 'ALBUM',
    playlistBadge: 'PLAYLIST',
    searchLoadDeckBTitle: 'Insert at #1 and load into Deck B',
    searchLoadDeckB: 'To Deck B',
    searchStageNextTitle: 'Insert right after the last staged track (or Deck B)',
    searchStageNext: '+ Add to Set',
    searchAddQueueTitle: 'Append to end of queue',
    searchAddQueue: '+ Queue',
    pinTitle: 'Pin position (guest votes will not reorder this track)',
    unpinTitle: 'Unpin position',
    clearQueue: '🗑 Clear',
    clearQueueTitle: 'Clear queue and Deck B (Deck A keeps playing)',
    clearConfirmPlaying:
      'Clear the queue and Deck B? The current track on Deck A will keep playing.',
    clearConfirmIdle: 'Clear the entire queue?',
    clearConfirmYes: 'Yes, clear',
    clearConfirmCancel: 'Cancel',
    queueCleared: 'Queue cleared.',
    queueClearedKeepingDeckA: 'Queue & Deck B cleared – Deck A keeps playing.',
    containerAddQueue: '+ Add to Queue',
    containerAddQueueTitle: 'Append all tracks to end of queue',
    containerPlayNext: '↑ Play Next',
    containerPlayNextTitle: 'Insert all tracks directly after the current track',
    addAllInView: '+ Add All',
    playAllNextInView: '↑ All Next',
    emptyPlaylistsHint: 'No playlists found in library.',
    folderBadge: 'FOLDER',
    addedToQueueFeedback: (label) => `Added “${label}” to queue.`,
    addedNextFeedback: (label) => `Queued “${label}” to play next.`,
    loadedDeckBFeedback: (label) => `Loaded “${label}” into Deck B (#1).`,
    stagedFeedback: (label, pos) =>
      pos ? `Lined up “${label}” as Set #${pos}.` : `Added “${label}” to set.`,
    actionFailed: (err) => `Action failed: ${err}`,
    shuffleOn: '🔀 Shuffle: ON',
    shuffleOff: '🔀 Shuffle: OFF',
    shuffleTitle: 'Toggle shuffle',
    dynamicLockedTitle: 'Locked while queue is in dynamic mix mode',
    repeatLabel: 'Repeat',
    repeatOff: 'Off',
    repeatOne: '🔂 1 Track',
    repeatAll: '🔁 All',
    repeatOffTitle: 'Repeat off',
    repeatOneTitle: 'Repeat current track',
    repeatAllTitle: 'Repeat entire queue',
    showMoreQueue: (step, remaining) => `Show ${step} more (${remaining} left)`,
    showAllQueue: (total) => `Show all ${total}`,
  },
  guestHost: {
    topBtnLabel: 'Guests',
    statusOff: 'OFF',
    statusActive: (count) => `ACTIVE · ${count} ${count === 1 ? 'guest' : 'guests'}`,
    modalTitle: 'Guest Mode & App',
    close: 'Close',
    tabSession: 'Session & QR',
    tabPermissions: 'Permissions',
    tabInbox: 'Inbox',
    tabPwa: 'PWA App',
    masterLabel: 'Guest Mode (QR Code)',
    masterOn: 'ACTIVE',
    masterOff: 'OFF',
    partyNameLabel: 'Party title',
    autoExpireLabel: 'Auto-expire',
    expireOff: 'No expiration',
    expireHours: (h) => `After ${h}h`,
    expiresAt: (iso) => `Expires: ${iso}`,
    publicHaUrlLabel: 'Public Home Assistant URL (HTTPS)',
    publicHaUrlHint:
      'Optional if Home Assistant external URL is not auto-detected. Appended to the QR code so guests can reach the API.',
    publicHaUrlPlaceholder: 'https://ha.example.com',
    qrHint: 'Scan with any smartphone camera – no Home Assistant login required.',
    copyLink: 'Copy link',
    copied: 'Copied!',
    fullscreenQr: 'Fullscreen QR',
    exitFullscreen: 'Close',
    localFallbackLabel: 'Local Wi-Fi link:',
    rotateToken: 'Rotate token / Disconnect all',
    rotateConfirm: 'Generate a new party token, disconnect all guests, and clear votes & inbox?',
    permQueueAdd: 'Add to queue',
    permQueueAddDesc: 'Guests can search tracks and append them (or upvote existing ones).',
    permRequireApproval: 'Inbox approval mode',
    permRequireApprovalDesc: 'Requests land in your host inbox for approval instead of joining directly.',
    permPlayNext: 'Play Next',
    permPlayNextDesc: 'Guests can insert a song directly after Deck A.',
    permLoadDeckB: 'Load into Deck B',
    permLoadDeckBDesc: 'Guests can prepare a song directly as the next Deck B transition target.',
    permSkip: 'Skip / Transition Now',
    permSkipDesc: 'Guests can trigger a smooth crossfade flow skip onto Deck B.',
    cooldownReqLabel: 'Request cooldown per guest',
    cooldownSkipMinLabel: 'Min track time before skip',
    cooldownSkipGlobalLabel: 'Global skip cooldown',
    cooldownSkipGuestLabel: 'Per-guest skip cooldown',
    secondsSuffix: 's',
    inboxEmpty: 'No pending song requests in the inbox.',
    inboxApproveAdd: '+ Queue',
    inboxApproveNext: 'Play Next',
    inboxApproveDeckB: 'Deck B',
    inboxReject: 'Reject',
    deckBLock: 'Deck B Lock',
    deckBLocked: 'Deck B Locked',
    deckBLockTitle: 'Prevent guests from overwriting Deck B while cueing',
    guestLoadedDeckBToast: (title) => `Guest loaded “${title}” into Deck B`,
    pwaTitle: 'Standalone PWA (ma-dj.vs-net.uk)',
    pwaDesc:
      'Open DJ Desk on ma-dj.vs-net.uk to install it alongside the Home Assistant app on iPhone, iPad, Android, and desktop – zero manual CORS or tokens.',
    pwaOpenHosted: 'Open in PWA (ma-dj.vs-net.uk)',
    pwaInstallBtn: 'Install app',
    pwaConnectedTitle: 'Connected to Home Assistant',
    pwaRunningStandalone: 'Installed as app (standalone mode).',
    pwaInstallCardDesc:
      'Install DJ Desk directly as a standalone app on this device.',
    pwaBrowserInstallHint:
      'If no automatic install prompt appears, open your browser menu (⋮ / ☰) and choose “Install app” or “Add to Home screen”.',
    pwaIosHint: 'On iPhone / iPad, tap Share in Safari and choose “Add to Home Screen”.',
    pwaLocalLink: 'Or open locally on Home Assistant (/ma-dj-app/)',
    pwaLogout: 'Sign out',
    pwaTopBtn: 'PWA',
  },
  guestApp: {
    loading: 'Connecting to party session…',
    connecting: 'Connecting…',
    endedTitle: 'Party session ended',
    endedDesc: 'The party session has ended or this QR code has expired.',
    retry: 'Try again',
    nowPlaying: 'Now Playing',
    upNext: 'Ready Up Next',
    deckBLockedHint: 'Host is cueing Deck B',
    emptyQueue: 'No upcoming tracks in queue.',
    emptyDeckA: 'Nothing playing right now.',
    skipBtn: 'SKIP / NEXT TRACK',
    skipping: 'Transitioning…',
    skipCooldown: (label) => `Skip available in ${label}`,
    tabSearch: 'Request',
    tabQueue: 'Queue & Votes',
    searchPlaceholder: 'Search tracks or artists…',
    searchBtn: 'Search',
    searching: 'Searching…',
    searchHint: 'Search for a track and add it to the party queue.',
    noResults: 'No matching tracks found.',
    addQueue: '+ Add to Queue',
    suggest: 'Suggest',
    playNext: 'Play Next',
    loadDeckB: 'Load Deck B',
    reqCooldown: (label) => `Next request in ${label}`,
    addedMsg: 'Added to queue!',
    pendingMsg: 'Request sent to the host!',
    playNextMsg: 'Queued to play next!',
    loadedDeckBMsg: 'Prepared on Deck B!',
    upvotedExistingMsg: 'Already in queue – automatically upvoted!',
    alreadyInInboxMsg: 'Already waiting in host inbox.',
    deckBLockedMsg: 'Deck B is currently locked by the host.',
    pinnedBadge: 'PINNED',
    deckBBadge: 'DECK B',
    vote: 'Vote',
    voted: 'Voted',
    offlineBanner: 'Reconnecting…',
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
