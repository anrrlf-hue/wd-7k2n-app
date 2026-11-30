/** Display measurement only. Does not alter, pad, score, or regenerate a manuscript. */
export function manuscriptCharacters(raw:string){
 const text=raw.replace(/\r\n?/g,'\n').replace(/^\s*#{1,6}\s+/gm,'')
  .replace(/\*\*|__|`/g,'').replace(/\[([^\]]+)\]\(https?:\/\/[^)]+\)/g,'$1');
 return [...text].length;
}
