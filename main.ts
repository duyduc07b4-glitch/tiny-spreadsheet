import fs from'node:fs';
const[V,DV,RF,NM,NA,NU,CI]=['#VALUE!','#DIV/0!','#REF!','#NAME?','#N/A','#NUM!','#CIRC!'].map(c=>({c}));
const isE=v=>v?.c,isN=v=>typeof v=='number',isS=v=>v?.charAt,isB=v=>typeof v=='boolean',fin=x=>isFinite(x)?x:NU,wi=a=>{const v=toN(a());return isE(v)?v:Math.trunc(v);};
const NR=/^\s*([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)\s*$/;
const toN=v=>{if(isN(v)||v==null)return v??0;if(isE(v))return v;if(isB(v))return+v;const m=NR.exec(v);return m?m[2]?m[1]/100:+m[1]:V;};
const toT=v=>isS(v)?v:v==null?'':isE(v)?v:isB(v)?(v?'TRUE':'FALSE'):''+(+v.toPrecision(15));
const toB=v=>{if(isB(v)||isE(v))return v;if(v==null)return!1;if(isN(v))return v!==0;return{TRUE:!0,FALSE:!1}[v.toUpperCase()]??V;};
const rk=v=>isN(v)?0:isS(v)?1:2;
const nz=y=>isN(y)?0:isS(y)?'':!1;
const cmp=(a,b)=>{if(a==null)a=nz(b);if(b==null)b=nz(a);const x=rk(a),y=rk(b);if(x!=y)return x<y?-1:1;if(x==1){const u=a.toLowerCase(),w=b.toLowerCase();return u<w?-1:u>w?1:0;}return a<b?-1:a>b?1:0;};
const B=(o,a,b)=>{
if(o=='&'){const s=toT(a),t=toT(b);return isE(s)?s:isE(t)?t:s+t;}
if('<=>'.includes(o[0])){if(isE(a))return a;if(isE(b))return b;const c=cmp(a,b);return o=='='?!c:o=='<>'?!!c:(o[0]=='<'?c<0:c>0)||(o[1]=='='&&!c);}
const x=toN(a);if(isE(x))return x;const y=toN(b);if(isE(y))return y;
if(o=='/')return y==0?DV:fin(x/y);
if(o=='^'){if(!x&&!y)return NU;if(!x&&y<0)return DV;const p=x**y;return p!=p?NU:fin(p);}
return fin(o=='+'?x+y:o=='-'?x-y:x*y);
};
const cs=q=>{const o=[];for(let r=q[1],c;r<=q[3];r++)for(c=q[0];c<=q[2];c++)o.push(val(c,r));return o;};
const lk=(v,ls,t)=>{let f=-1;for(const[k,x]of ls.entries()){if(x==null||isE(x)||rk(x)!=rk(v))continue;const o=cmp(x,v);if(!t){if(!o)return k;}else if(t>0?o<=0:o>=0)f=k;else break;}return f;};
const nums=as=>{const o=[];for(const a of as)for(const v of a.g?cs(a.g):[toN(a())]){if(isE(v))return v;if(isN(v))o.push(v);}return o;};
const sm=x=>x.reduce((a,b)=>a+b,0);
const sd=(as,l)=>{if(!as.length||as.length>2)return V;const t=toT(as[0]());if(isE(t))return t;const n=as.length==2?wi(as[1]):1;if(isE(n))return n;if(n<0)return V;return l?t.slice(0,n):n==0?'':t.slice(-n);};
const pt=(as,k)=>{if(as.length!=1)return V;let n=toN(as[0]());if(isE(n))return n;n=Math.floor(n);if(n<61||n>2958465)return NU;const d=new Date((n-25569)*864e5);return[d.getUTCFullYear(),d.getUTCMonth()+1,d.getUTCDate()][k];};
const FN={
SUM:as=>{const x=nums(as);return isE(x)?x:fin(sm(x));},
AVERAGE:as=>{const x=nums(as);return isE(x)?x:x.length?fin(sm(x)/x.length):DV;},
MIN:as=>{const x=nums(as);return isE(x)?x:x.length?Math.min(...x):0;},
MAX:as=>{const x=nums(as);return isE(x)?x:x.length?Math.max(...x):0;},
COUNT:as=>{let n=0;for(const a of as)for(const v of a.g?cs(a.g):[a()])if(isN(v)||!a.g&&(isB(v)||isS(v)&&NR.test(v)))n++;return n;},
IF:as=>{if(as.length<2|as.length>3)return V;const c=toB(as[0]());if(isE(c))return c;return c?as[1]():as.length==3?as[2]():!1;},
VLOOKUP:as=>{if(as.length<3|as.length>4)return V;const v=as[0]();if(isE(v))return v;if(v==null)return NA;const q=as[1].g;if(!q)return V;const col=wi(as[2]);if(isE(col))return col;const ap=as.length==4?toB(as[3]()):!0;if(isE(ap))return ap;if(col<1)return V;if(col>q[2]-q[0]+1)return RF;const k=lk(v,cs([q[0],q[1],q[0],q[3]]),ap?1:0);if(k<0)return NA;return val(q[0]+col-1,q[1]+k);},
INDEX:as=>{if(as.length<2|as.length>3)return V;const q=as[0].g;if(!q)return V;let row=wi(as[1]);if(isE(row))return row;let col=1;if(as.length==3){col=wi(as[2]);if(isE(col))return col;}else if(q[1]==q[3]&&q[2]>q[0]){col=row;row=1;}if(row<1||col<1)return V;if(row>q[3]-q[1]+1||col>q[2]-q[0]+1)return RF;return val(q[0]+col-1,q[1]+row-1);},
MATCH:as=>{if(as.length<2|as.length>3)return V;const v=as[0]();if(isE(v))return v;if(v==null)return NA;const q=as[1].g;if(!q)return V;let t=1;if(as.length==3){t=wi(as[2]);if(isE(t))return t;t=Math.sign(t);}if(q[1]!=q[3]&&q[0]!=q[2])return NA;const k=lk(v,cs(q),t);return k<0?NA:k+1;},
CONCAT:as=>{let s='';for(const a of as)for(const v of a.g?cs(a.g):[a()]){const t=toT(v);if(isE(t))return t;s+=t;}return s;},
LEFT:as=>sd(as,1),
RIGHT:as=>sd(as,0),
LEN:as=>{if(as.length!=1)return V;const t=toT(as[0]());return isE(t)?t:t.length;},
DATE:as=>{if(as.length!=3)return V;const y=wi(as[0]),m=wi(as[1]),d=wi(as[2]);if(isE(y))return y;if(isE(m))return m;if(isE(d))return d;if(y<1900||y>9999)return NU;let s=Date.UTC(y,m-1,d)/864e5+25569;if(s!=s)return isFinite(m)?NU:s;return s<61||s>2958465?NU:s;},
YEAR:as=>pt(as,0),
MONTH:as=>pt(as,1),
DAY:as=>pt(as,2),
};
let T,i,dep,cells,forms,circ;
const TR=/\s*(?:(\d+(?:\.\d+)?)|("(?:[^"]|"")*")|(\$?[A-Z]\$?[1-9]\d{0,2}(?::\$?[A-Z]\$?[1-9]\d{0,2})?)(?![A-Za-z0-9_.(])|([A-Za-z_][A-Za-z0-9_.]*)|(<>|<=|>=|[-+*/^&=<>%(),]))/y;
const LV=[['=','<>','<','>','<=','>='],'&','+-','*/','^'];
const isO=v=>T[i]?.[4]==v;
const P=d=>{if(d>4)return pc();let a=P(d+1);const L=LV[d];while(L.includes(T[i]?.[4])){a=((l,o,b)=>()=>B(o,l(),b()))(a,T[i++][4],P(d+1));}return a;};
const pr=()=>{
const t=T[i++];
if(!t)throw 0;
if(t[0])return()=>+t[0];
if(t[1])return()=>t[1].slice(1,-1).replace(/""/g,'"');
if(t[2]){
const q=t[2].split('$').join('').split(':');
const cc=s=>[s.charCodeAt(0)-64,+s.slice(1)];
if(q.length==1){const[c,r]=cc(q[0]),g=[c,r,c,r],f=()=>val(c,r);f.g=g;dep.push(g);return f;}
const a=cc(q[0]),b=cc(q[1]),n=Math.min,x=Math.max,g=[n(a[0],b[0]),n(a[1],b[1]),x(a[0],b[0]),x(a[1],b[1])];
const f=()=>V;f.g=g;dep.push(g);return f;
}
if(t[3]){
if(isO('(')){
i++;const a=[];
if(!isO(')')){do a.push(P(0));while(isO(',')&&i++);}
if(!isO(')'))throw 0;i++;
const n=t[3],f=FN[n]||(()=>NM);return()=>f(a);
}
if(/^(TRUE|FALSE)$/.test(t[3]))return()=>t[3]=='TRUE';
return()=>NM;
}
if(t[4]=='('){const a=P(0);if(!isO(')'))throw 0;i++;return a;}
throw 0;
};
const un=()=>{
if(isO('-')||isO('+')){const o=T[i++][4],a=un();return()=>{const v=a();if(o=='+')return v;const x=toN(v);return isE(x)?x:-x;};}
return pr();
};
const pc=()=>{let a=un();while(isO('%')){i++;const l=a;a=()=>{const x=toN(l());return isE(x)?x:x/100;};}return a;};
function parse(s){
T=[];let p=i=0;
while(p<s.length){
if(!s.slice(p).trim())break;
TR.lastIndex=p;const m=TR.exec(s);
if(!m)throw 0;
p=TR.lastIndex;
T.push([m[1],m[2],m[3],m[4]?.toUpperCase(),m[5]]);
}
const f=P(0);
if(i<T.length)throw 0;
return f;
}
const val=(c,r)=>{
const x=cells.get(r*32+c);
if(!x||!x.th)return x?x.v:null;
if(circ.has(x))return CI;
return x.v??(x.v=x.th()??0);
};
const ed=f=>forms.filter(g=>f.dp.some(q=>g.c>=q[0]&&g.c<=q[2]&&g.r>=q[1]&&g.r<=q[3]));
const cyc=f=>{const s=new Set([f]),w=[...f.eg];while(w.length){const g=w.pop();if(g==f)return 1;if(!s.has(g)){s.add(g);w.push(...g.eg);}}return 0;};
const cf=s=>s[0]=="'"?s.slice(1):{TRUE:!0,FALSE:!1}[s]??(/^-?\d+(\.\d+)?$/.test(s)?+s:s);
const fmt=v=>isE(v)?v.c:isB(v)?(v?'TRUE':'FALSE'):isS(v)?JSON.stringify(v):''+(v??0);
function rb(text){
cells=new Map();forms=[];circ=new Set();
for(const ln of text.split('\n')){
if(!ln)continue;
const t=ln.indexOf('\t'),c=ln.charCodeAt(0)-64,r=+ln.slice(1,t),ct=ln.slice(t+1);
const cl={c,r,ref:ln.slice(0,t)};
if(ct[0]=='='){cl.dp=dep=[];cl.th=parse(ct.slice(1));forms.push(cl);}
else cl.v=cf(ct);
cells.set(r*32+c,cl);
}
for(const f of forms)f.eg=ed(f);
for(const f of forms)cyc(f)&&circ.add(f);
let o='';
for(const f of forms)o+=f.ref+'\t'+fmt(val(f.c,f.r))+'\n';
return o;
}
const{MAKEFUN_INPUT_DIR:I='/input',MAKEFUN_OUTPUT_DIR:O='/output'}=process.env;
for(const id of fs.readdirSync(I)){const d=O+'/'+id;fs.mkdirSync(d,{recursive:true});fs.writeFileSync(d+'/values.txt',rb(fs.readFileSync(I+'/'+id+'/workbook.txt','utf8')));}
