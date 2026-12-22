/* 아나그램 크로니클 일상컷 글 — 신수 공방 lib/casual-text.js 를 2026-12-21 그대로 옮겼다(그 공방은 city-atelier lib/prompt-spec.js 의 일상컷 칸을 옮긴 것).
   고친 것: short.human 의 홑 「scales」 → scale-flakes(저울로 그려진다), 머리 sheep_towel 글(찜질방 양머리 → 수건 터번 — 동아시아 표지), FREE_DESIGN head · event 의 「legend · creature」 말을 이 저장소 말(her own story — 종족 · 본적 · 갈래 · 일화)로. SIGN.traits(몸 특징 줄)는 두 세계 모두 쓴다.
   손으로 고친다 — 원본과 맞추는 도구는 없다. 읽는 곳: lib/prompt-casual.js · tools/casual-plan.cjs */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.AtelierCasualText = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
   "CASUAL": {
    "hairs": [
     {
      "key": "tied",
      "ko": "묶음",
      "en": "her hair tied up in a loose bun or ponytail — same colour and length as the attached image, a few strands loose"
     },
     {
      "key": "down",
      "ko": "풀어 내림",
      "en": "her hair let down loose over her shoulders — same colour and length as the attached image"
     },
     {
      "key": "braid",
      "ko": "땋음",
      "en": "her hair in a single loose braid over one shoulder — same colour and length as the attached image"
     },
     {
      "key": "hat",
      "ko": "모자·후드",
      "en": "a casual hat, cap or hood that suits the outfit, her hair showing beneath it — same colour and length as the attached image"
     },
     {
      "key": "wet",
      "ko": "젖은 머리",
      "en": "her hair wet and slicked back or dripping — same colour and length as the attached image"
     },
     {
      "key": "half_up",
      "ko": "반묶음",
      "en": "her hair worn half-up, half-down — the top section tied back, the rest falling loose — same colour and length as the attached image"
     },
     {
      "key": "messy_bun",
      "ko": "똥머리",
      "en": "her hair twisted up into a high, loose bun with soft strands falling around her face — same colour and length as the attached image"
     },
     {
      "key": "side_tail",
      "ko": "옆으로 묶기",
      "en": "her hair gathered into a loose low ponytail over one shoulder — same colour and length as the attached image"
     },
     {
      "key": "twin_tails",
      "ko": "양갈래",
      "en": "her hair in two low, loose twin tails — same colour and length as the attached image"
     },
     {
      "key": "pinned_up",
      "ko": "핀으로 틀어올림",
      "en": "her hair twisted up at the back of her head and held with a simple hairpin or clip, a few strands loose — same colour and length as the attached image"
     },
     {
      "key": "one_side",
      "ko": "한쪽으로 넘김",
      "en": "her hair swept over to one side, falling over one shoulder — same colour and length as the attached image"
     },
     {
      "key": "tucked",
      "ko": "귀 뒤로 넘김",
      "en": "her hair tucked neatly behind both ears — same colour and length as the attached image"
     },
     {
      "key": "hairband",
      "ko": "머리띠",
      "en": "a soft hairband pushing her hair back from her face — same colour and length as the attached image"
     },
     {
      "key": "sheep_towel",
      "ko": "수건 터번(이 저장소 — 찜질방 양머리를 동아시아 표지 없는 글로)",
      "en": "her hair tucked up under a small towel twisted into a neat round turban, a few strands loose at her temples — same colour as the attached image"
     }
    ],
    "colors": [
     {
      "key": "pastel",
      "ko": "파스텔",
      "en": "a soft pastel palette such as powder pink, baby blue, mint or lavender",
      "shades": [
       {
        "key": "powder_pink",
        "ko": "파우더 핑크",
        "en": "soft pastel powder pink",
        "hue": "pink"
       },
       {
        "key": "baby_blue",
        "ko": "베이비 블루",
        "en": "soft pastel baby blue",
        "hue": "blue"
       },
       {
        "key": "mint",
        "ko": "민트",
        "en": "soft pastel mint green",
        "hue": "green"
       },
       {
        "key": "lavender",
        "ko": "라벤더",
        "en": "soft pastel lavender",
        "hue": "purple"
       },
       {
        "key": "butter",
        "ko": "버터 옐로",
        "en": "soft pastel butter yellow",
        "hue": "yellow"
       },
       {
        "key": "peach",
        "ko": "피치",
        "en": "soft pastel peach",
        "hue": "orange"
       }
      ]
     },
     {
      "key": "vivid",
      "ko": "비비드 원색",
      "en": "one bright, saturated colour such as cherry red, cobalt blue, sunflower yellow or kelly green",
      "shades": [
       {
        "key": "cherry",
        "ko": "체리 레드",
        "en": "bright cherry red",
        "hue": "red"
       },
       {
        "key": "cobalt",
        "ko": "코발트 블루",
        "en": "bright cobalt blue",
        "hue": "blue"
       },
       {
        "key": "sunflower",
        "ko": "해바라기 노랑",
        "en": "bright sunflower yellow",
        "hue": "yellow"
       },
       {
        "key": "kelly",
        "ko": "켈리 그린",
        "en": "bright kelly green",
        "hue": "green"
       },
       {
        "key": "tangerine",
        "ko": "탠저린",
        "en": "bright tangerine orange",
        "hue": "orange"
       },
       {
        "key": "fuchsia",
        "ko": "푸크시아",
        "en": "bright fuchsia",
        "hue": "pink"
       }
      ]
     },
     {
      "key": "earth",
      "ko": "어스톤",
      "en": "warm earth tones such as camel, olive, terracotta, chocolate or burgundy",
      "shades": [
       {
        "key": "camel",
        "ko": "카멜",
        "en": "warm camel",
        "hue": "brown"
       },
       {
        "key": "olive",
        "ko": "올리브",
        "en": "muted olive green",
        "hue": "green"
       },
       {
        "key": "rust",
        "ko": "러스트",
        "en": "burnt rust orange",
        "hue": "orange"
       },
       {
        "key": "chocolate",
        "ko": "초콜릿",
        "en": "deep chocolate brown",
        "hue": "brown"
       },
       {
        "key": "burgundy",
        "ko": "버건디",
        "en": "dark burgundy",
        "hue": "red"
       },
       {
        "key": "sand",
        "ko": "샌드",
        "en": "warm sand beige",
        "hue": "brown"
       }
      ]
     },
     {
      "key": "mono",
      "ko": "모노톤 블랙",
      "en": "a monochrome palette of black and charcoal with at most one white or grey accent",
      "shades": [
       {
        "key": "jet",
        "ko": "블랙",
        "en": "solid jet black",
        "hue": "black"
       },
       {
        "key": "charcoal",
        "ko": "차콜",
        "en": "charcoal grey",
        "hue": "grey"
       },
       {
        "key": "black_white",
        "ko": "블랙 앤 화이트",
        "en": "black with a single crisp white accent",
        "hue": "black"
       },
       {
        "key": "graphite",
        "ko": "그래파이트",
        "en": "graphite grey with black trim",
        "hue": "grey"
       }
      ]
     },
     {
      "key": "jewel",
      "ko": "주얼톤",
      "en": "rich jewel tones such as emerald, sapphire, amethyst or wine red",
      "shades": [
       {
        "key": "emerald",
        "ko": "에메랄드",
        "en": "deep emerald green",
        "hue": "green"
       },
       {
        "key": "sapphire",
        "ko": "사파이어",
        "en": "deep sapphire blue",
        "hue": "blue"
       },
       {
        "key": "amethyst",
        "ko": "자수정",
        "en": "deep amethyst purple",
        "hue": "purple"
       },
       {
        "key": "wine",
        "ko": "와인",
        "en": "deep wine red",
        "hue": "red"
       },
       {
        "key": "teal",
        "ko": "딥 틸",
        "en": "deep peacock teal",
        "hue": "teal"
       },
       {
        "key": "topaz",
        "ko": "토파즈",
        "en": "deep topaz gold",
        "hue": "yellow"
       }
      ]
     },
     {
      "key": "denim",
      "ko": "데님 · 인디고",
      "en": "denim blues and indigo, with white or cream as the only second colour",
      "shades": [
       {
        "key": "light_wash",
        "ko": "연청",
        "en": "light-wash denim blue",
        "hue": "blue"
       },
       {
        "key": "mid_wash",
        "ko": "중청",
        "en": "mid-wash denim blue",
        "hue": "blue"
       },
       {
        "key": "indigo",
        "ko": "인디고",
        "en": "dark indigo denim",
        "hue": "blue"
       },
       {
        "key": "denim_white",
        "ko": "데님과 흰색",
        "en": "denim blue with crisp white",
        "hue": "blue"
       },
       {
        "key": "chambray",
        "ko": "샴브레이",
        "en": "pale chambray blue",
        "hue": "blue"
       }
      ]
     },
     {
      "key": "pattern",
      "ko": "무늬",
      "en": "a clear pattern such as a floral print, bold stripes, gingham or plaid, in two or three cheerful colours",
      "multi": true,
      "shades": [
       {
        "key": "floral",
        "ko": "꽃무늬",
        "en": "a small floral print in coral and cream",
        "hue": "orange"
       },
       {
        "key": "stripe",
        "ko": "줄무늬",
        "en": "bold navy-and-white stripes",
        "hue": "blue"
       },
       {
        "key": "gingham",
        "ko": "깅엄",
        "en": "red-and-white gingham",
        "hue": "red"
       },
       {
        "key": "plaid",
        "ko": "체크",
        "en": "green-and-navy tartan plaid",
        "hue": "green"
       },
       {
        "key": "polka",
        "ko": "물방울",
        "en": "black-and-white polka dots",
        "hue": "black"
       },
       {
        "key": "leaf",
        "ko": "잎무늬",
        "en": "a tropical leaf print in green and sunny yellow",
        "hue": "green"
       },
       {
        "key": "lilac_stripe",
        "ko": "라일락 줄무늬",
        "en": "lilac-and-white stripes",
        "hue": "purple"
       }
      ]
     },
     {
      "key": "neutral",
      "ko": "화이트 · 뉴트럴",
      "en": "clean neutrals such as white, ivory, oatmeal or soft grey",
      "shades": [
       {
        "key": "white",
        "ko": "화이트",
        "en": "crisp white",
        "hue": "white"
       },
       {
        "key": "ivory",
        "ko": "아이보리",
        "en": "warm ivory",
        "hue": "white"
       },
       {
        "key": "oatmeal",
        "ko": "오트밀",
        "en": "soft oatmeal",
        "hue": "brown"
       },
       {
        "key": "soft_grey",
        "ko": "소프트 그레이",
        "en": "soft dove grey",
        "hue": "grey"
       },
       {
        "key": "stone",
        "ko": "스톤 베이지",
        "en": "pale stone beige",
        "hue": "brown"
       },
       {
        "key": "taupe",
        "ko": "토프",
        "en": "warm taupe",
        "hue": "brown"
       }
      ]
     },
     {
      "key": "metallic",
      "ko": "메탈릭",
      "en": "a metallic finish such as champagne gold, rose gold, liquid silver or gunmetal",
      "shades": [
       {
        "key": "champagne_gold",
        "ko": "샴페인 골드",
        "en": "shimmering champagne-gold metallic",
        "hue": "yellow"
       },
       {
        "key": "rose_gold",
        "ko": "로즈 골드",
        "en": "soft rose-gold metallic",
        "hue": "pink"
       },
       {
        "key": "liquid_silver",
        "ko": "리퀴드 실버",
        "en": "liquid silver metallic",
        "hue": "grey"
       },
       {
        "key": "gunmetal",
        "ko": "건메탈",
        "en": "dark gunmetal metallic",
        "hue": "grey"
       },
       {
        "key": "bronze_metal",
        "ko": "브론즈",
        "en": "burnished bronze metallic",
        "hue": "brown"
       },
       {
        "key": "copper_metal",
        "ko": "코퍼",
        "en": "polished copper metallic",
        "hue": "orange"
       }
      ]
     },
     {
      "key": "neon",
      "ko": "네온 · 형광",
      "en": "one fluorescent neon colour such as neon lime, hot pink or electric blue",
      "shades": [
       {
        "key": "neon_lime",
        "ko": "네온 라임",
        "en": "neon lime green",
        "hue": "green"
       },
       {
        "key": "hot_pink",
        "ko": "핫핑크",
        "en": "hot neon pink",
        "hue": "pink"
       },
       {
        "key": "electric_blue",
        "ko": "일렉트릭 블루",
        "en": "vivid electric blue",
        "hue": "blue"
       },
       {
        "key": "neon_orange",
        "ko": "네온 오렌지",
        "en": "fluorescent neon orange",
        "hue": "orange"
       },
       {
        "key": "acid_yellow",
        "ko": "애시드 옐로",
        "en": "acid neon yellow",
        "hue": "yellow"
       },
       {
        "key": "ultraviolet",
        "ko": "울트라 바이올렛",
        "en": "vivid ultraviolet purple",
        "hue": "purple"
       }
      ]
     },
     {
      "key": "dusty",
      "ko": "더스티 · 뮤트",
      "en": "soft muted dusty tones such as dusty blue, sage, lilac or clay pink",
      "shades": [
       {
        "key": "dusty_blue",
        "ko": "더스티 블루",
        "en": "muted dusty blue",
        "hue": "blue"
       },
       {
        "key": "dusty_sage",
        "ko": "더스티 세이지",
        "en": "dusty grey-sage green",
        "hue": "green"
       },
       {
        "key": "dusty_lilac",
        "ko": "더스티 라일락",
        "en": "dusty muted lilac",
        "hue": "purple"
       },
       {
        "key": "muted_coral",
        "ko": "뮤트 코랄",
        "en": "soft muted coral",
        "hue": "orange"
       },
       {
        "key": "clay_pink",
        "ko": "클레이 핑크",
        "en": "soft clay pink",
        "hue": "pink"
       },
       {
        "key": "mushroom",
        "ko": "머쉬룸 그레이지",
        "en": "mushroom greige",
        "hue": "brown"
       }
      ]
     },
     {
      "key": "deep",
      "ko": "딥 다크",
      "en": "deep dark tones such as midnight navy, pine green, oxblood or aubergine",
      "shades": [
       {
        "key": "midnight_navy",
        "ko": "미드나잇 네이비",
        "en": "deep midnight navy",
        "hue": "blue"
       },
       {
        "key": "pine",
        "ko": "파인 그린",
        "en": "dark pine green",
        "hue": "green"
       },
       {
        "key": "oxblood",
        "ko": "옥스블러드",
        "en": "deep oxblood red",
        "hue": "red"
       },
       {
        "key": "aubergine",
        "ko": "오베르진",
        "en": "dark aubergine purple",
        "hue": "purple"
       },
       {
        "key": "espresso",
        "ko": "에스프레소",
        "en": "dark espresso brown",
        "hue": "brown"
       },
       {
        "key": "ink_teal",
        "ko": "잉크 틸",
        "en": "deep ink teal",
        "hue": "teal"
       }
      ]
     },
     {
      "key": "twotone",
      "ko": "투톤 대비",
      "en": "two clearly contrasting colours such as navy and crisp white, black and camel, or cherry red and cream",
      "multi": true,
      "line": " — in two clearly contrasting colours, {color}, each on its own piece or panel; both colours read clearly at first glance",
      "shades": [
       {
        "key": "navy_white",
        "ko": "네이비 · 화이트",
        "en": "navy blue and crisp white",
        "hue": "blue",
        "hues": ["blue", "white"]
       },
       {
        "key": "black_camel",
        "ko": "블랙 · 카멜",
        "en": "black and warm camel",
        "hue": "black",
        "hues": ["black", "brown"]
       },
       {
        "key": "red_cream",
        "ko": "체리 레드 · 크림",
        "en": "cherry red and cream",
        "hue": "red",
        "hues": ["red", "white"]
       },
       {
        "key": "green_ivory",
        "ko": "포레스트 그린 · 아이보리",
        "en": "forest green and ivory",
        "hue": "green",
        "hues": ["green", "white"]
       },
       {
        "key": "cobalt_lemon",
        "ko": "코발트 · 레몬",
        "en": "cobalt blue and lemon yellow",
        "hue": "blue",
        "hues": ["blue", "yellow"]
       },
       {
        "key": "choc_pink",
        "ko": "초콜릿 · 파우더 핑크",
        "en": "chocolate brown and powder pink",
        "hue": "brown",
        "hues": ["brown", "pink"]
       },
       {
        "key": "charcoal_mustard",
        "ko": "차콜 · 머스터드",
        "en": "charcoal grey and mustard yellow",
        "hue": "grey",
        "hues": ["grey", "yellow"]
       },
       {
        "key": "burgundy_blush",
        "ko": "버건디 · 블러시",
        "en": "burgundy and blush pink",
        "hue": "red",
        "hues": ["red", "pink"]
       }
      ]
     },
     {
      "key": "tonal",
      "ko": "톤온톤",
      "en": "layered tones of one colour, light to dark, such as sage, olive and pine greens",
      "multi": true,
      "line": " — in {color}, lighter and darker shades of one colour on different pieces; the tonal layering reads clearly at first glance",
      "shades": [
       {
        "key": "tonal_green",
        "ko": "그린 톤온톤",
        "en": "layered greens — sage, olive and deep pine",
        "hue": "green",
        "hues": ["green"]
       },
       {
        "key": "tonal_blue",
        "ko": "블루 톤온톤",
        "en": "layered blues — sky, cornflower and navy",
        "hue": "blue",
        "hues": ["blue"]
       },
       {
        "key": "tonal_pink",
        "ko": "핑크 톤온톤",
        "en": "layered pinks — blush, rose and deep berry",
        "hue": "pink",
        "hues": ["pink"]
       },
       {
        "key": "tonal_brown",
        "ko": "브라운 톤온톤",
        "en": "layered browns — sand, camel and chocolate",
        "hue": "brown",
        "hues": ["brown"]
       },
       {
        "key": "tonal_purple",
        "ko": "퍼플 톤온톤",
        "en": "layered purples — lilac, lavender and plum",
        "hue": "purple",
        "hues": ["purple"]
       },
       {
        "key": "tonal_grey",
        "ko": "그레이 톤온톤",
        "en": "layered greys — dove, slate and charcoal",
        "hue": "grey",
        "hues": ["grey"]
       }
      ]
     },
     {
      "key": "pop",
      "ko": "뉴트럴 + 포인트",
      "en": "a neutral base with one bright accent piece, such as crisp white with a cherry-red piece",
      "multi": true,
      "line": " — {color}; the single accent piece stands out clearly at first glance",
      "shades": [
       {
        "key": "white_red",
        "ko": "화이트 + 레드 포인트",
        "en": "mostly crisp white with one bright cherry-red piece or trim",
        "hue": "white",
        "hues": ["white", "red"]
       },
       {
        "key": "black_cobalt",
        "ko": "블랙 + 코발트 포인트",
        "en": "mostly black with one cobalt-blue piece or trim",
        "hue": "black",
        "hues": ["black", "blue"]
       },
       {
        "key": "oat_emerald",
        "ko": "오트밀 + 에메랄드 포인트",
        "en": "mostly oatmeal beige with one emerald-green piece or trim",
        "hue": "brown",
        "hues": ["brown", "green"]
       },
       {
        "key": "grey_pink",
        "ko": "그레이 + 핫핑크 포인트",
        "en": "mostly dove grey with one hot-pink piece or trim",
        "hue": "grey",
        "hues": ["grey", "pink"]
       },
       {
        "key": "navy_yellow",
        "ko": "네이비 + 옐로 포인트",
        "en": "mostly navy with one sunflower-yellow piece or trim",
        "hue": "blue",
        "hues": ["blue", "yellow"]
       },
       {
        "key": "camel_burgundy",
        "ko": "카멜 + 버건디 포인트",
        "en": "mostly camel with one burgundy piece or trim",
        "hue": "brown",
        "hues": ["brown", "red"]
       },
       {
        "key": "ivory_teal",
        "ko": "아이보리 + 틸 포인트",
        "en": "mostly ivory with one deep-teal piece or trim",
        "hue": "white",
        "hues": ["white", "teal"]
       }
      ]
     },
     {
      "key": "block",
      "ko": "컬러 블록",
      "en": "bold colour-blocking in three colours such as tangerine, teal and white",
      "multi": true,
      "line": " — colour-blocked in {color}, bold separate panels of each; every colour reads clearly at first glance",
      "shades": [
       {
        "key": "block_tangerine",
        "ko": "탠저린 · 틸 · 화이트",
        "en": "tangerine, teal and white",
        "hue": "orange",
        "hues": ["orange", "teal", "white"]
       },
       {
        "key": "block_fuchsia",
        "ko": "푸크시아 · 코발트 · 레몬",
        "en": "fuchsia, cobalt and lemon yellow",
        "hue": "pink",
        "hues": ["pink", "blue", "yellow"]
       },
       {
        "key": "block_red",
        "ko": "레드 · 네이비 · 화이트",
        "en": "red, navy and white",
        "hue": "red",
        "hues": ["red", "blue", "white"]
       },
       {
        "key": "block_mustard",
        "ko": "머스터드 · 러스트 · 크림",
        "en": "mustard, rust and cream",
        "hue": "yellow",
        "hues": ["yellow", "orange", "white"]
       },
       {
        "key": "block_mint",
        "ko": "민트 · 라일락 · 버터",
        "en": "mint, lilac and butter yellow",
        "hue": "green",
        "hues": ["green", "purple", "yellow"]
       }
      ]
     }
    ],
    "colorLine": " — in {color}; the outfit colour reads clearly at first glance",
    "colorFixed": "\\b(?:black|white|red|green|denim|cream|navy|pink|blue|grey|gray|pastel|crimson|scarlet|ivory|beige|floral|striped|stripes|plaid|gingham|leopard|camo|camouflage|tartan|polka)\\b",
    "deniers": [
     {
      "key": "d40",
      "ko": "40데니어 — 얇게 비침",
      "top": 40,
      "legs": 25
     },
     {
      "key": "d60",
      "ko": "60데니어 — 은은히 비침",
      "top": 60,
      "legs": 40
     },
     {
      "key": "d80",
      "ko": "80데니어 — 살짝 비침",
      "top": 80,
      "legs": 60
     }
    ],
    "denierLine": "; fabric weight — its knit or thin-fabric pieces (a top, an inner top or a knit dress) are {top}-denier yarn, semi-sheer so her skin tone and body line show softly through, with a fully opaque lining over the bust and the hips; any tights or stockings are sheer {legs}-denier nylon; shorts, skirts, leather, denim and other heavy materials stay opaque",
    "denierFit": "\\b(?:knit|knitted|sweater|cardigan|jumper|pullover|tights|stockings?|pantyhose|leggings|mesh|chiffon|tulle|jersey|ribbed|tee|t-shirt|tank top|camisole|cami|blouse|leather)\\b",
    "denierSkip": "\\b(?:bikini|swimsuit|swimwear|swim|lingerie|bralette|bra|corset|garter|negligee|babydoll)\\b",
    "situations": [
     {
      "key": "wet",
      "ko": "젖은 옷 — 비 · 물 튐",
      "en": "a sudden rain shower or a splash of water has just soaked her clothes — the damp fabric clings to her body line and darkens in patches, a few wet strands of hair stick to her neck and cheek; the fabric stays opaque",
      "enIn": "a splash of water has just soaked her clothes — the damp fabric clings to her body line and darkens in patches, a few wet strands of hair stick to her neck and cheek; the fabric stays opaque",
      "fit": ".",
      "skip": "\\b(?:bikini|swimsuit|swimwear|swim|monokini|towel|bathrobe|sauna|onsen|jjimjilbang)\\b"
     },
     {
      "key": "wind",
      "ko": "바람에 날림",
      "en": "a strong gust of wind catches her clothes — the hem and every loose piece of fabric lift and flutter, pressing tight against her body line on the windward side, her hair blown to one side",
      "fit": "\\b(?:skirt|miniskirt|dress|gown|shirt|blouse|robe|coat|trench|cardigan|cape|cloak|scarf|shawl|hanfu|kimono|yukata|qipao|hanbok|chiffon|tulle|slip|kaftan|sarong|pareo|wrap|drape|draped|chiton|peplos|veil|sash|flowing|wide-leg|culottes)\\b",
      "skip": "",
      "not_has": [
       "indoor"
      ]
     },
     {
      "key": "undone",
      "front": true,
      "ko": "반쯤 푼 차림",
      "en": "she wears her top half undone — the zip or the top buttons open much lower than usual, so the neckline falls open over her collarbones and the inner curve of her chest, the loose edges slipping apart",
      "fit": "\\b(?:shirt|blouse|jacket|zip|zipped|zip-up|hoodie|jumpsuit|catsuit|cardigan|buttons?|button-up|button-down|coat|blazer|track|tracksuit|overalls|parka|bomber|vest|waistcoat|uniform|leather jacket|flight suit|robe)\\b",
      "skip": "\\b(?:bikini|swimsuit|lingerie|bralette)\\b"
     },
     {
      "key": "strap",
      "ko": "흘러내린 어깨끈",
      "en": "one strap — or one side of the neckline — has slipped down off her shoulder, baring that whole shoulder and the top of her arm; she leaves it as it is",
      "fit": "\\b(?:straps?|strappy|cami|camisole|slip|tank|dress|sundress|gown|off-shoulder|sweater|knit|jumper|tee|t-shirt|top|crop|bra|bralette|bodysuit|leotard|chemise|nightgown|nightdress|negligee|babydoll|corset|bustier|halter|blouse)\\b",
      "skip": ""
     },
     {
      "key": "knot",
      "front": true,
      "frames": ["waist_up", "three_quarter", "full_body", "environmental"],
      "ko": "밑단을 묶어 올림",
      "en": "she has knotted the hem of her top up under her bust to keep it out of the way, baring her midriff and waist",
      "fit": "\\b(?:shirt|tee|t-shirt|blouse|top|tank|sweater|knit|jumper|jersey|hoodie|flannel)\\b",
      "skip": "\\b(?:bikini|swimsuit|swimwear|lingerie|bralette|dress|gown|bodysuit|leotard|corset|bustier|crop|cropped|knotted|bandeau)\\b"
     },
     {
      "key": "waist_tied",
      "frames": ["waist_up", "three_quarter", "full_body", "environmental"],
      "ko": "겉옷을 허리에 묶음",
      "en": "she has slipped her outer layer off and tied it around her waist by its sleeves, leaving only the fitted inner top over her bare shoulders and arms",
      "fit": "\\b(?:jacket|hoodie|cardigan|blazer|coverall|jumpsuit|flannel|overshirt|bomber|track|tracksuit|windbreaker)\\b",
      "skip": "\\b(?:bikini|swimsuit|swimwear|lingerie)\\b"
     },
     {
      "key": "sweat",
      "ko": "더위에 밴 땀",
      "en": "the heat of the place has left a fine sheen on her skin, her top clinging lightly at the collar and the small of her back, a few damp strands at her temples; the fabric stays opaque",
      "fit": ".",
      "skip": "\\b(?:towel|bathrobe|coat|parka|fur)\\b",
      "groups": [
       "spa",
       "sports"
      ],
      "place_rx": "furnace|kiln|sauna|oven|forge|desert|dune|greenhouse|kitchen|galley|gym|hot spring|steam|boiler|stove|jungle|oasis|ranch|summer|saltpan|salt pan|dance"
     },
     {
      "key": "sheer_light",
      "ko": "역광에 비친 실루엣",
      "en": "strong light from behind passes through the thin outer fabric, so the outline of her figure shows as a soft silhouette inside it; the inner layer stays fully opaque",
      "fit": "\\b(?:dress|sundress|skirt|shirt|blouse|robe|chiffon|slip|kaftan|linen|tunic|gown|hanfu|drape|draped|chiton|sarong|pareo|nightgown|negligee|yukata)\\b",
      "skip": "\\b(?:leather|denim|bikini|swimsuit|swimwear|latex|vinyl|armou?r)\\b",
      "needs_any": [
       "window",
       "sky"
      ],
      "not_has": [
       "night"
      ]
     },
     {
      "key": "slit",
      "ko": "움직임에 벌어진 트임",
      "en": "the slit or wrap of her skirt has fallen open along one thigh with her movement, baring that leg up to the hip line; the fabric stays in place",
      "fit": "\\b(?:slit|wrap|wrapped|qipao|cheongsam|kimono|yukata|sarong|pareo|robe|hanfu|gown|kaftan|side-tie)\\b",
      "skip": "\\b(?:bikini|swimsuit|trousers|pants|jeans|shorts)\\b",
      "postures": [
       "walk",
       "step_up",
       "sit_chair",
       "sit_edge",
       "sit_sideways",
       "half_kneel",
       "kneel"
      ],
      "frames": [
       "three_quarter",
       "full_body",
       "environmental"
      ]
     },
     {
      "key": "sleeves_up",
      "front": true,
      "ko": "소매를 걷고 단추 하나를 풂",
      "en": "mid-task she has pushed her sleeves up above the elbows and opened one more button at the collar, baring her forearms and collarbones",
      "fit": "\\b(?:shirt|blouse|coat|jacket|uniform|coverall|jumpsuit|robe|cardigan|overshirt|lab coat)\\b",
      "skip": "\\b(?:bikini|swimsuit|swimwear|lingerie|bralette|sleeveless|strapless|bandeau)\\b"
     },
     {
      "key": "tie_loose",
      "front": true,
      "ko": "넥타이 · 스카프를 풀어 내림",
      "en": "she has pulled her tie or neck scarf loose and let it hang open, the collar unfastened over her collarbones",
      "fit": "\\b(?:tie|necktie|scarf|neckerchief|bow tie|ribbon tie|uniform|suit|blazer)\\b",
      "skip": "\\b(?:bikini|swimsuit|swimwear|lingerie)\\b"
     },
     {
      "key": "splash",
      "ko": "물보라를 뒤집어씀(워터파크)",
      "en": "a wave or a burst of spray from the slide has just broken over her — water streams down her skin and drips from her hair and chin, droplets glittering, the fabric slick and clinging to her body line; the fabric stays opaque",
      "fit": ".",
      "skip": "\\b(?:towel|bathrobe|coat|parka|fur)\\b",
      "place_rx": "water park|wave pool|water slide"
     },
     {
      "key": "snow_flurry",
      "front": true,
      "ko": "눈발 속에 반쯤 연 지퍼",
      "en": "snow flurries swirl around her after a fast run — flakes caught in her hair and lashes, cheeks flushed, and her front zip has come down halfway to cool off, the collar falling open over the fitted layer beneath",
      "fit": "\\b(?:jacket|ski|parka|coat|suit|zip|zip-up|hoodie|anorak|puffer|sweater)\\b",
      "skip": "\\b(?:bikini|swimsuit|swimwear|lingerie)\\b",
      "not_has": [
       "indoor"
      ],
      "place_rx": "ski slope|snowy|sledding|snow dome"
     },
     {
      "key": "ride_wind",
      "ko": "놀이기구가 일으킨 바람",
      "en": "the rush of air from a ride sweeping past right behind her whips her hair back and presses her clothes flat against her body line, the hem and every loose piece of fabric fluttering hard",
      "fit": "\\b(?:skirt|miniskirt|dress|gown|shirt|blouse|robe|coat|cardigan|cape|scarf|chiffon|tulle|slip|kaftan|sarong|pareo|wrap|flowing|wide-leg|culottes)\\b",
      "skip": "",
      "not_has": [
       "indoor"
      ],
      "place_rx": "roller coaster|carousel|amusement park|fairground|water slide|chairlift"
     },
     {
      "key": "cheer_spray",
      "ko": "응원석 물세례",
      "en": "a summer cheering spray fired over the stands has caught her — her top darkened in damp patches and clinging to her body line, droplets beading on her collarbones and arms; the fabric stays opaque",
      "fit": ".",
      "skip": "\\b(?:bikini|swimsuit|swimwear|swim|monokini|towel|bathrobe|coat|parka|fur)\\b",
      "needs_any": [
       "sky"
      ],
      "place_rx": "stadium|stands of"
     },
     {
      "key": "dryer_gust",
      "front": true,
      "ko": "드라이어 바람",
      "en": "the warm blast of a hair dryer lifts her hair in a loose cloud and flutters her loose neckline open over her collarbones",
      "fit": "\\b(?:shirt|blouse|robe|gown|cape|slip|dress|camisole|cami|wrap|kimono|top|tee|knit|sweater)\\b",
      "skip": "",
      "place_rx": "hair salon|changing room|dressing room|dressing chamber|grooming suite"
     }
    ],
    "situLine": "; right now — {en}",
    "creatures": {
     "none": "Any animal or creature that belongs to the place stays separate from her at its own natural scale — never touching, held by or merged with her body.",
     "background": "Animals of this place appear only in the background — behind glass, fences or at a distance, at natural scale, never touching or merged with her."
    },
    "event": {
     "line": "EVENT — the picture is about this instant, caught mid-way: {event}.",
     "action": "ACTION: she is caught in the middle of the event, not posing for anyone — her whole body, both hands and her gaze do what the event needs; one clear, readable action. She does not look at or play to the camera unless the event makes her; no display stance — no wide-planted legs, cocked hip or arched back held for the viewer — her legs and weight move with the event, mid-step, braced, leaning or off balance. Her face shows what the event makes her feel.",
     "actionClose": "ACTION: she is caught in the middle of the event, not posing for anyone — her face, hands and shoulders do what the event needs, and the cause of the event is right there in the frame with her; one clear, readable action, the framing stays as close as COMPOSITION says. She does not look at or play to the camera unless the event makes her. Her face shows what the event makes her feel.",
     "gaze": "GAZE: her eyes are on whatever the event is about — what she reaches for, looks up at, catches or reacts to — never on the viewer; her face turns with them.",
     "gazeClosed": "GAZE: her eyes stay closed as the event describes; her face turns toward it, never toward the viewer.",
     "wide": "she takes up no more than about a third of the frame, so the event and the place read first",
     "figure": "ONE MAIN FIGURE: she is the only character in focus; the people around her belong to the same event and react to it — {world} — same ground, light and style, sized for their distance, never posing beside her or facing the camera. No logo, no watermark, no speech bubble, no frame border. No readable text or numbers.",
     "expr": " Show it clearly — the feeling of the event reads at once in her brows, eyes and mouth; her face shape and features stay exactly as in the attached image."
    },
    "handBusy": "her own {side} hand is in PROP",
    "propOne": "with her own {side} hand she {action}; it is all she holds",
    "propBoth": "with both hands she {action} — her own right hand {right}, her own left hand {left}",
    "propStage": "she {action}",
    "staging": "STAGING: her hands, arms and legs, and whatever she leans on, sits against or rests on, are left to you — choose them so this moment reads naturally in this place; each hand does one thing only; she is inside her own moment, not holding a display pose for the viewer. Her posture, body direction, head turn, camera height and gaze stay exactly as the lines above set them.",
    "signatureProp": "{hold}",
    "glasses": "; she wears thin-framed glasses",
    "worldPlace": "the place named in WORLD",
    "life": {
     "season": "Season: {en}.",
     "seasonIn": "Season: {en} — but she is indoors: show the season only through a window or in her clothing; no blossoms, petals, falling leaves, snow or trees inside the room.",
     "weather": "Weather: {en}.",
     "around": "Around her, as her world makes them: {props}.",
     "avoid": "Avoid: {list}.",
     "avoidWorld": "Nothing from our present day in her world: {list}."
    },
    "cosplay": {
     "short": "Costume: her outfit itself shows that character — the costume's recognisable colours, shapes and parts at first glance, rebuilt as a glamorous adult outfit. She is a real woman wearing a cosplay of that character, not the character: her face, hair colour and body stay exactly as in the attached image — never the character's face, body, creature shape, logo or readable text. Leave behind everything she wears in the attached image — no crown, tiara, helmet, feathers, headpiece, armour or regalia from it, and not the object she holds in it; only the costume's own pieces.",
     "shortModest": "Costume: her outfit itself shows that character — the costume's recognisable colours, shapes and parts at first glance, worn by the adult woman herself. She is a real woman wearing a cosplay of that character, not the character: her face, hair colour and body stay exactly as in the attached image — never the character's face, body, creature shape, logo or readable text. Leave behind everything she wears in the attached image — no crown, tiara, helmet, feathers, headpiece, armour or regalia from it, and not the object she holds in it; only the costume's own pieces.",
     "signature": "Signature item: whatever the tailoring, keep {character}'s single most recognisable signature item or detail clearly visible — the piece fans know the character by at first glance (a trademark accessory, emblem, prop replica or colour mark)."
    },
    "short": {
     "output": "Output: one vertical 2:3 image, 1024×1536.",
     "outputs": {
      "2:3": "Output: one vertical 2:3 image, 1024×1536.",
      "1:1": "Output: one square 1:1 image, 1024×1024.",
      "3:2": "Output: one horizontal 3:2 image, 1536×1024."
     },
     "input": "Use the attached image as the reference — her {world_en} world picture: the same adult woman — {who} — seen off duty in her everyday life. Keep her face, eye colour, hair colour, skin tone and body exactly; change only her clothes, pose and place. Do not reuse earlier conversation images.",
     "who": "{intro}, as a woman",
     "beauty": "She is strikingly beautiful and refined — harmonious features, clear luminous skin, graceful posture — while her own face stays distinct: her face shape, eyes, brows, nose and lips follow the attached image, not a generic pretty face.",
     "face": "Face: exactly the attached image's face — the same short midface and face length-to-width ratio; the camera angle, pose, bangs or a headpiece never make her face look longer or her jaw heavier.",
     "keep": "Keep this rendering exactly as in the attached image — the same finish, line, shading, skin and colour treatment.",
     "expose": {
      "bold": "worn with maximal styling presence — the chosen outfit worn in its most revealing version — a deep neckline with natural cleavage, bare shoulders, a cropped or open-back cut, a short hem or high slit showing the thighs, as far as the outfit allows, skin clearly showing",
      "moderate": "some exposed shoulders, arms or lower legs",
      "low": "mostly covered"
     },
     "body": "following her own figure exactly as in the attached image — her build and proportions unchanged; intimate areas covered",
     "headwear": "Leave behind the outfit, armour, equipment and the weapon she wears or holds in the attached image — only her signs named below carry over, each one small; her hair is styled for the everyday outfit.",
     "headwearWorn": "Leave behind the outfit, armour and the weapon she wears or holds in the attached image, and her worn equipment ({worn}) — none of it on her back, at her waist or trailing behind her; only her signs named below carry over, each one small; her hair is styled for the everyday outfit.",
     "human": "Her body is fully human — no animal ears, tail, horns, wings or scale-flakes grow from her body.",
     "humanTrail": " Nothing tail-, wing- or fin-like trails or fans out behind her.",
     "avoidBody": "animal ears or a tail on her",
     "worldLook": "Her own look in this world carries over from the attached image — {parts}.",
     "worldLookMakeup": "makeup: {makeup}",
     "worldLookSkin": "skin marks: {skin}, flat on the skin",
     "worldStyle": "WORLD STYLE: {base}{group} Small touches of her world: {touches}. Any print or colour is rendered the way her world makes it — {prints}. The cut, cover and skin in the Outfit line stay exactly as written; only how the outfit is made, trimmed and styled belongs to her world.",
     "worldStyleGroup": " For this outfit: {group}.",
     "worldStyleFree": "WORLD STYLE (required): {base} Whatever outfit you design, make it the way her world makes clothes{group}; add small touches of her world: {touches}. Prints and colours follow her world — {prints}.",
     "worldStyleFreeGroup": " — for this family, {group}",
     "headwearLore": "Leave behind the outfit and the object she holds in the attached image; her hair is styled for the everyday outfit.",
     "worldColours": "WORLD COLOURS: this everyday outfit wears the same colour combination as her outfit in the attached image — {palette}. Its dominant colour is the main colour of this outfit, the other colours go on secondary pieces and the accent colour appears only as small accents; only the colours carry over — an everyday outfit, not the costume.",
     "worldColoursImage": "WORLD COLOURS: this everyday outfit wears the same colour combination as her outfit in the attached image — its dominant colour as the main colour of this outfit, the other colours on secondary pieces and the accent colour only as small accents; only the colours carry over — an everyday outfit, not the costume.",
     "worldDetail": "WORLD DETAIL: one signature pattern, trim or motif from the clothes she wears in the attached image (not her headpiece, weapon or worn equipment) returns in this everyday outfit as a print, trim, embroidery or small panel — only the motif, never the costume, armour, headpiece or regalia itself.",
     "leaveMotif": " Those pieces stay behind; only one motif of her outfit returns, as a pattern, the way the WORLD DETAIL line says.",
     "light": "Light: the place's own light, lit and coloured the way this style renders light and skin.",
     "end": "One figure in focus, natural hands with five fingers, any background people adults, no text, numbers, logo or watermark.",
     "endCompanion": "One woman in focus with exactly one animal companion as the scene describes — a separate animal at its own natural scale, its body never merged with hers, not a second human; no other animals. Natural hands with five fingers, no text, numbers, logo or watermark.",
     "endEvent": "One figure in focus; the people around her belong to the same event and react to it — {world} — sized for their distance, never posing beside her or facing the camera. Natural hands with five fingers, no text, numbers, logo or watermark.",
     "exprEvent": "Show it clearly — the feeling of the event reads at once in her brows, eyes and mouth."
    }
   },
   "FREE_DESIGN": {
    "head": "FREE DESIGN: design the place, activity, pose, framing and outfit yourself. Start from her world and her own story — her people and their marks, her homeland, her calling and the deeds she is known for — and her own traits, and show an everyday moment that is unexpected yet feels natural for her. Make it fresh through the situation and what she is doing, not through more decoration. Avoid scenes like the recent ones listed below. Keep her face, the art style and the body and anatomy rules exactly as stated. Before drawing, write your design into the lines below, then draw it. In your pose, give each hand one job only and say plainly where each arm goes; avoid poses where it is unclear which shoulder an arm comes from — an arm behind her back, behind her head or pinned under her body — and never state where a foot sits under water. Do not make it another small repair, adjusting, measuring or sorting task at a workbench, repair stall, equipment room or locker room — those scenes are already in our own list; choose another kind of everyday moment (rest, play, a meal, travel, weather, getting ready, simply being in the place). Show one moment only — never pair a calm, nothing-happens moment (no accident, all is well) with a mishap or event in the same Activity. Write Framing for this image's own aspect ratio, the one in the Output or FRAME line — never name another ratio or orientation. Choose a framing that keeps everything your Activity depends on fully in view — if it happens at her feet or on the ground, show her feet and that ground. Only your filled lines (Place, Activity, Pose, Framing, Outfit) and the fixed time, situation and world lines reach the image model — the guidance lines in this block do not — so write the event, the situation and the outfit family you chose into your own lines.",
    "recent": "Recent scenes to avoid: {recent}.",
    "often": "Used often lately in this atelier — pick something else: {often}.",
    "oftenMotifs": [
     {
      "key": "race",
      "en": "races or contests",
      "rx": "\\brac(?:e|es|ing)\\b|relay|contest|tournament|competition|championship|finish (?:line|gate|arch|bell|ring)"
     },
     {
      "key": "ring_toss",
      "en": "ring toss",
      "rx": "ring[- ]toss|\\bhoops?\\b|rope[- ]loop|\\bquoits?\\b"
     },
     {
      "key": "paper_boat",
      "en": "paper boats",
      "rx": "paper[- ]boats?|(?:toy|model|tiny|little|miniature|small)(?: [\\w-]+)? boats?\\b|boat[- ]race"
     },
     {
      "key": "confetti",
      "en": "confetti or streamers",
      "rx": "confetti|streamers?|garlands?|party popper|bunting|paper petals"
     },
     {
      "key": "petals",
      "en": "petal showers",
      "rx": "(?:shower|swirl|cloud|flurry|rain) of (?:[\\w-]+ )*?petals|petals? (?:drift|shower|rain|swirl)"
     },
     {
      "key": "balloon",
      "en": "balloons",
      "rx": "balloons?"
     },
     {
      "key": "kite",
      "en": "kites",
      "rx": "\\bkites?\\b"
     },
     {
      "key": "paper_fan",
      "en": "paper fans",
      "rx": "(?:paper|folding|folded) (?:[\\w-]+ )?fans?\\b"
     },
     {
      "key": "lantern",
      "en": "lanterns",
      "rx": "lanterns?"
     },
     {
      "key": "pancake",
      "en": "pancake flips",
      "rx": "pancakes?|cr[eê]pes?"
     },
     {
      "key": "pastry",
      "en": "cakes and pastries",
      "rx": "pastr|\\bcakes?\\b|croquembouche|confection|souffl|dough|\\bbread\\b|\\bbuns?\\b|cookies?|chocolate|candy|sugar"
     },
     {
      "key": "ice",
      "en": "shaved ice",
      "rx": "shaved[- ]ice|ice[- ]cream|gelato|soft[- ]serve"
     },
     {
      "key": "bubble",
      "en": "bubbles",
      "rx": "bubbles?\\b"
     },
     {
      "key": "glider",
      "en": "paper planes",
      "rx": "gliders?|paper (?:air)?planes?"
     },
     {
      "key": "note",
      "en": "folded notes",
      "rx": "(?:folded|blank|secret|love) (?:[\\w-]+ )?(?:notes?|envelopes?|letters?|cards?)\\b|message bottle"
     },
     {
      "key": "missed",
      "en": "missed departures",
      "rx": "\\bmissed\\b|last (?:bus|train|tram|ferry|boarding|carriage|cabin|caravan)|departing (?:ferry|train|tram|cabin|bus)|closing (?:[\\w-]+ )?doors?"
     },
     {
      "key": "umbrella",
      "en": "umbrellas",
      "rx": "umbrellas?"
     },
     {
      "key": "firework",
      "en": "fireworks",
      "rx": "fireworks?|sparklers?"
     },
     {
      "key": "origami",
      "en": "paper cranes",
      "rx": "paper cranes?|origami"
     },
     /* 2026-12-22 넷 더(붙잡기 · 옷자락 걸림 · 페리 · 아침 식탁 — GPT 세션 7,266장면을 세어 보니 12월 22 · 11 · 9 · 8%, 사용자 「셋 다 진행」) */
     {
      "key": "catch",
      "en": "last-second catches",
      "rx": "\\bcatch(?:es|ing)?\\b(?! (?:on|against|in|under|lightly)\\b)|\\blung(?:es?|ing)\\b"
     },
     {
      "key": "snag",
      "en": "snagged clothes",
      "rx": "\\b(?:snag\\w*|hook(?:s|ed)|trapped|pinched)\\b[^.;]{0,60}\\b(?:overskirt|skirt|wrap|sarong|apron|cape|hem|robe|sash|shawl|drape|sleeve|scarf|ribbon)\\b|\\b(?:rail|latch|hook|handle|chair|gate|door|turnstile|clasp|branch|hinge)\\b[^.;]{0,30}\\bcaught (?:the|her)\\b[^.;]{0,40}\\b(?:overskirt|skirt|wrap|sarong|apron|cape|hem|robe|sash|shawl|drape|sleeve)\\b|\\b(?:overskirt|skirt|wrap|sarong|apron|cape|hem|robe|sash|shawl|drape|sleeve|scarf|ribbon)\\b[^.;]{0,50}\\b(?:catch(?:es)?|caught|snag\\w*|hook\\w*|trapped|pinched|jammed)\\b[^.;]{0,20}\\b(?:on|in|under|between|against|beneath|by)\\b"
     },
     {
      "key": "ferry",
      "en": "ferries",
      "rx": "\\bferr(?:y|ies)\\b"
     },
     {
      "key": "breakfast",
      "en": "breakfasts",
      "rx": "\\bbreakfasts?\\b"
     }
    ],
    "recentNone": "none yet",
    "lines": [
     "Place: …",
     "Activity: …",
     "Pose: …",
     "Framing: …"
    ],
    "family": "Outfit family (required): {family} — any {family} outfit; you may pick one from our outfit catalog (outfit-catalog.md in this pack) or design your own, but prefer one that is not in it.",
    "situ": "Situation (required): right now — {situ}.",
    "familyNames": {
     "lingerie": "lingerie-inspired",
     "swimwear": "swimwear",
     "roleplay": "role-play costume"
    },
    "familyNot": "Not the same outfit as the one already in this set: {item}.",
    "situFree": "Situation (required): a situational exposure moment of your own design that fits the scene — prefer one that is not among ours: clothes soaked by rain or a splash, clothes caught by a strong gust of wind, a top worn half undone, a strap slipped off the shoulder, a hem knotted up under the bust, an outer layer tied around the waist, a sheen of sweat from heat, a backlit silhouette through thin fabric, a skirt slit fallen open, sleeves pushed up with one more button undone, a tie or scarf pulled loose.",
    "outfit": "Outfit: …",
    "outfitFree": "Outfit: … (a revealing, fashionable outfit that is not in our outfit catalog — outfit-catalog.md in this pack)",
    "event": "Event (required — kind: {kind}): above all, this is not an ordinary everyday moment. Build the scene around one event of this kind that is happening to her, or because of her, right now — born from her world's own daily life, weather or festivals, from her own story, or from her own personality (what would only happen to her, here?). Show it mid-way: what has just happened, what her whole body is doing about it, and how the place and the people around her react.",
    "eventDistance": "Event distance: close (chest-up, waist-up, face), cause and reaction both in frame, or wide; vary from the set's other events."
   },
   "SIGN": {
    "note": "신수 표지 줄(2026-12-05 사용자 결정 6) — 다섯 세계: 머리 장식은 늘 작은 머리 소품 하나로 · 무기는 들지 않고 그것을 본뜬 작은 장신구 하나(자리는 계획의 charm — 목 · 귀 · 손목 · 가방 · 허리, 머리 아님) · 입는 장비는 보통 컷 반쯤에 옷의 디테일 하나(계획의 worn — 수영복 · 란제리풍 · 옷 자유 · 갈래 자유 · 코스프레엔 없다). 코스프레엔 표지 셋 다 없다. 무기 손질 컷 · 90번 컷은 원래 장비 일부. 전승: 몸 특징(traits) + 신수 표지(sign_en)를 작은 장신구로",
    "head": "HEAD ORNAMENT: her headpiece from the attached image ({head}) shrinks into one small everyday hair item with the same motif and colours — a slim hair clip, a small comb or a hairpin a few centimetres long — worn in her hair; never the full headpiece itself.",
    "weaponOwn": "HER OWN WEAPON IN THIS EVENT: off duty she carries no weapon, and this cut is the exception because the EVENT line needs hers — {weapon}. It appears once, at its real size, doing only what the EVENT says; if it is a set, only the pieces the EVENT names. A calm everyday moment, no fighting and no threat toward the viewer; no second copy of it and no jewellery modelled on it.",
    "weaponItem": " The one exception is the object the EVENT line names: it is there as an ordinary tool, practice piece or keepsake, used exactly as the EVENT says.",
    "headAny": "HEAD ORNAMENT: whatever headpiece she wears in the attached image shrinks into one small everyday hair item with the same motif and colours — a slim hair clip, a small comb or a hairpin a few centimetres long — worn in her hair; never the full headpiece itself.",
    "wornAny": "WORN SIGN: one detail of her outfit echoes the equipment she wears in the attached image — a single trim, print, cut line or small attached piece in its colours and motif, woven into the everyday clothes; not the equipment itself.",
    "charm": "SIGNATURE ACCESSORY: off duty she carries no weapon — no staff, blade, gun, whip, spear, bow or shield in her hands, on her back or anywhere in the scene. Her weapon ({weapon}) appears only as one small accessory modelled on its shape and colours — {form} — a few centimetres long, clearly jewellery and not a usable weapon.",
    "charmLore": "SIGNATURE ACCESSORY: one small accessory carries her creature sign ({sign}) — {form} — a few centimetres long, clearly jewellery.",
    "forms": {
     "neck": "a pendant on a fine chain at her neck",
     "ear": "a pair of small drop earrings",
     "wrist": "a charm bracelet on her wrist",
     "bag": "a small charm hanging from her bag",
     "belt": "a small charm clipped at her belt or waistband"
    },
    "worn": "WORN SIGN: one detail of her outfit echoes her worn equipment from the attached image ({worn}) — a single trim, print, cut line or small attached piece in its colours and motif, woven into the everyday clothes; not the equipment itself.",
    "traits": "BODY: her {label} stay exactly as in the attached image — {traits}",
    "gear": "OFF-DUTY GEAR CARE: this cut is the one exception to her no-weapon rule — she quietly tends her own weapon at rest: {weapon}. A calm chore with no fighting and no threat toward the viewer. Her clothes stay an everyday under-layer; one or two pieces of her own equipment from the attached image may lie beside her, never her full armour or regalia.",
    "own": "OWN EQUIPMENT: in this cut her work may show parts of her own equipment from the attached image — her headpiece or a piece of her worn equipment — fitted to the work outfit; her weapon stays a small accessory unless her work names it.",
    "cosplay": "Her own signs stay out of this cosplay: no headpiece, worn equipment or weapon from the attached image, not even as a charm."
   },
   "OUTFIT_FREE": "Outfit: your own design — create a revealing, fashionable outfit for this place and moment, as daring as the scene allows: a figure-hugging cut with bare skin by design (neckline, shoulders, midriff or legs), styled with care. New design: before drawing, read our outfit catalog (outfit-catalog.md in this pack — every outfit type we already use) and design one that is NOT in it, then write that outfit into this line; it stays",
   "CASUAL_FIXED": {
    "axes": {
     "overall_intensity": "strong",
     "skin_exposure": "bold"
    },
    "aspect": "2:3"
   },
   "ASPECT_FRAME": {
    "2:3": "a vertical 2:3 (1024×1536)",
    "3:2": "a horizontal 3:2 (1536×1024)",
    "1:1": "a square 1:1 (1024×1024)",
    "9:16": "a tall vertical 9:16",
    "16:9": "a wide horizontal 16:9"
   },
   "CROP_EDGE": {
    "waist_up": "a waist-up shot — the bottom edge crosses her waist; hips, legs and feet are out of frame",
    "chest_up": "a chest-up shot — the bottom edge crosses just below her bust; waist, hips and legs are out of frame",
    "face_close": "a close-up — her face and hair fill most of the frame and the bottom edge crosses at her collarbones; nothing below the shoulders shows, and her hands and anything she holds stay below the frame unless raised to her face",
    "detail": "a detail shot — only the part of her the scene names fills the frame"
   },
   "CLOSE_FRAMES": [
    "waist_up",
    "chest_up",
    "face_close",
    "detail"
   ],
   "CLOSE_AXIS_GUIDES": {
    "skin_exposure": {
     "moderate": "some exposed shoulders or arms inside the crop, with the chest covered",
     "bold": "more bare shoulder and collarbone inside the crop; the crop stays exactly where CROP sets it and never moves down to show more; cover the chest"
    }
   },
   "LENS_GUIDES": {
    "wide24": [
     "24mm 광각: 주변 장소와 앞뒤 거리감이 넓게 드러나요. 가까운 손발이나 얼굴이 과장되지 않도록 억제해요.",
     "24mm-equivalent wide-angle impression with spacious environmental depth; use enough camera distance to avoid stretching the face or limbs."
    ],
    "documentary35": [
     "35mm 준광각: 인물과 주변 상황을 균형 있게 담는 생활 스냅 느낌이에요.",
     "35mm-equivalent environmental perspective balancing the woman and the setting with moderate depth."
    ],
    "natural50": [
     "50mm 표준: 앞뒤 거리감을 과하게 벌리거나 압축하지 않는 무난한 표현이에요.",
     "50mm-equivalent natural perspective with balanced proportions and modest depth compression."
    ],
    "portrait85": [
     "85mm 준망원: 배경이 조금 가까워 보이고 얼굴과 몸의 원근감이 차분해져요.",
     "85mm-equivalent short-telephoto perspective from a suitable distance, with gentle background compression."
    ],
    "telephoto135": [
     "135mm 망원: 앞뒤 공간이 압축되고 배경 요소가 겹쳐 보여요.",
     "135mm-equivalent telephoto perspective from farther away, with compressed background depth and unchanged anatomy."
    ]
   },
   "LOCAL_AXES": [
    "overall_intensity",
    "skin_exposure"
   ],
   "ADVANCED_OPTIONS": {
    "overall_intensity": [
     "AUTO",
     "restrained",
     "sensual",
     "bold",
     "strong"
    ],
    "skin_exposure": [
     "AUTO",
     "low",
     "moderate",
     "bold"
    ]
   },
   "SCENE_AXIS_GUIDES": {
    "overall_intensity": {
     "restrained": [
      "의상과 태도를 차분하게 절제해요. 노출량은 별도 선택이에요.",
      "understated styling and restrained demeanor; exposure is separate"
     ],
     "sensual": [
      "부드러운 옷의 흐름과 여유 있는 몸짓으로 관능미를 표현해요.",
      "sensual fabric drape and relaxed expressive posture; no automatic extra exposure"
     ],
     "bold": [
      "대담한 의상선과 자신감 있는 태도로 강도를 높여요.",
      "bold outfit lines and confident demeanor; honor chosen coverage"
     ],
     "strong": [
      "선택한 장면 안에서 의상·태도의 존재감을 가장 강하게 해요.",
      "maximal styling presence within the scene; retain chosen exposure and anatomy"
     ]
    },
    "skin_exposure": {
     "low": [
      "목·손 정도의 제한된 노출이에요. 직접 지정한 의상이 우선해요.",
      "mostly covered clothing, limited neck/hand exposure unless outfit is explicit"
     ],
     "moderate": [
      "팔이나 종아리 등 일부 부위를 드러내요. 가슴·골반은 가려요.",
      "some exposed arms or lower legs, with chest and pelvis covered"
     ],
     "bold": [
      "어깨·등·복부·다리에서 장면에 맞는 부위를 더 드러내요. 가슴·골반은 가려요.",
      "more scene-appropriate shoulder, back, midriff or leg exposure; cover chest and pelvis"
     ]
    }
   },
   "EXPRESSION_DETAIL": {
    "calm": "a relaxed, unforced face, lips gently closed",
    "focused": "attentive, steady eyes, mouth closed",
    "soft_smile": "a faint soft smile, relaxed eyes",
    "half_smile": "a slight smile, lips closed, eyes open",
    "playful": "a light teasing smile, bright eyes",
    "confident": "a composed, self-assured look",
    "sensual": "softly lidded eyes, lips relaxed",
    "provocative": "a cool, knowing look",
    "sleepy": "softly drowsy eyes, relaxed mouth",
    "candid": "a natural, unposed in-between expression",
    "mildly_annoyed": "a faint pout, brows slightly drawn",
    "surprised": "lightly raised brows, lips slightly parted",
    "curious": "one brow slightly raised, attentive eyes",
    "serious": "a level, steady look, mouth closed",
    "amused": "a small closed-lip smile that reaches the eyes",
    "bored": "an idle, unbothered look",
    "pensive": "a quiet, thoughtful look, lips lightly closed",
    "smug": "a faint knowing smile",
    "gentle": "a warm, gentle look with a faint smile",
    "determined": "a firm, resolute look with calm, steady eyes",
    "exhausted": "tired but soft eyes, a relaxed face",
    "nostalgic": "a soft faraway look with a faint wistful smile",
    "unimpressed": "a cool, unimpressed look",
    "flustered": "a slightly flustered look with a light blush",
    "proud": "a proud, poised look with a faint closed-lip smile",
    "wistful": "a faint wistful smile, soft eyes",
    "mischievous": "a small sly smile, bright eyes",
    "relieved": "a relaxed, relieved look",
    "cold_smile": "a faint cool smile, calm composed eyes",
    "laughing": "a natural laugh, eyes crinkled, mouth open in a smile",
    "laughing_open": "a bright open laugh, eyes open and engaged",
    "wink": "a playful wink with a small smile",
    "lip_bite": "lower lip caught lightly between her teeth, eyes half-lidded and steady",
    "heavy_lidded": "heavy-lidded, half-closed eyes, lips softly parted and relaxed",
    "knowing_smirk": "one corner of her mouth tugged up in a knowing smirk, eyes narrowed slightly",
    "pout": "lips pushed forward in a playful pout, cheeks a little puffed, eyes open and bright",
    "pout_kiss": "lips pursed forward in a small kiss pout, eyes gently closed, brows relaxed"
   }
  };
});
