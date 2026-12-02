# Órai értékelés – migrációs nyilvántartás

2026-12-02. Részleges leltár; a közös motor módosítása nem egyedi átvételi teszt.

Próbaüzem: központi beküldés nem átvételi feltétel; a tanulói útvonal nem kér és nem küld személyes adatot. A védett infrastruktúra változatlan. Az alábbi sorok forrásalapú leltári tételek, nem igazolt átvételek.

## NyelvtanKaland 5 – forrásban azonosított játékok

| Lecke | Játék | Forráskód alapján | Nyitott ellenőrzés |
|---|---|---|---|
| 3 | Kommunikációs üzenetküldő műhely | Közös motor: részpont, munkamenet-mentés, helyi export | Egyedi böngészős teszt (anonim indítás, részállapot, helyi eredményképernyő), extra |
| 11 | Betűrendvonat | Közös motor: részpont, munkamenet-mentés, helyi export | Egyedi böngészős teszt (anonim indítás, részállapot, helyi eredményképernyő), extra |
| 20 | Közmondásépítő | Közös motor: részpont, munkamenet-mentés, helyi export | Egyedi böngészős teszt (anonim indítás, részállapot, helyi eredményképernyő), extra |
| 28 | Magánhangzó-válogató | Közös motor: részpont, munkamenet-mentés, helyi export | Egyedi böngészős teszt (anonim indítás, részállapot, helyi eredményképernyő), extra |
| 29 | Hangrendi állatmentők | Közös motor: részpont, munkamenet-mentés, helyi export | Egyedi böngészős teszt (anonim indítás, részállapot, helyi eredményképernyő), extra |
| 37 | Szóelemgyár – összetett szavak | Közös motor: részpont, munkamenet-mentés, helyi export | Egyedi böngészős teszt (anonim indítás, részállapot, helyi eredményképernyő), extra |
| 39 | Toldalékvonat | Közös motor: részpont, munkamenet-mentés, helyi export | Egyedi böngészős teszt (anonim indítás, részállapot, helyi eredményképernyő), extra |
| 43 | Jelentésnyomozó | Közös motor: részpont, munkamenet-mentés, helyi export | Egyedi böngészős teszt (anonim indítás, részállapot, helyi eredményképernyő), extra |
| 44 | Jelentéspárosító | Közös motor: részpont, munkamenet-mentés, helyi export | Egyedi böngészős teszt (anonim indítás, részállapot, helyi eredményképernyő), extra |
| 45 | Hangutánzó és hangulatfestő szóvadász | Közös motor: részpont, munkamenet-mentés, helyi export | Egyedi böngészős teszt (anonim indítás, részállapot, helyi eredményképernyő), extra |

Közös motor: [helyi részállapot-export](https://github.com/lajkogabor1968/abece-kaland/commit/3c0087a2e0e04f210cc47512ae43103ea48a4a8f). JavaScript szintaxis sikeres; közös értékelő 8/8 pontszámteszt sikeres (0,39,40,47,60,75,90,100; külön extra 10 pont). Nem történt böngészős vagy adatbázis-beküldési teszt. A meglévő központi beküldés változatlan.

## Központi menüben azonosított további alkalmazások

| Alkalmazás | Állapot |
|---|---|
| abece-kaland – további nyelvtan és irodalom, Betűsziget | Feladatonkénti leltár és teszt hátravan |
| angolapp-7 | 3. lecke korábbi migráció; teljes átvétel hátravan |
| angolapp-8 | Leltár hátravan |
| magyar-orosz | Leltár hátravan |
| english-adventure | Leltár hátravan |
| idiom-adventure | Leltár hátravan |

A Mondatmentő és Biblia-kaland korábbi migrációját külön újra kell tesztelni. Egyetlen sor sem tekinthető teljesen átvettnek.

## Hetedikes nyelvtan – Állítmány-akció (2026-12-02)

- `allitmany-akcio.html`: 24/16/16 kötelező próba, 80-as bank, anonim helyi útvonal, rögzített nevező, mentett próbálkozás és megoldási zár; [alapmigráció](https://github.com/lajkogabor1968/abece-kaland/commit/98140fb6f8f7c6041609b2076e923f6cfe35f31b).
- [Kiegészítés](https://github.com/lajkogabor1968/abece-kaland/commit/dc04c76722cc62df924bc8df5bbd69bca14b4518): közös teljes értékelőpanel, induláskor megadható ponthatárok, három mentett önálló extra, 6 külön kézi pont. Extra csak teljesített alap és legalább 75% esetén. Nem hitelesített helyi értékelés.
- Teszt: JavaScript szintaxis sikeres, közös értékelő 8/8 (7 alapérték extra mellett, 1 egyedi ponthatár). Böngészős újratöltés, hibás válasz utáni zár, extra UI és tanórai időigény még nem tesztelt; ismétlés friss bankból és lezárt eredmények archiválása még ellenőrizendő. Nem teljes átvétel.

## Angolapp 8 – közös gyakorlómotor (2026-12-02)
- app.js: [korábbi értékelési bővítés](https://github.com/lajkogabor1968/angolapp-8/commit/6238d1c431a4d0d8ba0563abb8d16ef3afbd1e30), [továbbjutási zár](https://github.com/lajkogabor1968/angolapp-8/commit/93dcfc2f63f13978bfc371ddabb4383b7e8335f5). A megoldatlan és lezárt állapotból a közös továbbgomb nem léptethet; teljesen megoldott lezárt körben is elérhető az extra, ha legalább 75% az alap.
- 14/14 tiszta függvényteszt: 7 alap ponthatár, JSON állapot-visszaolvasás hibás próbával, részpont, egyszeri továbbjutás, ismételt továbbjutás tiltása, extra elkülönítés, lezárt kör tiltása, egyedi ponthatár. Szintaxis sikeres. Nem böngészős teszt.
- Egyedi átvétel nyitott: 1A, 1B, 1C, 1D munkafüzet; szókincs, olvasás, hallásértés, nyelvtan és egyéb közös motoros gyakorlók. Mindhárom útvonal tényleges UI-tesztje, tananyag teljessége, archivált eredmény megnyitása és feladatonkénti leltár szükséges. Nem teljes átvétel.

## Angolapp 7 – irányított 3C és 3D (2026-12-02)

| Útvonal | Módosítás | Nyitott átvétel |
|---|---|---|
| 3C Thomas Edison | Rögzített maximum, mentett próbák, egyedi ponthatár első válasz előtt, külön 4 pontos alkotó extra | Böngésző, három mód, archiválás, ismétlés friss példákkal |
| 3D Looking back | Ugyanaz a közös motor, külön hétvégi kommunikációs extra | Böngésző, három mód, archiválás, ismétlés friss példákkal |

[Commit](https://github.com/lajkogabor1968/angolapp-7/commit/3e177e2a88ea8038a990ef50f956828a500584e9). Szintaxis sikeres; 10/10 függvényteszt: 7 alap ponthatár, hibás válasz zár, JSON visszaolvasás és egyszeri továbbjutás, egyedi ponthatár részponttal. Extra pont nem része az értékelő képletnek. A tananyag és védett vizsga érintetlen. Nem teljes átvétel.

## Magyar–orosz Tanműhely – közös gyakorlók (2026-12-02)

| Szint | Feladatmotor | Állapot | Nyitott átvétel |
|---|---|---|---|
| A1 | Szógyakorlás (quiz) | Rögzített kör, helyi mentés, javítási zár, egyedi ponthatár, kétnyelvű tananyag, külön 4 pontos kézi extra | Egyedi böngészős teszt, differenciálás, archiválás, friss bank |
| A1 | Mondatgyakorlás (sentences) | Rögzített kör, helyi mentés, javítási zár, egyedi ponthatár, kétnyelvű tananyag, külön 4 pontos kézi extra | Egyedi böngészős teszt, differenciálás, archiválás, friss bank |
| A2 | Szógyakorlás (quiz) | Rögzített kör, helyi mentés, javítási zár, egyedi ponthatár, kétnyelvű tananyag, külön 4 pontos kézi extra | Egyedi böngészős teszt, differenciálás, archiválás, friss bank |
| A2 | Mondatgyakorlás (sentences) | Rögzített kör, helyi mentés, javítási zár, egyedi ponthatár, kétnyelvű tananyag, külön 4 pontos kézi extra | Egyedi böngészős teszt, differenciálás, archiválás, friss bank |
| B1 | Szógyakorlás (quiz) | Rögzített kör, helyi mentés, javítási zár, egyedi ponthatár, kétnyelvű tananyag, külön 4 pontos kézi extra | Egyedi böngészős teszt, differenciálás, archiválás, friss bank |
| B1 | Mondatgyakorlás (sentences) | Rögzített kör, helyi mentés, javítási zár, egyedi ponthatár, kétnyelvű tananyag, külön 4 pontos kézi extra | Egyedi böngészős teszt, differenciálás, archiválás, friss bank |
| B2 | Szógyakorlás (quiz) | Rögzített kör, helyi mentés, javítási zár, egyedi ponthatár, kétnyelvű tananyag, külön 4 pontos kézi extra | Egyedi böngészős teszt, differenciálás, archiválás, friss bank |
| B2 | Mondatgyakorlás (sentences) | Rögzített kör, helyi mentés, javítási zár, egyedi ponthatár, kétnyelvű tananyag, külön 4 pontos kézi extra | Egyedi böngészős teszt, differenciálás, archiválás, friss bank |

[Alapmigráció](https://github.com/lajkogabor1968/magyar-orosz/commit/fd4972f38ddb95c75ecde30cb9280af7d24b99e3); [kiegészítés](https://github.com/lajkogabor1968/magyar-orosz/commit/8605a35f984be8553afa93812052612c403c9b71). 14/14 tiszta függvényteszt: hét alap ponthatár, egyedi ponthatár, hibás ponthatár, hibás válasz zár és extra tiltás, JSON visszaolvasás, helyes válasz és extra nyitás, extra függetlenség, lezárt kör tiltása. Szintaxis sikeres. Nem DOM vagy böngészős teszt. A napi A1 szó- és mondatútvonal külön ellenőrizendő, valamint minden egyéb lecke és kulturális tudáspróba. A védett vizsga érintetlen. Nem teljes átvétel.

## Bibliai kalandtúra – 5. évfolyam (2026-12-02)

| Útvonal | Kötelező maximum | Állapot |
|---|---:|---|
| Normál | 20 | Forrásban ellenőrzött helyi értékelés, böngészős átvétel nyitott |
| BTMN | 15 | Ugyanaz, egyedi átvétel nyitott |
| SNI | 10 | Ugyanaz, egyedi átvétel nyitott |

[biblia-kaland-5.html javítás](https://github.com/lajkogabor1968/abece-kaland/commit/d6f96c20a1d0ef7deafaa888afa52e1144b1b8e3): javított válasz és próbálkozásszám mentése, extra rubrika legfeljebb 6 pont. 4/4 extra függvényteszt (többlet rubrikatétel, tiltott fázis, üres válasz, JSON visszaolvasás), inline JS szintaxis sikeres. A javítási UI és tényleges újratöltés, egyedi ponthatár, időigény, friss bank és három mód böngészős tesztje nyitott. Korábbi eredmények sessionStorage-ban; nem központi mentés. A régi munkamenetek hiányzó próbálkozásszáma nem rekonstruálható.
