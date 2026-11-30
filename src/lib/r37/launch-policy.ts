import type {ProductId} from './catalog';
/** User-approved launch scope. Archived catalog entries remain readable. */
export const launchProducts={
  "life": {
    "price": 34900,
    "minimumCharacters": 20000,
    "recommendedCharacters": "30,000~40,000자",
    "purpose": "타고난 팔자, 본성과 기질, 복과 재능, 인간관계, 가족, 사랑과 결혼, 직업과 성공, 재물복, 인생의 굴곡, 과거와 현재, 미래의 주요 전환기, 중년과 말년의 운 등 인생 전반의 풍부한 풀이"
  },
  "year": {
    "price": 29900,
    "minimumCharacters": 15000,
    "recommendedCharacters": "25,000~35,000자",
    "purpose": "해당 연도의 전체 운, 재물, 직업, 사업, 사랑과 인연, 중요한 기회와 변화, 시기별 운의 특징"
  },
  "love": {
    "price": 19900,
    "minimumCharacters": 9000,
    "recommendedCharacters": "12,000~15,000자",
    "purpose": "타고난 이성적 매력, 사랑의 본성, 끌리는 사람, 연애 방식, 인연의 특징과 앞으로의 애정운"
  },
  "reunion": {
    "price": 24900,
    "minimumCharacters": 10000,
    "recommendedCharacters": "12,000~16,000자",
    "purpose": "두 사람의 인연, 이별과 관계의 특징, 관계의 변화, 재회에 관한 궁금증과 앞으로의 인연"
  },
  "marriage": {
    "price": 24900,
    "minimumCharacters": 10000,
    "recommendedCharacters": "15,000~20,000자",
    "purpose": "배우자 인연과 특징, 결혼운, 결혼생활의 성향, 장기적인 인연과 삶의 변화"
  },
  "compatibility": {
    "price": 29900,
    "minimumCharacters": 12000,
    "recommendedCharacters": "18,000~25,000자",
    "purpose": "두 사람의 매력과 끌림, 애정 표현, 관계의 조화와 충돌, 서로에게 미치는 영향과 인연의 흐름"
  },
  "spouse": {
    "price": 29900,
    "minimumCharacters": 12000,
    "recommendedCharacters": "18,000~25,000자",
    "purpose": "부부의 기질, 결혼생활, 정서적 관계, 생활과 재물, 가족관계 및 장기적인 부부 인연"
  },
  "wealth": {
    "price": 24900,
    "minimumCharacters": 10000,
    "recommendedCharacters": "18,000~22,000자",
    "purpose": "타고난 돈복, 재물을 얻는 방식, 축적과 소비, 재물의 굴곡, 돈과 사람의 인연, 재물 기회와 시기별 흐름"
  },
  "job": {
    "price": 19900,
    "minimumCharacters": 9000,
    "recommendedCharacters": "14,000~18,000자",
    "purpose": "직업적 재능과 적성, 잘 맞는 일, 사회적 성취, 조직과 독립성, 직업의 변화와 이동에 관한 운"
  },
  "business": {
    "price": 24900,
    "minimumCharacters": 10000,
    "recommendedCharacters": "18,000~22,000자",
    "purpose": "사업가적 기질, 사업 적성, 성공과 실패에 영향을 주는 특징, 독립과 동업, 사업의 기회와 변화"
  },
  "tarot": {
    "price": 6900,
    "minimumCharacters": 2000,
    "recommendedCharacters": "3,000~5,000자",
    "purpose": "고객이 실제 선택한 카드의 상징, 카드 간 관계, 현재 질문과 상황, 가능성과 방향에 관한 깊이 있는 풀이"
  },
  "today": {
    "price": 0,
    "minimumCharacters": 500,
    "recommendedCharacters": "700~1,000자",
    "purpose": "해당 날짜의 개인별 운의 특징과 기대되는 흐름"
  },
  "tomorrow": {
    "price": 0,
    "minimumCharacters": 500,
    "recommendedCharacters": "700~1,000자",
    "purpose": "해당 날짜의 개인별 운의 특징과 기대되는 흐름"
  }
} satisfies Partial<Record<ProductId,{price:number;minimumCharacters:number;recommendedCharacters:string;purpose:string}>>;
export type LaunchProductId=keyof typeof launchProducts;
export const isLaunchProduct=(id:string):id is LaunchProductId=>Object.hasOwn(launchProducts,id);
