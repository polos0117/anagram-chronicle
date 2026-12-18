"""인물 표 짓기 — 손으로 적은 줄을 data/characters.json 으로(이름 규칙은 docs/RULES.md)."""
import json
# 성씨 표: 성 | 열쇠(같은 성 다른 가문은 열쇠를 달리) | 풀이 | 규칙(1 파자 · 2 뜻) | 영어 조각 | 가문명 | 한글
FAMILIES = """
劉|liu|劉 = 金 + 刀 (+ 卯)|1|ORE+BLADE|Aldebore|알데보어
關|guan|關 = 門 안의 빗장 + 그것을 꿰는 줄|1|ROD+WIRE|Dorwier|도르위어
張|zhang_zhuo|張 = 弓 + 長(길다)|1|ARC+LONG|Glancor|글란코르
張|zhang_yanmen|張 = 弓 + 長(어른)|1|BOW+ELDER|Belwedor|벨웨도르
張|zhang_pengcheng|張 = 弓 + 長(우두머리)|1|ARC+HEAD|Cadhare|카드하레
張|zhang_julu|張 = 弓 + 長(어른)|1|ARC+ELDER|Celdrear|셀드레아르
諸葛|zhuge|諸(모두) + 葛(칡덩굴)|1|VINE+ALL|Lavelin|라벨린
趙|zhao|趙 = 走 + 肖(닮다)|1|RUN+LIKE|Kerulin|케룰린
馬|ma|馬 = 말 · 갈기|2|STEED+MANE|Demestean|데메스테안
黃|huang|黃 = 누른빛|2|AMBER|Embar|엠바르
姜|jiang|姜 = 羊 + 女|1|EWE+LADY|Wyedale|와이데일
龐|pang|龐 = 广(굴 · 집) + 龍|1|DEN+DRAKE|Kedrande|케드란데
法|fa|法 = 氵 + 去|1|WATER+GO|Gowaret|고와렛
曹|cao|曹 = 東 + 曰|1|EAST+WORD|Astrowed|아스트로웨드
司馬|sima|司(맡다) + 馬|1|TEND+MARE|Mardente|마르덴테
夏侯|xiahou|夏(여름) + 侯(제후)|1|SUMMER+EARL|Marselmure|마르셀뮈어
荀|xun|荀 = 艹 + 旬(열흘)|1|HERB+TEN|Benther|벤터
郭|guo|郭 = 享 + 阝(고을)|1|FEAST+TOWN|Stanfowet|스탄포웻
許|xu_xu|許 = 言 + 午|1|WORD+NOON|Nordowon|노르도원
典|dian|典 = 冊 + 丌(받침대)|1|TOME+DESK|Medostek|메도스텍
徐|xu|徐 = 彳 + 余(남다 · 쉬다)|1|WALK+REST|Stalwerk|스탈웨르크
孫|sun|孫 = 子 + 系(잇는 줄)|1|SON+LINE|Selinon|셀리논
周|zhou|周 = 두루 · 둘레|2|AROUND|Raudon|라우돈
陸|lu|陸 = 阝(언덕) + 坴(솟은 땅)|1|LAND+RISE|Serildan|세릴단
呂|lv_runan|呂 = 口 + 口|1|TWIN+SAY|Wystain|위스테인
呂|lv_wuyuan|呂 = 口 + 口|1|DUAL+ROAR|Laroudar|라루다르
甘|gan|甘 = 달다|2|NECTAR|Trecan|트레칸
太史|taishi|太(크다) + 史(붓을 든 이)|1|GREAT+PEN|Gepranet|게프라넷
董|dong|董 = 艹(갈대) + 重(무거운 짐)|1|REED+LOAD|Dreadole|드레돌
袁|yuan|袁 = 긴 옷|2|ROBE+LONG|Belgoron|벨고론
貂|diao|貂 = 담비|2|MARTEN|Tarmen|타르멘
華|hua|華 = 꽃|2|FLOWER|Wolfer|울페르
"""
# 인물: 원본 | 한자 | 자 | 세력 | 가문 열쇠 | 규칙 | 이름 글자 풀이 | 영어 조각 | 이름 | 한글 | 메카(통칭-형식 기호) | 한글 | 메카 조각(다르면)
ROWS = """
유비|劉備|玄德|shu|liu|2|備 = 갖추다 · 모두|READY+ALL|Layadrel|라야드렐|DELLARY-A|델라리 A|
관우|關羽|雲長|shu|guan|2|羽 = 날개 · 깃|WING|Gwin|그윈|AETHER-F|에테르 F|FEATHER
장비|張飛|益德|shu|zhang_zhuo|2|飛 = 날다 · 솟다|FLY+SOAR|Falyros|팔리로스|SOLFAR-Y|솔파르 Y|
제갈량|諸葛亮|孔明|shu|zhuge|1|亮 = 高(높은 누각) + 儿(사람)|TOWER+MAN|Morwenta|모르웬타|WARMONT-E|워몬트 E|
조운|趙雲|子龍|shu|zhao|1|雲 = 雨 + 云|RAIN+SAY|Arsiyan|아르시안|RAYSIA-N|레이시아 N|
마초|馬超|孟起|shu|ma|1|超 = 走 + 召|RUN+CALL|Cullarn|쿨라른|CULLAN-R|컬란 R|
황충|黃忠|漢升|shu|huang|1|忠 = 中 + 心|MID+HEART|Mithraed|미스라에드|MITHRA-ED|미스라 ED|
강유|姜維|伯約|shu|jiang|1|維 = 糸(묶는 실) + 隹|TIE+BIRD|Tiberid|티베리드|TIBIRE-D|티비레 D|
방통|龐統|士元|shu|pang|1|統 = 糸(묶는 실) + 充|TIE+FULL|Lutfiel|루트필|FLUITE-L|플루이트 L|
법정|法正|孝直|shu|fa|1|正 = 一 + 止|ONE+STOP|Posento|포센토|PONTES-O|폰테스 O|
조조|曹操|孟德|wei|cao|1|操 = 扌 + 喿(나무 위 새 떼의 울음)|HAND+CRY|Dachryn|다크린|DRYCAN-H|드라이칸 H|
사마의|司馬懿|仲達|wei|sima|1|懿 = 壹(오직 하나) + 心|SOLE+MIND|Mendosil|멘도실|MELODIN-S|멜로딘 S|
하후돈|夏侯惇|元讓|wei|xiahou|1|惇 = 忄 + 享|SOUL+FEAST|Faustoles|파우스톨레스|FAUSTEL-OS|파우스텔 OS|
장료|張遼|文遠|wei|zhang_yanmen|1|遼 = 辶 + 尞(횃불)|ROAD+FIRE|Faredior|파레디오르|FEDORIA-R|페도리아 R|
순욱|荀彧|文若|wei|xun|1|彧 = 或 + 彡(가닥)|OR+STRAND|Dorstran|도르스트란|DORNAST-R|도르나스트 R|
곽가|郭嘉|奉孝|wei|guo|1|嘉 = 壴(북) + 加|DRUM+MORE|Mordumer|모르두메르|MURDORE-M|무르도레 M|
허저|許褚|仲康|wei|xu_xu|1|褚 = 衤 + 者|CLOTH+ONE|Colethon|콜레톤|COLTHEN-O|콜텐 O|
전위|典韋|—|wei|dian|2|韋 = 무두질한 가죽|HIDE+TAN|Thaiden|타이덴|THADEN-I|타덴 I|
조인|曹仁|子孝|wei|cao|1|仁 = 人 + 二|MAN+TWO|Montaw|몬타우|WONTA-M|원타 M|
서황|徐晃|公明|wei|xu|1|晃 = 日 + 光|SUN+LIGHT|Gilsunth|길순스|LUSTHIN-G|러스틴 G|
손권|孫權|仲謀|wu|sun|1|權 = 木 + 雚(황새)|TREE+STORK|Torkester|토르케스테르|KESTRO-TER|케스트로 TER|
손책|孫策|伯符|wu|sun|1|策 = 竹 + 朿(가시)|CANE+THORN|Canthoren|칸토렌|NORTHAC-EN|노르탁 EN|
주유|周瑜|公瑾|wu|zhou|1|瑜 = 玉 + 兪(끄덕여 그렇다 하다)|GEM+NOD|Mondeg|몬데그|MONDE-G|몬데 G|
육손|陸遜|伯言|wu|lu|1|遜 = 辶 + 孫(뒤를 잇는 이)|WALK+HEIR|Kelwahir|켈와히르|WHEILAR-K|웨일라르 K|
여몽|呂蒙|子明|wu|lv_runan|1|蒙 = 艹 + 冡(덮다)|HERB+VEIL|Belhevir|벨헤비르|BELHIVE-R|벨하이브 R|
감녕|甘寧|興霸|wu|gan|1|寧 = 宀 + 心 (+ 皿 · 丁)|ROOF+MIND|Dominfor|도민포르|DOMINO-FR|도미노 FR|
태사자|太史慈|子義|wu|taishi|1|慈 = 玆(검다) + 心|DARK+HEART|Thardrake|타르드라케|THARKAD-ER|타르카드 ER|
장소|張昭|子布|wu|zhang_pengcheng|1|昭 = 日 + 召(소리쳐 부르다)|SUN+HAIL|Sulhain|술하인|SULIHA-N|술리하 N|
여포|呂布|奉先|west|lv_wuyuan|1|布 = 𠂇(손) + 巾|HAND+CLOTH|Dolchanth|돌칸스|CHALDON-TH|칼돈 TH|
동탁|董卓|仲穎|west|dong|1|卓 = 卜(점) + 早(이른 아침)|OMEN+DAWN|Mondawen|몬다웬|WENDOMA-N|웬도마 N|
원소|袁紹|本初|han|yuan|1|紹 = 糸(끈) + 召(소리쳐 부르다)|CORD+HAIL|Chalidor|칼리도르|CHALDOR-I|칼도르 I|
초선|貂蟬|—|han|diao|1|蟬 = 虫 + 單|WORM+LONE|Morlowen|모를로웬|MORWEN-LO|모르웬 LO|
장각|張角|—|turban|zhang_julu|2|角 = 뿔 · 모서리|HORN+EDGE|Gedhoren|게드호렌|RHODEN-GE|로덴 GE|
화타|華佗|元化|han|hua|1|佗 = 亻 + 它(뱀)|HUMAN+ASP|Shumapan|슈마판|SUMPHA-NA|숨파 NA|
"""
fam = {}
for line in FAMILIES.strip().split('\n'):
    han, key, split, rule, parts, name, ko = line.split('|')
    fam[key] = {'key': key, 'hanzi': han, 'rule': int(rule), 'split': split, 'parts': parts.split('+'), 'name': name, 'ko': ko}
out = []
for line in ROWS.strip().split('\n'):
    src, han, zi, fac, fk, rule, split, parts, given, gko, mecha, mko, mparts = line.split('|')
    F = fam[fk]
    out.append({'source': src, 'hanzi': han, 'courtesy': None if zi == '—' else zi, 'faction': fac, 'family': fk, 'rule': int(rule), 'split': split,
                'parts': parts.split('+'), 'given': given, 'given_ko': gko, 'fantasy': given + ' ' + F['name'], 'fantasy_ko': gko + ' ' + F['ko'],
                'mecha': mecha, 'mecha_ko': mko, 'mecha_parts': (mparts or parts).split('+')})
D = {'version': 2, 'note': '아나그램 크로니클 인물 표 — tools/build.py 가 짓는다(손으로 고치지 않는다). 규칙은 docs/RULES.md, 검사는 node tools/check.cjs',
     'families': list(fam.values()), 'characters': out}
json.dump(D, open('data/characters.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
open('data/characters.json', 'a').write('\n')
print('가문', len(fam), '· 인물', len(out))
