// Conservative, deterministic checks: no network or model calls.
const colors="black|white|gray|grey|red|blue|green|brown|hazel|amber|violet|purple|pink|orange|yellow|gold|golden|silver|blond|blonde|auburn";
const normalize=s=>String(s??"").trim().toLowerCase().replace(/^grey$/,"gray").replace(/^blonde$/,"blond").replace(/^golden$/,"gold");
const small="zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split(" ");
const tens="twenty thirty forty fifty sixty seventy eighty ninety".split(" ");
function ageNumber(s){if(/^\d{1,6}$/.test(s))return Number(s);const parts=s.toLowerCase().split(/[- ]/);if(parts.length===1&&small.includes(parts[0]))return small.indexOf(parts[0]);const t=tens.indexOf(parts[0]);if(t>=0&&(parts.length===1||(parts.length===2&&small.indexOf(parts[1])>0&&small.indexOf(parts[1])<10)))return (t+2)*10+(parts.length===2?small.indexOf(parts[1]):0);return null;}
export function checkLocal(content,characters){
 const issues=[];const seen=new Set();
 const names=characters.filter(c=>c.name?.trim());
 for(const c of names){
  const name=c.name.trim();if(names.filter(x=>x.name.trim().toLowerCase()===name.toLowerCase()).length!==1)continue;
  let anchored=false;
  for(const sentence of content.match(/[^.!?\n]+[.!?]?/g)||[]){
   if(issues.length>=30)return issues;
   const s=sentence.trim();if(!s)continue;
   const lower=s.toLowerCase(), n=name.toLowerCase();
   const starts=lower.startsWith(n+" ")||lower.startsWith(n+"'s ")||lower.startsWith(n+"’s ");
   const pronoun=anchored&&/^(his|her|their)\s/i.test(s);
   anchored=starts;
   if(!starts&&!pronoun)continue;
   if(/\b(?:not|never|formerly|once|used to|pretend|pretended|appeared|seemed|looked|would|could|if|dream|dreamed|flashback|years ago|disguise|dyed|contacts)\b/i.test(s)||/[“”"]/.test(s))continue;
   const body=starts?s.slice(name.length).trimStart():s;
   const add=(attribute,expected,actual)=>{const key=JSON.stringify([String(c._id),attribute,s]);if(seen.has(key)||issues.length>=30)return;seen.add(key);issues.push({entityId:String(c._id),evidence:s,explanation:name+": possible "+attribute+" mismatch. Profile: "+expected+"; scene: "+actual+". Check context or intentional changes."});};
   const a=body.match(/^was\s+([a-z]+(?:[- ][a-z]+)?|\d{1,6})\s+years?\s+old\b/i);
   if(starts&&a&&Number.isFinite(c.age)){const value=ageNumber(a[1]);if(value!==null&&value!==c.age)add("age",c.age,value);}
   // Only scan explicit possessive descriptions, not arbitrary mentions of colors.
   const possessive=pronoun?/^(?:his|her|their)\s/i:/^['’]s\s/i;
   if(!possessive.test(body))continue;
   const desc=body.replace(possessive,"");
   for(const [field,word] of [["eyeColor","eyes"],["hairColor","hair"]]){
    const expected=normalize(c.appearance?.[field]);if(!new RegExp("^(?:"+colors+")$","i").test(expected))continue;
    const pattern=new RegExp("\\b("+colors+")\\s+"+word+"\\b","gi");
    for(const match of desc.matchAll(pattern)){const actual=normalize(match[1]);if(actual!==expected)add(field==="eyeColor"?"eye color":"hair color",expected,actual);}
   }
  }
 }
 return issues;
}
