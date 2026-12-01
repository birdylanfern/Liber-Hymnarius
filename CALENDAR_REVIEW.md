# General Roman Calendar Review & Uncertain Entries

This document flags liturgical dates, ranks, Commons assignments, and taxonomy mismatches in `data/calendar-general.json` and `js/liturgical-calendar.js` that deserve verification or depend on edition/calendar choices.

## 1. Taxonomy Date Discrepancies (Liber Hymnarius vs. General Roman Calendar)

1. **St Benedict (`s-07-05` vs. `07-11`)**
   - `tools/taxonomy.js` defines `s-07-05` (`5 · S. Benedicti`, with hymns *Legifer prudens* and *Inter aeternas*). That reflects the older Solesmes / monastic 5 July tradition rather than the General Roman Calendar (Novus Ordo), where **St Benedict, Abbot** is an Obligatory Memorial on **11 July** (`07-11`), while **5 July** (`07-05`) is the Optional Memorial of **St Anthony Zaccaria**.
   - In `data/calendar-general.json`, `07-05` resolves as St Anthony Zaccaria (using `c-pastores` / `c-religiosi`) and `07-11` resolves as St Benedict (using `c-religiosi` / `c-viri`), because automatic `s-MM-DD` linking matches by calendar `MM-DD`. Please review whether `s-07-05` should be re-keyed or cross-referenced to `07-11`.

2. **St Gregory VII (`s-05-26` vs. `05-25`)**
   - `tools/taxonomy.js` defines `s-05-26` (`26 · S. Gregorii VII`, currently empty `(lv)`), whereas in the General Roman Calendar **St Gregory VII** is on **25 May** (`05-25`, Optional Memorial alongside St Bede and St Mary Magdalene de' Pazzi) and **26 May** (`05-26`) is the Obligatory Memorial of **St Philip Neri**.

3. **Sts Martha, Mary, and Lazarus (`07-29`)**
   - In the 1983 *Liber Hymnarius*, `s-07-29` is titled *S. Marthae* (hymns *Quas tibi laudes* and *Te gratulantes*). By decree of the Congregation for Divine Worship (26 January 2021), 29 July was broadened in the General Roman Calendar to **Sts Martha, Mary, and Lazarus** (`M`). The resolver links `07-29` automatically to `s-07-29`.

4. **Empty `s-MM-DD` Nodes in `tools/taxonomy.js`**
   - Five taxonomy saint nodes exist with 0 indexed hymns and therefore fall back to Commons on their dates:
     - `s-02-10` (St Scholastica) → falls back to `c-virgines` / `c-religiosi`
     - `s-02-11` (Our Lady of Lourdes) → falls back to `c-bmv-commune`
     - `s-05-26` (taxonomy label St Gregory VII; calendar 26 May is St Philip Neri) → falls back to `c-pastores`
     - `s-08-25` (St Louis) → falls back to `c-viri`
     - `s-11-22` (St Cecilia) → falls back to `c-martyr-unus` / `c-virgines`

## 2. Recent Universal Additions & Rank Choices (Post-2002)

Please verify these post-2002 General Roman Calendar decrees if strict alignment with a pre-2014 or national edition is preferred:
- **Monday after Pentecost**: *Beatae Mariae Virginis Ecclesiae Matris* (**Mary, Mother of the Church**), Obligatory Memorial (`M`, instituted 2018). No proper `s-*` node exists; resolves via `c-bmv-commune` (`in memoriis`) for `inv`/`ol`/`l`/`v`, and Ordinary Time Weekday Week 1 Psalter (`pa-13` / `pa-24`) for daytime hours and Compline.
- **22 July (`07-22`)**: **St Mary Magdalene**, elevated from Memorial to **Feast (`F`)** in 2016 (`s-07-22` proper hymns exist for `l` and `v`).
- **27 February (`02-27`)**: St Gregory of Narek (`m`, added 2021).
- **10 May (`05-10`)**: St John of Avila (`m`, added 2021).
- **29 May (`05-29`)**: St Paul VI (`m`, added 2019).
- **17 September (`09-17`)**: St Hildegard of Bingen (`m`, inscribed 2021 alongside St Robert Bellarmine).
- **23 September (`09-23`)**: St Pio of Pietrelcina (`M`).
- **5 October (`10-05`)**: St Faustina Kowalska (`m`, added 2020).
- **11 October (`10-11`) & 22 October (`10-22`)**: St John XXIII (`m`) and St John Paul II (`m`, added 2014).
- **10 December (`12-10`)**: Our Lady of Loreto (`m`, added 2019).
- **9 December (`12-09`) & 12 December (`12-12`)**: St Juan Diego (`m`) and Our Lady of Guadalupe (`m` universally; Feast in the Americas).
- **9 August (`08-09`)**: St Teresa Benedicta of the Cross (`m` universally; Feast in Europe).
- **13 May (`05-13`)**: Our Lady of Fatima (`m`); **3 January (`01-03`)**: Most Holy Name of Jesus (`m`); **12 September (`09-12`)**: Most Holy Name of Mary (`m`).

## 3. Commons Assignment Nuances

1. **Martyr-Pastors (`c-martyr-unus` vs. `c-pastores`)**:
   - In *Liturgia Horarum*, individual martyr-bishops/popes/priests (e.g., St Fabian, St Blaise, St Polycarp, St Stanislaus, St Martin I, St John I, St Apollinaris, St Ignatius of Antioch, St Josaphat, St Clement I, St Callistus I, St Thomas Becket) primarily use the **Common of One Martyr** (`c-martyr-unus`), though in some editions hymns from Pastors (`c-pastores`) may also be used. We list `c-martyr-unus` first and `c-pastores` as fallback (so all hours resolve cleanly while prioritizing Martyr hymns).
   - **St Maximilian Kolbe (`08-14`)**: Listed as Martyr/Religious (`c-martyr-unus`, `c-religiosi`).
   - **St Irenaeus (`06-28`)**: Bishop, Martyr, and Doctor of the Church (declared Doctor in 2022) — mapped to `["c-martyr-unus", "c-pastores", "c-doctores"]`.
2. **St Perpetua and St Felicity (`03-07`)**: Listed as Several Martyrs (`c-martyres-plures`) with fallback `c-mulieres` (`pro pluribus sanctis mulieribus`).
3. **Sts Cyril and Methodius (`02-14`)**: Listed with `c-viri` (`pro pluribus sanctis`) and `c-pastores` (national calendars often elevate them to Feast in Europe; universally `M`).
4. **St Joseph the Worker (`05-01`) & St John the Baptist (`06-24`)**: Mapped to `c-viri` as fallback for unindexed hours (`s-05-01` has `ol, l` and `s-06-24` has `inv, ol, l, v`).
5. **Holy Guardian Angels (`10-02`) & Archangels (`09-29`)**: Both `s-10-02` (`ol, l, v`) and `s-09-29` (`inv, ol, l, v`) have proper hymns; unindexed hours fall back to `c-viri` / seasonal or Ordinary Time daytime hours rather than inventing an Angels common (none exists in `Liber Hymnarius` taxonomy).
6. **All Souls (`11-02`)**: Ranked with Feasts (`F`, above ordinary weekdays) and mapped to `c-defuncti` (`Officium Defunctorum`). Notice that if 2 November falls on a Sunday, All Souls is celebrated at Mass while the Liturgy of the Hours uses the Sunday of Ordinary Time (or Office of the Dead depending on rubric; in `liturgical-calendar.js`, Sunday Rank 6 vs All Souls: *Liturgia Horarum* General Norms prioritize Sunday Office while allowing Office of the Dead — flagged here for rubric review).
7. **23–28 December / Triduum / Ordinary Time Weekday `t, s, n`**:
   - Proper seasonal hymns for Holy Week (`hebdomada-sancta`) only list `v, ol, l, hm:Dominica in Palmis`; `inv, t, s, n, c` resolve from `quadragesima-hebd1-5` as seasonal Lenten fallback.
   - During the **Paschal Triduum** (`triduum-feria6`, `triduum-sabbatum`), no fallback to Commons or Ordinary Time is performed; unindexed hours display "No hymn indexed for this hour yet".
   - In *Liber Hymnarius*, `pa-13-sab` and `pa-24-sab` intentionally omit Vespers (`v`), because Saturday evening celebrates **I Vespers of Sunday** (`pa-13-dom` / `pa-24-dom` `v1`).
