/* 원래 인물 이름이 글에 보이나 — 컷 정보 한 줄 · 모습 한 줄 · 도감 화면 검사가 같이 쓴다(tools/check.cjs · tests/screen.cjs).
   보통 낱말과 글자가 같은 이름(HOMONYM)은 낱말 하나로 설 때만(뒤에 토씨는 된다) 이름으로 본다 — 「장비실」 · 「조인다」 는 아니다.
   앞뒤 낱말까지 봐야 아는 보통 말은 PLAIN 에 적는다(「음향 장비를 손보는」). 나머지 이름은 글 어디에 있어도 이름이다. (2026-12-22 — 조조 메카 9번 「수영 클럽 장비실」 이 걸렸다) */
'use strict';
const HOMONYM = ['장비', '장소', '조인', '원소', '법정', '주유', '전위', '장보', '장량'];
const PLAIN = /장비 정비실?|(?:음향|사수|식별|위장|권한|수영|촬영|등산|잠수|정비|구조) 장비|(?:방금|막|꽉|단단히) 조인|(?:인물|일반|세계|촬영|만남의) 장소/g;
const JOSA = '(?:이|가|은|는|을|를|의|와|과|도|만|에게|에게서|한테|께|로|으로|처럼|보다|까지|부터|마저|조차|랑|이랑|이나|이다|였다|이었다|야|아)';
const RX = Object.fromEntries(HOMONYM.map(n => [n, new RegExp(`(?<![가-힣])${n}${JOSA}?(?![가-힣])`)]));
/* text 에 인물 ch(characters.json 한 줄)의 원래 이름 — 한글 · 한자 — 이 보이면 그 이름, 아니면 '' */
function shows(text, ch) {
  const t = String(text || '');
  if (ch.hanzi && t.includes(ch.hanzi)) return ch.hanzi;
  if (!ch.source || !t.includes(ch.source)) return '';
  const rx = RX[ch.source];
  return !rx || rx.test(t.replace(PLAIN, ' ')) ? ch.source : '';
}
module.exports = { shows, HOMONYM };
