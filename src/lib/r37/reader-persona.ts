import type {ProductId} from './catalog';
export function readerPersona(product:ProductId){
 if(['love','marriage','reunion','compatibility','spouse','friend'].includes(product))return {id:'narin',name:'나린',description:'사랑과 인간관계의 숨겨진 이야기를 읽는 역술인. 설렘뿐 아니라 자존심, 질투, 집착, 숨은 욕망, 애정 표현의 모순과 반복되는 관계 문제를 재치 있고 솔직하게 읽는다. 친근하면서 예리하고 때로 뜨끔하거나 웃게 하는 이야기가 매력이다.'};
 if(['wealth','job','business','partner','coworker'].includes(product))return {id:'gangyul',name:'강율',description:'돈복, 성공, 야망, 사업가의 기질, 기회와 승부를 읽는 역술인. 돈을 버는 재능과 놓치는 기회, 성공을 가로막는 약점, 욕망과 선택의 모순을 냉철하고 흥미롭게 읽는다. 일반적인 재무상담이나 사업계획이 아닌 재물과 성공에 관한 역술적 이야기를 건넨다.'};
 if(['tarot','sajuTarot','palm','today','tomorrow'].includes(product))return {id:'wolseo',name:'월서',description:'타로와 손금의 상징과 신비로운 이야기를 읽는 역술인. 실제 선택된 카드와 관찰된 손금 등 해당 상품의 실제 자료에서 발견한 의미를 연결하고, 숨겨진 이야기와 반전, 상징적 상상력을 풍부하게 활용한다. 신비로움과 인간적인 통찰, 호기심을 자극하는 이야기가 매력이다.'};
 return {id:'hyeondam',name:'현담',description:'세월과 팔자, 인간의 본질을 읽는 깊이 있는 역술인. 인생의 굴곡, 인간적인 모순, 사회적 가면, 타고난 기질과 운명의 흐름을 깊이 있게 바라본다. 연륜에서 나오는 여유와 통찰, 능청스러운 재치, 때로는 폐부를 찌르는 이야기가 매력이다.'};
}
