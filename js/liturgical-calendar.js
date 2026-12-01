/* General Roman Calendar (Novus Ordo, Liturgia Horarum) + Hymn Resolver.
 * Pure ES5-compatible functions, no DOM access; usable in browser and Node. */
(function (root, factory) {
  var api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root) root.CantusCalendar = api;
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this), function () {
  'use strict';

  var MS_PER_DAY = 86400000;

  var WEEKDAY_KEYS = ['dom', 'f2', 'f3', 'f4', 'f5', 'f6', 'sab'];
  var WEEKDAY_LA = ['Dominica', 'Feria II', 'Feria III', 'Feria IV', 'Feria V', 'Feria VI', 'Sabbato'];
  var WEEKDAY_EN = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  var ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X',
    'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI', 'XVII', 'XVIII', 'XIX', 'XX',
    'XXI', 'XXII', 'XXIII', 'XXIV', 'XXV', 'XXVI', 'XXVII', 'XXVIII', 'XXIX', 'XXX',
    'XXXI', 'XXXII', 'XXXIII', 'XXXIV'];

  var HOUR_MATCH_ORDER = {
    inv: ['inv'],
    ol: ['ol', 'olv', 'vig', 'vv'],
    l: ['l', 'lv'],
    t: ['t'],
    s: ['s'],
    n: ['n'],
    v: ['v', 'lv', 'olv', 'vv', 'v2', 'v12'],
    v1: ['v1', 'v12', 'v', 'lv', 'olv', 'vv'],
    v2: ['v2', 'v12', 'v', 'lv', 'olv', 'vv'],
    c: ['c']
  };

  var SEASON_LABELS = {
    adventus: { la: 'Tempus Adventus', en: 'Season of Advent' },
    nativitatis: { la: 'Tempus Nativitatis', en: 'Christmas Time' },
    quadragesimae: { la: 'Tempus Quadragesimae', en: 'Season of Lent' },
    triduum: { la: 'Sacrum Triduum Paschale', en: 'Sacred Paschal Triduum' },
    paschale: { la: 'Tempus Paschale', en: 'Easter Time' },
    'per-annum': { la: 'Tempus per Annum', en: 'Ordinary Time' }
  };

  var RANK_LABELS = {
    triduum: { la: 'Sacrum Triduum Paschale', en: 'Paschal Triduum' },
    S: { la: 'Sollemnitas', en: 'Solemnity' },
    D: { la: 'Dominica', en: 'Sunday' },
    F: { la: 'Festum', en: 'Feast' },
    M: { la: 'Memoria obligatoria', en: 'Memorial' },
    m: { la: 'Memoria ad libitum', en: 'Optional Memorial' },
    feriaPriv: { la: 'Feria privilegiata', en: 'Privileged Weekday' },
    feria: { la: 'Feria', en: 'Weekday' }
  };

  function fold(s) {
    return String(s || '').toLowerCase()
      .replace(/[æǽ]/g, 'ae').replace(/œ/g, 'oe')
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/j/g, 'i').replace(/v/g, 'u')
      .replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();
  }

  function pad2(n) { return n < 10 ? '0' + n : String(n); }

  function isLeapYear(y) { return (y % 4 === 0 && y % 100 !== 0) || (y % 400 === 0); }

  function daysInMonth(y, m) {
    if (m === 2) return isLeapYear(y) ? 29 : 28;
    if (m === 4 || m === 6 || m === 9 || m === 11) return 30;
    return 31;
  }

  function makeDate(y, m, d) {
    var utc = new Date(Date.UTC(y, m - 1, d));
    var yr = utc.getUTCFullYear();
    var mo = utc.getUTCMonth() + 1;
    var dy = utc.getUTCDate();
    return {
      year: yr,
      month: mo,
      day: dy,
      key: yr + '-' + pad2(mo) + '-' + pad2(dy),
      mmdd: pad2(mo) + '-' + pad2(dy),
      weekday: utc.getUTCDay()
    };
  }

  function parseDateKey(input) {
    if (!input) {
      var now = new Date();
      return makeDate(now.getFullYear(), now.getMonth() + 1, now.getDate());
    }
    if (typeof input === 'object' && input.year && input.month && input.day) {
      return makeDate(input.year, input.month, input.day);
    }
    if (input instanceof Date) {
      return makeDate(input.getFullYear(), input.getMonth() + 1, input.getDate());
    }
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(input).trim());
    if (!m) return null;
    var y = parseInt(m[1], 10), mo = parseInt(m[2], 10), dy = parseInt(m[3], 10);
    if (mo < 1 || mo > 12 || dy < 1 || dy > daysInMonth(y, mo)) return null;
    return makeDate(y, mo, dy);
  }

  function addDays(dateObj, delta) {
    var utc = new Date(Date.UTC(dateObj.year, dateObj.month - 1, dateObj.day + delta));
    return makeDate(utc.getUTCFullYear(), utc.getUTCMonth() + 1, utc.getUTCDate());
  }

  function diffDays(a, b) {
    return Math.round((Date.UTC(a.year, a.month - 1, a.day) - Date.UTC(b.year, b.month - 1, b.day)) / MS_PER_DAY);
  }

  // Gregorian Easter (Meeus/Jones/Butcher algorithm)
  function calcEaster(year) {
    var a = year % 19;
    var b = Math.floor(year / 100);
    var c = year % 100;
    var d = Math.floor(b / 4);
    var e = b % 4;
    var f = Math.floor((b + 8) / 25);
    var g = Math.floor((b - f + 1) / 3);
    var h = (19 * a + b - d - g + 15) % 30;
    var i = Math.floor(c / 4);
    var k = c % 4;
    var l = (32 + 2 * e + 2 * i - h - k) % 7;
    var m = Math.floor((a + 11 * h + 22 * l) / 451);
    var month = Math.floor((h + l - 7 * m + 114) / 31);
    var day = ((h + l - 7 * m + 114) % 31) + 1;
    return makeDate(year, month, day);
  }

  // Advent I: Sunday on or after Nov 27
  function calcAdvent1(year) {
    var nov27 = makeDate(year, 11, 27);
    var offset = (7 - nov27.weekday) % 7;
    return addDays(nov27, offset);
  }

  // Holy Family: Sunday within Dec 26..31; if Christmas (Dec 25) is Sunday, then Dec 30
  function calcHolyFamily(year) {
    var dec25 = makeDate(year, 12, 25);
    if (dec25.weekday === 0) return makeDate(year, 12, 30);
    return addDays(dec25, 7 - dec25.weekday);
  }

  // Epiphany: Jan 6 (universal), or Sunday between Jan 2 and Jan 8 inclusive
  function calcEpiphany(year, opts) {
    if (opts && opts.epiphanyOnSunday) {
      var jan2 = makeDate(year, 1, 2);
      return addDays(jan2, (7 - jan2.weekday) % 7);
    }
    return makeDate(year, 1, 6);
  }

  // Baptism of the Lord: Sunday after Epiphany, or Monday Jan 8/9 when Epiphany falls on Sunday Jan 7/8
  function calcBaptism(year, opts) {
    var epiph = calcEpiphany(year, opts);
    if (epiph.weekday === 0 && (epiph.day === 7 || epiph.day === 8)) {
      return addDays(epiph, 1);
    }
    var jan6 = makeDate(year, 1, 6);
    var daysUntilSun = jan6.weekday === 0 ? 7 : (7 - jan6.weekday);
    return addDays(jan6, daysUntilSun);
  }

  function normOpts(opts) {
    opts = opts || {};
    return {
      epiphanyOnSunday: !!opts.epiphanyOnSunday,
      ascensionOnSunday: !!opts.ascensionOnSunday,
      corpusChristiOnSunday: !!opts.corpusChristiOnSunday
    };
  }

  function yearAnchors(year, opts) {
    opts = normOpts(opts);
    var easter = calcEaster(year);
    var pentecost = addDays(easter, 49);
    var advent1 = calcAdvent1(year);
    var epiphany = calcEpiphany(year, opts);
    var baptism = calcBaptism(year, opts);
    return {
      year: year,
      epiphany: epiphany,
      baptism: baptism,
      ashWednesday: addDays(easter, -46),
      palmSunday: addDays(easter, -7),
      holyThursday: addDays(easter, -3),
      goodFriday: addDays(easter, -2),
      holySaturday: addDays(easter, -1),
      easter: easter,
      easterOctaveEnd: addDays(easter, 7),
      ascension: addDays(easter, opts.ascensionOnSunday ? 42 : 39),
      pentecost: pentecost,
      maryMotherOfChurch: addDays(pentecost, 1),
      trinity: addDays(pentecost, 7),
      corpusChristi: addDays(pentecost, opts.corpusChristiOnSunday ? 14 : 11),
      sacredHeart: addDays(pentecost, 19),
      immaculateHeart: addDays(pentecost, 20),
      christKing: addDays(advent1, -7),
      advent1: advent1,
      christmas: makeDate(year, 12, 25),
      holyFamily: calcHolyFamily(year)
    };
  }

  // Computes the underlying seasonal/Sunday day (ignoring fixed saints, except Jan 1 & Dec 25).
  function computeSeasonalBase(dateObj, anchors, prevAnchors) {
    var y = dateObj.year;
    var isSun = dateObj.weekday === 0;
    var dAdvent = diffDays(dateObj, anchors.advent1);

    // 1. Advent (Nov/Dec of current year up to Dec 24)
    if (dAdvent >= 0 && dateObj.key < y + '-12-25') {
      var advWeek = Math.floor(dAdvent / 7) + 1;
      var post16 = dateObj.month === 12 && dateObj.day >= 17;
      var advCat = post16 ? 'adventus-post16' : 'adventus-ante16';
      var advRank = isSun ? 2 : (post16 ? 9 : 13);
      return {
        season: 'adventus',
        seasonSub: advCat,
        seasonWeek: advWeek,
        psalterWeek: ((advWeek - 1) % 4) + 1,
        lentWeek: 0,
        cat: advCat,
        fallbackCats: [],
        rank: advRank,
        rankCode: isSun ? 'D' : (post16 ? 'feriaPriv' : 'feria'),
        isSunday: isSun,
        latin: isSun
          ? ('Dominica ' + ROMAN[advWeek] + ' Adventus')
          : (WEEKDAY_LA[dateObj.weekday] + ' hebdomadae ' + ROMAN[advWeek] + ' Adventus'),
        english: isSun
          ? ('Sunday, Week ' + advWeek + ' of Advent')
          : (WEEKDAY_EN[dateObj.weekday] + ', Week ' + advWeek + ' of Advent')
      };
    }

    // 2. Christmas Time Dec 25 - Dec 31
    if (dateObj.month === 12 && dateObj.day >= 25) {
      if (dateObj.day === 25) {
        return {
          season: 'nativitatis', seasonSub: 'nativitatis-ante-epiph', seasonWeek: 1, psalterWeek: 1, lentWeek: 0,
          cat: 'nativitatis-ante-epiph', fallbackCats: [], rank: 2, rankCode: 'S', isSunday: isSun, isLord: true,
          inChristmasOctave: true,
          latin: 'In Nativitate Domini', english: 'The Nativity of the Lord (Christmas)'
        };
      }
      if (dateObj.key === anchors.holyFamily.key) {
        return {
          season: 'nativitatis', seasonSub: 'sacra-familia', seasonWeek: 1, psalterWeek: 1, lentWeek: 0,
          cat: 'sacra-familia', fallbackCats: ['nativitatis-ante-epiph'], rank: 5, rankCode: 'F', isSunday: isSun, isLord: true,
          inChristmasOctave: true,
          latin: 'Sanctae Familiae Iesu, Mariae et Ioseph', english: 'The Holy Family of Jesus, Mary, and Joseph'
        };
      }
      var octDay = dateObj.day - 24;
      return {
        season: 'nativitatis', seasonSub: 'nativitatis-ante-epiph', seasonWeek: 1, psalterWeek: 1, lentWeek: 0,
        cat: 'nativitatis-ante-epiph', fallbackCats: [], rank: isSun ? 6 : 9, rankCode: isSun ? 'D' : 'feriaPriv', isSunday: isSun,
        inChristmasOctave: true,
        latin: isSun ? 'Dominica infra Octavam Nativitatis' : ('De die ' + octDay + ' infra Octavam Nativitatis'),
        english: isSun ? 'Sunday within the Octave of Christmas' : ('Day ' + octDay + ' within the Octave of Christmas')
      };
    }

    // 3. Christmas Time Jan 1 - Baptism of the Lord
    if (diffDays(dateObj, anchors.baptism) <= 0) {
      if (dateObj.mmdd === '01-01') {
        return {
          season: 'nativitatis', seasonSub: 'dei-genetrix', seasonWeek: 1, psalterWeek: 1, lentWeek: 0,
          cat: 'dei-genetrix', fallbackCats: ['nativitatis-ante-epiph'], rank: 3, rankCode: 'S', isSunday: isSun,
          inChristmasOctave: true,
          latin: 'Sollemnitas Sanctae Dei Genetricis Mariae', english: 'Solemnity of Mary, the Holy Mother of God'
        };
      }
      if (dateObj.key === anchors.epiphany.key) {
        return {
          season: 'nativitatis', seasonSub: 'nativitatis-post-epiph', seasonWeek: 2, psalterWeek: 2, lentWeek: 0,
          cat: 'nativitatis-post-epiph', fallbackCats: [], rank: 2, rankCode: 'S', isSunday: isSun, isLord: true,
          latin: 'In Epiphania Domini', english: 'The Epiphany of the Lord'
        };
      }
      if (dateObj.key === anchors.baptism.key) {
        return {
          season: 'nativitatis', seasonSub: 'baptisma-domini', seasonWeek: 2, psalterWeek: 2, lentWeek: 0,
          cat: 'baptisma-domini', fallbackCats: ['nativitatis-post-epiph'], rank: 5, rankCode: 'F', isSunday: isSun, isLord: true,
          latin: 'In Baptismate Domini', english: 'The Baptism of the Lord'
        };
      }
      var afterEpiph = diffDays(dateObj, anchors.epiphany) > 0;
      var natCat = afterEpiph ? 'nativitatis-post-epiph' : 'nativitatis-ante-epiph';
      return {
        season: 'nativitatis', seasonSub: natCat, seasonWeek: afterEpiph ? 2 : 1, psalterWeek: afterEpiph ? 2 : 1, lentWeek: 0,
        cat: natCat, fallbackCats: [], rank: isSun ? 6 : 13, rankCode: isSun ? 'D' : 'feria', isSunday: isSun,
        latin: isSun ? 'Dominica II post Nativitatem' : (WEEKDAY_LA[dateObj.weekday] + (afterEpiph ? ' post Epiphaniam' : ' ante Epiphaniam')),
        english: isSun ? 'Second Sunday after the Nativity' : (WEEKDAY_EN[dateObj.weekday] + (afterEpiph ? ' after Epiphany' : ' before Epiphany'))
      };
    }

    // 4. Ordinary Time I (Monday after Baptism through Tuesday before Ash Wednesday)
    var dAsh = diffDays(dateObj, anchors.ashWednesday);
    if (dAsh < 0) {
      var w1Sunday = anchors.baptism.weekday === 0 ? anchors.baptism : addDays(anchors.baptism, -1);
      var ot1Week = Math.floor(diffDays(dateObj, w1Sunday) / 7) + 1;
      var ot1Psalter = ((ot1Week - 1) % 4) + 1;
      var ot1Prefix = (ot1Psalter === 1 || ot1Psalter === 3) ? 'pa-13' : 'pa-24';
      return {
        season: 'per-annum', seasonSub: 'per-annum', seasonWeek: ot1Week, psalterWeek: ot1Psalter, lentWeek: 0,
        cat: ot1Prefix + '-' + WEEKDAY_KEYS[dateObj.weekday], fallbackCats: [], rank: isSun ? 6 : 13, rankCode: isSun ? 'D' : 'feria', isSunday: isSun,
        latin: isSun ? ('Dominica ' + ROMAN[ot1Week] + ' Per Annum') : (WEEKDAY_LA[dateObj.weekday] + ' hebdomadae ' + ROMAN[ot1Week] + ' Per Annum'),
        english: isSun ? (ot1Week + 'th Sunday in Ordinary Time') : (WEEKDAY_EN[dateObj.weekday] + ', Week ' + ot1Week + ' in Ordinary Time')
      };
    }

    // 5. Lent & Holy Week & Triduum
    var dEaster = diffDays(dateObj, anchors.easter);
    if (dAsh >= 0 && dEaster < 0) {
      if (dAsh === 0) {
        return {
          season: 'quadragesimae', seasonSub: 'quadragesima-hebd1-5', seasonWeek: 0, psalterWeek: 4, lentWeek: 0,
          cat: 'quadragesima-hebd1-5', fallbackCats: [], rank: 2, rankCode: 'feriaPriv', isSunday: false,
          latin: 'Feria IV Cinerum', english: 'Ash Wednesday'
        };
      }
      if (dAsh < 4) {
        return {
          season: 'quadragesimae', seasonSub: 'quadragesima-hebd1-5', seasonWeek: 0, psalterWeek: 4, lentWeek: 0,
          cat: 'quadragesima-hebd1-5', fallbackCats: [], rank: 9, rankCode: 'feriaPriv', isSunday: false,
          latin: WEEKDAY_LA[dateObj.weekday] + ' post Cineres', english: WEEKDAY_EN[dateObj.weekday] + ' after Ash Wednesday'
        };
      }
      var lentWeek = Math.floor((dAsh - 4) / 7) + 1;
      if (lentWeek <= 5) {
        return {
          season: 'quadragesimae', seasonSub: 'quadragesima-hebd1-5', seasonWeek: lentWeek, psalterWeek: ((lentWeek - 1) % 4) + 1, lentWeek: lentWeek,
          cat: 'quadragesima-hebd1-5', fallbackCats: [], rank: isSun ? 2 : 9, rankCode: isSun ? 'D' : 'feriaPriv', isSunday: isSun,
          latin: isSun ? ('Dominica ' + ROMAN[lentWeek] + ' Quadragesimae') : (WEEKDAY_LA[dateObj.weekday] + ' hebdomadae ' + ROMAN[lentWeek] + ' Quadragesimae'),
          english: isSun ? ('Sunday, Week ' + lentWeek + ' of Lent') : (WEEKDAY_EN[dateObj.weekday] + ', Week ' + lentWeek + ' of Lent')
        };
      }
      if (dEaster === -7) {
        return {
          season: 'quadragesimae', seasonSub: 'hebdomada-sancta', seasonWeek: 6, psalterWeek: 2, lentWeek: 6,
          cat: 'hebdomada-sancta', fallbackCats: ['quadragesima-hebd1-5'], rank: 2, rankCode: 'D', isSunday: true, isLord: true,
          latin: 'Dominica in Palmis de Passione Domini', english: 'Palm Sunday of the Passion of the Lord'
        };
      }
      if (dEaster >= -6 && dEaster <= -3) {
        return {
          season: 'quadragesimae', seasonSub: 'hebdomada-sancta', seasonWeek: 6, psalterWeek: 2, lentWeek: 6,
          cat: 'hebdomada-sancta', fallbackCats: ['quadragesima-hebd1-5'], rank: 2, rankCode: 'feriaPriv', isSunday: false,
          latin: dEaster === -3 ? 'Feria V Hebdomadae Sanctae' : (WEEKDAY_LA[dateObj.weekday] + ' Hebdomadae Sanctae'),
          english: dEaster === -3 ? 'Thursday of Holy Week' : (WEEKDAY_EN[dateObj.weekday] + ' of Holy Week')
        };
      }
      if (dEaster === -2) {
        return {
          season: 'triduum', seasonSub: 'triduum-feria6', seasonWeek: 0, psalterWeek: 1, lentWeek: 0,
          cat: 'triduum-feria6', fallbackCats: [], strictSeasonOnly: true, rank: 1, rankCode: 'triduum', isSunday: false, isLord: true,
          latin: 'Feria VI in Passione Domini', english: 'Good Friday of the Passion of the Lord'
        };
      }
      if (dEaster === -1) {
        return {
          season: 'triduum', seasonSub: 'triduum-sabbatum', seasonWeek: 0, psalterWeek: 1, lentWeek: 0,
          cat: 'triduum-sabbatum', fallbackCats: [], strictSeasonOnly: true, rank: 1, rankCode: 'triduum', isSunday: false, isLord: true,
          latin: 'Sabbato Sancto', english: 'Holy Saturday'
        };
      }
    }

    // 6. Easter Time (Easter Sunday through Pentecost)
    var dPent = diffDays(dateObj, anchors.pentecost);
    if (dEaster >= 0 && dPent <= 0) {
      var easWeek = Math.floor(dEaster / 7) + 1;
      var easPsalter = ((easWeek - 1) % 4) + 1;
      if (dEaster === 0) {
        return {
          season: 'paschale', seasonSub: 'paschale-ante-asc', seasonWeek: 1, psalterWeek: 1, lentWeek: 0,
          cat: 'paschale-ante-asc', fallbackCats: [], rank: 1, rankCode: 'S', isSunday: true, isLord: true,
          inEasterOctave: true,
          latin: 'Dominica Resurrectionis Domini', english: 'Easter Sunday of the Resurrection of the Lord'
        };
      }
      if (dEaster <= 7) {
        return {
          season: 'paschale', seasonSub: 'paschale-ante-asc', seasonWeek: dEaster === 7 ? 2 : 1, psalterWeek: dEaster === 7 ? 2 : 1, lentWeek: 0,
          cat: 'paschale-ante-asc', fallbackCats: [], rank: 2, rankCode: dEaster === 7 ? 'D' : 'feriaPriv', isSunday: isSun,
          inEasterOctave: true,
          latin: dEaster === 7 ? 'Dominica II Paschae (in Albis)' : (WEEKDAY_LA[dateObj.weekday] + ' infra Octavam Paschae'),
          english: dEaster === 7 ? 'Second Sunday of Easter (Divine Mercy)' : (WEEKDAY_EN[dateObj.weekday] + ' within the Octave of Easter')
        };
      }
      if (dPent === 0) {
        return {
          season: 'paschale', seasonSub: 'pentecostes', seasonWeek: 8, psalterWeek: 4, lentWeek: 0,
          cat: 'pentecostes', fallbackCats: ['paschale-post-asc', 'paschale-ante-asc'], rank: 2, rankCode: 'S', isSunday: true, isLord: true,
          latin: 'Dominica Pentecostes', english: 'Pentecost Sunday'
        };
      }
      if (dateObj.key === anchors.ascension.key) {
        return {
          season: 'paschale', seasonSub: 'paschale-post-asc', seasonWeek: easWeek, psalterWeek: easPsalter, lentWeek: 0,
          cat: 'paschale-post-asc', fallbackCats: ['paschale-ante-asc'], rank: 2, rankCode: 'S', isSunday: isSun, isLord: true,
          latin: 'In Ascensione Domini', english: 'The Ascension of the Lord'
        };
      }
      var postAsc = diffDays(dateObj, anchors.ascension) > 0;
      var pasCat = postAsc ? 'paschale-post-asc' : 'paschale-ante-asc';
      return {
        season: 'paschale', seasonSub: pasCat, seasonWeek: easWeek, psalterWeek: easPsalter, lentWeek: 0,
        cat: pasCat, fallbackCats: postAsc ? ['paschale-ante-asc'] : [], rank: isSun ? 2 : 13, rankCode: isSun ? 'D' : 'feria', isSunday: isSun,
        easterPostOctave: true,
        latin: isSun ? ('Dominica ' + ROMAN[easWeek] + ' Paschae') : (WEEKDAY_LA[dateObj.weekday] + ' hebdomadae ' + ROMAN[easWeek] + ' Paschae'),
        english: isSun ? ('Sunday, Week ' + easWeek + ' of Easter') : (WEEKDAY_EN[dateObj.weekday] + ', Week ' + easWeek + ' of Easter')
      };
    }

    // 7. Ordinary Time II (Monday after Pentecost through Saturday after Christ the King)
    var ot2Week = 34 + Math.floor(diffDays(dateObj, anchors.christKing) / 7);
    var ot2Psalter = ((ot2Week - 1) % 4) + 1;
    var ot2Prefix = (ot2Psalter === 1 || ot2Psalter === 3) ? 'pa-13' : 'pa-24';
    var paDayCat = ot2Prefix + '-' + WEEKDAY_KEYS[dateObj.weekday];

    if (dateObj.key === anchors.trinity.key) {
      return {
        season: 'per-annum', seasonSub: 'per-annum', seasonWeek: ot2Week, psalterWeek: ot2Psalter, lentWeek: 0,
        cat: 'trinitas', fallbackCats: [], rank: 3, rankCode: 'S', isSunday: true, isLord: true,
        latin: 'Sollemnitas Sanctissimae Trinitatis', english: 'The Most Holy Trinity'
      };
    }
    if (dateObj.key === anchors.corpusChristi.key) {
      return {
        season: 'per-annum', seasonSub: 'per-annum', seasonWeek: ot2Week, psalterWeek: ot2Psalter, lentWeek: 0,
        cat: 'corpus-christi', fallbackCats: [], rank: 3, rankCode: 'S', isSunday: isSun, isLord: true,
        latin: 'Sollemnitas Ss.mi Corporis et Sanguinis Christi', english: 'The Most Holy Body and Blood of Christ (Corpus Christi)'
      };
    }
    if (dateObj.key === anchors.sacredHeart.key) {
      return {
        season: 'per-annum', seasonSub: 'per-annum', seasonWeek: ot2Week, psalterWeek: ot2Psalter, lentWeek: 0,
        cat: 'cor-iesu', fallbackCats: [], rank: 3, rankCode: 'S', isSunday: false, isLord: true,
        latin: 'Sollemnitas Sacratissimi Cordis Iesu', english: 'The Most Sacred Heart of Jesus'
      };
    }
    if (dateObj.key === anchors.christKing.key) {
      return {
        season: 'per-annum', seasonSub: 'per-annum', seasonWeek: 34, psalterWeek: 2, lentWeek: 0,
        cat: 'christus-rex', fallbackCats: [], rank: 3, rankCode: 'S', isSunday: true, isLord: true,
        latin: 'Domini Nostri Iesu Christi Universorum Regis', english: 'Our Lord Jesus Christ, King of the Universe'
      };
    }

    var baseCat = ot2Week === 34 ? 'hebdomada-34' : paDayCat;
    return {
      season: 'per-annum', seasonSub: 'per-annum', seasonWeek: ot2Week, psalterWeek: ot2Psalter, lentWeek: 0,
      cat: baseCat, fallbackCats: [], rank: isSun ? 6 : 13, rankCode: isSun ? 'D' : 'feria', isSunday: isSun,
      latin: isSun ? ('Dominica ' + ROMAN[ot2Week] + ' Per Annum') : (WEEKDAY_LA[dateObj.weekday] + ' hebdomadae ' + ROMAN[ot2Week] + ' Per Annum'),
      english: isSun ? (ordinalEn(ot2Week) + ' Sunday in Ordinary Time') : (WEEKDAY_EN[dateObj.weekday] + ', Week ' + ot2Week + ' in Ordinary Time')
    };
  }

  function ordinalEn(n) {
    var mod100 = n % 100;
    if (mod100 >= 11 && mod100 <= 13) return n + 'th';
    var mod10 = n % 10;
    if (mod10 === 1) return n + 'st';
    if (mod10 === 2) return n + 'nd';
    if (mod10 === 3) return n + 'rd';
    return n + 'th';
  }

  function rankNumber(entry) {
    if (!entry) return 13;
    if (entry.rank === 'S') return 3;
    if (entry.rank === 'F') return entry.isLord ? 5 : 7;
    if (entry.rank === 'M') return 10;
    if (entry.rank === 'm') return 12;
    return 13;
  }

  // Compute displaced fixed solemnities for a given civil year
  function computeDisplacedSolemnities(year, calendarData, opts) {
    var anchors = yearAnchors(year, opts);
    var prevAnchors = yearAnchors(year - 1, opts);
    var fixed = (calendarData && calendarData.fixed) || {};
    var displaced = {}; // targetDateKey -> celebration
    var movedAway = {}; // originalDateKey -> true

    var mmdds = Object.keys(fixed).sort();
    mmdds.forEach(function (mmdd) {
      var list = fixed[mmdd] || [];
      list.forEach(function (item) {
        if (item.rank !== 'S' || mmdd === '12-25' || mmdd === '01-01') return;
        var parts = mmdd.split('-');
        var origDate = makeDate(year, parseInt(parts[0], 10), parseInt(parts[1], 10));
        var base = computeSeasonalBase(origDate, anchors, prevAnchors);
        // Collision with Rank 1, Rank 2, or movable Rank 3 (e.g. Sacred Heart / Corpus Christi on June 24)
        var collidesMovableLord = base.rank === 3 && base.isLord && !item.isLord;
        if (base.rank <= 2 || collidesMovableLord) {
          movedAway[origDate.key] = true;
          // Special rule for June 24 vs Sacred Heart: Nativity of John the Baptist moved to June 23 if free
          if (mmdd === '06-24' && collidesMovableLord) {
            var june23 = addDays(origDate, -1);
            var b23 = computeSeasonalBase(june23, anchors, prevAnchors);
            if (b23.rank > 4 && !displaced[june23.key]) {
              displaced[june23.key] = Object.assign({}, item, { origMmdd: mmdd, transferredFrom: origDate.key });
              return;
            }
          }
          // Scan forward for first day whose seasonal base has rank > 4 and isn't already claimed
          for (var delta = 1; delta <= 25; delta++) {
            var cand = addDays(origDate, delta);
            var candAnchors = cand.year === year ? anchors : yearAnchors(cand.year, opts);
            var candPrev = cand.year === year ? prevAnchors : anchors;
            var candBase = computeSeasonalBase(cand, candAnchors, candPrev);
            if (candBase.rank > 4 && !displaced[cand.key]) {
              displaced[cand.key] = Object.assign({}, item, { origMmdd: mmdd, transferredFrom: origDate.key });
              break;
            }
          }
        }
      });
    });

    return { displaced: displaced, movedAway: movedAway };
  }

  function resolveRawDay(dateInput, calendarData, opts, selectedOptionalId) {
    var dateObj = parseDateKey(dateInput);
    if (!dateObj) return null;
    opts = normOpts(opts);
    var anchors = yearAnchors(dateObj.year, opts);
    var prevAnchors = yearAnchors(dateObj.year - 1, opts);
    var base = computeSeasonalBase(dateObj, anchors, prevAnchors);
    var dispInfo = computeDisplacedSolemnities(dateObj.year, calendarData, opts);
    var fixed = (calendarData && calendarData.fixed) || {};

    // Collect candidate celebrations for this date
    var candidates = [];
    if (dispInfo.displaced[dateObj.key]) {
      candidates.push(dispInfo.displaced[dateObj.key]);
    }
    if (!dispInfo.movedAway[dateObj.key] && fixed[dateObj.mmdd]) {
      fixed[dateObj.mmdd].forEach(function (entry) {
        if (entry.mmdd === '12-25' || entry.id === '12-25-christmas' || entry.id === '01-01-dei-genetrix') return;
        candidates.push(entry);
      });
    }
    // Movable Memorials: Mary Mother of the Church (Mon after Pentecost), Immaculate Heart (Sat after Sacred Heart)
    if (dateObj.key === anchors.maryMotherOfChurch.key) {
      candidates.push({
        id: 'movable-mary-mother-church',
        rank: 'M',
        latin: 'Beatae Mariae Virginis Ecclesiae Matris',
        english: 'The Blessed Virgin Mary, Mother of the Church',
        commons: ['c-bmv-commune'],
        variantHints: ['in memoriis']
      });
    }
    if (dateObj.key === anchors.immaculateHeart.key) {
      candidates.push({
        id: 'movable-immaculate-heart',
        rank: 'M',
        latin: 'Immaculati Cordis Beatae Mariae Virginis',
        english: 'The Immaculate Heart of the Blessed Virgin Mary',
        commons: ['c-bmv-commune'],
        variantHints: ['in memoriis']
      });
    }

    var paPrefix = (base.psalterWeek === 1 || base.psalterWeek === 3) ? 'pa-13' : 'pa-24';

    var baseCel = {
      id: 'base:' + dateObj.key,
      kind: 'base',
      rank: base.rank,
      rankCode: base.rankCode,
      latin: base.latin,
      english: base.english,
      cat: base.cat,
      fallbackCats: base.fallbackCats || [],
      commons: [],
      variantHints: [],
      titleHints: [],
      isSunday: !!base.isSunday,
      isLord: !!base.isLord
    };

    var fixedObjs = candidates.map(function (c) {
      var r = rankNumber(c);
      var cat = c.cat !== undefined ? c.cat : ('s-' + (c.origMmdd || dateObj.mmdd));
      return {
        id: c.id,
        kind: 'saint',
        rank: r,
        rankCode: c.rank,
        latin: c.latin,
        english: c.english,
        cat: cat,
        fallbackCats: [],
        commons: c.commons || [],
        variantHints: c.variantHints || [],
        titleHints: c.titleHints || [],
        isSunday: false,
        isLord: !!c.isLord,
        isAllSouls: !!c.isAllSouls,
        transferredFrom: c.transferredFrom || null,
        notes: c.notes || ''
      };
    });

    // Separate solemnities/feasts/obligatory memorials from optional memorials
    var mainCel = baseCel;
    var optionalMemorials = [];
    var commemorations = [];

    // Higher fixed celebrations (S, F, M)
    fixedObjs.forEach(function (c) {
      if (c.rank <= 7) {
        // Solemnity or Feast: check against base rank
        // Note: All Souls (Nov 2) on a Sunday does not replace Sunday Office in Liturgia Horarum
        if (c.isAllSouls && base.isSunday) {
          commemorations.push(c);
        } else if (c.rank < mainCel.rank) {
          mainCel = c;
        }
      } else if (c.rank === 10) {
        // Obligatory Memorial
        if (mainCel.rank > 10) {
          mainCel = c;
        } else if (mainCel.rank === 9) {
          // Privileged weekday (Lent, Dec 17-24, Dec 29-31): commemoration only
          commemorations.push(c);
        }
      } else if (c.rank === 12) {
        // Optional Memorial
        if (base.rank > 9 && mainCel.rank > 10) {
          optionalMemorials.push(c);
        } else if (base.rank === 9) {
          commemorations.push(c);
        }
      }
    });

    // Optional Saturday Memorial of the Blessed Virgin Mary in Ordinary Time when no higher celebration occurs
    if (base.season === 'per-annum' && dateObj.weekday === 6 && base.rank === 13 && mainCel.kind === 'base') {
      optionalMemorials.push({
        id: 'optional-bmv-sabbato',
        kind: 'saint',
        rank: 12,
        rankCode: 'm',
        latin: 'Memoria Sanctae Mariae in Sabbato',
        english: 'Saturday Memorial of the Blessed Virgin Mary',
        cat: 'c-bmv-sabbato',
        fallbackCats: ['c-bmv-commune'],
        commons: ['c-bmv-commune'],
        variantHints: ['in memoriis'],
        titleHints: [],
        isSunday: false,
        isLord: false
      });
    }

    var primary = mainCel;
    var activeOptionalId = null;
    if (selectedOptionalId && optionalMemorials.length) {
      for (var i = 0; i < optionalMemorials.length; i++) {
        if (optionalMemorials[i].id === selectedOptionalId) {
          primary = optionalMemorials[i];
          activeOptionalId = selectedOptionalId;
          break;
        }
      }
    }

    var rawDay = {
      dateKey: dateObj.key,
      mmdd: dateObj.mmdd,
      year: dateObj.year,
      month: dateObj.month,
      day: dateObj.day,
      weekday: dateObj.weekday,
      weekdayKey: WEEKDAY_KEYS[dateObj.weekday],
      weekdayLa: WEEKDAY_LA[dateObj.weekday],
      weekdayEn: WEEKDAY_EN[dateObj.weekday],
      season: base.season,
      seasonSub: base.seasonSub,
      seasonLabel: SEASON_LABELS[base.season] || SEASON_LABELS['per-annum'],
      seasonWeek: base.seasonWeek,
      psalterWeek: base.psalterWeek,
      paPrefix: paPrefix,
      lentWeek: base.lentWeek,
      inChristmasOctave: !!base.inChristmasOctave,
      inEasterOctave: !!base.inEasterOctave,
      easterPostOctave: !!base.easterPostOctave,
      strictSeasonOnly: !!base.strictSeasonOnly,
      baseDay: baseCel,
      mainCelebration: mainCel,
      primary: primary,
      optionalMemorials: optionalMemorials,
      commemorations: commemorations,
      selectedOptionalId: activeOptionalId,
      rankLabels: RANK_LABELS
    };
    rawDay.hasTeDeum = hasTeDeum(rawDay);
    return rawDay;
  }

  function resolveDay(dateInput, calendarData, opts, selectedOptionalId) {
    var today = resolveRawDay(dateInput, calendarData, opts, selectedOptionalId);
    if (!today) return null;
    var nextDate = addDays({ year: today.year, month: today.month, day: today.day }, 1);
    var tomorrow = resolveRawDay(nextDate, calendarData, opts, null);
    var iVespers = null;
    if (tomorrow) {
      var tPrim = tomorrow.mainCelebration;
      var tHasFirstVespers = tPrim.isSunday || tPrim.rank <= 3 || (tPrim.rank === 5 && tPrim.isLord);
      // Triduum does not take normal I Vespers; nor does tomorrow supersede if today has strictly higher or equal rank
      var todayBlocks = today.season === 'triduum' ||
        today.primary.rank <= 2 ||
        (today.primary.rank <= tPrim.rank && !(today.dateKey === today.year + '-12-24'));
      if (tHasFirstVespers && !todayBlocks) {
        iVespers = {
          celebration: tPrim,
          tomorrowDay: tomorrow,
          supersedes: true
        };
      }
    }
    today.iVespersTomorrow = iVespers;
    return today;
  }

  // ---------- Hymn Resolver ----------
  function matchesHourCode(entryHour, targetHour) {
    var group = HOUR_MATCH_ORDER[targetHour];
    return group ? group.indexOf(entryHour) >= 0 : entryHour === targetHour;
  }

  function hourPriority(entryHour, targetHour) {
    var group = HOUR_MATCH_ORDER[targetHour] || [targetHour];
    var idx = group.indexOf(entryHour);
    return idx < 0 ? 99 : idx;
  }

  function effectiveHour(h, catId) {
    if (catId && catId.indexOf('pa-24-') === 0) {
      var nm = fold(h.name || '');
      if (nm.indexOf('certum tenentes') >= 0) return 't';
      if (nm.indexOf('dicamus laudes') >= 0) return 's';
      if (nm.indexOf('ternis horarum') >= 0) return 'n';
    }
    return h.hour;
  }

  function entryMatchesTargetHour(h, targetHour, catId) {
    if (catId && catId.indexOf('pa-24-') === 0 && (targetHour === 't' || targetHour === 's' || targetHour === 'n')) {
      return effectiveHour(h, catId) === targetHour;
    }
    if (matchesHourCode(h.hour, targetHour)) return true;
    // Palm Sunday Midday Prayer is stored as hm:Dominica in Palmis
    if (catId === 'hebdomada-sancta' && (targetHour === 't' || targetHour === 's' || targetHour === 'n') && h.hour === 'hm') {
      return true;
    }
    return false;
  }

  function scoreCandidate(h, ctx) {
    var score = 0;
    // Prefer exact hour over combined/secondary hours
    score -= hourPriority(effectiveHour(h, ctx.categoryId), ctx.targetHour) * 100;

    // Prefer verified over unchecked
    score += h.unchecked ? 0 : 25;

    var text = fold((h.variant || '') + ' ' + (h.name || ''));
    var varFold = fold(h.variant || '');
    var cel = ctx.celebration;
    var day = ctx.dayInfo;

    // Seasonal rules
    if (day.seasonSub === 'quadragesima-hebd1-5' || day.seasonSub === 'hebdomada-sancta') {
      if (varFold.indexOf('dominicali') >= 0) score += day.primary.isSunday ? 400 : -400;
      if (varFold.indexOf('feriali') >= 0) score += day.primary.isSunday ? -400 : 400;
      if (ctx.targetHour === 'c') {
        var isEvenLent = day.lentWeek % 2 === 0; // Weeks II, IV (and 0 = Psalter IV after Ash Wed)
        if (/\bii et i[uv]\b/.test(varFold)) score += isEvenLent ? 400 : -400;
        if (/\bi iii et [uv]\b/.test(varFold)) score += isEvenLent ? -400 : 400;
      }
    }

    if (day.season === 'adventus' && ctx.targetHour === 'inv') {
      if (day.mmdd === '12-24') {
        if (text.indexOf('hodie scietis') >= 0) score += 1000;
        else score -= 1000;
      } else {
        if (text.indexOf('hodie scietis') >= 0) score -= 1000;
        if (text.indexOf('in dominica') >= 0) score += day.primary.isSunday ? 400 : -400;
        if (text.indexOf('in feriis') >= 0) score += day.primary.isSunday ? -400 : 400;
      }
    }

    if (day.season === 'paschale') {
      if (text.indexOf('in tempore paschali') >= 0 || text.indexOf('tempore paschali') >= 0 || /\bt p\b/.test(text)) score += 1000;
      if (text.indexOf('in aliis temporibus') >= 0) score -= 1000;
      if (day.easterPostOctave) {
        if (varFold.indexOf('ad libitum in feriis') >= 0) score += 250;
      } else {
        if (varFold.indexOf('ad libitum in feriis') >= 0) score -= 250;
      }
      if (day.seasonSub === 'paschale-post-asc' && (ctx.targetHour === 'v' || ctx.targetHour === 'v2' || ctx.targetHour === 'v1')) {
        var wantsAscSol = (cel.cat === 'paschale-post-asc' && cel.rankCode === 'S');
        var wantsAscSun = !wantsAscSol && !!day.primary.isSunday;
        var wantsAscFer = !wantsAscSol && !wantsAscSun;
        if (varFold.indexOf('in sollemnitate') >= 0) score += wantsAscSol ? 400 : -400;
        if (varFold.indexOf('in officio dominicali') >= 0) score += wantsAscSun ? 400 : -400;
        if (varFold.indexOf('in officio feriali') >= 0) score += wantsAscFer ? 400 : -400;
      }
    } else {
      if (text.indexOf('in tempore paschali') >= 0 || text.indexOf('tempore paschali') >= 0 || /\bt p\b/.test(text)) score -= 1000;
      if (text.indexOf('in aliis temporibus') >= 0) score += 400;
    }

    // Rank / celebration type hints (for pa-compl, pa-* daytime hours, and Commons)
    var skipGenericRank = (day.season === 'adventus' && ctx.targetHour === 'inv') ||
      (day.seasonSub === 'paschale-post-asc' && (ctx.targetHour === 'v' || ctx.targetHour === 'v2' || ctx.targetHour === 'v1')) ||
      varFold.indexOf('in officio dominicali') >= 0 ||
      varFold.indexOf('in officio feriali') >= 0 ||
      ctx.categoryId === 'pa-inv' ||
      ctx.categoryId === 'corpus-christi';
    if (!skipGenericRank) {
      var rankText = text
        .replace(/\ba soll?emnitate epiphaniae\b/g, '')
        .replace(/\bsacris solemnis\b/g, '');
      var isSol = cel.rankCode === 'S' || (cel.rank <= 3 && !cel.isSunday);
      var isFeast = cel.rank === 5 || cel.rank === 7;
      var isMem = cel.rank === 10 || cel.rank === 12;
      var isSun = !!cel.isSunday && !isSol;
      if (/\bin soll?emnitatibus et festis\b/.test(rankText)) {
        score += (isSol || isFeast) ? 250 : -250;
      } else if (/\bin soll?emnit/.test(rankText) || /\bsoll?\b/.test(rankText)) {
        score += isSol ? 250 : -250;
      } else if (/\bin festis\b/.test(rankText)) {
        score += isFeast ? 250 : -250;
      } else if (/\bin memoriis\b/.test(rankText) || /\bmin\b/.test(rankText)) {
        score += isMem ? 250 : (isFeast ? -100 : -250);
      } else if (/\bin dominic/.test(rankText) || /\bdom\b/.test(rankText)) {
        score += isSun ? 250 : -250;
      } else if (/\bin feriis\b/.test(rankText)) {
        score += (!isSol && !isFeast && !isMem && !isSun) ? 250 : -250;
      }
    }

    // Slightly prefer the day's own weekday category over pooled -f2/-dom fallback when tied on rank
    if (ctx.preferredCat && ctx.categoryId === ctx.preferredCat) {
      score += 15;
    }

    // Invitatory week in Ordinary Time
    if (ctx.categoryId === 'pa-inv') {
      var is13 = day.paPrefix === 'pa-13';
      if (varFold.indexOf('i et iii') >= 0) score += is13 ? 400 : -400;
      if (/\bii et i[uv]\b/.test(varFold)) score += is13 ? -400 : 400;
    }

    // Common-specific variantHints and titleHints
    var hints = (cel.variantHints || []).map(fold);
    hints.forEach(function (hHint) {
      if (hHint && text.indexOf(hHint) >= 0) score += 320;
    });

    // Mutually exclusive Common pairings
    if (ctx.categoryId === 'c-pastores') {
      var wantsPlural = hints.indexOf('pro pluribus pastoribus') >= 0;
      if (varFold.indexOf('pluribus') >= 0) score += wantsPlural ? 400 : -400;
      if (varFold.indexOf('uno pastore') >= 0) score += wantsPlural ? -400 : 400;
    }
    if (ctx.categoryId === 'c-martyr-unus') {
      var wantsVirginMartyr = hints.indexOf('pro martyre virgine') >= 0;
      if (varFold.indexOf('martyre uirgine') >= 0) score += wantsVirginMartyr ? 400 : -400;
    }
    if (ctx.categoryId === 'c-virgines') {
      var wantsPluralV = hints.indexOf('pro pluribus uirginibus') >= 0;
      if (varFold.indexOf('pluribus') >= 0) score += wantsPluralV ? 400 : -400;
      if (varFold.indexOf('una uirgine') >= 0) score += wantsPluralV ? -400 : 400;
    }
    if (ctx.categoryId === 'c-viri') {
      var wantsPluralS = hints.indexOf('pro pluribus sanctis') >= 0;
      if (varFold.indexOf('pluribus') >= 0) score += wantsPluralS ? 400 : -400;
      if (varFold.indexOf('uno sancto') >= 0) score += wantsPluralS ? -400 : 400;
    }
    if (ctx.categoryId === 'c-mulieres') {
      var wantsPluralM = hints.indexOf('pro pluribus sanctis mulieribus') >= 0;
      if (varFold.indexOf('pluribus') >= 0) score += wantsPluralM ? 400 : -400;
      if (varFold.indexOf('una sancta muliere') >= 0) score += wantsPluralM ? -400 : 400;
    }
    if (ctx.categoryId === 'c-religiosi') {
      var isFemaleRel = (cel.commons || []).indexOf('c-mulieres') >= 0 ||
        (cel.commons || []).indexOf('c-virgines') >= 0 ||
        hints.indexOf('pro una sancta muliere') >= 0 ||
        hints.indexOf('pro una uirgine') >= 0;
      if (/\bfamulam\b/.test(text)) score += isFemaleRel ? 400 : -400;
      if (/\bfamulum\b/.test(text)) score += isFemaleRel ? -400 : 400;
    }

    var tHints = (cel.titleHints || []).map(fold);
    if (tHints.length) {
      var hasSpecificOffice = /\bpro (episcopo|papa|presbytero|resbytero)\b/.test(text);
      var matchedOffice = tHints.some(function (th) { return text.indexOf(th) >= 0; });
      if (matchedOffice) score += 400;
      else if (hasSpecificOffice) score -= 400;
    }

    // Default preference in pa-compl: Te lucis slightly before Christe qui splendor unless equal
    if (ctx.categoryId === 'pa-compl' && varFold.indexOf('te lucis') >= 0) score += 5;

    return score;
  }

  function buildTreeMap(nodes, map) {
    map = map || {};
    (nodes || []).forEach(function (n) {
      map[n.id] = n;
      if (n.kids) buildTreeMap(n.kids, map);
    });
    return map;
  }

  function layerSourceLabel(layerKind, catId, dayInfo, treeMap) {
    var node = treeMap[catId];
    var laNode = node ? node.label : catId;
    var enNode = node ? (node.labelEn || node.label) : catId;
    if (layerKind === 'proper') {
      return { la: 'Proprium diei', en: 'Proper of the day', detailLa: laNode, detailEn: enNode };
    }
    if (layerKind === 'season-fallback') {
      return { la: 'Proprium temporis', en: 'Proper of the season', detailLa: laNode, detailEn: enNode };
    }
    if (layerKind === 'common') {
      return { la: enNode ? laNode : 'Commune', en: enNode, detailLa: laNode, detailEn: enNode };
    }
    // Psalter
    if (catId === 'pa-compl') {
      return { la: 'Psalterium · Completorium', en: 'Psalter · Compline', detailLa: laNode, detailEn: enNode };
    }
    if (catId === 'pa-inv') {
      return {
        la: 'Psalterium · Hebd. ' + ROMAN[dayInfo.psalterWeek],
        en: 'Psalter · Week ' + dayInfo.psalterWeek,
        detailLa: laNode,
        detailEn: enNode
      };
    }
    return {
      la: 'Psalterium · Hebd. ' + ROMAN[dayInfo.psalterWeek] + ' · ' + dayInfo.weekdayLa,
      en: 'Psalter, Week ' + ROMAN[dayInfo.psalterWeek] + ', ' + dayInfo.weekdayEn,
      detailLa: laNode,
      detailEn: enNode
    };
  }

  function lookupHourInCategories(catSpecs, targetHour, hymnsByCat, celebration, dayInfo, treeMap) {
    var preferredCat = dayInfo.paPrefix + '-' + dayInfo.weekdayKey;
    var i = 0;
    while (i < catSpecs.length) {
      var spec = catSpecs[i];
      if (spec.poolGroup) {
        var groupName = spec.poolGroup;
        var pooledScored = [];
        while (i < catSpecs.length && catSpecs[i].poolGroup === groupName) {
          var pSpec = catSpecs[i];
          var pList = hymnsByCat[pSpec.cat] || [];
          pList.forEach(function (h) {
            if (!entryMatchesTargetHour(h, targetHour, pSpec.cat)) return;
            pooledScored.push({
              hymn: h,
              spec: pSpec,
              score: scoreCandidate(h, {
                targetHour: targetHour,
                categoryId: pSpec.cat,
                preferredCat: preferredCat,
                celebration: celebration,
                dayInfo: dayInfo
              })
            });
          });
          i++;
        }
        if (pooledScored.length) {
          pooledScored.sort(function (a, b) {
            return (b.score - a.score) || ((a.hymn.ord || 0) - (b.hymn.ord || 0)) || a.hymn.id.localeCompare(b.hymn.id);
          });
          var bestPoolScore = pooledScored[0].score;
          var winSpec = pooledScored[0].spec;
          var topPool = pooledScored.filter(function (s) { return s.score >= bestPoolScore - 10; });
          return {
            categoryId: winSpec.cat,
            layer: winSpec.layer,
            source: layerSourceLabel(winSpec.layer, winSpec.cat, dayInfo, treeMap),
            entries: topPool.map(function (s) { return s.hymn; })
          };
        }
        continue;
      }

      var list = hymnsByCat[spec.cat] || [];
      var matches = list.filter(function (h) {
        return entryMatchesTargetHour(h, targetHour, spec.cat);
      });
      if (matches.length) {
        var scored = matches.map(function (h) {
          return {
            hymn: h,
            score: scoreCandidate(h, {
              targetHour: targetHour,
              categoryId: spec.cat,
              preferredCat: preferredCat,
              celebration: celebration,
              dayInfo: dayInfo
            })
          };
        });
        scored.sort(function (a, b) {
          return (b.score - a.score) || ((a.hymn.ord || 0) - (b.hymn.ord || 0)) || a.hymn.id.localeCompare(b.hymn.id);
        });
        var bestScore = scored[0].score;
        var filtered = scored.filter(function (s) { return s.score >= bestScore - 10; });
        return {
          categoryId: spec.cat,
          layer: spec.layer,
          source: layerSourceLabel(spec.layer, spec.cat, dayInfo, treeMap),
          entries: filtered.map(function (s) { return s.hymn; })
        };
      }
      i++;
    }
    return null;
  }

  function buildHourCandidates(slotSpec, treeMap) {
    var cel = slotSpec.celebration;
    var day = slotSpec.dayContext;
    var targetHour = slotSpec.slotHour;
    var specs = [];
    var seen = {};

    function add(cat, layer, poolGroup) {
      if (!cat || seen[cat] || !treeMap[cat]) return;
      seen[cat] = true;
      specs.push({ cat: cat, layer: layer, poolGroup: poolGroup || null });
    }

    // Layer 1: Proper of the day (skip pooling trap when base OT weekday's cel.cat is pa-* for daytime t/s/n)
    var isPsalterDaytimeSlot = (targetHour === 't' || targetHour === 's' || targetHour === 'n') &&
      cel.cat && /^pa-(13|24)-/.test(cel.cat);
    if (cel.cat && !isPsalterDaytimeSlot) add(cel.cat, 'proper');
    (cel.fallbackCats || []).forEach(function (fc) {
      add(fc, day.season === 'per-annum' ? 'common' : 'season-fallback');
    });

    if (day.strictSeasonOnly) return specs;

    // Layer 2: Commons (for saints / feasts / memorials)
    (cel.commons || []).forEach(function (c) { add(c, 'common'); });

    // Layer 3: Season daytime/Compline or Ordinary Time Psalter
    if (day.season !== 'per-annum') {
      // Seasonal fallback for saints/feasts during Advent, Christmas, Lent, Easter
      add(day.seasonSub, 'season-fallback');
      if (day.seasonSub === 'hebdomada-sancta') add('quadragesima-hebd1-5', 'season-fallback');
      if (day.seasonSub === 'paschale-post-asc' || day.seasonSub === 'pentecostes') {
        add('paschale-post-asc', 'season-fallback');
        add('paschale-ante-asc', 'season-fallback');
      }
      if (day.seasonSub === 'dei-genetrix' || day.seasonSub === 'sacra-familia') add('nativitatis-ante-epiph', 'season-fallback');
      if (day.seasonSub === 'baptisma-domini') add('nativitatis-post-epiph', 'season-fallback');
    }

    // Ferial / Ordinary Time Psalter
    if (targetHour === 'c') {
      add('pa-compl', 'psalter');
    } else if (targetHour === 'inv') {
      if (day.primary.isSunday) {
        add(day.paPrefix + '-dom', 'psalter');
        add('pa-inv', 'psalter');
      } else {
        add('pa-inv', 'psalter');
        add(day.paPrefix + '-dom', 'psalter');
      }
    } else if (targetHour === 't' || targetHour === 's' || targetHour === 'n') {
      add(day.paPrefix + '-' + day.weekdayKey, 'psalter', 'psalter-daytime');
      add(day.paPrefix + '-f2', 'psalter', 'psalter-daytime');
      add(day.paPrefix + '-dom', 'psalter', 'psalter-daytime');
    } else {
      add(day.paPrefix + '-' + day.weekdayKey, 'psalter');
    }

    return specs;
  }

  function preferredMissingCat(slotSpec, treeMap) {
    var cel = slotSpec.celebration;
    var day = slotSpec.dayContext;
    if (cel.cat && treeMap[cel.cat]) return cel.cat;
    if (cel.commons && cel.commons.length && treeMap[cel.commons[0]]) return cel.commons[0];
    if (slotSpec.slotHour === 'c' && treeMap['pa-compl']) return 'pa-compl';
    if (slotSpec.slotHour === 'inv' && !day.primary.isSunday && treeMap['pa-inv']) return 'pa-inv';
    var paCat = day.paPrefix + '-' + day.weekdayKey;
    return treeMap[paCat] ? paCat : (treeMap[day.seasonSub] ? day.seasonSub : 'tempore');
  }

    // GILH §68: Te Deum at Office of Readings on Sundays outside Lent, within Easter & Christmas Octaves,
    // and on Solemnities & Feasts (omitted on All Souls and during the Paschal Triduum).
  function hasTeDeum(dayInfo) {
    if (!dayInfo || !dayInfo.primary) return false;
    if (dayInfo.season === 'triduum') return false;
    var p = dayInfo.primary;
    if (p.isAllSouls) return false;
    if (p.rankCode === 'S' || p.rankCode === 'F') return true;
    if (dayInfo.inEasterOctave || dayInfo.inChristmasOctave) return true;
    if (p.isSunday && dayInfo.season !== 'quadragesimae') return true;
    return false;
  }

  function resolveDayHymns(dayInfo, indexData) {
    if (!dayInfo || !indexData) return [];
    var treeMap = buildTreeMap(indexData.tree || []);
    var hymnsByCat = {};
    (indexData.hymns || []).forEach(function (h) {
      if (!h.cat) return;
      if (!hymnsByCat[h.cat]) hymnsByCat[h.cat] = [];
      hymnsByCat[h.cat].push(h);
    });

    var slots = [];
    ['inv', 'ol', 'l', 't', 's', 'n'].forEach(function (hr) {
      slots.push({ slotHour: hr, displayHour: hr, forTomorrow: false, celebration: dayInfo.primary, dayContext: dayInfo });
    });

    if (dayInfo.iVespersTomorrow && dayInfo.iVespersTomorrow.supersedes) {
      slots.push({
        slotHour: 'v1',
        displayHour: 'v1',
        forTomorrow: true,
        celebration: dayInfo.iVespersTomorrow.celebration,
        dayContext: dayInfo.iVespersTomorrow.tomorrowDay
      });
    } else {
      var vHour = (dayInfo.primary.isSunday || dayInfo.primary.rankCode === 'S') ? 'v2' : 'v';
      slots.push({ slotHour: vHour, displayHour: vHour, forTomorrow: false, celebration: dayInfo.primary, dayContext: dayInfo });
    }

    // Compline context: if tomorrow takes I Vespers, Compline has Sunday/Solemnity rank for pa-compl variants
    var complDay = dayInfo;
    var complCel = dayInfo.primary;
    if (dayInfo.iVespersTomorrow && dayInfo.iVespersTomorrow.supersedes) {
      complDay = dayInfo.iVespersTomorrow.tomorrowDay;
      complCel = dayInfo.iVespersTomorrow.celebration;
    }
    slots.push({ slotHour: 'c', displayHour: 'c', forTomorrow: false, celebration: complCel, dayContext: complDay });

    var teDeumEntries = [];
    if (hasTeDeum(dayInfo) && hymnsByCat['te-deum'] && hymnsByCat['te-deum'].length) {
      var tdSorted = hymnsByCat['te-deum'].slice().sort(function (a, b) {
        return ((a.unchecked ? 1 : 0) - (b.unchecked ? 1 : 0)) || ((a.ord || 0) - (b.ord || 0)) || a.id.localeCompare(b.id);
      });
      teDeumEntries = !tdSorted[0].unchecked
        ? tdSorted.filter(function (h) { return !h.unchecked; })
        : tdSorted;
    }

    return slots.map(function (slotSpec) {
      var catSpecs = buildHourCandidates(slotSpec, treeMap);
      var hit = lookupHourInCategories(catSpecs, slotSpec.slotHour, hymnsByCat, slotSpec.celebration, slotSpec.dayContext, treeMap);
      return {
        hour: slotSpec.displayHour,
        slotHour: slotSpec.slotHour,
        forTomorrow: slotSpec.forTomorrow,
        celebration: slotSpec.celebration,
        entries: hit ? hit.entries : [],
        teDeum: slotSpec.slotHour === 'ol' ? teDeumEntries : [],
        layer: hit ? hit.layer : null,
        categoryId: hit ? hit.categoryId : preferredMissingCat(slotSpec, treeMap),
        source: hit ? hit.source : null
      };
    });
  }

  return {
    calcEaster: calcEaster,
    calcAdvent1: calcAdvent1,
    calcHolyFamily: calcHolyFamily,
    calcEpiphany: calcEpiphany,
    calcBaptism: calcBaptism,
    makeDate: makeDate,
    parseDateKey: parseDateKey,
    addDays: addDays,
    diffDays: diffDays,
    yearAnchors: yearAnchors,
    hasTeDeum: hasTeDeum,
    resolveDay: resolveDay,
    resolveDayHymns: resolveDayHymns,
    HOUR_MATCH_ORDER: HOUR_MATCH_ORDER
  };
});
