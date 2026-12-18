"""인물 표 짓기 — 손으로 적은 줄을 data/characters.json 으로(이름 규칙은 docs/RULES.md)."""
import json
# 원본 | 한자 | 자 | 세력 | 규칙(1 파자 · 2 뜻) | 이름 글자 = 조각(한자) | 영어 조각 | 어근 | 어미 | 메카 이름
ROWS = """
유비|劉備|玄德|shu|2|備 = 갖추다 · 모두|READY+ALL|Layadrel|ion|Dellarya
관우|關羽|雲長|shu|2|羽 = 깃|FEATHER|Faereth|iel|Hetfaer
장비|張飛|益德|shu|2|飛 = 날다 · 솟다|FLY+SOAR|Falyros|dor|Sarfloy
제갈량|諸葛亮|孔明|shu|1|亮 = 高(높은 누각) + 儿(사람)|TOWER+MAN|Wentamor|iel|Morwenta
조운|趙雲|子龍|shu|1|雲 = 雨 + 云|RAIN+SAY|Arsiyan|dor|Sairyan
마초|馬超|孟起|shu|1|超 = 走 + 召|RUN+CALL|Cullarn|ion|Luncarl
황충|黃忠|漢升|shu|1|忠 = 中 + 心|MID+HEART|Mithraed|ion|Redmitha
강유|姜維|伯約|shu|1|維 = 糸(묶는 실) + 隹|TIE+BIRD|Tiberid|ion|Dibrite
방통|龐統|士元|shu|1|統 = 糸(묶는 실) + 充|TIE+FULL|Lutfiel|dor|Telfuil
법정|法正|孝直|shu|1|正 = 一 + 止|ONE+STOP|Posento|dor|Tensopo
조조|曹操|孟德|wei|1|操 = 扌 + 喿(나무 위 새 떼의 울음)|HAND+CRY|Dachryn|is|Drychan
사마의|司馬懿|仲達|wei|1|懿 = 壹(오직 하나) + 心|SOLE+MIND|Mendosil|an|Soldemin
하후돈|夏侯惇|元讓|wei|1|惇 = 忄 + 享|SOUL+FEAST|Faustoles|an|Solufaest
장료|張遼|文遠|wei|1|遼 = 辶 + 尞(횃불)|ROAD+FIRE|Faredior|is|Diorfare
순욱|荀彧|文若|wei|1|彧 = 或 + 彡(가닥)|OR+STRAND|Dorstran|is|Standror
곽가|郭嘉|奉孝|wei|1|嘉 = 壴(북) + 加|DRUM+MORE|Mordumer|ek|Murdorem
허저|許褚|仲康|wei|1|褚 = 衤 + 者|CLOTH+ONE|Colethon|us|Thelonoc
전위|典韋|—|wei|2|韋 = 무두질한 가죽|HIDE+TAN|Thaiden|us|Danithe
조인|曹仁|子孝|wei|1|仁 = 人 + 二|MAN+TWO|Montaw|is|Wontam
서황|徐晃|公明|wei|1|晃 = 日 + 光|SUN+LIGHT|Gilsunth|an|Sulnight
손권|孫權|仲謀|wu|1|權 = 木 + 雚(황새)|TREE+STORK|Torkester|on|Kestorter
손책|孫策|伯符|wu|1|策 = 竹 + 朿(가시)|CANE+THORN|Canthoren|or|Nachtoren
주유|周瑜|公瑾|wu|1|瑜 = 玉 + 兪(끄덕여 그렇다 하다)|GEM+NOD|Mondeg|ynth|Domgen
육손|陸遜|伯言|wu|1|遜 = 辶 + 孫(뒤를 잇는 이)|WALK+HEIR|Kelwahir|on|Whalkeir
여몽|呂蒙|子明|wu|1|蒙 = 艹 + 冡(덮다)|HERB+VEIL|Belhevir|on|Verbheil
감녕|甘寧|興霸|wu|1|寧 = 宀 + 心 (+ 皿 · 丁)|ROOF+MIND|Dominfor|on|Dofromin
태사자|太史慈|子義|wu|1|慈 = 玆(검다) + 心|DARK+HEART|Thardrake|on|Thrakedar
장소|張昭|子布|wu|1|昭 = 日 + 召(소리쳐 부르다)|SUN+HAIL|Sulhain|or|Hulsain
여포|呂布|奉先|west|1|布 = 𠂇(손) + 巾|HAND+CLOTH|Dolchanth|rak|Chaldonth
동탁|董卓|仲穎|west|1|卓 = 卜(점) + 早(이른 아침)|OMEN+DAWN|Mondawen|rak|Wendoman
원소|袁紹|本初|han|1|紹 = 糸(끈) + 召(소리쳐 부르다)|CORD+HAIL|Chalidor|ia|Raldoich
초선|貂蟬|—|han|1|蟬 = 虫 + 單|WORM+LONE|Morlowen|ia|Lowermon
장각|張角|—|turban|2|角 = 뿔 · 모서리|HORN+EDGE|Gedhoren|ath|Rhodegen
화타|華佗|元化|han|1|佗 = 亻 + 它(뱀)|HUMAN+ASP|Shumapan|ia|Sumphana
"""
# 한글로 읽는 법 — 판타지 이름 | 메카 이름(사용자 2026-12-18 「한글로 읽는 법도 같이 적어줘」)
KO = {
 '유비': ('라야드렐리온', '델라리아'), '관우': ('파에레시엘', '헷파에르'), '장비': ('팔리로스도르', '사르플로이'), '제갈량': ('웬타모리엘', '모르웬타'),
 '조운': ('아르시안도르', '사이리안'), '마초': ('쿨라르니온', '룬칼'), '황충': ('미스라에디온', '레드미타'), '강유': ('티베리디온', '디브라이트'),
 '방통': ('루트필도르', '텔푸일'), '법정': ('포센토도르', '텐소포'), '조조': ('다크리니스', '드라이칸'), '사마의': ('멘도실란', '솔데민'),
 '하후돈': ('파우스톨레산', '솔루파에스트'), '장료': ('파레디오리스', '디오르파레'), '순욱': ('도르스트라니스', '스탄드로르'), '곽가': ('모르두메렉', '무르도렘'),
 '허저': ('콜레토누스', '텔로녹'), '전위': ('타이데누스', '다니테'), '조인': ('몬타위스', '원탐'), '서황': ('길순탄', '술나이트'),
 '손권': ('토르케스테론', '케스토르테르'), '손책': ('칸토레노르', '나흐토렌'), '주유': ('몬데긴스', '돔겐'), '육손': ('켈와히론', '왈케이르'),
 '여몽': ('벨헤비론', '베르브헤일'), '감녕': ('도민포론', '도프로민'), '태사자': ('타르드라케온', '트라케다르'), '장소': ('술하이노르', '훌사인'),
 '여포': ('돌칸스락', '칼돈스'), '동탁': ('몬다웬락', '웬도만'), '원소': ('칼리도리아', '랄도이크'), '초선': ('모를로웨니아', '로웨르몬'),
 '장각': ('게드호레나스', '로데겐'), '화타': ('슈마파니아', '숨파나'),
}
out = []
for line in ROWS.strip().split('\n'):
    ko, han, zi, fac, rule, split, parts, root, suf, mecha = line.split('|')
    out.append({'source': ko, 'hanzi': han, 'courtesy': None if zi == '—' else zi, 'faction': fac, 'rule': int(rule), 'split': split,
                'parts': parts.split('+'), 'root': root, 'suffix': suf, 'fantasy': root + suf, 'fantasy_ko': KO[ko][0], 'mecha': mecha, 'mecha_ko': KO[ko][1]})
D = {'version': 1, 'note': '아나그램 크로니클 인물 표 — tools/build.py 가 짓는다(손으로 고치지 않는다). 규칙은 docs/RULES.md, 검사는 node tools/check.cjs',
     'suffixes': {'shu': ['ion', 'dor', 'iel', 'riel'], 'wei': ['is', 'an', 'ek', 'us', 'k'], 'wu': ['on', 'ynth', 'or'], 'west': ['gar', 'grim', 'rak'],
                  'han': ['ius', 'ian', 'ia'], 'turban': ['ath', 'iel', 'oth']},
     'characters': out}
json.dump(D, open('data/characters.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
open('data/characters.json', 'a').write('\n')
print('인물', len(out))
