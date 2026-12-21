"""인물 표 짓기 — 손으로 적은 줄을 data/characters.json 으로(이름 규칙은 docs/RULES.md)."""
import json
# 성씨 표: 성 | 열쇠(같은 성 다른 가문은 열쇠를 달리) | 풀이 | 규칙(1 파자 · 2 뜻) | 영어 조각 | 가문명 | 한글
FAMILIES = """
劉|liu|劉 = 金 + 刀 (+ 卯)|1|ORE+BLADE|Aldebore|알데보어
關|guan|關 = 門 안의 빗장 + 그것을 꿰는 줄|1|ROD+WIRE|Dorwier|도르위어
張|zhang_zhuo|張 = 弓 + 長(길다)|1|ARC+LONG|Glancor|글란코르
張|zhang_yanmen|張 = 弓 + 長(어른)|1|BOW+ELDER|Belwedor|벨웨도르
張|zhang_pengcheng|張 = 弓 + 長(우두머리)|1|ARC+HEAD|Chardea|카르데아
張|zhang_julu|張 = 弓 + 長(어른)|1|ARC+ELDER|Celdrear|셀드레아르
諸葛|zhuge|諸(모두) + 葛(칡덩굴)|1|ALL+VINE|Avellin|아벨린
趙|zhao|趙 = 走 + 肖(닮다)|1|RUN+SIMILAR|Luminarris|루미나리스
馬|ma|馬 = 갈기와 꼬리를 그린 글자|2|MANE+TAIL|Talamein|탈라메인
黃|huang|黃 = 누른빛|2|AMBER|Embar|엠바르
姜|jiang|姜 = 羊 + 女|1|EWE+LADY|Wyedale|와이데일
龐|pang|龐 = 广(굴 · 집) + 龍|1|DEN+WYRM|Wyndmer|윈드메르
法|fa|法 = 氵 + 去(떠나다)|1|WATER+LEAVE|Weavertale|위버테일
曹|cao|曹 = 무리 · 벼슬의 등급|2|GRADE|Draeg|드레그
司馬|sima|司(맡아 다스리다) + 馬|1|RULE+MARE|Aurelmer|아우렐메르
夏侯|xiahou|夏(여름) + 侯(제후)|1|SUMMER+EARL|Marselmure|마르셀뮈어
荀|xun|荀 = 艹 + 旬(열흘)|1|HERB+TEN|Benther|벤터
郭|guo|郭 = 享 + 阝(고을)|1|FEAST+TOWN|Stonewaft|스톤와프트
許|xu_xu|許 = 言 + 午|1|WORD+NOON|Wondoron|원도론
典|dian|典 = 冊 + 丌(받쳐 올리는 단)|1|TOME+DAIS|Modestia|모데스티아
徐|xu|徐 = 천천히 · 느긋하다|2|LEISURE|Eurelis|에우렐리스
孫|sun|孫 = 子 + 系(잇는 줄)|1|SON+LINE|Selinon|셀리논
周|zhou|周 = 두루 · 둘레|2|AROUND|Raudon|라우돈
陸|lu|陸 = 阝(언덕) + 坴(솟은 땅)|1|LAND+RISE|Serildan|세릴단
呂|lv_runan|呂 = 口 + 口|1|TWIN+SAY|Wystain|위스테인
呂|lv_wuyuan|呂 = 口 + 口|1|DUAL+ROAR|Laroudar|라루다르
甘|gan|甘 = 달다|2|NECTAR|Trecan|트레칸
太史|taishi|太(크다) + 史(전해 온 기록)|1|VAST+LORE|Valestor|발레스토르
董|dong|董 = 감독하다 · 살피다|2|OVERSEE|Everose|에버로즈
袁|yuan|袁 = 긴 옷|2|ROBE+LONG|Belgoron|벨고론
貂|diao|貂 = 담비|2|MARTEN|Tarmen|타르멘
華|hua|華 = 꽃|2|FLOWER|Wolfer|울페르
"""
# 인물: 원본 | 한자 | 자 | 세력 | 가문 열쇠 | 규칙 | 이름 글자 풀이 | 영어 조각 | 이름 | 한글 | 메카(통칭-형식 기호) | 한글 | 메카 조각(다르면)
ROWS = """
유비|劉備|玄德|shu|liu|2|備 = 갖추다 · 모두|READY+ALL|Layadrel|라야드렐|DELLARY-A|델라리 A|
관우|關羽|雲長|shu|guan|2|羽 = 날개 · 깃|WING|Gwin|그윈|AETHER-F|에테르 F|FEATHER
장비|張飛|益德|shu|zhang_zhuo|2|飛 = 날다 · 솟다|FLY+SOAR|Falyros|팔리로스|SOLFAR-Y|솔파르 Y|
제갈량|諸葛亮|孔明|shu|zhuge|2|亮 = 밝다 · 빛나다|SHINE|Shien|시엔|RIANDA-T|리안다 T|RADIANT
조운|趙雲|子龍|shu|zhao|1|雲 = 雨 + 云|RAIN+SAY|Arsiyan|아르시안|RAYSIA-N|레이시아 N|
마초|馬超|孟起|shu|ma|1|超 = 走 + 召|RUN+CALL|Cullarn|쿨라른|LUNAR-CL|루나 CL|
황충|黃忠|漢升|shu|huang|1|忠 = 中 + 心|MID+HEART|Mithraed|미스라에드|ALLOY-TY|얼로이 TY|LOYALTY
강유|姜維|伯約|shu|jiang|1|維 = 糸(묶는 실) + 隹|TIE+BIRD|Tiberid|티베리드|TRIBE-ID|트라이브 ID|
방통|龐統|士元|shu|pang|1|統 = 糸(묶는 실) + 充|TIE+FULL|Lutfiel|루트필|FLUITE-L|플루이트 L|
법정|法正|孝直|shu|fa|1|正 = 一 + 止(멈추다)|ONE+HALT|Thelona|텔로나|LETHAN-O|레탄 O|
조조|曹操|孟德|wei|cao|1|操 = 扌 + 喿(나무 위 새 떼의 울음)|HAND+CRY|Dachryn|다크린|HYDRAN-C|하이드란 C|
사마의|司馬懿|仲達|wei|sima|1|懿 = 壹(오직 하나) + 心|SOLE+MIND|Mendosil|멘도실|MELODIN-S|멜로딘 S|
하후돈|夏侯惇|元讓|wei|xiahou|1|惇 = 忄 + 享|SOUL+FEAST|Faustoles|파우스톨레스|ASTREN-E|아스트렌 E|EARNEST
장료|張遼|文遠|wei|zhang_yanmen|1|遼 = 辶 + 尞(횃불)|ROAD+FIRE|Faredior|파레디오르|FEDORIA-R|페도리아 R|
순욱|荀彧|文若|wei|xun|1|彧 = 或 + 彡(줄무늬)|OR+LINES|Sorelin|소렐린|NEROLI-S|네롤리 S|
곽가|郭嘉|奉孝|wei|guo|2|嘉 = 기리다 · 아름답다|ADMIRE|Medira|메디라|DREAM-I|드림 I|
허저|許褚|仲康|wei|xu_xu|1|褚 = 衤 + 者|CLOTH+ONE|Colethon|콜레톤|OBERON-E|오베론 E|ROBE+ONE
전위|典韋|—|wei|dian|2|韋 = 무두질한 가죽|HIDE+TAN|Thaiden|타이덴|THALER-E|탈러 E|LEATHER
조인|曹仁|子孝|wei|cao|1|仁 = 人 + 二(둘 · 짝)|MAN+PAIR|Parmina|파르미나|AIRMAN-P|에어맨 P|
서황|徐晃|公明|wei|xu|1|晃 = 日 + 光(빛살)|SUN+RAY|Rysuna|리수나|LUSTHIN-G|러스틴 G|SUN+LIGHT
손권|孫權|仲謀|wu|sun|2|權 = 권세 · 맡은 힘|MANDATE|Tamenda|타멘다|TANDEM-A|탠덤 A|
손책|孫策|伯符|wu|sun|1|策 = 竹 + 朿(가시)|CANE+BARB|Brabance|브라반스|ANCHOR-TEN|앵커 TEN|CANE+THORN
주유|周瑜|公瑾|wu|zhou|1|瑜 = 玉 + 兪(끄덕여 그렇다 하다)|GEM+NOD|Mondeg|몬데그|MAGNET-ESS|마그넷 ESS|GEM+ASSENT
육손|陸遜|伯言|wu|lu|1|遜 = 辶(길) + 孫(뒤를 잇는 이)|ROAD+HEIR|Rhiadore|리아도레|HAYWIR-E|헤이와이어 E|WAY+HEIR
여몽|呂蒙|子明|wu|lv_runan|1|蒙 = 艹 + 冡(덮다)|HERB+VEIL|Belhevir|벨헤비르|DELIVER-E|딜리버 E|REED+VEIL
감녕|甘寧|興霸|wu|gan|1|寧 = 宀 + 心 (+ 皿 · 丁)|ROOF+MIND|Dominfor|도민포르|DOMINO-FR|도미노 FR|
태사자|太史慈|子義|wu|taishi|1|慈 = 玆(검다) + 心|DARK+SOUL|Kaldorus|칼도루스|SKALDOR-U|스칼도르 U|
장소|張昭|子布|wu|zhang_pengcheng|1|昭 = 日 + 召(소리쳐 부르다)|SUN+HAIL|Sulhain|술하인|INHAUL-S|인홀 S|
여포|呂布|奉先|west|lv_wuyuan|1|布 = 𠂇(손 · 팔) + 巾|ARM+CLOTH|Martloch|마르틀로크|TORCHAL-M|토르칼 M|
동탁|董卓|仲穎|west|dong|1|卓 = 卜(점) + 早(이른 아침)|OMEN+DAWN|Domnawen|돔나웬|NOMAD-WEN|노매드 WEN|
원소|袁紹|本初|han|yuan|1|紹 = 糸(끈) + 召(소리쳐 부르다)|CORD+HAIL|Chalidor|칼리도르|ORCHID-AL|오키드 AL|
초선|貂蟬|—|han|diao|1|蟬 = 虫 + 單(홀로)|WORM+ALONE|Lowenamor|로웨나모르|MELROW-ON|멜로우 ON|WORM+LONE
장각|張角|—|turban|zhang_julu|2|角 = 뿔 · 모서리|HORN+EDGE|Gedhoren|게드호렌|ANGEL-S|에인절 S|ANGLES
화타|華佗|元化|han|hua|1|佗 = 亻 + 它(뱀)|MAN+ADDER|Madrenda|마드렌다|ANADEM-DR|아나뎀 DR|
"""
# 세력: 열쇠 | 원본 | 풀이 | 규칙 | 영어 조각 | 이름 | 한글 | 부르는 말 | 한 줄
FACTIONS = """
shu|蜀|蜀 = 目 + 虫|1|EYE+WORM|Meyrowe|메이로웨|메이로웨 맹약 (The Covenant of Meyrowe)|신의로 묶인 기사들의 맹약
wei|魏|魏 = 높고 크다|2|TOWERING|Wintergo|윈터고|윈터고 제국 (The Empire of Wintergo)|규율과 지략으로 대륙을 하나로 묶으려는 제국
wu|吳|吳 = 口 + 夨(큰 소리로 말하다)|1|LOUD+CRY|Lycourd|리쿠르드|리쿠르드 군도 (The Isles of Lycourd)|해류와 불을 다루는 바다의 나라
west|西涼|西 + 涼(서늘하다)|2|WEST+COOL|Costwole|코스트월|코스트월 변경 (The Marches of Costwole)|어느 나라에도 묶이지 않는 변경의 무리
han|漢|漢 = 氵(강) + 堇(진흙)|1|RIVER+CLAY|Valricery|발리세리|발리세리 옛 황실 (The Old Court of Valricery)|기울어 가는 옛 황실과 그 귀족들
turban|黃巾|黃 + 巾(머리띠)|2|YELLOW+BAND|Dalwynbole|달윈볼|달윈볼 교단 (The Order of Dalwynbole)|계시를 따라 일어선 교단
"""
# 무기: 열쇠 | 임자 | 원본 | 풀이 | 영어 조각 | 이름 | 한글 | 갈래
WEAPONS = """
mersaide|유비|雌雄一對劍|雌 + 雄(암 · 수)|DAME+SIRE|Mersaide|메르사이드|쌍검
karmodeon|관우|靑龍偃月刀|龍 + 月|DRAKE+MOON|Karmodeon|카르모데온|초승달 대도
radelcande|장비|丈八蛇矛|蛇 + 矛|ADDER+LANCE|Radelcande|라델칸데|갈라진 날의 긴 창
fenwaith|제갈량|白羽扇|白 + 扇|WHITE+FAN|Fenwaith|펜웨이스|흰 깃 부채
morrhin|조운|涯角槍|涯(가장자리) + 角|RIM+HORN|Morrhin|모르힌|창
kelsyan|조조|倚天劍|倚(기대다) + 天|LEAN+SKY|Kelsyan|켈시안|장검
wyrdask|여포|方天畫戟|天 + 畫(그리다)|SKY+DRAW|Wyrdask|위르다스크|미늘창
ardoulin|전위|雙鐵戟|雙 + 鐵|DUAL+IRON|Ardoulin|아르둘린|한 쌍의 쇠 미늘창
lourgeld|감녕|鈴|鈴 = 金 + 令|GOLD+RULE|Lourgeld|루르겔드|방울
malgarect|장각|太平要術|太 + 平|GREAT+CALM|Malgarect|말가렉트|계시의 책
kelbusca|화타|靑囊書|靑 + 囊|BLUE+SACK|Kelbusca|켈부스카|푸른 주머니의 의서
"""
# 가문 모토: 열쇠 | 라틴 | 뜻 — 성의 조각에서만 짓는다(인물의 생애는 넣지 않는다)
MOTTOS = """
liu|Ex Metallo Gladius.|쇠에서 칼이 난다.
guan|Sera Clausa, Filum Integrum.|빗장은 닫히고, 줄은 끊기지 않는다.
zhang_zhuo|Arcus Longe Ferit.|활은 멀리 친다.
zhang_yanmen|Arcus Maiorum Tenditur.|선조의 활은 아직 당겨져 있다.
zhang_pengcheng|Caput Arcum Regit.|머리가 활을 다스린다.
zhang_julu|Arcus Senis Non Frangitur.|늙은 활은 부러지지 않는다.
zhuge|Vitis Omnia Tenet.|덩굴은 모든 것을 붙든다.
zhao|Curre Ut Maiores.|선조를 닮아 달려라.
ma|A Iuba Ad Caudam, Ventus.|갈기에서 꼬리까지, 바람.
huang|Sucinum Tempus Servat.|호박은 시간을 가둔다.
jiang|Domina Gregem Custodit.|여주인이 양 떼를 지킨다.
pang|In Antro Draco Vigilat.|굴 속에서 용은 깨어 있다.
fa|Aqua It, Lex Manet.|물은 가고, 법은 남는다.
cao|Gradatim Ad Summum.|한 단씩, 꼭대기까지.
sima|Qui Equas Regit, Viam Tenet.|말을 다스리는 이가 길을 쥔다.
xiahou|Aestas Nobis Servit.|여름은 우리를 섬긴다.
xun|Decem Dies, Una Herba.|열흘에 풀 한 포기.
guo|Intra Muros Epulae.|성벽 안에 잔치가 있다.
xu_xu|Verbum Meridie Datum.|한낮에 준 말.
dian|Liber In Alto Positus.|책은 높은 단에 놓인다.
xu|Lente Gradere, Tuto Quiesce.|천천히 걷고, 편히 쉰다.
sun|Linea Non Rumpitur.|핏줄은 끊기지 않는다.
zhou|Circum Omnia, Intra Nos.|모든 것을 두르고, 우리는 그 안에.
lu|Terra Surgit.|땅은 솟는다.
lv_runan|Duo Ora, Una Vox.|입은 둘, 목소리는 하나.
lv_wuyuan|Bis Rugimus.|우리는 두 번 포효한다.
gan|Dulce Post Procellam.|폭풍 뒤의 단맛.
taishi|Vasta Est Memoria Nostra.|우리의 기억은 넓다.
dong|Nihil Nos Fugit.|아무것도 우리 눈을 벗어나지 못한다.
yuan|Vestis Longa, Umbra Longior.|옷자락은 길고, 그림자는 더 길다.
diao|Parva Bestia, Acuti Dentes.|작은 짐승, 날카로운 이빨.
hua|Flos Sanat.|꽃은 고친다.
"""
CLASS = dict(x.split('|') for x in """
유비|맹약의 수호자 · 쌍검 성기사
관우|성기사단장 · 대도의 수호자
장비|폭풍의 선봉 · 광전사
제갈량|천체 대마법사 · 예언자
조운|은빛 용기사 · 창술사
마초|초원의 기병대장 · 창기사
황충|호박빛 신궁 · 노장 명사수
강유|계승자 · 창술 마법사
방통|봉황의 책사 · 사슬 주술사
법정|율법 마도사 · 냉혹한 책사
조조|제국의 여제 · 암흑 성기사
사마의|그림자 재상 · 암흑 주술사
하후돈|외눈의 군단장 · 심연 기사
장료|돌격 기병대장 · 쌍월 기사
순욱|제국의 설계자 · 왕좌의 조언자
곽가|요절한 천재 · 점성 책사
허저|여제의 호위 · 괴력 투사
전위|쌍극의 호위 · 문지기
조인|철벽의 방패 기사
서황|도끼 기사 · 규율의 장수
손권|군도의 여제 · 폭풍술사
손책|작은 패왕 · 돌격 창기사
주유|화염 마도사 · 전장의 선율사
육손|숲불꽃 마도사 · 젊은 지략가
여몽|학구의 장수 · 기습 전술가
감녕|방울의 해적 · 기습 암살자
태사자|쌍극의 궁기사 · 약속의 수호자
장소|군도의 원로 · 내정 대신
여포|신살의 광전사 · 전쟁군주
동탁|폭압의 마왕 · 요새의 군주
원소|황금 관의 대귀족
초선|환영의 무희 · 황혼의 암살자
장각|계시의 대현자 · 뇌전 주술사
화타|떠돌이 신의 · 치유 연금술사
""".strip().split('\n'))
motto = {l.split('|')[0]: l.split('|')[1:] for l in MOTTOS.strip().split('\n')}
fam = {}
for line in FAMILIES.strip().split('\n'):
    han, key, split, rule, parts, name, ko = line.split('|')
    fam[key] = {'key': key, 'hanzi': han, 'rule': int(rule), 'split': split, 'parts': parts.split('+'), 'name': name, 'ko': ko,
                'motto': motto[key][0], 'motto_ko': motto[key][1]}
fac = []
for line in FACTIONS.strip().split('\n'):
    key, han, split, rule, parts, name, ko, title, note = line.split('|')
    fac.append({'key': key, 'hanzi': han, 'rule': int(rule), 'split': split, 'parts': parts.split('+'), 'name': name, 'ko': ko, 'title': title, 'note': note})
wp, owner = [], {}
for line in WEAPONS.strip().split('\n'):
    key, who, src, split, parts, name, ko, kind = line.split('|')
    wp.append({'key': key, 'owner': who, 'source': src, 'split': split, 'parts': parts.split('+'), 'name': name, 'ko': ko, 'kind': kind}); owner[who] = key
out = []
for line in ROWS.strip().split('\n'):
    src, han, zi, fc, fk, rule, split, parts, given, gko, mecha, mko, mparts = line.split('|')
    F = fam[fk]
    out.append({'source': src, 'hanzi': han, 'courtesy': None if zi == '—' else zi, 'faction': fc, 'family': fk, 'rule': int(rule), 'split': split,
                'parts': parts.split('+'), 'given': given, 'given_ko': gko, 'fantasy': given + ' ' + F['name'], 'fantasy_ko': gko + ' ' + F['ko'],
                'initials': given[0] + '.' + F['name'][0] + '.', 'class': CLASS[src], 'weapon': owner.get(src),
                'mecha': mecha, 'mecha_ko': mko, 'mecha_parts': (mparts or parts).split('+')})
D = {'version': 3, 'note': '아나그램 크로니클 설정 표 — tools/build.py 가 짓는다(손으로 고치지 않는다). 규칙은 docs/RULES.md, 검사는 node tools/check.cjs',
     'factions': fac, 'families': list(fam.values()), 'weapons': wp, 'characters': out}
json.dump(D, open('data/characters.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
open('data/characters.json', 'a').write('\n')
# 도감 — 사람이 읽는 판
W = {w['key']: w for w in wp}
L = ['# 아나그램 크로니클 — 도감', '', '> `tools/build.py` 가 짓는다(손으로 고치지 않는다). 이름은 조각 낱말의 글자를 하나도 더하거나 빼지 않고 재배열한 것 — 규칙은 [RULES.md](RULES.md).', '']
for f in fac:
    L += ['## ' + f['title'], '*' + f['note'] + '* — 이름의 비밀: ' + f['hanzi'] + ' · ' + f['split'] + ' → `' + ' + '.join(f['parts']) + '` → ' + f['name'], '']
    for c in [c for c in out if c['faction'] == f['key']]:
        F = fam[c['family']]
        L += ['### ' + c['fantasy'] + ' · ' + c['fantasy_ko'],
              '- **원본:** ' + c['source'] + ' (' + c['hanzi'] + (' · 자 ' + c['courtesy'] if c['courtesy'] else '') + ') | **인장:** `' + c['initials'] + '` | **메카 호출명:** ' + c['mecha'] + ' (' + c['mecha_ko'] + ')',
              '- **클래스:** ' + c['class'],
              '- **이름 `' + c['given'] + '`:** ' + c['split'] + ' → `' + ' + '.join(c['parts']) + '`' + ('' if c['mecha_parts'] == c['parts'] else ' (메카는 `' + ' + '.join(c['mecha_parts']) + '`)'),
              '- **성 `' + F['name'] + '`:** ' + F['split'] + ' → `' + ' + '.join(F['parts']) + '`',
              '- **가문 모토:** *' + F['motto'] + '* — ' + F['motto_ko']]
        if c['weapon']:
            w = W[c['weapon']]
            L.append('- **무기:** ' + w['name'] + ' · ' + w['ko'] + ' (' + w['kind'] + ' · 원본 ' + w['source'] + ') — ' + w['split'] + ' → `' + ' + '.join(w['parts']) + '`')
        L.append('')
L += ['## 한눈에', '', '| 세력 | 판타지 | 읽는 법 | 인장 | 메카 | 원본 | 이름 / 성 조각 |', '|---|---|---|---|---|---|---|']
fk = {f['key']: f['ko'] for f in fac}
for c in out:
    L.append('| ' + ' | '.join([fk[c['faction']], '**' + c['fantasy'] + '**', c['fantasy_ko'], '`' + c['initials'] + '`', c['mecha'], c['source'] + ' (' + c['hanzi'] + ')',
                               '`' + '+'.join(c['parts']) + '` / `' + '+'.join(fam[c['family']]['parts']) + '`']) + ' |')
open('docs/CODEX.md', 'w', encoding='utf-8').write('\n'.join(L) + '\n')
print('세력', len(fac), '· 가문', len(fam), '· 무기', len(wp), '· 인물', len(out))
