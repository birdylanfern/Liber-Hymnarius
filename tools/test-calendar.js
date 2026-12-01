#!/usr/bin/env node
'use strict';

const fs = require('fs');
const path = require('path');
const assert = require('assert');

const root = path.resolve(__dirname, '..');
const cal = require(path.join(root, 'js/liturgical-calendar.js'));
const i18n = require(path.join(root, 'js/i18n.js'));
const calData = JSON.parse(fs.readFileSync(path.join(root, 'data/calendar-general.json'), 'utf8'));
const indexData = JSON.parse(fs.readFileSync(path.join(root, 'data/index.json'), 'utf8'));

function slotByHour(slots, hrPrefix) {
  return slots.find(function (s) {
    if (hrPrefix === 'v') return s.hour === 'v' || s.hour === 'v1' || s.hour === 'v2';
    return s.hour === hrPrefix;
  });
}

// 1. Gregorian Easter dates
assert.strictEqual(cal.calcEaster(2024).key, '2024-03-31');
assert.strictEqual(cal.calcEaster(2025).key, '2025-04-20');
assert.strictEqual(cal.calcEaster(2026).key, '2026-04-05');
assert.strictEqual(cal.calcEaster(2027).key, '2027-03-28');

// 2. Key movable feasts in 2026
const ash2026 = cal.resolveDay('2026-02-18', calData);
assert.strictEqual(ash2026.season, 'quadragesimae');
assert.strictEqual(ash2026.primary.cat, 'quadragesima-hebd1-5');
assert.strictEqual(ash2026.primary.latin, 'Feria IV Cinerum');

const pent2026 = cal.resolveDay('2026-05-24', calData);
assert.strictEqual(pent2026.season, 'paschale');
assert.strictEqual(pent2026.primary.cat, 'pentecostes');
assert.strictEqual(pent2026.primary.rankCode, 'S');

const adv1_2026 = cal.resolveDay('2026-11-29', calData);
assert.strictEqual(adv1_2026.season, 'adventus');
assert.strictEqual(adv1_2026.seasonSub, 'adventus-ante16');
assert.strictEqual(adv1_2026.seasonWeek, 1);
assert.strictEqual(adv1_2026.primary.isSunday, true);

const ck2026 = cal.resolveDay('2026-11-22', calData);
assert.strictEqual(ck2026.primary.cat, 'christus-rex');
assert.strictEqual(ck2026.seasonWeek, 34);
assert.strictEqual(ck2026.primary.rankCode, 'S');

// 3. Backward Ordinary Time counting & Psalter week
const ot34Mon = cal.resolveDay('2026-11-23', calData);
assert.strictEqual(ot34Mon.season, 'per-annum');
assert.strictEqual(ot34Mon.seasonWeek, 34);
assert.strictEqual(ot34Mon.psalterWeek, 2);
assert.strictEqual(ot34Mon.paPrefix, 'pa-24');
assert.strictEqual(ot34Mon.weekdayKey, 'f2');
const ot34Hymns = cal.resolveDayHymns(ot34Mon, indexData);
assert.strictEqual(slotByHour(ot34Hymns, 'l').categoryId, 'hebdomada-34');
assert.strictEqual(slotByHour(ot34Hymns, 'inv').layer, 'psalter');
assert.strictEqual(slotByHour(ot34Hymns, 't').categoryId, 'pa-24-f2');

const ot8Mon = cal.resolveDay('2026-05-25', calData);
assert.strictEqual(ot8Mon.season, 'per-annum');
assert.strictEqual(ot8Mon.seasonWeek, 8);
assert.strictEqual(ot8Mon.psalterWeek, 4);
assert.strictEqual(ot8Mon.paPrefix, 'pa-24');
assert.strictEqual(ot8Mon.primary.id, 'movable-mary-mother-church');
assert.strictEqual(ot8Mon.primary.rankCode, 'M');
const ot8Hymns = cal.resolveDayHymns(ot8Mon, indexData);
assert.strictEqual(slotByHour(ot8Hymns, 'l').categoryId, 'c-bmv-commune');
assert.strictEqual(slotByHour(ot8Hymns, 'v').categoryId, 'c-bmv-commune');
assert.strictEqual(slotByHour(ot8Hymns, 't').categoryId, 'pa-24-f2');

// 4. Advent transitions & Fixed Solemnity transfer
const dec1_2026 = cal.resolveDay('2026-12-01', calData);
assert.strictEqual(dec1_2026.season, 'adventus');
assert.strictEqual(dec1_2026.seasonSub, 'adventus-ante16');
assert.strictEqual(dec1_2026.seasonWeek, 1);
assert.strictEqual(dec1_2026.weekdayKey, 'f3');

const dec8_2026 = cal.resolveDay('2026-12-08', calData);
assert.strictEqual(dec8_2026.primary.cat, 's-12-08');
assert.strictEqual(dec8_2026.primary.rankCode, 'S');
const dec8_2026_hymns = cal.resolveDayHymns(dec8_2026, indexData);
assert.strictEqual(slotByHour(dec8_2026_hymns, 'l').layer, 'proper');
assert.strictEqual(slotByHour(dec8_2026_hymns, 'l').categoryId, 's-12-08');

const dec17_2026 = cal.resolveDay('2026-12-17', calData);
assert.strictEqual(dec17_2026.seasonSub, 'adventus-post16');
assert.strictEqual(dec17_2026.primary.cat, 'adventus-post16');
assert.strictEqual(dec17_2026.primary.rankCode, 'feriaPriv');

const dec8_2024 = cal.resolveDay('2024-12-08', calData);
assert.strictEqual(dec8_2024.primary.isSunday, true);
assert.strictEqual(dec8_2024.primary.rankCode, 'D');
assert.strictEqual(dec8_2024.primary.cat, 'adventus-ante16');

const dec9_2024 = cal.resolveDay('2024-12-09', calData);
assert.strictEqual(dec9_2024.primary.cat, 's-12-08');
assert.strictEqual(dec9_2024.primary.rankCode, 'S');
assert.strictEqual(dec9_2024.primary.transferredFrom, '2024-12-08');

// 5. Lent Sunday overrides Saint's Feast (Chair of St Peter on Feb 22, 2026)
const feb22_2026 = cal.resolveDay('2026-02-22', calData);
assert.strictEqual(feb22_2026.season, 'quadragesimae');
assert.strictEqual(feb22_2026.primary.isSunday, true);
assert.strictEqual(feb22_2026.primary.rankCode, 'D');
assert.strictEqual(feb22_2026.primary.cat, 'quadragesima-hebd1-5');

// Lent weekday variant & Compline week parity
const lentSunHymns = cal.resolveDayHymns(feb22_2026, indexData);
assert(/dominicali/i.test(slotByHour(lentSunHymns, 'l').entries[0].variant));
const lentMon1 = cal.resolveDay('2026-02-23', calData);
assert.strictEqual(lentMon1.lentWeek, 1);
const lentMon1Hymns = cal.resolveDayHymns(lentMon1, indexData);
assert(/feriali/i.test(slotByHour(lentMon1Hymns, 'l').entries[0].variant));
assert(/i,\s*iii et v/i.test(slotByHour(lentMon1Hymns, 'c').entries[0].variant));

const lentMon2 = cal.resolveDay('2026-03-02', calData);
assert.strictEqual(lentMon2.lentWeek, 2);
const lentMon2Hymns = cal.resolveDayHymns(lentMon2, indexData);
assert(/ii et iv/i.test(slotByHour(lentMon2Hymns, 'c').entries[0].variant));

// 6. Annunciation displaced past Easter Octave when colliding with Triduum / Holy Week (2027)
const mar25_2027 = cal.resolveDay('2027-03-25', calData);
assert.strictEqual(mar25_2027.season, 'quadragesimae');
assert.strictEqual(mar25_2027.primary.cat, 'hebdomada-sancta');
const apr5_2027 = cal.resolveDay('2027-04-05', calData);
assert.strictEqual(apr5_2027.primary.cat, 's-03-25');
assert.strictEqual(apr5_2027.primary.transferredFrom, '2027-03-25');

// 7. Strict Triduum does not fall back to Commons / Ordinary Time
const gf2026 = cal.resolveDay('2026-04-03', calData);
assert.strictEqual(gf2026.season, 'triduum');
const gfHymns = cal.resolveDayHymns(gf2026, indexData);
assert.strictEqual(slotByHour(gfHymns, 'l').entries.length, 0);
assert.strictEqual(slotByHour(gfHymns, 'inv').categoryId, 'triduum-feria6');

// 8. I Vespers of tomorrow on Saturday
const nov28_2026 = cal.resolveDay('2026-11-28', calData);
assert.ok(nov28_2026.iVespersTomorrow);
assert.strictEqual(nov28_2026.iVespersTomorrow.tomorrowDay.seasonSub, 'adventus-ante16');
const nov28_hymns = cal.resolveDayHymns(nov28_2026, indexData);
const nov28_vesp = slotByHour(nov28_hymns, 'v');
assert.strictEqual(nov28_vesp.forTomorrow, true);
assert.strictEqual(nov28_vesp.hour, 'v1');
assert.strictEqual(nov28_vesp.categoryId, 'adventus-ante16');

// 9. Transferable Solemnities options
const ascThu = cal.resolveDay('2026-05-14', calData, { ascensionOnSunday: false });
assert.strictEqual(ascThu.primary.cat, 'paschale-post-asc');
assert.strictEqual(ascThu.primary.rankCode, 'S');
const ascSunMoved = cal.resolveDay('2026-05-14', calData, { ascensionOnSunday: true });
assert.strictEqual(ascSunMoved.primary.rankCode, 'F');
assert.strictEqual(ascSunMoved.primary.cat, 's-05-14');
const ascSun2026 = cal.resolveDay('2026-05-17', calData, { ascensionOnSunday: true });
assert.strictEqual(ascSun2026.primary.cat, 'paschale-post-asc');
assert.strictEqual(ascSun2026.primary.rankCode, 'S');

// Ordinary Time Invitatory week parity (Weeks I/III vs II/IV)
assert(/i et iii/i.test(slotByHour(ot34Hymns, 'inv').entries[0].variant) === false);
assert(/ii et iv/i.test(slotByHour(ot34Hymns, 'inv').entries[0].variant));
const ot1Tue = cal.resolveDay('2026-01-13', calData);
assert.strictEqual(ot1Tue.paPrefix, 'pa-13');
assert(/i et iii/i.test(slotByHour(cal.resolveDayHymns(ot1Tue, indexData), 'inv').entries[0].variant));

const epiphSun = cal.resolveDay('2026-01-04', calData, { epiphanyOnSunday: true });
assert.strictEqual(epiphSun.primary.cat, 'nativitatis-post-epiph');
assert.strictEqual(epiphSun.primary.rankCode, 'S');

// 10. Eastertide Common variant priority
const mark2026 = cal.resolveDay('2026-04-25', calData);
assert.strictEqual(mark2026.season, 'paschale');
assert.strictEqual(mark2026.primary.cat, 's-04-25');
const markHymns = cal.resolveDayHymns(mark2026, indexData);
const markInv = slotByHour(markHymns, 'inv');
assert.strictEqual(markInv.categoryId, 'c-apostoli');
assert(/tempore paschali/i.test(markInv.entries[0].variant));

// 11. Date validation
assert.strictEqual(cal.parseDateKey('2026-02-30'), null);
assert.strictEqual(cal.parseDateKey('2026-13-01'), null);
assert.strictEqual(cal.parseDateKey('2026-12-01').key, '2026-12-01');

// 12. Index English labels and i18n dictionary completeness
(function checkNodes(list) {
  list.forEach(function (n) {
    assert.ok(n.labelEn && n.labelEn.trim().length > 0, 'Missing labelEn on ' + n.id);
    if (n.kids) checkNodes(n.kids);
  });
})(indexData.tree);
assert.ok(indexData.hours.every(function (h) { return h.length === 3 && h[2].trim().length > 0; }));
assert.ok(Object.keys(indexData.variantsEn || {}).length >= 40);
Object.keys(i18n.DICT.la).forEach(function (k) {
  assert.ok(Object.prototype.hasOwnProperty.call(i18n.DICT.en, k), 'Missing English i18n key: ' + k);
});

// 13. Regression tests: strict variant filtering across seasons, ranks, and daytime psalter hours
const dec1_hymns = cal.resolveDayHymns(dec1_2026, indexData);
const dec1_inv = slotByHour(dec1_hymns, 'inv');
assert.strictEqual(dec1_inv.entries.length, 1);
assert(/in feriis/i.test(dec1_inv.entries[0].variant));

const dec6_2026 = cal.resolveDay('2026-12-06', calData);
const dec6_inv = slotByHour(cal.resolveDayHymns(dec6_2026, indexData), 'inv');
assert.strictEqual(dec6_inv.entries.length, 1);
assert(/in dominica/i.test(dec6_inv.entries[0].variant));

const dec24_2026 = cal.resolveDay('2026-12-24', calData);
const dec24_inv = slotByHour(cal.resolveDayHymns(dec24_2026, indexData), 'inv');
assert.strictEqual(dec24_inv.entries.length, 1);
assert(/hodie scietis/i.test(dec24_inv.entries[0].name));

const ot1Tue_hymns = cal.resolveDayHymns(ot1Tue, indexData);
assert(/in feriis/i.test(slotByHour(ot1Tue_hymns, 't').entries[0].name));
assert(/in feriis/i.test(slotByHour(ot1Tue_hymns, 's').entries[0].name));
assert(/in feriis/i.test(slotByHour(ot1Tue_hymns, 'n').entries[0].name));
assert.strictEqual(slotByHour(ot1Tue_hymns, 'c').entries.length, 2);
assert(slotByHour(ot1Tue_hymns, 'c').entries.every(function (e) { return /in feriis/i.test(e.name); }));

const ot2Mon = cal.resolveDay('2026-01-19', calData);
const ot2Mon_hymns = cal.resolveDayHymns(ot2Mon, indexData);
assert(/certum tenentes/i.test(slotByHour(ot2Mon_hymns, 't').entries[0].name));
assert(/in feriis/i.test(slotByHour(ot2Mon_hymns, 't').entries[0].name));
assert(/dicamus laudes/i.test(slotByHour(ot2Mon_hymns, 's').entries[0].name));
assert(/in feriis/i.test(slotByHour(ot2Mon_hymns, 's').entries[0].name));
assert(/ternis horarum/i.test(slotByHour(ot2Mon_hymns, 'n').entries[0].name));
assert(/in feriis/i.test(slotByHour(ot2Mon_hymns, 'n').entries[0].name));

const ot2WedMem = cal.resolveDay('2026-01-21', calData);
const ot2Wed_hymns = cal.resolveDayHymns(ot2WedMem, indexData);
assert(/in memoriis/i.test(slotByHour(ot2Wed_hymns, 't').entries[0].name));
assert(/in memoriis/i.test(slotByHour(ot2Wed_hymns, 's').entries[0].name));
assert(/in memoriis/i.test(slotByHour(ot2Wed_hymns, 'n').entries[0].name));

const ascFri = cal.resolveDay('2026-05-15', calData);
const ascFri_v = slotByHour(cal.resolveDayHymns(ascFri, indexData), 'v');
assert.strictEqual(ascFri_v.entries.length, 1);
assert(/in officio feriali/i.test(ascFri_v.entries[0].variant));

const easter7Sun = cal.resolveDay('2026-05-17', calData);
const easter7_v = slotByHour(cal.resolveDayHymns(easter7Sun, indexData), 'v');
assert(easter7_v.entries.every(function (e) { return /in officio dominicali/i.test(e.variant); }));

const hwMon = cal.resolveDay('2026-03-30', calData);
const hwMon_v = slotByHour(cal.resolveDayHymns(hwMon, indexData), 'v');
assert.strictEqual(hwMon_v.hour, 'v');

assert.strictEqual(slotByHour(lentMon1Hymns, 'l').entries.length, 1);
assert.strictEqual(slotByHour(lentMon1Hymns, 'c').entries.length, 1);
assert.strictEqual(slotByHour(lentSunHymns, 'l').entries.length, 1);

const trinSun = cal.resolveDay('2026-05-31', calData);
const trinHymns = cal.resolveDayHymns(trinSun, indexData);
assert(/solemn/i.test(slotByHour(trinHymns, 't').entries[0].name));
assert.strictEqual(slotByHour(trinHymns, 't').entries.length, 1);

const may12Opt = cal.resolveDay('2026-05-12', calData, {}, '05-12-nereus-achilleus');
const may12_inv = slotByHour(cal.resolveDayHymns(may12Opt, indexData), 'inv');
assert.strictEqual(may12_inv.entries.length, 1);
assert(/tempore paschali/i.test(may12_inv.entries[0].variant));

// 14. Te Deum rules (GILH §68)
function tdCheck(dateStr, expected, optId) {
  const day = cal.resolveDay(dateStr, calData, {}, optId || null);
  assert.strictEqual(cal.hasTeDeum(day), expected, 'hasTeDeum mismatch on ' + dateStr + (optId ? ' (' + optId + ')' : ''));
  const hymns = cal.resolveDayHymns(day, indexData);
  const ol = slotByHour(hymns, 'ol');
  if (expected) {
    assert.ok(ol.teDeum && ol.teDeum.length === 1, 'Expected Te Deum on ' + dateStr);
    assert.strictEqual(ol.teDeum[0].cat, 'te-deum');
  } else {
    assert.strictEqual(ol.teDeum.length, 0, 'Expected no Te Deum on ' + dateStr);
  }
  assert.ok(hymns.every(function (s) { return s.hour === 'ol' || s.teDeum.length === 0; }));
}
tdCheck('2026-11-29', true);  // Advent Sunday
tdCheck('2026-12-01', false); // Advent weekday
tdCheck('2026-12-08', true);  // Immaculate Conception (Solemnity)
tdCheck('2026-12-25', true);  // Christmas Day
tdCheck('2026-12-29', true);  // Christmas Octave weekday
tdCheck('2026-12-29', true, '12-29-thomas-becket'); // Optional memorial in Christmas Octave
tdCheck('2026-01-01', true);  // Octave of Christmas / Mary Mother of God
tdCheck('2026-01-02', false); // Memorial outside Christmas Octave
tdCheck('2026-01-13', false); // Ordinary Time weekday
tdCheck('2026-01-21', false); // Ordinary Time memorial
tdCheck('2026-01-25', true);  // Ordinary Time Sunday / Conversion of St Paul (Feast)
tdCheck('2026-02-22', false); // Lent Sunday I
tdCheck('2026-02-23', false); // Lent weekday
tdCheck('2026-03-19', true);  // St Joseph (Solemnity in Lent)
tdCheck('2026-03-25', true);  // Annunciation (Solemnity in Lent)
tdCheck('2026-03-29', false); // Palm Sunday
tdCheck('2026-04-02', false); // Holy Thursday
tdCheck('2026-04-03', false); // Good Friday
tdCheck('2026-04-04', false); // Holy Saturday
tdCheck('2026-04-05', true);  // Easter Sunday
tdCheck('2026-04-07', true);  // Easter Octave Tuesday
tdCheck('2026-04-12', true);  // Second Sunday of Easter
tdCheck('2026-04-14', false); // Easter weekday after Octave
tdCheck('2026-04-25', true);  // St Mark (Feast)
tdCheck('2026-11-02', false); // All Souls weekday (omitted)
tdCheck('2025-11-02', true);  // Sunday when Nov 2 falls on Sunday

console.log(JSON.stringify({ calendarTests: 'PASSED', checks: 14 }, null, 2));
