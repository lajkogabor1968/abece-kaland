# Digitális Tanulóműhely – kötelező órai értékelési szabvány

Hatály: minden jelenlegi és új, órai munkaként kijelölhető feladat, játék, teszt, tanulási útvonal, 5–8. évfolyam magyar nyelvtan és irodalom, angol, egyéb kapcsolt tanműhelyek.

A tanár által kezdőkóddal kiadott dolgozatokra a [digitális dolgozatok fejlesztési szabványa](./DIGITALIS-DOLGOZAT-SZABVANY.md) alkalmazandó. Az alábbi órai értékelési szabályok a nyilvános gyakorló- és játékútvonalakra vonatkoznak.

## Kötelező próbaüzem (visszavonásig)
- A nyilvános tanulói útvonal kód, név, osztály és bejelentkezés nélkül indítható. A normál mód alapértelmezett, a differenciált mód választható. A tanuló a tablet helyi eredményképernyőjét mutatja meg a tanárnak; személyes adatot ne kérj és ne küldj. A helyi export opcionális, nem központi beküldés.
- Ez a szabály elsőbbséget élvez a lentebb szereplő beküldési előírásokkal szemben a próbaüzemben. A védett vizsga és tanári adminisztráció jogosultságait, a szerveroldali ellenőrzést és a korábbi adatokat változatlanul kell megőrizni. A védett vizsga helyett külön nyilvános helyi tudáspróba használható.

## Kötelező
- Indításkor rögzítsd az órai kötelező feladatsort és maximális pontját. Az adott korosztály és a normál/BTMN/SNI útvonal szerint legyen reálisan teljesíthető 45 (vagy ténylegesen kijelölt) perc alatt. A kötelező feladatok és az extrák ne keveredjenek.
- A tanuló bármikor lássa az elért pontot, a teljes kijelölt maximumot, a teljesített feladatok számát, a pontszázalékot és a teljesítési arányt. A ki nem töltött feladat 0 pont, a nevező soha nem zsugorodhat.
- Elsőre jó válasz, javított válasz, hibák, el nem kezdett feladatok, ismétlések külön rögzítendők. Feladatspecifikus részpontszabály csak előre közölve. A javítás ne hamisítsa meg az első próbát. A játékbeli XP nem osztályzat.
- A jegyjavaslat mutassa az indoklást, az aktuális ponthatárt és a következő jegy küszöbét. Az órai jegyjavaslat kötelező tanári alsó ponthatárai (2/3/4/5): normál 31/51/76/91%, BTMN 19/46/71/91%, SNI 15/41/71/91%. A választott útvonal skáláját kell alkalmazni a kerekítetlen pontszázalékra; a tanári felülbírálat megmarad. A korábbi Biblia-kaland skála (40/60/75/90) csak örökölt kompatibilitási alapérték, nem az új órai migráció célskálája. Nem hitelesített jegy, végső döntés a tanáré.
- Hibás válasznál azonnali, érthető visszajelzés és újrapróbálás; helyes megoldás nélkül nincs továbblépés. Egymásra épülő mastery-állomásnál teljes előírt hibátlan kör kell; új körben friss, nem csupán átrendezett példák. Önálló számonkérés és vizsga esetén ne jelenjen meg a helyes válasz a beküldés előtt; a nem megválaszolt kérdés 0 pont.
- Az órai munka részállapotát minden válasz után mentsd, újratöltés után folytatható legyen. Óra végén részállapot is lezárható és értékelhető. A korábbi eredmény és az extra ne íródjon felül. A tanári eredménytábla és export mutassa az elért/max pontot, százalékot, feladatmennyiséget, jegyjavaslatot, indoklást, oldalelhagyást és külön az extrákat. Használd a meglévő hitelesített tanári beküldési útvonalat; helyi mentést ne nevezd központi beküldésnek. Érzékeny SNI/BTMN státusz ne kerüljön nyilvános eredménytáblába.
- Az oldal elrejtését és lapelhagyást lehetőség szerint duplázás nélkül számold, ne állítsd csalás bizonyítékának. Újratöltés ne törölje a számlálót.
- Gyorsan végző, az alapot jól teljesítő tanulónak mindig legyen nehezebb, valódi gondolkodást igénylő Extra feladat: alkalmazás új helyzetben, önálló mondat/elemzés/alkotás, indoklás stb. Csak az alapküldetés végén nyíljon meg; külön pontozás és kijelzés, a kötelező maximumot és az órai jegyet nem rontja. A szükséges tanári kézi értékelést jelezni kell.

## Műszaki szerződés
A közös orai-ertekeles.js DTMClasswork.evaluate és panel függvényeihez a tényleges feladatsor számait kell átadni. A modul puszta betöltése nem integráció. A kézi, szabad szöveges feladatokhoz tényleges értékelő rubrika kell; nem pontozható automatikusan pusztán kulcsszóra.

## Átvételi tesztek
1. 0/100 = 0%, 2 × 20 feladat / 5 × 20 = 40%, további 7 pont = 47%; nem 100%.
2. 19/20 hibátlan követelményű kör nem nyitja a következő állomást. 20/20 nyitja.
3. Ismétlésben eltérő feladatok; újratöltés után nincs pontduplázás vagy hibalenullázás.
4. Extra pontja külön jelenik meg, nem változik a kötelező pont és maximum.
5. A tanári kimutatás részben befejezett órai munkát is megmutatja; csak igazoltan működő központi mentés nevezhető beküldöttnek.
6. Teszteld mindhárom útvonalon; meglévő tanári szerkesztés, tartalom, hanganyag, linkek és adatvédelem nem sérülhetnek.

## Első migráció
- Mondatmentő: élő pont és jegyjavaslat, extra elkülönítés, oldalelhagyás.
- Biblia-kaland: élő pont, jegyindoklás, külön alkotó extrák (kézi értékelés).
- Angolapp 7/3: közös értékelés, részpont, külön írásos extra.
- További oldalak, feladatbankok és központi beküldések: feladatonként ellenőrizendők, nem tekinthetők automatikusan késznek.

Minden későbbi fejlesztésnél ezt a fájlt kell követni. A változtatásokat valódi commitokkal és ellenőrzési eredményekkel dokumentáld.
