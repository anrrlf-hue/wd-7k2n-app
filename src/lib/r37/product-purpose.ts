/** Existing customer navigation; no writing policy or length targets. */
export const departments = [
 {id:'lifetime',name:'평생·신년',products:['life','year']},
 {id:'relationships',name:'사랑·관계',products:['love','marriage','reunion','compatibility']},
 {id:'work',name:'돈·직업',products:['wealth','job','business']},
 {id:'tarot',name:'타로',products:['tarot']},
 {id:'hands',name:'손금·종합',products:['palm','fusion']},
] as const;
export const representatives=departments.flatMap(x=>[...x.products]);
export const relationshipProducts=['compatibility','spouse','friend','partner','coworker','family'] as const;
