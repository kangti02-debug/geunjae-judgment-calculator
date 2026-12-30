/* 산재 장해등급으로 찾는 맥브라이드 참고값.
   값은 공개된 장해율표(SRC)에서 옮겼고 원서와 대조하지 않았다. 판결문에서 확인한 값만 j에 적는다.
   v: 직업계수 1~9의 장해율(%). j: [비율, 직업계수(판결에 없으면 0), 판결, 법제처 일련번호]
   출처가 없는 값은 넣지 않는다. 등급과 항목의 짝(MAP)은 두 기준의 문구를 비교한 안이다 */
const MCB_SRC = 'https://xn--vb0b6f546cmsg6pn.com/sub/traffic/traffic0602.asp';
const J1 = ['대구지법 2009가단1723', 172804], J2 = ['창원지법 진주지원 2006가단23233', 148175], J3 = ['서울중앙지법 2008가합107783', 138189];
const MCB = {
  brain: ['두부·뇌·척수', [['Ⅸ-B-4', '극도, 관해 없음', '100,100,100,100,100,100,100,100,100', [100, 0, '수원지법 2015나46116', 205496]]]],
  armUp: ['상지 절단', [['Ⅰ-1', '어깨관절에서', '50,53,55,57,59,60,61,63,65'], ['Ⅰ-2', '어깨와 팔꿈치 사이', '50,53,55,57,59,60,61,63,65', [59, 0, ...J3]]]],
  armLo: ['상지 절단', [['', '팔꿈치와 손 사이', '40,43,45,47,49,50,51,53,55']]],
  legUp: ['하지 절단', [['Ⅲ-1', '고관절에서', '35,37,39,42,45,48,51,55,59', [48, 6, '서울중앙지법 2019가단5180201', 601895]], ['Ⅲ-2', '고관절과 무릎 사이', '35,37,39,42,45,48,51,55,59', [48, 0, ...J2]]]],
  legLo: ['하지 절단', [['', '무릎 아래', '30,32,34,37,40,43,46,50,54']]],
  shC: ['견관절 완전강직', [['Ⅰ-A-1', '견갑골도 굳음, 팔을 몸에 붙인 상태', '40,43,47,51,55,60,64,68,73'], ['Ⅰ-A-2', '견갑골도 굳음, 외전 60도·굴곡 10도', '25,28,31,34,37,41,44,47,51'], ['Ⅰ-A-3', '견갑골도 굳음, 외전 80~90도', '43,46,50,55,59,63,67,71,76'], ['Ⅰ-B-1', '견갑골 정상, 팔을 몸에 붙인 상태', '29,32,35,38,41,45,48,51,55'], ['Ⅰ-B-2', '견갑골 정상, 외전 60도·굴곡 10도', '16,18,21,24,27,31,34,37,41'], ['Ⅰ-B-3', '견갑골 정상, 외전 80~90도', '25,28,31,34,37,41,45,48,52']]],
  shP: ['견관절 부분강직', [['Ⅱ-A-1', '견갑골 정상, 외전·회전 불능, 굴곡·신전 25도', '22,24,27,30,33,37,40,43,47'], ['Ⅱ-A-2', '견갑골 정상, 외전·회전 25도, 굴곡·신전 50도', '17,19,22,25,28,32,35,38,42'], ['Ⅱ-A-3', '견갑골 정상, 외전·회전 50도, 굴곡·신전 75도', '13,15,17,20,23,27,30,33,37'], ['Ⅱ-A-4', '견갑골 정상, 외전·회전 90도, 굴곡·신전 정상', '8,10,12,15,18,21,24,27,31', [18, 0, ...J3]], ['Ⅱ-B-1', '견갑골도 굳음, 외전·회전 불능, 굴곡·신전 25도', '28,31,34,37,40,44,47,51,55'], ['Ⅱ-B-2', '견갑골도 굳음, 외전·회전 25도, 굴곡·신전 50도', '21,24,27,30,34,37,40,43,47'], ['Ⅱ-B-3', '견갑골도 굳음, 외전·회전 50도, 굴곡·신전 75도', '16,18,21,24,27,31,34,37,41'], ['Ⅱ-B-4', '견갑골도 굳음, 외전·회전 90도', '10,12,15,18,21,25,28,31,35', [18, 0, ...J2]]]],
  elC: ['주관절 완전강직', [['Ⅰ-A', '완전히 편 상태', '28,31,34,37,41,44,47,51,55'], ['Ⅰ-B', '135도로 굳음', '23,25,28,31,34,38,41,44,48'], ['Ⅰ-C', '90도로 굳음', '17,20,23,25,28,31,34,37,41'], ['Ⅰ-D', '75도로 굳음', '22,24,27,30,33,36,39,42,46']]],
  elP: ['주관절 부분강직', [['Ⅱ-A', '180도에서 135도까지 굽힘', '21,23,25,28,31,34,37,40,44'], ['Ⅱ-B', '180도에서 110도까지 굽힘', '15,17,19,22,25,28,31,34,38'], ['Ⅱ-C', '180도에서 90도까지 굽힘', '8,10,12,15,18,21,24,27,31'], ['Ⅱ-D', '180도에서 75도까지 굽힘', '4,5,7,10,13,16,18,21,25'], ['Ⅱ-E', '160도에서 110도까지 굽힘', '18,20,22,25,28,31,34,37,41'], ['Ⅱ-F', '160도에서 90도까지 굽힘', '11,13,15,18,21,24,27,30,34'], ['Ⅱ-G', '135도에서 90도까지 굽힘', '12,14,16,19,22,25,28,32,36'], ['Ⅱ-H', '135도에서 75도까지 굽힘', '8,10,12,15,18,22,25,28,31'], ['Ⅱ-I', '110도에서 90도까지 굽힘', '14,16,18,21,24,27,30,33,37'], ['Ⅱ-J', '110도에서 75도까지 굽힘', '13,15,17,20,23,26,29,32,36'], ['Ⅱ-K', '90도에서 75도까지 굽힘', '15,17,19,22,25,28,31,34,38'], ['Ⅱ-L', '90도에서 45도까지 굽힘', '14,16,18,21,24,27,30,33,37']]],
  wrC: ['완관절 완전강직', [['Ⅰ-A', '손등 쪽 70도로 굳음', '11,13,15,18,21,25,28,31,35'], ['Ⅰ-B', '손등 쪽 30도로 굳음', '7,8,10,13,16,20,23,26,30'], ['Ⅰ-C', '곧게 편 상태로 굳음', '9,10,12,15,18,22,25,28,32'], ['Ⅰ-D', '손바닥 쪽 15도로 굳음', '14,16,18,21,24,27,30,33,37']]],
  wrP: ['완관절 부분강직', [['Ⅲ-A-1', '손등 쪽 45도에서 곧게 편 데까지', '7,8,10,13,16,20,23,26,30'], ['Ⅲ-A-2', '손등 쪽 45도에서 손바닥 쪽 15도까지', '4,5,7,10,13,17,20,23,27', [13, 5, ...J1]], ['Ⅲ-B-1', '손등 쪽 70도에서 곧게 편 데까지', '5,6,8,11,14,18,21,24,28'], ['Ⅲ-B-2', '손등 쪽 70도에서 손바닥 쪽 15도까지', '2,3,4,5,7,9,11,13,17'], ['Ⅲ-C-1', '곧게 편 데서 손바닥 쪽 15도까지', '7,8,10,13,16,20,23,26,30'], ['Ⅲ-C-2', '곧게 편 데서 손바닥 쪽 30도까지', '6,7,11,14,17,21,23,26,30']]],
  hipC: ['고관절 완전강직', [['Ⅰ-1', '굴곡 25도', '13,15,18,21,24,27,31,35,39'], ['Ⅰ-2', '굴곡 70도', '28,31,35,39,43,47,51,55,59'], ['Ⅰ-3', '완전히 편 상태', '17,20,23,27,31,35,39,43,47'], ['Ⅰ-4', '외전 25도, 편 상태', '15,17,20,23,27,31,35,39,43'], ['Ⅰ-5', '내전 25도, 편 상태', '18,21,24,28,32,36,40,44,48'], ['Ⅰ-6', '외전 25도·굴곡 25도', '11,13,15,18,22,26,30,34,38'], ['Ⅰ-7', '외전 25도·굴곡 70도', '29,32,36,40,44,48,52,56,60'], ['Ⅰ-8', '내전 25도·굴곡 25도', '13,15,18,21,24,27,31,35,39'], ['Ⅰ-9', '내전 25도·굴곡 70도', '31,34,37,41,45,49,53,57,61']]],
  hipA: ['고관절 인공관절', [['Ⅱ-D', '통증 없는 인공관절 치환술', '12,12,13,13,14,15,16,17,19']]],
  hipP: ['고관절 부분강직', [['Ⅱ-A-1', '굴곡·신전 90도 움직임', '3,4,5,7,9,12,15,18,22'], ['Ⅱ-A-2', '굴곡·신전 45도 움직임', '6,7,8,10,12,15,18,21,25'], ['Ⅱ-A-3', '굴곡·신전 25도 움직임', '10,12,14,17,21,25,29,33,37']]],
  knC: ['슬관절 완전강직', [['Ⅰ-1', '완전히 편 상태', '16,19,22,26,30,34,38,42,46'], ['Ⅰ-2', '160도로 굳음', '16,19,22,26,30,34,38,42,46'], ['Ⅰ-3', '90도로 굳음', '32,35,38,42,46,50,54,58,62']]],
  knP: ['슬관절 부분강직', [['Ⅱ-1', '180도에서 45도까지 움직임', '11,12,14,17,21,25,29,33,37'], ['Ⅱ-2', '180도에서 90도까지 움직임', '6,7,8,10,12,15,18,21,25'], ['Ⅱ-3', '180도에서 110도까지 움직임', '2,3,4,5,7,10,13,15,19'], ['Ⅱ-4', '160도에서 90도까지 움직임', '13,15,18,21,24,27,31,35,39'], ['Ⅱ-5', '160도에서 45도까지 움직임', '11,13,15,18,22,26,30,34,38']]],
  anC: ['족관절 완전강직', [['Ⅰ-1', '90도로 굳음', '12,14,17,19,23,26,30,34,38'], ['Ⅰ-2', '125도로 굳음', '18,21,24,28,32,36,40,44,48']]],
  anP: ['족관절 부분강직', [['Ⅱ-1-a', '90도에서 105도까지 움직임', '9,11,13,15,19,23,27,31,35'], ['Ⅱ-1-b', '90도에서 125도까지 움직임', '5,5,6,8,10,14,17,20,24'], ['Ⅱ-2-a', '105도에서 125도까지 움직임', '9,11,13,15,19,23,27,31,35'], ['Ⅱ-3-a', '115도에서 135도까지 움직임', '18,21,24,28,32,36,40,44,48']]],
  f1: ['엄지 절단', [['', '손바닥 쪽 관절에서', '12,13,17,19,22,25,27,31,34'], ['Ⅱ-1-b', '끝마디 관절에서', '6,8,10,12,15,17,20,23,26', [20, 7, '수원지법 2008나6950', 65017]]]],
  f2: ['둘째손가락 절단', [['', '손바닥 쪽 관절에서', '7,9,11,13,16,18,21,24,27']]],
  f3: ['가운데손가락 절단', [['', '손바닥 쪽 관절에서', '6,8,10,12,15,17,20,23,26']]],
  f4: ['넷째손가락 절단', [['', '손바닥 쪽 관절에서', '4,5,6,8,10,12,15,17,19']]],
  f5: ['새끼손가락 절단', [['', '손바닥 쪽 관절에서', '3,4,5,7,9,11,14,16,18']]]
};
for (const k in MCB) MCB[k] = { n: MCB[k][0], it: MCB[k][1].map(([c, s, v, j]) => ({ c, s, v: v.split(',').map(Number), j })) };
const JOINT = '인공관절이나 인공골두를 넣은 관절이면 이 값을 쓰지 말고 감정서를 확인하십시오.', ROM = '산재는 운동범위가 줄어든 비율로, 맥브라이드는 굳은 각도로 나눕니다. 진단서의 관절 각도에 맞는 상태를 고르십시오.', FING = '중간 관절에서 잘렸을 때의 값은 확인하지 못했습니다.';
/* [산재 등급, 호, 부위 이름(장해 부위 칸에 들어감), 고르는 말, MCB 열쇠, 주의] */
const MAP = [
  [1, 3, '신경·정신', '신경·정신, 항상 간병', 'brain', ''],
  [4, 4, '한쪽 팔', '한쪽 팔, 팔꿈치 이상 상실', 'armUp', ''], [4, 5, '한쪽 다리', '한쪽 다리, 무릎 이상 상실', 'legUp', ''],
  [5, 2, '한쪽 팔', '한쪽 팔, 손목 이상 상실', 'armLo', ''], [5, 3, '한쪽 다리', '한쪽 다리, 발목 이상 상실', 'legLo', ''],
  ...[['어깨', 'sh', 6, JOINT], ['팔꿈치', 'el', 6, JOINT], ['손목', 'wr', 6, JOINT], ['고관절', 'hip', 7, ''], ['무릎', 'kn', 7, JOINT], ['발목', 'an', 7, JOINT]].map(([n, k, h, c]) => [8, h, n, `${n}, 제대로 못 씀(완전강직)`, k + 'C', c]),
  [8, 7, '고관절', '인공고관절', 'hipA', ''],
  [9, 10, '엄지손가락', '엄지손가락 상실', 'f1', ''], [10, 9, '둘째손가락', '둘째손가락 상실', 'f2', FING], [11, 8, '가운데손가락', '가운데손가락 상실', 'f3', FING], [11, 8, '넷째손가락', '넷째손가락 상실', 'f4', FING], [13, 5, '새끼손가락', '새끼손가락 상실', 'f5', FING],
  ...[10, 12].flatMap(g => [['어깨', 'sh', 0], ['팔꿈치', 'el', 0], ['손목', 'wr', 0], ['고관절', 'hip', 1], ['무릎', 'kn', 1], ['발목', 'an', 1]].map(([n, k, leg]) => [g, g === 10 ? 13 + leg : 9 + leg, n, `${n}, ${g === 10 ? '뚜렷한 운동 제한(1/2 이상)' : '운동 제한(1/4 이상)'}`, k + 'P', ROM + (['wr', 'hip', 'an'].includes(k) ? ' 굽힘과 폄 항목만 모았습니다.' : '')]))
];
/* 참고값이 없는 부위: [이름, 있는 등급, 까닭] */
const NOMAP = [
  ['척추', [6, 7, 8, 9, 10, 11, 12, 13, 14], '산재는 압박률과 고정 정도로, 맥브라이드는 골절 부위와 회복 정도로 나누어 짝을 정하지 못했습니다.'],
  ['신경·정신', [2, 3, 5, 7, 9, 12, 14], '판결마다 고른 맥브라이드 항목이 다르고, 등급과 이어진 근거를 찾지 못했습니다.'],
  ['손가락 기능장해, 여러 손가락', [3, 4, 6, 7, 8, 9, 10, 11, 12, 13, 14], '맥브라이드 세부 항목과의 짝을 확인하지 못했습니다.'],
  ['발, 발가락', [4, 5, 7, 8, 9, 10, 11, 12, 13, 14], '맥브라이드 세부 항목과의 짝을 확인하지 못했습니다.'],
  ['두 팔·두 다리, 팔다리 전체, 관절 2개', [1, 2, 5, 6], '부위를 하나씩 나누어 진단서의 상실률을 넣으십시오.'],
  ['다리 단축, 뼈 변형, 가관절', [7, 8, 10, 12, 13], '짝이 되는 맥브라이드 항목을 확인하지 못했습니다.'],
  ['눈', [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13], '맥브라이드 값과 짝을 확인하지 못했습니다.'],
  ['귀', [4, 6, 7, 9, 10, 11, 12, 13, 14], '두 기준의 청력 검사 방법이 달라 짝을 정하지 못했습니다.'],
  ['코, 입, 치아', [1, 3, 4, 6, 9, 10, 11, 12, 13, 14], '짝이 되는 맥브라이드 항목을 확인하지 못했습니다. 별도 기준을 확인하십시오.'],
  ['흉복부 장기, 진폐, 생식기', [1, 2, 3, 5, 7, 8, 9, 11, 13], '짝이 되는 맥브라이드 항목을 확인하지 못했습니다. 별도 기준을 확인하십시오.'],
  ['흉터', [7, 9, 11, 12, 13, 14], '외모의 흉터는 맥브라이드표로 상실률을 인정하지 않는다고 본 판결이 있습니다(서울중앙지법 2008가합107783). 흉터의 상실률은 법원이 사정을 보아 따로 정했습니다.']
];
/* 국가배상법 시행령 별표 2의 등급별 노동력상실률(%) */
const NAT = { 1: 100, 2: 100, 3: 100, 4: 90, 5: 80, 6: 70, 7: 60, 8: 50, 9: 40, 10: 30, 11: 20, 12: 15, 13: 10, 14: 5 };
/* 직종군별로 판결에서 확인한 직업계수. 같은 직종도 부위마다 달라 자동으로 정하지 않는다 */
const JOBG = {
  office: ['사무·옥내', '확인한 판결이 없습니다. 감정서나 원표로 직업계수를 정하십시오.'],
  labor: ['일반 노무', '도시일용노임으로 계산한 판결은 손목·엄지 강직에 5(2009가단1723), 머리에 6(2019나60103), 엄지 절단에 7(2008나6950)을 썼습니다.'],
  skill: ['건설·기능', '시멘트 혼합공의 둘째손가락 절단에 6을 쓴 판결이 있습니다(2004나9096).']
};

/* 산재 장해등급 1~14급 마스터 테이블 (산재보험법 별표 2 & 법정 기준선) */
const SANJAE_GRADE_MASTER = {
  1:  { pensionDays: 329,  lumpSumDays: 1474, statutoryRate: 100, payType: '연금전용' },
  2:  { pensionDays: 291,  lumpSumDays: 1309, statutoryRate: 100, payType: '연금전용' },
  3:  { pensionDays: 257,  lumpSumDays: 1155, statutoryRate: 100, payType: '연금전용' },
  4:  { pensionDays: 224,  lumpSumDays: 1012, statutoryRate: 90,  payType: '선택' },
  5:  { pensionDays: 193,  lumpSumDays: 869,  statutoryRate: 80,  payType: '선택' },
  6:  { pensionDays: 164,  lumpSumDays: 737,  statutoryRate: 70,  payType: '선택' },
  7:  { pensionDays: 138,  lumpSumDays: 616,  statutoryRate: 60,  payType: '선택' },
  8:  { pensionDays: null, lumpSumDays: 495,  statutoryRate: 50,  payType: '일시금' },
  9:  { pensionDays: null, lumpSumDays: 385,  statutoryRate: 40,  payType: '일시금' },
  10: { pensionDays: null, lumpSumDays: 297,  statutoryRate: 30,  payType: '일시금' },
  11: { pensionDays: null, lumpSumDays: 220,  statutoryRate: 20,  payType: '일시금' },
  12: { pensionDays: null, lumpSumDays: 154,  statutoryRate: 15,  payType: '일시금' },
  13: { pensionDays: null, lumpSumDays: 99,   statutoryRate: 10,  payType: '일시금' },
  14: { pensionDays: null, lumpSumDays: 55,   statutoryRate: 5,   payType: '일시금' }
};

/* 신체부위별 산재 장해등급–맥브라이드 연계 추정 참고표 (42건) */
const DISABILITY_TABLE = [
  // 척추·골반
  { id: 'SP01', region: '척추·골반', gradeLabel: '제11급', gradeNum: 11, name: '흉요추(T11~L1) 압박골절', criteria: '압박률 합산 30~50% 미만(고도 변형)', code: '척주손상 I-A-1-c', outdoor: 32, indoor: 32, termType: 'temp', termLabel: '한시주의(7년↓)', defaultYears: 5, note: '압박률 25%↑ 신선골절 실무상 한시(7년 이하) 인정 경향' },
  { id: 'SP02', region: '척추·골반', gradeLabel: '제12급', gradeNum: 12, name: '요추(L2~L5) 압박골절', criteria: '압박률 합산 20~30% 미만(중등도 변형)', code: '척주손상 I-A-1-d', outdoor: 29, indoor: 29, termType: 'temp', termLabel: '한시주의(7년↓)', defaultYears: 5, note: '회복 50% 중증 시 I-B-1-d(45%) 검토' },
  { id: 'SP03', region: '척추·골반', gradeLabel: '제12~13급', gradeNum: 13, name: '경추·흉추(T10↑) 압박골절', criteria: '압박률 합산 10~30% 미만', code: '척주손상 I-A-1-a/b', outdoor: 27, indoor: 27, termType: 'temp', termLabel: '한시주의', defaultYears: 5, note: '산재 13급(10~20%)은 민사 감액·한시 적용 빈발' },
  { id: 'SP04', region: '척추·골반', gradeLabel: '제10급', gradeNum: 10, name: '척추 골유합술 (요추 4-5번 등)', criteria: '분절 고정, 운동범위 30~50% 미만 제한', code: '척주손상 V-D-2-b', outdoor: 24, indoor: 24, termType: 'perm', termLabel: '영구', defaultYears: null, note: '일반 척추 유합(운동장해 무)은 V-D-2-a(14%) 적용' },
  { id: 'SP05', region: '척추·골반', gradeLabel: '제10~12급', gradeNum: 12, name: '경추·요추 추간판탈출증', criteria: '임상·특수검사 일치 신경근장해', code: '척주손상 V-A', outdoor: 23, indoor: 23, termType: 'temp', termLabel: '한시(3~5년)', defaultYears: 3, note: '수술재발 V-D-1-b(24%)·중증 V-B(30%), 기왕증 기여도 핵심' },
  { id: 'SP06', region: '척추·골반', gradeLabel: '제14급', gradeNum: 14, name: '요추 횡돌기·극돌기 골절', criteria: '2개 이하 추체외 골절(경미 변형)', code: '척주손상 I-A-3-d', outdoor: 24, indoor: 24, termType: 'deny', termLabel: '불인정주의', defaultYears: 0, note: '표상 24%이나 보험실무상 치료 대상(0%) 처리 경향' },
  { id: 'SP07', region: '척추·골반', gradeLabel: '제12급', gradeNum: 12, name: '천장관절·골반골 골절', criteria: '체간골(골반뼈) 뚜렷한 변형', code: '골반골 II-2', outdoor: 27, indoor: 27, termType: 'perm', termLabel: '영구', defaultYears: null, note: '치골결합 전위 I-5(20%), 양측 I-2(11%), 편측 I-1(5%)' },
  // 상지·수지
  { id: 'UP01', region: '상지·수지', gradeLabel: '제4급', gradeNum: 4, name: '한쪽 팔 절단 (팔꿈치 이상)', criteria: '팔꿈치관절 이상 상실', code: '절단 I-2', outdoor: 59, indoor: 59, termType: 'perm', termLabel: '영구', defaultYears: null, note: '견갑~주관절 사이 절단 항목 적용(상지 계수 5/5)' },
  { id: 'UP02', region: '상지·수지', gradeLabel: '제5급', gradeNum: 5, name: '한쪽 팔 절단 (손목 이상)', criteria: '손목관절 이상 상실', code: '절단 I-3', outdoor: 49, indoor: 49, termType: 'perm', termLabel: '영구', defaultYears: null, note: '법정 기준선(80%) 대비 맥브라이드 수치 하향' },
  { id: 'UP03', region: '상지·수지', gradeLabel: '제8급', gradeNum: 8, name: '견관절(어깨) 완전강직', criteria: '완전강직 또는 운동범위 3/4 이상 제한', code: '견관절 I-B-1', outdoor: 41, indoor: 41, termType: 'perm', termLabel: '영구', defaultYears: null, note: '견갑골 정상 27~41%, 견갑골 고정 시 37~59%' },
  { id: 'UP04', region: '상지·수지', gradeLabel: '제10급', gradeNum: 10, name: '견관절(어깨) 부분강직', criteria: '운동범위 1/2 이상 제한', code: '견관절 II-A-3', outdoor: 23, indoor: 23, termType: 'temp', termLabel: '한시주의', defaultYears: 5, note: '심한 제한 II-A-2(28%), 관절 직접손상 없으면 한시 경향' },
  { id: 'UP05', region: '상지·수지', gradeLabel: '제12급', gradeNum: 12, name: '견관절 경도강직·회전근개 파열', criteria: '운동범위 1/4 이상 제한', code: '견관절 II-A-4', outdoor: 18, indoor: 18, termType: 'temp', termLabel: '한시주의', defaultYears: 3, note: '어깨 골절·회전근개 파열 실무 18% 다수 적용' },
  { id: 'UP06', region: '상지·수지', gradeLabel: '제12급', gradeNum: 12, name: '견관절 습관성 탈구', criteria: '관절 기능장해 인정', code: '견관절 III-B', outdoor: 20, indoor: 20, termType: 'perm', termLabel: '영구', defaultYears: null, note: '수술 시 20%, 비수술 시 III-A(30%)' },
  { id: 'UP07', region: '상지·수지', gradeLabel: '제8급', gradeNum: 8, name: '주관절(팔꿈치) 완전강직', criteria: '완전강직 또는 운동범위 3/4 이상 제한', code: '주관절 I-C', outdoor: 28, indoor: 28, termType: 'perm', termLabel: '영구', defaultYears: null, note: '90도 각위 28%, 완전 신전위 I-A(41%)' },
  { id: 'UP08', region: '상지·수지', gradeLabel: '제10급', gradeNum: 10, name: '주관절(팔꿈치) 부분강직', criteria: '운동범위 1/2 이상 제한', code: '주관절 II-B', outdoor: 25, indoor: 25, termType: 'perm', termLabel: '영구', defaultYears: null, note: '운동범위 70도 기준' },
  { id: 'UP09', region: '상지·수지', gradeLabel: '제12급', gradeNum: 12, name: '주관절(팔꿈치) 경도강직', criteria: '운동범위 1/4 이상 제한', code: '주관절 II-C', outdoor: 18, indoor: 18, termType: 'perm', termLabel: '영구/한시', defaultYears: null, note: '운동범위 90도 기준, 일반 골절 18% 다수' },
  { id: 'UP10', region: '상지·수지', gradeLabel: '제8급', gradeNum: 8, name: '수관절(손목) 완전강직', criteria: '완전강직 또는 운동범위 3/4 이상 제한', code: '수관절 I-C', outdoor: 18, indoor: 18, termType: 'perm', termLabel: '영구', defaultYears: null, note: '중립위 18%, 회전강직 II-C(14%)' },
  { id: 'UP11', region: '상지·수지', gradeLabel: '제10급', gradeNum: 10, name: '수관절(손목) 부분강직', criteria: '운동범위 1/2 이상 제한', code: '수관절 III-A-1', outdoor: 16, indoor: 16, termType: 'perm', termLabel: '영구/한시', defaultYears: null, note: '요골 원위부 골절 후 강직(운동범위 45도) 빈발' },
  { id: 'UP12', region: '상지·수지', gradeLabel: '제12급', gradeNum: 12, name: '수관절(손목) 경도강직', criteria: '운동범위 1/4 이상 제한', code: '수관절 III-B-2', outdoor: 7, indoor: 7, termType: 'perm', termLabel: '영구/한시', defaultYears: null, note: '운동범위 80도 기준(주상골 불유합은 18%)' },
  { id: 'UP13', region: '상지·수지', gradeLabel: '제10급', gradeNum: 10, name: '엄지손가락 절단(MP) / 강직 폐용', criteria: '엄지 폐용(운동 1/2↓) 또는 절단', code: '절단 II-1-a', outdoor: 22, indoor: 22, termType: 'perm', termLabel: '영구', defaultYears: null, note: 'MP 절단 22%, IP 절단 15%, 전체 운동제한 강직(III-1-b) 10%' },
  { id: 'UP14', region: '상지·수지', gradeLabel: '제10급', gradeNum: 10, name: '둘째손가락(검지) 절단 (MP)', criteria: '한쪽 손 둘째손가락 상실', code: '절단 II-2-a', outdoor: 13, indoor: 13, termType: 'perm', termLabel: '영구', defaultYears: null, note: '수지 계수 4/4, 일반 수지 강직 6~8%' },
  // 하지·족지 (옥외 6 vs 옥내 5)
  { id: 'LW01', region: '하지·족지', gradeLabel: '제4급', gradeNum: 4, name: '한쪽 다리 절단 (무릎 이상·대퇴)', criteria: '무릎관절 이상 상실', code: '절단 III-2', outdoor: 48, indoor: 45, termType: 'perm', termLabel: '영구', defaultYears: null, note: '하지 계수 차이(옥외 6 / 옥내 5) 반영' },
  { id: 'LW02', region: '하지·족지', gradeLabel: '제5급', gradeNum: 5, name: '한쪽 다리 절단 (발목 이상·하퇴)', criteria: '발목관절 이상 상실', code: '절단 IV-1', outdoor: 43, indoor: 40, termType: 'perm', termLabel: '영구', defaultYears: null, note: '무릎 이하 절단 기준' },
  { id: 'LW03', region: '하지·족지', gradeLabel: '제8급', gradeNum: 8, name: '고관절 인공관절 치환술', criteria: '인공골두·인공관절 삽입 치환', code: '고관절 II-D', outdoor: 15, indoor: 15, termType: 'perm', termLabel: '영구', defaultYears: null, note: '법정선(50%) 대비 괴리 최대(견관절 인공관절도 준용)' },
  { id: 'LW04', region: '하지·족지', gradeLabel: '제8급', gradeNum: 8, name: '슬관절 십자인대 고도 동요 (10mm↑)', criteria: '동요 10mm 초과 + 인대 완전파열', code: '슬관절 IV-1/IV-2', outdoor: 29, indoor: 25, termType: 'perm', termLabel: '영구', defaultYears: null, note: '동요 8mm 이상 전부 적용(항상 고정장구 필요)' },
  { id: 'LW05', region: '하지·족지', gradeLabel: '제10급', gradeNum: 10, name: '슬관절 십자인대 중등도 동요 (5~10mm)', criteria: '동요 5mm 초과 10mm 이하', code: '슬관절 IV-1(1/2)', outdoor: 14.5, indoor: 12.5, termType: 'perm', termLabel: '영구', defaultYears: null, note: '보험실무 5~7mm 1/2, 3~4mm 1/3 차등 적용' },
  { id: 'LW06', region: '하지·족지', gradeLabel: '제12급', gradeNum: 12, name: '슬관절 반월상연골 파열 (절제 후)', criteria: '관절 기능장해 잔존 시', code: '슬관절 III-2', outdoor: 7, indoor: 6, termType: 'perm', termLabel: '영구/한시', defaultYears: null, note: '간헐적 잠김·비수술 III-1은 옥내 12%(최고 15%)' },
  { id: 'LW07', region: '하지·족지', gradeLabel: '제8급', gradeNum: 8, name: '족관절 완전강직 (90도 유합술)', criteria: '완전강직 또는 운동범위 3/4 이상 제한', code: '족관절 I-1', outdoor: 26, indoor: 23, termType: 'perm', termLabel: '영구', defaultYears: null, note: '첨족(125도) 강직 I-2는 옥외 36% / 옥내 32%' },
  { id: 'LW08', region: '하지·족지', gradeLabel: '제10급', gradeNum: 10, name: '족관절 부분강직 (운동범위 15도)', criteria: '발목관절 운동범위 1/2 이상 제한', code: '족관절 II-1-a', outdoor: 23, indoor: 19, termType: 'perm', termLabel: '영구/한시', defaultYears: null, note: '종골 부정유합 17%/15%, 거골 부정유합 15%/13%' },
  { id: 'LW09', region: '하지·족지', gradeLabel: '제12급', gradeNum: 12, name: '족관절 경도강직 (운동범위 35도)', criteria: '발목관절 운동범위 1/4 이상 제한', code: '족관절 II-1-b', outdoor: 14, indoor: 10, termType: 'perm', termLabel: '영구/한시', defaultYears: null, note: '일반 발목 골절 강직 실무 14% 다수 적용' },
  { id: 'LW10', region: '하지·족지', gradeLabel: '제10급', gradeNum: 10, name: '다리 길이 단축 (3~5cm)', criteria: '한쪽 다리 3cm 이상 단축(5cm↑ 8급)', code: '경골·비골 II-c', outdoor: 17, indoor: 15, termType: 'perm', termLabel: '영구', defaultYears: null, note: '2인치(약 5cm) 단축 기준, 1cm 이상 단축은 산재 13급' },
  { id: 'LW11', region: '하지·족지', gradeLabel: '제10급', gradeNum: 10, name: '엄지발가락 절단', criteria: '한쪽 발 엄지발가락 전부 상실', code: '절단 V-1', outdoor: 14, indoor: 12, termType: 'perm', termLabel: '영구', defaultYears: null, note: '엄지 외 1개 절단 9%/7%, 엄지 MTP 강직 8%/6%' },
  // 두부·신경
  { id: 'NR01', region: '두부·신경', gradeLabel: '제1~2급', gradeNum: 1, name: '중추신경 완전마비 (간병 필요)', criteria: '항상(1급)·수시(2급) 간병 필요', code: '두부·뇌 IX-B-4', outdoor: 100, indoor: 100, termType: 'perm', termLabel: '영구', defaultYears: null, note: '전 계수 100%, 민사 개호비 별도 산정' },
  { id: 'NR02', region: '두부·신경', gradeLabel: '제5급', gradeNum: 5, name: '고도 신경·정신장해', criteria: '특별히 쉬운 일 외 노무 불가', code: '두부·뇌 IX-B-3', outdoor: 52, indoor: 52, termType: 'perm', termLabel: '영구', defaultYears: null, note: '신경계 계수 3 기준 52%(계수 5 사례 56%)' },
  { id: 'NR03', region: '두부·신경', gradeLabel: '제9급', gradeNum: 9, name: '중등도 신경·척수장해', criteria: '취업가능 직종 상당 제한', code: '두부·뇌 IX-B-2', outdoor: 27, indoor: 27, termType: 'perm', termLabel: '영구', defaultYears: null, note: '계수 5 시 31%, 중등도 실어증(V-A) 32%' },
  { id: 'NR04', region: '두부·신경', gradeLabel: '제12급', gradeNum: 12, name: '경도 신경·척수장해', criteria: '의학적 증명 척수·신경증상', code: '두부·뇌 IX-B-1', outdoor: 12, indoor: 12, termType: 'perm', termLabel: '영구/한시', defaultYears: null, note: '14급 단순 자각증상은 민사 한시 또는 불인정 빈발' },
  { id: 'NR05', region: '두부·신경', gradeLabel: '신경준용', gradeNum: null, name: '외상성 간질 (대발작 6개월 1회)', criteria: '발작 횟수·노동 영향 종합 판정', code: '두부·뇌 X-1-B-2', outdoor: 22, indoor: 22, termType: 'perm', termLabel: '영구', defaultYears: null, note: '연1회 12% / 2~3개월 1회 42% / 매월 수회 62% / 연속 100%' },
  { id: 'NR06', region: '두부·신경', gradeLabel: '말초신경', gradeNum: null, name: '총비골신경 완전마비 (족하수)', criteria: '운동·지각 완전마비', code: '말초신경 II-B-b', outdoor: 27, indoor: 23, termType: 'perm', termLabel: '영구', defaultYears: null, note: '신경계 계수 3 시 17%, 좌골 36%/32%, 상지 척골 35%·정중 27%' },
  // 감각기·준용
  { id: 'SN01', region: '감각기·준용', gradeLabel: '제1급', gradeNum: 1, name: '두 눈 완전실명 (양안)', criteria: '안구 망실 또는 명암 판별 불능', code: '시각장해(전신)', outdoor: 85, indoor: 85, termType: 'perm', termLabel: '영구', defaultYears: null, note: '시각장해 100% → 전신 노동능력상실률 85%' },
  { id: 'SN02', region: '감각기·준용', gradeLabel: '제8급', gradeNum: 8, name: '한 눈 완전실명 (단안)', criteria: '한쪽 눈 실명 또는 시력 0.02 이하', code: '시각장해(전신)', outdoor: 24, indoor: 24, termType: 'perm', termLabel: '영구', defaultYears: null, note: '시각장해 25% → 전신 24%(법정 8급 50% 대비 하향)' },
  { id: 'SN03', region: '감각기·준용', gradeLabel: '제7~13급', gradeNum: 13, name: '외모 흉터 (추상장해)', criteria: '머리·얼굴·목 선상 5cm↑·면상 12㎠↑', code: '미수록(국배법)', outdoor: null, indoor: null, termType: 'sub', termLabel: '수동준용', defaultYears: null, note: '국가배상법 7급(60%)·12급(15%) 원용, 성형 호전도 감안' },
  { id: 'SN04', region: '감각기·준용', gradeLabel: '제4~14급', gradeNum: null, name: '후각·치아·청력·흉복부장기', criteria: '후각소실·치아 3~14개↑·청력 6분법·장기', code: '미수록(KAMS·AMA)', outdoor: null, indoor: null, termType: 'sub', termLabel: '수동준용', defaultYears: null, note: '후각(KAMS 3% vs 국배 15%), 치아(10급 30%·12급 15%·14급 5%)' }
];

/* 맥브라이드 복합장해 병합공식: A + (100 - A) * B / 100 */
function calcCombinedMcBride(rates) {
  const valid = rates.filter(r => typeof r === 'number' && Number.isFinite(r) && r > 0).sort((a, b) => b - a);
  if (!valid.length) return 0;
  const total = valid.reduce((acc, cur) => acc + ((100 - acc) * cur) / 100, 0);
  return Math.round(total * 100) / 100;
}

/* 산재 조정등급 간이 추정 (서로 다른 계열 가정: 5급↑ 2개 +3, 8급↑ 2개 +2, 13급↑ 2개 +1) */
function estimateAdjustedSanjaeGrade(grades) {
  const valid = grades.filter(g => typeof g === 'number' && Number.isInteger(g) && g >= 1 && g <= 14).sort((a, b) => a - b);
  if (!valid.length) return null;
  if (valid.length === 1) return valid[0];
  const highest = valid[0];
  const c5 = valid.filter(g => g <= 5).length;
  const c8 = valid.filter(g => g <= 8).length;
  const c13 = valid.filter(g => g <= 13).length;
  let boost = 0;
  if (c5 >= 2) boost = 3;
  else if (c8 >= 2) boost = 2;
  else if (c13 >= 2) boost = 1;
  return Math.max(1, highest - boost);
}

if (typeof globalThis !== 'undefined') {
  globalThis.GJ_MCB = { MCB, MAP, NOMAP, NAT, JOBG, SANJAE_GRADE_MASTER, DISABILITY_TABLE, calcCombinedMcBride, estimateAdjustedSanjaeGrade };
}
