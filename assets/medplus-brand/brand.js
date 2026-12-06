(()=>{
  'use strict';
  const root=document.getElementById('medplusHerbalBrand'),nav=document.getElementById('medplusAppNav');
  const navSvg=document.getElementById('medplusHospitalNavLogo'),overlay=document.getElementById('medplusLaunchIntro');
  if(!root||!nav||!navSvg||root.dataset.khoaDuocBound)return;
  root.dataset.khoaDuocBound='1';nav.dataset.weatherRevealManaged='1';
  const body=document.body,wrap=root.parentElement,brandRegion=root.closest('#medplusNavBrandCluster')||wrap;
  let desktopMode='';
  const motion=window.matchMedia?window.matchMedia('(prefers-reduced-motion: reduce)'):null;
  const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
  const smooth=v=>{v=clamp(v);return v*v*(3-2*v);};
  const ease=v=>1-Math.pow(1-clamp(v),3);
  const lerp=(a,b,p)=>a+(b-a)*p;
  const set=(el,key,value)=>{if(el&&el.getAttribute(key)!==String(value))el.setAttribute(key,value);};
  const cssVar=(el,key,value)=>{if(el.style.getPropertyValue(key)!==value)el.style.setProperty(key,value);};
  
  const $=(id)=>document.getElementById(id);
  // The dark navbar reuses the approved vector outlines and fixed-star drawing plan.
  const cosmicData={"end":12.252069866462293,"first":1.6,"nodes":[[548,179,4.5],[537,131,5],[552,91,7],[591,56,10],[636,48,7],[680,75,11],[559,53,5],[591,22,12],[613,91,6],[649,89,4.5],[76,224,6],[55,190,5],[66,156,10],[38,220,8],[165.396216,244.93526400000002,4],[338,241,4.5],[555.375,234.25,5],[754,241,6]],"lines":[{"fromIndex":0,"toIndex":1,"from":[548,179],"to":[537,131],"curve":null,"d":"M548 179L537 131","start":1.6,"duration":0.44,"length":49.244289008980516,"width":2.8},{"fromIndex":1,"toIndex":2,"from":[537,131],"to":[552,91],"curve":null,"d":"M537 131L552 91","start":2.115,"duration":0.44,"length":42.720018726587654,"width":2.8},{"fromIndex":2,"toIndex":6,"from":[552,91],"to":[559,53],"curve":null,"d":"M552 91L559 53","start":2.6300000000000003,"duration":0.44,"length":38.63935817272331,"width":2.8},{"fromIndex":6,"toIndex":7,"from":[559,53],"to":[591,22],"curve":null,"d":"M559 53L591 22","start":3.1450000000000005,"duration":0.44,"length":44.553338819890925,"width":2.8},{"fromIndex":2,"toIndex":3,"from":[552,91],"to":[591,56],"curve":null,"d":"M552 91L591 56","start":3.7450000000000006,"duration":0.44,"length":52.4022900262956,"width":2.8},{"fromIndex":3,"toIndex":4,"from":[591,56],"to":[636,48],"curve":null,"d":"M591 56L636 48","start":4.260000000000001,"duration":0.44,"length":45.70557952810576,"width":2.8},{"fromIndex":4,"toIndex":5,"from":[636,48],"to":[680,75],"curve":null,"d":"M636 48L680 75","start":4.775,"duration":0.44,"length":51.62363799656122,"width":2.8},{"fromIndex":3,"toIndex":8,"from":[591,56],"to":[613,91],"curve":null,"d":"M591 56L613 91","start":5.375,"duration":0.44,"length":41.340053217188775,"width":2.8},{"fromIndex":8,"toIndex":9,"from":[613,91],"to":[649,89],"curve":null,"d":"M613 91L649 89","start":5.89,"duration":0.44,"length":36.05551275463989,"width":2.8},{"fromIndex":12,"toIndex":11,"from":[66,156],"to":[55,190],"curve":null,"d":"M66 156L55 190","start":6.55,"duration":0.44,"length":35.73513677041127,"width":2.8},{"fromIndex":11,"toIndex":10,"from":[55,190],"to":[76,224],"curve":null,"d":"M55 190L76 224","start":7.0649999999999995,"duration":0.44,"length":39.96248240537617,"width":2.8},{"fromIndex":10,"toIndex":13,"from":[76,224],"to":[38,220],"curve":null,"d":"M76 224L38 220","start":7.579999999999999,"duration":0.44,"length":38.2099463490856,"width":2.8},{"fromIndex":10,"toIndex":14,"from":[76,224],"to":[165.396216,244.93526400000002],"curve":[[76,224],[101.46000000000001,236.92],[132.1184,242.7644],[165.396216,244.935264]],"d":"M76 224C101.46000000000001 236.92 132.1184 242.7644 165.396216 244.935264","start":8.18,"duration":0.5602246393291528,"length":92.43706548931021,"width":3.2},{"fromIndex":14,"toIndex":15,"from":[165.396216,244.93526400000002],"to":[338,241],"curve":[[165.396216,244.935264],[219.6916,248.4772],[280.96,242.24],[338,241]],"d":"M165.396216 244.935264C219.6916 248.4772 280.96 242.24 338 241","start":8.815224639329152,"duration":1.046845227133141,"length":172.72946247696825,"width":3.2},{"fromIndex":15,"toIndex":16,"from":[338,241],"to":[555.375,234.25],"curve":[[338,241],[417,239],[487.75,235.5],[555.375,234.25]],"d":"M338 241C417 239 487.75 235.5 555.375 234.25","start":9.937069866462293,"duration":1.12,"length":217.48185676118393,"width":3.2},{"fromIndex":16,"toIndex":17,"from":[555.375,234.25],"to":[754,241],"curve":[[555.375,234.25],[623,233],[687.5,234],[754,241]],"d":"M555.375 234.25C623 233 687.5 234 754 241","start":11.132069866462293,"duration":1.12,"length":198.8700628091942,"width":3.2}]};
  const cosmicHref='assets/medplus-brand/nebula-dark.webp?v=20261028i1';
  const cosmicMode=()=>body.classList.contains('dark-mode')&&!body.classList.contains('medplus-nav-light-only');
  const cosmicColors={blue:'#8ecbff',white:'#ecfff8',warm:'#f5dda5'};
  function cosmicMake(tag,attrs={}){
    const el=document.createElementNS('http://www.w3.org/2000/svg',tag);
    for(const [key,value] of Object.entries(attrs))set(el,key,value);return el;
  }
  function createCosmicArt(svg,prefix){
    if(!svg)return null;
    // Give the compact navbar constellation clearer points and connections.
    const compact=prefix==='kd-nav-cosmic'||prefix==='kd-detail-cosmic';
    const starScale=compact?1.35:1,lineScale=compact?1.7:1;
    const defs=svg.querySelector('defs')||svg.insertBefore(cosmicMake('defs'),svg.firstChild);
    // The nebula fills the navbar height independently of the logo's aspect ratio.
    const backdrop=prefix==='kd-nav-cosmic'?cosmicMake('svg',{'class':'kd-navbar-nebula-backdrop',viewBox:'20 8 980 396',preserveAspectRatio:'none','aria-hidden':'true',focusable:'false'}):null;
    const cloudDefs=backdrop?cosmicMake('defs'):defs,cloudHeight=backdrop?396:243;
    for(const [name,color] of Object.entries(cosmicColors)){
      const gradient=cosmicMake('radialGradient',{id:prefix+'-'+name,cx:'.5',cy:'.5',r:'.5'});
      for(const [offset,fill,opacity] of [[0,'#ffffff',1],[.055,'#ffffff',1],[.11,color,.94],[.23,color,compact?.5:.38],[.48,color,compact?.15:.11],[1,color,0]])gradient.appendChild(cosmicMake('stop',{offset,'stop-color':fill,'stop-opacity':opacity}));
      defs.appendChild(gradient);
    }
    const fadeX=cosmicMake('linearGradient',{id:prefix+'-fade-x',gradientUnits:'userSpaceOnUse',x1:20,y1:0,x2:1000,y2:0});
    const fadeY=cosmicMake('linearGradient',{id:prefix+'-fade-y',gradientUnits:'userSpaceOnUse',x1:0,y1:8,x2:0,y2:8+cloudHeight});
    for(const gradient of [fadeX,fadeY])for(const [offset,opacity] of [[0,0],[backdrop&&gradient===fadeY?.19:.12,1],[backdrop&&gradient===fadeY?.81:.86,1],[1,0]])gradient.appendChild(cosmicMake('stop',{offset,'stop-color':'#ffffff','stop-opacity':opacity}));
    cloudDefs.appendChild(fadeX);cloudDefs.appendChild(fadeY);
    for(const axis of ['x','y']){
      const mask=cosmicMake('mask',{id:prefix+'-mask-'+axis,maskUnits:'userSpaceOnUse',x:20,y:8,width:980,height:cloudHeight});
      mask.appendChild(cosmicMake('rect',{x:20,y:8,width:980,height:cloudHeight,fill:'url(#'+prefix+'-fade-'+axis+')'}));cloudDefs.appendChild(mask);
    }
    const filter=cosmicMake('filter',{id:prefix+'-flow',x:'-10%',y:'-10%',width:'120%',height:'120%'});
    const turbulence=cosmicMake('feTurbulence',{type:'fractalNoise',baseFrequency:'.012 .018',numOctaves:2,seed:21,result:'flow'});
    filter.appendChild(turbulence);filter.appendChild(cosmicMake('feDisplacementMap',{in:'SourceGraphic',in2:'flow',scale:6,xChannelSelector:'R',yChannelSelector:'G'}));cloudDefs.appendChild(filter);
    let clusterField=null;
    if(backdrop){
      // Remove the photograph's dark field so clouds blend even beyond the navbar glass.
      const gas=cosmicMake('filter',{id:prefix+'-gas',x:0,y:0,width:'100%',height:'100%','color-interpolation-filters':'sRGB'});
      gas.appendChild(cosmicMake('feColorMatrix',{type:'matrix',values:'1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  .3 .85 .45 0 -.075'}));cloudDefs.appendChild(gas);
      const glow=cosmicMake('radialGradient',{id:prefix+'-cluster-glow',cx:'.5',cy:'.5',r:'.5'});
      for(const [offset,opacity] of [[0,1],[.28,.94],[.58,.62],[.82,.22],[1,0]])glow.appendChild(cosmicMake('stop',{offset,'stop-color':'#ffffff','stop-opacity':opacity}));
      cloudDefs.appendChild(glow);
      const fringe=cosmicMake('filter',{id:prefix+'-cluster-fringe',x:'-25%',y:'-25%',width:'150%',height:'150%'});
      fringe.appendChild(cosmicMake('feTurbulence',{type:'fractalNoise',baseFrequency:'.009 .016',numOctaves:2,seed:37,result:'wisps'}));
      fringe.appendChild(cosmicMake('feDisplacementMap',{in:'SourceGraphic',in2:'wisps',scale:54,xChannelSelector:'R',yChannelSelector:'G'}));
      fringe.appendChild(cosmicMake('feGaussianBlur',{stdDeviation:7}));cloudDefs.appendChild(fringe);
      const shape=cosmicMake('mask',{id:prefix+'-cluster-mask',maskUnits:'userSpaceOnUse',x:20,y:8,width:980,height:cloudHeight});
      const clusters=cosmicMake('g',{'class':'kd-nebula-clusters',filter:'url(#'+prefix+'-cluster-fringe)'});
      for(const [cx,cy,rx,ry,angle,opacity] of [[246,230,254,202,-16,.9],[572,155,255,226,21,1],[832,245,228,172,-12,.82]])clusters.appendChild(cosmicMake('ellipse',{cx,cy,rx,ry,transform:`rotate(${angle} ${cx} ${cy})`,fill:'url(#'+prefix+'-cluster-glow)',opacity}));
      shape.appendChild(clusters);cloudDefs.appendChild(shape);
      clusterField=cosmicMake('g',{mask:'url(#'+prefix+'-cluster-mask)'});
    }
    const group=cosmicMake('g',{'class':'kd-navbar-cosmic','data-kd-cosmic':'',opacity:1});
    const featherX=cosmicMake('g',{mask:'url(#'+prefix+'-mask-x)'}),featherY=cosmicMake('g',{mask:'url(#'+prefix+'-mask-y)'});
    const clouds=cosmicMake('g',{'class':'kd-navbar-nebula',filter:'url(#'+prefix+'-flow)'}),nebula=[];
    for(const [i,opacity] of [[0,.34],[1,.14]]){
      const image=cosmicMake('image',{href:cosmicHref,x:i?-90:-45,y:i?-74:-40,width:i?1180:1110,height:backdrop?(i?540:500):(i?400:330),preserveAspectRatio:'xMidYMid slice',opacity});if(backdrop)set(image,'filter','url(#'+prefix+'-gas)');clouds.appendChild(image);nebula.push(image);
    }
    if(clusterField){clusterField.appendChild(clouds);featherY.appendChild(clusterField);}
    else featherY.appendChild(clouds);
    featherX.appendChild(featherY);
    if(backdrop){backdrop.appendChild(cloudDefs);backdrop.appendChild(featherX);svg.parentElement.insertBefore(backdrop,svg);}
    else group.appendChild(featherX);
    const paths=cosmicData.lines.map((line,index)=>{
      const path=cosmicMake('path',{'data-kd-connection':index,d:line.d,fill:'none',stroke:cosmicColors.blue,'stroke-width':line.width*lineScale,'stroke-linecap':'round','stroke-linejoin':'round',opacity:0});group.appendChild(path);return path;
    });
    const stars=cosmicData.nodes.map(([x,y,r],index)=>{
      const color=index===7||index===13?'warm':index%3===0?'white':'blue';
      const star=cosmicMake('g',{'data-kd-star':index,transform:`translate(${x} ${y})`,opacity:0});
      star.appendChild(cosmicMake('circle',{r:r*1.7*starScale,fill:'url(#'+prefix+'-'+color+')'}));
      star.appendChild(cosmicMake('circle',{r:compact?Math.max(1.6,r*.22):Math.max(.75,r*.13),fill:'#ffffff'}));
      const flare=cosmicMake('circle',{r:r*1.7*1.35*starScale,fill:'url(#'+prefix+'-white)',opacity:0});star.appendChild(flare);group.appendChild(star);return {star,flare};
    });
    const pen=cosmicMake('g',{'data-kd-pen':'',opacity:0});
    pen.appendChild(cosmicMake('circle',{r:3.6*1.7*starScale,fill:'url(#'+prefix+'-white)'}));pen.appendChild(cosmicMake('circle',{r:compact?1.2:.75,fill:'#ffffff'}));group.appendChild(pen);
    svg.insertBefore(group,svg.querySelector('[data-kd-letter]'));
    return {group,paths,stars,pen,nebula,clouds,turbulence,prefix,backdrop,lineOpacity:compact?.94:.8};
  }
  function cosmicCurve(points,t){
    const a=1-t;return [0,1].map(k=>a*a*a*points[0][k]+3*a*a*t*points[1][k]+3*a*t*t*points[2][k]+t*t*t*points[3][k]);
  }
  function cosmicCurvePart(points,t){
    const mix=(a,b)=>a.map((v,k)=>v+(b[k]-v)*t);
    const a=mix(points[0],points[1]),b=mix(points[1],points[2]),c=mix(points[2],points[3]);
    const d=mix(a,b),e=mix(b,c);return [points[0],a,d,mix(d,e)];
  }
  function cosmicCurvePath(a){return `M${a[0].join(' ')}C${a[1].join(' ')} ${a[2].join(' ')} ${a[3].join(' ')}`;}
  let cosmicLastMode=null,cosmicCycle=-1,cosmicOrigin=0,cosmicPhase=0;
  function cosmicClock(t,animated){
    const mode=cosmicMode(),staticReady=!!(motion&&motion.matches)||body.classList.contains('perf-mode');
    const clock=animated?t:navClock,cycle=Math.floor(clock/48);
    if(mode!==cosmicLastMode||cycle!==cosmicCycle||clock<cosmicOrigin){
      cosmicOrigin=mode&&cosmicLastMode!==null&&cycle===cosmicCycle&&clock>=cosmicOrigin?clock:cycle*48;
      cosmicLastMode=mode;cosmicCycle=cycle;
    }
    cosmicPhase=staticReady?cosmicData.end+1:Math.max(0,clock-cosmicOrigin);
    return {mode,phase:cosmicPhase,animated:!staticReady};
  }
  function renderCosmic(art,t,animated,warp=true){
    if(!art)return;
    const drawTime=animated?t:cosmicData.end+1;
    let active=null;
    for(let i=0;i<cosmicData.lines.length;i++){
      const line=cosmicData.lines[i],p=clamp((drawTime-line.start)/line.duration),path=art.paths[i];
      set(path,'opacity',p>0?art.lineOpacity:0);
      if(p<=0||p>=1){set(path,'d',line.d);continue;}
      const point=line.curve?cosmicCurve(line.curve,p):line.from.map((v,k)=>v+(line.to[k]-v)*p);
      set(path,'d',line.curve?cosmicCurvePath(cosmicCurvePart(line.curve,p)):`M${line.from.join(' ')}L${point.join(' ')}`);active=point;
    }
    set(art.pen,'opacity',active?.82:0);if(active)set(art.pen,'transform',`translate(${active[0]} ${active[1]})`);
    const ready=animated?smooth((drawTime-cosmicData.end)/.7):1;
    for(let i=0;i<art.stars.length;i++){
      const appear=animated?ease((drawTime-.06-(i%6)*.055)/.42):1;
      const twinkle=animated?.68+.17*Math.sin(drawTime*(1.38+i%4*.27)+i*1.61)+.11*Math.sin(drawTime*(2.73+i%3*.43)+i*5.17):.88;
      const flash=animated?Math.pow(Math.sin(Math.PI*clamp((drawTime-cosmicData.end-.07-i*.035)/.8)),2)*.28:0;
      let arrival=0;if(animated)for(const line of cosmicData.lines)if(line.toIndex===i){const age=drawTime-line.start-line.duration;if(age>=0&&age<.48)arrival=Math.max(arrival,Math.sin(age/.48*Math.PI)*.26);}
      set(art.stars[i].star,'opacity',Math.min(1,appear*((1-ready)*.65+ready*twinkle+flash+arrival)));
      const glint=animated?ready*Math.pow(Math.max(0,Math.sin(drawTime*(.78+i%3*.11)+i*1.91)),14)*.22:0;
      set(art.stars[i].flare,'opacity',glint);
    }
    const time=animated?drawTime:0;
    set(art.nebula[0],'transform',`translate(${18*Math.sin(time*.13)} ${7*Math.cos(time*.11)})`);
    set(art.nebula[1],'transform',`translate(${-24*Math.sin(time*.08+1.7)} ${10*Math.cos(time*.09+.5)})`);
    set(art.clouds,'filter',animated&&warp?'url(#'+art.prefix+'-flow)':'none');
    set(art.turbulence,'baseFrequency',`${.012+.001*Math.sin(time*.07)} ${.018+.0015*Math.cos(time*.06)}`);
  }

  function bindArt(svg){
    return {svg,letters:Array.from(svg.querySelectorAll('[data-kd-letter]')).map(el=>({el,index:+el.getAttribute('data-kd-letter'),paths:Array.from(el.querySelectorAll('path')).map(path=>({path,length:+path.getAttribute('data-length')}))})),
      leaves:Array.from(svg.querySelectorAll('[data-kd-leaf]')).map(el=>({el,name:el.getAttribute('data-kd-leaf'),x:+el.getAttribute('data-anchor-x'),y:+el.getAttribute('data-anchor-y')})),
      pluses:Array.from(svg.querySelectorAll('[data-kd-plus]')).map(el=>({el,name:el.getAttribute('data-kd-plus'),x:+el.getAttribute('data-center-x'),y:+el.getAttribute('data-center-y')}))};
  }
  const navArt=bindArt(navSvg),introSvg=$('medplusHospitalIntroSvg'),introMark=$('medplusLaunchLogo');
  const introArt=introMark?bindArt(introMark):null;
  const detailSvg=$('medplusNavbarLogoDetail'),detailArt=detailSvg?bindArt(detailSvg):null;
  const navCosmic=createCosmicArt(navSvg,'kd-nav-cosmic'),detailCosmic=createCosmicArt(detailSvg,'kd-detail-cosmic'),introCosmic=createCosmicArt(introMark,'kd-intro-cosmic');
  const weather=$('medplusWeatherButton');let weatherRevealed=false;
  const constructionEnd=Math.max(3.62,...navArt.letters.map(letter=>.22+letter.index*.14+1.22),...navArt.pluses.map(plus=>(plus.name==='top'?2.8:3.0)+1.1))+.2;
  if(weather)set(weather,'aria-hidden','true');
  function showWeatherAfterLogo(t,animated){
    const staticReady=!!(motion&&motion.matches)||body.classList.contains('perf-mode');
    const requiredEnd=cosmicMode()?cosmicData.end+.2:constructionEnd;
    const readyClock=cosmicMode()?cosmicPhase:t;
    if(weatherRevealed||!introDone||animated&&readyClock<requiredEnd||!animated&&!staticReady)return;
    if(!animated)navClock=Math.max(navClock,(cosmicMode()?cosmicOrigin:0)+requiredEnd);
    weatherRevealed=true;if(weather)set(weather,'aria-hidden','false');nav.classList.add('mw-logo-ready');
    try{window.dispatchEvent(new CustomEvent('medplus-navbar-logo-ready'));}catch(_){}
  }
  function drawNav(t,animated){
    const phase=animated?t%48:t,fade=animated&&phase>47.45?1-smooth((phase-47.45)/.55):1;
    renderArt(navArt,phase,animated,true);set(navArt.svg,'opacity',fade);if(navCosmic.backdrop)set(navCosmic.backdrop,'opacity',fade);
    if(detailArt){renderArt(detailArt,phase,animated,true);set(detailArt.svg,'opacity',fade);}
    const cosmic=cosmicClock(t,animated);
    if(cosmic.mode){renderCosmic(navCosmic,cosmic.phase,cosmic.animated);if(detailCosmic)renderCosmic(detailCosmic,cosmic.phase,cosmic.animated);}
    showWeatherAfterLogo(t,animated);
  }
  // Rigid SVG turns preserve the original outlines at every logo size.
  const letterTurns={
    0:{x:144,y:159,entryNav:1.66,repeat:8.2,duration:1.14},
    4:{x:611,y:159,entryNav:2.74,repeat:15.4,duration:1.24}
  };
  function turnLetter(letter,t,animated,isNav){
    const plan=letterTurns[letter.index];
    if(!animated||!isNav||!plan){set(letter.el,'transform','translate(0 0)');return;}
    let age=t-plan.entryNav;
    if(t>=plan.repeat)age=(t-plan.repeat)%14.4;
    if(age<0||age>=plan.duration){set(letter.el,'transform','translate(0 0)');return;}
    const p=age/plan.duration;
    let angle=0,dx=0,dy=0;
    if(letter.index===0){
      // K makes one full airborne roll, then lands with a small rebound.
      const q=smooth(clamp((p-.08)/.72));
      angle=-360*q;dx=-5*Math.sin(Math.PI*q);dy=-34*Math.sin(Math.PI*q);
      if(p<.08){angle=6*Math.sin(p/.08*Math.PI);dy=2*Math.sin(p/.08*Math.PI);}
      if(p>.8){const settle=(p-.8)/.2;angle=-360-5*Math.sin(settle*Math.PI*2)*(1-settle);dy=3*Math.sin(settle*Math.PI)*(1-settle);}
    }else{
      // D rocks through unequal angles, rather than repeating K's full roll.
      const poses=[{t:0,a:0,y:0},{t:.22,a:-16,y:-5},{t:.51,a:21,y:-10},{t:.77,a:-8,y:-3},{t:1,a:0,y:0}];
      let i=1;while(i<poses.length-1&&p>poses[i].t)i++;
      const from=poses[i-1],to=poses[i],q=smooth((p-from.t)/(to.t-from.t));
      angle=lerp(from.a,to.a,q);dy=lerp(from.y,to.y,q);
    }
    set(letter.el,'transform',`translate(${plan.x+dx} ${plan.y+dy}) rotate(${angle}) translate(${-plan.x} ${-plan.y})`);
  }
  function foliageSway(leaf,t,animated){
    if(!animated||t<=3.9)return 0;
    const fade=smooth((t-3.9)/.8),phase=leaf.x*.017;
    const gust=.5+.5*Math.sin(t*1.03+phase),wave=Math.sin(t*2.35+phase);
    if(leaf.name==='top')return fade*(.5+.5*wave)*(5.5+6.5*gust);
    const amplitude={underline:.18,plant:6.8,left:9.5,bottom:9}[leaf.name];
    return fade*amplitude*(.63*wave+.37*Math.sin(t*3.55+phase+.7))*(.72+.28*gust);
  }
  function plusDance(plus,t,animated,ready){
    if(!animated||!ready)return {dx:0,dy:0,angle:0};
    const age=t-(plus.name==='top'?5.1:6.6),cycle=age%6.4;
    if(age<0||cycle>=2.1)return {dx:0,dy:0,angle:0};
    // Two distinct hops, then a short landing; the two signs take turns.
    const hop=cycle<.9?{p:cycle/.9,height:13,side:4,turn:23}:
      cycle<1.72?{p:(cycle-.9)/.82,height:8,side:-3,turn:-17}:null;
    if(hop){const arc=Math.sin(Math.PI*hop.p);return {dx:hop.side*arc,dy:-hop.height*arc,angle:hop.turn*Math.sin(Math.PI*2*hop.p)*arc};}
    const p=(cycle-1.72)/.38,envelope=1-p;
    return {dx:0,dy:1.6*Math.sin(p*Math.PI)*envelope,angle:6*Math.sin(p*Math.PI*2)*envelope};
  }
  function renderArt(art,t,animated,isNav=false){
    const swept=!isNav&&animated&&t>=5.85&&t<6.75;
    for(const letter of art.letters){
      const start=.22+letter.index*.14,draw=animated?ease((t-start)/1.0):1,fill=animated?smooth((t-start-.62)/.6):1;
      set(letter.el,'fill',swept?'url(#kd-intro-shine)':'var(--kd-ink)');
      set(letter.el,'fill-opacity',fill);set(letter.el,'stroke-opacity',draw>0?1-fill:0);
      for(const {path,length} of letter.paths){set(path,'stroke-dasharray',length+' '+length);set(path,'stroke-dashoffset',length*(1-draw));}
      turnLetter(letter,t,animated,isNav);
    }
    for(const leaf of art.leaves){
      const delay={underline:1.72,plant:2.02,top:2.48,left:2.25,bottom:2.62}[leaf.name];
      const p=animated?ease((t-delay)/1.0):1,sway=foliageSway(leaf,t,animated);
      const sx=leaf.name==='underline'?p:(.64+.36*p)*p;
      set(leaf.el,'opacity',p>0?1:0);
      set(leaf.el,'transform',`translate(${leaf.x} ${leaf.y}) rotate(${sway}) scale(${Math.max(.0001,sx)} ${Math.max(.0001,p)}) translate(${-leaf.x} ${-leaf.y})`);
    }
    for(const plus of art.pluses){
      const p=animated?clamp((t-(plus.name==='top'?2.8:3.0))/1.1):1,q=ease(p);
      let dx=(plus.name==='top'?140:110)*(1-q),dy=(plus.name==='top'?42:-32)*(1-q)-Math.sin(Math.PI*p)*(isNav?12:66);
      let angle=(1-q)*(plus.name==='top'?270:-230),scale=.5+.5*q;
      const dance=plusDance(plus,t,animated,p>=1);dx+=dance.dx;dy+=dance.dy;angle+=dance.angle;
      if(isNav)dy=Math.max(-18,dy);
      set(plus.el,'opacity',p>0?1:0);set(plus.el,'transform',`translate(${plus.x+dx} ${plus.y+dy}) rotate(${angle}) scale(${scale}) translate(${-plus.x} ${-plus.y})`);
    }
  }
  const credit=$('kdIntroCredit'),creditPaths=credit?Array.from(credit.querySelectorAll('[data-credit-letter]')):[];
  const sparkles=introSvg?Array.from(introSvg.querySelectorAll('[data-kd-sparkle]')):[];
  const trails=introSvg?Array.from(introSvg.querySelectorAll('[data-kd-trail]')):[];
  const hospital=$('kdIntroHospital'),flourish=$('kdCreditFlourish'),shine=$('kd-intro-shine'),flight=$('kdIntroFlight');
  const backdrop=$('kdIntroBackdrop'),ambient=$('kdIntroAmbient'),creditGlow=$('kdCreditGlow');
  const landingTimes={start:6.75,arrive:7.8,shineEnd:8.35,fadeStart:8.36,fadeEnd:8.54,end:8.6};
  let landingShine=null,landingBand=null;
  function createLandingShine(){
    if(!introSvg||!introArt||!flight||!document.createElementNS)return;
    const make=(tag,attrs={})=>{const el=document.createElementNS('http://www.w3.org/2000/svg',tag);for(const [key,value] of Object.entries(attrs))set(el,key,value);return el;};
    const defs=make('defs'),clip=make('clipPath',{id:'kd-landing-clip',clipPathUnits:'userSpaceOnUse'});
    // Clip the sheen to the exact filled vector outlines, including letter counters.
    for(const part of [...introArt.letters,...introArt.leaves,...introArt.pluses]){
      for(const source of part.el.querySelectorAll('path'))clip.appendChild(make('path',{d:source.getAttribute('d'),'clip-rule':'evenodd'}));
    }
    const darkMask=make('mask',{id:'kd-landing-cosmic-mask',maskUnits:'userSpaceOnUse',x:0,y:0,width:1020,height:270});
    // The landing sheen follows the current logo, including its thin constellation lines.
    for(const part of [...introArt.letters,...introArt.pluses])for(const source of part.el.querySelectorAll('path'))darkMask.appendChild(make('path',{d:source.getAttribute('d'),fill:'#ffffff','fill-rule':'evenodd'}));
    for(const line of cosmicData.lines)darkMask.appendChild(make('path',{d:line.d,fill:'none',stroke:'#ffffff','stroke-width':line.width,'stroke-linecap':'round','stroke-linejoin':'round'}));
    for(const [cx,cy,r] of cosmicData.nodes)darkMask.appendChild(make('circle',{cx,cy,r:Math.max(1.5,r*.55),fill:'#ffffff'}));
    defs.appendChild(darkMask);
    landingBand=make('linearGradient',{id:'kd-landing-band',gradientUnits:'userSpaceOnUse',x1:-220,y1:90,x2:-80,y2:-10});
    for(const [offset,opacity] of [[0,0],[.27,0],[.5,.82],[.73,0],[1,0]])landingBand.appendChild(make('stop',{offset,'stop-color':'var(--kd-shine)','stop-opacity':opacity}));
    defs.appendChild(clip);defs.appendChild(landingBand);introSvg.appendChild(defs);
    landingShine=make('rect',{id:'kdLandingShine',x:20,y:8,width:980,height:243,fill:'url(#kd-landing-band)','clip-path':'url(#kd-landing-clip)',opacity:0});
    flight.appendChild(landingShine);
  }
  createLandingShine();
  let flightEnd={x:-70,y:-8,scale:.18};
  function measureFlight(){
    if(!introSvg)return;
    const a=introSvg.getBoundingClientRect(),b=navSvg.getBoundingClientRect();
    if(!a.width||!b.width)return;
    const s=Math.min(a.width/1200,a.height/700),left=a.left+(a.width-1200*s)/2,top=a.top+(a.height-700*s)/2;
    const ns=Math.min(b.width/980,b.height/243);
    flightEnd={x:(b.left-20*ns-left)/s,y:(b.top+(b.height-243*ns)/2-8*ns-top)/s,scale:ns/s};
  }
  function renderIntro(t,animated){
    if(!introArt)return;
    // Follow the live navbar position while its own entrance or viewport is moving.
    if(animated&&t>=landingTimes.start&&t<landingTimes.end)measureFlight();
    // Finish the intro's constellation before flight; the navbar keeps its slower replay.
    renderArt(introArt,10,false);
    const departure=animated?smooth((t-landingTimes.start)/.8):0,fade=1-departure;
    const rise=animated?9*(1-ease((t-1.0)/1.8)):0;
    const travel=animated?smooth((t-landingTimes.start)/(landingTimes.arrive-landingTimes.start)):0;
    const x=lerp(100,flightEnd.x,travel),y=lerp(125+rise,flightEnd.y,travel)-Math.sin(Math.PI*travel)*24;
    const scale=lerp(1,flightEnd.scale,travel);
    const flightOpacity=animated?1-smooth((t-landingTimes.fadeStart)/(landingTimes.fadeEnd-landingTimes.fadeStart)):1;
    set(flight,'transform',`translate(${x} ${y}) scale(${scale})`);set(flight,'opacity',flightOpacity);
    const landingSweep=animated&&t>=landingTimes.arrive&&t<landingTimes.shineEnd;
    if(landingShine){
      const darkIntro=body.classList.contains('dark-mode');
      if(darkIntro){landingShine.removeAttribute('clip-path');set(landingShine,'mask','url(#kd-landing-cosmic-mask)');}
      else{landingShine.removeAttribute('mask');set(landingShine,'clip-path','url(#kd-landing-clip)');}
      set(landingShine,'opacity',landingSweep?1:0);
    }
    if(landingBand){const bandX=-220+1500*clamp((t-landingTimes.arrive)/(landingTimes.shineEnd-landingTimes.arrive));set(landingBand,'x1',bandX);set(landingBand,'x2',bandX+140);}
    for(const letter of introArt.letters){
      const start=1.0+letter.index*.11,draw=animated?ease((t-start)/1.05):1,fill=animated?smooth((t-start-.52)/.75):1;
      const swept=animated&&t>=5.6&&t<6.6;
      set(letter.el,'fill',swept?'url(#kd-intro-shine)':'var(--kd-ink)');set(letter.el,'fill-opacity',fill);set(letter.el,'stroke-opacity',draw>0?1-fill:0);
      for(const {path,length} of letter.paths){set(path,'stroke-dasharray',length+' '+length);set(path,'stroke-dashoffset',length*(1-draw));}
    }
    const foliage=animated?smooth((t-2.38)/1.0):1;
    for(const leaf of introArt.leaves)set(leaf.el,'opacity',foliage);
    for(const plus of introArt.pluses)set(plus.el,'opacity',foliage);
    if(introCosmic&&body.classList.contains('dark-mode')){
      const revealStart=1.75,revealRate=2.8,completedAt=revealStart+cosmicData.end/revealRate;
      const starTime=!animated?cosmicData.end+1:t<=completedAt?Math.max(0,(t-revealStart)*revealRate):cosmicData.end+t-completedAt;
      renderCosmic(introCosmic,starTime,animated,false);
      set(introCosmic.group,'opacity',animated?smooth((t-revealStart)/.45):1);
    }
    set(hospital,'opacity',(animated?smooth((t-3.05)/1.0):1)*fade);
    set(credit,'opacity',fade);set(ambient,'opacity',fade);
    if(backdrop)backdrop.style.opacity=String(fade);
    for(const path of creditPaths){
      const i=+path.getAttribute('data-credit-letter'),start=3.95+i*.043,l=+path.getAttribute('data-length');
      const p=animated?ease((t-start)/.6):1;
      const fill=animated?smooth((t-start-.23)/.42):1;
      set(path,'fill-opacity',fill);set(path,'stroke-opacity',Math.max(.24*fill,1-smooth((t-start-.40)/.3)));
      set(path,'stroke-dasharray',l+' '+l);set(path,'stroke-dashoffset',l*(1-p));
    }
    const line=animated?ease((t-5.35)/.9):1;
    set(flourish,'stroke-dasharray','700 700');set(flourish,'stroke-dashoffset',700*(1-line));
    set(flourish,'opacity',line>0?.8:0);set(creditGlow,'opacity',animated?Math.sin(Math.PI*clamp((t-5.35)/.9))*.8:0);set(creditGlow,'cx',360+480*line);
    if(shine){const x=-80+1200*clamp((t-5.6)/1.0);set(shine,'x1',x-70);set(shine,'x2',x+70);}
    for(let i=0;i<sparkles.length;i++){
      const el=sparkles[i],x=+el.getAttribute('data-x'),y=+el.getAttribute('data-y'),wave=.5+.5*Math.sin(t*.8+i*2.4);
      set(el,'opacity',(animated?wave*.4+.05:.22)*fade);set(el,'transform',`translate(${x+Math.sin(t*.26+i)*10} ${y-Math.sin(t*.31+i*.73)*10}) scale(${.7+wave*.45})`);
    }
    const trailFade=animated?Math.sin(Math.PI*clamp(t/3.15))*.8:0;
    for(let i=0;i<trails.length;i++){set(trails[i],'opacity',trailFade);set(trails[i],'transform',`translate(${(1-ease(t/2.5))*(i%2?-90:90)} ${Math.sin(t*1.8+i)*4})`);}
  }
  let introRunning=false,introDone=false,introFrame=0,introOrigin=0,guardTimer=0,phaseTimers=[],emitted={};
  let introWaiting=false,introPaused=false,introElapsed=0;
  let navRunning=false,navFrame=0,navOrigin=0,navClock=0,lastNavDraw=-1,layoutFrame=0,visible=true;
  function emitPhase(name){
    if(emitted[name])return;emitted[name]=true;body.classList.add('medplus-launch-phase-'+name);
    try{window.dispatchEvent(new CustomEvent('medplus-launch-phase-'+name,{detail:{phase:name}}));if(name==='shell')window.dispatchEvent(new CustomEvent('medplus-launch-reveal-start',{detail:{phase:name}}));}catch(_){/* Initial application state still advances when CustomEvent is unavailable. */}
  }
  function stopNav(){if(navRunning)navClock=(performance.now()-navOrigin)/1000;navRunning=false;window.cancelAnimationFrame(navFrame);navFrame=0;}
  function canAnimate(){return introDone&&visible&&!document.hidden&&!(motion&&motion.matches)&&!['perf-mode','page-hidden','modal-open','bell-modal-open','chat-open','kd-weather-modal-open'].some(c=>body.classList.contains(c))&&!nav.classList.contains('nav-hidden');}
  function navTick(now){if(!navRunning)return;navClock=(now-navOrigin)/1000;if(now-lastNavDraw>25){drawNav(navClock,true);lastNavDraw=now;}navFrame=window.requestAnimationFrame(navTick);}
  function sync(){
    queueLayout();
    root.setAttribute('aria-pressed',body.classList.contains('perf-mode')?'false':'true');
    if(introWaiting&&!document.hidden){startIntro();return;}
    if(introRunning&&(body.classList.contains('perf-mode')||(motion&&motion.matches))){finishIntro();return;}
    if(introRunning&&document.hidden&&!introPaused){
      introElapsed=performance.now()-introOrigin;introPaused=true;
      window.cancelAnimationFrame(introFrame);clearTimeout(guardTimer);
    }else if(introRunning&&!document.hidden&&introPaused){
      introPaused=false;introOrigin=performance.now()-introElapsed;
      introFrame=window.requestAnimationFrame(introTick);
      guardTimer=setTimeout(finishIntro,Math.max(400,10000-introElapsed));
    }
    if(!introDone){stopNav();return;}
    if(canAnimate()){if(!navRunning){navRunning=true;navOrigin=performance.now()-navClock*1000;lastNavDraw=-1;drawNav(navClock,true);navFrame=window.requestAnimationFrame(navTick);}}
    else{stopNav();drawNav(10,false);}
  }
  let navTextCanvas=null;
  function measureBrand(){
    const style=window.getComputedStyle(nav),outer=nav.clientWidth;if(!outer)return;
    const gutter=Math.max(0,(window.innerWidth||outer)-(document.documentElement.clientWidth||outer));
    cssVar(nav,'--mp-root-scrollbar',gutter+'px');
    const desktop=$('medplusDesktopNav'),pc=!!(desktop&&window.getComputedStyle(desktop).display!=='none');
    const width=pc?176:outer<340?156:167,weatherVisible=pc&&outer>=1280;
    cssVar(wrap,'--medplus-herbal-width',width+'px');
    for(const [name,value] of [['mw-desktop',pc],['mw-compact',false],['mw-weather-visible',weatherVisible]])if(nav.classList.contains(name)!==value)nav.classList.toggle(name,value);
    const padding=(parseFloat(style.paddingLeft)||0)+(parseFloat(style.paddingRight)||0);
    const clusterWidth=brandRegion.getBoundingClientRect().width,gap=parseFloat(style.columnGap)||8;
    const available=Math.max(0,outer-padding-clusterWidth-gap*2);
    let wrapLabels=false,searchWidth=230;
    if(pc){
      const groupStyle=window.getComputedStyle(desktop),controlGap=parseFloat(groupStyle.columnGap)||4;
      const framePadding=(parseFloat(groupStyle.paddingLeft)||0)+(parseFloat(groupStyle.paddingRight)||0);
      if(!navTextCanvas)navTextCanvas=document.createElement('canvas');
      const ctx=navTextCanvas.getContext('2d');
      const visible=el=>{const css=window.getComputedStyle(el);return css.display!=='none'&&css.visibility!=='hidden'&&el.getBoundingClientRect().width>=1;};
      const items=Array.from(desktop.querySelectorAll('button[data-medplus-nav]')).filter(visible);
      const natural=items.map(el=>{
        const label=el.querySelector('.medplus-nav-label')||el,ls=window.getComputedStyle(label),bs=window.getComputedStyle(el);
        const size=parseFloat(ls.fontSize)||parseFloat(bs.fontSize)||12;
        if(ctx)ctx.font=(ls.fontWeight||bs.fontWeight||'700')+' '+size+'px '+(ls.fontFamily||bs.fontFamily||'sans-serif');
        const spacing=parseFloat(ls.letterSpacing)||0,pad=(parseFloat(bs.paddingLeft)||0)+(parseFloat(bs.paddingRight)||0)+2;
        const measure=text=>(ctx?ctx.measureText(text).width:text.length*size*.6)+Math.max(0,text.length-1)*spacing;
        const text=label.textContent.trim(),words=text.split(/\s+/);let two=measure(text);
        for(let i=1;i<words.length;i++)two=Math.min(two,Math.max(measure(words.slice(0,i).join(' ')),measure(words.slice(i).join(' '))));
        return {el,full:Math.ceil(measure(text)+pad),min:Math.ceil(two+pad)};
      });
      const extras=Array.from(desktop.children).filter(el=>!el.matches('button[data-medplus-nav]')&&visible(el));
      const fixed=extras.reduce((n,el)=>n+el.getBoundingClientRect().width,0);
      const gaps=Math.max(0,natural.length+extras.length-1)*controlGap;
      const search=$('medplusNavSearchWrap'),searchVisible=!!(search&&window.getComputedStyle(search).display!=='none');
      const full=natural.reduce((n,x)=>n+x.full,0),budget=available-framePadding-fixed-gaps;
      searchWidth=searchVisible?Math.max(120,Math.min(230,Math.floor(budget-full))):230;
      const room=Math.max(0,budget-(searchVisible?searchWidth:0));
      wrapLabels=full>room+.5;
      if(wrapLabels){
        const minimum=natural.reduce((n,x)=>n+x.min,0),stretch=Math.max(1,full-minimum),factor=Math.max(0,Math.min(1,(room-minimum)/stretch));
        for(const item of natural)cssVar(item.el,'--mp-menu-width',(item.min+(item.full-item.min)*factor).toFixed(2)+'px');
      }
      cssVar(nav,'--mp-controls-space',Math.max(0,available-(searchVisible?120:0)).toFixed(2)+'px');
    }
    if(nav.classList.contains('mp-nav-wrap')!==wrapLabels)nav.classList.toggle('mp-nav-wrap',wrapLabels);
    cssVar(nav,'--mp-desktop-search-max',searchWidth+'px');
    const mode=[pc,weatherVisible,width,wrapLabels,searchWidth,outer,padding,available,desktop&&desktop.getBoundingClientRect().width,$('medplusMobileActions').getBoundingClientRect().width].join(':');
    if(mode!==desktopMode){desktopMode=mode;try{window.dispatchEvent(new CustomEvent('medplus-navbar-layout'));}catch(_){}}
    measureFlight();
  }

  function queueLayout(){if(!layoutFrame)layoutFrame=window.requestAnimationFrame(()=>{layoutFrame=0;measureBrand();});}
  function finishIntro(){
    if(introDone)return;introDone=true;introRunning=false;introWaiting=false;introPaused=false;window.cancelAnimationFrame(introFrame);clearTimeout(guardTimer);
    navClock=0;navOrigin=performance.now();
    for(const id of phaseTimers)clearTimeout(id);phaseTimers=[];
    for(const name of ['shell','count','tools'])emitPhase(name);
    body.classList.remove('medplus-launch-intro-running','medplus-launch-handoff');body.classList.add('medplus-post-intro-ready');window.medplusIntroFinished=true;
    if(overlay){overlay.style.display='none';overlay.setAttribute('aria-hidden','true');}
    try{window.dispatchEvent(new CustomEvent('medplus-launch-intro-finished'));}catch(_){}
    for(const [name,ms] of [['steady',120],['ambient',240],['badge-pop',720]])phaseTimers.push(setTimeout(()=>emitPhase(name),document.hidden?0:ms));
    sync();
  }
  function introTick(now){
    if(!introRunning||introPaused)return;const t=(now-introOrigin)/1000;renderIntro(t,true);
    if(t>=6.88)emitPhase('shell');if(t>=7.02)emitPhase('count');if(t>=7.18)emitPhase('tools');
    if(t>=landingTimes.end){finishIntro();return;}introFrame=window.requestAnimationFrame(introTick);
  }
  function startIntro(){
    window.medplusIntroControllerStarted=true;
    if(document.hidden){introWaiting=true;return;}
    introWaiting=false;window.medplusIntroFinished=false;
    measureBrand();drawNav(0,true);
    if(!overlay||!introArt||body.classList.contains('perf-mode')){finishIntro();return;}
    overlay.style.display='';overlay.setAttribute('aria-hidden','false');
    body.classList.add('medplus-launch-orchestrated','medplus-launch-intro-running');
    if(motion&&motion.matches){renderIntro(10,false);guardTimer=setTimeout(finishIntro,850);return;}
    introRunning=true;introOrigin=performance.now();renderIntro(0,true);introFrame=window.requestAnimationFrame(introTick);
    guardTimer=setTimeout(finishIntro,10000);
  }
  const skip=$('kdIntroSkip');if(skip)skip.addEventListener('click',finishIntro);
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!introDone)finishIntro();});
  document.addEventListener('visibilitychange',sync);
  window.addEventListener('resize',queueLayout,{passive:true});window.addEventListener('orientationchange',queueLayout,{passive:true});
  if(window.visualViewport)window.visualViewport.addEventListener('resize',queueLayout,{passive:true});
  window.addEventListener('pagehide',()=>{finishIntro();stopNav();});
  window.addEventListener('pageshow',()=>{measureBrand();sync();});
  window.addEventListener('medplus-replay-navbar-logo',()=>{if(!introDone)return;stopNav();navClock=0;weatherRevealed=false;nav.classList.remove('mw-logo-ready');if(weather)set(weather,'aria-hidden','true');sync();});
  if(window.MutationObserver){const o=new MutationObserver(sync);o.observe(body,{attributes:true,attributeFilter:['class']});o.observe(nav,{attributes:true,attributeFilter:['class']});}
  if(window.MutationObserver){const o=new MutationObserver(queueLayout);for(const c of Array.from(nav.children))if(c!==brandRegion)o.observe(c,{subtree:true,childList:true,attributes:true,attributeFilter:['class','style','hidden','aria-expanded']});}
  if(window.ResizeObserver){const o=new ResizeObserver(queueLayout);o.observe(nav);for(const c of Array.from(nav.children))if(c!==brandRegion)o.observe(c);if($('medplusWeatherButton'))o.observe($('medplusWeatherButton'));for(const c of nav.querySelectorAll('[data-medplus-nav],.medplus-theme-control,.medplus-nav-search-pill,.medplus-nav-search-wrap,.medplus-hamburger'))o.observe(c);}
  for(const event of ['transitionrun','transitionend','transitioncancel','animationend','animationcancel'])nav.addEventListener(event,queueLayout,true);
  if(window.IntersectionObserver){const o=new IntersectionObserver(e=>{visible=e.some(x=>x.isIntersecting);sync();});o.observe(nav);}
  if(motion){if(motion.addEventListener)motion.addEventListener('change',sync);else if(motion.addListener)motion.addListener(sync);}
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(queueLayout);
  /* QA_HOOK */
  startIntro();
})();
