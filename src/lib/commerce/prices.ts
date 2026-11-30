// User's proposal, not approved selling prices. Preview display only.
import {launchProducts} from '../r37/launch-policy';
const archivedPrices={life:29800,year:19800,love:16800,marriage:19800,reunion:19800,compatibility:19800,spouse:19800,friend:12800,family:14800,coworker:12800,partner:19800,wealth:19800,job:16800,business:24800,tarot:6800,palm:14800,fusion:39800,sajuTarot:19800,today:0,tomorrow:0} as const;

export const proposedPrices={...archivedPrices,...Object.fromEntries(Object.entries(launchProducts).map(([id,p])=>[id,p.price]))} as typeof archivedPrices;
