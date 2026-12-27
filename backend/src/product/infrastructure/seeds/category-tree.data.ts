/** Категорія магазину метизів; `icon` — назва іконки з Tabler Icons. */
export interface CategorySeed {
    readonly title: string;
    /** Зі slug виводиться id, тож зміна slug створить нову категорію. */
    readonly slug: string;
    /** Без власної іконки категорія бере іконку батька. */
    readonly icon?: string;
    readonly children?: readonly CategorySeed[];
}

/** Дерево категорій: розділ → група → вид товару. Бренди сюди не входять, для них є `Brand`. */
export const CATEGORY_SEEDS: readonly CategorySeed[] = [
    {
        title: 'Болти, гвинти, стрижні', slug: 'bolty-hvynty-stryzhni', icon: 'hexagon-3d', children: [
            {
                title: 'Болти', slug: 'bolty', icon: 'hexagon', children: [
                    {title: 'Болти із шестигранною головкою', slug: 'bolty-iz-shestyhrannoiu-holovkoiu'},
                    {title: 'Болти з квадратним підголовком', slug: 'bolty-z-kvadratnym-pidholovkom'},
                    {title: 'Болти меблеві', slug: 'bolty-meblevi'},
                    {title: 'Болти з дюймовою різьбою', slug: 'bolty-z-diuimovoiu-rizboiu'},
                    {title: 'Болти з кільцем', slug: 'bolty-z-kiltsem'},
                    {
                        title: 'Болти з циліндричною головкою і внутрішнім шестигранником',
                        slug: 'bolty-z-tsylindrychnoiu-holovkoiu-i-vnutrishnim-shestyhrannykom',
                    },
                ],
            },
            {
                title: 'Гвинти', slug: 'hvynty', icon: 'circle-plus', children: [
                    {title: 'Гвинти баранчикові', slug: 'hvynty-baranchykovi'},
                    {title: 'Гвинти з напівкруглою головкою', slug: 'hvynty-z-napivkruhloiu-holovkoiu'},
                    {title: 'Гвинти з потайною головкою', slug: 'hvynty-z-potainoiu-holovkoiu'},
                    {title: 'Гвинти з Т-подібною головкою', slug: 'hvynty-z-t-podibnoiu-holovkoiu'},
                    {title: 'Гвинти з циліндричною головкою', slug: 'hvynty-z-tsylindrychnoiu-holovkoiu'},
                    {title: 'Гвинти меблеві', slug: 'hvynty-meblevi'},
                    {title: 'Гвинти установчі', slug: 'hvynty-ustanovchi'},
                    {title: 'Гвинти з дюймовою різьбою', slug: 'hvynty-z-diuimovoiu-rizboiu'},
                    {title: 'Гвинти антивандальні', slug: 'hvynty-antyvandalni'},
                ],
            },
            {
                title: 'Стрижні', slug: 'stryzhni', icon: 'cylinder', children: [
                    {title: 'Стрижні різьбові', slug: 'stryzhni-rizbovi'},
                    {title: 'Стрижні для гіпсокартону', slug: 'stryzhni-dlia-hipsokartonu'},
                ],
            },
            {
                title: 'Пластикові заглушки', slug: 'plastykovi-zahlushky', icon: 'circle-dot', children: [
                    {
                        title: 'Кришки для болтів з шестигранною головкою',
                        slug: 'kryshky-dlia-boltiv-z-shestyhrannoiu-holovkoiu',
                    },
                    {title: 'Заглушки для шпильок', slug: 'zahlushky-dlia-shpylok'},
                ],
            },
        ],
    },
    {
        title: 'Гайки, шайби', slug: 'haiky-shaiby', icon: 'nut', children: [
            {
                title: 'Гайки', slug: 'haiky', icon: 'nut', children: [
                    {title: 'Гайки шестигранні', slug: 'haiky-shestyhranni'},
                    {title: 'Гайки самостопорні', slug: 'haiky-samostoporni'},
                    {title: 'Гайки з фланцем', slug: 'haiky-z-flantsem'},
                    {title: 'Гайки ковпачкові', slug: 'haiky-kovpachkovi'},
                    {title: 'Гайки баранчикові', slug: 'haiky-baranchykovi'},
                    {title: 'Гайки меблеві', slug: 'haiky-meblevi'},
                    {title: 'Гайки квадратні', slug: 'haiky-kvadratni'},
                    {title: 'Гайки круглі', slug: 'haiky-kruhli'},
                    {title: 'Гайки корончаті', slug: 'haiky-koronchati'},
                    {title: 'Гайки приварні', slug: 'haiky-pryvarni'},
                    {title: 'Гайки дюймові', slug: 'haiky-diuimovi'},
                ],
            },
            {
                title: 'Шайби', slug: 'shaiby', icon: 'circles', children: [
                    {title: 'Шайби плоскі', slug: 'shaiby-ploski'},
                    {title: 'Шайби пружинні', slug: 'shaiby-pruzhynni'},
                    {title: 'Шайби стопорні', slug: 'shaiby-stoporni'},
                    {title: 'Шайби з гумовою прокладкою', slug: 'shaiby-z-humovoiu-prokladkoiu'},
                    {title: 'Шайби упорні швидкознімні', slug: 'shaiby-uporni-shvydkoznimni'},
                    {title: 'Шайби спеціальні', slug: 'shaiby-spetsialni'},
                ],
            },
        ],
    },
    {
        title: 'Шурупи, саморізи', slug: 'shurupy-samorizy', icon: 'tool', children: [
            {
                title: 'Шурупи', slug: 'shurupy', icon: 'tool', children: [
                    {title: 'Гвинти для дерева', slug: 'hvynty-dlia-dereva'},
                    {title: 'Шурупи гіпсокартонні по дереву', slug: 'shurupy-hipsokartonni-po-derevu'},
                    {title: 'Шурупи гіпсокартонні по металу', slug: 'shurupy-hipsokartonni-po-metalu'},
                    {title: 'Шурупи для бетону', slug: 'shurupy-dlia-betonu'},
                    {title: 'Шурупи для меблів', slug: 'shurupy-dlia-mebliv'},
                    {title: 'Шурупи для терасної дошки', slug: 'shurupy-dlia-terasnoi-doshky'},
                    {title: 'Шурупи універсальні', slug: 'shurupy-universalni'},
                ],
            },
            {
                title: 'Саморізи', slug: 'samorizy', icon: 'circle-plus', children: [
                    {title: 'Саморізи з пресшайбою по металу', slug: 'samorizy-z-presshaiboiu-po-metalu'},
                    {title: 'Саморізи для ПВХ', slug: 'samorizy-dlia-pvkh'},
                    {title: 'Саморізи самонарізні по металу', slug: 'samorizy-samonarizni-po-metalu'},
                    {
                        title: 'Саморізи самосвердлувальні для вікон і ПВХ',
                        slug: 'samorizy-samosverdluvalni-dlia-vikon-i-pvkh',
                    },
                    {
                        title: 'Саморізи самосвердлувальні для покрівлі та фасадів',
                        slug: 'samorizy-samosverdluvalni-dlia-pokrivli-ta-fasadiv',
                    },
                    {title: 'Саморізи універсальні', slug: 'samorizy-universalni'},
                ],
            },
        ],
    },
    {
        title: 'Дюбелі, анкери', slug: 'diubeli-ankery', icon: 'anchor', children: [
            {
                title: 'Металеві анкери', slug: 'metalevi-ankery', icon: 'anchor', children: [
                    {title: 'Анкери розпірні', slug: 'ankery-rozpirni'},
                    {title: 'Анкери-втулки розпірні', slug: 'ankery-vtulky-rozpirni'},
                    {title: 'Анкерні гвинти', slug: 'ankerni-hvynty'},
                    {title: 'Анкерні пластини', slug: 'ankerni-plastyny'},
                ],
            },
            {
                title: 'Дюбелі', slug: 'diubeli', icon: 'wall', children: [
                    {title: 'Дюбелі гіпсокартонні', slug: 'diubeli-hipsokartonni'},
                    {title: 'Дюбелі для газобетону', slug: 'diubeli-dlia-hazobetonu'},
                    {title: 'Дюбелі для теплоізоляції', slug: 'diubeli-dlia-teploizoliatsii'},
                    {title: 'Дюбелі ударного монтажу', slug: 'diubeli-udarnoho-montazhu'},
                    {title: 'Дюбелі універсальні', slug: 'diubeli-universalni'},
                    {title: 'Дюбелі фасадні та рамні', slug: 'diubeli-fasadni-ta-ramni'},
                ],
            },
            {
                title: 'Гачки', slug: 'hachky', icon: 'fish-hook', children: [
                    {title: 'Гвинти-гачки з метричною різьбою', slug: 'hvynty-hachky-z-metrychnoiu-rizboiu'},
                    {title: 'Шурупи з гаком', slug: 'shurupy-z-hakom'},
                    {title: 'Шурупи-кільця', slug: 'shurupy-kiltsia'},
                    {title: 'Шурупи-гачки гойдалкові', slug: 'shurupy-hachky-hoidalkovi'},
                    {title: 'Кріплення для радіаторів', slug: 'kriplennia-dlia-radiatoriv'},
                ],
            },
        ],
    },
    {
        title: 'Заклепки, шплінти', slug: 'zaklepky-shplinty', icon: 'pin', children: [
            {
                title: 'Заклепки', slug: 'zaklepky', icon: 'pin', children: [
                    {title: 'Заклепки з плоскою головкою', slug: 'zaklepky-z-ploskoiu-holovkoiu'},
                    {
                        title: 'Заклепки зі збільшеною плоскою головкою',
                        slug: 'zaklepky-zi-zbilshenoiu-ploskoiu-holovkoiu',
                    },
                    {title: 'Заклепки з потайною головкою', slug: 'zaklepky-z-potainoiu-holovkoiu'},
                    {title: 'Клепальні гайки', slug: 'klepalni-haiky'},
                    {title: 'Заклепки багатозатискні', slug: 'zaklepky-bahatozatyskni'},
                    {title: 'Заклепки герметичні', slug: 'zaklepky-hermetychni'},
                    {title: 'Заклепки чотирипелюсткові', slug: 'zaklepky-chotyrypeliustkovi'},
                    {title: 'Заклепки Trebol', slug: 'zaklepky-trebol'},
                    {title: 'Заклепки структурні', slug: 'zaklepky-strukturni'},
                    {title: 'Заклепки посилені з подвійним замком', slug: 'zaklepky-posyleni-z-podviinym-zamkom'},
                    {title: 'Заклепки Hard Lock', slug: 'zaklepky-hard-lock'},
                    {title: 'Заклепки для дерева рифлені', slug: 'zaklepky-dlia-dereva-ryfleni'},
                    {title: 'Заклепки під молоток', slug: 'zaklepky-pid-molotok'},
                    {title: 'Запресувальне кріплення', slug: 'zapresuvalne-kriplennia'},
                ],
            },
            {
                title: 'Шплінти', slug: 'shplinty', icon: 'needle', children: [
                    {title: 'Шплінти з кільцем', slug: 'shplinty-z-kiltsem'},
                    {title: 'Шплінти пружинні', slug: 'shplinty-pruzhynni'},
                    {title: 'Шплінти розвідні', slug: 'shplinty-rozvidni'},
                ],
            },
        ],
    },
    {
        title: 'Хомути, пластини, цвяхи', slug: 'khomuty-plastyny-tsviakhy', icon: 'hammer', children: [
            {
                title: 'Кріпильні пластини та монтажні стрічки',
                slug: 'kripylni-plastyny-ta-montazhni-strichky',
                icon: 'dots',
                children: [
                    {title: 'Пластини посилені', slug: 'plastyny-posyleni'},
                    {title: 'Пластини кутові', slug: 'plastyny-kutovi'},
                    {title: 'Пластини прямі', slug: 'plastyny-priami'},
                    {title: 'Опори та наконечники балки', slug: 'opory-ta-nakonechnyky-balky'},
                    {title: 'Прямі підвіси', slug: 'priami-pidvisy'},
                    {title: 'Кріплення для сонячних панелей', slug: 'kriplennia-dlia-soniachnykh-panelei'},
                    {title: 'Стрічки монтажні', slug: 'strichky-montazhni'},
                    {title: 'Пластини підтримувальні', slug: 'plastyny-pidtrymuvalni'},
                    {title: 'Фасадні кронштейни', slug: 'fasadni-kronshteiny'},
                ],
            },
            {
                title: 'Сполучні елементи', slug: 'spoluchni-elementy', icon: 'puzzle', children: [
                    {title: 'З’єднувальні елементи для меблів', slug: 'ziednuvalni-elementy-dlia-mebliv'},
                    {title: 'Комплектуючі систем вентиляції', slug: 'komplektuiuchi-system-ventyliatsii'},
                    {title: 'Елементи для гіпсокартонних систем', slug: 'elementy-dlia-hipsokartonnykh-system'},
                    {title: 'Будівельна фурнітура', slug: 'budivelna-furnitura'},
                ],
            },
            {
                title: 'Хомути, стяжки, тримачі', slug: 'khomuty-stiazhky-trymachi', icon: 'link', children: [
                    {title: 'Скоби кріпильні', slug: 'skoby-kripylni'},
                    {title: 'Стяжки', slug: 'stiazhky'},
                    {title: 'Тримачі', slug: 'trymachi'},
                    {title: 'Хомути', slug: 'khomuty'},
                ],
            },
            {
                title: 'Цвяхи', slug: 'tsviakhy', icon: 'hammer', children: [
                    {title: 'Цвяхи будівельні', slug: 'tsviakhy-budivelni'},
                    {title: 'Цвяхи гвинтові', slug: 'tsviakhy-hvyntovi'},
                    {title: 'Цвяхи покрівельні', slug: 'tsviakhy-pokrivelni'},
                    {title: 'Цвяхи столярні', slug: 'tsviakhy-stoliarni'},
                    {title: 'Цвяхи на стрічці', slug: 'tsviakhy-na-strichtsi'},
                ],
            },
        ],
    },
    {
        title: 'Інструменти, витратні матеріали', slug: 'instrumenty-vytratni-materialy', icon: 'tools', children: [
            {
                title: 'Бури та свердла', slug: 'bury-ta-sverdla', icon: 'hammer-drill', children: [
                    {title: 'Бури SDS-plus', slug: 'bury-sds-plus'},
                    {title: 'Бури SDS-max', slug: 'bury-sds-max'},
                    {title: 'Свердла по металу', slug: 'sverdla-po-metalu'},
                    {title: 'Свердла по дереву', slug: 'sverdla-po-derevu'},
                    {title: 'Свердла по бетону', slug: 'sverdla-po-betonu'},
                    {title: 'Свердла по граніту', slug: 'sverdla-po-hranitu'},
                    {title: 'Свердла по склу та плитці', slug: 'sverdla-po-sklu-ta-plyttsi'},
                    {title: 'Свердла універсальні', slug: 'sverdla-universalni'},
                    {title: 'Свердла ступінчасті', slug: 'sverdla-stupinchasti'},
                    {title: 'Свердла під конфірмат', slug: 'sverdla-pid-konfirmat'},
                    {title: 'Коронки та приладдя', slug: 'koronky-ta-pryladdia'},
                    {title: 'Ударні насадки', slug: 'udarni-nasadky'},
                    {title: 'Набори свердл', slug: 'nabory-sverdl'},
                ],
            },
            {
                title: 'Монтажні біти', slug: 'montazhni-bity', icon: 'circle-plus', children: [
                    {title: 'Біти хрестоподібні', slug: 'bity-khrestopodibni'},
                    {title: 'Біти шестигранні', slug: 'bity-shestyhranni'},
                    {title: 'Біти шліцьові', slug: 'bity-shlitsovi'},
                    {title: 'Біти зіркові', slug: 'bity-zirkovi'},
                    {title: 'Біти квадратні', slug: 'bity-kvadratni'},
                    {title: 'Подовжувачі магнітні', slug: 'podovzhuvachi-mahnitni'},
                    {title: 'Набори біт', slug: 'nabory-bit'},
                ],
            },
            {
                title: 'Круги та диски', slug: 'kruhy-ta-dysky', icon: 'disc', children: [
                    {title: 'Круги відрізні для металу', slug: 'kruhy-vidrizni-dlia-metalu'},
                    {title: 'Круги відрізні для каменю', slug: 'kruhy-vidrizni-dlia-kameniu'},
                    {title: 'Круги зачисні для металу', slug: 'kruhy-zachysni-dlia-metalu'},
                    {title: 'Круги шліфувальні пелюсткові', slug: 'kruhy-shlifuvalni-peliustkovi'},
                    {title: 'Пильні диски для дерева', slug: 'pylni-dysky-dlia-dereva'},
                    {title: 'Круги алмазні', slug: 'kruhy-almazni'},
                    {title: 'Щітки', slug: 'shchitky'},
                ],
            },
            {
                title: 'Ручний інструмент', slug: 'ruchnyi-instrument', icon: 'hammer', children: [
                    {title: 'Викрутки', slug: 'vykrutky'},
                    {title: 'Вимірювальний інструмент', slug: 'vymiriuvalnyi-instrument'},
                    {title: 'Ключі та набори ключів', slug: 'kliuchi-ta-nabory-kliuchiv'},
                    {title: 'Молотки, киянки, сокири', slug: 'molotky-kyianky-sokyry'},
                    {title: 'Ножі, ножиці, ножівки', slug: 'nozhi-nozhytsi-nozhivky'},
                    {title: 'Плоскогубці, бокорізи, кліщі', slug: 'ploskohubtsi-bokorizy-klishchi'},
                    {title: 'Слюсарний інструмент', slug: 'sliusarnyi-instrument'},
                    {title: 'Степлери та скоби', slug: 'steplery-ta-skoby'},
                    {title: 'Струбцини та лещата', slug: 'strubtsyny-ta-leshchata'},
                    {title: 'Шпателі', slug: 'shpateli'},
                    {title: 'Ящики та органайзери', slug: 'yashchyky-ta-orhanaizery'},
                    {title: 'Лопати', slug: 'lopaty'},
                    {title: 'Ріжучі інструменти', slug: 'rizhuchi-instrumenty'},
                    {title: 'Напилки, надфілі, рашпілі', slug: 'napylky-nadfili-rashpili'},
                    {title: 'Торцеві головки та воротки', slug: 'tortsevi-holovky-ta-vorotky'},
                    {title: 'Будівельні олівці та маркери', slug: 'budivelni-olivtsi-ta-markery'},
                    {title: 'Набори інструменту', slug: 'nabory-instrumentu'},
                    {title: 'Засоби захисту', slug: 'zasoby-zakhystu'},
                ],
            },
            {
                title: 'Електро- і пневмоінструмент', slug: 'elektro-i-pnevmoinstrument', icon: 'plug', children: [
                    {title: 'Дрилі, шуруповерти, перфоратори', slug: 'dryli-shurupoverty-perforatory'},
                    {title: 'Кутові шліфувальні машини', slug: 'kutovi-shlifuvalni-mashyny'},
                    {title: 'Гайковерти', slug: 'haikoverty'},
                    {title: 'Реноватори', slug: 'renovatory'},
                    {title: 'Акумуляторні шабельні пилки', slug: 'akumuliatorni-shabelni-pylky'},
                    {title: 'Акумуляторні електрорізи', slug: 'akumuliatorni-elektrorizy'},
                    {title: 'Акумуляторні полірувальні машини', slug: 'akumuliatorni-poliruvalni-mashyny'},
                    {title: 'Акумуляторні паяльники', slug: 'akumuliatorni-paialnyky'},
                    {title: 'Компресори', slug: 'kompresory'},
                    {title: 'Пневматичний інструмент', slug: 'pnevmatychnyi-instrument'},
                    {title: 'Аксесуари для електроінструменту', slug: 'aksesuary-dlia-elektroinstrumentu'},
                ],
            },
            {
                title: 'Монтажні пістолети', slug: 'montazhni-pistolety', icon: 'spray', children: [
                    {title: 'Пістолети для дюбелів і анкерів', slug: 'pistolety-dlia-diubeliv-i-ankeriv'},
                    {
                        title: 'Пістолети для заклепок і клепальних гайок',
                        slug: 'pistolety-dlia-zaklepok-i-klepalnykh-haiok',
                    },
                    {title: 'Пістолети для пін, клеїв і герметиків', slug: 'pistolety-dlia-pin-kleiv-i-hermetykiv'},
                    {title: 'Пістолети для хімічних анкерів', slug: 'pistolety-dlia-khimichnykh-ankeriv'},
                    {title: 'Пістолети клейові', slug: 'pistolety-kleiovi'},
                ],
            },
            {
                title: 'Технічні стрічки', slug: 'tekhnichni-strichky', icon: 'sticker-2', children: [
                    {title: 'Ізоляційні стрічки', slug: 'izoliatsiini-strichky'},
                    {title: 'Алюмінієві скотчі', slug: 'aliuminiievi-skotchi'},
                    {title: 'Армовані скотчі', slug: 'armovani-skotchi'},
                    {title: 'Двосторонні монтажні стрічки', slug: 'dvostoronni-montazhni-strichky'},
                    {title: 'Стрічки безпеки', slug: 'strichky-bezpeky'},
                    {title: 'Звукоізоляційні стрічки', slug: 'zvukoizoliatsiini-strichky'},
                    {title: 'Спеціальні стрічки', slug: 'spetsialni-strichky'},
                ],
            },
            {
                title: 'Витратні матеріали', slug: 'vytratni-materialy', icon: 'box', children: [
                    {title: 'Полотна для лобзиків', slug: 'polotna-dlia-lobzykiv'},
                    {title: 'Мітчики і плашки', slug: 'mitchyky-i-plashky'},
                    {title: 'Полотна для стрічкових пил', slug: 'polotna-dlia-strichkovykh-pyl'},
                    {title: 'Шліфувальні стрічки', slug: 'shlifuvalni-strichky'},
                    {title: 'Шліфувальні губки', slug: 'shlifuvalni-hubky'},
                    {title: 'Електроди', slug: 'elektrody'},
                    {title: 'Міксери для сумішей', slug: 'miksery-dlia-sumishei'},
                    {title: 'Клейові стрижні', slug: 'kleiovi-stryzhni'},
                ],
            },
        ],
    },
    {
        title: 'Піни, клеї, герметики', slug: 'piny-klei-hermetyky', icon: 'bucket-droplet', children: [
            {
                title: 'Монтажні піни', slug: 'montazhni-piny', icon: 'spray', children: [
                    {title: 'Піни для ручного застосування', slug: 'piny-dlia-ruchnoho-zastosuvannia'},
                    {title: 'Піни під пістолет', slug: 'piny-pid-pistolet'},
                ],
            },
            {
                title: 'Герметики', slug: 'hermetyky', icon: 'droplet', children: [
                    {title: 'Герметики акрилові', slug: 'hermetyky-akrylovi'},
                    {title: 'Герметики силіконові', slug: 'hermetyky-sylikonovi'},
                    {title: 'Герметики поліуретанові', slug: 'hermetyky-poliuretanovi'},
                    {title: 'Герметики на основі SMX-полімеру', slug: 'hermetyky-na-osnovi-smx-polimeru'},
                    {title: 'Герметики стрічкові', slug: 'hermetyky-strichkovi'},
                    {title: 'Герметики спеціальні', slug: 'hermetyky-spetsialni'},
                ],
            },
            {
                title: 'Клеї', slug: 'klei', icon: 'droplets', children: [
                    {title: 'Клеї монтажні', slug: 'klei-montazhni'},
                    {title: 'Клеї, посилені волокном', slug: 'klei-posyleni-voloknom'},
                    {title: 'Клеї для деревини', slug: 'klei-dlia-derevyny'},
                    {title: 'Клеї для покриттів', slug: 'klei-dlia-pokryttiv'},
                    {title: 'Клеї конструкційні', slug: 'klei-konstruktsiini'},
                    {title: 'Клеї секундні', slug: 'klei-sekundni'},
                    {title: 'Клеї паркетні', slug: 'klei-parketni'},
                    {title: 'Клей-герметики', slug: 'klei-hermetyky'},
                ],
            },
            {
                title: 'Технічні аерозолі', slug: 'tekhnichni-aerozoli', icon: 'spray', children: [
                    {title: 'Аерозолі мастильно-захисні', slug: 'aerozoli-mastylno-zakhysni'},
                    {title: 'Аерозолі очисні', slug: 'aerozoli-ochysni'},
                    {title: 'Аерозолі сервісні', slug: 'aerozoli-servisni'},
                ],
            },
            {
                title: 'Додаткові матеріали', slug: 'dodatkovi-materialy', icon: 'box', children: [
                    {title: 'Герметики для різі', slug: 'hermetyky-dlia-rizi'},
                    {title: 'Фіксатори різі', slug: 'fiksatory-rizi'},
                    {title: 'Очищувачі', slug: 'ochyshchuvachi'},
                    {title: 'Активатори поверхні', slug: 'aktyvatory-poverkhni'},
                    {title: 'Серветки очисні', slug: 'servetky-ochysni'},
                    {title: 'Носики для герметиків', slug: 'nosyky-dlia-hermetykiv'},
                    {title: 'Трубочки для піни', slug: 'trubochky-dlia-piny'},
                    {title: 'Поршні', slug: 'porshni'},
                    {title: 'Вазелін', slug: 'vazelin'},
                ],
            },
            {title: 'Лакофарбові матеріали', slug: 'lakofarbovi-materialy', icon: 'paint'},
            {title: 'Автохімія', slug: 'avtokhimiia', icon: 'car'},
            {title: 'Просочення для дерева', slug: 'prosochennia-dlia-dereva', icon: 'wood'},
        ],
    },
];
