import {sentiment,summarize,validateEntries} from "./sentiment.mjs";
const $=id=>document.getElementById(id),KEY="daymark.entries.v1";
let entries=[];
try{entries=validateEntries(JSON.parse(localStorage.getItem(KEY)||"[]"));}catch{ $("status").textContent="Could not read saved entries. Import a valid backup to recover them."; }
function persist(next){
 try{localStorage.setItem(KEY,JSON.stringify(next));entries=next;render();return true;}
 catch{$("status").textContent="Unable to save: browser storage is full or disabled.";return false;}
}
function make(tag,text,cls){const el=document.createElement(tag);if(text!==undefined)el.textContent=text;if(cls)el.className=cls;return el;}
function live(){
 const t=$("entry-text").value,a=sentiment(t);
 $("characters").textContent=t.length.toLocaleString()+" / 10,000";
 $("live-label").textContent=a.label;$("live-label").className="pill "+a.label;
 $("live-detail").textContent=a.matched? `${a.matched} sentiment word(s) · normalized score ${a.score.toFixed(2)}`:"No matching sentiment words yet.";
}
function render(){
 const stats=summarize(entries);$("total").textContent=stats.count;$("positive").textContent=stats.counts.positive;
 const trend=$("trend");trend.replaceChildren();
 const recent=entries.slice().sort((a,b)=>Date.parse(a.date)-Date.parse(b.date)).slice(-12);
 if(!recent.length)trend.append(make("span","No entries yet"));
 for(const e of recent){const bar=make("i");bar.style.setProperty("--h",`${10+Math.abs(e.sentiment.score)*36}px`);bar.style.setProperty("--c",e.sentiment.label==="positive"?"#5a9368":e.sentiment.label==="negative"?"#b96f63":"#b4a27f");bar.title=e.sentiment.label+" "+e.sentiment.score;trend.append(bar);}
 const terms=$("search").value.toLowerCase().trim(),filter=$("filter").value,list=$("entries");list.replaceChildren();
 const filtered=entries.slice().sort((a,b)=>Date.parse(b.date)-Date.parse(a.date)).filter(e=>(!filter||e.sentiment.label===filter)&&(`${e.title} ${e.text}`).toLowerCase().includes(terms));
 if(!filtered.length){list.append(make("div",entries.length?"No matching reflections.":"Your first reflection will appear here.","empty"));return;}
 for(const e of filtered){
  const article=make("article",undefined,"entry"),head=make("div",undefined,"entry-head"),title=make("h3",e.title||"Untitled reflection");
  head.append(title,make("span",e.sentiment.label,"pill "+e.sentiment.label));article.append(head,make("small",new Date(e.date).toLocaleString()),make("p",e.text));
  const del=make("button","Delete entry");del.type="button";del.onclick=()=>{if(confirm("Delete this reflection? This cannot be undone."))persist(entries.filter(x=>x.id!==e.id));};article.append(del);list.append(article);
 }
}
$("today").textContent=new Date().toLocaleDateString(undefined,{weekday:"long",month:"long",day:"numeric"});
$("entry-text").addEventListener("input",live);$("search").addEventListener("input",render);$("filter").addEventListener("change",render);
$("journal-form").addEventListener("submit",e=>{
 e.preventDefault();const t=$("entry-text").value.trim();if(!t)return;
 const entry={id:globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+Math.random().toString(36).slice(2),title:$("entry-title").value.trim(),text:t,date:new Date().toISOString(),sentiment:sentiment(t)};
 if(persist([entry,...entries])){$("journal-form").reset();live();$("status").textContent="Reflection saved in this browser.";}
});
$("export").onclick=()=>{
 const blob=new Blob([JSON.stringify(entries,null,2)],{type:"application/json"}),url=URL.createObjectURL(blob),a=make("a");a.href=url;a.download="daymark-journal.json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
};
$("import").addEventListener("change",async e=>{
 try{const f=e.target.files[0];if(!f)return;if(f.size>10*1024*1024)throw Error("File is too large.");
 const incoming=validateEntries(JSON.parse(await f.text()));const ids=new Set(entries.map(x=>x.id));const additions=incoming.filter(x=>!ids.has(x.id));
 if(persist([...entries,...additions]))$("status").textContent=`Imported ${additions.length} new reflection(s).`;
 }catch(err){$("status").textContent="Import failed: "+err.message;}finally{e.target.value="";}
});
let recognizer=null;
$("voice").onclick=()=>{
 const Speech=window.SpeechRecognition||window.webkitSpeechRecognition;
 if(!Speech){$("status").textContent="Voice input is not supported by this browser. Try Chrome or Edge, or type your entry.";return;}
 if(recognizer){recognizer.stop();return;}
 recognizer=new Speech();recognizer.lang="en-IN";recognizer.interimResults=false;
 recognizer.onstart=()=>{$("voice").textContent="Stop recording";$("status").textContent="Listening… your browser may use its speech service.";};
 recognizer.onresult=e=>{const words=Array.from(e.results).map(r=>r[0].transcript).join(" ");$("entry-text").value=(($("entry-text").value+" "+words).trim()).slice(0,10000);live();};
 recognizer.onerror=e=>{$("status").textContent="Voice input: "+e.error;};
 recognizer.onend=()=>{$("voice").textContent="🎙 Voice input";recognizer=null;};
 try{recognizer.start();}catch{$("status").textContent="Microphone could not start.";recognizer=null;}
};
render();live();
