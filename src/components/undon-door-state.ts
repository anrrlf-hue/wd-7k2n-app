export type EntranceState='loading'|'playing'|'blocked'|'finished'|'failed';
export type EntranceEvent='playing'|'ended'|'blocked'|'failed'|'retry';
export function entranceState(state:EntranceState,event:EntranceEvent):EntranceState{
 if(state==='finished'||state==='failed')return state;
 if(event==='ended')return 'finished';
 if(event==='failed')return 'failed';
 if(event==='playing')return 'playing';
 if(event==='blocked')return 'blocked';
 return 'loading';
}
