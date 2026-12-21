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
# 무기: 열쇠 | 임자 | 원본 | 풀이 | 영어 조각 | 이름 | 한글 | 갈래 | 판타지(전설의 무구) | 메카(전용 병장)
WEAPONS = """
mersaide|유비|雌雄一對劍|雌 + 雄(암 · 수)|DAME+SIRE|Mersaide|메르사이드|쌍검|암수 두 자루가 서로를 부르는 쌍검으로, 한 자루를 맹우에게 건네면 멀리 떨어져 있어도 두 사람이 마음과 상처를 나눠 진다.|좌우 한 쌍의 고주파 블레이드로, 한 자루를 동료에게 넘기면 두 사람의 장갑이 신경 링크로 이어져 손상과 출력을 나눠 받는다.
karmodeon|관우|靑龍偃月刀|龍 + 月|DRAKE+MOON|Karmodeon|카르모데온|초승달 대도|초승달 날에 푸른 용의 바람이 깃든 대도로, 한 번 휘두르면 칼바람이 적진을 가르고 들어가 술이 식기 전에 승부를 낸다.|등에 추진기를 단 초승달형 대형 열 블레이드로, 휘두르는 순간 분사 가속이 붙어 한 합에 장갑째 베어 낸다.
radelcande|장비|丈八蛇矛|蛇 + 矛|ADDER+LANCE|Radelcande|라델칸데|갈라진 날의 긴 창|뱀처럼 굽은 갈래 날의 장창으로, 창끝을 땅에 박고 일갈하면 그 소리가 돌풍이 되어 다리 하나로 만군을 멈춰 세운다.|굽은 이중 날 끝에 음파 증폭기를 단 장창으로, 지면에 꽂으면 충격파 장벽을 펼쳐 적의 진로를 끊는다.
fenwaith|제갈량|白羽扇|白 + 扇|WHITE+FAN|Fenwaith|펜웨이스|흰 깃 부채|흰 깃 부채로, 한 번 부치면 바람의 방향과 별의 운행이 바뀌고 부채 끝의 불티가 강 위의 배들을 태운다.|깃 모양 방열판을 펼친 지휘 단말로, 전장의 기상과 열원을 읽어 바꾸고 아군 전체에 광학 표적 지시를 뿌린다.
morrhin|조운|涯角槍|涯(가장자리) + 角|RIM+HORN|Morrhin|모르힌|창|하늘 끝까지 꿰뚫는다는 창으로, 빗물을 감아 물살처럼 적진을 헤치며 품에 안은 이를 끝까지 지켜 낸다.|냉각수를 고압으로 분사하는 돌격창으로, 포위망 한가운데를 혼자 뚫는 단독 돌파와 요인 호위용 수막 방벽을 겸한다.
kelsyan|조조|倚天劍|倚(기대다) + 天|LEAN+SKY|Kelsyan|켈시안|장검|하늘에 기댄다는 장검으로, 뽑으면 짐승 같은 위압과 호령이 퍼져 거스르는 자의 무릎을 꿇린다.|지휘 권한 키를 겸한 장검형 병장으로, 뽑는 순간 편대 전체에 명령 우선권을 덮어씌우고 야수형 프레임의 출력 제한을 푼다.
wyrdask|여포|方天畫戟|天 + 畫(그리다)|SKY+DRAW|Wyrdask|위르다스크|미늘창|하늘을 그린다는 미늘창으로, 그은 궤적이 허공에 남아 그 선 안의 것은 원문 너머 극의 작은 가지까지 하나도 빗나가지 않는다.|궤적을 기억하는 가변 날 할버드로, 한 번 그은 공격 경로를 와이어 칼날로 되풀이해 범위 안의 적을 한꺼번에 벤다.
ardoulin|전위|雙鐵戟|雙 + 鐵|DUAL+IRON|Ardoulin|아르둘린|한 쌍의 쇠 미늘창|한 쌍의 쇠 미늘창으로, 쥔 이가 문 앞에 서 있는 한 그 문은 열리지 않는다 — 숨이 끊긴 뒤에도.|양팔에 고정한 중량 쌍극으로, 거점 출입구를 지킬 때 장갑을 지면에 박아 쓰러지지 않는 고정 모드를 갖는다.
lourgeld|감녕|鈴|鈴 = 金 + 令|GOLD+RULE|Lourgeld|루르겔드|방울|허리에 찬 방울로, 그 소리가 들리면 적은 감녕이 온 줄 알고 얼어붙고, 밤에는 백 명의 아군만 알아듣는 소리로 울린다.|저주파 피아 식별 비컨으로, 아군에게는 야습 신호를, 적에게는 공포를 부르는 경보음을 흘린다.
malgarect|장각|太平要術|太 + 平|GREAT+CALM|Malgarect|말가렉트|계시의 책|산속 노인에게 받았다는 계시의 책으로, 펼치면 비와 바람과 번개를 부리고 부적의 물로 병을 다스린다.|교단 계시망의 암호 키가 담긴 데이터 코어로, 기상 간섭 장치와 광역 전자 방송을 한꺼번에 구동한다.
kelbusca|화타|靑囊書|靑 + 囊|BLUE+SACK|Kelbusca|켈부스카|푸른 주머니의 의서|푸른 주머니에 든 의서로, 펼친 자리에서 끊긴 살과 뼈가 실처럼 다시 이어지지만 한 번 불에 타 반만 남았다.|나노 봉합 와이어와 진료 기록을 담은 휴대 의무 모듈로, 기록의 절반은 소실되어 아직 복원 중이다.
rogetier|마초|虎頭湛金槍|虎(범) + 金(쇠)|TIGER+ORE|Rogetier|로게티에르|범 머리 창|범 머리를 새긴 금빛 창으로, 내지르면 범의 포효가 돌풍이 되어 앞을 막는 대열을 날려 버린다 — 적장이 수염을 자르고 도포를 버리고 달아나게 한 그 기세로.|범 머리 모양 흡기구를 단 고출력 추진 랜스로, 돌격하며 앞으로 음향 충격파를 쏘아 적의 대열을 무너뜨린다.
cefristan|황충|箭|箭 = 竹(대) + 前(앞)|CANE+FIRST|Cefristan|세프리스탄|화살|백 걸음 밖 버들잎도 꿰는 화살로, 쏜 이가 뜻한 곳에만 꽂혀 장사에서 관우의 투구 끈만 끊었듯 죽이지 않을 화살도 쏠 수 있다.|지형 데이터를 읽어 궤도를 꺾는 유도 관통탄으로, 표적의 장갑 이음매 한 곳만 골라 맞히는 정밀 저격용 실체탄이다.
sommaret|강유|兵書|兵(병기) + 書(책)|ARMS+TOME|Sommaret|소마레트|병서|스승이 숨을 거두기 전 넘겨준 병서로, 읽은 이의 창끝에 앞선 주인의 전술이 실처럼 이어져 흐른다.|선대 지휘관의 전투 기록을 학습한 전술 AI 모듈로, 고속 기동 중에 가장 알맞은 돌입 궤적을 실시간으로 그려 준다.
glisteren|방통|鐵環|鐵(강철) + 環(고리)|STEEL+RING|Glisteren|글리스테렌|쇠고리 사슬|배와 배를 잇던 쇠고리 사슬로, 물 위의 것들을 하나로 묶어 흔들리지 않게 하지만 묶인 것은 불길도 함께 나눈다.|자력 고리로 장갑끼리 엮는 연결 와이어로, 아군 편대를 하나로 안정시키거나 적 편대를 묶어 함께 무너뜨린다.
pelanthar|법정|地圖|地(땅) + 圖(그림 · 꾀하다)|EARTH+PLAN|Pelanthar|펠란타르|지도|산과 강이 살아 움직이는 지도로, 펼친 이가 짚은 땅의 높낮이와 길이 드러나 언제나 남보다 먼저 높은 곳을 차지하게 한다.|지형 스캐너와 연동한 전장 지도 단말로, 적의 배치와 고지를 읽어 아군 장갑에 가장 알맞은 진입로를 내려 준다.
vaylidel|사마의|巾幗|巾幗 = 여인의 머리쓰개|LADY+VEIL|Vaylidel|베일리델|머리쓰개|모욕으로 받은 여인의 머리쓰개로, 쓴 이의 마음을 고요히 가라앉혀 어떤 도발에도 흔들리지 않게 하고 그 아래 품은 뜻을 감춘다.|두부 신경 차폐 장치로, 적의 심리전과 전자 교란을 걸러 내고 조종자의 의도를 바깥 감청에서 가린다.
feathurst|하후돈|矢|矢 = 화살 · 곧다|SHAFT+TRUE|Feathurst|페더스트|화살|제 눈에 박힌 것을 뽑아 든 화살로, 쥔 이가 잃은 것을 힘으로 바꾸어 한 번 겨눈 적은 끝까지 놓치지 않는다.|잃은 광학 센서를 대신하는 표적 추적 탐침 겸 근접 찌르개로, 시야 하나를 내준 대신 겨눈 적 하나를 끝까지 따라붙는다.
spardawen|장료|戟|戟 = 戈(창) + 倝(해 돋는 빛)|SPEAR+DAWN|Spardawen|스파르다웬|미늘창|새벽빛을 머금은 미늘창으로, 동틀 무렵 휘두르면 땅이 길을 열어 팔백의 적은 수로도 대군의 한가운데까지 닿게 한다.|열 날을 단 돌격용 할버드로, 지형 장갑을 녹여 길을 내며 소수 돌파 작전의 선두에 선다.
gwenstaire|순욱|香|香 = 黍(기장) + 甘(달다)|GRAIN+SWEET|Gwenstaire|그웬스테어|향|앉았던 자리에 사흘 동안 남는 향으로, 그 향을 맡은 이들은 보이지 않는 실로 이어져 한뜻을 품지만 향은 끝내 주인의 자취를 감추지 못한다.|분자 표지 살포기로, 지나간 자리에 사흘 동안 남는 표지로 아군 편대를 잇고 적 센서를 흐린다.
waverlite|곽가|遺書|遺(남기다) + 書(글)|LEAVE+WRIT|Waverlite|웨이버라이트|유서|주인이 떠난 뒤에야 펼쳐지는 유서로, 정해 둔 때가 오면 남긴 목소리가 정해 둔 말을 들려주어 먼 땅의 싸움까지 끝맺는다.|조종자가 쓰러진 뒤 자동으로 열리는 암호 명령 패킷으로, 미리 계산한 조건이 맞으면 전장 전체에 지시를 방송한다.
sidereth|허저|鞍|鞍 = 革(가죽) + 安(편안 · 쉬다)|HIDE+REST|Sidereth|시데레스|안장|들어 올리면 방패가 되는 안장으로, 섬기는 이 위로 치켜들면 강가에 쏟아지는 화살을 모두 막아 낸다.|기동 플랫폼 결합부를 떼어 내 쓰는 다목적 장갑판으로, 호위 대상과 와이어로 이어져 사선이 열리면 저절로 그 앞을 가린다.
heldis|조인|盾|盾 = 방패|SHIELD|Heldis|헬디스|방패|성벽처럼 서는 큰 방패로, 등 뒤에 지킬 이가 남아 있는 한 깨지지 않고 포위된 동료를 끌어당겨 품 안으로 들인다.|전개형 거점 방벽으로, 아군 장갑과 링크해 방어 범위를 넓히고 고립된 아군을 와이어로 끌어 회수한다.
gareweth|서황|大斧|大(크다) + 斧(도끼로 찍다)|GREAT+HEW|Gareweth|가레웨스|큰 도끼|크게 내리찍는 도끼로, 날이 지난 자리에 불꽃 줄이 남아 겹겹의 포위도 곧장 갈라 들어간다.|열 날을 단 중량 전투 도끼로, 장애물과 방어진을 녹여 가르는 공성 · 돌파용 병장이다.
marcelet|손권|案|案 = 安(고요하다) + 木(나무)|CALM+TREE|Marcelet|마르셀레|모서리 베인 탁자|칼로 모서리를 베어 낸 탁자로, 그 위에서 내린 결정은 되돌릴 수 없고 어기는 자는 이 탁자처럼 된다는 말이 군도 끝까지 울린다.|연합 함대 작전 회의 콘솔로, 주인의 결재 한 번이 전 함대에 거스를 수 없는 교전 명령으로 방송된다.
estoriel|손책|槍|槍 = 木(나무) + 倉(곳집)|TREE+SILO|Estoriel|에스토리엘|창|나무 자루의 창으로, 땅에 꽂으면 가시덤불이 돋아 진영이 되고 다시 뽑아 들면 그대로 돌격의 선두가 된다.|생체 재생 수지 자루를 쓴 돌격창으로, 부러져도 다시 자라 이어지고 돌파 직후에는 즉석 거점 말뚝으로 박힌다.
pyrrhale|주유|琴|琴 = 거문고(현악기)|LYRE+HARP|Pyrrhale|피르할레|거문고|거문고로, 한 음이라도 틀리면 주인이 돌아보고 바르게 탄 곡은 쇳소리 불길이 되어 강 위의 함대를 태운다.|음향 공명 병기로, 적 통신의 잡음 한 점까지 잡아내고 공명 주파수로 금속 선체를 달궈 불을 일으킨다.
celendare|육손|茅|茅 = 艹(풀) + 矛(창)|REED+LANCE|Celendare|셀렌다레|띠풀 횃불|병사마다 한 단씩 나눠 든 띠풀로, 흩어진 이들이 같은 때에 불을 붙이면 수백 리의 진영이 한꺼번에 타오른다.|편대 전원이 나눠 지닌 소이 말뚝으로, 동기 신호 하나에 일제히 점화해 넓은 진지를 한 번에 불태운다.
peralobe|여몽|白衣|白(희다) + 衣(옷)|PALE+ROBE|Peralobe|페랄로베|흰 옷|흰 옷으로, 걸치면 장사꾼이나 뱃사공으로만 보여 적의 망루 바로 앞을 지나도 아무도 알아채지 못한다.|민간 선원의 작업복으로 보이게 하는 광학 위장 외피로, 적 감시망의 식별을 속여 기습 거리까지 다가가게 한다.
pharnades|태사자|手戟|手(손) + 戟(갈래창)|HAND+SPEAR|Pharnades|파르나데스|던지는 짧은 미늘창|손에 쥐는 짧은 미늘창으로, 맞붙은 적과 서로 빼앗아 나눠 쥐면 그 적과 끊을 수 없는 약속이 맺어진다.|와이어로 되돌아오는 투척형 단극으로, 적 장갑에 박히면 피아 식별 코드를 심어 싸운 상대를 아군 편대로 끌어들인다.
dorente|장소|笏|笏 = 竹(대) + 勿(말라)|REED+NOT|Dorente|도렌테|홀|원로가 쥐는 홀로, 이것을 들고 한 직언은 군주도 물리치지 못하며 곧은 말이 불빛처럼 숨은 거짓을 비춘다.|내정 · 보급 관제 권한 키로, 군주의 명령에도 거부권을 걸 수 있는 원로 인증이 담겨 있다.
vestranes|동탁|七星寶刀|七 + 星|SEVEN+STAR|Vestranes|베스트라네스|칠성 보도|일곱 별이 박힌 보도로, 쥔 이에게 별빛 같은 위세를 주지만 언제나 그 칼을 바친 손이 등 뒤를 노린다.|일곱 개의 광학 노드를 박은 단검형 병장으로, 은폐 상태로 품고 있다가 가까이에서 열 날을 켜는 암살용이다.
bewardale|원소|佩刀|佩(차다) + 刀(칼)|WEAR+BLADE|Bewardale|베와데일|허리에 찬 칼|허리에 찬 칼로, 비껴 쥐고 읍하면 그 자리의 누구도 길을 막지 못하고 따르는 가문들이 실처럼 뒤를 잇는다.|명문가 인증을 겸한 의장 블레이드로, 뽑으면 동맹 가문 장갑들과의 편대 링크가 열린다.
longtide|초선|釵|釵 = 金(쇠) + 叉(갈래)|GOLD+TINE|Longtide|롱타이드|금비녀|머리에 꽂은 금비녀로, 춤출 때는 장신구지만 뽑아 들면 두 맹수를 서로 물어뜯게 만드는 독니가 된다.|머리 장식형 근접 침투 단말로, 대상의 신경 링크에 숨어들어 두 적이 서로를 의심하게 만드는 교란 신호를 흘린다.
"""
# 이명(자): 원본 | 자 | 풀이 | 영어 조각 | 이명 | 한글 | 규칙 — 판타지의 이명 · 메카의 개발 프로젝트명
EPITHETS = """
유비|玄德|玄(검다 · 그윽하다) + 德(덕 · 쌓은 공)|SABLE+MERIT|Mirabelest|미라벨레스트|2
관우|雲長|雲(구름) + 長(길다 · 오래다 — 長生의 長)|CLOUD+EVER|Velucorde|벨루코르데|2
장비|益德|益(더하다 · 이롭다) + 德(덕)|GAIN+VIRTUE|Tavigurine|타비구리네|2
제갈량|孔明|孔(구멍 — 毛孔) + 明(밝다 · 또렷하다)|PORE+CLEAR|Percelora|페르셀로라|2
조운|子龍|子(그대 · 선생 — 남을 높이는 말) + 龍(용)|SIR+DRAGON|Grandoris|그란도리스|2
마초|孟起|孟(맏 · 으뜸) + 起(일어나다)|PRIME+ARISE|Esperimira|에스페리미라|2
황충|漢升|漢(한수 — 강) + 升(오르다)|STREAM+RISE|Mertarisse|메르타리세|2
강유|伯約|伯(맏 · 백작) + 約(맺다 · 맹세)|EARL+OATH|Aloretha|알로레타|2
방통|士元|士(선비) + 元(근원 · 뿌리)|SAGE+ROOT|Segotora|세고토라|2
법정|孝直|孝(효 — 어버이를 섬김) + 直(곧다 · 참되다)|FILIAL+TRUE|Talifuriel|탈리푸리엘|2
조조|孟德|孟(처음 · 맏 — 孟春의 첫) + 德(덕 · 쌓은 공)|EARLY+MERIT|Myrtelaire|미르텔레어|2
사마의|仲達|仲(가운데 · 둘째) + 達(이르다)|MID+ARRIVE|Virdemira|비르데미라|2
하후돈|元讓|元(근원) + 讓(사양하다 · 내주다)|ORIGIN+CEDE|Coridegine|코리데기네|2
장료|文遠|文(글 · 배움) + 遠(멀다)|LORE+AFAR|Farelora|파렐로라|2
순욱|文若|文(글) + 若(같다 · ~처럼)|PROSE+AS|Sospera|소스페라|2
곽가|奉孝|奉(받들다 · 섬기다) + 孝(효)|SERVE+PIOUS|Vesperious|베스페리우스|2
허저|仲康|仲(가운데) + 康(튼튼하다 · 편안하다)|MEDIAN+HALE|Madelhaine|마델헤인|2
조인|子孝|子(씨 · 자식) + 孝(효)|SEED+FILIAL|Felisadiel|펠리사디엘|2
서황|公明|公(귀인 · 공작) + 明(밝다 · 또렷하다)|NOBLE+CLEAR|Bellacorne|벨라코르네|2
손권|仲謀|仲(가운데) + 謀(꾀)|MEDIAL+RUSE|Aurismelde|아우리스멜데|2
손책|伯符|伯(맏) + 符(부절 · 인)|FIRST+SEAL|Stelfaris|스텔파리스|2
주유|公瑾|公(공평하다 · 공) + 瑾(아름다운 옥)|FAIR+JADE|Dejafira|데자피라|2
육손|伯言|伯(어른 · 맏) + 言(말)|SENIOR+WORD|Rosewindor|로즈윈도르|2
여몽|子明|子(아이) + 明(빛나다)|BAIRN+GLEAM|Gabelmarin|가벨마린|2
감녕|興霸|興(일어나다 · 흥하다) + 霸(으뜸 · 패자)|THRIVE+LORD|Thirveldor|티르벨도르|2
태사자|子義|子(그대 · 선생) + 義(옳음 · 의리)|SIR+HONOR|Rhosinor|로시노르|2
장소|子布|子(씨) + 布(베)|SEED+LINEN|Sendeline|센델리네|2
여포|奉先|奉(받들다) + 先(앞서다)|REVERE+LEAD|Everaldere|에베랄데레|2
동탁|仲穎|仲(가운데) + 穎(이삭 끝의 까끄라기)|MEDIAL+AWN|Wilmadena|윌마데나|2
원소|本初|本(근본 · 바탕) + 初(처음 · 시작)|BASE+ONSET|Sebastone|세바스톤|2
화타|元化|元(머리 — 元의 본뜻) + 化(바뀌다)|HEAD+ALTER|Thaladere|탈라데레|2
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
# ── 세계 편(2026-12-21 첫 판 — 사용자 「세계 편 진행해줘」) ──
# 땅(본적): 열쇠 | 원본 주 | 풀이 | 규칙 | 영어 조각 | 이름 | 한글 | 종족 열쇠 | 한 줄
REGIONS = """
you|幽州|幽 = 그윽하다 · 외지다|2|REMOTE|Tomere|토메레|beastkin|북쪽 끝의 추운 초원과 숲
ji|冀州|冀 = 바라다|2|ASPIRE|Sapire|사피레|beastkin|넓은 북쪽 들판, 기도와 계시의 땅
bing|幷州|幷 = 아우르다|2|ALLIED|Dellia|델리아|beastkin|북쪽 변방의 말 달리는 고원
liang|涼州|西 + 涼(서늘하다)|2|WEST+COOL|Costwole|코스트월|beastkin|서쪽 황야 — 세력 코스트월 변경의 본거지
sili|司隸|司隸 = 맡아 살피는 벼슬|2|STEWARD|Wardest|워데스트|human|옛 황실의 도읍을 둘러싼 한가운데 땅
yu|豫州|豫 = 큰 코끼리(본뜻)|2|ELEPHANT|Phalente|팔렌테|human|사람이 가장 많이 사는 너른 들
yan|兗州|兗 = 바르고 미덥다|2|HONEST|Thenos|테노스|human|강과 나루가 얽힌 들판
xu|徐州|徐 = 천천히 · 부드럽다|2|GENTLE|Elgent|엘젠트|elf|동쪽 바닷가의 오래된 숲
qing|靑州|靑 = 生 + 丹|1|LIFE+RED|Feldrie|펠드리|elf|동쪽 반도의 푸른 곶
jing|荊州|荊 = 가시나무|2|BRIAR|Arbir|아르비르|sylvan|강과 호수 사이의 가시나무 숲
yang|揚州|揚 = 들어 올리다|2|RAISE|Reisa|레이사|merfolk|큰 강 어귀와 섬들 — 세력 리쿠르드 군도의 본거지
yi|益州|益 = 넉넉하다 · 넘치다|2|PLENTY|Plynte|플린테|drakin|구름 위 산맥에 둘러싸인 분지
"""
# 종족: 열쇠 | 이름 | 판타지의 표지(얼굴은 사람) | 메카의 대응(강화 계통)
RACES = """
human|인간|표지 없음 — 수가 가장 많고 제도와 기록에 밝다|비강화 — 표준 조종 규격
beastkin|수인|짐승 귀와 꼬리(늑대 · 말 · 사자 갈래) — 초원과 황야의 기마 일족|야수형 강화 — 반사 신경과 균형 감각
elf|엘프|길고 뾰족한 귀 — 오래 살고 별과 글에 밝다|장수형 신경 강화 — 긴 동조 시간
sylvan|가시 일족|머리에 돋는 잎과 꽃, 살갗의 나뭇결 무늬 — 숲과 호수의 사람|생체 재생 강화
merfolk|해인|지느러미 귀와 목 · 팔의 옅은 비늘 — 물과 배의 사람|수중 · 고압 적응
drakin|용인|작은 뿔과 눈가 · 손등의 비늘 — 산과 불의 사람|내열 · 고중력 적응
"""
# 결(속성): 열쇠 | 이름 | 판타지의 마법 | 메카의 핵심 기술
ELEMENTS = """
fire|불빛|불과 빛, 새벽|열 · 광학 병기
water|물|비와 물길, 차오름과 잔|유체 제어 · 냉각
wind|바람|날개와 질주|비행 · 추진
earth|땅|길과 지붕, 한가운데|장갑 · 지형 제어
wood|나무|풀과 가시|생체 · 재생
metal|쇠|날과 보석, 갖춘 무구|합금 · 실체탄
voice|소리|말과 부름, 명령|음파 · 통신 · 전자전
mind|마음|넋과 뜻|신경 링크 · 인공 지능
beast|짐승|뿔과 가죽, 손과 팔의 힘|야수형 프레임
thread|인연|실과 손, 사람과 사람|와이어 · 편대 링크
shadow|그림자|어둠과 징조, 가림|은폐 · 교란
"""
# 조각 낱말 → 결. 이름의 조각에서 그 인물의 결이 나온다(첫 조각이 주, 둘째가 부)
PART_ELEMENT = {k: e for e, ks in {
 'fire': 'SHINE FIRE SUN RAY DAWN', 'water': 'RAIN FULL FEAST', 'wind': 'WING FLY SOAR BIRD RUN',
 'earth': 'MID ROAD HALT ROOF', 'wood': 'CANE BARB HERB', 'metal': 'GEM EDGE READY',
 'voice': 'SAY CALL CRY HAIL NOD ADMIRE MANDATE', 'mind': 'HEART MIND SOUL SOLE ALL ONE',
 'beast': 'WORM ADDER HORN HIDE TAN HAND ARM', 'thread': 'TIE CORD CLOTH LINES MAN PAIR HEIR',
 'shadow': 'DARK OMEN VEIL ALONE OR'}.items() for k in ks.split()}
# 직업 갈래: 열쇠 | 판타지 | 메카 병과 | 한 줄
ROLES = """
guardian|수호|방패기|앞에서 막고 지킨다
vanguard|선봉|강습기|가장 먼저 부딪친다
lancer|기창|기동기|빠르게 돌아 들어가 꿰뚫는다
marksman|사수|저격기|멀리서 한 발로 끝낸다
strategist|책사|지휘 · 전자전기|판을 읽고 판을 짠다
sovereign|군주|기함|이끌고 북돋운다
mystic|술사|특수 간섭기|홀리고 뒤흔든다
healer|치유|의무 · 정비기|고치고 살린다
steward|재상|보급 · 관제기|나라 살림을 맡는다
"""
# 인물의 본적 · 갈래: 원본 | 땅 열쇠 | 갈래 열쇠 | 본적(기록)
HOMES = """
유비|you|guardian|탁군 탁현
관우|sili|vanguard|하동군 해현
장비|you|vanguard|탁군
제갈량|xu|strategist|낭야군 양도현
조운|ji|lancer|상산군 진정현
마초|liang|lancer|우부풍 무릉현 — 자란 땅 양주(涼州)를 본적으로 친다
황충|jing|marksman|남양군
강유|liang|lancer|천수군 기현
방통|jing|strategist|양양군
법정|sili|strategist|우부풍 미현
조조|yu|sovereign|패국 초현
사마의|sili|strategist|하내군 온현
하후돈|yu|vanguard|패국 초현
장료|bing|lancer|안문군 마읍현
순욱|yu|strategist|영천군 영음현
곽가|yu|strategist|영천군 양책현
허저|yu|guardian|패국 초현
전위|yan|guardian|진류군 기오현
조인|yu|guardian|패국 초현
서황|sili|vanguard|하동군 양현
손권|yang|sovereign|오군 부춘현
손책|yang|vanguard|오군 부춘현
주유|yang|strategist|여강군 서현
육손|yang|strategist|오군 오현
여몽|yu|strategist|여남군 부피현
감녕|yi|vanguard|파군 임강현
태사자|qing|marksman|동래군 황현
장소|xu|steward|팽성국
여포|bing|vanguard|오원군 구원현
동탁|liang|sovereign|농서군 임조현
원소|yu|sovereign|여남군 여양현
초선|bing|mystic|기록에 없음(전승은 병주)
장각|ji|mystic|거록군
화타|yu|healer|패국 초현
"""
# 세력의 두 모습: 열쇠 | 판타지 | 메카
FACTION_FORMS = """
shu|맹세로 묶인 기사단과 떠돌이들이 세운 산속의 왕국|민병과 망명 기술자들이 맺은 협약군
wei|법과 군율로 중원을 다시 묶는 철의 제국|중원의 공장 지대를 쥔 중공업 제국군
wu|강과 바다의 길을 쥔 섬과 항구의 나라|해운 가문들의 함대 연합
west|말과 창으로 사는 변경의 무리|변경의 기동 용병단
han|이름만 남은 옛 황실과 대대로 벼슬한 가문들|힘을 잃은 옛 연방 정부와 명문가
turban|하늘이 바뀐다는 계시를 따르는 교단|계시 통신망으로 묶인 교단
"""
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
    key, who, src, split, parts, name, ko, kind, wf, wm = line.split('|')
    wp.append({'key': key, 'owner': who, 'source': src, 'split': split, 'parts': parts.split('+'), 'name': name, 'ko': ko, 'kind': kind, 'fantasy': wf, 'mecha': wm}); owner[who] = key
epi = {}
for line in EPITHETS.strip().split('\n'):
    who, zi, split, parts, name, ko, rule = line.split('|')
    epi[who] = {'hanzi': zi, 'split': split, 'parts': parts.split('+'), 'name': name, 'ko': ko, 'rule': int(rule)}
T = lambda txt: [l.split('|') for l in txt.strip().split('\n')]
regions = [{'key': k, 'hanzi': h, 'split': sp, 'rule': int(r), 'parts': pa.split('+'), 'name': n, 'ko': ko, 'race': rc, 'note': nt} for k, h, sp, r, pa, n, ko, rc, nt in T(REGIONS)]
races = [{'key': k, 'ko': ko, 'fantasy': f, 'mecha': m} for k, ko, f, m in T(RACES)]
elements = [{'key': k, 'ko': ko, 'fantasy': f, 'mecha': m} for k, ko, f, m in T(ELEMENTS)]
roles = [{'key': k, 'ko': ko, 'mecha': m, 'note': nt} for k, ko, m, nt in T(ROLES)]
home = {src: (rg, rl, rec) for src, rg, rl, rec in T(HOMES)}
forms = {k: (f, m) for k, f, m in T(FACTION_FORMS)}
for f in fac: f['fantasy'], f['mecha'] = forms[f['key']]
RG = {r['key']: r for r in regions}
import collections as _c
EFREQ = _c.Counter(PART_ELEMENT[p] for l in ROWS.strip().split('\n') for p in l.split('|')[7].split('+') if p in PART_ELEMENT)
def elems(parts):
    """첫 조각이 주. 다만 둘째 조각의 결이 훨씬 드물면(쓰임이 절반이 안 되면) 그쪽이 주 — 흔한 결로 쏠리지 않게(2026-12-21 사용자 「결 쏠림 좀 고르게」)"""
    e = []
    for p in parts:
        x = PART_ELEMENT.get(p)
        if x and x not in e: e.append(x)
    if len(e) == 2 and EFREQ[e[1]] * 2 < EFREQ[e[0]]: e.reverse()
    return e
out = []
for line in ROWS.strip().split('\n'):
    src, han, zi, fc, fk, rule, split, parts, given, gko, mecha, mko, mparts = line.split('|')
    F = fam[fk]
    out.append({'source': src, 'hanzi': han, 'courtesy': None if zi == '—' else zi, 'faction': fc, 'family': fk, 'rule': int(rule), 'split': split,
                'parts': parts.split('+'), 'given': given, 'given_ko': gko, 'fantasy': given + ' ' + F['name'], 'fantasy_ko': gko + ' ' + F['ko'],
                'initials': given[0] + '.' + F['name'][0] + '.', 'class': CLASS[src], 'weapon': owner.get(src), 'epithet': epi.get(src),
                'home': home[src][0], 'home_record': home[src][2], 'race': RG[home[src][0]]['race'], 'role': home[src][1], 'elements': elems(parts.split('+')),
                'mecha': mecha, 'mecha_ko': mko, 'mecha_parts': (mparts or parts).split('+')})
D = {'version': 5, 'note': '아나그램 크로니클 설정 표 — tools/build.py 가 짓는다(손으로 고치지 않는다). 규칙은 docs/RULES.md, 검사는 node tools/check.cjs',
     'factions': fac, 'regions': regions, 'races': races, 'elements': elements, 'part_element': PART_ELEMENT, 'roles': roles, 'families': list(fam.values()), 'weapons': wp, 'characters': out}
json.dump(D, open('data/characters.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
open('data/characters.json', 'a').write('\n')
# 도감 — 사람이 읽는 판
W = {w['key']: w for w in wp}
RL = {r['key']: r for r in roles}; RC = {r['key']: r for r in races}; EL = {e['key']: e for e in elements}
L = ['# 아나그램 크로니클 — 도감', '', '> `tools/build.py` 가 짓는다(손으로 고치지 않는다). 이름은 조각 낱말의 글자를 하나도 더하거나 빼지 않고 재배열한 것 — 규칙은 [RULES.md](RULES.md).', '']
for f in fac:
    L += ['## ' + f['title'], '*' + f['note'] + '* — 이름의 비밀: ' + f['hanzi'] + ' · ' + f['split'] + ' → `' + ' + '.join(f['parts']) + '` → ' + f['name'], '']
    for c in [c for c in out if c['faction'] == f['key']]:
        F = fam[c['family']]
        L += ['### ' + c['fantasy'] + ' · ' + c['fantasy_ko'],
              '- **원본:** ' + c['source'] + ' (' + c['hanzi'] + (' · 자 ' + c['courtesy'] if c['courtesy'] else '') + ') | **인장:** `' + c['initials'] + '` | **메카 호출명:** ' + c['mecha'] + ' (' + c['mecha_ko'] + ')',
              '- **클래스:** ' + c['class'] + ' (' + RL[c['role']]['ko'] + ' · 메카 ' + RL[c['role']]['mecha'] + ')',
              '- **본적 · 종족:** ' + RG[c['home']]['name'] + ' · ' + RG[c['home']]['ko'] + ' (' + c['home_record'] + ') · ' + RC[c['race']]['ko'],
              '- **결:** ' + ' · '.join(EL[e]['ko'] for e in c['elements']),
              *(['- **이명 · 메카 프로젝트명 `' + c['epithet']['name'] + '`** (' + c['epithet']['ko'] + '): 자 ' + c['epithet']['hanzi'] + ' — ' + c['epithet']['split'] + ' → `' + ' + '.join(c['epithet']['parts']) + '`'] if c['epithet'] else []),
              '- **이름 `' + c['given'] + '`:** ' + c['split'] + ' → `' + ' + '.join(c['parts']) + '`' + ('' if c['mecha_parts'] == c['parts'] else ' (메카는 `' + ' + '.join(c['mecha_parts']) + '`)'),
              '- **성 `' + F['name'] + '`:** ' + F['split'] + ' → `' + ' + '.join(F['parts']) + '`',
              '- **가문 모토:** *' + F['motto'] + '* — ' + F['motto_ko']]
        if c['weapon']:
            w = W[c['weapon']]
            L.append('- **무기:** ' + w['name'] + ' · ' + w['ko'] + ' (' + w['kind'] + ' · 원본 ' + w['source'] + ') — ' + w['split'] + ' → `' + ' + '.join(w['parts']) + '`')
            L.append('  - 판타지: ' + w['fantasy'])
            L.append('  - 메카: ' + w['mecha'])
        L.append('')
L += ['## 한눈에', '', '| 세력 | 판타지 | 읽는 법 | 인장 | 메카 | 원본 | 이름 / 성 조각 |', '|---|---|---|---|---|---|---|']
fk = {f['key']: f['ko'] for f in fac}
for c in out:
    L.append('| ' + ' | '.join([fk[c['faction']], '**' + c['fantasy'] + '**', c['fantasy_ko'], '`' + c['initials'] + '`', c['mecha'], c['source'] + ' (' + c['hanzi'] + ')',
                               '`' + '+'.join(c['parts']) + '` / `' + '+'.join(fam[c['family']]['parts']) + '`']) + ' |')
open('docs/CODEX.md', 'w', encoding='utf-8').write('\n'.join(L) + '\n')
import collections
Wd = ['# 아나그램 크로니클 — 세계 편', '', '> `tools/build.py` 가 짓는다(손으로 고치지 않는다). 첫 판(2026-12-21) — 이름 짓는 법은 [RULES.md](RULES.md), 인물은 [CODEX.md](CODEX.md).', '',
      '## 1. 세력', '', '| 세력 | 이름의 비밀 | 판타지 | 메카 |', '|---|---|---|---|']
for f in fac: Wd.append('| **' + f['title'] + '** | ' + f['hanzi'] + ' → `' + ' + '.join(f['parts']) + '` | ' + f['fantasy'] + ' | ' + f['mecha'] + ' |')
Wd += ['', '## 2. 땅(본적)과 종족', '', '인물의 종족은 **본적**이 정한다 — 섬기는 세력과는 따로다(북쪽 초원에서 난 수인이 산속 왕국의 왕이 된다). 예외 하나 — 마초는 기록의 본적(우부풍) 대신 자란 땅 코스트월로 친다(사용자 2026-12-21 「마초는 예외로 수인으로」).', '',
       '| 땅 | 읽는 법 | 원본 | 이름의 비밀 | 종족 | 모습 | 이 땅에서 난 인물 |', '|---|---|---|---|---|---|---|']
for r in regions:
    who = [c['given'] + '(' + c['source'] + ')' for c in out if c['home'] == r['key']]
    Wd.append('| **' + r['name'] + '** | ' + r['ko'] + ' | ' + r['hanzi'] + ' | ' + r['split'] + ' → `' + ' + '.join(r['parts']) + '` | ' + RC[r['race']]['ko'] + ' | ' + r['note'] + ' | ' + ' · '.join(who) + ' |')
Wd += ['', '| 종족 | 판타지의 표지 | 메카의 대응 | 인물 수 |', '|---|---|---|---|']
for r in races: Wd.append('| **' + r['ko'] + '** | ' + r['fantasy'] + ' | ' + r['mecha'] + ' | ' + str(sum(1 for c in out if c['race'] == r['key'])) + ' |')
Wd += ['', '## 3. 결(속성)', '', '인물의 결은 **이름의 조각**에서 나온다 — 첫 조각이 주, 둘째 조각이 부(雲 = RAIN + SAY → 물 · 소리). 다만 둘째 조각의 결이 훨씬 드물면(쓰임이 절반이 안 되면) 그쪽이 주가 된다(備 = READY + ALL → 쇠 · 마음). 판타지에서는 마법, 메카에서는 핵심 기술이다.', '',
       '| 결 | 판타지 | 메카 | 조각 낱말 | 주로 가진 인물 |', '|---|---|---|---|---|']
for e in elements:
    ks = [k for k, v in PART_ELEMENT.items() if v == e['key']]
    who = [c['given'] for c in out if c['elements'] and c['elements'][0] == e['key']]
    Wd.append('| **' + e['ko'] + '** | ' + e['fantasy'] + ' | ' + e['mecha'] + ' | ' + ' '.join(ks) + ' | ' + ' · '.join(who) + ' |')
Wd += ['', '## 4. 직업 갈래', '', '| 갈래 | 메카 병과 | 하는 일 | 인물 |', '|---|---|---|---|']
for r in roles: Wd.append('| **' + r['ko'] + '** | ' + r['mecha'] + ' | ' + r['note'] + ' | ' + ' · '.join(c['given'] + '(' + c['source'] + ')' for c in out if c['role'] == r['key']) + ' |')
open('docs/WORLD.md', 'w', encoding='utf-8').write('\n'.join(Wd) + '\n')
print('세력', len(fac), '· 가문', len(fam), '· 무기', len(wp), '· 인물', len(out))
