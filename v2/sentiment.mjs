// Small, original, explainable English sentiment baseline, not a clinical or ML model.
const positive = Object.fromEntries("happy joyful delighted excited grateful thankful proud love loved wonderful amazing excellent great good calm relaxed confident hopeful safe fun smile smiling productive accomplished success succeeded fantastic awesome peaceful relieved energetic enjoy enjoyed progress better best beautiful kind helpful".split(" ").map(w=>[w,2]));
const negative = Object.fromEntries("sad unhappy upset angry frustrated anxious worried scared stressed exhausted terrible horrible awful hate hated bad disappointed lonely miserable hopeless annoyed nervous painful tired difficult worse worst hurt crying overwhelmed failed fail failure sick depressed".split(" ").map(w=>[w,-2]));
export const LEXICON={...positive,...negative};
const negators=new Set(["not","never","no","neither","nothing","cannot","can't","don't","didn't","isn't","wasn't","aren't","won't"]);
const intensifiers={very:1.5,really:1.5,extremely:2,so:1.35,too:1.25,slightly:.5,somewhat:.65,barely:.4};
export function sentiment(text) {
  const words=String(text).toLowerCase().match(/[a-z]+(?:'[a-z]+)?|[!?.,;]/g)||[];
  let total=0, matched=0, neg=0, modifier=1;
  const contributions=[];
  for(const word of words) {
    if (/^[!?.,;]$/.test(word)) { neg=0;modifier=1;continue; }
    if (negators.has(word)){neg=3;continue;}
    if (word in intensifiers){modifier=intensifiers[word];if(neg>0)neg--;continue;}
    const base=LEXICON[word];
    if (typeof base==="number"){
      const val=base*modifier*(neg>0?-0.8:1);
      total+=val;matched++;contributions.push({word,score:val});modifier=1;
    } else {modifier=1;}
    if(neg>0)neg--;
  }
  const score=matched ? total/(Math.abs(total)+3*Math.sqrt(matched)) : 0;
  return {label:score>.15?"positive":score<-.15?"negative":"neutral",score:+score.toFixed(3),matched,contributions,engine:"lexicon"};
}
export function summarize(entries){
 const counts={positive:0,neutral:0,negative:0};
 let sum=0;
 for(const e of entries){if(e.sentiment.label in counts)counts[e.sentiment.label]++;sum+=e.sentiment.score;}
 return {count:entries.length,mean:entries.length?sum/entries.length:0,counts};
}
export function validateEntries(data){
 if(!Array.isArray(data))throw Error("Expected a journal export array");
 const used=new Set();
 return data.map(e=>{
  if(!e||typeof e.id!=="string"||typeof e.text!=="string"||!e.text.trim()||e.text.length>10000||typeof e.title!=="string"||e.title.length>120||!Number.isFinite(Date.parse(e.date))||used.has(e.id))throw Error("Invalid or duplicate journal entry");
  used.add(e.id);
  return {id:e.id,title:e.title,text:e.text,date:new Date(e.date).toISOString(),sentiment:sentiment(e.text)};
 });
}
