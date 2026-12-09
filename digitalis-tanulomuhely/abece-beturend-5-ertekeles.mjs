// Magyar betűrend, AkH. 14. szerinti közszói rendezés.
export const alphabet='a á b c cs d dz dzs e é f g gy h i í j k l ly m n ny o ó ö ő p q r s sz t ty u ú ü ű v w x y z zs'.split(' ');
const fold={á:'a',é:'e',í:'i',ó:'o',ő:'ö',ú:'u',ű:'ü'};
const multi=['dzs','cs','dz','gy','ly','ny','sz','ty','zs'];
export function tokens(value){let s=value.normalize('NFC').toLocaleLowerCase('hu').replace(/[\s-]/g,'');const out=[];while(s.length){let doubled=multi.find(t=>s.startsWith(t[0]+t));if(doubled){out.push(doubled,doubled);s=s.slice(doubled.length+1);continue}let t=multi.find(t=>s.startsWith(t))||s[0];out.push(t);s=s.slice(t.length)}return out}
export function compare(a,b){const x=tokens(a),y=tokens(b);for(let i=0;i<Math.min(x.length,y.length);i++){let diff=alphabet.indexOf(fold[x[i]]||x[i])-alphabet.indexOf(fold[y[i]]||y[i]);if(diff)return diff}if(x.length!==y.length)return x.length-y.length;for(let i=0;i<x.length;i++){let diff=alphabet.indexOf(x[i])-alphabet.indexOf(y[i]);if(diff)return diff}return 0}
export function scoreOrder(items,answers){const expected=[...items].sort(compare);const norm=s=>s.trim().normalize('NFC').toLocaleLowerCase('hu');const actual=answers.map(norm);const seen=new Set();let points=0;expected.forEach((v,i)=>{if(actual[i]===norm(v)&&!seen.has(actual[i]))points++;seen.add(actual[i])});return {points,max:expected.length,expected}}
export function grade(percent,mode){const limits=mode==='SNI'?[15,41,71,91]:mode==='BTMN'?[19,46,71,91]:[31,51,76,91];return 1+limits.filter(n=>percent>=n).length}
export const examples=[['dió','dolgozat','Dóra','dundi','dzadzíki','dzsip','dzsúdó'],['kastély','kasza','kaszkadőr','kassza','kaszt'],['tű','tüdő','tükör','Tünde','tünemény','tűnik','tűrés','tüsszent']];
export function selfTest(){return examples.every(xs=>JSON.stringify([...xs].reverse().sort(compare))===JSON.stringify(xs))&&grade(15,'SNI')===2&&grade(90,'Normál')===4&&grade(91,'BTMN')===5}
