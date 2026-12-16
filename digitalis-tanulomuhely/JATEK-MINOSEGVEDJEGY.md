# Digitális Tanulóműhely – játékminőségi követelmények
Hatály: minden jelenlegi és új játék, tantárgy, évfolyam, kapcsolt repozitórium és mobilalkalmazás. A Digitális Tanulóműhely név minőségi vállalás, nem jogilag bejegyzett vagy külső szervezet által tanúsított védjegy. A minősítés bizonyítékon alapul, nem önkényes százalék.

## Két független nézőpont
1. Korosztályi játékos: érthető az első 60 másodperc? Valódi döntéseim vannak? Érdemes felfedeznem? Nem ugyanazt ismétlem más háttér előtt? A kezelőszervek jól működnek? A tanulás a játékmenet része, nem megszakító teszt?
2. Szigorú pedagógiai szakértő: mit tud a tanuló a végén önállóan? A szabály, szókincs és feladat pontos? Mindenki aktív? A differenciálás tényleges? Belefér az órába? Az eredmény megbízható és adatvédelmi szempontból megfelelő?

## Kötelező minőségi kapuk
Minden kapu státusza: igazolt / részben igazolt / hibás / nem vizsgált / indokoltan nem alkalmazható. Minden státuszhoz konkrét bizonyíték. Kritikus hiba mellett nincs minősített kiadás.
| Kapu | Elfogadási feltétel |
|---|---|
| J1 Játékélmény | Korosztályhoz illeszkedő grafika és cél; az irányítás közvetlen, a várakozás nem felesleges. |
| J2 Döntés és következmény | Ahol a műfaj lehetővé teszi, legalább két érdemi stratégia, eltérő következményekkel; a nyelvi/tantárgyi tudás ténylegesen működtet játékmechanikát. |
| J3 Változatosság | Eltérő játékmenetek, új feladatpéldák ismétléskor; a jutalom nem azonos a jeggyel. |
| J4 Irányítás | Érintés és billentyűzet, egyértelmű fő művelet, látható haladás, csökkentett mozgás támogatása; akadálymentes alternatíva. |
| P1 Tanulási cél | Rövid, pontos, életkori tananyag, előfeltételek, gyakorlás és önálló alkalmazás. |
| P2 Differenciálás | Normál, BTMN, SNI; egyéni támasz, fokozatos nehezítés, ismétlés; ne csak a válaszlehetőségek számát csökkentsük. |
| P3 Adaptivitás | Hibafajták rögzítése, új példán végzett javítás, eredeti pont megőrzése; késleltetett visszahívás ahol indokolt. |
| P4 Egyéni bizonyíték | Minden tanuló saját feladatot és önálló lezárást kap; csapatpont nem egyéni jegy; szabad szöveghez rubrika. |
| P5 Órai keret | Kijelölt útvonal 45 perc alatt reálisan teljesíthető a célcsoportban; extra elkülönül. |
| P6 Értékelés | ORAI-ERTEKELES-SZABVANY.md: rögzített nevező, első próba és javítás elkülönítése, mentés, lezárás, helyi adatvédelem. |
| T1 Stabilitás | Minden pálya elérhető, nincs zsákutca; frissítés, hibás válasz, újratöltés, lezárás tesztelve. |
| T2 Többjátékos | A meghirdetett mód ténylegesen működik; külön eszköz esetén valós hálózati próba, szerveroldali jogosultság és egyéni eredmény. A szinkronizálás hiánya nem álcázható. |
| T3 Tanári ellenőrzés | Helyi eredmény a próbaüzemben; valós idejű központi megfigyelés csak működő, jogosultságvédett és tesztelt kapcsolat esetén. |
| T4 Hang és felület | PEDAGOGIAI-ARCULATI-SZABVANY.md, jóváhagyott hangok vagy őszintén jelzett tartalék, olvasható felület, tabletes és asztali próba. |
| V1 Megfigyelt használat | Valódi célkorosztályú tanulókkal próbaóra, tanulói visszajelzés, idő és önálló tudásmérés. Nem helyettesíti a kódteszt vagy egy elképzelt tanuló véleménye. |

## Munkamenet
- Katalógus és kapcsolt alkalmazások leltára; az azonos motorhoz tartozó játékokat együtt vizsgáld, de tartalmukat külön is.
- Előbb a működést akadályozó és pedagógiailag hibás elemeket javítsd, utána a játékélményt.
- Friss GitHub SHA-val, kis ellenőrizhető változtatással dolgozz, ne írj felül párhuzamos fejlesztést. Azonos tananyagot ne duplikálj.
- Minden futásban tényleges kódjavítás és regressziós teszt, ha van igazolt javítandó hiba. Ne nevezd befejezettnek a pusztán leírt tervet.
- Dokumentáld a játékot, a kapukat, a commitot, a tesztet, a megmaradt hiányt és a következő lépést a JATEK-MINOSEG-NAPLO.md-ben. A már igazolt kapukat változtatás után ellenőrizd újra.
- A 100%-os állapot csak minden alkalmazható kapu igazolása esetén használható belső minősítésként, és akkor is csak az ellenőrzött verzióra. Külön jelezd a valós tanulói próba hiányát.

## Tanári feladatbank – kötelező áttekinthetőség
- Minden új vagy átdolgozott tananyagjátékhoz legyen külön, közvetlenül elérhető tanári feladatbank. Az összes ténylegesen kiosztható kérdés, feladatutasítás, válaszlehetőség, helyes megoldás, súgó, pontérték, részpontszabály, differenciált változat és extra feladat legyen ellenőrizhető, azonosítóval és témakörrel.
- A tanári nézet ugyanabból a tényleges feladatforrásból épüljön, mint a játék; véletlen generálásnál a sablonokat, generálási szabályokat és példákat is mutassa. Ne legyen eltérő, kézzel fenntartott másolat.
- A tanár tudjon feladatonként javítási javaslatot rögzíteni, lehetőleg szerkeszteni. A helyi javaslat nem közzétett módosítás; a mentés és közzététel állapotát egyértelműen jelezni kell. A védett dolgozatok megoldókulcsai csak jogosultságvédett tanári nézetben lehetnek elérhetők.
- A fejlesztési beszámoló minden új játéknál tartalmazza a játék linkje mellett a teljes tanári feladatbank linkjét is; ha hiányzik vagy nem ellenőrzött, azt egyértelműen jelezd.

## Sikerélmény és optimális kihívás
- A játék a tanulást szolgálja: a kihívás legyen elérhető, de ne legyen automatikus vagy túl könnyű. A segítség fokozatos: önálló kísérlet, rövid támpont, konkrét példa, majd újrapróbálás. A javított megoldás is játékbeli siker, az első próbálkozás mérését külön őrizzük meg.
- SNI útvonalnál külön ellenőrzendő egy kilencéves, enyhe értelmi fogyatékossággal élő tanuló feltételezett olvasási, emlékezeti és feladatértési terhelése. Egyéni szükségletek eltérnek; a virtuális bejárás nem valódi tanulói teszt. Rövid utasítások, kisebb lépések, jól látható célok, önkéntes felolvasás és életkorhoz méltó vizuális világ szükséges.
- Minden útvonalon legyen érdemi döntés, látható előrehaladás, változatos játékmechanika és pozitív, konkrét visszajelzés. A grafikai megoldások szolgálják a játékmenetet, ne zavarják az olvasást vagy az akadálymentes kezelést. A gyorsan végzőknek külön bónusz, a lassabban haladóknak büntetésmentes segítség.
