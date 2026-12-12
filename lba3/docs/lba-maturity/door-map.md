# Door map

<!-- generated: tests/door-map.mjs -->
Generated 2026-12-08 by `SERVE=1 node tests/door-map.mjs` from the running game: 167 rooms and areas in the registry (`regions.js`), 95 outdoor doors, 183 exits. Doors are read with a new game's flags at each chapter (a door that a flag opens inside a chapter shows only if that chapter offers it from its start); exits are read with every chapter's rooms in. Sealed doors that only speak are in `DEADENDS-613.md`. Automated runtime only (SwiftShader).

## Outdoor doors (area, x, z → room; the chapters that offer it)

| from | x | z | to room | chapters |
|---|---|---|---|---|
| citadel | -26.5 | -50 | asylum | all |
| citadel | -9.5 | -65 | asylum | all |
| citadel | -56.5 | -13.4 | baggage | all |
| citadel | -66.2 | 41.1 | bazoo | all |
| citadel | -26.8 | -20.2 | cschool | all |
| citadel | -46.1 | 77.2 | house | all |
| citadel | -99.1 | 31.6 | nellhouse | all |
| citadel | -58.2 | -8.8 | pharmacy | all |
| citadel | -46.1 | 27.2 | tavern | all |
| citadel | -14.3 | 40 | terminal | all |
| citadel | -6.6 | 40 | terminal | all |
| citadel | -88.8 | 30.6 | ticket | all |
| citadel | -80.7 | -82.3 | tralucave | all |
| citadel | -96.2 | -71 | wtent | all |
| desert | 3378.5 | -77.8 | esmerbase | all |
| desert | 3388.9 | -81.4 | esmerhangar | all |
| desert | 3455.1 | -119.7 | ih_hacienda | all |
| desert | 3360.2 | -38.6 | ih_house_s40 | all |
| desert | 3341 | -5.1 | ih_kesh_house0 | all |
| desert | 3338.9 | 9.1 | ih_kesh_house1 | all |
| desert | 3349.4 | 12.9 | ih_kesh_house2 | all |
| desert | 3364 | 12.2 | ih_kesh_house3 | all |
| desert | 3347.9 | -15.8 | ih_kesh_house4 | all |
| desert | 3436.6 | -27.8 | ih_post_cabin0 | all |
| desert | 3452.1 | -27.9 | ih_post_cabin1 | all |
| desert | 3453.6 | -15 | ih_post_cabin2 | all |
| desert | 3403 | -17.5 | ih_s28 | all |
| desert | 3404.1 | -0.2 | school | all |
| hamalayi | 4288.9 | 82 | ih_ham_landing0 | all |
| hamalayi | 4278.7 | 6.5 | ih_ham_lhar0 | all |
| hamalayi | 4287.9 | -1.3 | ih_ham_lhar1 | all |
| hamalayi | 4301.5 | -0.5 | ih_ham_lhar2 | all |
| hamalayi | 4277.2 | 22.1 | ih_ham_lhar3 | all |
| hamalayi | 4304.5 | 20.1 | ih_ham_lhar4 | all |
| hamalayi | 4278 | -76 | ih_ham_obs0 | all |
| isle_celebration | 2892.2 | 1792.1 | celtemple | all |
| isle_celebration | 2878.2 | 1804.1 | ih_celebration_m9_4 | all |
| isle_knartas | 2244.1 | 1766.9 | ih_knartas_14_m36 | all |
| isle_knartas | 2245.6 | 1814.9 | ih_knartas_16_18 | all |
| isle_knartas | 2249.6 | 1824 | ih_knartas_16_24 | all |
| isle_knartas | 2248.7 | 1782.2 | ih_knartas_19_m20 | all |
| isle_knartas | 2246.3 | 1777.6 | ih_knartas_19_m22 | all |
| isle_knartas | 2251.5 | 1821.1 | ih_knartas_21_19 | all |
| isle_knartas | 2255.3 | 1814.7 | ih_knartas_22_15 | all |
| isle_knartas | 2255.3 | 1782.2 | ih_knartas_25_m20 | all |
| isle_knartas | 2257.7 | 1777.6 | ih_knartas_25_m22 | all |
| isle_knartas | 2258.4 | 1825.3 | ih_knartas_28_29 | all |
| isle_knartas | 2257.8 | 1766.9 | ih_knartas_28_m36 | all |
| isle_knartas | 2260.1 | 1786.4 | ih_knartas_33_m14 | all |
| isle_knartas | 2261.2 | 1779.9 | ih_knartas_33_m20 | all |
| isle_knartas | 2268.7 | 1811.7 | ih_knartas_35_12 | all |
| isle_knartas | 2268.1 | 1779.9 | ih_knartas_36_m20 | all |
| isle_knartas | 2269.3 | 1786.4 | ih_knartas_37_m14 | all |
| isle_knartas | 2267.9 | 1832.4 | ih_knartas_38_36 | all |
| isle_knartas | 2273.6 | 1832.8 | ih_knartas_44_37 | all |
| isle_knartas | 2239.2 | 1828 | ih_knartas_9_32 | all |
| isle_knartas | 2203.1 | 1782.5 | ih_knartas_m30_m18 | all |
| isle_mosquibee | 2585.8 | 1810.7 | ih_mosquibee_26_15 | all |
| isle_mosquibee | 2547.4 | 1827.8 | ih_mosquibee_m15_28 | all |
| isle_orchard | 4877.8 | 1827.5 | ih_orchard_4_28 | all |
| isle_otringal | 1911.9 | 1839.4 | ih_otringal_12_43 | all |
| isle_otringal | 1919.9 | 1728.5 | ih_otringal_17_m71 | all |
| isle_otringal | 1905.2 | 1864.6 | ih_otringal_3_65 | all |
| isle_otringal | 1907.1 | 1740.7 | ih_otringal_3_m59 | all |
| isle_otringal | 1903.8 | 1823.4 | ih_otringal_4_26 | all |
| isle_otringal | 1903.8 | 1834.7 | ih_otringal_4_31 | all |
| isle_otringal | 1903.8 | 1792.3 | ih_otringal_4_m11 | all |
| isle_otringal | 1941.3 | 1843.2 | ih_otringal_40_43 | all |
| isle_otringal | 1945 | 1751.5 | ih_otringal_45_m52 | all |
| isle_otringal | 1946.6 | 1735.7 | ih_otringal_47_m68 | all |
| isle_otringal | 1952 | 1744.5 | ih_otringal_52_m60 | all |
| isle_otringal | 1951.8 | 1753.3 | ih_otringal_55_m47 | all |
| isle_otringal | 1959.4 | 1736.5 | ih_otringal_59_m60 | all |
| isle_otringal | 1905.6 | 1779.9 | ih_otringal_6_m24 | all |
| isle_otringal | 1909.8 | 1770.8 | ih_otringal_6_m29 | all |
| isle_otringal | 1962.8 | 1758.9 | ih_otringal_63_m45 | all |
| isle_otringal | 1966.3 | 1747.7 | ih_otringal_63_m52 | all |
| isle_otringal | 1898.8 | 1750.9 | ih_otringal_m1_m53 | all |
| isle_otringal | 1897.6 | 1853.9 | ih_otringal_m2_56 | all |
| isle_otringal | 1876.2 | 1789.8 | ih_otringal_m21_m10 | all |
| isle_otringal | 1891.3 | 1739.6 | ih_otringal_m4_m60 | all |
| isle_otringal | 1854.3 | 1854.8 | ih_otringal_m49_55 | all |
| isle_otringal | 1850.1 | 1785.3 | ih_otringal_m55_m15 | all |
| isle_otringal | 1857.8 | 1804.6 | otrbar | all |
| isle_otringal | 1884.6 | 1793 | otrhotel | all |
| isle_platform | 3907.3 | 1808.3 | ih_platform_27_12 | all |
| isle_platform | 3907 | 1772.5 | ih_platform_27_m31 | all |
| isle_platform | 3906.9 | 1757.8 | ih_platform_27_m38 | all |
| isle_platform | 3912 | 1827 | ih_platform_30_27 | all |
| isle_platform | 3918.6 | 1814.5 | ih_platform_35_15 | all |
| isle_platform | 3926.8 | 1846.2 | ih_platform_50_46 | all |
| isle_platform | 3856 | 1769.7 | ih_platform_m24_m27 | all |
| isle_undergas | 3228.1 | 1757.8 | ih_undergas_8_m39 | all |
| zeelich | 2396 | 30.7 | zterminal | all |
| zeelich | 2396 | 36.4 | zterminal | all |

## Room exits (room → where)

| room (group) | x | z | leads to |
|---|---|---|---|
| house | 1001.2 | 11.4 | outdoors, citadel (-44.7, 77.2) (`outdoor`) |
| house | 996.6 | 8.9 | room `cellar` |
| well | 1080 | 2.2 | outdoors, citadel (-40.2, -5.6) (`outdoor-well`) |
| office | 1202.7 | -3 | outdoors, citadel (-40.2, -5.6) (`outdoor-office`) |
| projoffice | 1304.8 | -4.5 | outdoors, citadel (-40.2, -5.6) (`outdoor-projoffice`) |
| control | 1404.3 | -4 | outdoors, citadel (-40.2, -5.6) (`outdoor-control`) |
| workshop | 1502.8 | -3 | outdoors, citadel (-40.2, -5.6) (`zeelich-workshop`) |
| lighttop | 1601.4 | -1.1 | outdoors, citadel (-40.2, -5.6) (`outdoor-lighthouse`) |
| cellar | 1695.2 | 3.6 | room `house` |
| c3shaft (underground) | 1805.2 | -5.9 | outdoors, citadel (-40.2, -5.6) (`c3-deep`) |
| c3shaft (underground) | 1795.3 | -1.7 | outdoors, citadel (-40.2, -5.6) (`c3-up`) |
| c3deep (underground) | 1905.7 | -7.5 | outdoors, citadel (-40.2, -5.6) (`c3-gallery`) |
| c3deep (underground) | 1889.5 | 5 | outdoors, citadel (-40.2, -5.6) (`c3-shaft`) |
| c3gallery (underground) | 2008.6 | -9.4 | outdoors, citadel (-40.2, -5.6) (`c3-sendell`) |
| c3gallery (underground) | 1987.5 | 5 | outdoors, citadel (-40.2, -5.6) (`c3-deep`) |
| c3sendell (underground) | 2093.4 | 2.1 | outdoors, citadel (-40.2, -5.6) (`c3-gallery`) |
| c3sendell (underground) | 2098.5 | -6.7 | outdoors, citadel (-40.2, -5.6) (`c3-core`) |
| c3core (underground) | 2207 | -8.5 | outdoors, citadel (-40.2, -5.6) (`c3-sendell`) |
| condA (condenser) | 3694.4 | -4.4 | outdoors, citadel (-40.2, -5.6) (`cond-out`) |
| condB (condenser) | 3751.5 | 0 | outdoors, citadel (-40.2, -5.6) (`cond-a`) |
| butemple | 3821.5 | -6.4 | outdoors, citadel (-40.2, -5.6) (`bu-out`) |
| butemple | 3823.5 | 5.8 | room `bumaze` |
| buhall | 12895 | -4.9 | room `desert` (`bu70-out`) |
| esmerbase | 13101.5 | -8.4 | room `desert` (`e202-out`) |
| esmerbase | 13106.8 | -8.4 | room `esmerlobby` |
| esmerbase | 13090.8 | 4.5 | room `esmerdorm` |
| esmerdorm (esmerbase) | 13205 | 0 | room `esmerbase` |
| esmerlobby (esmerbase) | 13300 | 5.1 | room `esmerbase` |
| esmerlobby (esmerbase) | 13296.4 | -4.9 (y 0.9) | room `esmerhangar` |
| esmerhangar (esmerbase) | 13395 | -10.1 (y 5.2) | room `esmerlobby` |
| esmerhangar (esmerbase) | 13403.5 | -9.8 | room `desert` (`e202-hatch-out`) |
| wtent | 5395 | -4.2 | outdoors, citadel (-95, -71) (`wtent-out`) |
| school | 5610.1 | 12 | room `desert` (`school-out`) |
| asylum | 6981.4 | 10.1 | outdoors, citadel (-8.2, -65) (`asylum-out`) |
| asylum | 7004.1 | -17.3 | outdoors, citadel (-26.5, -47.9) (`asylum-front`) |
| bumaze | 7203 | 7.8 | room `butemple` |
| bumaze | 7203 | 0.9 | room `butemple` |
| obsv | 4594 | 4.5 | outdoors, citadel (-40.2, -5.6) (`obs-out`) |
| upper | 4796.5 | -4.5 | outdoors, citadel (-40.2, -5.6) (`up-council`) |
| upper | 4803.5 | -4.5 | outdoors, citadel (-40.2, -5.6) (`up-archive`) |
| upper | 4793.5 | 0 | outdoors, citadel (-40.2, -5.6) (`up-down`) |
| council (upper) | 4842.5 | 4.5 | outdoors, citadel (-40.2, -5.6) (`council-out`) |
| archive (upper) | 4892.5 | 4 | outdoors, citadel (-40.2, -5.6) (`archive-out`) |
| archive (upper) | 4894.4 | -5.9 (y 2.4) | outdoors, citadel (-40.2, -5.6) (`archive-gallery`) |
| valves | 4994.5 | 2.5 | outdoors, citadel (-40.2, -5.6) (`valves-out`) |
| sewer | 5785.3 | 0 | room `sewervault` |
| sewer | 5786.2 | 10 | room `wtent` |
| sewervault (sewer) | 5877.8 | 3 | room `sewer` |
| sewerglobe (sewer) | 5960 | 2.5 | room `sewer` |
| tavern | 6594.3 | 7.6 | outdoors, citadel (-46.1, 28.4) (`tavern-out`) |
| tavern | 6604.5 | -3.3 | room `tavcellar` |
| bazoo | 6695.2 | 2.3 | outdoors, citadel (-65, 41.1) (`bazoo-out`) |
| ticket | 6796.5 | 2.4 | outdoors, citadel (-88.8, 31.7) (`ticket-out`) |
| pharmacy | 6896 | 2.6 | outdoors, citadel (-57, -8.8) (`pharmacy-out`) |
| nbrhouse | 7596 | 3.8 | outdoors, citadel (-29.1, 75.3) (`nbrhouse-out`) |
| pumproom | 9695 | 602.3 | outdoors, citadel (-46.2, 65.6) (`pump-out`) |
| nellhouse | 7796 | 4.1 | outdoors, citadel (-99.1, 32.8) (`nellhouse-out`) |
| tavcellar | 7991.1 | 4.3 | room `tavern` |
| baggage | 8195.6 | 9.9 | outdoors, citadel (-55.3, -13.4) (`baggage-out`) |
| tralucave | 8387 | 7.2 | outdoors, citadel (-81.6, -82.8) (`tralucave-out`) |
| cschool | 7396.1 | 2.1 | outdoors, citadel (-26.8, -19) (`cschool-out`) |
| zcell | 10196.9 | -598.5 | outdoors, citadel (-40.2, -5.6) (`zcell-out`) |
| zterminal | 8804.6 | 5.9 | room `zeelich` (`zterminal-out`) |
| zterminal | 8792.7 | -5.5 | room `zeelich` (`zterminal-gate`) |
| terminal | 8604.6 | 5.9 | outdoors, citadel (-15.2, 40) (`terminal-out`) |
| terminal | 8593.6 | -5.5 | outdoors, citadel (-5.8, 40) (`terminal-gate`) |
| zh_pelleck | 9796.8 | -598.4 | room `zeelich` (`zh_pelleck-out`) |
| zh_nara | 9896.9 | -598.5 | room `zeelich` (`zh_nara-out`) |
| zh_oku | 9996.7 | -598.4 | room `zeelich` (`zh_oku-out`) |
| zh_bakery | 10097.3 | -598.6 | room `zeelich` (`zh_bakery-out`) |
| ih_otringal_6_m29 | 10397 | -799.2 | room `isle_otringal` (`ih_otringal_6_m29-out`) |
| ih_otringal_m4_m60 | 10446.6 | -797.7 | room `isle_otringal` (`ih_otringal_m4_m60-out`) |
| ih_otringal_m1_m53 | 10497.6 | -797.7 | room `isle_otringal` (`ih_otringal_m1_m53-out`) |
| ih_otringal_3_m59 | 10547.4 | -798.6 | room `isle_otringal` (`ih_otringal_3_m59-out`) |
| ih_otringal_17_m71 | 10597.9 | -798.8 | room `isle_otringal` (`ih_otringal_17_m71-out`) |
| ih_otringal_63_m45 | 10647.4 | -798 | room `isle_otringal` (`ih_otringal_63_m45-out`) |
| ih_otringal_45_m52 | 10697.3 | -798.2 | room `isle_otringal` (`ih_otringal_45_m52-out`) |
| ih_otringal_55_m47 | 10747.5 | -797.7 | room `isle_otringal` (`ih_otringal_55_m47-out`) |
| ih_otringal_63_m52 | 10797.3 | -798.2 | room `isle_otringal` (`ih_otringal_63_m52-out`) |
| ih_otringal_59_m60 | 10847.1 | -798 | room `isle_otringal` (`ih_otringal_59_m60-out`) |
| ih_otringal_47_m68 | 10897.1 | -798 | room `isle_otringal` (`ih_otringal_47_m68-out`) |
| ih_otringal_52_m60 | 10946.5 | -798.3 | room `isle_otringal` (`ih_otringal_52_m60-out`) |
| ih_otringal_m55_m15 | 10396.5 | -849.1 | room `isle_otringal` (`ih_otringal_m55_m15-out`) |
| ih_otringal_6_m24 | 10447.3 | -847.9 | room `isle_otringal` (`ih_otringal_6_m24-out`) |
| ih_otringal_4_26 | 10498.4 | -847.9 | room `isle_otringal` (`ih_otringal_4_26-out`) |
| ih_otringal_m21_m10 | 10548.3 | -848.9 | room `isle_otringal` (`ih_otringal_m21_m10-out`) |
| ih_otringal_4_m11 | 10598 | -849 | room `isle_otringal` (`ih_otringal_4_m11-out`) |
| ih_otringal_m49_55 | 10647.4 | -848.7 | room `isle_otringal` (`ih_otringal_m49_55-out`) |
| ih_otringal_4_31 | 10697.3 | -847.9 | room `isle_otringal` (`ih_otringal_4_31-out`) |
| ih_otringal_m2_56 | 10748.4 | -847.7 | room `isle_otringal` (`ih_otringal_m2_56-out`) |
| ih_otringal_3_65 | 10798.4 | -847.7 | room `isle_otringal` (`ih_otringal_3_65-out`) |
| ih_otringal_12_43 | 10847.2 | -849 | room `isle_otringal` (`ih_otringal_12_43-out`) |
| ih_otringal_40_43 | 10898.4 | -847.9 | room `isle_otringal` (`ih_otringal_40_43-out`) |
| ih_knartas_m30_m18 | 10948.3 | -849.2 | room `isle_knartas` (`ih_knartas_m30_m18-out`) |
| ih_knartas_33_m14 | 10398.4 | -897.9 | room `isle_knartas` (`ih_knartas_33_m14-out`) |
| ih_knartas_25_m22 | 10448.4 | -899.2 | room `isle_knartas` (`ih_knartas_25_m22-out`) |
| ih_knartas_25_m20 | 10498.4 | -899.2 | room `isle_knartas` (`ih_knartas_25_m20-out`) |
| ih_knartas_33_m20 | 10548.4 | -899 | room `isle_knartas` (`ih_knartas_33_m20-out`) |
| ih_knartas_19_m20 | 10598.4 | -899.2 | room `isle_knartas` (`ih_knartas_19_m20-out`) |
| ih_knartas_19_m22 | 10648.4 | -899.2 | room `isle_knartas` (`ih_knartas_19_m22-out`) |
| ih_knartas_28_m36 | 10698.4 | -899.2 | room `isle_knartas` (`ih_knartas_28_m36-out`) |
| ih_knartas_14_m36 | 10748.4 | -899.2 | room `isle_knartas` (`ih_knartas_14_m36-out`) |
| ih_knartas_36_m20 | 10798.4 | -899 | room `isle_knartas` (`ih_knartas_36_m20-out`) |
| ih_knartas_37_m14 | 10848.4 | -897.9 | room `isle_knartas` (`ih_knartas_37_m14-out`) |
| ih_knartas_28_29 | 10897.1 | -898.2 | room `isle_knartas` (`ih_knartas_28_29-out`) |
| ih_knartas_21_19 | 10948.4 | -898.6 | room `isle_knartas` (`ih_knartas_21_19-out`) |
| ih_knartas_22_15 | 10397.5 | -948.9 | room `isle_knartas` (`ih_knartas_22_15-out`) |
| ih_knartas_16_18 | 10447.8 | -948.9 | room `isle_knartas` (`ih_knartas_16_18-out`) |
| ih_knartas_16_24 | 10497.1 | -949 | room `isle_knartas` (`ih_knartas_16_24-out`) |
| ih_knartas_9_32 | 10547.3 | -948.2 | room `isle_knartas` (`ih_knartas_9_32-out`) |
| ih_knartas_38_36 | 10597.1 | -948.9 | room `isle_knartas` (`ih_knartas_38_36-out`) |
| ih_knartas_44_37 | 10647.3 | -948.7 | room `isle_knartas` (`ih_knartas_44_37-out`) |
| ih_knartas_35_12 | 10697.3 | -948.2 | room `isle_knartas` (`ih_knartas_35_12-out`) |
| ih_mosquibee_m15_28 | 10748.4 | -947.8 | room `isle_mosquibee` (`ih_mosquibee_m15_28-out`) |
| ih_mosquibee_26_15 | 10796.5 | -948.2 | room `isle_mosquibee` (`ih_mosquibee_26_15-out`) |
| ih_celebration_m9_4 | 10847.8 | -948.3 | room `isle_celebration` (`ih_celebration_m9_4-out`) |
| ih_undergas_8_m39 | 10898.2 | -949.2 | room `isle_undergas` (`ih_undergas_8_m39-out`) |
| ih_platform_m24_m27 | 10948.2 | -949.1 | room `isle_platform` (`ih_platform_m24_m27-out`) |
| ih_platform_27_m31 | 10397.4 | -997.7 | room `isle_platform` (`ih_platform_27_m31-out`) |
| ih_platform_27_m38 | 10447.1 | -997.7 | room `isle_platform` (`ih_platform_27_m38-out`) |
| ih_platform_27_12 | 10497.8 | -998.3 | room `isle_platform` (`ih_platform_27_12-out`) |
| ih_platform_35_15 | 10547.4 | -998.3 | room `isle_platform` (`ih_platform_35_15-out`) |
| ih_platform_30_27 | 10598.4 | -999.2 | room `isle_platform` (`ih_platform_30_27-out`) |
| ih_platform_50_46 | 10648.2 | -999.1 | room `isle_platform` (`ih_platform_50_46-out`) |
| ih_orchard_4_28 | 10697.3 | -999 | room `isle_orchard` (`ih_orchard_4_28-out`) |
| ih_kesh_house0 | 10748.2 | -998.5 | room `desert` (`ih_kesh_house0-out`) |
| ih_kesh_house1 | 10798.3 | -999 | room `desert` (`ih_kesh_house1-out`) |
| ih_kesh_house2 | 10848.1 | -998.1 | room `desert` (`ih_kesh_house2-out`) |
| ih_kesh_house3 | 10898.4 | -998.8 | room `desert` (`ih_kesh_house3-out`) |
| ih_kesh_house4 | 10948.4 | -998.9 | room `desert` (`ih_kesh_house4-out`) |
| ih_post_cabin0 | 10398.4 | -1048.2 | room `desert` (`ih_post_cabin0-out`) |
| ih_post_cabin1 | 10448.4 | -1048.7 | room `desert` (`ih_post_cabin1-out`) |
| ih_post_cabin2 | 10498.4 | -1048.8 | room `desert` (`ih_post_cabin2-out`) |
| ih_ham_landing0 | 10548.4 | -1049.1 | room `hamalayi` (`ih_ham_landing0-out`) |
| ih_ham_lhar0 | 10598.4 | -1048.9 | room `hamalayi` (`ih_ham_lhar0-out`) |
| ih_ham_lhar1 | 10648.4 | -1048.6 | room `hamalayi` (`ih_ham_lhar1-out`) |
| ih_ham_lhar2 | 10698.4 | -1048.8 | room `hamalayi` (`ih_ham_lhar2-out`) |
| ih_ham_lhar3 | 10748.4 | -1048.9 | room `hamalayi` (`ih_ham_lhar3-out`) |
| ih_ham_lhar4 | 10798.4 | -1049.1 | room `hamalayi` (`ih_ham_lhar4-out`) |
| ih_ham_obs0 | 10848.4 | -1049.2 | room `hamalayi` (`ih_ham_obs0-out`) |
| ih_s28 | 10898.4 | -1048.1 | room `desert` (`ih_s28-out`) |
| ih_hall | 10947.3 | -1047.7 | room `desert` (`ih_hall-out`) |
| ih_house_s40 | 10397 | -1098.7 | room `desert` (`ih_house_s40-out`) |
| ih_hacienda | 10448.4 | -1098 | room `desert` (`ih_hacienda-out`) |
| ham_hall | 11295.5 | -697.7 | room `hamalayi` (`ham_hall-out`) |
| ballastra | 2989.6 | -2998.4 | room `bl_shed` |
| bl_shed (ballastra) | 3796.7 | -2998.4 | room `ballastra` |
| bl_arches | 2992 | -3776.6 | room `ballastra` |
| bl_arches | 3040.6 | -3792 | room `bl_gardens` |
| bl_arches | 3031.3 | -3830 | room `bl_oren` |
| bl_arches | 2992 | -3830.7 | room `bl_mags` |
| bl_arches | 2976.4 | -3810.5 | room `bl_pump` |
| bl_oren (bl_arches) | 3796.5 | -3798.1 | room `bl_arches` |
| bl_mags (bl_arches) | 3896.8 | -3798.5 | room `bl_arches` |
| bl_pump (bl_arches) | 3994.4 | -3797.4 | room `bl_arches` |
| bl_cradles (bl_arches) | 4091.8 | -3797.2 | room `bl_arches` |
| bl_gardens | 2944.5 | -4600 | room `bl_arches` |
| bl_gardens | 2959.7 | -4618 | room `bl_tunnel` |
| bl_gardens | 3055 | -4611.3 | room `bl_kiln` |
| bl_tunnel (bl_gardens) | 3793.4 | -4601.5 | room `bl_gardens` |
| bl_kiln (bl_gardens) | 3894.8 | -4598.2 | room `bl_gardens` |
| bl_house (bl_gardens) | 3993.8 | -4597.8 | room `bl_gardens` |
| p68 | 5203 | -2377.5 | room `p68_tavern` |
| p68 | 5106 | -2437.5 | room `p68_library` |
| p68 | 5176 | -2366.5 | room `p68_lock` |
| p68 | 5246.5 | -2339 | room `p68_embassy` |
| p68_tavern (p68) | 5800 | -2396.7 | room `p68` |
| p68_library (p68) | 5900 | -2395.2 | room `p68` |
| p68_lock (p68) | 6000 | -2397.2 | room `p68` |
| p68_embassy (p68) | 6100 | -2395.7 | room `p68` |
| p68_hq (p68) | 6200 | -2397.2 | room `p68` |
| otrbar | 8990.5 | 5.9 | room `isle_otringal` (`otrbar-out`) |
| otrhotel | 9389.5 | 5.2 | room `isle_otringal` (`otrhotel-out`) |
| celtemple | 9591.5 | 4.4 | room `isle_celebration` (`celtemple-out`) |
| wm_landing (wanniemine) | 11991.4 | 3.6 | room `wm_gallery` |
| wm_gallery (wanniemine) | 12114.5 | -5.6 | room `wm_landing` |
| wm_gallery (wanniemine) | 12098.5 | -5.6 | room `wm_blow` |
| wm_gallery (wanniemine) | 12082.4 | -0.5 (y 3) | room `isle_platform` (`wm-out`) |
| wm_blow (wanniemine) | 12191.4 | 5.2 | room `wm_gallery` |
| kc_tunnel | 12392.9 | 0 | outdoors, citadel (-25.9, -86.1) (`kc-fort-n`) |
| kc_pump | 12498.8 | 0.8 | room `isle_otringal` (`kc_pump-out`) |
| kc_goats | 12597.9 | 1.3 | room `hamalayi` (`kc_goats-out`) |
| kc_mill | 12698.2 | 1.2 | room `zeelich` (`kc_mill-out`) |

## Rooms with no door or exit leading to them in this reading

Reached another way: a door that a flag opens inside its chapter, a lift, a hatch, a scene, or a door table keyed by a constant (the Zeelich street homes, `ih_hall`, `dome209in`). Read in source 8.12.2026: each of the 37 listed then has a door or a scene that enters it; a new name here is to be checked by hand.

`well`, `office`, `projoffice`, `control`, `workshop`, `lighttop`, `c3shaft`, `c3deep`, `c3gallery`, `c3sendell`, `c3core`, `condA`, `condB`, `buhall`, `obsv`, `upper`, `council`, `archive`, `valves`, `arena`, `sewerglobe`, `nbrhouse`, `pumproom`, `zcell`, `zh_pelleck`, `zh_nara`, `zh_oku`, `zh_bakery`, `ih_hall`, `ham_hall`, `bl_cradles`, `bl_house`, `p68_hq`, `dome209in`, `kc_tunnel`, `kc_pump`, `kc_goats`, `kc_mill`

## Rooms with no exit of their own

Left by a lift, a scene or an interactable.

`arena`, `dome209in`

## Outdoor areas

`zeelich`, `desert`, `hamalayi`, `ballastra`, `bl_arches`, `bl_gardens`, `p68`, `isle_otringal`, `isle_knartas`, `isle_mosquibee`, `isle_celebration`, `isle_undergas`, `isle_platform`, `isle_liftdock`, `isle_orchard`, `isle_oldwatch`
<!-- /generated -->

---

# Older notes (the map of 7-8.11.2026, kept as written; its tables are replaced by the ones above)


DOORS-LBA2 (the laptop's decoded LBA2 links, `tools/testlab/WORLD_ART_REQUESTS.md` "## DOORS-LBA2", table (d)) moved
the sewer's ways in to where LBA2 has them. Rows changed or added by it are marked **(D2)**. Evidence for the changed
rows: Automated runtime (`tests/doors-lba2.mjs`, `tests/sewers.mjs`, `tests/sewers-ways.mjs`, SwiftShader); the
rows marked *Source only* were read from the code, not run.

## Outdoor doors (region, x, z → room)

| from | x | z | to room |
|---|---|---|---|
| citadel | -46.1 | 77.2 | house |
| citadel | -96.2 | -71 | wtent |
| desert | 3333.7 | -72.7 | school |
| citadel | -26.5 | -50 | asylum |
| citadel | -9.5 | -65 | asylum |
| citadel | -46.1 | 27.2 | tavern |
| citadel | -66.2 | 41.1 | bazoo |
| citadel | -88.8 | 30.6 | ticket |
| citadel | -58.2 | -8.8 | pharmacy |
| citadel | -99.1 | 31.6 | nellhouse |
| citadel | -56.5 | -13.4 | baggage |
| citadel | -80.7 | -82.3 | tralucave |
| citadel | -2.5 | 32 | terminal |
| citadel | -30.4 | 75.3 | nbrhouse (after the prologue; *Source only*) **(D2 addition)** |
| citadel | -65.5 | 11.0 | the Water Office (chapters 2, 8, 10, after the ending; *Source only*) **(D2 addition)** |
| citadel | lighthouse | | lighttop (chapters 3, 10; *Source only*) **(D2 addition)** |
| zeelich | 2400.3 | 37.1 | zterminal |
| isle_otringal | 1857.8 | 1804.7 | otrbar |
| isle_otringal | 1884.6 | 1793 | otrhotel |
| isle_celebration | 2892.2 | 1792.1 | celtemple |

Removed **(D2)**: `citadel -28.5 27.9 → sewer` (the pink house's door). The pink house stands 3 m further north
(centre z 21.6, door (−28.5, 24.9)); its door is shut with a line (`w_door_pink`: Fosse's Sewer Works office, he is
below). The terrace porch house `stoneup` is gone. Shut with a line: `stone` (−26.8, −20.2), `pink` (−28.5, 24.9);
`shop` (−33.5, −1.1) is Tibbo's counter (story/shops.js).

## Sewer hatches (Citadel; a lid to lift, then a lift ride, not a walk-in door) **(D2)**

| hatch | x | z | lands in the hall (hall-local x, z; world x = local + 5800) | gate |
|---|---|---|---|---|
| street (lower town, railed N/E/S, two bollards on the west) | -28.5 | 27.6 | `sewer` entries.street (10.6, -9.0), by the NE lift's deck (11.5, -10.5) | always (lift the lid) |
| terrace (behind the school, 9.8 m up) | -25.1 | -31.5 | `sewer` entries.terrace (-10.9, -10.75) on the raised walkway, by the NW lift's deck (-12.4, -10.75) | `sw_bolt` (the catch drawn below; before: "held from below") |

Gone **(D2)**: WA-14's grate in Bug Street (−45.4, 56.6) (the pump's knocking stays, townlife.js).

## Room exits (room → where)

| room | x | z | leads to |
|---|---|---|---|
| house | 1001.2 | 11.4 | outdoor |
| house | 996.6 | 8.9 | cellar |
| wtent | 5395 | -4.2 | wtent-out |
| wtent | 5396.2 | 2.2 | sewer (the trapdoor under the rug, once opened: `sw_trap`) **(D2 addition)** |
| school | 5610.1 | 12 | school-out |
| asylum | 6981.4 | 9.6 | asylum-out |
| asylum | 7004.1 | -17.3 | asylum-front |
| sewer | 5811.5 | -10.5 | sewer-out: the NE lift's deck → up onto the street hatch (−28.5, 27.6); `sw_works` (Fosse's padlock off) **(D2: was 5797.1, 0.3, the well-house)** |
| sewer | 5787.6 | -10.75 | sewer-stoneup: the NW lift's deck → up onto the terrace hatch (−25.1, −31.5); `sw_bolt` **(D2: was the terrace door, 5796, -11.9)** |
| sewer | 5785.25 | 0 | sewervault: the gate in the west wall (`sw_valve`) **(D2: was 5810.5, -12.7, the colonnade's middle arch)** |
| sewer | 5797.1 | 0.1 | sewerglobe: the well-house's little blue door (`sw_gdoor`) **(D2: was 5813, -11.9, the colonnade)** |
| sewer | 5786.15 | 10 | wtent: the stair in the west wall, south-west **(D2: was z 6)** |
| tavern | 6594.3 | 7.6 | tavern-out |
| tavern | 6604.5 | -3.3 | tavcellar |
| tavcellar | (the walkway's railing gap) | | sewer entries.fall: the island's platform, local (−0.2, −1.5), one way **(D2: was the east pier, (7.5, 7.4))** |
| bazoo | 6695.2 | 2.3 | bazoo-out |
| ticket | 6796.5 | 2.4 | ticket-out |
| pharmacy | 6896 | 2.6 | pharmacy-out |
| nellhouse | 7796 | 4.1 | nellhouse-out |
| baggage | 8195.6 | 9.9 | baggage-out |
| tralucave | 8387 | 7.2 | tralucave-out |
| terminal | 8592.5 | 3.6 | terminal-out |
| terminal | 8592.5 | -4.2 | terminal-gate |
| zterminal | 8791.5 | 3.6 | zterminal-out |
| zterminal | 8791.5 | -4.2 | zterminal-gate |
| otrbar | 8990.5 | 1.8 | otrbar-out |
| otrhotel | 9389.5 | 5.2 | otrhotel-out |
| celtemple | 9591.5 | 4.4 | celtemple-out |
| cellar | 1695.2 | 3.6 | house |
| sewervault | 5877.8 | 3 | sewer (arrives local (−12.4, 0), the west walkway) |
| sewerglobe | 5960 | 2.5 | sewer (arrives local (−2.9, 1.7), before the well-house) **(D2 addition)** |
| tavcellar | 7991.1 | 4.3 | tavern |

Removed **(D2)**: `sewer-pink` (the Works door to the pink house; an old `sewer-pink` resolves to the street hatch).

## DOORS-LBA2 corrections: done and kept

| # | correction | state | why kept, where kept |
|---|---|---|---|
| 1, 2, 5 | the street hatch, its NE shaft; the Bug Street grate gone; the pink house off the hatch | done | |
| 3, 4 | the terrace hatch for the porch house, its NW shaft | done | |
| 6 | the well-house is the globe room's door; its shaft keeps the heat pipe | done (not moved south: optional) | |
| 7 | the treasure room's gate in the west wall at z ≈ 0; the colonnade's arches blind | done | the winch moved to the island's west side so its chain reaches the gate |
| 8 | the tavern drop onto the central platform | done | |
| 9 | the tent passage at z ≈ 10 | done | |
| 10 | the wizard's tent to LBA2's spot (centre ≈ (−105.0, −67.4)) | kept | our glider field (travel.js `CIT.glider`: its stop (−107, −64), r 4, its ring r 5.2, the landing (−105.2, −64.6)) is there; at LBA2's spot the field's stop would stand inside the tent. Moving the field is a travel and story change (evacuation.js, observatory.js, index.js use it): the user's call |
| 11 | Tralu's cave door 9 m south, facing east | kept | no bank there: (−80.7, −73.0) is the depot's level yard (16.0 m all round, inside the project's fence; LBA2's door is 9.4 m up a bank face). The door stays in the plateau's north face with its stair (REVIEW-CITADEL-ART) |
| 12 | Twinsen's front door 2.7 m north | kept (optional) | the house's interior door would have to follow; not done |
| 13-15 | fort passage, school, museum's upper door, baggage back rooms, deeper caves, asylum, terminal | no change | as the report |
