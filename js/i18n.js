/* UI internationalization for Cantus (la: Latina, en: English).
 * Chant content itself (hymn titles, incipits, GABC, scores) always stays in Latin. */
(function (root, factory) {
  var api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root) root.CantusI18n = api;
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this), function () {
  'use strict';

  var STORAGE_KEY = 'cantus.locale';

  var DICT = {
    la: {
      'site.title': 'Cantus – Liber & Graduale Simplex',
      'site.description': 'Latin chant for the Liturgy of the Hours and the Graduale Simplex, organised as in the Liber Hymnarius.',
      'brand.title': 'Cantus – home',
      'nav.collectionsAria': 'Collections',
      'tab.hymns': 'Liber',
      'tab.simplex': 'Graduale Simplex',
      'tab.today': 'Officium hodiernum',
      'lang.label': 'Lingua',
      'lang.aria': 'Language',
      'lang.la': 'Latina',
      'lang.en': 'English',
      'settings.btn': 'Settings',
      'settings.title': 'Settings',
      'darkMode.title': 'Dark mode',
      'darkMode.state': 'Dark mode: {state}',
      'browse.aria': 'Browse',
      'search.placeholder': 'Search title, incipit or text…  ( / )',
      'search.hymnsPlaceholder': 'Search hymns by title or words…  ( / )',
      'search.simplexPlaceholder': 'Search chants by title or words…  ( / )',
      'search.aria': 'Search',
      'hours.aria': 'Filter by hour',
      'hours.allTitle': 'All hours',
      'hours.allChip': 'Omnes',
      'hourShort.inv': 'Inv.',
      'hourShort.vig': 'Vig.',
      'hourShort.ol': 'Lect.',
      'hourShort.l': 'Laud.',
      'hourShort.hm': 'Med.',
      'hourShort.t': 'Tert.',
      'hourShort.s': 'Sext.',
      'hourShort.n': 'Non.',
      'hourShort.v': 'Vesp.',
      'hourShort.c': 'Compl.',
      'kicker.inv': 'Ad Invitatorium',
      'kicker.vig': 'Ad Vigilias',
      'kicker.ol': 'Ad Officium lectionis',
      'kicker.l': 'Ad Laudes matutinas',
      'kicker.hm': 'Ad Horam mediam',
      'kicker.t': 'Ad Tertiam',
      'kicker.s': 'Ad Sextam',
      'kicker.n': 'Ad Nonam',
      'kicker.v1': 'Ad I Vesperas',
      'kicker.v': 'Ad Vesperas',
      'kicker.v2': 'Ad II Vesperas',
      'kicker.c': 'Ad Completorium',
      'kicker.lv': 'Ad Laudes et Vesperas',
      'kicker.olv': 'Ad Officium lectionis et Vesperas',
      'kicker.v12': 'Ad I et II Vesperas',
      'kicker.vv': 'Ad Vigilias et Vesperas',
      'filter.season': 'Tempus',
      'filter.part': 'Pars',
      'filter.allOption': '{label}: omnia',
      'list.hideEmpty': 'Hide empty',
      'list.hideEmptyTitle': 'Hide categories that have no hymns yet',
      'list.expand': 'Expand',
      'list.expandTitle': 'Open every category',
      'list.collapse': 'Collapse',
      'list.collapseTitle': 'Close every category',
      'list.navAria': 'Chants',
      'list.noHymnsHour': 'No hymns for this hour yet.',
      'list.chantOne': 'chant',
      'list.chantMany': 'chants',
      'list.nothingMatches': 'Nothing matches.',
      'list.noChantsYet': '{label}: no chants yet.',
      'list.openNode': 'Open {label}',
      'list.closeNode': 'Close {label}',
      'view.toIndex': '☰ Index',
      'view.prev': '‹ Prev',
      'view.prevTitle': 'Previous hymn (←)',
      'view.next': 'Next ›',
      'view.nextTitle': 'Next hymn (→)',
      'view.sizeAria': 'Size',
      'view.smaller': 'A−',
      'view.smallerTitle': 'Smaller notation',
      'view.smallerAria': 'Smaller',
      'view.larger': 'A+',
      'view.largerTitle': 'Larger notation',
      'view.largerAria': 'Larger',
      'view.pdf': 'PDF',
      'view.pdfTitle': 'Make a PDF in your browser',
      'view.print': 'Print',
      'view.download': '.gabc',
      'view.downloadTitle': 'Download the GABC source',
      'view.copyLink': 'Copy link',
      'view.copied': 'Copied',
      'view.linkPrompt': 'Link:',
      'player.aria': 'Chant playback',
      'player.play': 'Play',
      'player.pause': 'Pause',
      'player.resume': 'Resume',
      'player.playTitle': 'Play / Pause (Space)',
      'player.stopTitle': 'Stop and return to beginning',
      'player.stopAria': 'Stop',
      'player.seekAria': 'Starting note position',
      'player.seekTitle': 'Pick or scrub note position (or click any note in the score)',
      'player.organAria': 'Organ sound',
      'player.organTitle': 'Organ sound',
      'player.organ.flute': 'Flute Organ',
      'player.organ.wind': 'Wind Organ',
      'player.organ.classic': 'Classic Pipe Organ',
      'player.pitchAria': 'Starting pitch',
      'player.pitchDownAria': 'Lower starting pitch',
      'player.pitchDownTitle': 'Lower starting pitch',
      'player.pitchUpAria': 'Higher starting pitch',
      'player.pitchUpTitle': 'Higher starting pitch',
      'player.pitchResetDefaultTitle': 'Starting pitch (click to reset)',
      'player.pitchNoteDelta': 'Starting pitch: {note} ({delta} st, click to reset)',
      'player.pitchNoteDefault': 'Starting pitch: {note} (default)',
      'player.pitchNone': 'Starting pitch',
      'chant.breadcrumbAria': 'Breadcrumb',
      'chant.variantsAria': 'Variants',
      'chant.gabcSummary': 'GABC source',
      'chant.sourceLink': 'Fons',
      'chant.viewPrintedPage': 'View printed page {page} in Liber Hymnarius (1983) ↗',
      'chant.mode': 'Modus {mode}',
      'chant.meter': 'Metrum {meter}',
      'chant.switchable': 'In dominica / In feriis · switchable',
      'chant.melodyN': 'Melody {n}',
      'chant.loadError': 'Could not load this chant ({msg}).',
      'inv.antiphonNote': 'Antiphona: {name} — repeat the antiphon according to the appropriate invitatory rubric.',
      'cat.unsortedLabel': 'Unclassified chants',
      'cat.unsortedDesc': 'Hymns without a category yet',
      'cat.caption.tempore': 'Advent, Christmas, Lent, Easter and the Sollemnities of the Lord',
      'cat.caption.sanctis': 'Feasts and memorials of the saints, month by month',
      'cat.caption.communia': 'Dedication, Our Lady, Apostles, Martyrs, Pastors, Doctors, Virgins, Defunct…',
      'cat.caption.per-annum': 'Ordinary Time: the four-week psalter, Sunday to Saturday',
      'cat.caption.alia': 'Te Deum and other hymns',
      'cat.officeFallback': 'Officium',
      'cat.hourUnassigned': 'Hora nondum assignata',
      'cat.hymnOne': 'hymn',
      'cat.hymnMany': 'hymns',
      'cat.noHymnsHere': 'No hymns here yet.',
      'root.hymnsTitle': 'Liber',
      'root.hymnsLead': 'Arranged as in the Liber Hymnarius',
      'root.emptyHymnsHtml': 'No hymns yet. Put <code>.gabc</code> files in <code>{folder}/</code>, give each a <code>category:</code> and <code>hour:</code> in its header, and run <code>node tools/build-index.js</code>.',
      'root.hintHtml': 'Open a section, or search by title or words. Filter by hour with the chips on the left. <kbd>/</kbd> search · <kbd>←</kbd> <kbd>→</kbd> previous / next hymn',
      'root.simplexChoose': 'Choose a chant from the list.',
      'root.emptySimplexHtml': 'No chants yet. Put <code>.gabc</code> files in <code>{folder}/</code> and run <code>node tools/build-index.js</code>, then reload. See the README for the header fields used for browsing.',
      'page.docTitle': '{label} – Cantus',
      'page.siteDocTitle': 'Cantus – {label}',
      'index.loadErrorHtml': 'Could not load <code>data/index.json</code>. Serve this folder over HTTP (e.g. <code>npx http-server</code>) and run <code>node tools/build-index.js</code> first.',
      'settings.lead': 'Organ playback and reading preferences',
      'settings.docTitle': 'Settings – Cantus',
      'settings.on': 'On',
      'settings.off': 'Off',
      'settings.languageTitle': 'Lingua / Language',
      'settings.languageDesc': 'Interface language (chants remain in Latin).',
      'settings.legatoTitle': 'Legato',
      'settings.legatoDesc': 'Smoothly overlap consecutive organ pipes instead of separating each note.',
      'settings.organTitle': 'Organ sound',
      'settings.organDesc': 'Choose between Flute, airy Wind, or Classic Pipe organ stops.',
      'settings.reverbTitle': 'Reverb',
      'settings.reverbDesc': 'Church acoustics and resonance around the organ pipes.',
      'settings.tempoTitle': 'Tempo',
      'settings.tempoDesc': 'Pulse speed for chant playback.',
      'settings.bpm': '{bpm} BPM',
      'settings.pitchTitle': 'Pitch transposition',
      'settings.pitchDesc': 'Global semitone shift applied to the starting pitch.',
      'settings.pitchResetTitle': 'Click to reset to default',
      'settings.pitchZero': '0 st',
      'settings.pitchVal': '{val} st',
      'settings.epiphanyTitle': 'Epiphany',
      'settings.epiphanyDesc': 'Celebrate on 6 January (universal) or transfer to the Sunday between 2 and 8 January.',
      'settings.epiphanyFixed': '6 Ianuarii (universalis)',
      'settings.epiphanySunday': 'Dominica (2–8 Ian.)',
      'settings.ascensionTitle': 'Ascension',
      'settings.ascensionDesc': 'Celebrate on Thursday (40th day of Easter) or transfer to the 7th Sunday of Easter.',
      'settings.ascensionThursday': 'Feria V (universalis)',
      'settings.ascensionSunday': 'Dominica VII Paschae',
      'settings.corpusTitle': 'Corpus Christi',
      'settings.corpusDesc': 'Celebrate on Thursday after Trinity Sunday or transfer to the following Sunday.',
      'settings.corpusThursday': 'Feria V post Trin. (universalis)',
      'settings.corpusSunday': 'Dominica post Trin.',
      'settings.back': '‹ Back',
      // Today view
      'today.title': 'Officium hodiernum',
      'today.docTitle': 'Officium hodiernum – Cantus',
      'today.prevDay': '‹ Dies praecedens',
      'today.todayBtn': 'Hodie',
      'today.nextDay': 'Dies sequens ›',
      'today.pickDate': 'Elige diem',
      'today.psalterWeek': 'Hebdomada {week} psalterii',
      'today.transferredFrom': 'Translata e die {date}',
      'today.commemoration': 'Commemoratio: {names}',
      'today.alternativesLabel': 'Celebratio:',
      'today.iVespersNote': 'Ad Vesperas: I Vesperae diei sequentis ({name})',
      'today.noHymn': 'Nullus hymnus pro hac hora adhuc in indice est.',
      'today.openSection': 'Vide sectionem: {label}',
      'today.loadError': 'Calendarium generale onerari non potuit.'
    },
    en: {
      'site.title': 'Cantus – Liber & Graduale Simplex',
      'site.description': 'Latin chant for the Liturgy of the Hours and the Graduale Simplex, organised as in the Liber Hymnarius.',
      'brand.title': 'Cantus – home',
      'nav.collectionsAria': 'Collections',
      'tab.hymns': 'Liber',
      'tab.simplex': 'Graduale Simplex',
      'tab.today': 'Office of Today',
      'lang.label': 'Language',
      'lang.aria': 'Language',
      'lang.la': 'Latina',
      'lang.en': 'English',
      'settings.btn': 'Settings',
      'settings.title': 'Settings',
      'darkMode.title': 'Dark mode',
      'darkMode.state': 'Dark mode: {state}',
      'browse.aria': 'Browse',
      'search.placeholder': 'Search title, incipit or text…  ( / )',
      'search.hymnsPlaceholder': 'Search hymns by title or words…  ( / )',
      'search.simplexPlaceholder': 'Search chants by title or words…  ( / )',
      'search.aria': 'Search',
      'hours.aria': 'Filter by hour',
      'hours.allTitle': 'All hours',
      'hours.allChip': 'All',
      'hourShort.inv': 'Inv.',
      'hourShort.vig': 'Vig.',
      'hourShort.ol': 'Read.',
      'hourShort.l': 'Morn.',
      'hourShort.hm': 'Mid.',
      'hourShort.t': 'Terce',
      'hourShort.s': 'Sext',
      'hourShort.n': 'None',
      'hourShort.v': 'Eve.',
      'hourShort.c': 'Night',
      'kicker.inv': 'Invitatory',
      'kicker.vig': 'Vigils',
      'kicker.ol': 'Office of Readings',
      'kicker.l': 'Morning Prayer',
      'kicker.hm': 'Midday Prayer',
      'kicker.t': 'Mid-morning (Terce)',
      'kicker.s': 'Midday (Sext)',
      'kicker.n': 'Mid-afternoon (None)',
      'kicker.v1': 'I Vespers (Evening Prayer)',
      'kicker.v': 'Evening Prayer',
      'kicker.v2': 'II Vespers (Evening Prayer)',
      'kicker.c': 'Night Prayer (Compline)',
      'kicker.lv': 'Morning and Evening Prayer',
      'kicker.olv': 'Office of Readings and Evening Prayer',
      'kicker.v12': 'I and II Evening Prayer',
      'kicker.vv': 'Vigils and Evening Prayer',
      'filter.season': 'Season',
      'filter.part': 'Part',
      'filter.allOption': '{label}: all',
      'list.hideEmpty': 'Hide empty',
      'list.hideEmptyTitle': 'Hide categories that have no hymns yet',
      'list.expand': 'Expand',
      'list.expandTitle': 'Open every category',
      'list.collapse': 'Collapse',
      'list.collapseTitle': 'Close every category',
      'list.navAria': 'Chants',
      'list.noHymnsHour': 'No hymns for this hour yet.',
      'list.chantOne': 'chant',
      'list.chantMany': 'chants',
      'list.nothingMatches': 'Nothing matches.',
      'list.noChantsYet': '{label}: no chants yet.',
      'list.openNode': 'Open {label}',
      'list.closeNode': 'Close {label}',
      'view.toIndex': '☰ Index',
      'view.prev': '‹ Prev',
      'view.prevTitle': 'Previous hymn (←)',
      'view.next': 'Next ›',
      'view.nextTitle': 'Next hymn (→)',
      'view.sizeAria': 'Size',
      'view.smaller': 'A−',
      'view.smallerTitle': 'Smaller notation',
      'view.smallerAria': 'Smaller',
      'view.larger': 'A+',
      'view.largerTitle': 'Larger notation',
      'view.largerAria': 'Larger',
      'view.pdf': 'PDF',
      'view.pdfTitle': 'Make a PDF in your browser',
      'view.print': 'Print',
      'view.download': '.gabc',
      'view.downloadTitle': 'Download the GABC source',
      'view.copyLink': 'Copy link',
      'view.copied': 'Copied',
      'view.linkPrompt': 'Link:',
      'player.aria': 'Chant playback',
      'player.play': 'Play',
      'player.pause': 'Pause',
      'player.resume': 'Resume',
      'player.playTitle': 'Play / Pause (Space)',
      'player.stopTitle': 'Stop and return to beginning',
      'player.stopAria': 'Stop',
      'player.seekAria': 'Starting note position',
      'player.seekTitle': 'Pick or scrub note position (or click any note in the score)',
      'player.organAria': 'Organ sound',
      'player.organTitle': 'Organ sound',
      'player.organ.flute': 'Flute Organ',
      'player.organ.wind': 'Wind Organ',
      'player.organ.classic': 'Classic Pipe Organ',
      'player.pitchAria': 'Starting pitch',
      'player.pitchDownAria': 'Lower starting pitch',
      'player.pitchDownTitle': 'Lower starting pitch',
      'player.pitchUpAria': 'Higher starting pitch',
      'player.pitchUpTitle': 'Higher starting pitch',
      'player.pitchResetDefaultTitle': 'Starting pitch (click to reset)',
      'player.pitchNoteDelta': 'Starting pitch: {note} ({delta} st, click to reset)',
      'player.pitchNoteDefault': 'Starting pitch: {note} (default)',
      'player.pitchNone': 'Starting pitch',
      'chant.breadcrumbAria': 'Breadcrumb',
      'chant.variantsAria': 'Variants',
      'chant.gabcSummary': 'GABC source',
      'chant.sourceLink': 'Source',
      'chant.viewPrintedPage': 'View printed page {page} in Liber Hymnarius (1983) ↗',
      'chant.mode': 'Mode {mode}',
      'chant.meter': 'Meter {meter}',
      'chant.switchable': 'Sunday / Weekday · switchable',
      'chant.melodyN': 'Melody {n}',
      'chant.loadError': 'Could not load this chant ({msg}).',
      'inv.antiphonNote': 'Antiphon: {name} — repeat the antiphon according to the appropriate invitatory rubric.',
      'cat.unsortedLabel': 'Unclassified chants',
      'cat.unsortedDesc': 'Hymns without a category yet',
      'cat.caption.tempore': 'Advent, Christmas, Lent, Easter, and Solemnities of the Lord',
      'cat.caption.sanctis': 'Feasts and memorials of the saints, month by month',
      'cat.caption.communia': 'Dedication, Our Lady, Apostles, Martyrs, Pastors, Doctors, Virgins, and the Dead…',
      'cat.caption.per-annum': 'Ordinary Time: the four-week psalter, Sunday to Saturday',
      'cat.caption.alia': 'Te Deum and other hymns',
      'cat.officeFallback': 'Office',
      'cat.hourUnassigned': 'Hour not yet assigned',
      'cat.hymnOne': 'hymn',
      'cat.hymnMany': 'hymns',
      'cat.noHymnsHere': 'No hymns here yet.',
      'root.hymnsTitle': 'Liber',
      'root.hymnsLead': 'Arranged as in the Liber Hymnarius',
      'root.emptyHymnsHtml': 'No hymns yet. Put <code>.gabc</code> files in <code>{folder}/</code>, give each a <code>category:</code> and <code>hour:</code> in its header, and run <code>node tools/build-index.js</code>.',
      'root.hintHtml': 'Open a section, or search by title or words. Filter by hour with the chips on the left. <kbd>/</kbd> search · <kbd>←</kbd> <kbd>→</kbd> previous / next hymn',
      'root.simplexChoose': 'Choose a chant from the list.',
      'root.emptySimplexHtml': 'No chants yet. Put <code>.gabc</code> files in <code>{folder}/</code> and run <code>node tools/build-index.js</code>, then reload. See the README for the header fields used for browsing.',
      'page.docTitle': '{label} – Cantus',
      'page.siteDocTitle': 'Cantus – {label}',
      'index.loadErrorHtml': 'Could not load <code>data/index.json</code>. Serve this folder over HTTP (e.g. <code>npx http-server</code>) and run <code>node tools/build-index.js</code> first.',
      'settings.lead': 'Organ playback, calendar, and reading preferences',
      'settings.docTitle': 'Settings – Cantus',
      'settings.on': 'On',
      'settings.off': 'Off',
      'settings.languageTitle': 'Language',
      'settings.languageDesc': 'Interface language (chants remain in Latin).',
      'settings.legatoTitle': 'Legato',
      'settings.legatoDesc': 'Smoothly overlap consecutive organ pipes instead of separating each note.',
      'settings.organTitle': 'Organ sound',
      'settings.organDesc': 'Choose between Flute, airy Wind, or Classic Pipe organ stops.',
      'settings.reverbTitle': 'Reverb',
      'settings.reverbDesc': 'Church acoustics and resonance around the organ pipes.',
      'settings.tempoTitle': 'Tempo',
      'settings.tempoDesc': 'Pulse speed for chant playback.',
      'settings.bpm': '{bpm} BPM',
      'settings.pitchTitle': 'Pitch transposition',
      'settings.pitchDesc': 'Global semitone shift applied to the starting pitch.',
      'settings.pitchResetTitle': 'Click to reset to default',
      'settings.pitchZero': '0 st',
      'settings.pitchVal': '{val} st',
      'settings.epiphanyTitle': 'Epiphany',
      'settings.epiphanyDesc': 'Celebrate on 6 January (universal) or transfer to the Sunday between 2 and 8 January.',
      'settings.epiphanyFixed': '6 January (universal)',
      'settings.epiphanySunday': 'Sunday (2–8 Jan.)',
      'settings.ascensionTitle': 'Ascension',
      'settings.ascensionDesc': 'Celebrate on Thursday (40th day of Easter) or transfer to the 7th Sunday of Easter.',
      'settings.ascensionThursday': 'Thursday (universal)',
      'settings.ascensionSunday': '7th Sunday of Easter',
      'settings.corpusTitle': 'Corpus Christi',
      'settings.corpusDesc': 'Celebrate on Thursday after Trinity Sunday or transfer to the following Sunday.',
      'settings.corpusThursday': 'Thursday (universal)',
      'settings.corpusSunday': 'Following Sunday',
      'settings.back': '‹ Back',
      // Today view
      'today.title': 'Office of Today',
      'today.docTitle': 'Office of Today – Cantus',
      'today.prevDay': '‹ Prev day',
      'today.todayBtn': 'Today',
      'today.nextDay': 'Next day ›',
      'today.pickDate': 'Choose date',
      'today.psalterWeek': 'Psalter Week {week}',
      'today.transferredFrom': 'Transferred from {date}',
      'today.commemoration': 'Commemoration: {names}',
      'today.alternativesLabel': 'Celebration:',
      'today.iVespersNote': 'Evening Prayer: I Vespers of tomorrow ({name})',
      'today.noHymn': 'No hymn indexed for this hour yet.',
      'today.openSection': 'Browse section: {label}',
      'today.loadError': 'Could not load the General Roman Calendar.'
    }
  };

  function detectDefaultLocale() {
    try {
      var saved = window.localStorage && window.localStorage.getItem(STORAGE_KEY);
      if (saved === 'la' || saved === 'en') return saved;
    } catch (e) { /* private mode */ }
    var lang = (typeof navigator !== 'undefined' && (navigator.language || navigator.userLanguage)) || '';
    return String(lang).toLowerCase().indexOf('en') === 0 ? 'en' : 'la';
  }

  var currentLocale = detectDefaultLocale();
  var listeners = [];

  function syncHtmlLang() {
    if (typeof document !== 'undefined' && document.documentElement) {
      document.documentElement.lang = currentLocale;
    }
  }

  function t(key, vars) {
    var table = DICT[currentLocale] || DICT.la;
    var str = Object.prototype.hasOwnProperty.call(table, key)
      ? table[key]
      : (Object.prototype.hasOwnProperty.call(DICT.la, key) ? DICT.la[key] : key);
    if (!vars) return str;
    return String(str).replace(/\{(\w+)\}/g, function (_, k) {
      return Object.prototype.hasOwnProperty.call(vars, k) && vars[k] != null ? String(vars[k]) : '';
    });
  }

  function getLocale() {
    return currentLocale;
  }

  function applyDom() {
    if (typeof document === 'undefined') return;
    syncHtmlLang();
    var nodes = document.querySelectorAll('[data-i18n]');
    for (var i = 0; i < nodes.length; i++) {
      nodes[i].textContent = t(nodes[i].getAttribute('data-i18n'));
    }
    var titleNodes = document.querySelectorAll('[data-i18n-title]');
    for (var j = 0; j < titleNodes.length; j++) {
      titleNodes[j].title = t(titleNodes[j].getAttribute('data-i18n-title'));
    }
    var phNodes = document.querySelectorAll('[data-i18n-placeholder]');
    for (var k = 0; k < phNodes.length; k++) {
      phNodes[k].placeholder = t(phNodes[k].getAttribute('data-i18n-placeholder'));
    }
    var ariaNodes = document.querySelectorAll('[data-i18n-aria]');
    for (var m = 0; m < ariaNodes.length; m++) {
      ariaNodes[m].setAttribute('aria-label', t(ariaNodes[m].getAttribute('data-i18n-aria')));
    }
    var metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) metaDesc.setAttribute('content', t('site.description'));
    var langBtns = document.querySelectorAll('[data-lang-choice]');
    for (var b = 0; b < langBtns.length; b++) {
      var code = langBtns[b].getAttribute('data-lang-choice');
      var active = code === currentLocale;
      langBtns[b].classList.toggle('active', active);
      langBtns[b].setAttribute('aria-pressed', active ? 'true' : 'false');
    }
    if (typeof window !== 'undefined' && window.jgabcTheme) {
      var dark = window.jgabcTheme.isDark();
      var dmToggles = document.querySelectorAll('.dark-mode-toggle');
      for (var dt = 0; dt < dmToggles.length; dt++) {
        dmToggles[dt].title = t('darkMode.state', { state: t(dark ? 'settings.on' : 'settings.off') });
      }
    }
  }

  function setLocale(nextLocale, rerender) {
    if (nextLocale !== 'la' && nextLocale !== 'en') return currentLocale;
    currentLocale = nextLocale;
    try {
      if (window.localStorage) window.localStorage.setItem(STORAGE_KEY, nextLocale);
    } catch (e) { /* private mode */ }
    applyDom();
    if (typeof rerender === 'function') rerender(nextLocale);
    for (var i = 0; i < listeners.length; i++) listeners[i](nextLocale);
    return currentLocale;
  }

  function onLocaleChange(fn) {
    if (typeof fn === 'function') listeners.push(fn);
  }

  syncHtmlLang();

  return {
    DICT: DICT,
    t: t,
    getLocale: getLocale,
    setLocale: setLocale,
    applyDom: applyDom,
    onLocaleChange: onLocaleChange
  };
});
