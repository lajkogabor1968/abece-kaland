# Órai értékelés – migrációs nyilvántartás

2026-12-02. Részleges leltár; a közös motor módosítása nem egyedi átvételi teszt.

## NyelvtanKaland 5 – forrásban azonosított játékok

| Lecke | Játék | Forráskód alapján | Nyitott ellenőrzés |
|---|---|---|---|
| 3 | Kommunikációs üzenetküldő műhely | Közös motor: részpont, munkamenet-mentés, helyi export | Egyedi böngészős teszt, extra, részleges központi beküldés |
| 11 | Betűrendvonat | Közös motor: részpont, munkamenet-mentés, helyi export | Egyedi böngészős teszt, extra, részleges központi beküldés |
| 20 | Közmondásépítő | Közös motor: részpont, munkamenet-mentés, helyi export | Egyedi böngészős teszt, extra, részleges központi beküldés |
| 28 | Magánhangzó-válogató | Közös motor: részpont, munkamenet-mentés, helyi export | Egyedi böngészős teszt, extra, részleges központi beküldés |
| 29 | Hangrendi állatmentők | Közös motor: részpont, munkamenet-mentés, helyi export | Egyedi böngészős teszt, extra, részleges központi beküldés |
| 37 | Szóelemgyár – összetett szavak | Közös motor: részpont, munkamenet-mentés, helyi export | Egyedi böngészős teszt, extra, részleges központi beküldés |
| 39 | Toldalékvonat | Közös motor: részpont, munkamenet-mentés, helyi export | Egyedi böngészős teszt, extra, részleges központi beküldés |
| 43 | Jelentésnyomozó | Közös motor: részpont, munkamenet-mentés, helyi export | Egyedi böngészős teszt, extra, részleges központi beküldés |
| 44 | Jelentéspárosító | Közös motor: részpont, munkamenet-mentés, helyi export | Egyedi böngészős teszt, extra, részleges központi beküldés |
| 45 | Hangutánzó és hangulatfestő szóvadász | Közös motor: részpont, munkamenet-mentés, helyi export | Egyedi böngészős teszt, extra, részleges központi beküldés |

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
