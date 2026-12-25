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

## 2026-12-09 – központi katalógus útvonal-leltár

Forrás: `index.html`, blob `6cf5b66dbace835b6a923238cab0ec084519a9a7`. Ez útvonal-leltár, nem feladatszintű átvétel. A dinamikus almenük további feltárása szükséges.

| Tantárgy | Évfolyam | Útvonal | Állapot |
|---|---|---|---|
| Angol nyelv | Young Stars · 1–4. kötet | Young Stars 1–4 — `abece-kaland/digitalis-tanulomuhely/young-stars.html` | Egyedi átvétel nyitott |
| Angol nyelv | Young Stars · 1–4. kötet | Young Stars · Szójátékok és színezők — `abece-kaland/digitalis-tanulomuhely/young-stars.html?mod=szavak` | Egyedi átvétel nyitott |
| Angol nyelv | 5. osztály | AngolApp 5 | Nincs link |
| Angol nyelv | 6. osztály | AngolApp 6 | Nincs link |
| Angol nyelv | 7. osztály | AngolApp 7. oszt. — `angolapp-7/` | Egyedi átvétel nyitott |
| Angol nyelv | 8. osztály | AngolApp 8. oszt. — `angolapp-8/` | Egyedi átvétel nyitott |
| Angol nyelv | Több évfolyam · felnőttek | English Adventure — `english-adventure/` | Egyedi átvétel nyitott |
| Angol nyelv | Több évfolyam · felnőttek | Idiom Adventure — `idiom-adventure/` | Egyedi átvétel nyitott |
| Angol nyelv | Everyday English · Felnőttek | 01 · Speak naturally — `abece-kaland/digitalis-tanulomuhely/real-life-english.html` | Egyedi átvétel nyitott |
| Magyar nyelvtan | 5. osztály | Tankönyvi leckék és ajánlott játékok — `abece-kaland/digitalis-tanulomuhely/nyelvtan-5-72-ora.html` | Egyedi átvétel nyitott |
| Magyar nyelvtan | 5. osztály | NyelvtanKaland 5 – teljes tanéves tanulási út — `abece-kaland/digitalis-tanulomuhely/nyelvtankaland-5.html` | Egyedi átvétel nyitott |
| Magyar nyelvtan | 5. osztály | Szócska és a hat jelvény — `abece-kaland/digitalis-tanulomuhely/szocska-hat-jelveny-5.html` | Egyedi átvétel nyitott |
| Magyar nyelvtan | 5. osztály | Szövegértés – 5. osztály — `abece-kaland/digitalis-tanulomuhely/szovegertes-5.html` | Egyedi átvétel nyitott |
| Magyar nyelvtan | 5. osztály | Betűsziget — `abece-kaland/betusziget/?osztaly=5` | Egyedi átvétel nyitott |
| Magyar nyelvtan | 5. osztály | Ábécé-kaland — `abece-kaland/` | Egyedi átvétel nyitott |
| Magyar nyelvtan | 5. osztály | Bábel tornya — `babel-tornya-jatek/` | Egyedi átvétel nyitott |
| Magyar nyelvtan | 5. osztály | A kiejtés szerinti írásmód — `https://drive.google.com/file/d/1kb2qmDW4frRTJ8r9jYzWJwbu55y-3SeV/view?usp=drivesdk` | Külső dokumentum; nem motor |
| Magyar nyelvtan | 5. osztály | A magyar ábécé — `https://drive.google.com/file/d/1GBRZCYsDkxB8LD3S07HFwrdVVkWLY-1F/view?usp=drivesdk` | Külső dokumentum; nem motor |
| Magyar nyelvtan | 6. osztály | Névmentő expedíció – A főnév: köznév és tulajdonnév — `abece-kaland/digitalis-tanulomuhely/nyelvtankaland-6.html` | Egyedi átvétel nyitott |
| Magyar nyelvtan | 6. osztály | Az igekötők – rövid lecke — `abece-kaland/digitalis-tanulomuhely/rovid-leckek.html?lecke=igekotok` | Egyedi átvétel nyitott |
| Magyar nyelvtan | 6. osztály | Betűsziget — `abece-kaland/betusziget/?osztaly=6` | Egyedi átvétel nyitott |
| Magyar nyelvtan | 6. osztály | Az igekötők — `https://drive.google.com/file/d/1HTfRgCUf9YCIBz_LRNquilcXI10NiCs-/view?usp=drivesdk` | Külső dokumentum; nem motor |
| Magyar nyelvtan | 7. osztály | Nyelvi Mátrix – 7. osztály — `abece-kaland/digitalis-tanulomuhely/nyelvtankaland-7.html` | Egyedi átvétel nyitott |
| Magyar nyelvtan | 7. osztály | Interaktív nyelvtani feladatlapok — `abece-kaland/digitalis-tanulomuhely/nyelvtan-munkafuzet-7.html` | Egyedi átvétel nyitott |
| Magyar nyelvtan | 7. osztály | Az állítmány — `abece-kaland/digitalis-tanulomuhely/rovid-leckek.html?lecke=allitmany` | Egyedi átvétel nyitott |
| Magyar nyelvtan | 7. osztály | Betűsziget — `abece-kaland/betusziget/?osztaly=7` | Egyedi átvétel nyitott |
| Magyar nyelvtan | 7. osztály | Az egyszerű mondat szerkezete — `https://drive.google.com/file/d/1j1cn8_Qep_kSQmqhE0C3hguY8diE4il5/view?usp=drivesdk` | Külső dokumentum; nem motor |
| Magyar nyelvtan | 8. osztály | Mondatmentő állomás – Az összetett mondat és a tagmondathatár — `abece-kaland/digitalis-tanulomuhely/nyelvtankaland-8.html` | Egyedi átvétel nyitott |
| Magyar nyelvtan | 8. osztály | Betűsziget — `abece-kaland/betusziget/?osztaly=8` | Egyedi átvétel nyitott |
| Magyar irodalom | 5. osztály | (B)irodalom — `abece-kaland/digitalis-tanulomuhely/irodalomkaland-5.html` | Egyedi átvétel nyitott |
| Magyar irodalom | 5. osztály | Bibliai kalandtúra – Ószövetség és Újszövetség — `abece-kaland/digitalis-tanulomuhely/biblia-kaland-5.html` | Egyedi átvétel nyitott |
| Magyar irodalom | 5. osztály | A csodaszarvas mondája – rövid lecke — `abece-kaland/digitalis-tanulomuhely/rovid-leckek.html?lecke=csodaszarvas` | Egyedi átvétel nyitott |
| Magyar irodalom | 5. osztály | Daidalosz és Ikarosz – rövid lecke — `abece-kaland/digitalis-tanulomuhely/rovid-leckek.html?lecke=daidalosz` | Egyedi átvétel nyitott |
| Magyar irodalom | 5. osztály | A népmese — `abece-kaland/digitalis-tanulomuhely/rovid-leckek.html?lecke=nepmese` | Egyedi átvétel nyitott |
| Magyar irodalom | 5. osztály | A vízözön története — `abece-kaland/digitalis-tanulomuhely/rovid-leckek.html?lecke=vizozon` | Egyedi átvétel nyitott |
| Magyar irodalom | 5. osztály | Daidalosz és Ikarosz — `https://drive.google.com/file/d/1DEjguxfS5wo8MhIpznsrt-UvdsMt-rFQ/view?usp=drivesdk` | Külső dokumentum; nem motor |
| Magyar irodalom | 5. osztály | Mondák – A csodaszarvas — `https://drive.google.com/file/d/1V5NBdwLTPWUVshfWb8OjlKO3Isp_G-uG/view?usp=drivesdk` | Külső dokumentum; nem motor |
| Magyar irodalom | 6. osztály | Toldi – A király vitéze — `abece-kaland/digitalis-tanulomuhely/kaland-vilagok.html?app=l6&world=l6-toldi` | Egyedi átvétel nyitott |
| Magyar irodalom | 6. osztály | A nádas nyomában – Toldi, Negyedik ének — `abece-kaland/digitalis-tanulomuhely/irodalomkaland-6.html` | Egyedi átvétel nyitott |
| Magyar irodalom | 6. osztály | Toldi – első ének — `abece-kaland/digitalis-tanulomuhely/rovid-leckek.html?lecke=toldi` | Egyedi átvétel nyitott |
| Magyar irodalom | 7. osztály | (B)irodalom 7. — `abece-kaland/digitalis-tanulomuhely/irodalomkaland-7.html` | Egyedi átvétel nyitott |
| Magyar irodalom | 7. osztály | Szent Péter esernyője – A vörös esernyő rejtélye — `abece-kaland/digitalis-tanulomuhely/irodalomkaland-7.html#esernyo` | Egyedi átvétel nyitott |
| Magyar irodalom | 7. osztály | Kuruc küldetés – A szabadság hangjai — `abece-kaland/digitalis-tanulomuhely/kuruc-kuldetes.html` | Egyedi átvétel nyitott |
| Magyar irodalom | 7. osztály | Janus Pannonius — `abece-kaland/digitalis-tanulomuhely/rovid-leckek.html?lecke=janus` | Egyedi átvétel nyitott |
| Magyar irodalom | 7. osztály | Irodalmi kaland — `english-adventure/irodalom7/` | Egyedi átvétel nyitott |
| Magyar irodalom | 7. osztály | Zrínyi Miklós és a barokk — `https://drive.google.com/file/d/1sf3tmd4dcvzN6ZvZJjfUJNE50mMMbGMJ/view?usp=drivesdk` | Külső dokumentum; nem motor |
| Magyar irodalom | 8. osztály | Költői képek nyomában — `abece-kaland/digitalis-tanulomuhely/irodalomkaland-8.html` | Egyedi átvétel nyitott |
| Magyar irodalom | Kiegészítő irodalmi játékok | Tintalabor — `abece-kaland/kosztolanyi-tintalabor/` | Egyedi átvétel nyitott |
| Magyar irodalom | Kiegészítő irodalmi játékok | Meseország négy őrzője — `meseorszag/` | Egyedi átvétel nyitott |
| Magyar mint idegen nyelv · Венгерский язык | Teljes tanfolyam · Весь курс | Magyar–orosz Tanműhely — `magyar-orosz/` | Egyedi átvétel nyitott |
| Magyar mint idegen nyelv · Венгерский язык | A1 nyelvi szint | A1 · Napi küldetés — `magyar-orosz/a1-mission.html` | Egyedi átvétel nyitott |
| Magyar mint idegen nyelv · Венгерский язык | A1 nyelvi szint | A1 · Gyakorlás leckénként — `magyar-orosz/a1-lesson-practice.html` | Egyedi átvétel nyitott |
| Magyar mint idegen nyelv · Венгерский язык | A1 nyelvi szint | A1 · Венгерский язык — `magyar-orosz/?level=A1` | Egyedi átvétel nyitott |
| Magyar mint idegen nyelv · Венгерский язык | A2 nyelvi szint | A2 · Венгерский язык — `magyar-orosz/?level=A2` | Egyedi átvétel nyitott |
| Magyar mint idegen nyelv · Венгерский язык | B1 nyelvi szint | B1 · Венгерский язык — `magyar-orosz/?level=B1` | Egyedi átvétel nyitott |
| Magyar mint idegen nyelv · Венгерский язык | B2 nyelvi szint | B2 · Венгерский язык — `magyar-orosz/?level=B2` | Egyedi átvétel nyitott |
| Magyar mint idegen nyelv · Венгерский язык | Kulturális ismeretek · Культура | Magyar kulturális ismeretek — `magyar-kulturalis-ismeretek/` | Egyedi átvétel nyitott |
| Magyar mint idegen nyelv · Венгерский язык | Kiegészítő anyagok | A Túró Rudi története — `https://drive.google.com/file/d/14q8s9w6HoaRBlNPNBU_ee9h6hkwSYQnA/view?usp=drivesdk` | Külső dokumentum; nem motor |

További dinamikus útvonalak: OlvasásKaland 5–8, Mondatmentő 5, A2/B1 helyzetgyakorló, Mai tanórám. A külső repók között a korábbi listán túl Bábel tornya, Meseország és magyar-kulturalis-ismeretek is szerepel. Ebben a lépésben nem történt futtatási teszt vagy motorjavítás.


## 2026-12-18 – Rövid leckék, részleges migráció

[Commit](https://github.com/lajkogabor1968/abece-kaland/commit/462f3b1e43eaa2495281308745533e82fdd56257). A közös motorban rögzített 6 pontos maximum, elsőre 2, javítva 1, megoldatlan 0 pont; helyi próbálkozás- és megoldásmentés, közös jegyindoklás. Forrás-visszaolvasási ellenőrzés: 4/4; nem futtatási teszt.

| Lecke | Állapot |
|---|---|
| vizozon | Részleges; egyedi böngészős átvétel nyitott |
| nepmese | Részleges; egyedi böngészős átvétel nyitott |
| simple-past | Részleges; egyedi böngészős átvétel nyitott |
| igekotok | Részleges; egyedi böngészős átvétel nyitott |
| daidalosz | Részleges; egyedi böngészős átvétel nyitott |
| csodaszarvas | Részleges; egyedi böngészős átvétel nyitott |
| toldi | Részleges; egyedi böngészős átvétel nyitott |
| janus | Részleges; egyedi böngészős átvétel nyitott |

Az állítmány átirányítása változatlan. Nyitott: differenciált útvonal, oldalelhagyás, extra, friss bank, sorrendi mastery-zár, újratöltési és ponthatár-futtatási teszt. Nem teljes átvétel.

## 2026-12-18 – Rövid leckék: sorrendi zár és oldalelhagyás

[Commit](https://github.com/lajkogabor1968/abece-kaland/commit/c90b03913fb7e9328a746952f2005073c6b35b86). A fenti nyolc lecke közös motorja a következő megoldatlan kérdésre korlátozza a válaszadást; legalább 3 másodperces rejtett időszakot helyben számlál és megjelenít. Forrás-visszaolvasás: 5/5 ellenőrzés. Nem böngészős teszt; a tényleges újratöltés, oldalelhagyás és zár UI-átvétele nyitott. Differenciálás, extra, friss bank és archiválás továbbra is nyitott mind a nyolc leckénél. Védett vizsga érintetlen.

## 2026-12-19 – Rövid leckék: választható differenciálás

[Commit](https://github.com/lajkogabor1968/abece-kaland/commit/0a1a56b2cd26a4cf35c0add31d40af7e77c68466). Mind a nyolc fenti rövid lecke: normál 6 pont, BTMN 6 pont vázlatsegítséggel, SNI 4 pont kétválaszos feladatokkal. A tanári skálák mód szerint érvényesülnek, külön helyi munkamenetekkel; a normál korábbi mentése megmarad. Forrás-visszaolvasás: 5/5. Nem futtatási teszt. Nyitott: egyedi hárommódú böngészős teszt, részpont és újratöltés, extra, friss bank, archiválás, BTMN segítség pedagógiai finomítása. Nem teljes átvétel.

## 2026-12-19 – Rövid leckék: elkülönített alkalmazási extra

[Commit](https://github.com/lajkogabor1968/abece-kaland/commit/62a5a5722c5cf44a93fde043ad614f7caecc6193). Mind a nyolc fenti lecke saját alkalmazási/következtetési kérdést kapott. Az extra az alap befejezése és 71% után nyílik, 0/1/2 ponttal, külön helyi mentéssel; az alapjegy változatlan. A 71%-os nyitási küszöb fejlesztői választás, tanári jóváhagyásra vár. JavaScript szintaxis-ellenőrzés sikeres, forrás-visszaolvasás 4/4. A 0/1/2 pontszabály izolált ellenőrzése sikeres, nem integrációs teszt. Mind a nyolc lecke egyedi hárommódú böngészős átvétele, változó bankja, archiválása, BTMN segítségének finomítása és az extra nehézségének pedagógiai ellenőrzése nyitott. Védett vizsga érintetlen. Nem teljes átvétel.


## 2026-12-19 – Mondatvadászok, részleges értékelési migráció

[Commit](https://github.com/lajkogabor1968/abece-kaland/commit/eb1274fcb8201ca4c248c74da77db603e0b998fb). Élő helyi pont/max, százalék, teljesítési arány, mód szerinti jegyindoklás és következő küszöb. A meglévő elsőre helyes 1, javított 0 pontos szabály előre közölve. A meglévő helyes válasz utáni zár és véletlen bank megmaradt.

| Küldetés | Normál / BTMN / SNI maximum | Állapot |
|---|---|---|
| Állítmány | 12 / 8 / 6 | Részleges |
| Alany | 12 / 8 / 6 | Részleges |
| Tárgy | 12 / 8 / 6 | Részleges |
| Mindhárom | 36 / 24 / 18 | Részleges |

24/24 izolált ponthatárteszt (mindhárom skála minden határa és közvetlenül alatta); inline JS fordítási szintaxis sikeres. Nem böngészős teszt. Nyitott: részállapot és archívum, oldalelhagyás, külön extra, részleges lezárás, javító kör eredeti eredménytől való elkülönítése, bankfrissesség és valamennyi küldetés böngészős átvétele. A védett vizsgák érintetlenek.

## 2026-12-19 – Mondatvadászok: helyi oldalelhagyás

[Commit](https://github.com/lajkogabor1968/abece-kaland/commit/bc785b423f2b7d022be86dcd3522803572781d5d). Mind a négy küldetés közös motorja a legalább 3000 ms rejtett időszakokat számolja, visszatéréskor összesíti az időt, a pontozást nem módosítja. Három izolált, az algoritmust reprodukáló teszteset sikeres: 2999 ms kizárása, 3000 ms és ismételt események, két külön elhagyás. Forrás-visszaolvasás sikeres. Nem böngészős teszt. A számláló újratöltési megőrzése, részállapot, archívum, extra, részleges lezárás, javító kör elkülönítése és küldetésenkénti átvétel nyitott. Nem teljes migráció; védett vizsga érintetlen.

## 2026-12-20 – Mondatvadászok: friss mondatok és állapotellenőrzés

[Commit](https://github.com/lajkogabor1968/abece-kaland/commit/8973927527d22837ad1a8cd4a002039148635f42). A közös motor ismétléskor előnyben részesíti az előző körben nem szereplő mondatokat, üres javítókört nem indít. 18 mondatos bankból normál módban legalább 6, BTMN és SNI módban minden mondat új lehet az előző körhöz képest. 3/3 izolált algoritmusteszt sikeres (12/8/6 mondat, egyediség, új példák száma); nem böngészős teszt.

| Küldetés | Normál / BTMN / SNI maximum | Átvétel |
|---|---|---|
| Állítmány | 12 / 8 / 6 | Részleges |
| Alany | 12 / 8 / 6 | Részleges |
| Tárgy | 12 / 8 / 6 | Részleges |
| Mindhárom | 36 / 24 / 18 | Részleges |

A friss forrásban megtalálható a helyi részállapot, lezárás, archívum, külön extra és oldalelhagyás mentése. Nyitott: hárommódú böngészős átvétel minden küldetésnél, újratöltés és javítási zár, extra elkülönítése, élő link igazolása, normál bank további bővítése. A központ menüje újra beolvasva; a többi útvonal átvétele nem igazolt. Védett vizsga érintetlen.

## 2026-12-21 – Mondatvadászok: válaszesemény-védelem

[Commit](https://github.com/lajkogabor1968/abece-kaland/commit/6bd74a334ec6b83c50364d6b310a0d14a1b4eb2f). A közös válaszkezelő inaktív, lezárt vagy rejtett munkamenetben nem módosít pontot; a korábbi zár, szünet és letiltott célpont védelme megmaradt. 64/64 izolált logikai kombináció ellenőrzése sikeres, a commit utáni forrás visszaolvasva. Nem böngészős teszt.

| Küldetés | Normál / BTMN / SNI maximum | Átvétel |
|---|---|---|
| Állítmány | 12 / 8 / 6 | Részleges |
| Alany | 12 / 8 / 6 | Részleges |
| Tárgy | 12 / 8 / 6 | Részleges |
| Mindhárom | 36 / 24 / 18 | Részleges |

Nyitott: mind a 12 küldetés/mód kombináció böngészős átvétele, mentés, részpont, extra és élő link igazolása. A központ menüje újra beolvasva. Védett vizsga érintetlen. A nyilvános keresés nem adott találatot; nem igazolja az élő verziót.


## 2026-12-22 – Mondatvadászok: inaktív időmérés védelme

[Commit](https://github.com/lajkogabor1968/abece-kaland/commit/da4fa4e7639fb888bf3b1aa50a4135993ed81f37). Rejtett, lezárt vagy inaktív állapotban a számláló nem von le időt; szünetben nincs továbblépés. 32/32 izolált logikai kombináció sikeres (a feltétel reprodukciója), két forrás-visszaolvasási ellenőrzés sikeres. Nem böngészős teszt. Állítmány, alany, tárgy, mindhárom küldetés: mindhárom mód részleges; a 12 kombináció integrációs átvétele nyitott. A védett vizsga érintetlen. A nyilvános keresés nem igazolta az élő verziót.


## 2026-12-24 – Mondatvadászok: javító kör jelölése és százalékkijelzés

[Commit](https://github.com/lajkogabor1968/abece-kaland/commit/7c279365f8aef17add931765b17e61a80d59e62f). A javító kör helyi eredménye egyértelműen elkülönül az eredeti órai jegytől; a százalék kijelzése lefelé csonkolt két tizedesre, a jegy továbbra is kerekítetlen értékből számolódik. 24/24 reprodukált ponthatár- és kijelzési kombináció sikeres; két forrás-visszaolvasási ellenőrzés sikeres. Nem böngészős teszt. Állítmány, alany, tárgy, mindhárom: 12 mód/küldetés kombináció továbbra is részleges; újratöltés, zár, extra, archiválás és élő link integrációs átvétele nyitott. A központ menüje és szabványa újra beolvasva. Védett vizsga érintetlen.


## 2026-12-25 – Mondatvadászok: mondatbank bővítése

[Commit](https://github.com/lajkogabor1968/abece-kaland/commit/69d1c31cb0db30804099f99422622be94aae899b). 24 helyett 30 egyedi mondat, hat új példa; a célindexek tartományellenőrzése és az egyediség sikeres. A visszaolvasott bankon 3/3 kapacitásellenőrzés sikeres: 12, 8, 6 mondatos kör után rendelkezésre áll teljesen eltérő következő kör. Nem böngészős teszt. Állítmány, alany, tárgy, mindhárom: 12 kombináció részleges; integrációs átvétel, újratöltés, extra, élő link nyitott. Védett vizsga érintetlen. A központ menüje és szabványa beolvasva.


## 2026-12-25 – Mondatvadászok: billentyűzetes eseményvédelem

[Commit](https://github.com/lajkogabor1968/abece-kaland/commit/25a537331225f429c7ed5ab9724196a890f72378). A billentyűzetes vezérlés inaktív, lezárt, rejtett, szüneteltetett, zárolt állapotban és ismétlődő billentyűeseménynél tiltott. A commit után visszaolvasott tényleges feltétel 256/256 izolált kombinációtesztje sikeres. Nem böngészős teszt. Állítmány, alany, tárgy, mindhárom: 12 mód/küldetés kombináció részleges; újratöltés, részpont, extra és élő integrációs átvétel nyitott. Védett vizsga érintetlen. A központ menüje és szabványa újra beolvasva.
