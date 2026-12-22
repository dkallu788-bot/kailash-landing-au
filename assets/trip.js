'use strict';
const byId=id=>document.getElementById(id);
const all=selector=>[...document.querySelectorAll(selector)];
const tours={
 road:['Overland via Tatopani','Kathmandu',13,2500],
 heli:['Helicopter via Hilsa','Lucknow',10,3000],
 jeep:['4WD jeep via Hilsa','Lucknow',10,2500],
 lhasa:['Lhasa','Lhasa',12,3300],
 ebc:['Lhasa with Everest Base Camp','Lhasa',13,3550],
 custom:['Please suggest a route','',0,0]
};
const tentative={5:[1,10,15,19],6:[1,14,20,26],7:[5,6,13,17,18,24,28,31],8:[4,12,23,24],9:[1,11]};
const passportLabels={au:'Australian passport without OCI',oci:'Australian passport with OCI',india:'Indian passport (Australian resident)',mixed:'Mixed passports',other:'Other passport'};
const preference=id=>byId(id).value;
const extras=()=>all('.custom input:checked').map(c=>c.value);
const currency=n=>n.toLocaleString('en-AU');
// Indicative Australian dollars, rounded to the nearest A$10. Quotes are in USD.
const audPerUsd=1.52;
const priceGuide=usd=>'US$'+currency(usd)+' (≈ A$'+currency(Math.round(usd*audPerUsd/10)*10)+')';

// Keep the original Australian campaign URLs pointing to their advertised trip.
function applyCampaign(){
 const key=new URLSearchParams(location.search).get('tour');
 if(!['tat','heli','jeep','lhasa'].includes(key))return;
 const tour=key==='tat'?'road':key;
 byId('tour').value=tour;
 if(tour==='road')return;
 const [name,start,days,price]=tours[tour];
 const intro={
   heli:'Start in Lucknow, fly to Simikot and take a helicopter to Hilsa. Join the three-day Parikrama on this 10-day Yatra.',
   jeep:'Travel from Lucknow to Simikot via Nepalgunj, then take a 4WD jeep to Hilsa on this 10-day Yatra.',
   lhasa:'Begin in Lhasa and visit Shigatse on your way to Lake Mansarovar. Choose 12 days or add a day for Everest Base Camp.'
 };
 document.title='Kailash Yatra 2027 from Australia | '+name;
 document.querySelector('.intro p').textContent=intro[tour];
 const facts=all('.factGrid>div');
 facts[0].querySelector('small').textContent=name;
 facts[0].querySelector('strong').textContent=tour==='lhasa'?'12 or 13 days':days+' days';
 facts[1].querySelector('small').textContent='Starts in';
 facts[1].querySelector('strong').textContent=start;
 facts[3].querySelector('strong').textContent=priceGuide(price);
 const itinerary=document.querySelector('.actions .ghost');
 itinerary.href=document.querySelector('[data-pick="'+tour+'"] + a').href;
 itinerary.target='_blank';
 itinerary.rel='noopener noreferrer';
 itinerary.setAttribute('aria-label','View '+name+' itinerary (PDF)');
}
applyCampaign();

function newRef(){
 const bytes=new Uint8Array(5);
 crypto.getRandomValues(bytes);
 return 'KTP-AU-'+Array.from(bytes,x=>x.toString(16).padStart(2,'0')).join('').toUpperCase();
}
let reference=newRef();
window.dataLayer=window.dataLayer||[];
let adClick={};
try{const q=new URLSearchParams(location.search),k=['gclid','gbraid','wbraid'].find(x=>q.get(x));
 if(k){adClick={type:k,id:q.get(k),ts:Date.now()};localStorage.setItem('ktpClick',JSON.stringify(adClick))}
 else{const c=JSON.parse(localStorage.getItem('ktpClick')||'{}');if(c.ts&&Date.now()-c.ts<90*864e5)adClick=c}}catch{}
function eventFor(event,props={}){
 window.dataLayer.push({event,market:'AU',landing_country:'AU',landing_page:'au_2027',enquiry_ref:reference,tour:preference('tour'),click_id:adClick.id||'',click_id_type:adClick.type||'',...props});
}
function departureList(pass,m,tour,privateTrip){
 if(!['india','au','oci'].includes(pass)||tour!=='road'||privateTrip||!tentative[m])return [];
 const day=ms=>new Date(ms).toLocaleDateString('en-AU',{timeZone:'UTC',month:'short',day:'numeric'});
 return tentative[m].map(n=>{
   const start=Date.UTC(2027,Number(m)-1,n);
   return day(start)+' – '+day(start+12*86400000)+' 2027';
 });
}
function updateSchedule(){
 const p=preference('passport'),m=preference('month'),t=preference('tour'),privateTrip=extras().includes('Private group');
 const dates=departureList(p,m,t,privateTrip);
 const sel=byId('departure');
 const previous=sel.value;
 sel.replaceChildren(new Option('Any suitable date',''),...dates.map(d=>new Option(d,d)));
 sel.value=dates.includes(previous)?previous:'';
 byId('specific').hidden=!dates.length;
 const month=m?byId('month').selectedOptions[0].text:'May to September 2027';
 const hint=!p?'Choose a passport to check suitable departures.':privateTrip?'Ask for private dates and a tailored price. Shared group rates may differ.':
 dates.length?'These dates are provisional. We’ll check eligibility and availability for your passport before you book.':
 ['india','au','oci'].includes(p)&&t==='road'?'Choose a month to see provisional departure dates.':
 p==='mixed'?'Tell us which passports your group holds so we can check a shared departure.':
 p==='other'?'Include the passport country in your message so we can check dates and entry requirements.':
 'We’ll check '+month+' departures for your '+(p==='oci'?'Australian passport and OCI card':passportLabels[p])+'.';
 byId('guidance').textContent=hint+(extras().includes('Full moon at Mansarovar')?' We’ll check which dates aim to reach the lake for Purnima.':'');
 const [,start,days,usd]=tours[t];
 byId('cost').textContent=usd?start+' · '+days+' days · '+(privateTrip?'Private quote on request':priceGuide(usd)+' per person sharing'):'Route and price on request';
}
function draft(){
 const p=preference('passport'),m=preference('month'),n=preference('party'),t=preference('tour');
 const [name,start,duration]=tours[t],extra=extras();
 const date=preference('departure')||(m?byId('month').selectedOptions[0].text:'Flexible, May–September 2027');
 const trip=start==='Lhasa'?name+' ('+duration+' days)':start?name+' from '+start+' ('+duration+' days)':name;
 const parts=['Namaste! I’m planning the Kailash Mansarovar Yatra from Australia in 2027.',trip,date];
 if(p)parts.push(passportLabels[p]);
 const companions=preference('companions');
 if(companions && companions!=='solo')parts.push('Travelling with: '+byId('companions').selectedOptions[0].text);
 if(p==='mixed')parts.push('Can our group travel together on the same departure?');
 if(n)parts.push(n+(n==='1'?' pilgrim':' pilgrims'));
 if(extra.length)parts.push('Preferences: '+extra.join(', '));
 parts.push('Please send suitable dates, a document checklist and an itemised USD quote with an AUD estimate, deposit and cancellation terms.','Ref: '+reference);
 return {message:parts.join('\n'),summary:[trip,date,n?n+(n==='1'?' pilgrim':' pilgrims'):''].filter(Boolean).join(' · ')};
}
function render(){
 const {message,summary}=draft();
 byId('drafttext').textContent=message;
 byId('summary').textContent=summary;
 all('[data-wa]').forEach(a=>{a.href='https://wa.me/9779714659001?text='+encodeURIComponent(message)});
 all('a[data-pick]').forEach(a=>{a.href='https://wa.me/9779714659001?text='+encodeURIComponent(routeMessage(a))});
}
// Route cards open WhatsApp with a message for that route.
function routeMessage(a){
 const card=a.closest('.routeBody'),text=s=>card.querySelector(s).textContent.trim();
 return ['Namaste! I’m interested in the Kailash Mansarovar Yatra from Australia in 2027.','','Route: '+text('h3')+' ('+text('span')+')','Indicative price: '+text('b')+' ('+text('small').replace(/^From/,'from')+')','','Please send the detailed day-by-day itinerary, available 2027 departure dates and an itemised USD quote with an AUD estimate.','Ref: '+reference].join('\n');
}
function refresh(){updateSchedule();render()}
function handleChange(id){
 const companions=byId('companions'),party=byId('party');
 if(id==='companions'){
   if(companions.value==='solo')party.value='1';
   else if(companions.value && party.value==='1')party.value='';
 }
 if(id==='party' && companions.value && (party.value==='1')!==(companions.value==='solo'))companions.value='';
 refresh();
 if(id==='tour')eventFor('package_selected');
 if(id==='departure'||id==='month')eventFor('departure_selected',{month:preference('month')||'flexible',date_selected:!!preference('departure')});
}
byId('inquiry').addEventListener('change',e=>handleChange(e.target.id));
all('button[data-pick]').forEach(btn=>btn.onclick=()=>{
 byId('tour').value=btn.dataset.pick;
 handleChange('tour');
 byId('dates').scrollIntoView({block:'start'});
 byId('tour').focus({preventScroll:true});
});
all('[data-extra]').forEach(btn=>btn.onclick=()=>{
 const choice=all('.custom input').find(input=>input.value===btn.dataset.extra);
 byId('inquiry').querySelector('.personal').open=true;
 choice.checked=true;
 choice.dispatchEvent(new Event('change',{bubbles:true}));
 choice.scrollIntoView({block:'center'});
 choice.focus({preventScroll:true});
});
all('a[data-pick]').forEach(a=>{
 a.target='_blank';
 a.rel='noopener noreferrer';
 a.addEventListener('click',()=>{
   const ref=reference;
   byId('tour').value=a.dataset.pick;
   eventFor('package_selected');
   eventFor('whatsapp_click',{placement:'route_card',cta_location:'route_card',package:a.dataset.pick,enquiry_ref:ref});
   setTimeout(()=>{if(reference===ref)reference=newRef();refresh()},500);
 });
});
let lastCompleted='';
all('[data-wa]').forEach(a=>a.addEventListener('click',()=>{
 const ref=reference,at=a.dataset.wa;
 if(preference('passport')&&preference('party')&&lastCompleted!==ref){
   eventFor('quote_form_completed',{placement:at,enquiry_ref:ref});
   lastCompleted=ref;
 }
 eventFor('whatsapp_click',{placement:at,cta_location:at,package:preference('tour'),enquiry_ref:ref});
 // A click opens the draft. Only sales staff or an authenticated inbox can verify receipt.
 setTimeout(()=>{if(reference===ref){reference=newRef();render()}},500);
}));
byId('review').onclick=()=>{
 const visible=byId('message').hidden;
 byId('message').hidden=!visible;
 byId('review').setAttribute('aria-expanded',String(visible));
 byId('review').textContent=visible?'Hide message':'Preview WhatsApp message';
};
byId('copy').onclick=async()=>{
 try{await navigator.clipboard.writeText(byId('drafttext').textContent);byId('copy').textContent='Copied';}
 catch{const range=document.createRange();range.selectNodeContents(byId('drafttext'));const s=getSelection();s.removeAllRanges();s.addRange(range);byId('copy').textContent='Text selected. Choose Copy.'}
 setTimeout(()=>byId('copy').textContent='Copy message',2400);
};
const menu=byId('menu'),nav=byId('navigation');
function menuOpen(v){nav.classList.toggle('show',v);menu.setAttribute('aria-expanded',String(v))}
menu.onclick=()=>menuOpen(!nav.classList.contains('show'));
document.addEventListener('click',e=>{if(!menu.contains(e.target))menuOpen(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape')menuOpen(false)});
for(const [btn,id] of [['photos','gallery'],['privacy','notice'],['openEmail','emailDialog'],['help','assistant']]){
 const d=byId(id);
 byId(btn).onclick=()=>{d.showModal();d.scrollTop=0};
 d.querySelector('[data-close]').onclick=()=>d.close();
 d.addEventListener('click',e=>{const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()});
}
all('a[href$=".pdf"]').forEach(a=>a.addEventListener('click',()=>eventFor('pdf_download',{pdf:a.getAttribute('href')})));
all('a[href^="tel:"]').forEach(a=>a.addEventListener('click',()=>eventFor('call_click',{cta_location:'footer'})));
byId('help').addEventListener('click',()=>eventFor('chat_open'));
all('.film').forEach(a=>a.addEventListener('click',()=>eventFor('testimonial_click')));
window.addEventListener('pageshow',refresh);
refresh();

const emailForm=byId('emailForm');
const emailBody=()=>['Hello, my name is '+byId('name').value.trim()+'.',draft().message,byId('note').value.trim(),'Reply to '+byId('email').value.trim()].filter(Boolean).join('\n\n');
byId('openEmail').addEventListener('click',()=>{byId('chosen').textContent=draft().summary;byId('emailCopy').textContent='Copy enquiry'});
emailForm.onsubmit=e=>{
 e.preventDefault();
 if(!byId('name').value.trim()){byId('name').focus();return}
 eventFor('email_draft_opened',{enquiry_ref:reference});
 location.href='mailto:booking@kailashtripplanner.com?subject='+encodeURIComponent('Australia Yatra 2027 enquiry '+reference)+'&body='+encodeURIComponent(emailBody());
};
byId('emailCopy').onclick=async()=>{
 if(!emailForm.reportValidity())return;
 try{await navigator.clipboard.writeText(emailBody());byId('emailCopy').textContent='Copied'}
 catch{byId('chosen').textContent=emailBody();byId('chosen').style.whiteSpace='pre-line';byId('emailCopy').textContent='Select and copy above'}
};
const help=byId('help'),assistant=byId('assistant');
function showHelp(){help.hidden=window.scrollY<document.querySelector('.hero').offsetHeight*.8 || document.querySelector('.final').getBoundingClientRect().top<innerHeight}
showHelp();window.addEventListener('scroll',showHelp,{passive:true});window.addEventListener('resize',showHelp);
function step(text,choices,showQuote=false){
 const quote=byId('helpQuote');
 quote.hidden=!showQuote;
 byId('answer').textContent=text;const options=byId('responses');options.replaceChildren();
 for(const [label,action] of choices){
 const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=action;options.appendChild(b);
 }
 assistant.scrollTop=0;
 (showQuote?quote:options.firstElementChild)?.focus({preventScroll:true});
}
function choose(id,next,question){
 step(question,[...byId(id).options].filter(o=>o.value||['month','companions','party'].includes(id)).map(o=>[o.text==='Optional'?'Skip this question':o.text,()=>{byId(id).value=o.value;byId(id).dispatchEvent(new Event('change',{bubbles:true}));next()}]));
}
function finish(){
 const details=[draft().summary,passportLabels[preference('passport')]];
 if(preference('companions') && preference('companions')!=='solo')details.push(byId('companions').selectedOptions[0].text);
 step([...details,...extras()].join(' · ')+'\nReview your details and tap Send in WhatsApp.',[['Start again',startHelp]],true);
}
function partyStep(){choose('party',finish,'How many pilgrims are travelling?')}
function companionsStep(){choose('companions',()=>preference('companions')==='solo'?finish():partyStep(),'Who will you travel with?')}
function monthStep(){choose('month',companionsStep,'When would you like to travel?')}
function routeStep(){choose('tour',monthStep,'Which route would you prefer?')}
function startHelp(){step('Namaste! How can we help you plan your 2027 Kailash Yatra from Australia?',[['Find dates for my Yatra',()=>choose('passport',routeStep,'Which passport will you travel on?')],['Compare the routes',()=>{assistant.close();byId('packages').scrollIntoView()}],['Read passport and visa guidance',()=>{assistant.close();const detail=byId('visa-help');detail.open=true;detail.scrollIntoView()}]])}
help.addEventListener('click',startHelp);
