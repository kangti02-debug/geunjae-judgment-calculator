/* 화면에서 쓰는 기준값과 판결 목록. 노임을 갱신할 때는 WAGE_FROM 끝에 조사월, 각 직종 끝에 단가를 더하거나 화면의 노임단가 업로드 기능을 쓴다 */
const WAGE_FROM = ['2024-09-01', '2025-05-01', '2025-09-01', '2026-05-01'];
const WAGE_META = {
  sourceName: '대한건설협회 건설업 임금실태조사',
  appliedLabel: '2026년 9월 1일 적용(2026년 5월 조사 기준)',
  commonStart: '2019-05-01',
  otherStart: WAGE_FROM[0]
};
const WAGE = {
  '보통인부': [169804, 171037, 172068, 172698], '작업반장': [213033, 214661, 215907, 218316], '특별인부': [221506, 224490, 226122, 228717],
  '조력공': [180331, 179958, 179028, 181496], '비계공': [279433, 279613, 281939, 284440], '형틀목공': [272831, 273074, 275790, 275379],
  '철근공': [264104, 265818, 268187, 268932], '철골공': [250239, 251511, 252641, 255172], '용접공': [278326, 280178, 282536, 286330],
  '콘크리트공': [266361, 271064, 273540, 276285], '방수공': [220722, 226204, 228286, 233163], '미장공': [272354, 278998, 277276, 279102],
  '타일공': [284337, 286589, 290939, 294379], '도장공': [253409, 258362, 263017, 268225], '배관공': [238145, 239439, 247897, 249073], '내선전공': [268915, 273539, 273676, 276108]
};
const COMMON_PAST = [['2019-05-01', 130264], ['2019-09-01', 138290], ['2020-05-01', 138989], ['2020-09-01', 141096], ['2021-05-01', 144481], ['2021-09-01', 148510], ['2022-05-01', 153671], ['2022-09-01', 157068], ['2023-05-01', 161858], ['2023-09-01', 165545], ['2024-05-01', 167081]];

const TYPES = { fall: '추락', machine: '기계·끼임', drop: '낙하·붕괴', etc: '감전·화상·부딪힘 등', ill: '업무상 질병' };
/* c 법원·사건번호, d 선고일, t 유형, r 책임비율, src pro=AI 법률검토 PRO, law=법제처 전문 확인. x: 비율 범위에서 뺀 이유. s 위자료 합계, l 상실률, id 법제처 일련번호 */
const CASES = [
  { c: '서울중앙지법 2023가단5145205', d: '2026-11-10', t: 'etc', r: 80, src: 'pro', g: '발전소 건설현장 비계 발판 사고. 근재보험금을 직접 청구한 사건', star: 1 },
  { c: '서울중앙지법 2025가단101330', d: '2026-11-27', t: 'etc', r: 60, src: 'pro', g: '지수제 주입 작업 중 눈 부상. 시공사·하수급인 공동책임' },
  { c: '서울중앙지법 2025가단79079', d: '2026-11-27', t: 'fall', r: 70, src: 'pro', g: '주차장치 설치공사 중 지하로 추락' },
  { c: '서울중앙지법 2022가단5276478', d: '2026-11-19', t: 'fall', r: 40, src: 'pro', g: '사다리 전정작업 추락. 산재급여 공제 뒤 위자료만 인용' },
  { c: '대구지법 김천지원 2025가단30728', d: '2026-10-15', t: 'etc', r: 70, src: 'pro', g: '주방 청소 중 튀김기 기름 화상' },
  { c: '인천지법 2024가단310187', d: '2026-09-01', t: 'machine', r: 65, src: 'pro', g: '프레스에 손목 절단. 방호장치 사각지대와 교육 미비' },
  { c: '전주지법 2025가단13227', d: '2026-07-21', t: 'etc', r: 60, src: 'pro', g: '주방 바닥 육수통에 걸려 화상' },
  { c: '전주지법 2024가단14826', d: '2026-06-02', t: 'drop', r: null, src: 'pro', g: '지하 배관 보수 중 토사 붕괴. 근로자 과실을 인정하지 않음', x: '비율 표시 없음' },
  { c: '수원지법 2023가단12865', d: '2026-05-14', t: 'machine', r: 70, src: 'pro', g: '금속절단 중 손가락 골절. 사업주에게도 공제 후 과실상계 적용' },
  { c: '부산지법 2024가단319525', d: '2026-04-09', t: 'fall', r: 80, src: 'pro', g: '고소작업차 전도 추락', x: '공단 구상' },
  { c: '서울중앙지법 2025가단48419', d: '2026-02-06', t: 'etc', r: 80, src: 'pro', g: '월 가동일수 20일과 가동연한이 쟁점', x: '공단 구상' },
  { c: '전주지법 2023가단25768', d: '2026-01-27', t: 'etc', r: 50, src: 'pro', g: '축사에서 소에 밟힘. 안전교육 미실시' },
  { c: '전주지법 2024가단23295', d: '2026-01-13', t: 'fall', r: 80, src: 'pro', g: '굴착기 버킷이 덤프트럭을 쳐 운전기사 추락' },
  { c: '전주지법 2024가단27464', d: '2025-12-23', t: 'drop', r: 80, src: 'pro', g: '굴착기 버킷 낙하로 사망. 원고가 과실 20%를 스스로 인정' },
  { c: '서울중앙지법 2020가단5140247', d: '2025-07-18', t: 'machine', r: 70, src: 'pro', g: '항타기 도르래에 손 끼임', x: '확인 전' },
  { c: '창원지법 진주지원 2024가단37946', d: '2025-06-27', t: 'machine', r: 70, src: 'pro', g: '칼날에 손가락 부상. 공시송달로 원고 주장 비율 그대로', x: '확인 전' },
  { c: '인천지법 2024나53966', d: '2025-05-21', t: 'fall', r: 70, src: 'pro', g: '웨딩홀 리프트 통로 추락. 1심 2021가단249864도 70%' },
  { c: '인천지법 2022가단200200', d: '2024-03-05', t: 'fall', r: 70, src: 'pro', g: '판넬 부착 작업 중 추락' },
  { c: '서울중앙지법 2022가단5247333', d: '2023-08-17', t: 'drop', r: 90, src: 'pro', g: '벌목 중 토석 낙하. 면책약정으로 청구는 기각', x: '구상 사건' },
  { c: '부산지법 2021가단343206', d: '2023-02-23', t: 'machine', r: 90, src: 'pro', g: '파견근로자 프레스 사고' },
  { c: '서울중앙지법 2020가합514796', d: '2022-11-11', t: 'fall', r: 70, src: 'pro', g: '굴삭기끼리 부딪혀 근로자 추락', x: '공단 구상' },
  { c: '대법원 2021다241618 전원합의체', d: '2022-03-24', t: 'drop', r: 85, src: 'pro', g: '전신주 지주가 쓰러져 사망. 공제 후 과실상계로 바꾼 판결', x: '공단 구상', id: 222621 },
  { c: '인천지법 부천지원 2019가단17609', d: '2021-06-17', t: 'fall', r: 65, src: 'pro', g: '식당 화물용 승강기에서 추락' },
  { c: '대전지법 2019나116724', d: '2020-11-24', t: 'fall', r: 80, src: 'pro', g: '통신케이블 작업 추락. 1심 2017가단225333도 80%' },
  { c: '인천지법 2019나66487', d: '2020-10-15', t: 'machine', r: 30, src: 'pro', g: '작업 중 휴대전화를 쓰다 손가락 부상', x: '확인 전' },
  { c: '대법원 2020다216240', d: '2020-06-25', t: 'drop', r: 60, src: 'pro', g: '거푸집 철선 파단으로 머리 부상. 원심(수원지법 2019나60103) 비율이며, 공제 방식과 중복감정 문제로 파기', s: 41e6, l: 74.43, id: 211751 },
  { c: '울산지법 2015나1802', d: '2016-01-27', t: 'drop', r: 80, src: 'pro', g: '조선소 블록 작업 중 자재에 맞음. 1심 2013가단21795도 80%' },
  { c: '대법원 2011다60247', d: '2013-11-28', t: 'machine', r: 70, src: 'pro', g: '파견근로자 사출기 사고. 원심 대구고법 2010나9475의 70%를 유지', s: 1e7, l: 23.96, id: 171816 },
  { c: '대법원 91다10381', d: '1991-05-28', t: 'fall', r: 50, src: 'pro', g: '선원 추락 사망', x: '1990년대 판결' },
  { c: '서울중앙지법 2023나20869', d: '2023-10-20', t: 'machine', r: 70, src: 'law', g: '그라인더에 손목 부상. 공제 순서 문제로 대법원 2023다297141이 일실수입 부분을 파기', s: 8e6, l: 32.2, id: 607553 },
  { c: '서울중앙지법 2022나11684', d: '2023-05-12', t: 'ill', r: 50, src: 'law', g: '과로로 사망. 이미 공제 후 과실상계로 계산', s: 52e6, l: 100, id: 237171 },
  { c: '의정부지법 고양지원 2018가합75743', d: '2019-11-08', t: 'machine', r: 80, src: 'law', g: '리프트에 끼여 사망', s: 8e7, l: 100, id: 600339 },
  { c: '수원지법 2015나46116', d: '2016-08-25', t: 'machine', r: 70, src: 'law', g: '이송캐리어에 끼여 뇌손상. 대법원 2016다41869가 비율은 유지하고 재산상 손해를 파기', s: 4e7, l: 100, id: 205496 },
  { c: '서울고법 2015나2067268', d: '2016-08-18', t: 'ill', r: 50, src: 'law', g: '벤젠 노출 뒤 백혈병으로 사망. 상고심 대법원 2016다248998의 손해액 판단은 확인 필요', s: 25e6, l: 100, id: 224389 },
  { c: '청주지법 2012가합4524', d: '2013-01-09', t: 'ill', r: 60, src: 'law', g: '유해물질 노출 뒤 백혈병으로 사망', s: 4e7, l: 100, id: 167374 },
  { c: '의정부지법 2011나17107', d: '2012-06-15', t: 'etc', r: 80, src: 'law', g: '튕긴 전선에 맞아 실명. 대법원 2012다60602가 비율은 유지하고 월 22일 가동을 파기', s: 1e7, l: 24, id: 172253 },
  { c: '대전지법 2010가단24708', d: '2012-08-29', t: 'etc', r: 25, src: 'law', g: '경운기 전복', s: 7e6, l: 93.13, id: 172145, x: '근로자 아님(자활참여자)' },
  { c: '수원지법 2008나6950', d: '2008-07-11', t: 'machine', r: 70, src: 'law', g: '파견근로자 엄지 절단. 위자료는 일부만 청구', l: 20, id: 65017 },
  { c: '대전지법 2007가단24975', d: '2007-11-20', t: 'etc', r: 80, src: 'law', g: '포크레인에 부딪힘. 근재보험사가 공동피고, 1인당 한도 2억 원', s: 7e6, l: 9.75, id: 126026, star: 1 },
  { c: '대전지법 천안지원 2003가단6534', d: '2004-07-09', t: 'etc', r: 65, src: 'law', g: '감전으로 다리 절단. 근재보험사에 직접 청구, 1인당 한도 1억 원', s: 15e6, l: 43, id: 69820, star: 1 },
  { c: '대전지법 2023나209517', d: '2025-02-18', t: 'fall', r: 70, src: 'law', g: '고소작업차 추락', l: 15, id: 608341, x: '공단 구상' }
];
/* 과실율 보고서 수정본에서 더한 참고 판례. 판결 원문을 대조하지 못해 모두 x를 두어 자동 범위에서 뺀다. src ref=법무법인 목록, press=언론 보도, rep=비율 미확인. na: 적용 버튼을 두지 않는 이유 */
const REFS = [
  { c: '대전고법 2002나7983', d: '2004-01-29', t: 'fall', r: 50, src: 'ref', g: '용접공. 발 디딤에 부주의하고 안전모 등으로 안전을 확보하지 않음', x: '과거 참고 판례' },
  { c: '서울고법 2003나35054', d: '2003-12-09', t: 'fall', r: 70, src: 'ref', g: '착암공 조공. 필요한 조공을 요구하지 않고 착암기 조작에 부주의', x: '과거 참고 판례' },
  { c: '대전고법 2003나811', d: '2003-11-14', t: 'fall', r: 60, src: 'ref', g: '화물차 기사. 튼튼한 밧줄을 준비하지 않고 고무밧줄 상태를 점검하지 않음', x: '과거 참고 판례' },
  { c: '대구고법 2003나3687', d: '2003-10-10', t: 'fall', r: 50, src: 'ref', g: '형틀목공. 앙카볼트가 제거된 것을 보고도 추락방지 조치를 요구하지 않음', x: '과거 참고 판례' },
  { c: '대구고법 2002나1162', d: '2003-06-27', t: 'fall', r: 90, src: 'ref', g: '형틀목공. 크레인과 거푸집의 연결 상태를 살피지 않음', x: '과거 참고 판례' },
  { c: '서울고법 2002나29130', d: '2003-06-26', t: 'fall', r: 25, src: 'ref', g: '방제작업자. 경사지에서 균형 유지에 부주의. 기왕증이 상당 부분 기여', x: '과거 참고 판례', na: '기왕증이 포함된 비율이라 바로 적용하지 않음' },
  { c: '서울고법 2001나31419', d: '2003-06-25', t: 'fall', r: 70, src: 'ref', g: '배관공. 안전벨트 미착용, 안전모 턱끈 미결속, 비계 고정 미확인', x: '과거 참고 판례' },
  { c: '서울고법 2002나52222', d: '2003-06-12', t: 'fall', r: 80, src: 'ref', g: '용접공. 안전조치를 하지 않고 안전시설·비계를 요구하지 않음', x: '과거 참고 판례' },
  { c: '서울고법 2001나50663', d: '2003-04-24', t: 'fall', r: 60, src: 'ref', g: '내장목공. 사다리를 안전하게 설치하지 않고 보조자를 두지 않음', x: '과거 참고 판례' },
  { c: '대구고법 2002나7276', d: '2003-01-28', t: 'fall', r: 60, src: 'ref', g: '종자채취작업자. 나뭇가지의 강도를 살피지 않음', x: '과거 참고 판례' },
  { c: '대전고법 2002나3349', d: '2002-09-27', t: 'fall', r: 60, src: 'ref', g: '철근공. 고정되지 않은 사다리임을 알고도 보조를 요청하지 않음. 법률구조공단 자료에는 대전지법으로 적혀 있음', x: '과거 참고 판례' },
  { c: '광주고법 2001나6960', d: '2002-09-06', t: 'fall', r: 60, src: 'ref', g: '전기작업자. 고정되지 않은 강판 위를 확인 없이 건넘', x: '과거 참고 판례' },
  { c: '대구고법 2001나5648', d: '2002-05-24', t: 'fall', r: 60, src: 'ref', g: '비계공. 기울어진 비계에 안전모·안전대 없이 오름', x: '과거 참고 판례' },
  { c: '서울고법 99나45453', d: '2000-05-18', t: 'fall', r: 60, src: 'ref', g: '기계정비공. 화기에 약한 로프 사용, 안전모 미착용', x: '과거 참고 판례' },
  { c: '서울고법 99나33597', d: '2000-02-10', t: 'fall', r: 50, src: 'ref', g: '화물차 기사. 밧줄이 끊어질 가능성을 살피지 않고 위험한 위치에서 당김', x: '과거 참고 판례' },
  { c: '서울고법 99나26001', d: '2000-02-02', t: 'fall', r: 30, src: 'ref', g: '커튼 소매업자. 불안정한 사다리에서 작업을 멈추거나 도움을 요청하지 않음', x: '과거 참고 판례' },
  { c: '대구고법 2002나6631', d: '2003-04-02', t: 'machine', r: 50, src: 'ref', g: '프레스공. 풋스위치가 연결됐을 가능성을 살피지 않음', x: '과거 참고 판례' },
  { c: '서울고법 2002나21877', d: '2002-11-08', t: 'machine', r: 50, src: 'ref', g: '현장실습생. 지시를 따르지 않고 정해진 작업 위치를 벗어남', x: '과거 참고 판례' },
  { c: '대구고법 2002나3595', d: '2002-10-04', t: 'machine', r: 50, src: 'ref', g: '프레스공. 편의를 위해 안전장치를 스스로 끔', x: '과거 참고 판례' },
  { c: '대구고법 2001나5549', d: '2002-04-26', t: 'machine', r: 40, src: 'ref', g: '생산부 차장. 안전장치를 수리한 뒤 작업하라는 지시를 무시', x: '과거 참고 판례' },
  { c: '대구고법 2001나7064', d: '2002-04-19', t: 'machine', r: 65, src: 'ref', g: '포장작업자. 안전장치가 작동하는지 살피지 않음', x: '과거 참고 판례' },
  { c: '서울고법 2001나39901', d: '2001-10-25', t: 'machine', r: 70, src: 'ref', g: '프레스공. 안전장치의 높이를 확인하지 않음', x: '과거 참고 판례' },
  { c: '서울고법 98나67319', d: '1999-12-24', t: 'machine', r: 20, src: 'ref', g: '프레스공. 전원을 끄지 않고 감지되지 않는 방향으로 손을 넣음', x: '과거 참고 판례' },
  { c: '서울고법 2003나9140', d: '2004-01-28', t: 'machine', r: 70, src: 'ref', g: '용접공. 가스관의 이동 상태를 살피지 않음', x: '과거 참고 판례' },
  { c: '부산고법 2003나2130', d: '2003-11-27', t: 'machine', r: 70, src: 'ref', g: '기계공. 불필요하게 손을 넣고 작동 상황에 부주의', x: '과거 참고 판례' },
  { c: '서울고법 2002나64607', d: '2003-11-11', t: 'machine', r: 70, src: 'ref', g: '형틀목공. 톱날 덮개를 제치고 장갑을 낀 채 무리하게 작업', x: '과거 참고 판례' },
  { c: '광주고법 2002나6332', d: '2003-01-10', t: 'machine', r: 85, src: 'ref', g: '목재가공작업자. 안전한 도구 없이 컨베이어 밑으로 들어감', x: '과거 참고 판례' },
  { c: '서울고법 2001나50670', d: '2002-09-27', t: 'machine', r: 70, src: 'ref', g: '목재가공작업자. 회전하는 톱날에 손이 닿지 않게 주의하지 않음', x: '과거 참고 판례' },
  { c: '대전고법 2001나4123', d: '2002-09-04', t: 'machine', r: 60, src: 'ref', g: '목공. 불량한 톱날·안전커버를 그대로 두고 튀어 오른 합판에 손을 댐', x: '과거 참고 판례' },
  { c: '서울고법 2001나50861', d: '2002-03-14', t: 'machine', r: 70, src: 'ref', g: '선반공. 안전대책을 세우기 전에 위험한 작업을 강행', x: '과거 참고 판례' },
  { c: '대전고법 2003나9955', d: '2004-10-22', t: 'etc', r: 85, src: 'ref', g: '감전. 배전활선전공. 활선작업 종료를 확인하지 않고 절연장갑을 끼지 않음', x: '과거 참고 판례' },
  { c: '서울고법 2003나55495', d: '2003-12-17', t: 'etc', r: 60, src: 'ref', g: '감전. 석재공. 물이 고인 곳에서 낡은 그라인더를 사용', x: '과거 참고 판례' },
  { c: '서울고법 2001나58513', d: '2002-10-31', t: 'etc', r: 50, src: 'ref', g: '감전. 비계공. 고압선 주의 교육을 받고도 안전조치를 요구하지 않음', x: '과거 참고 판례' },
  { c: '대구고법 99나6099', d: '2000-11-30', t: 'etc', r: 60, src: 'ref', g: '감전. 비파괴검사회사 직원. 안전장갑·안전벨트 미착용', x: '과거 참고 판례' },
  { c: '광주고법 99나273', d: '1999-04-16', t: 'etc', r: 70, src: 'ref', g: '감전. 배전전공. 전류 차단을 확인하지 않고 활선장갑을 벗은 채 전선을 만짐', x: '과거 참고 판례' },
  { c: '부산고법 2003나9032', d: '2004-06-25', t: 'drop', r: 75, src: 'ref', g: '브라스팅공. 지게차 위 H빔의 낙하에 대비해 떨어져서 유도하지 않음', x: '과거 참고 판례' },
  { c: '대전고법 2002나5420', d: '2003-09-04', t: 'drop', r: 75, src: 'ref', g: '구조물해체 작업자. 비치된 안전모 미착용', x: '과거 참고 판례' },
  { c: '광주고법 2002나23', d: '2002-10-25', t: 'drop', r: 80, src: 'ref', g: '항만근로자. 붐대 바로 아래에서 기중기 쪽을 살피지 않음', x: '과거 참고 판례' },
  { c: '대전고법 2001나6815', d: '2002-04-12', t: 'drop', r: 80, src: 'ref', g: '형틀목공. 형틀 제거의 위험을 알면서 바닥 상황을 살피지 않음', x: '과거 참고 판례' },
  { c: '서울북부지법 민사9단독(디에이치알건설)', d: '2026-09-09', t: 'fall', r: 80, src: 'press', g: '공장 화재복구 현장 지붕에서 추락해 사망. 징벌적 손해배상 1억 원은 별도', x: '언론 보도, 사건번호 없음' },
  { c: '법원 미확인(다움종합건설)', d: '2025-06', t: 'fall', r: 75, src: 'press', g: '창고 신축 현장에서 재하청 일용직 추락 사망. 1심, 위자료만 인정', x: '언론 보도, 사건번호 없음' },
  { c: '대구지법 2014가단27071', d: '', t: 'fall', r: null, src: 'rep', g: '추락. 보고서의 과실 30%를 확인하지 못함. 사건은 검색됨', x: '비율 미확인' },
  { c: '창원지법 2021가단2915', d: '', t: '', r: null, src: 'rep', g: '사고 유형 미확인. 보고서의 과실 35%를 확인하지 못함. 사건은 검색됨', x: '비율 미확인' },
  { c: '서울중앙지법 2021가단5326512', d: '', t: 'fall', r: null, src: 'rep', g: '추락. 보고서의 과실 30%와 사건번호를 확인하지 못함', x: '비율 미확인' },
  { c: '부산지법 서부지원 2019가단104462', d: '', t: 'etc', r: null, src: 'rep', g: '감전. 보고서의 과실 25%와 사건번호를 확인하지 못함', x: '비율 미확인' },
  { c: '서울남부지법 2020가단247392', d: '', t: 'drop', r: null, src: 'rep', g: '중량물 낙하. 보고서의 과실 20%와 사건번호를 확인하지 못함', x: '비율 미확인' },
  { c: '서울중앙지법 2021나61569', d: '', t: '', r: null, src: 'rep', g: '사고 유형 미확인. 보고서의 과실 40%와 사건번호를 확인하지 못함', x: '비율 미확인' }
];
CASES.push(...REFS);
const SRC = { ref: '2차 자료(법무법인 목록), 원문 미대조', press: '언론 보도, 원문 미대조', rep: '비율 미확인' };
/* 판결문 수치를 종전 순서(과실상계 후 공제)와 현행 순서로 각각 계산. loss=공제 대상 손해, rest=그 밖의 재산상 손해 */
const REDO = [
  { n: '감전 하지절단 (2004)', loss: 280964335, rest: 5187914, ben: 126399995, r: .65, s: 15e6 },
  { n: '리프트 사망 (2019)', loss: 432242407, rest: 0, ben: 163601776, r: .8, s: 8e7 },
  { n: '그라인더 손목 (2023)', loss: 67295086, rest: 0, ben: 54202500, r: .7, s: 8e6 },
  { n: '사출기 압착 (2011)', loss: 84694430, rest: 31334544, ben: 18069200, r: .7, s: 1e7 },
  { n: '포크레인 (2007)', loss: 25181594, rest: 15225938, ben: 16060000, r: .8, s: 7e6 }
];
const LAW = n => `https://www.law.go.kr/LSW/precInfoP.do?precSeq=${n}`;
const BASIS = [
  ['공제 후 과실상계', '같은 성질의 손해에서 산재급여를 먼저 빼고, 남은 금액에 책임비율을 곱합니다. 2025년 판결로 사업주를 상대로 한 청구에도 적용됩니다.', [['대법원 2023다297141', 607205], ['대법원 2021다241618 전합', 222621]]],
  ['기간과 성질이 같은 것끼리만 공제', '휴업급여는 휴업기간 일실수입에서, 장해급여는 그 뒤의 일실수입에서만 뺍니다. 남는 급여를 다른 항목으로 넘기지 않고, 위자료에서도 빼지 않습니다.', [['대법원 2020다216240', 211751]]],
  ['장래 받을 산재급여도 근재에서는 제외', '아직 받지 않은 재요양·간병급여는 회사의 배상액에서는 빼지 못하지만, 근재보험의 담보범위에는 들어가지 않습니다. 그래서 두 금액이 다를 수 있습니다.', [['대법원 2009다8581', 164574], ['대법원 2012다1870', 175520], ['대법원 2008다60933', 124902]]],
  ['연금을 받아도 일시금만큼 공제', '산재보험법 제80조 제2항은 연금을 받는 사람도 일시금을 받은 것으로 봅니다. 이미 받은 연금액과 기간은 따지지 않고, 처음 결정 때의 등급과 평균임금으로 계산한 일시금 상당액을 뺍니다.', [['대법원 2016다41869', 203976], ['대법원 2024다210783', 240909]]],
  ['유족급여는 받는 사람의 상속분에서만 공제', '상속인마다 일실수입을 나눈 뒤, 유족급여를 받는 사람의 몫에서만 뺍니다. 유족연금은 배우자가 있으면 배우자만 받으므로 자녀의 몫에서는 빼지 않습니다.', [['대법원 2023다247405', 239511], ['대법원 2008다13104 전합', 134341]]],
  ['외국인은 귀국 전후의 소득을 나눔', '국내에 일시 체류하는 외국인의 일실수입은 국내 취업가능기간까지는 국내 소득, 그 뒤는 돌아갈 나라의 소득으로 계산합니다. 불법체류자도 원칙은 같습니다.', [['대법원 98다25825', 195342]]],
  ['장해가 여러 부위면 복합장해율', '상실률을 단순히 더하지 않고 1 − (1 − 가) × (1 − 나)로 합칩니다. 같은 부위를 여러 과에서 감정했으면 중복감정인지 살펴야 합니다.', [['대법원 2020다216240', 211751], ['창원지법 진주지원 2006가단23233', 148175]]],
  ['월 가동일수 20일, 가동연한 65세', '도시 일용근로자는 20일을 넘게 인정하기 어렵고, 육체노동의 가동연한은 65세로 봅니다.', [['대법원 2020다271650', 240743], ['대법원 2018다248909 전합', 205791]]]
];

// 지급확인원에 적힐 수 있는 급여와 예판금에서 다루는 방법. k: 무엇에 반영하는지
const PAYS = {
  rest: ['휴업급여', 'rest'], ill: ['상병보상연금', 'rest'], disL: ['장해급여(일시금)', 'disL'], disP: ['장해급여(연금)', 'disP'],
  nurseM: ['간병료(요양급여 중)', 'nurse'], nurse: ['간병급여', 'nurse'], med: ['요양급여(치료비)', 'med'],
  survL: ['유족급여(일시금)', 'survL'], survP: ['유족급여(연금)', 'survP'], fun: ['장례비', 'fun'], job: ['직업재활급여', 'job'], spec: ['장해·유족특별급여', 'spec']
};

/* 사용자 업로드 노임단가(CSV 또는 JSON)를 검증·병합한다.
   CSV 지원 형식:
   1) 행=직종, 열=기준일(YYYY-MM-DD): 직종,2026-09-01,2027-01-01
   2) 행=기준일(YYYY-MM-DD), 열=직종: 기준일,보통인부,작업반장
   JSON 지원 형식:
   { appliedLabel?, sourceName?, wageFrom: ["YYYY-MM-DD",...], wages: { "직종": [단가,...] } }
   또는 { dates: [...], wages: {...} } */
function parseWageUpload(text, fileName, baseFrom = WAGE_FROM, baseWage = WAGE, baseCommon = COMMON_PAST) {
  const ISO = /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;
  const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
  const MAX_JOBS = 200, MAX_DATES = 100, MAX_CELLS = 5000, MAX_JOB_LEN = 40, MAX_META_LEN = 80;
  const hasOwn = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
  const validDate = s => {
    if (!ISO.test(s)) return false;
    const [y, m, d] = s.split('-').map(Number);
    const dt = new Date(Date.UTC(y, m - 1, d));
    return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
  };
  const parseAmt = v => {
    if (typeof v === 'number') {
      return Number.isSafeInteger(v) && v > 0 && v <= 1e8 ? v : null;
    }
    if (typeof v !== 'string') return null;
    const s = v.trim().replace(/원$/, '').trim();
    if (!/^(?:\d+|\d{1,3}(?:,\d{3})+)$/.test(s)) return null;
    const n = Number(s.replace(/,/g, ''));
    return Number.isSafeInteger(n) && n > 0 && n <= 1e8 ? n : null;
  };
  const raw = String(text ?? '').replace(/^\uFEFF/, '').trim();
  if (!raw) throw new Error('파일이 비어 있습니다.');

  const updates = new Map(); // job -> Map(date -> amount)
  let label = '', sourceName = '', cellCount = 0;
  const addEntry = (job, dt, amt, loc) => {
    const j = String(job ?? '').trim();
    if (!j) throw new Error(`${loc ? loc + ': ' : ''}직종명이 비어 있습니다.`);
    if (j.length > MAX_JOB_LEN) throw new Error(`${loc ? loc + ': ' : ''}직종명이 너무 깁니다(${MAX_JOB_LEN}자 이하).`);
    if (FORBIDDEN_KEYS.has(j)) throw new Error(`${loc ? loc + ': ' : ''}허용되지 않는 직종명입니다: ${j}`);
    if (!validDate(dt)) throw new Error(`${loc ? loc + ': ' : ''}기준일 형식이 올바르지 않습니다: ${dt} (YYYY-MM-DD 형식 필요)`);
    const v = parseAmt(amt);
    if (v === null) throw new Error(`${loc ? loc + ': ' : ''}${j} (${dt})의 단가가 올바르지 않습니다: ${amt}`);
    if (!updates.has(j)) {
      if (updates.size >= MAX_JOBS) throw new Error(`직종 수가 상한(${MAX_JOBS}개)을 초과했습니다.`);
      updates.set(j, new Map());
    }
    const jm = updates.get(j);
    if (jm.has(dt)) throw new Error(`${loc ? loc + ': ' : ''}${j} (${dt}) 기준일이 중복되었습니다.`);
    jm.set(dt, v);
    cellCount++;
    if (cellCount > MAX_CELLS) throw new Error(`업로드 항목 수가 상한(${MAX_CELLS}건)을 초과했습니다.`);
  };

  if (raw.startsWith('{')) {
    let obj;
    try { obj = JSON.parse(raw); } catch { throw new Error('JSON 형식을 해석할 수 없습니다.'); }
    if (!obj || typeof obj !== 'object' || Array.isArray(obj)) throw new Error('JSON 최상위는 객체여야 합니다.');
    const dates = obj.wageFrom || obj.dates;
    const wobj = obj.wages;
    if (!Array.isArray(dates) || !dates.length || !wobj || typeof wobj !== 'object' || Array.isArray(wobj)) {
      throw new Error('JSON에는 wageFrom(날짜 배열)과 wages(직종별 단가 객체)가 필요합니다.');
    }
    if (dates.length > MAX_DATES) throw new Error(`기준일 수가 상한(${MAX_DATES}개)을 초과했습니다.`);
    const seenDates = new Set();
    const normDates = dates.map((d, idx) => {
      if (typeof d !== 'string') throw new Error(`${idx + 1}번째 기준일이 문자열이 아닙니다.`);
      const ds = d.trim();
      if (!validDate(ds)) throw new Error(`기준일 형식이 올바르지 않습니다: ${d}`);
      if (seenDates.has(ds)) throw new Error(`기준일이 중복되었습니다: ${ds}`);
      seenDates.add(ds);
      return ds;
    });
    for (const job of Object.keys(wobj)) {
      const arr = wobj[job];
      if (!Array.isArray(arr) || arr.length !== normDates.length) throw new Error(`${job}의 단가 개수(${Array.isArray(arr) ? arr.length : 0})가 기준일 개수(${normDates.length})와 다릅니다.`);
      arr.forEach((v, i) => {
        if (v !== null && v !== '' && v !== undefined) addEntry(job, normDates[i], v, `${job}[${i + 1}]`);
      });
    }
    label = typeof obj.appliedLabel === 'string' ? obj.appliedLabel.trim().slice(0, MAX_META_LEN) : '';
    sourceName = typeof obj.sourceName === 'string' ? obj.sourceName.trim().slice(0, MAX_META_LEN) : '';
  } else {
    // 엄격 CSV 파싱 (따옴표 종결 및 행별 열 개수 검사)
    const parseCsvLine = (line, rowNo) => {
      const cells = []; let cur = '', q = false, inQ = false;
      for (let i = 0; i < line.length; i++) {
        const ch = line[i];
        if (q) {
          if (ch === '"') {
            if (line[i + 1] === '"') { cur += '"'; i++; }
            else { q = false; inQ = true; }
          } else cur += ch;
        } else {
          if (ch === '"' && !cur.length && !inQ) { q = true; }
          else if (ch === ',') { cells.push(cur.trim()); cur = ''; inQ = false; }
          else if (inQ && ch !== ' ' && ch !== '\t') throw new Error(`${rowNo}행: 닫힌 따옴표 뒤에 잘못된 문자가 있습니다.`);
          else cur += ch;
        }
      }
      if (q) throw new Error(`${rowNo}행: 따옴표가 닫히지 않았습니다.`);
      cells.push(cur.trim());
      return cells;
    };
    const rawLines = raw.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
    const lines = rawLines.map((l, idx) => parseCsvLine(l, idx + 1));
    if (lines.length < 2 || lines[0].length < 2) throw new Error('CSV에는 헤더 행과 1개 이상의 데이터 행이 필요합니다.');
    const head = lines[0];
    for (let r = 1; r < lines.length; r++) {
      if (lines[r].length !== head.length) {
        throw new Error(`${r + 1}행의 열 개수(${lines[r].length})가 헤더(${head.length})와 다릅니다. 쉼표가 든 금액은 따옴표("175,000")로 감싸거나 쉼표를 빼십시오.`);
      }
    }
    const headHasDates = head.slice(1).every(c => validDate(c));
    const colHasDates = lines.slice(1).every(r => validDate(r[0]));
    if (headHasDates) {
      const dates = head.slice(1);
      if (dates.length > MAX_DATES) throw new Error(`기준일 수가 상한(${MAX_DATES}개)을 초과했습니다.`);
      const seenDates = new Set();
      dates.forEach((d, c) => {
        if (seenDates.has(d)) throw new Error(`헤더 ${c + 2}열: 기준일이 중복되었습니다(${d}).`);
        seenDates.add(d);
      });
      const seenJobs = new Set();
      for (let r = 1; r < lines.length; r++) {
        const row = lines[r], job = row[0];
        if (!job) throw new Error(`${r + 1}행: 직종명이 비어 있습니다.`);
        if (seenJobs.has(job)) throw new Error(`${r + 1}행: 직종이 중복되었습니다(${job}).`);
        seenJobs.add(job);
        for (let c = 0; c < dates.length; c++) {
          const val = row[c + 1];
          if (val !== undefined && val !== '') addEntry(job, dates[c], val, `${r + 1}행 ${c + 2}열`);
        }
      }
    } else if (colHasDates) {
      const jobs = head.slice(1);
      if (lines.length - 1 > MAX_DATES) throw new Error(`기준일 수가 상한(${MAX_DATES}개)을 초과했습니다.`);
      const seenJobs = new Set();
      jobs.forEach((j, c) => {
        if (!j) throw new Error(`헤더 ${c + 2}열: 직종명이 비어 있습니다.`);
        if (seenJobs.has(j)) throw new Error(`헤더 ${c + 2}열: 직종이 중복되었습니다(${j}).`);
        seenJobs.add(j);
      });
      const seenDates = new Set();
      for (let r = 1; r < lines.length; r++) {
        const row = lines[r], dt = row[0];
        if (seenDates.has(dt)) throw new Error(`${r + 1}행: 기준일이 중복되었습니다(${dt}).`);
        seenDates.add(dt);
        for (let c = 0; c < jobs.length; c++) {
          const val = row[c + 1];
          if (val !== undefined && val !== '') addEntry(jobs[c], dt, val, `${r + 1}행 ${c + 2}열`);
        }
      }
    } else {
      throw new Error('CSV 첫 행의 열 제목 또는 첫 열에 YYYY-MM-DD 형식의 기준일이 있어야 합니다.');
    }
  }

  if (!updates.size) throw new Error('반영할 노임단가 항목이 없습니다.');

  // 기본 단가표와 병합(직종별 [날짜, 단가] 정렬 배열 생성, 프로토타입 오염 방지)
  const tables = Object.create(null);
  const allJobs = [...new Set([...Object.keys(baseWage), ...updates.keys()])];
  const uploadedDates = new Set();
  let changedCount = 0;
  for (const j of allJobs) {
    const map = new Map();
    if (j === '보통인부') baseCommon.forEach(([d, w]) => map.set(d, w));
    if (hasOwn(baseWage, j)) baseFrom.forEach((d, i) => map.set(d, baseWage[j][i]));
    if (updates.has(j)) {
      for (const [d, w] of updates.get(j).entries()) {
        if (map.get(d) !== w) changedCount++;
        map.set(d, w);
        uploadedDates.add(d);
      }
    }
    tables[j] = [...map.entries()].sort((a, b) => a[0].localeCompare(b[0]));
  }
  const sortedUploaded = [...uploadedDates].sort();
  return {
    fileName: String(fileName || '업로드 단가표').trim().slice(0, MAX_META_LEN),
    appliedLabel: label || `${sortedUploaded[sortedUploaded.length - 1]} 기준 업로드 반영`,
    sourceName: sourceName || '사용자 업로드 노임단가',
    uploadedJobs: [...updates.keys()],
    uploadedDates: sortedUploaded,
    latestDate: sortedUploaded[sortedUploaded.length - 1],
    changedCount,
    tables
  };
}

function makeWageCsvTemplate(baseFrom = WAGE_FROM, baseWage = WAGE) {
  const lastIdx = baseFrom.length - 1;
  const lastDate = baseFrom[lastIdx];
  const [y, m] = lastDate.split('-').map(Number);
  const nextDate = m < 9 ? `${y}-09-01` : `${y + 1}-05-01`;
  const header = ['직종', lastDate, nextDate];
  const rows = Object.keys(baseWage).map(j => [j, baseWage[j][lastIdx], '']);
  return '\uFEFF' + [header, ...rows].map(r => r.join(',')).join('\r\n');
}

if (typeof globalThis !== 'undefined') {
  globalThis.GJ_DATA = { WAGE_FROM, WAGE_META, WAGE, COMMON_PAST, TYPES, CASES, REFS, REDO, BASIS, PAYS, parseWageUpload, makeWageCsvTemplate };
}
