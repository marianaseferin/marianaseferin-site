(function(){
'use strict';
/* a page opened without an anchor always starts at the top */
if(!location.hash&&!document.getElementById('stage')){
  try{history.scrollRestoration='manual'}catch(e){}
  var toTop=function(){window.scrollTo({top:0,left:0,behavior:'instant'})};
  toTop();window.addEventListener('pageshow',toTop);
}
var $=function(s,c){return (c||document).querySelector(s)};
var $$=function(s,c){return [].slice.call((c||document).querySelectorAll(s))};
var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
function clamp(x,a,b){return Math.min(b,Math.max(a,x))}
function sm(x){x=clamp(x,0,1);return x*x*(3-2*x)}
function seg(p,a,b){return clamp((p-a)/(b-a),0,1)}

/* ---------- nav ---------- */
var nav=$('#nav'),burger=$('#burger');
if(burger){
  burger.addEventListener('click',function(){var o=nav.classList.toggle('open');burger.setAttribute('aria-expanded',o);burger.setAttribute('aria-label',o?'Close menu':'Open menu')});
  $$('#links a').forEach(function(a){a.addEventListener('click',function(){nav.classList.remove('open');burger.setAttribute('aria-expanded','false')})});
}

/* ---------- reveal on scroll ---------- */
if('IntersectionObserver' in window){
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.15,rootMargin:'0px 0px -6% 0px'});
  $$('.rv').forEach(function(el){io.observe(el)});
}else{$$('.rv').forEach(function(el){el.classList.add('in')})}

/* ---------- work filters ---------- */
var chips=$$('.chip'),cards=$$('#grid .card'),more=$('#more'),expanded=false,filter='all';
function applyFilter(anim){
  var k=0;
  cards.forEach(function(c){
    var okCat=filter==='all'||c.dataset.cat===filter;
    var okExtra=!c.classList.contains('extra')||expanded||filter!=='all';
    var show=okCat&&okExtra,was=!c.hidden;
    c.hidden=!show;
    if(show){
      c.classList.add('in');
      if(anim&&!reduce&&(!was||anim==='all')){c.classList.remove('pop');void c.offsetWidth;c.style.setProperty('--k',k);c.classList.add('pop')}
      k++;
    }
  });
  if(more)more.parentNode.style.display=filter==='all'?'':'none';
}
/* remember the chosen filter, so coming back from a project keeps it */
function saveWork(){try{sessionStorage.setItem('work',JSON.stringify({f:filter,e:expanded}))}catch(e){}}
function syncWork(){
  chips.forEach(function(x){x.setAttribute('aria-pressed',x.dataset.f===filter)});
  if(more){more.textContent=expanded?'Show fewer projects':'View all 8 projects';more.setAttribute('aria-expanded',expanded)}
}
function restoreWork(){
  if(!chips.length)return;
  try{
    var s=JSON.parse(sessionStorage.getItem('work')||'null');
    if(!s)return;
    var f=chips.some(function(x){return x.dataset.f===s.f})?s.f:'all',e=!!s.e;
    if(f===filter&&e===expanded)return;
    filter=f;expanded=e;syncWork();applyFilter(false);
  }catch(e){}
}
chips.forEach(function(ch){ch.addEventListener('click',function(){
  /* clicking the active filter again shows every project */
  filter=filter===ch.dataset.f?'all':ch.dataset.f;syncWork();applyFilter('all');saveWork();
})});
if(more){more.addEventListener('click',function(){
  expanded=!expanded;syncWork();applyFilter('new');saveWork();
})}
restoreWork();
window.addEventListener('pageshow',restoreWork);

/* ---------- hero scroll ---------- */
var stage=$('#stage'),sticky=$('#sticky');
if(stage){
  var reveal=$('#reveal'),wing=$('#wing'),veil=$('#veil'),vignette=$('#vignette'),shade=$('#shade'),glare=$('#glare');
  var bezel=$('#bezel'),b2=$('#b2'),b3=$('#b3'),copy=$('#copy'),status_=$('#status'),headline=$('#headline');
  var pins=$$('.pin'),rmask=$('#rmaskPath'),rsvg=$('#routeSvg'),hudc=$('#hudc');
  var elAlt=$('#alt'),elAlt2=$('#alt2'),elStg=$('#stg'),elStg2=$('#stg2'),bars=$$('#status .bar span');
  var start={l:0,t:0,w:0,h:0},bz={w:430,h:610,l:505,t:132},mobile=false,sc=1;
  var stages=['The Fog','The Threshold','The Playground'];
  var land=$('#land'),introK=reduce?1:0,introA=reduce?1:0;
  function measure(){
    var vw=sticky.clientWidth,vh=sticky.clientHeight;
    mobile=vw<=900;
    var w,h;
    if(mobile){w=Math.min(240,vw*.62);h=w*1.42;sc=w/430;bz={w:w,h:h,l:(vw-w)/2,t:Math.max(84,Math.min(100,vh*.12))}}
    else{sc=Math.min(1,vw/1440,vh/900);w=430*sc;h=610*sc;bz={w:w,h:h,l:(vw-w)/2,t:Math.max(96,(vh-h)/2+10)}}
    bezel.style.width=bz.w+'px';bezel.style.height=bz.h+'px';bezel.style.left=bz.l+'px';bezel.style.top=bz.t+'px';
    b2.style.inset=(30*sc)+'px';b3.style.inset=(46*sc)+'px';
    var ins=52*sc;
    start={l:bz.l+ins,t:bz.t+ins,w:bz.w-2*ins,h:bz.h-2*ins};
    // cut a window-shaped hole in the frame so the photo shows through from behind
    var hx=ins,hy=ins,hw=bz.w-2*ins,hh=bz.h-2*ins,rx=.46*hw,ry=.32*hh;
    var d='M0 0H'+bz.w+'V'+bz.h+'H0Z M'+(hx+rx)+' '+hy+' H'+(hx+hw-rx)+' A'+rx+' '+ry+' 0 0 1 '+(hx+hw)+' '+(hy+ry)+' V'+(hy+hh-ry)+' A'+rx+' '+ry+' 0 0 1 '+(hx+hw-rx)+' '+(hy+hh)+' H'+(hx+rx)+' A'+rx+' '+ry+' 0 0 1 '+hx+' '+(hy+hh-ry)+' V'+(hy+ry)+' A'+rx+' '+ry+' 0 0 1 '+(hx+rx)+' '+hy+'Z';
    var svgm="<svg xmlns='http://www.w3.org/2000/svg' width='"+bz.w+"' height='"+bz.h+"' viewBox='0 0 "+bz.w+" "+bz.h+"'><path fill='#000' fill-rule='evenodd' d='"+d+"'/></svg>";
    var url='url("data:image/svg+xml,'+encodeURIComponent(svgm)+'")';
    var bring=$('#bring');bring.style.webkitMaskImage=url;bring.style.maskImage=url;
    var ov=3*sc;
    start={l:bz.l+ins-ov,t:bz.t+ins-ov,w:bz.w-2*ins+2*ov,h:bz.h-2*ins+2*ov};
    shade.style.left=(start.l+start.w*.12)+'px';shade.style.width=(start.w*.76)+'px';shade.style.top=start.t+'px';shade.style.height=(74*sc)+'px';
    if(mobile){copy.style.top='';copy.style.height=''}else{copy.style.top=bz.t+'px';copy.style.height=bz.h+'px'}
    status_.style.top=(bz.t+bz.h/2)+'px';
  }
  function render(){
    var vw=sticky.clientWidth,vh=sticky.clientHeight;
    var total=stage.offsetHeight-vh;
    var p=reduce?1:clamp(-stage.getBoundingClientRect().top/total,0,1);
    var e=sm(seg(p,.10,.62));
    var t=start.t*(1-e),l=start.l*(1-e),r=(vw-(start.l+start.w))*(1-e),b=(vh-(start.t+start.h))*(1-e);
    reveal.style.clipPath='inset('+t+'px '+r+'px '+b+'px '+l+'px round '+(46*(1-e))+'% / '+(32*(1-e))+'%)';
    wing.style.opacity=1-sm(seg(p,.28,.55));
    wing.style.scale=1+e*.45;land.style.scale=1.22-.22*sm(seg(p,.1,.8));reveal.style.opacity=introK;
    veil.style.opacity=sm(seg(p,.55,.8));
    vignette.style.opacity=1-sm(seg(p,.1,.5));
    glare.style.opacity=1-sm(seg(p,.1,.4));
    var sh=sm(seg(p,.02,.2));shade.style.opacity=1-sh;shade.style.transform='translateY('+(-sh*40)+'px)';
    bezel.style.transform='scale('+((1+e*1.5)*(.9+.1*introK))+')';bezel.style.opacity=(1-sm(seg(p,.1,.36)))*introK;
    var c=sm(seg(p,0,.2));
    copy.style.opacity=1-c;copy.style.transform='translateX('+(-c*60)+'px)';copy.style.pointerEvents=c>.6?'none':'auto';
    status_.style.opacity=(1-c)*introK;status_.style.transform='translateY(-50%) translateX('+(c*60)+'px)';
    var h=sm(seg(p,.6,.76));headline.style.opacity=h;headline.style.transform='translateY('+((1-h)*16)+'px)';
    var d=sm(seg(p,.66,.9));
    rsvg.style.opacity=d>0?1:0;rmask.style.strokeDashoffset=1-d;
    pins.forEach(function(pin,i){
      var a=sm(seg(p,.7+i*.06,.82+i*.06));pin.style.opacity=a;
      if(!mobile)pin.style.transform='translateY('+((1-a)*10)+'px)';else pin.style.transform='';
      pin.style.pointerEvents=a>.6?'auto':'none';
    });
    hudc.style.opacity=1-sm(seg(p,0,.08));
    var alt=Math.round((36000-5000*sm(seg(p,.05,.9)))*introA/100)*100;
    var altS=alt.toLocaleString('en-US')+' ft';
    var st=p<.35?0:(p<.6?1:2);
    elAlt.textContent=altS;elAlt2.textContent=altS;
    elStg.textContent=stages[st];elStg2.textContent='Stage: '+stages[st];
    bars.forEach(function(s,i){s.classList.toggle('on',i===st)});
    sticky.classList.toggle('light',p>.62);
  }
  window.addEventListener('resize',function(){measure();render();flightUpdate()});
  window.__hero=render;
  measure();render();

  /* intro: the window settles in and the altimeter climbs to cruise */
  var started=false;
  function startIntro(){
    if(started)return;started=true;
    document.documentElement.classList.add('ready');
    if(reduce||window.scrollY>40){introK=1;introA=1;render();return}
    var t0=performance.now();
    (function tick(now){
      var a=clamp((now-t0)/1200,0,1),b=clamp((now-t0-300)/2000,0,1);
      introK=1-Math.pow(1-a,3);introA=1-Math.pow(1-b,3);
      render();
      if(b<1)requestAnimationFrame(tick);
    })(t0);
  }
  if(wing.complete)setTimeout(startIntro,60);else wing.addEventListener('load',function(){setTimeout(startIntro,60)});
  setTimeout(startIntro,1600);

  /* pointer parallax: the view shifts a little behind the glass */
  if(!reduce&&window.matchMedia('(hover:hover) and (pointer:fine)').matches){
    var tx=0,ty=0,cx=0,cy=0,run=false;
    sticky.addEventListener('pointermove',function(ev){
      tx=ev.clientX/sticky.clientWidth-.5;ty=ev.clientY/sticky.clientHeight-.5;
      if(!run){run=true;requestAnimationFrame(par)}
    });
    function par(){
      cx+=(tx-cx)*.08;cy+=(ty-cy)*.08;
      wing.style.translate=(-cx*22)+'px '+(-cy*16)+'px';
      land.style.translate=(-cx*14)+'px '+(-cy*10)+'px';
      glare.style.translate=(cx*30)+'px '+(cy*12)+'px';
      if(Math.abs(tx-cx)+Math.abs(ty-cy)>.002)requestAnimationFrame(par);else run=false;
    }
  }
}else{document.documentElement.classList.add('ready')}

/* ---------- nav: flight readout, progress, hide on scroll, active link ---------- */
var flight=$('#flight'),fwp=$('#f-wp'),falt=$('#f-alt'),fst=$('#f-st'),prog=$('#prog');
var secs=$$('section[data-wp]');
var selName='The Fog',selIdx=0;
var altNow=30000,altTo=30000,altRun=false,curSec=null;
function altTick(){
  altNow+=(altTo-altNow)*.14;
  if(Math.abs(altTo-altNow)<40){altNow=altTo;altRun=false}else requestAnimationFrame(altTick);
  falt.textContent=(Math.round(altNow/100)*100).toLocaleString('en-US')+' ft';
}
var spy=[['work','work'],['route','route'],['voices',''],['journey','journey'],['workshops','workshops'],['ways','workshops'],['about',''],['contact','contact']];
var spyEls=spy.map(function(s){return document.getElementById(s[0])});
var navLinks=$$('#links a:not(.pill)');
var lastY=window.scrollY;
function flightUpdate(){
  var vh=window.innerHeight,y=window.scrollY;
  var max=document.documentElement.scrollHeight-vh;
  if(prog)prog.style.transform='scaleX('+(max>0?clamp(y/max,0,1):0)+')';
  /* hide the nav while scrolling down, bring it back on the way up */
  if(nav){
    var past=stage?stage.getBoundingClientRect().bottom<vh*.4:y>200;
    if(!past||nav.classList.contains('open'))nav.classList.remove('hide');
    else if(y>lastY+6)nav.classList.add('hide');
    else if(y<lastY-6)nav.classList.remove('hide');
    lastY=y;
  }
  /* active link */
  if(spyEls[0]){
    var act='';
    spyEls.forEach(function(el,i){if(el&&el.getBoundingClientRect().top<=vh*.45)act=spy[i][1]});
    navLinks.forEach(function(a){
      var on=act&&a.getAttribute('href')==='#'+act;
      if(on)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current');
    });
  }
  if(!flight)return;
  var pastHero=stage?stage.getBoundingClientRect().bottom<vh*.4:true;
  flight.classList.toggle('on',pastHero);
  var cur=null;
  secs.forEach(function(s){var r=s.getBoundingClientRect();if(r.top<=vh*.5&&r.bottom>vh*.5)cur=s});
  if(!cur)return;
  fst.textContent=cur.dataset.stage==='dynamic'?selName:cur.dataset.stage.replace(/^.*, /,'');
  if(cur===curSec)return;curSec=cur;
  fwp.textContent=cur.dataset.wp;
  altTo=parseInt(cur.dataset.alt.replace(/[^0-9]/g,''),10)||0;
  if(reduce){altNow=altTo;falt.textContent=cur.dataset.alt}
  else if(!altRun){altRun=true;requestAnimationFrame(altTick)}
}

/* ---------- route: the path draws and the plane flies as you scroll ---------- */
var track=$('#track'),routeUpdate=function(){};
if(track){
  var tsvg=$('svg',track),tpath=tsvg.querySelector('path:not(.m)'),tmask=tsvg.querySelector('path.m'),plane=$('#plane'),stops=$$('.stop',track);
  var tlen=tpath.getTotalLength(),fr=[100,300,500,700,900].map(function(x){
    var lo=0,hi=tlen;for(var i=0;i<24;i++){var mid=(lo+hi)/2;if(tpath.getPointAtLength(mid).x<x)lo=mid;else hi=mid}
    return lo/tlen;
  });
  routeUpdate=function(){
    var r=track.getBoundingClientRect(),vh=window.innerHeight;
    if(reduce){tmask.style.strokeDashoffset=0;stops.forEach(function(s){s.classList.add('on')});return}
    if(window.innerWidth<=980){
      stops.forEach(function(s){if(s.getBoundingClientRect().top<vh*.86)s.classList.add('on')});return;
    }
    if(r.top>vh||r.bottom<-200)return;
    var q=clamp((vh*.82-r.top)/(vh*.5),0,1);
    tmask.style.strokeDashoffset=1-q;
    stops.forEach(function(s,i){if(q>=fr[i]-.012)s.classList.add('on')});
    var L=q*tlen,a=tpath.getPointAtLength(L),b=tpath.getPointAtLength(Math.min(tlen,L+3)),kx=r.width/1000;
    var ang=Math.atan2(b.y-a.y,(b.x-a.x)*kx)*180/Math.PI+90;
    if(b.x===a.x&&b.y===a.y)ang=70;
    plane.style.transform='translate('+(a.x*kx)+'px,'+a.y+'px) rotate('+ang+'deg)';
    plane.style.opacity=q>.004?1:0;
  };
}

/* ---------- takeoff statement: words light up with the scroll ---------- */
var st=$('.takeoff .st'),words=[],stUpdate=function(){};
if(st&&!reduce){
  [].slice.call(st.childNodes).forEach(function(n){
    if(n.nodeType===3){
      var f=document.createDocumentFragment();
      n.textContent.split(/(\s+)/).forEach(function(t){
        if(!t)return;
        if(/^\s+$/.test(t)){f.appendChild(document.createTextNode(' '));return}
        var s=document.createElement('span');s.className='w';s.textContent=t;f.appendChild(s);words.push(s);
      });
      st.replaceChild(f,n);
    }else if(n.nodeType===1){n.classList.add('w');words.push(n)}
  });
  stUpdate=function(){
    var r=st.getBoundingClientRect(),vh=window.innerHeight;
    if(r.top>vh*1.1||r.bottom<-100)return;
    var q=clamp((vh*.88-r.top)/(vh*.5),0,1)*(words.length+4);
    words.forEach(function(w,i){w.style.opacity=.16+.84*clamp((q-i)/4,0,1)});
  };
}

/* ---------- wired: lightning strikes as you scroll through the section ---------- */
var wired=$('.wired'),wiredUpdate=function(){};
if(wired&&!reduce&&'animate' in document.documentElement){
  var NSW='http://www.w3.org/2000/svg';
  var bsvg=document.createElementNS(NSW,'svg');
  bsvg.setAttribute('class','bolts');bsvg.setAttribute('viewBox','0 0 1000 600');bsvg.setAttribute('preserveAspectRatio','none');bsvg.setAttribute('aria-hidden','true');
  wired.insertBefore(bsvg,$('.wrap',wired));
  var rnd=function(a,b){return a+Math.random()*(b-a)};
  function jag(x,y,yEnd,drift,step){
    var d='M'+x.toFixed(1)+' '+y.toFixed(1),pts=[[x,y]];
    while(y<yEnd){y+=rnd(step*.6,step*1.4);x+=drift+rnd(-17,17);d+='L'+x.toFixed(1)+' '+y.toFixed(1);pts.push([x,y])}
    return {d:d,pts:pts};
  }
  function mk(d,w,delay){
    var p=document.createElementNS(NSW,'path');
    p.setAttribute('d',d);p.setAttribute('pathLength','1');p.setAttribute('vector-effect','non-scaling-stroke');p.style.strokeWidth=w;
    bsvg.appendChild(p);
    p.animate([{strokeDashoffset:1,opacity:1},{strokeDashoffset:0,opacity:1,offset:.22},{opacity:.25,offset:.34},{opacity:1,offset:.44},{opacity:.5,offset:.6},{strokeDashoffset:0,opacity:0}],{duration:760,delay:delay,easing:'ease-out',fill:'both'}).onfinish=function(){p.remove()};
  }
  var lastStrike=0,lastSide=0;
  function strike(){
    var now=performance.now();if(now-lastStrike<450)return;lastStrike=now;
    /* alternate sides so the bolts frame the content */
    lastSide=1-lastSide;
    var x=lastSide?rnd(60,330):rnd(670,940);
    var main=jag(x,-10,rnd(300,520),rnd(-4,4),15);
    mk(main.d,3,0);
    var n=main.pts.length,k=2+Math.floor(Math.random()*3);
    for(var i=0;i<k;i++){
      var s=main.pts[2+Math.floor(Math.random()*Math.max(1,n-4))];
      var br=jag(s[0],s[1],s[1]+rnd(60,170),(Math.random()<.5?-1:1)*rnd(7,13),13);
      mk(br.d,1.4,60+i*35);
    }
    wired.classList.remove('strike');void wired.offsetWidth;wired.classList.add('strike');
  }
  var marks=[.16,.3,.44,.58,.72,.86],lastQ=-1;
  wiredUpdate=function(){
    var r=wired.getBoundingClientRect(),vh=window.innerHeight;
    if(r.bottom<0||r.top>vh){lastQ=r.top>vh?0:1;return}
    var q=clamp((vh-r.top)/(r.height+vh),0,1);
    if(lastQ>=0){for(var i=0;i<marks.length;i++){if((lastQ<marks[i])!==(q<marks[i])){strike();break}}}
    lastQ=q;
  };
}

var tk=false;
function onScroll(){
  if(tk)return;tk=true;
  requestAnimationFrame(function(){tk=false;if(window.__hero)window.__hero();flightUpdate();routeUpdate();stUpdate();wiredUpdate()});
}
window.addEventListener('scroll',onScroll,{passive:true});
window.addEventListener('resize',onScroll);

/* ---------- mandala ---------- */
var STAGES=[
 {n:'The Fog',light:"Honest uncertainty: you have not settled for the obvious answer.",shadow:"Too many open doors can feel like no door at all.",state:'Disorientation',c:'#edd4d4',t:'#15101f',txt:'Before any idea takes shape, there\u2019s a period where everything feels possible and nothing feels certain. AI has multiplied the number of directions a person or team could take, and multiplied direction has a cost: clarity.'},
 {n:'The Threshold',light:"Solitude gives a fragile idea time to take shape.",shadow:"Alone for too long, you lose the outside view.",state:'Isolation',c:'#55759c',t:'#fff',txt:'At some point, the fog has to be crossed, and it\u2019s crossed alone. This is the private, often unspoken moment of asking, \u201cwhere do I actually fit now?\u201d before saying it out loud to anyone else.'},
 {n:'The Playground',light:"Play brings the ideas you could never have planned.",shadow:"Endless exploration can become a way to avoid finishing.",state:'Curiosity',c:'#a42c3f',t:'#fff',txt:'Once the threshold is crossed, a different kind of space opens up, one where ideas can be tried, exaggerated, and prototyped without immediate consequence. This is where imagination gets permission to play again.'},
 {n:'The Deep Dive',light:"Where mastery and real quality get built.",shadow:"Perfecting a detail that no longer serves the whole.",state:'Focus',c:'#b8bdb9',t:'#15101f',txt:'Real creative work eventually demands going deeper: pulling ideas apart, examining fragments, testing details from every angle. This is where craftsmanship happens.'},
 {n:'The Partnership',light:"AI expands what you can do without replacing your voice.",shadow:"The line between your voice and the AI's starts to blur.",state:'Collaboration',c:'#8f586a',t:'#fff',txt:'As fluency with AI grows, the relationship shifts from \u201cusing a tool\u201d to something closer to collaboration: a real back-and-forth where AI actively shapes the thinking process.'},
 {n:'The Temptation',light:"Speed and ease remove friction that never helped anyone.",shadow:"Accepting an answer is not the same as authoring one.",state:'Shortcut',c:'#633667',t:'#fff',txt:'The more fluent and confident AI\u2019s answers become, the easier it is to stop questioning them, to treat AI not as a partner, but as an authority whose output no longer needs to be challenged.'},
 {n:'The Return',light:"The work meets people and becomes shared value.",shadow:"Moving on before what you learned really lands.",state:'Ownership',c:'#a55c30',t:'#fff',txt:'Every journey needs a way back. This final stage isn\u2019t about the relationship with AI at all. It\u2019s about what a person or team brings back to the people around them, transformed by everything the journey required.'}
];
var svg=$('#mandala');
if(svg){
  var NS='http://www.w3.org/2000/svg',CX=300,CY=300,R0=150,R1=250,GAP=2.2,N=STAGES.length,STEP=360/N;
  function el(n,a){var e=document.createElementNS(NS,n);for(var k in a)e.setAttribute(k,a[k]);return e}
  function pt(r,a){var x=a*Math.PI/180;return [CX+r*Math.cos(x),CY+r*Math.sin(x)]}
  /* compass bezel: a glass ring with degree ticks */
  svg.appendChild(el('circle',{cx:CX,cy:CY,r:276,class:'bz-band'}));
  svg.appendChild(el('circle',{cx:CX,cy:CY,r:292,class:'bz-line'}));
  svg.appendChild(el('circle',{cx:CX,cy:CY,r:260,class:'bz-line'}));
  var tk1='',tk2='';
  for(var a=0;a<360;a+=5){
    var big=a%15===0,p1=pt(big?271:276,a),p2=pt(285,a),s='M'+p1[0].toFixed(1)+' '+p1[1].toFixed(1)+'L'+p2[0].toFixed(1)+' '+p2[1].toFixed(1);
    if(big)tk1+=s;else tk2+=s;
  }
  svg.appendChild(el('path',{d:tk1,class:'bz-tick big'}));svg.appendChild(el('path',{d:tk2,class:'bz-tick'}));
  var groups=[];
  STAGES.forEach(function(s,i){
    var a0=-90+i*STEP+GAP/2,a1=a0+STEP-GAP,mid=(a0+a1)/2;
    var o0=pt(R1,a0),o1=pt(R1,a1),i1=pt(R0,a1),i0=pt(R0,a0);
    var d='M'+o0[0]+' '+o0[1]+' A'+R1+' '+R1+' 0 0 1 '+o1[0]+' '+o1[1]+' L'+i1[0]+' '+i1[1]+' A'+R0+' '+R0+' 0 0 0 '+i0[0]+' '+i0[1]+'Z';
    var g=el('g',{class:'seg',tabindex:i===selIdx?0:-1,role:'button','aria-label':'Stage '+(i+1)+', '+s.n,'aria-pressed':i===selIdx});
    g.style.setProperty('--i',i);
    g.style.setProperty('--tx',(16*Math.cos(mid*Math.PI/180)).toFixed(2));
    g.style.setProperty('--ty',(16*Math.sin(mid*Math.PI/180)).toFixed(2));
    g.appendChild(el('path',{d:d,fill:s.c}));
    var tp=pt((R0+R1)/2,mid);
    var n=el('text',{x:tp[0],y:tp[1]-4,'text-anchor':'middle',fill:s.t,class:'n'});n.textContent=('0'+(i+1)).slice(-2);g.appendChild(n);
    var nm=el('text',{x:tp[0],y:tp[1]+14,'text-anchor':'middle',fill:s.t,class:'nm'});nm.textContent=s.n.replace(/^The /,'');g.appendChild(nm);
    g.addEventListener('click',function(){select(i,false)});
    g.addEventListener('pointerenter',function(ev){if(ev.pointerType==='mouse')point(i,false)});
    g.addEventListener('keydown',function(ev){
      if(ev.key==='Enter'||ev.key===' '){ev.preventDefault();select(i,false)}
      else if(ev.key==='ArrowRight'||ev.key==='ArrowDown'){ev.preventDefault();select((i+1)%N,true)}
      else if(ev.key==='ArrowLeft'||ev.key==='ArrowUp'){ev.preventDefault();select((i+N-1)%N,true)}
    });
    svg.appendChild(g);groups.push(g);
  });
  var cc=el('g',{class:'mand-c'});
  cc.appendChild(el('circle',{cx:CX,cy:CY,r:128,fill:'rgba(255,255,255,.72)',stroke:'rgba(255,255,255,.95)','stroke-width':2}));
  cc.appendChild(el('circle',{cx:CX,cy:CY,r:118,fill:'none',stroke:'rgba(99,54,103,.28)','stroke-width':1.5,'stroke-dasharray':'1 7','stroke-linecap':'round'}));
  /* needle: red tip points at the selected stage */
  var needle=el('g',{class:'needle'}),nin=el('g',{});
  nin.appendChild(el('path',{d:'M300 162 L300 300 L286 300Z',fill:'#b8364a'}));
  nin.appendChild(el('path',{d:'M300 162 L314 300 L300 300Z',fill:'#8a2233'}));
  nin.appendChild(el('path',{d:'M300 398 L286 300 L300 300Z',fill:'#e4e0ea'}));
  nin.appendChild(el('path',{d:'M300 398 L314 300 L300 300Z',fill:'#c3bdcf'}));
  nin.appendChild(el('circle',{cx:CX,cy:CY,r:11,fill:'#fff',stroke:'#15101f','stroke-width':2}));
  nin.appendChild(el('circle',{cx:CX,cy:CY,r:4,fill:'#15101f'}));
  needle.appendChild(nin);cc.appendChild(needle);
  var rot=0,mids=STAGES.map(function(s,i){return -90+i*STEP+STEP/2});
  function point(i,instant){
    var target=mids[i]+90,d=((target-rot)%360+540)%360-180;rot+=d;
    if(instant){needle.style.transition='none';needle.style.transform='rotate('+rot+'deg)';void needle.getBoundingClientRect();needle.style.transition=''}
    else needle.style.transform='rotate('+rot+'deg)';
  }
  svg.appendChild(cc);

  var pk=$('#pk'),pt_=$('#pt'),pp=$('#pp'),pimg=$('#pimg'),pims=$$('#pimg img'),prev=$('#prev'),next=$('#next');
  function select(i,focus){
    selIdx=i;selName=STAGES[i].n;var s=STAGES[i];
    groups.forEach(function(g,k){g.classList.toggle('sel',k===i);g.setAttribute('aria-pressed',k===i);g.setAttribute('tabindex',k===i?0:-1)});
    // keep selected segment on top so the offset overlaps cleanly
    svg.insertBefore(groups[i],cc);
    point(i,false);
    pk.textContent='One of seven stages';pt_.textContent=s.n;pp.textContent=s.txt;$('#pl').textContent=s.light;$('#ps').textContent=s.shadow;
    pimg.style.setProperty('--pc','linear-gradient(135deg,'+s.c+',#ffffff)');pims.forEach(function(im,k){im.classList.toggle('on',k===i)});
    [pk,pt_,pp,$('#pls')].forEach(function(e){e.classList.remove('sw');void e.offsetWidth;e.classList.add('sw')});
    prev.textContent='← '+STAGES[(i+N-1)%N].n;next.textContent=STAGES[(i+1)%N].n+' →';
    if(focus)groups[i].focus({preventScroll:true});
    flightUpdate();
  }
  prev.addEventListener('click',function(){select((selIdx+N-1)%N,false)});
  next.addEventListener('click',function(){select((selIdx+1)%N,false)});
  select(0,false);
  $$('[data-go-stage]').forEach(function(a){a.addEventListener('click',function(){select(parseInt(a.dataset.goStage,10),false)})});
  svg.addEventListener('pointerleave',function(){point(selIdx,false)});
  /* the needle swings into place when the compass enters the screen */
  if(!reduce&&!svg.classList.contains('in')){rot=mids[selIdx]+90-170;needle.style.transition='none';needle.style.transform='rotate('+rot+'deg)'}
  /* stop the entrance animation from replaying when a segment is re-ordered */
  var mo=new MutationObserver(function(){if(svg.classList.contains('in')){mo.disconnect();setTimeout(function(){needle.style.transition='';point(selIdx,false)},500);setTimeout(function(){svg.classList.add('done')},1700)}});
  mo.observe(svg,{attributes:true,attributeFilter:['class']});
  /* swipe between stages on touch */
  var panel=$('#panel'),sx=null;
  panel.addEventListener('touchstart',function(e){sx=e.touches[0].clientX},{passive:true});
  panel.addEventListener('touchend',function(e){
    if(sx===null)return;var dx=e.changedTouches[0].clientX-sx;sx=null;
    if(Math.abs(dx)>48)select((selIdx+(dx<0?1:N-1))%N,false);
  },{passive:true});
}

/* ---------- count up ---------- */
var counters=$$('[data-count]');
if(counters.length&&'IntersectionObserver' in window&&!reduce){
  var cio=new IntersectionObserver(function(es){es.forEach(function(e){
    if(!e.isIntersecting)return;cio.unobserve(e.target);
    var el=e.target,to=parseFloat(el.dataset.count),dec=parseInt(el.dataset.dec||'0',10),pre=el.dataset.prefix||'',suf=el.dataset.suffix||'',t0=performance.now();
    (function tick(now){
      var a=clamp((now-t0)/1400,0,1),v=to*(1-Math.pow(1-a,3));
      el.textContent=pre+v.toFixed(dec)+suf;
      if(a<1)requestAnimationFrame(tick);
    })(t0);
  })},{threshold:.6});
  counters.forEach(function(c){cio.observe(c)});
}

/* ---------- pointer effects (desktop only) ---------- */
var fine=window.matchMedia('(hover:hover) and (pointer:fine)').matches;
if(fine&&!reduce){
  /* glass glare */
  $$('.stat,.quote,.panel,.quiz,.contact .box,.stop article,.metas,.sol>div').forEach(function(el){
    el.classList.add('glow');
    el.addEventListener('pointermove',function(ev){
      var r=el.getBoundingClientRect();
      el.style.setProperty('--mx',(ev.clientX-r.left)+'px');el.style.setProperty('--my',(ev.clientY-r.top)+'px');
    });
  });
  /* "View" badge that follows the pointer over project cards */
  var cur=$('#cur');
  if(cur){
    var mx=0,my=0,px=0,py=0,on=false,loop=false;
    function follow(){
      px+=(mx-px)*.2;py+=(my-py)*.2;
      cur.style.transform='translate3d('+px+'px,'+py+'px,0)';
      if(on||Math.abs(mx-px)+Math.abs(my-py)>.5)requestAnimationFrame(follow);else loop=false;
    }
    cards.forEach(function(c){
      var shot=$('.shot',c);if(!shot)return;
      shot.addEventListener('pointerenter',function(ev){mx=px=ev.clientX;my=py=ev.clientY;on=true;cur.classList.add('on');if(!loop){loop=true;requestAnimationFrame(follow)}});
      shot.addEventListener('pointermove',function(ev){mx=ev.clientX;my=ev.clientY});
      shot.addEventListener('pointerleave',function(){on=false;cur.classList.remove('on')});
    });
    window.addEventListener('scroll',function(){if(on){on=false;cur.classList.remove('on')}},{passive:true});
  }
  /* boarding pass tilt */
  var portrait=$('.portrait'),bp=$('.bp');
  if(portrait&&bp){
    portrait.addEventListener('pointermove',function(ev){
      var r=portrait.getBoundingClientRect(),x=(ev.clientX-r.left)/r.width-.5,y=(ev.clientY-r.top)/r.height-.5;
      bp.style.transform='translateY(-6px) rotateY('+(x*14)+'deg) rotateX('+(-y*10)+'deg)';
    });
    portrait.addEventListener('pointerleave',function(){bp.style.transform=''});
  }
}

/* ---------- contact: copy email, local time ---------- */
var cp=$('#copy-mail');
if(cp){
  cp.addEventListener('click',function(){
    var lab=$('span',cp),mail=cp.dataset.mail;
    function done(ok){lab.textContent=ok?'Copied':mail;cp.classList.toggle('ok',ok);setTimeout(function(){lab.textContent='Copy email';cp.classList.remove('ok')},2200)}
    try{navigator.clipboard.writeText(mail).then(function(){done(true)},function(){done(false)})}catch(e){done(false)}
  });
}
var mt=$('#mtime');
if(mt){
  var tf=function(){
    try{mt.textContent='Currently in Malta, '+new Intl.DateTimeFormat('en-GB',{hour:'2-digit',minute:'2-digit',timeZone:'Europe/Malta'}).format(new Date())+' local time'}catch(e){}
  };
  tf();setInterval(tf,30000);
}

flightUpdate();routeUpdate();stUpdate();wiredUpdate();
})();
