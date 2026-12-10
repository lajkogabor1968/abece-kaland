# Digitális Tanulóműhely – digitális dolgozatok fejlesztési szabványa

A szabvány a Digitális Tanulóműhely minden tantárgyának és évfolyamának tanár által kiadott digitális dolgozatára vonatkozik. Követelményei a tanulói és tanári megnyitási útvonalra, a háttérrendszerre és az átadásra egyaránt érvényesek.

## Feladatsor és javítás

- Valamennyi feladat a ténylegesen tanított anyagból, életkornak és kijelölt szintnek megfelelő nehézséggel készüljön. A teljes munkaidő alapértelmezésben 45 perc, a teljes feladatsor 100 pont. Kalibráld a munkaidőt az egyes feladattípusokhoz és a felülvizsgálathoz.
- A tanulók kézzel gépelnek. Nyelvi számonkérésnél használj mondatfordítást a célnyelvről magyarra, nyelvtani kiegészítést, mondatátalakítást, hibajavítást és összefüggő szövegértést, ha ezeket tanulták. Célzott szókincsmérésnél a tanár kérésére a teljes feladatsor állhat angolról magyarra fordítandó mondatokból. Feleletválasztást és kitöltés közben megjelenő megoldásokat ne használj.
- Elfogadható minden tartalmilag helyes válasz. Feladatonként legyen rögzített, a mért készséghez illő rubrika, mintaválaszok és méltányos részpontok. Az automatikus egyezés pontjavaslatot adhat. Fordításnál a jelentésazonos megfogalmazások teljes pontot érnek, a helyesírás, ékezetek és írásjelek önmagukban nem okoznak pontlevonást. SNI/BTMN tanulóknál a lényegi jelentést megőrző kisebb pontatlanság teljes ponttal elfogadható; a jelentést érdemben megváltoztató hiba azonban méltányos részpontozást, szükség esetén nulla pontot eredményez. A bizonytalan, automatikusan fel nem ismert megfogalmazás ellenőrizendő, nem automatikusan hibás. A tanár felülbírálhatja a pontot, és megjegyzést írhat. Az érdemjegy és a százalék a mentett pontokból számolódjon újra. A tanulói válasz és története maradjon változatlan.
- A név és osztály mellett a tanuló a Normál, BTMN és SNI útvonalak egyikét választja. BTMN és SNI esetén pontosan 30 pontnyi feladat legyen könnyebben teljesíthető, külön jelöléssel és a többi feladat megpróbálására biztató jelzéssel. A maximum mindhárom útvonalon 100 pont.

| Érdemjegy | Normál | BTMN | SNI |
| --- | ---: | ---: | ---: |
| 5 | 91% | 91% | 91% |
| 4 | 76% | 71% | 71% |
| 3 | 51% | 46% | 41% |
| 2 | 31% | 19% | 15% |

## Kiadás és adatvédelem

- Használd a meglévő központi dolgozatkezelőt és tanári jogosultságellenőrzést. A jogosult tanár hozzon létre és vetítsen ki lejáró kezdőkódot. A tanuló először a kódot adja meg, utána a nevét, osztályát és kategóriáját. A próba és az éles eredmények külön nézetben kezelendők.
- A tanár kapjon szerkeszthető, jogosultságvédett Google Dokumentumot a pontos tanulói szövegekkel, kategóriaváltozatokkal, olvasmánnyal, pontokkal, megoldókulccsal és részpontozással. A dokumentumból átvett feladatsort kategóriánként előnézetben kell ellenőrizni. Éles kezdőkód csak a jóváhagyott verzióhoz készülhet. Futó vagy korábbi dolgozat a saját feladatsorverzióját használja.
- Személyes adatok és megoldókulcs kizárólag védett helyen tárolhatók. A nyilvános forráskód, gyorsítótár és a tanulói feladatlekérés megoldókulcs nélkül működjön. A tanári eredménytábla és az export hozzáférése szerveroldalon ellenőrzendő.

## Kitöltés, megőrzés és napló

- Az első megválaszolatlan feladatot nem lehet átugrani. Szóköz nem számít válasznak. A „Nem tudom” beírása biztosítja a továbblépést. A tanuló visszaléphet és javíthat. Normál beadás csak akkor lehetséges, ha minden mezőben van érdemi beírás vagy „Nem tudom”.
- A szerveren rögzített kezdésből és határidőből számolt óra automatikusan lezárja a munkát. A kapcsolat megszakadása előtt rögzített válaszok frissítés, véletlen bezárás és átmeneti kapcsolatvesztés után helyben visszaállíthatók. A válaszmező és a továbblépés legyen zárolva, amíg a böngésző kapcsolatvesztést jelez, a központi API nem érhető el, illetve visszatöltéskor vagy újracsatlakozáskor a szerver még nem igazolta a kapcsolatot; az óra tovább fusson. A böngésző online jelzése önmagában nem igazolja a szerver elérhetőségét. Időszakos szinkron ellenőrizze a kapcsolatot. A szerver újbóli igazolása után a meglévő mentésből folytatódjon a munka. Központi szinkron, visszaigazolás és hibajelzés külön kezelje a helyben mentett, a várakozó és a beérkezett állapotot. Minden beviteli módosítás őrizze meg a szó szerinti választ és az időbélyeget. Központi beküldés és ismételt mentés legyen idempotens. Szerveroldali munkamenet védje a feladatsort a jogosulatlan újrakezdéstől.
- A láthatósági és lapelhagyási jelzéseket párosítsd duplázás nélkül. Rögzítsd a távozás és a visszatérés idejét, valamint a mérhető időtartamot. Hiányzó visszatérésnél az időtartam üres. Az esemény önmagában nem vonhat le pontot.

## Tanári átvétel

- Az elsődleges tanári Excel-export **egyetlen munkalap**, soronként egy tanulóval. Az időbélyeg, név, osztály, kategória, összpont, maximum, százalék, jegy, oldalelhagyások száma, értékelési állapot és a feladatonkénti eredeti válasz, feladatszöveg és értékelési jelzés ugyanott legyen. A hibás, részben helyes és ellenőrizendő válaszok legyenek vizuálisan és szövegesen elkülönítve. A javasolt és végleges jegy között legyen világos különbség. Hiányos javításkor ne mutassunk félrevezető végleges százalékot vagy jegyet.
- Az opcionális, részletes valódi .xlsx export munkalapjai: Összesített eredmények, Részletes tanulói válaszok, Oldalelhagyási napló, Pedagógiai elemzés. Tartalmazza a nevet, osztályt, kategóriát, kódot, verziót, kezdést, befejezést, teljes feladatszöveget, eredeti válaszokat és minden módosítás időpontját, a kulcsot, a maximális és elért pontot, a tanári javítást és megjegyzéseket, a százalékot és jegyet, valamint az oldalelhagyási adatokat. A javasolt százalék és javasolt osztályzat külön oszlopban szerepeljen az összesített eredményeknél és a rögzített tanulói válaszoknál; hiányos pontjavaslat esetén ezek ne mutassanak félrevezető végleges értéket. A négy munkalap megnyitását, az eredeti válaszok változatlanságát és a pontszámváltozás képleteit tényleges fájlon ellenőrizd.
- Teszteld mindhárom tanulói útvonalat és a jogosult tanári kiadás–javítás–export folyamatot. Ellenőrizd több egyidejű belépés, hibás és lejárt kód, szóköz, „Nem tudom”, visszalépés, frissítés, bezárás, kapcsolatvesztés, időlejárat, ismételt kezdés, jogosulatlan eredményolvasás és duplázásmentes oldalelhagyás eseteit. Nézd végig 13 éves tanuló, tanár, valamint pedagógiai és műszaki ellenőr szemszögéből. Javítás után ismételd meg az érintett teszteket.
- Átadáskor add meg a közvetlen tanulói és tanári linket, a Google Dokumentumot, az export helyét, a kódgenerálás menetét, az ellenőrzött eredményeket és a fennmaradó korlátokat. Az éles feladatsort a tanár jóváhagyása teszi kiadhatóvá.
