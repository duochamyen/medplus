(()=>{
 'use strict';
 const $=id=>document.getElementById(id),button=$('medplusWeatherButton'),nav=$('medplusAppNav'),overlay=$('medplusWeatherModal'),dialog=$('medplusWeatherDialog');
 if(!button||!nav||!overlay||button.dataset.weatherBound)return;button.dataset.weatherBound='1';
 const script=document.currentScript;
 const media=window.MedplusWeatherAssets||{};
 function asset(file){try{const base=new URL('.',script&&script.src?script.src:new URL('assets/medplus-weather/weather.js',document.baseURI));return new URL(file,base).href;}catch(_){return 'assets/medplus-weather/'+file;}}
 const cloud=media.cloud||asset('cloud-real.webp'),sun=media.sun||asset('sun-real.webp'),moon=media.moon||asset('moon-full-nasa.jpg');
 const DEFAULT={name:'Minh Xuân',admin1:'Tuyên Quang',wardCode:'02215',provinceCode:'08',latitude:21.829,longitude:105.213,country:'Việt Nam'},TTL=30*60*1000;
 const KEYS={place:'medplus.weather.place.v1',cache:'medplus.weather.cache.v1'};
 const descriptions={0:'Trời quang',1:'Ít mây',2:'Mây rải rác',3:'Nhiều mây',45:'Sương mù',48:'Sương mù đóng băng',51:'Mưa phùn nhẹ',53:'Mưa phùn vừa',55:'Mưa phùn dày',56:'Mưa phùn đóng băng nhẹ',57:'Mưa phùn đóng băng dày',61:'Mưa nhẹ',63:'Mưa vừa',65:'Mưa to',66:'Mưa đóng băng nhẹ',67:'Mưa đóng băng mạnh',71:'Tuyết nhẹ',73:'Tuyết vừa',75:'Tuyết dày',77:'Tuyết hạt',80:'Mưa rào nhẹ',81:'Mưa rào vừa',82:'Mưa rào to',85:'Tuyết rào nhẹ',86:'Tuyết rào to',95:'Giông',96:'Giông kèm mưa đá nhẹ',97:'Giông mạnh',99:'Giông kèm mưa đá mạnh'};
 let iconId=0,place=DEFAULT,data=null,fetchedAt=0,error='',loading=false,opened=false,previousFocus=null,started=false,forecastAbort=null,sequence=0,refreshTimer=0,searchTimer=0,searchSequence=0,locationRequest=0,locationAbort=null,locationNotice='',demo=false,activeTab="overview",hourPage=0,dayPage=0,placePage=0,foundPlaces=[],placeStatus="",repairPosition=null;
 const number=v=>typeof v==='number'&&Number.isFinite(v),round=v=>number(v)?String(Math.round(v)):'—';
 const clamp=(n,a=0,b=100)=>Math.max(a,Math.min(b,n));
 function read(key){try{return JSON.parse(localStorage.getItem(key)||'null');}catch(_){return null;}}
 function save(key,value){try{localStorage.setItem(key,JSON.stringify(value));}catch(_){}}
 function validPlace(p){return p&&typeof p.name==='string'&&p.name.length<180&&number(p.latitude)&&number(p.longitude)&&Math.abs(p.latitude)<=90&&Math.abs(p.longitude)<=180;}
 const stored=read(KEYS.place);if(validPlace(stored)&&!(!stored.level&&!stored.source&&stored.name==='Tuyên Quang'&&Math.abs(stored.latitude-21.82356)<.0001&&Math.abs(stored.longitude-105.21424)<.0001))place=stored;
 if(place.named===false||/^(?:GPS(?:\s|$)|Vị trí của bạn$)/i.test(place.name)){repairPosition={...place};place={...place,name:'Đang xác định…',source:'gps',named:false};}
 function key(p){return p.latitude.toFixed(3)+','+p.longitude.toFixed(3);}
 function valid(p){return p&&!p.error&&p.current&&number(p.current.temperature_2m)&&number(p.current.time);}
 function condition(code){if(code===0||code===1)return 'clear';if(code===2)return 'partly';if(code>=95)return 'storm';if([71,73,75,77,85,86].includes(code))return 'snow';if([45,48].includes(code))return 'fog';if(code>=51&&code<=82)return 'rain';return 'cloudy';}
 function description(code){return descriptions[code]||'Chưa có trạng thái';}
 /* SunCalc returns illumination/angles for the instant, independent of local date formatting. */
 function lunar(ts=Math.floor(Date.now()/1000)){
  const astronomy=window.MedplusAstronomy;if(!astronomy)return null;
  const date=new Date(ts*1000),light=astronomy.getMoonIllumination(date),position=astronomy.getMoonPosition(date,place.latitude,place.longitude);
  return {...light,tilt:light.angle-position.parallacticAngle,altitude:position.altitude};
 }
 function moonPath(fraction){
  /* Project the sunlit hemisphere: lit area / disc area equals fraction. */
  const radius=43,center=50,edge=radius*(1-2*clamp(fraction,0,1)),points=[];
  for(let i=0;i<=80;i++){const a=-Math.PI/2+i*Math.PI/80;points.push([center+radius*Math.cos(a),center+radius*Math.sin(a)]);}
  for(let i=80;i>=0;i--){const a=-Math.PI/2+i*Math.PI/80;points.push([center+edge*Math.cos(a),center+radius*Math.sin(a)]);}
  return points.map((p,i)=>(i?'L':'M')+p.map(v=>v.toFixed(3)).join(' ')).join('')+'Z';
 }
 function moonArt(id,ts){
  const phase=lunar(ts);if(!phase)return '';
  /* The path faces right initially. A negative rotation converts the astronomical
     anticlockwise angle (from zenith) to SVG's clockwise screen coordinates. */
  const turn=-phase.tilt-90,path=moonPath(phase.fraction),shine=clamp(phase.fraction*2,0,1);
  return `<svg xmlns:xlink="http://www.w3.org/1999/xlink" class="mw-moon-photo" viewBox="0 0 100 100" aria-hidden="true" data-moon-fraction="${phase.fraction.toFixed(6)}" data-moon-phase="${phase.phase.toFixed(6)}"><defs><clipPath id="${id}-disc"><circle cx="50" cy="50" r="43"/></clipPath><clipPath id="${id}-lit"><path d="${path}" transform="rotate(${turn.toFixed(3)} 50 50)"/></clipPath></defs><g clip-path="url(#${id}-disc)"><image href="${moon}" xlink:href="${moon}" x="0" y="0" width="100" height="100" opacity=".045"/><g clip-path="url(#${id}-lit)"><image href="${moon}" xlink:href="${moon}" x="0" y="0" width="100" height="100"/></g></g><circle cx="50" cy="50" r="43" fill="none" stroke="#d8e4ee" stroke-width=".25" stroke-opacity="${(.04+.05*shine).toFixed(3)}"/></svg>`;
 }
 function moonLabel(ts){const p=lunar(ts);if(!p)return '';const names=['Trăng mới','Lưỡi liềm đầu tháng','Thượng huyền','Trăng khuyết đầu tháng','Trăng tròn','Trăng khuyết cuối tháng','Hạ huyền','Lưỡi liềm cuối tháng'];return names[Math.round(p.phase*8)%8]+' · sáng '+Math.round(p.fraction*100)+'%';}

 function icon(code,day=true,wind=0,ts=Math.floor(Date.now()/1000),cover=null){
  const kind=condition(code),id='mw-art-'+(++iconId),veiled=kind==='clear'&&(code===1||number(cover)&&cover>=18),hasBody=kind==='clear'||kind==='partly';let art='';
  if(day&&hasBody)art+=`<img class="mw-sun-photo" src="${sun}" alt="" draggable="false">`;
  if(!day&&hasBody)art+=`<span class="mw-night-stars"><i></i><i></i><i></i></span>`+moonArt(id,ts);
  if(kind==='fog')art+=`<img class="mw-mist mw-mist-back" src="${cloud}" alt="" draggable="false"><img class="mw-mist" src="${cloud}" alt="" draggable="false">`;
  else if(kind!=='clear'||veiled)art+=`<img class="mw-cloud mw-cloud-back" src="${cloud}" alt="" draggable="false"><img class="mw-cloud" src="${cloud}" alt="" draggable="false">`;
  if(kind==='rain'||kind==='storm'){
   const heavy=[55,65,82,97,99].includes(code),count=heavy?13:8;art+='<svg class="mw-rain" viewBox="0 0 100 100" aria-hidden="true" style="z-index:1">';
   for(let i=0;i<count;i++){const x=16+(i*19)%72,y=66+(i*11)%24,length=heavy?10:6;art+=`<g class="mw-rain-drop" style="animation-delay:${(-i*.16).toFixed(2)}s"><path d="M${x} ${y}l-3 ${length}" fill="none" stroke="#d2eaf7" stroke-width="${i%3===0?1.2:.7}" stroke-opacity="${i%2?.7:.45}" stroke-linecap="round"/></g>`;}art+='</svg>';
  }
  if(kind==='storm')art+='<svg viewBox="0 0 100 100" aria-hidden="true" style="z-index:3"><g class="mw-bolt mw-lightning-photo" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M59 45L51 57L55 62L47 73L50 78L42 94M54 62L64 69L65 75M50 78L37 83L34 89" stroke="#d1ecff" stroke-width="2.2"/><path d="M59 45L51 57L55 62L47 73L50 78L42 94" stroke="#fff" stroke-width=".9"/></g></svg>';
  if(kind==='snow'){
   art+='<svg viewBox="0 0 100 100" aria-hidden="true" style="z-index:1">';for(let i=0;i<7;i++){const x=18+(i*23)%70,y=73+(i*13)%18;art+=`<g class="mw-snowflake" style="animation-delay:${(-i*.37).toFixed(2)}s" stroke="#f4fbff" stroke-width=".8" stroke-linecap="round">`;for(let j=0;j<3;j++)art+=`<path d="M${x-2.5} ${y}H${x+2.5}" transform="rotate(${j*60} ${x} ${y})"/>`;art+='</g>';}art+='</svg>';
  }
  if([56,57,66,67,96,99].includes(code))art+=`<svg class="mw-hail" viewBox="0 0 100 100" aria-hidden="true" style="z-index:3"><defs><radialGradient id="${id}-ice" cx="25%" cy="20%"><stop stop-color="#fff"/><stop offset="1" stop-color="#a8c2d3"/></radialGradient></defs><g fill="url(#${id}-ice)"><ellipse class="mw-hail-stone" cx="24" cy="79" rx="1.8" ry="2.4"/><ellipse class="mw-hail-stone" cx="55" cy="87" rx="2.2" ry="2"/><ellipse class="mw-hail-stone" cx="76" cy="77" rx="1.5" ry="2"/></g></svg>`;
  if(wind>=20)art+='<svg class="mw-wind" viewBox="0 0 100 100" aria-hidden="true" style="z-index:3"><g fill="none" stroke="#d7e9ed" stroke-opacity=".5" stroke-width=".8" stroke-linecap="round"><path class="mw-wind-streak" d="M4 70C27 66 51 75 93 67"/><path class="mw-wind-streak" d="M13 83C39 78 65 87 98 79"/></g></svg>';
  const intensity=[55,65,75,82,86,97,99].includes(code)?' mw-heavy':[51,53,56].includes(code)?' mw-drizzle':'';
  return `<span class="mw-icon mw-${kind} mw-${day?'day':'night'}${veiled?' mw-thin-cloud':''}${intensity}" aria-hidden="true">${art}</span>`;
 }
 function text(id,value){const el=$(id);if(el)el.textContent=value;}
 function displayPlaceName(p){return p.level==='city'&&!/^(?:thành phố|tp\.?)\s/i.test(p.name)?'Thành phố '+p.name:p.name;}
 function heroTemperature(value){const el=$('mwTemperature');if(!el)return;el.textContent=number(value)?round(value):'--';const unit=document.createElement('span');unit.className='mw-temperature-unit';unit.textContent='°C';el.appendChild(unit);}
 function putIcon(el,code,day,wind=0,ts=Math.floor(Date.now()/1000),cover=null){if(!el)return;const state=[code,day,wind>=20,Math.floor(ts/900),place.latitude,place.longitude,cover===null?'':cover>=18].join('-');if(el.dataset.iconState!==state){el.innerHTML=icon(code,day,wind,ts,cover);el.dataset.iconState=state;}}
 function fmt(ts,options){if(!number(ts))return '—';try{return new Intl.DateTimeFormat('vi-VN',{timeZone:data&&data.timezone||'Asia/Ho_Chi_Minh',...options}).format(new Date(ts*1000));}catch(_){return '—';}}
 const hour=ts=>fmt(ts,{hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
 function currentDay(){return !data||data.current.is_day!==0;}
 function metric(label,value,note){const el=document.createElement('div');el.className='mw-metric';const a=document.createElement('div');a.className='mw-metric-label';a.textContent=label;const b=document.createElement('div');b.className='mw-metric-value';b.textContent=value;const c=document.createElement('div');c.className='mw-metric-note';c.textContent=note||'';el.appendChild(a);el.appendChild(b);el.appendChild(c);return el;}
 function viewportHeight(){return Math.min(window.innerHeight||900,window.visualViewport&&window.visualViewport.height||900);}
 function hoursPerPage(){return (dialog.clientWidth||window.innerWidth||820)<560?3:6;}
 function daysPerPage(){return viewportHeight()<=680?2:4;}
 function placesPerPage(){return viewportHeight()<=680?2:4;}
 function pager(prefix,index,count,size){
  const total=Math.max(1,Math.ceil(count/size));index=clamp(index,0,total-1);
  $(prefix+'Prev').disabled=index===0;$(prefix+'Next').disabled=index>=total-1;text(prefix+'Page',(index+1)+' / '+total);return index;
 }
 function setTab(name,focus=false){
  if(!['overview','hourly','daily','places'].includes(name))return;activeTab=name;
  for(const tab of dialog.querySelectorAll('[data-mw-tab]')){const selected=tab.getAttribute('data-mw-tab')===name;tab.setAttribute('aria-selected',String(selected));tab.setAttribute('tabindex',selected?'0':'-1');const panel=$(tab.getAttribute('aria-controls'));if(panel)panel.hidden=!selected;if(selected&&focus)tab.focus();}
  if(name==='places'&&!foundPlaces.length&&!placeStatus){foundPlaces=localPlaces('',filter?filter.value:'');placePage=0;}
  render();
 }
 function renderPlaces(){
  const list=$('mwPlaceResults');list.textContent='';const size=placesPerPage();placePage=pager('mwPlace',placePage,foundPlaces.length,size);$('mwPlacesPager').hidden=foundPlaces.length<=size;
  if(!foundPlaces.length){list.textContent=placeStatus||'Tìm tỉnh, thành phố hoặc dùng vị trí hiện tại.';return;}
  for(const p of foundPlaces.slice(placePage*size,(placePage+1)*size)){const b=document.createElement('button');b.type='button';b.className='mw-place-result';const name=document.createElement('span');name.textContent=displayPlaceName(p);const area=document.createElement('small');area.textContent=p.level==='province'?'Điểm dự báo: '+(p.referenceName||p.name):[p.level==='city'?'Khu vực đô thị':'',p.admin1&&p.admin1!==p.name?p.admin1:'',p.country].filter(Boolean).join(', ');b.appendChild(name);b.appendChild(area);b.title=[p.name,area.textContent].filter(Boolean).join(', ');b.addEventListener('click',()=>choose(p));list.appendChild(b);}
 }
 function render(){
  const c=data&&data.current,code=c?c.weather_code:3,day=currentDay(),stale=data&&Date.now()-fetchedAt>3*60*60*1000;
  const iconTime=c?c.time:Math.floor(Date.now()/1000);putIcon($('medplusWeatherIcon'),code,day,c?c.wind_speed_10m:0,iconTime,c?c.cloud_cover:null);text('medplusWeatherTemperature',c&&!stale?round(c.temperature_2m)+'°C':'--°C');text('medplusWeatherPlace',place.name.replace(/^(phường|xã|thị trấn|tỉnh|thành phố|tp\.?)\s+/i,''));$('medplusWeatherPlace').title=[place.name,place.admin1].filter(Boolean).join(', ');
  button.setAttribute('aria-label','Thời tiết '+place.name+(stale?', dữ liệu đã lưu':c?', '+round(c.temperature_2m)+' độ C, '+description(code):', đang chờ dữ liệu')+'. Bấm xem chi tiết.');button.title=button.getAttribute('aria-label');
  const fullPlaceName=displayPlaceName(place);text('mwTitle',fullPlaceName);text('mwCompactTitle',fullPlaceName+(c?' · '+round(c.temperature_2m)+'°C':''));$('mwTitle').title=fullPlaceName;text('mwChosenPlace','Đang xem: '+[fullPlaceName,place.admin1&&place.admin1!==place.name?place.admin1:''].filter(Boolean).join(', '));putIcon($('mwHeroIcon'),code,day,c?c.wind_speed_10m:0,iconTime,c?c.cloud_cover:null);text('mwMoonPhase',c&&!day?moonLabel(iconTime):'');heroTemperature(c?c.temperature_2m:null);text('mwDescription',c?description(code):loading?'Đang tải thời tiết…':'Chưa có dữ liệu');
  const d=data&&data.daily||{},h=data&&data.hourly||{},stamp=c&&c.time;
  text('mwLocalDate',stamp?fmt(stamp,{weekday:'long',day:'2-digit',month:'2-digit'}):'');text('mwLocalTime',stamp?hour(stamp):'');
  text('mwMinMax',c?'Cao '+round(d.temperature_2m_max&&d.temperature_2m_max[0])+'°C · Thấp '+round(d.temperature_2m_min&&d.temperature_2m_min[0])+'°C':'');
  const kind=condition(code),sky=kind==='storm'?'storm':!day?'night':kind==='rain'?'rain':kind==='fog'?'fog':kind==='snow'?'snow':kind==='cloudy'?'cloudy':kind==='partly'||code===1?'partly':'day';dialog.setAttribute('data-sky',sky);dialog.setAttribute('data-weather',kind);dialog.setAttribute('data-day',String(day));
  const rise=d.sunrise&&d.sunrise[0],set=d.sunset&&d.sunset[0],progress=number(stamp)&&number(rise)&&number(set)&&set>rise?clamp((stamp-rise)/(set-rise),0,1):.5;
  const dot=$('mwArcDot');dot.setAttribute('cx',170*(1-progress)*(1-progress)+2*390*(1-progress)*progress+625*progress*progress);dot.setAttribute('cy',140*(1-progress)*(1-progress)-140*(1-progress)*progress+140*progress*progress);dot.setAttribute('opacity',c&&day?'1':'0');
  const status=demo?'Dữ liệu minh họa để xem hiệu ứng':error&&!loading?error:locationNotice||(loading?'Đang cập nhật thời tiết…':place.level==='province'?'Điểm dự báo đại diện: '+(place.referenceName||place.name):'');text('mwStatus',status);$('mwStatus').setAttribute('data-error',error&&!loading?'true':'false');
  text('mwUpdated',fetchedAt?(error?'Đã lưu · ':'Cập nhật ')+new Intl.DateTimeFormat('vi-VN',{hour:'2-digit',minute:'2-digit',day:'2-digit',month:'2-digit',hourCycle:'h23'}).format(new Date(fetchedAt)):'Chưa có dữ liệu mới');$('mwRefresh').disabled=loading;
  if(!opened)return;
  const times=Array.isArray(h.time)?h.time:[],near=c?Math.max(0,times.findIndex(t=>t>=c.time-1800)):0;
  const metrics=$('mwMetrics');metrics.textContent='';
  if(c){
   const humidity=number(c.relative_humidity_2m)?round(c.relative_humidity_2m)+'%':'—',wind=number(c.wind_speed_10m)?round(c.wind_speed_10m)+' km/h':'—',windDir=number(c.wind_direction_10m)?['Bắc','Đông Bắc','Đông','Đông Nam','Nam','Tây Nam','Tây','Tây Bắc'][Math.round(c.wind_direction_10m/45)%8]:'';
   const probability=h.precipitation_probability&&h.precipitation_probability[near];
   for(const m of [['Cảm nhận',round(c.apparent_temperature)+'°C','Nhiệt độ cảm nhận'],['Độ ẩm',humidity,'Độ ẩm tương đối'],['Mây che phủ',number(c.cloud_cover)?round(c.cloud_cover)+'%':'—','Tỉ lệ bầu trời có mây'],['Khả năng mưa',number(probability)?round(probability)+'%':'—','Trong giờ tới'],['Gió',wind,windDir],['Áp suất',number(c.pressure_msl)?round(c.pressure_msl)+' hPa':'—','Quy về mực nước biển']])metrics.appendChild(metric(...m));
  }
  const uv=d.uv_index_max&&d.uv_index_max[0];text('mwSunTimes',c?'Bình minh '+hour(rise)+' · Hoàng hôn '+hour(set)+(number(uv)?' · UV cao nhất '+new Intl.NumberFormat('vi-VN',{maximumFractionDigits:1}).format(uv):''):'Chưa có số liệu chi tiết.');
  const points=c?[{label:'Bây giờ',temp:c.temperature_2m,code:c.weather_code,day,ts:c.time,prob:h.precipitation_probability&&h.precipitation_probability[near]}]:[];
  for(let i=0;i<times.length&&points.length<24;i++)if(c&&times[i]>c.time)points.push({label:hour(times[i]),temp:h.temperature_2m&&h.temperature_2m[i],code:h.weather_code&&h.weather_code[i],day:!(h.is_day&&h.is_day[i]===0),ts:times[i],prob:h.precipitation_probability&&h.precipitation_probability[i]});
  const hourly=$('mwHourly');hourly.textContent='';const hourSize=hoursPerPage();hourPage=pager('mwHour',hourPage,points.length,hourSize);const shown=points.slice(hourPage*hourSize,(hourPage+1)*hourSize);text('mwHourRange',shown.length?shown[0].label+' – '+shown[shown.length-1].label:'');
  for(const p of shown){const card=document.createElement('div');card.className='mw-hour';const a=document.createElement('span');a.textContent=p.label;card.appendChild(a);const image=document.createElement('span');image.innerHTML=icon(p.code,p.day,0,p.ts);if(image.firstElementChild)card.appendChild(image.firstElementChild);const temp=document.createElement('span');temp.className='mw-hour-temp';temp.textContent=round(p.temp)+'°C';const rain=document.createElement('span');rain.className='mw-hour-rain';rain.textContent=number(p.prob)?round(p.prob)+'%':'';rain.title='Khả năng mưa';card.appendChild(temp);card.appendChild(rain);hourly.appendChild(card);}
  if(!points.length)hourly.textContent='Chưa có dự báo theo giờ.';
  const daily=$('mwDaily');daily.textContent='';const days=Array.isArray(d.time)?d.time:[],mins=d.temperature_2m_min||[],maxs=d.temperature_2m_max||[],all=[...mins,...maxs].filter(number),low=all.length?Math.min(...all):0,range=all.length?Math.max(1,Math.max(...all)-low):1,daySize=daysPerPage();dayPage=pager('mwDay',dayPage,Math.min(7,days.length),daySize);
  for(let i=dayPage*daySize;i<Math.min(7,days.length,(dayPage+1)*daySize);i++){const row=document.createElement('div');row.className='mw-day';const name=document.createElement('span');name.textContent=i===0?'Hôm nay':fmt(days[i],{weekday:'long'});row.appendChild(name);const image=document.createElement('span');image.innerHTML=icon(d.weather_code&&d.weather_code[i],true);if(image.firstElementChild)row.appendChild(image.firstElementChild);const lo=document.createElement('span');lo.className='mw-day-min';lo.textContent=round(mins[i])+'°C';row.appendChild(lo);const track=document.createElement('span');track.className='mw-day-track';const bar=document.createElement('span');bar.className='mw-day-range';bar.style.left=(number(mins[i])?clamp((mins[i]-low)/range*100):0)+'%';bar.style.width=(number(mins[i])&&number(maxs[i])?Math.max(3,clamp((maxs[i]-mins[i])/range*100)):0)+'%';track.appendChild(bar);row.appendChild(track);const hi=document.createElement('span');hi.className='mw-day-max';hi.textContent=round(maxs[i])+'°C';row.appendChild(hi);daily.appendChild(row);}
  if(!days.length)daily.textContent='Chưa có dự báo các ngày tới.';renderPlaces();
 }
 function endpoint(p){const url=new URL('https://api.open-meteo.com/v1/forecast');const q={latitude:p.latitude,longitude:p.longitude,current:'temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,cloud_cover,pressure_msl,wind_speed_10m,wind_direction_10m',hourly:'temperature_2m,precipitation_probability,weather_code,is_day',daily:'weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,precipitation_probability_max,uv_index_max',timezone:'auto',forecast_days:7,timeformat:'unixtime',temperature_unit:'celsius',wind_speed_unit:'kmh',precipitation_unit:'mm'};for(const k of Object.keys(q))url.searchParams.set(k,String(q[k]));return url.href;}
 function schedule(){clearTimeout(refreshTimer);if(document.hidden)return;refreshTimer=setTimeout(()=>{if(nav.classList.contains('mw-desktop'))refresh(false);else schedule();},TTL);}
 async function refresh(force=false){
  if(loading&&!force)return;if(demo&&!force)return;const cache=read(KEYS.cache);
  if(!force&&cache&&number(cache.at)&&cache.key===key(place)&&valid(cache.data)&&Date.now()-cache.at<TTL){data=cache.data;fetchedAt=cache.at;error='';render();schedule();return;}
  if(!data&&cache&&number(cache.at)&&cache.key===key(place)&&valid(cache.data)){data=cache.data;fetchedAt=cache.at;}
  const seq=++sequence;if(forecastAbort)forecastAbort.abort();forecastAbort=typeof AbortController!=='undefined'?new AbortController():null;const controller=forecastAbort;
  const timeout=setTimeout(()=>{if(controller)controller.abort();},14000);loading=true;demo=false;error='';render();
  try{const res=await fetch(endpoint(place),{signal:controller?controller.signal:undefined});if(!res.ok)throw new Error('weather');const result=await res.json();if(seq!==sequence)return;if(!valid(result))throw new Error('weather');data=result;fetchedAt=Date.now();save(KEYS.cache,{key:key(place),at:fetchedAt,data});}
  catch(_){if(seq===sequence)error=data?'Chưa cập nhật được. Đang hiển thị dữ liệu đã lưu.':'Chưa lấy được thời tiết. Kiểm tra kết nối rồi bấm Cập nhật.';}
  finally{clearTimeout(timeout);if(seq===sequence){loading=false;render();schedule();}}
 }
 function open(){
  if(opened)return;try{if(typeof window.toggleNavbarSearch==='function')window.toggleNavbarSearch(false,'all');}catch(_){}
  previousFocus=document.activeElement;opened=true;overlay.hidden=false;document.body.classList.add('kd-weather-modal-open');render();$('mwClose').focus();if(!data||Date.now()-fetchedAt>=TTL)refresh(false);
 }
 function close(){if(!opened)return;opened=false;overlay.hidden=true;document.body.classList.remove('kd-weather-modal-open');if(previousFocus&&typeof previousFocus.focus==='function')previousFocus.focus();}
 async function choose(p,note=''){if(!validPlace(p))return;locationNotice=note;if(locationAbort){locationAbort.abort();locationAbort=null;}hourPage=0;dayPage=0;placePage=0;foundPlaces=[];placeStatus='';locationRequest++;searchSequence++;clearTimeout(searchTimer);$('mwLocate').disabled=false;place={name:p.name,admin1:p.admin1||'',provinceCode:p.provinceCode||'',wardCode:p.wardCode||'',latitude:p.latitude,longitude:p.longitude,country:p.country||'',source:p.source||'manual',named:p.named!==false,accuracy:number(p.accuracy)?p.accuracy:null,boundary:!!p.boundary,level:p.level||(p.wardCode?'ward':'place'),category:p.category||'',referenceName:p.referenceName||''};save(KEYS.place,place);data=null;fetchedAt=0;error='';$('mwPlaceResults').textContent='';$('mwPlaceQuery').value='';setTab('overview');await refresh(true);}
 const vn=window.MedplusVNPlaces||{provinces:[],wards:[]},provinceNames=new Map(vn.provinces);
 const plain=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[đĐ]/g,'d').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
 const vnWards=vn.wards.map(r=>({wardCode:r[0],name:r[1],provinceCode:r[2],admin1:provinceNames.get(r[2])||'',latitude:r[3],longitude:r[4],country:'Việt Nam',level:'ward',search:plain(r[1]+' '+(provinceNames.get(r[2])||'')+' '+r[0])}));
 const vnProvinces=(vn.provincePlaces||[]).filter(validPlace).map(p=>({...p,search:plain(p.name+' '+p.provinceCode)}));
 const vnCities=(vn.cityPlaces||[]).filter(validPlace).map(p=>({...p,search:plain(p.name+' '+p.admin1+' thanh pho tp')}));
 function localPlaces(query,province=''){
  const q=plain(query),clean=q.replace(/^(?:phuong|xa|thi tran|tinh|thanh pho|tp)\s+/,'').replace(/\s+(?:tinh|thanh pho|tp)\s+/g,' '),variants=[q,clean],preferred=place.provinceCode||'08';
  const wardIntent=/^(?:phuong|xa|thi tran)\s/.test(q),provinceIntent=/^tinh\s/.test(q),cityIntent=/^(?:thanh pho|tp)\s/.test(q),allowed=p=>!province||p.provinceCode===province;
  const matches=p=>variants.some(v=>v.split(' ').every(t=>p.search.includes(t)));
  const provinces=wardIntent?[]:vnProvinces.filter(p=>allowed(p)&&matches(p)&&(!cityIntent||p.category==='city'));
  const cities=wardIntent||provinceIntent||!q&&!province?[]:vnCities.filter(p=>allowed(p)&&matches(p));
  const wards=provinceIntent||cityIntent||q.length<2&&!province?[]:vnWards.filter(p=>allowed(p)&&matches(p));
  return [...provinces,...cities,...wards].map(p=>({p,score:(p.level==='province'?500:p.level==='city'?300:0)+(plain(p.name).replace(/^(?:tinh|thanh pho)\s+/,'')===clean?100:0)+(p.provinceCode===preferred?10:0)+(q===p.wardCode?1000:0)})).sort((a,b)=>b.score-a.score||a.p.name.localeCompare(b.p.name,'vi')).map(x=>x.p);
 }
 const filter=$('mwProvinceFilter');if(filter){for(const [code,name]of vn.provinces){const option=document.createElement('option');option.value=code;option.textContent=name;filter.appendChild(option);}filter.addEventListener('change',()=>findPlaces());}
 async function findPlaces(){
  const q=$('mwPlaceQuery').value.trim(),seq=++searchSequence,province=filter?filter.value:'';placePage=0;foundPlaces=[];
  const matches=localPlaces(q,province);
  if(matches.length){foundPlaces=matches;placeStatus='';renderPlaces();return;}
  if(q.length<2&&!province){placeStatus='Chọn tỉnh/thành phố hoặc nhập tên địa điểm.';renderPlaces();return;}
  if(province){placeStatus='Không tìm thấy địa điểm phù hợp trong tỉnh/thành đã chọn.';renderPlaces();return;}
  placeStatus='Đang tìm địa điểm…';renderPlaces();const url=new URL('https://geocoding-api.open-meteo.com/v1/search');url.searchParams.set('name',q.replace(/^(?:thành phố|tp\.?)\s+/i,''));url.searchParams.set('count','6');url.searchParams.set('language','vi');
  const controller=typeof AbortController!=='undefined'?new AbortController():null,timer=setTimeout(()=>{if(controller)controller.abort();},12000);
  try{const res=await fetch(url.href,{signal:controller?controller.signal:undefined});if(!res.ok)throw new Error('place');const payload=await res.json();if(seq!==searchSequence)return;foundPlaces=(payload.results||[]).filter(validPlace).map(p=>({...p,level:p.feature_code==='ADM1'?'province':String(p.feature_code||'').startsWith('PPL')?'city':'place',referenceName:p.feature_code==='ADM1'?p.name:''})).sort((a,b)=>(b.country_code==='VN')-(a.country_code==='VN'));placeStatus=foundPlaces.length?'':'Không tìm thấy địa điểm phù hợp.';renderPlaces();}
  catch(_){if(seq===searchSequence){placeStatus='Chưa tìm được địa điểm. Vui lòng thử lại.';renderPlaces();}}
  finally{clearTimeout(timer);}
 }

 function namedPosition(payload,latitude,longitude,accuracy){
  const clean=value=>typeof value==='string'?value.trim().slice(0,140):'',areaName=value=>plain(value).replace(/^(tinh|thanh pho|tp|phuong|xa|thi tran|province|ward|commune)\s+|\s+(province|ward|commune)$/g,'');
  const country=clean(payload.countryName),countryCode=clean(payload.countryCode),admin1=clean(payload.principalSubdivision),administrative=payload.localityInfo&&Array.isArray(payload.localityInfo.administrative)?payload.localityInfo.administrative:[];
  const province=countryCode==='VN'?vn.provinces.find(p=>areaName(p[1])===areaName(admin1)):null;
  const names=[...administrative].reverse().filter(p=>number(p.adminLevel)&&p.adminLevel>=6).map(p=>clean(p.name)).filter(Boolean);
  const locality=clean(payload.locality),city=clean(payload.city);if(locality)names.push(locality);
  /* Match actual boundary names from the response. Never assign a ward using its nearest centroid. */
  for(const name of names){
   const matches=countryCode==='VN'?vnWards.filter(p=>(!province||p.provinceCode===province[0])&&areaName(p.name)===areaName(name)):[];
   if(matches.length===1){const p=matches[0];return {name:/^(phường|xã|thị trấn)\s/i.test(name)?name:p.name,admin1:p.admin1,provinceCode:p.provinceCode,wardCode:p.wardCode,country:'Việt Nam',latitude,longitude,accuracy,source:'gps',named:true};}
  }
  const explicit=names.find(name=>/^(phường|xã|thị trấn)\s/i.test(name));
  const name=explicit||locality||city||admin1||country;
  if(!name)throw new Error('no-locality');
  return {name,admin1:province?province[1]:admin1,country:countryCode==='VN'?'Việt Nam':country,provinceCode:province?province[0]:'',latitude,longitude,accuracy,source:'gps',named:true};
 }
 async function localPosition(coords){
  const boundaries=window.MedplusVNBoundaries;if(!boundaries)return null;
  const result=await boundaries.lookup(coords.latitude,coords.longitude);
  if(result&&result.ambiguous)throw new Error('boundary-ambiguous');if(!result)return null;
  return {...result,latitude:Math.round(coords.latitude*100000)/100000,longitude:Math.round(coords.longitude*100000)/100000,accuracy:number(coords.accuracy)?Math.round(coords.accuracy):null};
 }
 async function resolveCurrentPosition(coords,request){
  let local=null;try{local=await localPosition(coords);}catch(e){if(e&&e.message==='boundary-ambiguous')throw e;}
  if(request!==locationRequest)return null;if(local)return local;
  return reverseCurrentPosition(coords,request);
 }
 async function repairSavedPosition(){
  if(!repairPosition)return;const old=repairPosition;repairPosition=null;const request=++locationRequest;
  locationNotice='Đang xác định tên địa danh đã lưu…';render();
  try{const resolved=await localPosition(old);if(request!==locationRequest)return;if(resolved){await choose(resolved);return;}}
  catch(_){if(request!==locationRequest)return;}
  if(request!==locationRequest)return;place={...old,name:'Chọn địa điểm',source:'gps',named:false};save(KEYS.place,place);
  locationNotice='Chưa xác định được tên địa danh đã lưu. Hãy dùng vị trí hiện tại hoặc chọn xã/phường.';render();
 }
 async function reverseCurrentPosition(coords,request){
  const latitude=coords.latitude,longitude=coords.longitude;
  /* Free client endpoint: only called from a fresh, explicitly authorized GPS callback.
     Do not call with saved/manual coordinates or run automated live tests against it. */
  const url=new URL('https://api.bigdatacloud.net/data/reverse-geocode-client');url.searchParams.set('latitude',String(latitude));url.searchParams.set('longitude',String(longitude));url.searchParams.set('localityLanguage','vi');
  const controller=typeof AbortController!=='undefined'?new AbortController():null;locationAbort=controller;
  const timer=setTimeout(()=>{if(controller)controller.abort();},10000);
  try{const response=await fetch(url.href,{signal:controller?controller.signal:undefined,credentials:'omit',referrerPolicy:'strict-origin-when-cross-origin'});if(!response.ok)throw new Error('reverse');const result=await response.json();if(request!==locationRequest)return null;
   if(result.lookupSource&&/ip/i.test(result.lookupSource))throw new Error('not-gps');
   if(number(result.latitude)&&Math.abs(result.latitude-latitude)>.05||number(result.longitude)&&Math.abs(result.longitude-longitude)>.05)throw new Error('different-position');
   return namedPosition(result,Math.round(latitude*100000)/100000,Math.round(longitude*100000)/100000,number(coords.accuracy)?Math.round(coords.accuracy):null);
  }finally{clearTimeout(timer);if(locationAbort===controller)locationAbort=null;}
 }
 function locate(){
  if(!navigator.geolocation){locationNotice='Trình duyệt chưa hỗ trợ lấy vị trí. Bạn có thể tìm tên địa điểm.';render();return;}
  const request=++locationRequest;if(locationAbort)locationAbort.abort();locationNotice='Đang chờ bạn cho phép dùng vị trí…';$('mwLocate').disabled=true;render();
  navigator.geolocation.getCurrentPosition(async pos=>{
   if(request!==locationRequest)return;
   if(!number(pos.coords.latitude)||!number(pos.coords.longitude)||Math.abs(pos.coords.latitude)>90||Math.abs(pos.coords.longitude)>180){$('mwLocate').disabled=false;locationNotice='Tọa độ chưa hợp lệ. Vui lòng thử lại.';render();return;}
   locationNotice='Đang xác định tên địa danh…';render();let selected,note='';
   try{selected=await resolveCurrentPosition(pos.coords,request);}
   catch(_){if(request!==locationRequest)return;$('mwLocate').disabled=false;locationNotice='Chưa xác định được tên địa danh. Đang giữ địa điểm đã chọn; bạn có thể thử lại hoặc tìm xã/phường.';render();return;}
   if(request!==locationRequest||!selected)return;
   await choose(selected,note);
  },err=>{if(request!==locationRequest)return;$('mwLocate').disabled=false;locationNotice=err&&err.code===1?'Bạn chưa cho phép vị trí. Hãy cấp quyền hoặc chọn địa điểm.':'Chưa lấy được vị trí. Vui lòng thử lại hoặc tìm địa điểm.';render();},{enableHighAccuracy:true,timeout:15000,maximumAge:0});
 }

 function visibility(){nav.classList.toggle('mw-paused',document.hidden);if(nav.classList.contains('mw-desktop')){if(!started){started=true;render();refresh(false);}else if(!document.hidden&&Date.now()-fetchedAt>=TTL&&!demo)refresh(false);}else if(opened)close();}
 window.addEventListener('medplus-launch-intro-finished',()=>{if(nav.dataset.weatherRevealManaged!=='1')nav.classList.add('mw-logo-ready');});
 button.addEventListener('click',open);$('mwClose').addEventListener('click',close);overlay.addEventListener('click',e=>{if(e.target===overlay)close();});
 dialog.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close();return;}if(e.key==='Tab'){const f=Array.from(dialog.querySelectorAll('button,input,a,[tabindex]')).filter(e=>!e.disabled&&!e.hidden&&e.getClientRects().length&&getComputedStyle(e).display!=='none');if(!f.length)return;const first=f[0],last=f[f.length-1];if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}}});
 for(const tab of dialog.querySelectorAll('[data-mw-tab]')){
  tab.addEventListener('click',()=>setTab(tab.getAttribute('data-mw-tab')));
  tab.addEventListener('keydown',e=>{const order=['overview','hourly','daily','places'];let index=order.indexOf(activeTab);if(e.key==='ArrowRight')index=(index+1)%4;else if(e.key==='ArrowLeft')index=(index+3)%4;else if(e.key==='Home')index=0;else if(e.key==='End')index=3;else return;e.preventDefault();setTab(order[index],true);});
 }
 for(const [prefix,previous,next]of [['mwHour',()=>hourPage--,()=>hourPage++],['mwDay',()=>dayPage--,()=>dayPage++],['mwPlace',()=>placePage--,()=>placePage++]]){$(prefix+'Prev').addEventListener('click',()=>{previous();render();});$(prefix+'Next').addEventListener('click',()=>{next();render();});}
 window.addEventListener('resize',()=>{if(opened)render();},{passive:true});
 $('mwRefresh').addEventListener('click',()=>refresh(true));$('mwLocate').addEventListener('click',locate);$('mwPlaceForm').addEventListener('submit',e=>{e.preventDefault();clearTimeout(searchTimer);findPlaces();});$('mwPlaceQuery').addEventListener('input',()=>{clearTimeout(searchTimer);searchTimer=setTimeout(findPlaces,450);});
 document.addEventListener('visibilitychange',visibility);window.addEventListener('medplus-navbar-layout',visibility);window.addEventListener('pageshow',visibility);window.addEventListener('pagehide',()=>{clearTimeout(refreshTimer);clearTimeout(searchTimer);locationRequest++;if(locationAbort)locationAbort.abort();if(forecastAbort)forecastAbort.abort();close();});
 if(document.body.hasAttribute('data-kd-preview')){window.medplusWeatherLive=()=>{locationNotice='';place=DEFAULT;data=null;fetchedAt=0;return refresh(true);};window.medplusWeatherDemo=code=>{demo=true;if(forecastAbort)forecastAbort.abort();sequence++;loading=false;error='';locationNotice='';const now=Math.floor(Date.now()/1000),night=String(code).startsWith('night'),n=night?(String(code)==='night'?0:Number(String(code).slice(5))):code==='wind'?2:+code;place={...DEFAULT};data={timezone:'Asia/Ho_Chi_Minh',current:{time:now,temperature_2m:night?24:27,apparent_temperature:29,is_day:night?0:1,weather_code:n,relative_humidity_2m:78,wind_speed_10m:code==='wind'?28:8,wind_direction_10m:80,pressure_msl:1010},hourly:{time:Array.from({length:24},(_,i)=>now+i*3600),temperature_2m:Array.from({length:24},(_,i)=>26+Math.sin(i/4)*3),precipitation_probability:Array(24).fill(n>=51?70:10),weather_code:Array(24).fill(n),is_day:Array(24).fill(night?0:1)},daily:{time:Array.from({length:7},(_,i)=>now+i*86400),temperature_2m_min:[22,23,22,21,23,22,21],temperature_2m_max:[29,30,28,29,31,30,28],weather_code:[n,2,61,3,95,1,0],sunrise:Array(7).fill(now-4*3600),sunset:Array(7).fill(now+8*3600),uv_index_max:[5,6,5,4,6,7,5]}};fetchedAt=Date.now();render();};}
 setTab('overview');
 /* WEATHER_QA_HOOK */
 repairSavedPosition();
 visibility();
})();
