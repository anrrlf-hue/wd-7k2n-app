import {calculateSaju,calculateSajuSimple} from '@fullstackfamily/manseryeok';
export interface BirthInput {
  year: number;
  month: number;
  day: number;
  /** 출생시간을 모르면 null */
  hour: number | null;
  minute: number | null;
  gender: "남" | "여";
}
/** Calendar only, no psychology or money prose mapping. */
export function diagnoseSaju(input:BirthInput){const {year,month,day,hour,minute}=input;const r=hour===null?calculateSajuSimple(year,month,day):calculateSaju(year,month,day,hour,minute??0);return{yearPillar:r.yearPillarHanja,monthPillar:r.monthPillarHanja,dayPillar:r.dayPillarHanja,hourPillar:hour===null?null:r.hourPillarHanja,hasTimeInput:hour!==null};}
