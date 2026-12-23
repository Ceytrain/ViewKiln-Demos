// Build-time view and interaction bindings for the 800 × 480 touch layout.
const times = (n, f) => Array.from({length:n}, (_,i)=>f(i)).join('\n')
const box = (x,y,w,h) => `absolute left-[${x}px] top-[${y}px] w-[${w}px] h-[${h}px]`
const id = {dial:1, hand:2, edge:3, scale:4, toggle:5, reset:6, mode:7,
  menu:8, dismiss:9, details:10, show:11, back:12, phase:13, dialPages:15,
  palette:16, modeNames:17, tip:18, ready:19, options:20, digits:30, paper:100,
  playArea:40, status:41, running:42, logo:43, check:44,  popup:46,
  stamp:47, caption:48, records:49, entry:50, historyBody:51, audio:52,sound:53}
const actions = ['mode','dial','toggle','reset','show','dismiss','back','records','audio','details']
const address = name => `data-id="${id[name]}" ${actions.includes(name)?'':'data-binding-only="1"'}`
const readings = ['mode','phase','progress','seconds','minutesPart','secondsPart','sound']
const metric = (name,cls,initial='--',text=false) =>
  `<label data-device-property="timer.${name}" ${text?'data-kind="text" data-charset="0123456789:"':''} class="${cls}">${initial}</label>`

export function view(art, presets, ticks) {
  const img = (name,x,y,w,h,hidden=false) =>
    `<img src="${art[name]}" class="${box(x,y,w,h)}" ${hidden?'data-hidden="1"':''}/>`
  const paper = img('red',0,0,38,185,true)+img('blue',0,0,38,185,true)
  // Equally spaced chords. Put horizontal cardinals between vertices, so
  // changing touch radius near a half-tick does not snap to a vertex.
  const segments = 62
  const arc = Array.from({length:segments+1},(_,i)=>{
    const a=i*2*Math.PI/segments
    const dx=i===segments?-1:Math.round(180*Math.sin(a))
    const dy=-Math.round(180*Math.cos(a))
    return `${50+dx/4.5} ${50+dy/4.5}`
  }).join(' ')
  const sector = box(206,40,38,370)
  const labels=['开始专注','暂停','继续','再来一次']
  function scale(max) {
    const count=max===10?10:6
    const marks=ticks[max].join('\n')
    return `<div class="${box(0,0,450,450)}" data-hidden="${+(max!==30)}">${marks}
      ${times(count,i=>{
        const t=i*Math.PI*2/count
        const x=Math.round(225+216*Math.sin(t)), y=Math.round(225-216*Math.cos(t))
        return `<span class="${box(x-14,y-9,28,18)} number text-center">${String(i*max/count).padStart(2,'0')}</span>`
      })}
    </div>`
  }
  const names=(suffix)=>presets.map((p,i)=>`<div class="${box(0,0,160,44)}" data-hidden="${+!!i}">
    <span class="${box(0,0,130,44)} text-[17px] font-bold">${p.name}${suffix}</span>
    ${suffix?goal(30+18*p.name.length):chevron(7+18*p.name.length)}
  </div>`).join('')
  const goal=x=>metric('goal',box(x,0,56,44)+' number text-[#75756d]','25:00',true)
  const chevron=x=>`<div class="${box(x,14,16,16)} arrow">${img('down',0,0,16,16)}</div>`
  const digit=(i,slot,top)=>`<label data-text-slot="${slot}${i}" data-format="int" data-charset="0123456789" data-binding-only="1"
    class="${box(-6,top-17,86,185)} counter text-center">${'2500'[i]}</label>`
  return `<main class="relative w-screen h-screen bg-[#f2eee5] text-[#1e1e1a]">
    <div ${address('playArea')} class="${box(0,0,800,480)}">
    <div class="${box(36,20,150,44)} logo">
      <div ${address('logo')} class="${box(0,8,31,31)}">${img('logo',0,0,31,31)}${img('logoBlue',0,0,31,31,true)}</div>
      <span class="${box(37,0,110,40)} brand">tempo</span>
    </div>
    <div class="${box(30,95,196,44)} liftMode">
    <button ${address('mode')} class="${box(0,0,145,44)} rounded-xl option">
      <div ${address('palette')} class="${box(9,17,10,10)} pulse rounded-full bg-[#f04416]"></div>
      <div ${address('status')} class="${box(27,0,169,44)}">
        <div ${address('modeNames')} class="${box(0,0,120,44)}">${names('')}</div>
        <div ${address('running')} class="${box(0,0,130,44)}" data-hidden="1">${names('中')}</div>
        <div class="${box(0,0,160,44)}" data-hidden="1"><span class="${box(0,0,92,44)} text-[17px] font-bold">已暂停</span>${goal(66)}</div>
        <div class="${box(0,0,130,44)}" data-hidden="1"><span class="${box(0,0,92,44)} text-[17px] font-bold">已完成</span>${chevron(60)}</div>
      </div>
    </button>
    </div>
    <div class="${box(30,136,329,146)} readout">
    ${times(4,i=>`<div class="${box([0,74,181,255][i],0,74,146)} overflow-hidden">
      <div data-id="${id.digits+i}" data-binding-only="1" class="${box(0,0,74,146)}">
        ${digit(i,'prior',-146)}${digit(i,'digit',0)}${digit(i,'prior',146)}
      </div>
    </div>`)}
    ${times(2,i=>`<div class="${box(155,41+47*i,19,19)} rounded-full bg-[#1b1b17]"></div>`)}
    </div>
    <div class="${box(38,305,299,56)} controls">
    <button ${address('toggle')} class="${box(0,0,163,56)} action">
      <div ${address('phase')} class="${box(0,0,163,56)}">
        ${times(4,i=>`<div class="${box(0,0,163,56)}" data-hidden="${+!!i}">
          ${img(i===1?'pause':'play',i===1||i===2?48:28,17,22,22)}
          ${i ? `<span class="${box(i===1||i===2?62:46,0,96,56)} text-[17px] text-center text-white font-bold">${labels[i]}</span>` :
          `<div ${address('ready')} class="${box(46,0,96,56)}">
            ${['开始专注','开始专注','开始休息','开始体验'].map((s,j)=>`<span class="${box(0,0,96,56)} text-[17px] text-center text-white font-bold" data-hidden="${+!!j}">${s}</span>`).join('')}
          </div>`}
        </div>`)}
      </div>
    </button>
    <button ${address('reset')} class="${box(175,0,56,56)} round">${img('reset',16,16,24,24)}</button>
    <button ${address('audio')} class="${box(243,0,56,56)} round">
      <div ${address('sound')} class="${box(16,16,24,24)}">${img('mute',0,0,24,24,true)}${img('sound',0,0,24,24)}</div>
    </button>
    </div>
    <button ${address('show')} class="${box(36,413,177,44)} option records rounded-xl">
      ${img('history',0,11,21,21)}
      <span class="${box(30,0,70,44)} text-[14px] text-[#595952]">本次专注</span>
      ${metric('focusMinutes',box(84,0,33,44)+' text-center text-[16px] font-bold','0')}
      <span class="${box(118,0,33,44)} text-[14px] text-[#595952]">分钟</span>
      ${img('up',152,13,17,17)}
    </button>
    </div>
    <div ${address('dialPages')} class="${box(349,15,450,450)}">
    <div class="${box(0,0,450,450)}">
      <div ${address('scale')} class="${box(0,0,450,450)}">
        ${scale(30)}${scale(60)}${scale(10)}
      </div>
      <div class="${box(0,0,450,450)}">
        ${times(30,i=>`<div data-id="${id.paper+i}" data-binding-only="1" class="${sector} leaf" style="transform:rotate(${i*12+6}deg)">
          ${img(Math.sin((12*i+6-45)*Math.PI/180)>0?'shade':'red',0,0,38,185)}${img('blue',0,0,38,185,true)}
        </div>`)}
      </div>
      <div ${address('edge')} class="${sector}">${paper}</div>
      <div ${address('hand')} class="${box(222,21,6,408)}">
        <div ${address('tip')} class="${box(0,0,6,18)} rounded-full bg-[#f04416]"></div>
      </div>
      <div class="${box(213,214,25,25)} rounded-full bg-[#bfbbb0]"></div>
      <div class="${box(213,213,24,24)} rounded-full bg-[#272621]"></div>
      <div class="${box(222,222,6,6)} rounded-full bg-[#fff8e4]"></div>
      <div class="${box(0,0,450,450)}" data-input-path="polyline ${arc}" data-hit-distance="151">
        <input type="range" ${address('dial')} min="0" max="1800" step="1" value="1500"/>
      </div>
    </div>
    <div class="${box(0,0,450,450)}" data-hidden="1">
      <div ${address('stamp')} class="${box(163,115,124,124)}">${img('stamp',0,0,124,124)}</div>
      <div ${address('caption')} class="${box(119,282,212,76)}">
        <span class="${box(0,0,212,32)} text-[18px] text-center font-bold">已收录至本次记录</span>
        <button ${address('records')} class="${box(46,32,120,44)} option rounded-xl">
          <span class="${box(20,0,70,44)} text-[14px] text-[#625e57]">查看记录</span>${img('up',85,13,18,18)}
        </button>
      </div>
    </div>
    </div>
    <div ${address('menu')} class="${box(0,0,800,480)}" data-hidden="1">
      <button ${address('dismiss')} class="${box(0,0,800,480)}"></button>
      <div ${address('popup')} class="${box(31,137,237,202)} layer">
        ${times(4,i=>`<button data-id="${id.options+i}" class="${box(7,7+47*i,223,47)} choice rounded-xl">
          <span class="${box(31,0,98,47)} text-[16px] font-bold">${presets[i].name}</span>
          <span class="${box(134,0,76,47)} text-[14px] text-right text-[#706e66]">${presets[i].initial} ${i===3?'秒':'分钟'}</span>
        </button>`)}
        <div ${address('check')} class="${box(13,22,17,158)}">${times(4,i=>img('check',0,47*i,17,17,!!i))}</div>
      </div>
    </div>
    <div ${address('details')} class="${box(0,0,800,480)} bg-[#f2eee5]" data-hidden="1">
      <div ${address('historyBody')} class="${box(0,0,800,480)}">
      <button ${address('back')} class="${box(32,19,112,46)} option rounded-xl">
        ${img('back',6,11,24,24)}<span class="${box(41,0,64,46)} text-[18px] font-bold">返回</span>
      </button>
      <span class="${box(38,110,133,46)} text-[29px] font-bold">本次专注</span>
      <label data-text-slot="minutes" data-charset="0123456789" data-format="int" class="${box(170,82,125,86)} text-[55px] font-bold text-[#f04416]">0</label>
      <span class="${box(296,111,58,46)} text-[17px]">分钟</span>
      ${metric('sessions',box(535,111,141,46)+' text-[17px] text-right','0')}
      <span class="${box(682,111,80,46)} text-[16px]">条记录</span>
      <div class="${box(38,177,724,1)} bg-[#ceccc4]"></div>
      <div ${address('entry')} class="${box(38,208,724,207)}">
        <div class="${box(0,0,724,207)}">
          <div class="${box(312,12,100,100)}" style="opacity:0.25;transform:rotate(-45deg)">${img('stamp',0,0,100,100)}</div>
          <span class="${box(100,122,524,44)} text-center text-[16px] text-[#666356]">每完成一段计时，这里就会留下一枚扇印。</span>
        </div>
        <div class="${box(0,0,145,195)}" data-hidden="1">
          ${img('stamp',22,0,100,100)}
          <span class="${box(0,105,145,32)} text-center text-[15px] font-bold">最近一次</span>
          ${metric('last',box(0,132,145,28)+' text-center number text-[#726e62]','--',true)}
        </div>
      </div>
      </div>
    </div>
    <div data-hidden="1" class="${box(0,0,100,60)}">
      ${readings.map(n=>metric(n,'w-[100px] h-[18px] text-[12px]')).join('')}
    </div>
  </main>`
}
function route(kind,name) {
  let hash=2166136261
  for(const c of `${kind}.i32.0.timer.${name}`) hash=Math.imul(hash^c.charCodeAt(0),16777619)
  return hash>>>0
}
// Both step sizes are derived from the damped response at a 16ms sample.
// For a pole r=exp(-k*dt), v' = r²*v + (1-r)²*(target-x).
// Integer weights use denominator 64. Start at rest with a half step.
// The final velocity bit does not need to update the division remainder.
function spring(){
  return `
    if(state === 0){
      work = target-angle;
      quad = velocity+velocity+velocity+velocity;
      part = quad+quad+quad+quad;
      if((work < 0 ? 0-work : work) < 160){
        work = part+part+work+work+work+(velocity===0 ? 0 : work+work);
      }else{
        work = part+part+part-quad-velocity+work+(velocity===0 ? 0 : work);
      }
      negative = work < 0;
      if(negative){work=0-work;}
      work = work+32;
      velocity = 0;
      ${[64,32,16,8,4,2,1].map(bit=>`if(${64*bit-1} < work){velocity=velocity+${bit};${bit===1?'':`work=work-${64*bit};`}}`).join('\n')}
      if(negative){velocity=0-velocity;}
      angle = angle+velocity;
      if(velocity===0 ? true : negative ? angle < target : target < angle){
        angle=target;
        velocity=0;
      }else{after(16,1004);}
    }
  `
}

export function behavior() {
  return `
  ${Object.keys(id).filter(k=>!['paper','digits','options','toggle','reset','dismiss','show','back','records','audio'].includes(k))
         .map(k=>`const ${k} = node(${id[k]});`).join('\n')}
  ${times(30,i=>`const sheet${i} = node(${id.paper+i});`)}
  let angle = 0;
  let drawn = -1;
  let target = 0;

  let quad = 0;
  let velocity = 0;
  let negative = false;
  let raw = -1;
  let work = 0;
  let part = 0;
  let color = 0;
  let accent = 0;
  let state = 0;
  let modal = false;
  let last = 1500;
  let direction = 0;
  let inhale = true;
  ${times(4,i=>`const digit${i} = node(${id.digits+i});let old${i} = ${'2500'[i]};`)}
  function secondsRead(n) {
    direction = n < last ? -146 : 146;
    last=n;
    after(48,1005);
  }
  ${['minutesPart','secondsPart'].map((name,k)=>`function ${name}Read(n){
    work = n;
    ${[10,1].map((unit,index)=>{
      const i=k*2+index
      const extract = unit===1 ? 'part = work;' : 'part = 0;'+[8,4,2,1]
        .filter(bit=>bit<=[6,9,5,9][i])
        .map(bit=>`if(${unit*bit-1} < work){part=part+${bit};work=work-${unit*bit};}`).join('\n')
      return `${extract}
      if(!(part === old${i})){
        setValue("prior${i}",old${i});
        setValue("digit${i}",part);
        set(digit${i},"offsetY",direction);
        animate(digit${i},"offsetY",0,66);
        old${i}=part;
      }`
    }).join('\n')}
  }`).join('\n')}
  function modeRead(n) {
    color = n === 2 ? 1 : 0;
    accent = color === 1 ? 0x3257dfff : ${0xf04416ff|0};
    drawn=-1;
    selectVisible(logo,color);
    ${times(30,i=>`selectVisible(sheet${i},color);`)}
    selectVisible(modeNames,n);
    selectVisible(running,n);
    selectVisible(ready,n);
    selectVisible(scale,n === 3 ? 2 : n === 1 ? 1 : 0);
    selectVisible(check,n);
    set(palette,"backgroundColor",accent);
    set(tip,"backgroundColor",accent);
  }
  function phaseRead(n) {
    state = n;
    angle=target;velocity=0;
    animate(scale,"opacity",n===1 ? 140 : 255,600);
    selectVisible(phase,n);
    selectVisible(status,n);
    setState(playArea,"checked",n===1);
    if(n===1){inhale=true;after(2400,1006);}
    set(palette,"backgroundColor",n===2 ? 0x898980ff : accent);
    selectVisible(dialPages,n===3 ? 1 : 0);
    setState(mode,"disabled",n===3 ? 0 : n);
    setState(dial,"disabled",modal ? true : !(n === 0));
    if(n===3){
      selectVisible(entry,1);
      set(stamp,"scale",55);
      set(stamp,"rotate",-600);
      set(stamp,"offsetY",48);
      animate(stamp,"scale",1612,214);
      animate(stamp,"rotate",30,214);
      animate(stamp,"offsetY",4,214);
      set(caption,"opacity",0);
      set(caption,"offsetY",23);
      after(340,1003);
    }
  }
  function exhale(){
    if(state===1){
      inhale=!inhale;
      setState(palette,"checked",inhale);
      after(2400,1006);
    }
  }
  function settle(){
    ${times(4,i=>`animate(digit${i},"offsetY",0,110);`)}
  }
  function finish(){
    if(state===3){
      animate(stamp,"scale",1500,350);
      animate(stamp,"rotate",0,350);
      animate(stamp,"offsetY",0,350);
      animate(caption,"offsetY",0,230);
      animate(caption,"opacity",255,300);
    }
  }
  function progressRead(n) {
    target=n;
    if(state===0){
      if(raw<0){setValue(dial,n);}
      after(16,1004);
    }else{angle=n;}
  }
  function step(){${spring()}}
  function present(move) {
    if(move===1){
      if(!(raw<0)){cancelTimer(1004);angle=raw;velocity=0;}
    }
    if(!(drawn===angle)){
      drawn=angle;
      ${times(30,i=>`setState(sheet${i},"checked",angle < ${60*(i+1)});`)}
      part = angle;
      ${[16,8,4,2,1].map(p=>`if (${p*60-1} < part) {part=part-${p*60};}`).join('\n')}
      set(hand,"rotate",angle+angle);
      selectVisible(edge,part === 0 ? 2 : color);
      set(edge,"rotate",angle+angle-part);
      work = part + part + part + part;
      work = work + work + work + work;
      set(edge,"scaleX",work+part-(part < 30 ? 0 : 15));
    }
  }
  function missing(){set(dialPages,"hidden",1);}
  function turn(n) {
    if(raw<0){raw=n;}
    else{raw = 900 < raw-n ? 1800 : 900 < n-raw ? 0 : n;}
    emit("timer.setProgress",raw);
  }
  function release(){
    if(!(raw<0)){after(16,1004);raw=-1;setValue(dial,target);}
    if(!modal){
      set(menu,"hidden",1);
      setState(status,"checked",false);
      setState(dial,"disabled",!(state===0));
    }
  }
  function focusMinutesRead(n){setValue("minutes",n);}
  function soundRead(n){selectVisible(sound,n);}
  function audioToggle(){emit("timer.toggleSound");}
  on(${id.audio},audioToggle);
  on(${route('sample','focusMinutes')},focusMinutesRead);
  function start(){emit("timer.toggle");}
  function restart(){emit("timer.reset");}
  function choose(){
    modal=true;set(menu,"hidden",0);setState(dial,"disabled",true);
    setState(status,"checked",true);
    set(popup,"offsetY",-5);animate(popup,"offsetY",0,130);
    set(popup,"opacity",0);animate(popup,"opacity",255,150);
  }
  function dismissMenu(){modal=false;}
  function history(){
    modal=true;set(details,"hidden",0);setState(dial,"disabled",true);
    set(details,"opacity",0);animate(details,"opacity",255,134);
    set(historyBody,"offsetY",23);animate(historyBody,"offsetY",0,180);
  }
  function closeHistory(){modal=false;set(details,"hidden",1);}
  ${times(4,i=>`function choose${i}(){modal=false;emit("timer.preset",${i});}`)}
  ${readings.map(n=>`on(${route('sample',n)},${n}Read);on(${route('absent',n)},missing);`).join('\n')}
  onChange(${id.dial},turn);on(1001,release);on(1002,present);on(1003,finish);on(1004,step);on(1005,settle);on(1006,exhale);
  on(${id.toggle},start);on(${id.reset},restart);
  on(${id.mode},choose);on(${id.dismiss},dismissMenu);
  on(${id.show},history);on(${id.records},history);on(${id.back},closeHistory);
  ${times(4,i=>`on(${id.options+i},choose${i});`)}
`
}
