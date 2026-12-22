# Digitális Tanulóműhely – játékminőségi napló
Szabvány: [JATEK-MINOSEGVEDJEGY.md](JATEK-MINOSEGVEDJEGY.md). Kódteszt nem jelent igazolt tanulói élményt.

## 2026-12-09
| Játék | Változtatás / commit | Ellenőrzés | Nyitott hiány |
|---|---|---|---|
| AngolApp 8 – Portal Rift | angolapp-8: 547f33c46eef21b72420f03c1e1b1961c04299b4 – stratégiai elágazások, eltérő átkelési helyek, karakterválasztás, egyéni segítségszint, változó feladatok, új példás javítóküldetések | 96 szimulált végigjátszás (3 mód × 4 játékosszám × 8 útvonal), eredeti pont megőrzése, mentés utáni folytatás | Külön eszközös szerverintegráció, tanári élő felület, késleltetett visszahívás, jóváhagyott hang, valódi böngésző/tablet és próbaóra. Nem minősített. |
| 5. nyelvtan – Betűrendvonat | 02d23fa254eebe9eb34a253e226614f468f2170f – rögzített pontmaximum, mentés, részállapot lezárása, oldalelhagyás, hibák követése, jóváhagyatlan magyar TTS megszüntetése | 6 szimulált végigjátszás (2 útvonal × 3 mód), hibás válasz és újrarajzolás után pont megőrzése | Változó feladatbank, több játékmenet, jóváhagyott hang lefedettsége, tényleges eszközteszt, próbaóra. Nem minősített. |

## További vizsgálati sor (nem ellenőrzöttként)
- Közös Kalandvilágok motor, Toldi (pályák, akció, stratégia), Betűsziget, Alanyradar, Mondatmentő.
- 5. évfolyam nyelvtan és irodalom összes külön játékoldala (betűkovács, hangtörvények, hanglabor, hangrendi birodalom, j-ly birodalom, helyesírás, könyvtári kincsvadászat, Biblia-kaland, mesegyár, szövegértés stb.).
- 6–8. évfolyam nyelvtan, irodalom, kapcsolt angol 7/8, Young Stars és más angoljátékok; OlvasásKaland, Magyar–orosz Tanműhely, Play Áruházba szánt változat.
- A portál teljes katalógusából és a kapcsolt repókból egészítsd ki ezt a listát. Minden játékot külön azonosíts, a tényleges teszt eredményét rögzítsd. Nincs automatikusan megadott minőségi százalék.

## 2026-12-09 – Portal Rift szobakódos hálózati változat
- Új közös világ `e8-2`, 30 Second Conditional/ismétlő feladat: `930e89ef757cdc2771d02eb833dcacc9ae4f3518`; közös indító `eb02066b084b439f24789cf1ec90e880ff7a3396`; Portal Rift kezdőmenü `angolapp-8:38670d670e18a2227531115319c64764146f74ff`.
- Szerver: a meglévő `kaland_room_v1` bankjához új világ hozzáadva, egyéb játékszabályok változatlanok. 30 kliens–szerver válasz és régi tudás jelző egyezése igazolt. 9 adatbázis-tesztszoba (3 mód × 2/3/4 játékos), belépés, 8 karakteres kód, egyéni sorszám, közös rajt, minden forduló, hibás válasz és ismételt beküldés pontvédelme sikeres; tesztszobák törölve.
- Hálózati mód a közös Kalandvilágok ötszektoros motorján működik, nem a helyi hárompályás játék szinkronizált másolata. Pontozása első válasz alapú, javítás külön. Nyitott: valós böngészős HTTP és külön tabletes próba, tényleges 45 perces teljesíthetőség, egyéni kilépőkártya, jóváhagyott hang. T2 részben igazolt; nem teljes minősítés.

### Portal Rift – közvetlen indítóoldal
- Felhasználói jelzés: a korábbi link nem megfelelő. A pontos ok a nyilvános oldal közvetlen elérésének hiányában nem bizonyított. Új dedikált, URL-paramétertől független indító: `portal-rift-team.html`, commit `026026c318c1fd2dc6bfb116025629cd0c9103d4`; közös motor explicit belépőbeállítása `a8d0bb07f6fcecec06692ddae753a0564bc364bd`; helyi játék linkje `angolapp-8:d1ea3f3c55932a68be9ece044e1e12b25c837a5a`. A dedikált oldal csak a célvilág adatbankját tölti be. Szimulált DOM és HTTP-válaszokkal 2, 3, 4 eszköz: szobakód látszik, csatlakozás és készre jelölés működik; a korábbi 9 adatbázisteszt változatlan. Valós böngészős HTTP és külön tabletes teszt továbbra is nyitott.

### 2026-12-09 – Portal Rift: közös rajt és egyéni lezárás
- A két külön böngészős próbán a szoba valós szerverrel létrejött. A próba két meglévő hibát mutatott: a Készen állok kattintás elveszhetett a szobaállapot-lekérdezés alatt, és a hálózati világ opcionális gyakorlóbankjának hiánya megakaszthatta a rajtot. Elkülönített készre jelölés, valamint visszaesés a meglévő kérdésbankra: `3563b5380846f882168be7c0f8cdd6605bd5cce0`.
- Saját készüléken, mind az öt szektor után nyíló háromtételes kilépőkártya, négy sorszám szerinti feladatsorral. A társakra itt nem kell várni. Írás vagy szóbeli bemutatás; külön 0–3 pont a [tanári részpontozás alapján](portal-rift-kilepokartya-tanari.md). Nem módosítja a játékpontot, a szöveg nem kerül a szerverre és nem mentjük tartósan. Egyéni mód és URL-választó változatlan.
- Két független Chrome-példány, 390 és 820 px, a hivatalos kezdőoldaltól, a módosított két fájl tesztváltozatával és az éles szobaszolgáltatással: szobanyitás, csatlakozás, közös rajt, 5–5 SNI szektor, 40 jó megoldás, két külön kártya, üres mező jelzése, írott válasz helyi megjelenése, változatlan játékeredmény. Közzététel után az éles JavaScript bájtra egyezett; az egész ellenőrzés megismételve, beavatkozás nélkül, két Chromium-példányban ugyanilyen eredménnyel. Fizikai tablet, 3–4 fő teljes útja, Normál/BTMN végigjátszás, tényleges 45 perc, hang és megfigyelt óra továbbra sincs igazolva; minősítés nincs.


### 2026-12-10 – Portal Rift: betöltési hiba utáni újraindítás
- Commit: `fb9eb2ed602ec851529588ff32ad3435cc72d40d` (`portal-rift-team.html`). Sikertelen szkriptbetöltéskor fókuszált, legalább 48 px magas újrapróbáló gomb jelenik meg; teljes dokumentumnavigációval, a `play` paraméter eltávolításával tér vissza a választóhoz, így nem inicializálja újra ugyanabban a dokumentumban a részlegesen betöltött motort. A szerver és pontozás változatlan.
- Ellenőrzés: main ágról visszaolvasott blob `00fef3022d8125d98caf27a6c3416ac8091b698b`; négy statikus ellenőrzés sikeres (gombkezelő, tiszta navigáció, nincs közvetlen újrainicializálás, fókusz). Nem futtatott böngészős regresszió; mindhárom mód és 2–4 játékos újratesztje nyitott.
- Tanulói nézőpont (előzetes): egyértelmű helyreállítási művelet. Szakértői nézőpont: T1 részben igazolt, nem lezárt; J4 részben igazolt. A korábbi tesztek történeti bizonyítékok, nem újraminősítés. Hang, fizikai tablet, teljes hálózati mátrix, 45 perces próbaóra és teljes katalógusleltár nyitott. Nem minősített.


### 2026-12-11 – Portal Rift: tartalék hibapanel
- Korábbi, main ágon visszaellenőrzött javítás: `7881c53522fcc5a2df2fef2b884571a9d060be3d`; aktuális blob `ae73f490350108607197f298c9cd8e9bd986617b`. Ha a motor eltávolította az eredeti állapotjelzőt, a catch ág új panelt és role=alert elemet hoz létre, majd fókuszálja az újrapróbáló gombot. A commit diffje és az aktuális forrás egyezik e tekintetben.
- Tanulói nézőpont (előzetes): helyreállítási lehetőség részleges betöltés után is. Szakértői nézőpont: J4/T1 részben igazolt; T2 korábbi részleges bizonyítékai változatlanok. Ez statikus ellenőrzés, nem futtatott regresszió. Új teljesített kapu nincs. Három mód és 1–4 játékos teljes tesztje, fizikai tablet, hang, 45 perces próbaóra és katalógusleltár nyitott. Nem minősített. Szerver és pontozás nem módosult ebben a körben.


### 2026-12-12 – Portal Rift: betöltési időkorlát
- Commit: `8fa8ccb737e581fdfc0c76e7bd7a97d7dd69f491`; main ágon ellenőrzött blob: `0cb234b0b27ad1328f5334a67343b6443e56792a`. Szkriptenként 12 másodperces időkorlát, egyszeri lezárás, időzítő és eseménykezelők törlése, hibás szkriptelem eltávolítása; a meglévő újrapróbáló felület változatlan.
- Négy statikus ellenőrzés sikeres: időkorlát, időzítő törlése, egyszeri lezárás, hibás elem eltávolítása. Nem böngészős regresszió; későn érkező szkript tényleges viselkedése és teljes hárommódú/játékosszám-mátrix nyitott.
- Tanulói nézőpont (előzetes): végtelen várakozás helyett helyreállítási lehetőség. Szakértői nézőpont: T1/J4 részben igazolt, új teljesített kapu nincs. A 12 másodperc mérnöki alapérték, fizikai tableten nem validált. Szerver, pontozás és adatkezelés nem változott. Hang, próbaóra, teljes katalógusleltár nyitott. Nem minősített.


## 2026-12-13 – Vakondvadászat, 5. osztály, 14. lecke
- Játék: `vakondvadaszat-5.html`; integráció a 14. lecke kezdőlapjára, könyvtári játékállomására és a helyesírási játékmenübe. Commitok: d1d8735f04442346ad1b76c1f76e897d36181326, ebd8317d6ac2329cfff4d8629c3c974fe5e9fd67, 1e1d6380d8cdaac040d4e25f248f2e09b6f54955.
- J1/J3/J4, P1/P2/P3/P6 részben igazolt: saját animált vakondgrafika, hat lyuk, 48 szópár, három mód (20/16/12 kör), javító kör, rögzített nevező, külön játékpont és bónusz, helyi mentés, billentyűzet, csökkentett mozgás, lezárás és export. J2: a műfaj egyszerű felismerésre épül; a döntés következménye a pont, a sorozat és a javítás. P4: egyéni játék, nem hitelesített jegy. P5: rövid kiegészítő órai játék. T2 nem alkalmazható: nem ígér többjátékos módot. T3 helyi eredmény, nincs központi beküldés. T4 hangeffektus, nincs narráció; vizuális és eszközpróba hátra van. T1 részben igazolt, V1 nem vizsgált.
- Ellenőrzés: JavaScript szintaxis; 159 automatizált állítás a tényleges játékkódból és közös értékelési modulból, szimulált DOM-mal: 75 véletlen feladatsor, eltérő lyukak, pontosan egy hibás szó, fix maximumok, 5 találat = 500 játékpont + 350 bónusz, javítás nem növeli az első próbás pontot; három lecke-/menühivatkozás visszaolvasva. Valós böngészős, tabletes, újratöltéses és tanulói próba nem történt; teljes minősítés nem adható.


### 2026-12-16 – Portal Rift: betöltési haladásjelzés
- Commit: `bd8e590ac534d1b40c383c19a4b151f0b5aee9a7`; visszaolvasott blob: `4264e3188ad69f3980fa5db9b8ef758209514890`. A hat egymás után betöltött szkript aktuális sorszáma megjelenik a meglévő role=status elemben. A 12 másodperces szkriptenkénti időkorlát és a tiszta navigációs újrapróbálás változatlan.
- Öt statikus ellenőrzés a módosítás előtt és öt visszaolvasásos ellenőrzés sikeres; nem futtatott böngészős teszt. Tanulói nézőpont: előzetesen érthetőbb várakozás. Szakértői nézőpont: J4/T1 részben igazolt, T2 korábbi részleges bizonyítékai változatlanok. Új teljesített kapu nincs. Késői szkript, három mód és 1–4 játékos teljes regressziója, fizikai tablet, hang, 45 perces próbaóra, tanári feladatbank és katalógusleltár nyitott. Szerver, pontozás és adatkezelés változatlan. Nem minősített.


### 2026-12-17 – Portal Rift: közös betöltési határidő
- Commit: `682ba246198e3824b61c3989141badb5ef76917c`; main ágon bájtpontosan visszaellenőrzött blob: `144e8d20c5870f217b9b4d5eda388a465a8be108`. A hat szkript közös 24 másodperces monoton határidőt kapott, az egyenkénti 12 másodperces maximum megmaradt. A 24 másodperc mérnöki alapérték, nem fizikai tableten validált. A meglévő hibakezelés és tiszta újrapróbálás változatlan.
- Öt statikus ellenőrzés sikeres (közös határidő, lejárat ellenőrzése, egyedi maximum, időzítő törlése, tiszta navigáció), a közzétett forrás pontosan egyezik. Nem futtatott böngészős regresszió. Tanulói nézőpont: előzetesen rövidebb elakadás; szakértői nézőpont: J4/T1 részben igazolt, T2 korábbi részleges bizonyítékai változatlanok. Új teljesített kapu nincs. Három mód és 1–4 játékos teljes regressziója, késői szkript, fizikai tablet, hang, 45 perces próbaóra, tanári feladatbank és katalógusleltár nyitott. Szerver, pontozás, adatkezelés változatlan. Nem minősített.


### 2026-12-18 – Játékgyár: narrátorhang és katalógusleltár kezdete
- Portal Rift indító blob `144e8d20c5870f217b9b4d5eda388a465a8be108` változatlan; késői szkriptvégrehajtás nem igazolt, nem módosítva.
- Játékgyár `jatekgyar.html`: a magyar böngészős TTS ellentétes volt a jóváhagyott narrátor szabályával. Commit `91a8cd6582706e8857fea4eb5c8acda7ac3b5d1a`, visszaolvasott blob `4ca55a6910a0a4ff903005e46c79c191a655fb1b`. Magyar hang helyett őszinte hiányjelzés, angol/orosz böngészős hang tartalékként megjelölve. Öt statikus visszaolvasásos ellenőrzés sikeres; nem futtatott hang- vagy böngészőteszt.
- Tanulói nézőpont (előzetes): egyértelmű hanghiány, de a felolvasást igénylő tanuló továbbra sem kap magyar hangot. Szakértői nézőpont: T4 részben igazolt, P6 nyitott (párosításnál a javított találat is teljes pontot ad; első próbás mérés elkülönítése hiányzik). Három mód, részállapot, fizikai tablet, feladatbank és próbaóra nyitott; nem minősített. Szerver, pontozás, adatkezelés változatlan.
- Portál index közvetlen hivatkozásai alapján a kapcsolt alkalmazások leltárának kezdete: angolapp-7, angolapp-8, english-adventure, idiom-adventure, betusziget, magyar-orosz, Játékgyár. Nem teljes katalógus; dinamikus tananyaglista és kapcsolt repók játékoldalai még feltárandók. Új teljesített kapu nincs.


### 2026-12-19 – Játékgyár: sikertelen helyi mentés
- Commit `dec5b529e0f1666050538c908be6bafc86f68834`, visszaolvasott blob `45f099087e18ef0655b1f42f8bba56fc8ee69726`, teljes forrás egyezik. Sikertelen tárolásnál a mentett előzmény nem változik, az eredményképernyő CSV-exportot ajánl; sikeres mentésnél a memóriabeli előzmény is a 200-as tárolási korláthoz igazodik.
- Hat izolált logikai modellteszt sikeres (siker/hiba × 0/1/200 előzmény); nem a teljes játék futtatása, nem böngészős regresszió. Tanulói nézőpont: látható mentési hiba; szakértői nézőpont: P6/T1 részben javított, nem igazolt teljes kapu. Pontozás, szerver és adatkezelési útvonal változatlan.
- Portal Rift indító blob változatlan `144e8d20c5870f217b9b4d5eda388a465a8be108`; késői szkript kockázata nyitott. J4/T1/T2 korábbi részleges bizonyítékai. Három mód, játékosszámok, részállapot, fizikai tablet, hang, feladatbank, katalógusleltár, próbaóra nyitott. Új teljesített kapu nincs; nem minősített.


### 2026-12-19 – Játékgyár: SNI memória saját tempóban
- Commit `cd1a974afad8b6089b609d13bf55e3b9a19a0a89`, visszaolvasott blob `676e3e4fa43afbead97620f1fd970f2a843b5329`. SNI hibás pár után kézi Tovább gomb, automatikus visszafordítás nélkül; Normál 850 ms és BTMN 1500 ms változatlan. Öt statikus visszaolvasási ellenőrzés: 5/5. Nem futtatott regresszió.
- Tanulói nézőpont: előzetesen saját tempójú megfigyelés; szakértői nézőpont: P2/J4 részben javított, új teljesített kapu nincs. Portal Rift indító változatlan, késői szkript nyitott. Pontozás, szerver, adatkezelés változatlan. Három mód tényleges játékpróbája, játékosszám-mátrix, fizikai tablet, hang, részállapot, tanári feladatbank, teljes leltár és próbaóra nyitott. Nem minősített.


### 2026-12-19 – Játékgyár: élő pontmaximum és teljesítési arány
- Commit `6187227553c309b94a1eafb3f613f0cab2fef82f`, visszaolvasott blob `2feb8e1f7d8b31dc850ea042faabfe3bba428f6d`, teljes forrás egyezik. A közös stats függvény most a rögzített maximumot, pontszázalékot és teljesítési arányt is mutatja. A pontozási szabály nem változott.
- 27 izolált képletmodell-ellenőrzés (3 mód × kvíz/memória/párosítás × 0/50/100%); nem tényleges játékkód-futtatás vagy böngészős regresszió. Tanulói nézőpont: előzetesen átláthatóbb haladás; szakértői nézőpont: P6/J4 részben javított, új teljesített kapu nincs. A javított párok pontozása és a hibás kvízválasz utáni továbbjutás nyitott.
- Portal Rift indító blob `144e8d20c5870f217b9b4d5eda388a465a8be108` változatlan; késői szkript kockázata nyitott. Három mód teljes játékpróbája, játékosszám-mátrix, részállapot, fizikai tablet, hang, tanári feladatbank, teljes leltár és próbaóra nyitott. Szerver és adatkezelés változatlan. Nem minősített.


### 2026-12-20 – Játékgyár: memóriahiba mindkét érintett párhoz
- Commit `501aae71cd739b6034f9343641aa9106b59fefac`, visszaolvasott blob `295a05fb0583b3134f3da3d3c9730ddb738b249d`, teljes forrás egyezik. Hibás párosításkor mindkét érintett kérdés bekerül a gyakorlási listába, ismételt hiba nem duplikálja a bejegyzést.
- 9 izolált logikai ellenőrzés sikeres: Normál/BTMN/SNI (6/4/3 pár), hibás pár, fordított ismétlés, új érintett pár. Nem teljes játékkód- vagy böngészőteszt. Tanulói nézőpont: mindkét bizonytalan pár gyakorolható; szakértői nézőpont: P3 részben javított, a memóriahiba nem bizonyít önmagában tudáshiányt. Pontozás változatlan, P4/P6 nyitott.
- Portal Rift indító blob `144e8d20c5870f217b9b4d5eda388a465a8be108` változatlan, késői szkript kockázata nyitott. Három mód teljes regressziója, játékosszám-mátrix, részállapot, hang, fizikai tablet, feladatbank, teljes leltár és próbaóra nyitott. Szerver és adatkezelési útvonal változatlan. Új teljesített kapu nincs; nem minősített.


### 2026-12-20 – Játékgyár: párosítás első próbás pontja
- Commit `506026294121179680a695e80e82d6293ae4ce98`, visszaolvasott blob `bbb6ae8085c2469d273edff47eb1c7898a78d1d8`, teljes forrás egyezik. A hibásan párosított kérdés későbbi helyes megoldása növeli a teljesítést, de nem az első próbás pontot; pozitív javítási visszajelzés.
- 9 izolált logikai modellteszt sikeres (Normál/BTMN/SNI, 6/4/3 pár × nulla/egy/minden pár hibás elsőre). Nem teljes játékkód- vagy böngészőteszt. P6 részben javított; P4 nyitott. Tanulói nézőpont: javítás sikerélménye; szakértői nézőpont: első próbás mérés elkülönítése. Memória pontozása változatlan.
- Portal Rift indító blob 144e8d20c5870f217b9b4d5eda388a465a8be108 változatlan; késői szkript kockázata nyitott. Három mód teljes regressziója, játékosszám-mátrix, részállapot, hang, tablet, feladatbank, teljes leltár és próbaóra nyitott. Szerver és adatkezelés változatlan. Új teljesített kapu nincs; nem minősített.


### 2026-12-20 – Játékgyár: önértékelés és memória eredményének pontosítása
- Commit `2e82884b29a2eed0ded5b57896337aeeb5748a4f`, visszaolvasott blob `84b963a3861bee9c6fee659f1d13d99ed3dd1f7f`, teljes forrás egyezik. Hibamentes kártyás önértékelésnél a lezárás kifejezetten jelzi, hogy nem önálló tudásmérés; memória esetén a megtalált párokat jelzi. Pontozás változatlan.
- Három üzenet statikus jelenlét-ellenőrzése mindhárom módra megismételve: 9/9, nem kilenc független funkcionális teszt. Tanulói nézőpont: pontosabb visszajelzés; szakértői nézőpont: P4/P6 részben javított, az önértékelés pontozási elkülönítése még hiányzik. Portal Rift indító blob `144e8d20c5870f217b9b4d5eda388a465a8be108` változatlan, késői szkript kockázata nyitott. Három mód és játékosszámok tényleges regressziója, részállapot, hang, tablet, feladatbank, teljes leltár és próbaóra nyitott. Szerver és adatkezelés változatlan. Új teljesített kapu nincs; nem minősített.


### 2026-12-21 – Játékgyár: memória első próbás pont
- Commit `7b5f1cde15770b5321c5a53a06bd237da74b12b2`, main ágon visszaolvasott blob `8bc66e059c366f5d6cf10a2aac1a5f9e17991c10`, módosított feltétel jelen van. Hibával érintett pár későbbi megtalálása teljesítés, de nem első próbás pont. Memória nem önálló tudásmérés.
- 9 izolált képletmodell-teszt sikeres (6/4/3 pár, 0/1/minden érintett pár); nem böngészős regresszió. Tanulói nézőpont: javított pár továbbra is teljesített. Szakértői nézőpont: P6 részleges, P4 nyitott. Portal Rift késői szkript kockázata változatlan; hárommódú és játékosszám-regresszió, részállapot, hang, tablet, leltár, feladatbank és próbaóra nyitott. Szerver változatlan. Új lezárt kapu nincs, nem minősített.


### 2026-12-21 – Játékgyár: önértékelés és memóriajáték külön értékelési kategóriában
- Kódcommit `caf07e005dc291ea4e9013e96a89476cb8af68d3`, main ágon bájtpontosan visszaellenőrzött blob `8d16df2c5770bfa4976246eabf85f86c9443c08e`. Szókártya: önbevallott tudott kártyák külön számlálója, nincs válaszpont/maximum/százalék; a „Még gyakorlom” lista és az újragyakorlás megmarad. Memória: a korábban javított első próbás pontlogika változatlan, a kijelzés és az export játékpontként azonosítja. A CSV-ben az önértékelés és a memória külön oszlopok; a régi flash/memory rekordokat exportkor külön kategóriába sorolja, a régi tárolt adatokat nem írja át; a válaszpont mezők fejléce egyértelműsítve. Nincs központi beküldés, szerver vagy személyes adatkezelési útvonal módosítása.
- Reprodukció: a nyilvános Pages oldalon élő Chrome-ban a korábbi változat még elérhető volt (a megfordított kártya után „Tudtam” 10/100 pontot és „Helyes! +10 pont” visszajelzést adott). A friss main változat Pages-közzétételét nem igazoltam. A helyi Chromium futtatható binárisa hiányzott (exit 127), ezért a friss változat böngészős regressziója nyitott.
- Megismételhető teszt: `tests/jatekgyar-score.test.cjs`, commit `572dbb5d7d45a7362f5c84e01a642f23b78fc0c5`, main ágról visszaolvasva egyezik. Node futtatás: a tényleges beágyazott játékszkript és kattintáskezelők, szimulált DOM/tároló/időzítő, rögzített véletlensorrend. A régi kód az első teszten elbukott; a közzétett kód 20/20 eseten átment (3 mód × [3 szókártyás teljes végigjátszás, kvíz, memória, nyitott párosítás] = 18; régi vegyes CSV és tárolási hiba = 2). Megosztott tanulói linket és tanári nézetet is tesztelt, megőrzött régirekord-adatok, hibás válasz, javítás, export; nem böngészős, fizikai eszközös vagy valódi próbaóra. Játékgyár egyéni játék, T2 külön játékosszámokra nem alkalmazható; Portal Rift T2 mátrixa továbbra is nyitott.
- Tanulói nézőpont: a saját haladás és a gyakorlókártyák láthatók, a javítás sikerélménye megmarad. Szakértői nézőpont: P4/P6 részben javított, a memória és az önbevallás nem téveszthető össze önálló tudásméréssel; a tényleges tudáspróba, új példás javítás, részállapotmentés, indokolt jegyjavaslatok és extra továbbra is nyitottak. J4/T4 fizikai tablet, hanganyag, tanári feladatbank és próbaóra nem igazolt. Új teljesített kapu nincs; nem minősített.
- Portal Rift indító blob `144e8d20c5870f217b9b4d5eda388a465a8be108` változatlan; késői szkript kockázata nyitott. A hat függőségi szkript main forrásának áttekintése megtörtént; a helyi böngészős próba a bináris hiánya miatt nem futott. Nem módosítva; teljes 3 mód × 1–4 játékos regresszió, katalógusleltár, fizikai tablet, 45 perces próbaóra és jóváhagyott hang továbbra is hiányzik. Következő: a Játékgyár megszakított órai munka részállapotmentése és helyes lezárása, a Portal Rift valós betöltési regressziója.

## 2026-12-21 – Játékgyár: magyarázó visszajelzés és valós kérdésszám; ünnepi navigáció
- Játék: https://lajkogabor1968.github.io/abece-kaland/digitalis-tanulomuhely/jatekgyar.html (ugyanitt közvetlen tanári kérdésbank). A válasz után és a hibás kérdések listájában opcionális, tanár által megadott magyarázat jelenik meg; a 10 angol és a 6 nyelvtani mintakérdés mindegyike kapott indoklást vagy példamondatot. Régi két- és többoszlopos bank formátuma megmarad. A kérdésszámot az aktuális bankhoz igazítjuk.
- P1/P3/J4: részben igazolt (a célzott kód- és regressziós próba sikeres; tetszőleges tanári bank magyarázatainak szakmai minősége nem automatikusan biztosított). P6: a pontozási logikát nem módosítottuk. T1: részben igazolt, teljes böngészős és újratöltési próba nem történt. V1: nem vizsgált.
- Az aktív, nyilvános Karácsonyi Kristálykaland a kezdőlapon, a 7–8. osztály lapjain és keresőben elérhető; a játék saját forrását nem módosítottuk (élő URL: https://karacsonyi-kristalykaland.lajkogabor1.chatgpt.site).
- Kód: 24b9157c9e63645aff7720f008e2a26b14aed12a és 497ed4901d009c4bee2e48415059a87f5734fcab. Regresszió: `node digitalis-tanulomuhely/verify-jatekgyar-feedback.mjs`, PASS friss GitHub-forrásból (magyarázat, alternatívák, TSV, kérdésszám, ünnepi keresés). A következő lépés: tényleges asztali/tabletes próbajáték és valós tanulói visszajelzés.


### 2026-12-21 – Portal Rift: ismételt indítóhívás védelme
- Commit `674f7750c3d0003925a56eff82339ef5cbddcb0e`, visszaolvasott blob `20652587abd62f0e3261823368dda1ce4bd524a8`. A letiltott indítógomb eseménykezelőjének közvetlen ismételt meghívása korábban új betöltést indíthatott; most korai visszatérés védi. A normál böngészős kattintást már korábban is védte a disabled állapot; nem igazolt tényleges tanulói hiba.
- Izolált futtatott ellenőrzés a tényleges módosított kezelő elejével: első hívás elindul és letilt, második visszatér (2 eset sikeres). Nem teljes betöltési vagy böngészős regresszió. Tanulói nézőpont: előzetesen változatlan kezelés; szakértői nézőpont: T1 részleges védelem. Új lezárt kapu nincs. Késői szkript, három mód, 1–4 játékos, fizikai tablet, hang, 45 perces próbaóra és teljes leltár nyitott. Szerver és pontozás változatlan; nem minősített.


### 2026-12-21 – Portal Rift: betöltési hiba akadálymentes jelzése
- Commit `42b675826715b8caec14695867e9c181d6570e6d`, visszaolvasott blob `6e58e75414a9cb74f6cdd0fc5d2bd89f13fa1184`. A meglévő role=status elem hibánál eddig nem kapott alert szerepet, csak az újonnan létrehozott tartalék elem. Most mindkét ágban alert szerep, a fókuszált újrapróbálás változatlan.
- Négy statikus ellenőrzés sikeres: meglévő és tartalék elem alert szerepe, fókusz megőrzése, kizárólag célzott módosítás; main forrás egyezik. Nem futtatott böngészős vagy képernyőolvasós teszt. Tanulói nézőpont: előzetesen egyértelműbb hibajelzés segítő technológiával; szakértői nézőpont: J4/T1 részben javított, új lezárt kapu nincs. Késői szkript, három mód és 1–4 játékos regressziója, fizikai tablet, hang, 45 perces próbaóra és teljes leltár nyitott. Szerver, pontozás és adatkezelés változatlan; nem minősített. A nyilvános keresés nem adott találatot, Pages telepítés nem igazolt.


### 2026-12-22 – Közös játékfelület: Toldi SNI érintőgombok
- Commit `e0e82e81835a997246530b4a6e34ac37f4a6bc3a`, visszaolvasott blob `429a34e90feff099a54e6b2cca4eb00a7a735819`. Célzott CSS: stratégiai, akció- és elsődleges gombok SNI minimuma 56 CSS-pixel; normál és BTMN változatlan.
- A közzétett forrásból egyszerűsített CSS-specificitási ellenőrzés: 9/9 (3 mód × 3 gombtípus). Nem böngészős computed-style vagy játékpróba. Tanulói nézőpont: nagyobb érintési cél; szakértői nézőpont: J4/P2 részleges, új lezárt kapu nincs. Portal Rift késői szkript kockázata nyitott; teljes játékosszám-mátrix, fizikai tablet, hang, 45 perces próbaóra, mentés, feladatbank és leltár nyitott. Szerver, pontozás, adatkezelés változatlan. Nem minősített.
