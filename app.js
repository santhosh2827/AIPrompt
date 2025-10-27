const PROJECT_ID = "proj_MjLXaDYwH7KHZ16YTOMPzkcN";
const HISTORY_KEY = 'ai_prompt_history_v1';

const openAIModels = [
  "gpt-4o-mini",
  "gpt-4o",
  "gpt-4-turbo",
  "gpt-3.5-turbo",
  "o1-mini",
  "o1-preview"
];

const huggingFaceModels = [
  "gpt2",
  "facebook/blenderbot-3B",
  "google/flan-t5-small",
  "tiiuae/falcon-7b-instruct",
  "mistralai/Mistral-7B-Instruct"
];

const $ = id => document.getElementById(id);
const formatTime = ts => new Date(ts).toLocaleString();

function loadHistory(){try{const r=localStorage.getItem(HISTORY_KEY);return r?JSON.parse(r):[]}catch{return[]}}
function saveHistory(a){localStorage.setItem(HISTORY_KEY,JSON.stringify(a))}
function uid(){return Math.random().toString(36).slice(2,9)}

function populateModels(provider){
  const modelSelect=$('modelSelect');
  modelSelect.innerHTML="";
  const models=provider==='openai'?openAIModels:huggingFaceModels;
  for(const m of models){
    const opt=document.createElement('option');
    opt.value=m;opt.textContent=m;
    modelSelect.appendChild(opt);
  }
}

async function sendToAPI({provider,apiKey,model,prompt,signal}){
  if(provider==='openai'){
    const url='https://api.openai.com/v1/chat/completions';
    const headers={'Content-Type':'application/json','Authorization':'Bearer '+apiKey};
    if(apiKey.startsWith('sk-proj-')) headers['OpenAI-Project']=PROJECT_ID;

    const body={model:model||'gpt-4o-mini',messages:[{role:'user',content:prompt}],temperature:0.2,max_tokens:1024};
    const resp=await fetch(url,{method:'POST',headers,body:JSON.stringify(body),signal});
    if(!resp.ok) throw new Error('OpenAI error: '+resp.status+' — '+await resp.text());
    const data=await resp.json();
    const content=data.choices?.[0]?.message?.content||JSON.stringify(data);
    return {text:content,raw:data};
  }

  if(provider==='huggingface'){
    const url=`https://api-inference.huggingface.co/models/${encodeURIComponent(model)}`;
    const headers={'Content-Type':'application/json'};
    if(apiKey) headers['Authorization']='Bearer '+apiKey;
    const resp=await fetch(url,{method:'POST',headers,body:JSON.stringify({inputs:prompt}),signal});
    if(!resp.ok){
      const text=await resp.text();
      if(resp.status===404) throw new Error(`Model "${model}" not found or disabled.`);
      if(resp.status===403) throw new Error(`Unauthorized. Try removing/adding API key.`);
      throw new Error(`Hugging Face error: ${resp.status} — ${text}`);
    }
    const data=await resp.json();
    let output="";
    if(Array.isArray(data)){
      const item=data[0];
      output=item.generated_text||item.translation_text||item.summary_text||item.label||JSON.stringify(item);
    }else if(data.generated_text) output=data.generated_text;
    else output=JSON.stringify(data);
    return {text:output,raw:data};
  }
}

const el={
  providerSelect:$('providerSelect'),modelSelect:$('modelSelect'),modelInput:$('modelInput'),
  apiKeyInput:$('apiKeyInput'),saveKeyBtn:$('saveKeyBtn'),
  promptArea:$('promptArea'),submitBtn:$('submitBtn'),
  clearCurrentBtn:$('clearCurrentBtn'),status:$('status'),
  resultArea:$('resultArea'),errorMsg:$('errorMsg'),
  historyList:$('historyList'),clearHistoryBtn:$('clearHistoryBtn'),
  exportBtn:$('exportBtn'),lastRun:$('lastRun'),tokenEstimate:$('tokenEstimate')
};

function renderHistory(){
  const items=loadHistory();
  el.historyList.innerHTML='';
  if(!items.length){el.historyList.innerHTML='<div style="color:var(--muted)">No history yet</div>';return;}
  items.slice().reverse().forEach(e=>{
    const d=document.createElement('div');
    d.className='history-item';
    d.innerHTML=`<strong>${e.prompt.slice(0,80)}</strong><small>${e.provider} • ${formatTime(e.ts)}</small>`;
    d.onclick=()=>{
      el.promptArea.value=e.prompt;
      el.resultArea.textContent=e.response;
      el.lastRun.textContent=`Loaded from history — ${formatTime(e.ts)}`;
    };
    el.historyList.appendChild(d);
  });
}
function addToHistory(i){const a=loadHistory();a.push(i);saveHistory(a);renderHistory()}
function setStatus(l){el.status.innerHTML=l?'<div class="spinner"></div>':''}
function setError(m){el.errorMsg.textContent=m||''}
function clearResult(){el.resultArea.textContent='Responses will appear here.';setError('')}

async function handleSubmit(){
  setError('');
  const provider=el.providerSelect.value;
  const apiKey=sessionStorage.getItem('AI_API_KEY')||el.apiKeyInput.value.trim();
  const model=el.modelInput.value.trim()||el.modelSelect.value.trim();
  const prompt=el.promptArea.value.trim();
  if(!prompt){setError('Please enter a prompt.');return}
  if(provider==='openai'&&!apiKey){setError('Please provide your OpenAI API key.');return}

  el.submitBtn.disabled=true;setStatus(true);el.resultArea.textContent='';
  const controller=new AbortController();const signal=controller.signal;
  const timeout=setTimeout(()=>controller.abort(),60000);
  try{
    const {text,raw}=await sendToAPI({provider,apiKey,model,prompt,signal});
    el.resultArea.textContent=text;
    el.lastRun.textContent=`Last run: ${formatTime(Date.now())} • Provider: ${provider}`;
    addToHistory({id:uid(),prompt,response:text,provider,model,ts:Date.now(),raw});
  }catch(err){
    if(err.name==='AbortError')setError('Request cancelled or timed out.');
    else setError(err.message||'Unknown error.');
  }finally{
    clearTimeout(timeout);el.submitBtn.disabled=false;setStatus(false);
  }
}

el.submitBtn.onclick=handleSubmit;
el.clearCurrentBtn.onclick=()=>{el.promptArea.value='';clearResult()};
el.saveKeyBtn.onclick=()=>{const v=el.apiKeyInput.value.trim();if(!v)return alert('Enter a key first');sessionStorage.setItem('AI_API_KEY',v);alert('API key saved for this tab.');el.apiKeyInput.value='';};
el.clearHistoryBtn.onclick=()=>{if(!confirm('Clear all history?'))return;localStorage.removeItem(HISTORY_KEY);renderHistory();};
el.exportBtn.onclick=()=>{const i=loadHistory();const b=new Blob([JSON.stringify(i,null,2)],{type:'application/json'});const u=URL.createObjectURL(b);const a=document.createElement('a');a.href=u;a.download='ai_prompt_history.json';a.click();URL.revokeObjectURL(u);};

el.promptArea.oninput=()=>{const l=el.promptArea.value.length;el.tokenEstimate.textContent=`~${Math.max(1,Math.round(l/4))} tokens`;};
el.providerSelect.onchange=()=>populateModels(el.providerSelect.value);

populateModels('openai');
renderHistory();
