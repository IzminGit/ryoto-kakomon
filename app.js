'use strict'
const $=s=>document.querySelector(s),main=$('main'),modal=$('dialog'),key='island-v1',day=(t=Date.now())=>new Date(t+32400000).toISOString().slice(0,10),time=t=>new Date(t+32400000).toISOString().slice(11,16),left=()=>Math.ceil((Date.parse('2027-01-13')-Date.parse(day()))/86400000)
// The index is the saved companion ID. Only append to this roster.
const squads=[
 ['開拓隊','みかん ソーダ サーモン わさび あずき もも ラムネ きなこ'],
 ['忍者隊','こはく しぐれ かげろう はやて しのぶ さくら すいれん いなずま'],
 ['海賊団','アンカー マリン ロブスター モス キャプテン コーラル アクア ゴールド'],
 ['魔法学校','かぼちゃ しずく あかね よもぎ すみれ いちご ひすい レモン'],
 ['お料理隊','プリン ソルト トマト バジル ベリー ピーチ ミント バター'],
 ['宇宙探査隊','マーズ アース フレア オリオン ネビュラ コメット コスモ サニー'],
 ['森の精霊','どんぐり ききょう もみじ ふたば りんどう つつじ あおば たんぽぽ'],
 ['雪山救助隊','マロン ブリザード ひばな もみのき こゆき マフラー つらら オーロラ'],
 ['発明クラブ','ギア スチーム ボルト ピストン ドリル コイル ターボ スパーク'],
 ['武将隊','とらまる あおい えんじん まつかぜ むらさき さくら丸 みなも きんたろう'],
 ['竜騎士団','ラヴァ サファイア ルビー ジェイド アメジスト ローズ パール トパーズ'],
 ['星の守護者','アルタイル リゲル アンタレス スピカ ベガ ミラ シリウス ポラリス']
]
const names=squads.flatMap(group=>group[1].split(' '))
const maxLevel=12,drawCost=30,squadSize=8
const buildings=['見張り台','青の工房','魔法の図書館','港の宿','黄金の城'],subjects=['数学','国語'],topics=[math,jp]
const p=Object.assign({coins:0,cat:0,level:[1],build:[],log:[],recent:{},skills:{},xp:0,volume:35,show:true,round:null,turn:0,days:{}},JSON.parse(localStorage.getItem(key)||'{}'))
p.level=names.map((_,i)=>p.level[i]??0)
const totalLevels=()=>p.level.reduce((sum,lv)=>sum+lv,0)
const threshold=group=>group<2?0:24+(group-1)*40
const opened=()=>squads.filter((_,group)=>threshold(group)<=totalLevels()).length
let album=Math.floor(p.cat/squadSize)
let page='home',sid=0,active=false,last=0,tick=0,phase=0,ac,toastId,reportDay=day(),subject=0,paused=false
const btn=(label,action,cls='',disabled=false)=>'<button class="'+cls+'" data-do="'+action+'" '+(disabled?'disabled':'')+'>'+label+'</button>',bar=x=>'<div class="track"><b style="width:'+Math.min(100,x*100)+'%"></b></div>',card=s=>'<section class="card">'+s+'</section>',wrap=s=>'<div class="pad">'+s+'</div>',split=(l,r)=>'<div class="split"><div>'+l+'</div><div>'+r+'</div></div>',escapeText=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;'),secs=ms=>Math.floor(ms/60000)+'分'+Math.floor(ms/1000%60)+'秒'
const usage=createUsage()
usage.log('起動','コイン'+p.coins+' 仲間'+p.level.filter(Boolean).length+'匹 '+(navigator.onLine?'オンライン':'オフライン'))
function toast(t){clearTimeout(toastId);$('#toast').textContent=t;toastId=setTimeout(()=>$('#toast').textContent='',2300)}
function save(){try{localStorage.setItem(key,JSON.stringify(p));return true}catch{toast('保存できません。空き容量を確認してください')}}
function sound(kind){
 if(!p.volume||!window.AudioContext)return
 try{ac??=new AudioContext();if(ac.state==='suspended')ac.resume()
 let sounds={tap:[410],yes:[670,1010],hint:[340,295],build:[140,190,130,460],win:[540,810,1080,1620],pop:[880,1200,1810],hit:[90,62,710]}
 ;(sounds[kind]||sounds.tap).forEach((f,i)=>{let z=ac.createOscillator(),v=ac.createGain(),t=ac.currentTime+i*.082
 z.type=f<200?'square':'sine';z.frequency.setValueAtTime(f,t);z.frequency.exponentialRampToValueAtTime(f*(kind==='hint'?.75:1.12),t+.09)
 v.gain.setValueAtTime(.001,t);v.gain.linearRampToValueAtTime(p.volume*.001,t+.008);v.gain.exponentialRampToValueAtTime(.0001,t+.155)
 z.connect(v).connect(ac.destination);z.start(t);z.stop(t+.16)})}catch{}
}
function picture(){let c=$('canvas');if(c)paint(c,p,phase,p.round?.mode,p.round?p.round.score/p.round.items.length:0)}
function scene(){return '<div class="scene"><canvas width="216" height="110" aria-label="開拓中のねこの島"></canvas>'+btn('⛺ はじまりの島　Lv.'+(1+Math.floor(p.xp/10)),'base')+'<span class="badge">🪙 '+p.coins+'</span>'+btn(names[p.cat]+' ！','pet','bubble')+'</div>'}
function show(html,where,nav=true){
 if(page!==where)usage.log('画面',usage.screen(page)+'→'+usage.screen(where))
 page=where;active=false
 $('header').innerHTML='<strong>🐾 ねこ開拓隊<span class="versionTag">Ver. '+RELEASE.version+'</span></strong><div class="line">'+btn(p.volume?'🔊':'🔇','sound')+btn('⚙ 設定','settings')+'</div>'
 $('nav').innerHTML=nav?['🏝️ 島','📚 練習','🏡 建築','🐾 仲間','📊 記録'].map((v,i)=>{let [icon,t]=v.split(' '),id=['home','train','base','pets','report'][i];return btn('<span>'+icon+'</span>'+t,id,where===id?'on':'')}).join(''):''
 main.className=where;main.innerHTML=html;picture();window.scrollTo(0,0);window.nekoUpdates?.render()
}
function pop(html){modal.innerHTML=wrap(html+btn('閉じる','close','flat'));if(!modal.open)modal.showModal()}
function sums(d){return p.log.filter(s=>s.d===d)}
const duration=d=>sums(d).reduce((n,s)=>n+s.ms,0)
function tile(ic,name,sub,act,cls=''){return btn('<i>'+ic+'</i><div>'+name+'<small>'+sub+'</small></div>',act,'tile '+cls)}
function home(){
 sid=0
 let ms=duration(day()),n=sums(day()).flatMap(s=>s.answers).length,days=left(),r=p.round,due=reviewKeys().length
 let tag=days>0?'入試まで あと'+days+'日':days===0?'今日は入試の日':'おつかれさま！'
 show(scene()+wrap(split('<h2>今日のミッション</h2>',p.show?'<span class="pill">'+tag+'</span>':'')+
 card(split('<b>⏱ 学習時間</b>','<b class="big">'+Math.floor(ms/60000)+'</b> / 60 分')+bar(ms/3600000)+split('<small>今日の挑戦　'+n+'問</small>','<small>'+(ms>=3600000?'目標達成！':Math.min(6,Math.floor(ms/600000))+' / 6 区間 ・ 10分ずつ')+'</small>'))+
 btn((r?'▶　冒険をつづける':'⚔　冒険に出発！')+'<small>'+(r?(r.pos+1)+' / '+r.items.length+' 問目':'数学と国語 ・ 3問で宝箱')+'</small>',r?'resume':'start mix','hero')+
 (p.exams.some(list=>list.some(pendingCount))?btn('📒 模試の間違いを復習','examList '+(p.exams[0].some(pendingCount)?0:1)+' 0','gold'):'')+
 btn('🚂　トロッコ探検　｜　宝石を運ぼう','start cart','mint')+
 '<div class="grid">'+tile('⛏️','数学の鉱山','計算から始める','start 0','blue')+tile('📜','国語の森','漢字とことば','start 1','pink')+tile('🛡️','防衛戦','5問で島を守る','start fight','mint')+tile('💎','おさらい',due?'復習 '+due+'単元':'これまでの苦手','start review','gold')+'</div>'+
 split('<small>🪙 10分ごとに追加で30枚！</small>',btn('単元別・模試 →','train','flat'))+card('<h3>🗓 1月13日までの作戦</h3><p>'+strategy()+'</p><small>朝・夕・夜に20分ずつ。10分ごとにひと息つこう。紙と鉛筆も用意してね。</small>')),'home')
}
function strategy(){let n=left();return n>10?'まずは九九と正負の数。国語は漢字とことわざから！':n>8?'分数と累乗、季語を練習しよう。':n>6?'文字式・代入と現代仮名遣いに挑戦。':n>4?'方程式・平方根と短文読解を強化しよう。':n>2?'因数分解と関数に挑戦。長文は段落ごとに読もう。':n>1?'40分の模試で力試し。間違えた型をおさらい。':'できる問題を少しだけ確認。早めに休もう。'}
function skill(key){return p.skills[key]||{streak:0,count:0,due:'',ok:0}}
function reviewKeys(all=false){return Object.keys(p.skills).filter(k=>skill(k).due&&(all||skill(k).due<=day())).sort((a,b)=>skill(a).due.localeCompare(skill(b).due))}
function train(s=subject){
 subject=+s
 show(wrap('<h1>📚 練習と力試し</h1><div class="row">'+subjects.map((t,i)=>btn(t,'train '+i,i===subject?'dark':'')).join('')+'</div>'+
 btn('📒 模試の復習ノート','examList '+subject+' 0','mint')+
 card('<h3>🐾 集中レッスン</h3>'+(subject?
 '<small>「ゑ」「は行」「やう」の読み方を覚えよう。</small>'+btn('現代仮名遣い 5問','start kana','mint'):
 '<small>ノートで計算して、途中の数を入れてみよう。</small>'+btn('平方の差で因数分解','start square','mint')+btn('分数・文字式・小数の方程式','start fraction','blue')+btn('関数の代入と直線の式','start slope','gold')))+
 card('<h3>'+subjects[subject]+'の模擬試験</h3><small>40分・'+(subject?'33':'20')+'問。終了後に答え合わせ。数学の途中式サポートは支援扱い。中断中も時計は進みます。</small>'+btn('模試に挑む','start mock '+subject,'gold'))+
 '<h2>単元を選んで3問</h2><small>まずは選択式。自信がついたら入力式も試そう。</small>'+topics[subject].map((v,i)=>{let z=skill(subject+'-'+i);return card(split('<b>'+(i+1)+'　'+v+'</b>','<small>初回正解 '+z.ok+'/'+z.count+'</small>')+bar(z.ok/(z.count||1))+'<div class="row">'+btn('練習','start unit '+subject+' '+i,'mint')+btn('実戦','start hard '+subject+' '+i,'blue')+'</div>')}).join('')),'train')
}
function make(s,i,hard=false,j){
 let key=s+'-'+i,lasts=p.recent[key]||[],q
 if(s){let arr=sets[i].map((_,k)=>k);j??=pick(arr.filter(k=>!lasts.includes(k)));if(j==null)j=pick(arr);q=language(i,j)}
 else for(let tries=0;tries<10;tries++){q=calc(i,!hard&&skill(key).streak<3,hard);j=q.title;if(!lasts.includes(j))break}
 p.recent[key]=[j,...lasts].slice(0,s?Math.min(12,sets[i].length-1):6)
 return {...q,s,i,key,input:hard&&(!s||[0,1,4].includes(i)||i===6&&q.title.includes('抜き出')),hinted:false,wrong:0}
}
function choose(s,avoid=[]){
 let order=s?[0,2,3,4,1,5,6,7,8]:[0,1,2,3,4,5,6,7,9,11,8,10,12,13,14,15,16]
 let index=order.findIndex(i=>skill(s+'-'+i).streak<2)
 if(index<0)index=order.length-1
 let i=pick([order[index],order[index],order[Math.max(0,index-1)],order[Math.min(order.length-1,index+1)]])
 if(avoid.includes(i))i=order.find(z=>!avoid.includes(z)&&skill(s+'-'+z).streak<2)??pick(order.filter(z=>!avoid.includes(z)))
 return make(s,i,skill(s+'-'+i).streak>=3&&Math.random()<.55)
}
// Separate practice history from rewards. The same topic shares a cooldown
// across practice and written modes, including a restart from the island.
p.locks ??= {}
function course(mode,s,i){
 if(mode==='unit'||mode==='hard')return 'topic-'+s+'-'+i
 return mode==='mock'?'mock-'+s:mode
}
function courseOf(r){return course(r.mode,r.items[0].s,r.items[0].i)}
function remaining(id){return Math.max(0,Math.ceil(((p.locks[id]?.end||0)-Date.now())/1000))}
function lockedLabel(n){return '🔒 あと '+Math.floor(n/60)+':'+String(n%60).padStart(2,'0')}
function refreshLock(){
 const button=$('#again')
 if(!button)return
 const left=remaining(button.dataset.id)
 button.disabled=left>0
 button.textContent=left?lockedLabel(left):'もう一度'
 $('#unlock').hidden=!left
}
setInterval(refreshLock,500)
function claim(q,r){
 const d=day(),id=courseOf(r)
 if(p.rewards?.date!==d)p.rewards={date:d,seen:{}}
 const token=JSON.stringify([q.key,q.title,q.body||'',q.a])
 if(p.rewards.seen[token])return false
 p.rewards.seen[token]=true
 for(const [k,lock] of Object.entries(p.locks)){
  if(!remaining(k)||(k!==id&&++lock.progress>=3))delete p.locks[k]
 }
 // Prevent repeatedly abandoning the run after the easiest question.
 p.locks[id]={end:Date.now()+180000,progress:0}
 return true
}
function start(mode,s,i,force){
 const id=course(mode,s,i)
 if(remaining(id)){
  usage.log('ロック',usage.courseName(mode,s,i)+' 残り'+remaining(id)+'秒')
  pop('<h2>'+lockedLabel(remaining(id))+'</h2><p>別のコースで今日まだ正解していない問題にあと'+(3-p.locks[id].progress)+'問正解すると、すぐに遊べるよ。</p>'+btn('別の単元を選ぶ','train','mint')+(p.round?btn('中断した冒険に戻る','resume'):''))
  return
 }
 if(mode==='review'&&!reviewKeys(true).length){usage.log('おさらい対象なし');toast('苦手の記録はまだないよ。まずは冒険へ！');return}
 if(p.round&&!force){pop('<h2>途中の冒険があります</h2><p>新しく始めると、途中の冒険には戻れません。解答済みの記録とコインは残ります。</p>'+btn('続きから遊ぶ','resume','mint')+btn('新しく始める','replace '+mode+' '+(s||0)+' '+(i||0)));return}
 if(force&&p.round)usage.round("切替破棄")
 s=+s;i=+i
 let items=[],due=reviewKeys(),pool=reviewKeys(true)
 if(['square','fraction','slope','kana'].includes(mode))items=trainingSet(mode)
 else if(mode==='mock'){
 if(!s)items=[2,3,4,5,6,7,8,7,9,10,10,10,11,11,12,13,14,15,15,16].map((k,index)=>{
 let q=make(0,k,true)
 if(index===9||index===17)Object.assign(q,calc(k,true,true))
 if(index===7){
 let a=pick([2,4,5]),b=num(2,7)
 Object.assign(q,question('('+a+'x ＋ 1)/3 ＋ (x − '+b+')/2', '('+(2*a+3)+'x-'+(3*b-2)+')/6','分母を6にそろえよう。','分子は 2('+a+'x＋1)＋3(x−'+b+')。xの項と数だけの項をまとめよう。',['選択肢なし']))
 }
 return q
 })
 else {
 let ids=shuffle(words.map((_,k)=>k)),st=num(0,1)*3
 const add=(k,n)=>shuffle(sets[k].map((_,j)=>j)).slice(0,n).forEach(j=>items.push(make(1,k,true,j)))
 ids.slice(0,6).forEach((j,k)=>items.push(make(1,k<3?0:1,true,j)))
 for(let j=0;j<3;j++)items.push(make(1,8,true,st+j))
 add(5,3);add(6,5);add(7,1);[2,3,4].forEach(k=>add(k,5))
 }
 }else if(mode==='cart'){
 let a=num(2,6),b=num(1,a-1),c=num(2,4),d=num(2,6)
 let order=pick([true,false]),track=order?'赤':'青'
 items=[
 {...question('地下'+a+'階から '+b+'階分上がろう！',b-a,'地上は0。地下はマイナス。右のボタンで上がるよ。','−'+a+' ＋ '+b+' ＝ '+(b-a)+'。エレベーターで上がると数字は大きくなるよ。'),s:0,i:2,key:'0-2',cart:-a,origin:-a,wrong:0},
 {...question('安全な線路を選ぼう',order?'青':'赤','「しかし」の後に注目。',track+'の橋は重い荷物に耐えられない。反対の線路なら安全だよ。',[track],track+'の橋は近道だ。しかし、重い鉱石を積んでいると渡れない。今の荷台は鉱石でいっぱいだ。'),s:1,i:6,key:'1-6',wrong:0,rail:true},
 {...question('宝石'+c*d+'個を'+c+'台に同じ数ずつ。1台に何個のせる？',d,c+'に何をかけると'+c*d+'になるかな？',c*d+' ÷ '+c+' ＝ '+d+'。'+d+'個ずつでぴったり！'),s:0,i:1,key:'0-1',wrong:0,load:c}
 ]
 }else for(let k=0;k<(mode==='fight'?5:3);k++){
 let rev=mode==='review'?pool[k%pool.length]:mode==='mix'&&k===1?due[0]:null
 if(mode==='unit'||mode==='hard')items.push(make(s,i,mode==='hard'))
 else if(rev)items.push(make(...rev.split('-').map(Number)))
 else {
 let sub=['0','1'].includes(mode)?+mode:(p.turn+k)%2
 if(mode==='mix'&&k===2&&items.every(q=>q.s===items[0].s))sub=1-items[0].s
 items.push(choose(sub,items.filter(q=>q.s===sub).map(q=>q.i)))
 }
 }
 p.turn++;p.round={items,mode,pos:0,score:0,earned:0,end:mode==='mock'?Date.now()+2400000:0};save();resume(true)
}
function resume(fresh=false){
 if(!p.round)return home()
 usage.round(fresh?'開始':'再開','コイン'+p.coins)
 usage.questionEvent(fresh?'出題':'再表示')
 sid=Date.now();quiz()
}
function session(t=Date.now()){
 let s=p.log.at(-1),d=day(t)
 if(!s||s.id!==sid||s.d!==d){s={id:sid,d,start:t,end:t,ms:0,answers:[]};p.log.push(s)}
 return s
}
function record(t=Date.now()){
 if(!active||!sid)return
 let stop=Math.min(t,last+90000,p.round?.end||Infinity)
 if(stop>tick){
 const q=p.round?.items[p.round.pos]
 if(q){
  const field=q.result?'explainMs':'workMs'
  q[field]=(q[field]||0)+stop-tick
 }
 let a=tick
 while(a<stop){let b=Math.min(stop,Date.parse(day(a))+54000000),s=session(a);s.end=b;s.ms+=b-a;a=b}
 }
 tick=t
}
function awaken(){record();last=tick=Date.now();if(paused){paused=false;usage.round('計測再開');toast('計測を再開しました')}}
for(let ev of ['pointerdown','keydown','scroll'])document.addEventListener(ev,awaken,{passive:true})
document.addEventListener('visibilitychange',()=>{
 usage.log(document.hidden?'背景へ':'復帰',usage.screen(page))
 if(document.hidden){record();active=false;save()}else if(page==='quiz'&&!modal.open){last=tick=Date.now();active=true;timer()}})
window.addEventListener('pagehide',()=>{record();save()})
function timer(){
 let r=p.round;if(!r)return
 if(r.end&&Date.now()>=r.end&&page==='quiz'){finish();return}
 if(page!=='quiz')return
 record()
 let el=$('#clock')
 if(el)el.textContent=r.end?new Date(r.end-Date.now()).toISOString().slice(14,19):secs(duration(day()))
 if(active&&Date.now()-last>90000&&!paused){paused=true;usage.round('90秒無操作');toast('計測を一時停止中。タップで再開')}
}
setInterval(()=>{if(!document.hidden){timer();if(active)save()}},1000)
setInterval(()=>{if(!document.hidden&&!matchMedia('(prefers-reduced-motion: reduce)').matches){phase++;picture()}},300)
function figure(q){
 let d=q.diagram
 if(!d)return ''
 if(d==='lift')return '<div class="center hint">🛗 地上 ＝ 0<br>← 地下　−2　−1　0　1　2　地上より上 →</div>'
 let circle=d.startsWith('circle'),ang=Number(d.slice(6))*Math.PI/90
 return '<svg viewBox="0 0 200 135" width="200" fill="none" stroke="#18364a" stroke-width="2">'+(circle?'<circle cx="100" cy="70" r="58"/><path d="M42 70 L'+(100+58*Math.cos(ang))+' '+(70-58*Math.sin(ang))+' L158 70Z"/><g stroke="none" fill="#18364a"><text x="25" y="75">A</text><text x="162" y="75">B</text><text x="'+(98+58*Math.cos(ang))+'" y="'+(66-58*Math.sin(ang))+'">C</text></g>':'<path d="M30 15 V115 H164 Z M30 105 H40 V115"/><text x="104" y="57" stroke="none" fill="#18364a">?</text>')+'</svg>'
}
function quiz(){
 let r=p.round;if(!r)return home()
 if(r.end&&Date.now()>=r.end)return finish()
 let q=r.items[r.pos],done=!!q.result
 let pad=q.s?'':'<div class="tabs">'+['−','+','/','x','²','√','(',')','=',',','⌫'].map(x=>btn(x,'key '+x,'blue')).join('')+'</div>'
 let input=q.input?'<form><input id="answer" type="text" maxlength="70" '+(!q.s&&/^-?\d+$/.test(q.a)&&+q.a>=0?'inputmode="numeric"':'')+' placeholder="答えを入力" autocomplete="off" aria-label="答え">'+pad+'<p><small>'+(q.s?q.i===1?'紙に書いてから入力。変換できても紙で確認しよう':'ひらがな、または指定された文字で入力':'数値は単位なし。分数は 2/3、二乗は ^2、解はカンマ区切り。')+'</small></p><button class="dark" style="width:100%">決定</button></form>':'<div class="grid opts '+(q.opts.some(o=>o.length>8)?'one':'')+'">'+q.opts.map((o,n)=>btn(o,'answer '+n)).join('')+'</div>'
 if(q.cart!=null)input='<div class="mine"><div id="tracks"></div><div class="row">'+btn('−1 下る','move -1')+btn('＋1 上る','move 1')+'</div></div>'+btn('ここで停車！','stop','gold')
 if(q.rail)input='<div class="grid opts">'+q.opts.map((o,n)=>btn('🚂 '+o+'の線路','answer '+n,o==='青'?'blue':'pink')).join('')+'</div>'
 if(q.load)input='<div class="center big">'+('🚃'.repeat(q.load))+'</div>'+input
 let help=!r.end?btn(q.hinted?(q.input?'選択肢で挑戦':'ヒント表示中'):'💡 ヒント',q.hinted?'choices':'hint','flat',q.hinted&&!q.input):''
 const assist=!done&&!q.s&&checkpoints(q).length
 const panel=assist&&(!r.end||q.guided)?stepPanel(q):''
 if(assist&&r.end&&!q.guided)input+=btn('解き方・途中式サポート（支援扱い）','guided','mint')
 if(panel)input=panel
 else if(q.stage)input='<small>✓ 途中式 '+q.stage+'か所を確認。最後の答えを入れよう。</small>'+input
 const redo=r.mode==='redo'
 if(redo&&q.hinted&&!done)input=teach(q)+(q.lastOption?'<small>「'+escapeText(q.lastOption)+'」は違ったね。ほかの候補を比べよう。</small>':'')+input
 if(q.opts.length<2&&q.input&&q.hinted)help=''
 let feedback=done?'<div class="card '+(q.result==='skip'?'wrong':'good')+'"><h2>'+(q.result==='skip'?'次に試そう':(q.result==='ok'?'大正解！':'できた！')+(q.repeat?' 今日の報酬は獲得済み':' ＋10 🪙'))+'</h2><b>答え　'+q.a+'</b><p>'+q.why+'</p>'+(redo?teach(q):'')+lessonBreakdown(q)+btn(r.pos+1===r.items.length?'宝箱を開ける 🎁':'次へ →','next','hero')+'</div>':(q.hinted&&!panel&&!r.end?'<div class="hint">💡 '+q.hint+'</div>':'')+input+'<div class="split">'+(panel?'':help)+btn(r.end?'未回答で次へ':'解説を見る・パス','pass','flat')+'</div>'
 show((r.end?'':scene())+wrap(split(btn('‹ 中断','pause','flat'),'<b>'+(r.pos+1)+' / '+r.items.length+'</b>　⏱ <span id="clock"></span>')+bar((r.pos+(done?1:0))/r.items.length)+
 split('<span class="pill">'+subjects[q.s]+' ・ '+topics[q.s][q.i]+'</span>',redo?'復習・元の問'+q.number:r.end?'模試':r.mode==='fight'?'敵 HP '+(r.items.length-r.score):'🪙 '+p.coins)+
 (q.body?card('<p class="story">'+q.body+'</p>'):'')+figure(q)+(redo&&!done?'<small>🐾 '+names[p.cat]+'と挑戦！　'+(q.stars?'今度は自分の力で解いてみよう。':'困ったらヒントを使ってね。')+'</small>':'')+'<h1 class="q">'+q.title+'</h1>'+lessonButton(q,r)+feedback+(r.end?btn('ここで採点する','end','flat'):'')),'quiz',false)
 active=!document.hidden;tick=last=Date.now();paused=false;timer()
 if(done&&q.result!=='skip'&&!q.repeat){
 let scene=$('.scene')
 if(scene)scene.insertAdjacentHTML('beforeend','<div class="spark">✦　＋10 🪙　✦</div>')
 }
 if(!done&&q.cart!=null)tracks(q)
 if(done&&q.body.length>140)$('.quiz .card:last-child')?.scrollIntoView()
}
function tracks(q){
 $('#tracks').innerHTML=Array.from({length:9},(_,i)=>{let v=i-6;return '<div class="'+(q.cart===v?'here':'')+'">'+(q.cart===v?'🚂':q.origin===v?'⚑':'·')+'<br>'+v+'</div>'}).join('')
}
function normalize(s){return s.normalize('NFKC').replace(/[ー−–]/g,'-').replace(/\s|\^/g,'').replace(/^x=/,'').replaceAll('、',',').toLowerCase()}
function correct(q,v){
 let a=normalize(q.a),x=normalize(v)
 if(a===x)return true
 if(q.s)return false
 if(q.i===10){x=x.replace(/\)[×*]\(/g,')(');if(a===x)return true}
 if(q.i===15&&a.startsWith('y=')&&a.slice(2)===x)return true
 if(q.i===12)x=x.replaceAll('x=','')

 if(q.i===12)return a.split(',').sort().join()==x.split(',').sort().join()
 if(q.i===10&&a.includes(')('))return a.split(')(').map(z=>z.replace(/[()]/g,'')).reverse().map(z=>'('+z+')').join('')===x
 let val=s=>{if(!/^-?\d+(\/\d+)?$/.test(s))return NaN;let [m,n=1]=s.split('/');return m/n}
 return val(x)===val(a)
}
function answer(v,pass=false){
 let r=p.round,q=r.items[r.pos];if(q.result)return
 if(r.end&&Date.now()>=r.end)return finish()
 record()
 let ok=!pass&&correct(q,v),first=ok&&!q.hinted&&!q.wrong
 if(!ok&&!pass&&!r.end){
 usage.questionEvent('誤答・ヒント表示','retry',v)
 if(r.mode==='redo'&&!q.input)q.lastOption=q.opts.find(o=>o===v)
 q.wrong++;q.hinted=true;sound('hint');save();quiz()
 if(q.s&&q.i===4){
 const h=$('.quiz .hint')
 const i=[...q.a].findIndex((ch,k)=>ch!==v[k])
 if(h)h.textContent='💡 '+(i<0?'最後の文字の後に余分な文字がないか見直そう。':(i+1)+'文字目に注目。')+' '+q.hint
 }
 if(q.wrong>=2){let h=$('.quiz .hint');if(h)h.innerHTML+=' <br>もう一歩！ '+q.why}
 if(q.body.length>140)$('.quiz .hint')?.scrollIntoView({block:'center'})
 toast('もう一度！ ヒントを見てみよう');return
 }
 let s=session(),z=skill(q.key)
 let result=q.result=pass?'skip':first?'ok':ok?'help':'miss'
 q.given=pass?'':v
 s.end=Date.now();s.answers.push({t:Date.now(),s:q.s,i:q.i,result,title:q.title,answer:q.a,tries:q.wrong+1,choice:!q.input})
 if(first){z.ok++;z.streak++;if(z.due&&z.due<=day()){z.stage=(z.stage||0)+1;z.due=z.stage>=3?'':day(Date.now()+[0,3,7][Math.min(2,z.stage)]*86400000)}}else{z.streak=0;z.stage=0;z.due=day(Date.now()+86400000)}
 z.count++;p.skills[q.key]=z
 if(ok){
  r.score++
  q.repeat=!claim(q,r)
  if(!q.repeat){p.xp++;p.coins+=10;r.earned+=10}
 }
 if(r.mode==='redo')markReview(r,q)
 usage.questionEvent('確定',result,v)
 save()
 if(r.end)return next()
 sound(ok?r.mode==='fight'?'hit':'yes':'hint');quiz()
}
function next(){
 let r=p.round;if(!r.items[r.pos]?.result)return
 record()
 if(!r.end)usage.round('解説表示終了',((r.items[r.pos].explainMs||0)/1000).toFixed(1)+'秒')
 if(r.pos+1>=r.items.length)return finish()
 r.pos++;usage.questionEvent('出題');save();quiz()
}
function finish(){
 let r=p.round;if(!r)return
 record();active=false;sid=0
 if(modal.open)modal.close()
 const id=courseOf(r)
 if(r.earned>0)p.locks[id]={end:Date.now()+180000,progress:0}
 let bonus=r.earned>0?num(3,10):0;let milestone=Math.floor(Math.min(duration(day()),3600000)/600000),extra=r.earned?Math.max(0,milestone-(p.days[day()]||0))*30:0
 if(extra)p.days[day()]=milestone;p.coins+=bonus+extra
 usage.round('完了',(r.end&&Date.now()>=r.end?'時間切れ ':r.end&&!r.items.at(-1).result?'途中採点 ':'')+'正解'+r.score+' 獲得'+(r.earned+bonus+extra)+' 残高'+p.coins)
 const exam=r.end?archiveExam(r.items):r.mode==='redo'?p.exams[r.items[0].s][r.bookIndex]:null
 p.round=null;save();sound('win')
 let retry=r.items.filter(q=>q.result!=='ok'),first=r.items.length-retry.length,ms=duration(day())
 show(wrap(card('<div class="center"><div style="font-size:54px">'+(r.end?'📝':bonus?'🎁':'🐾')+'</div><h1>'+(r.end?'模試の結果':r.mode==='redo'?'復習おつかれさま！':r.mode==='fight'&&r.score===5?'防衛成功！':'冒険おつかれさま！')+'</h1><p class="big">'+first+' / '+r.items.length+' 問</p><p>ヒントなしで初回正解</p>'+(extra?'<p>10分達成！ ＋'+extra+' 🪙　ひと休みしよう</p>':'')+'<p>獲得 🪙 '+(r.earned+bonus+extra)+'　うち宝箱 ＋'+bonus+'</p></div>'+bar(ms/3600000)+'<small>今日 '+secs(ms)+' / 60分　'+(ms>=3600000?'目標達成！':'疲れたらひと休みしよう。')+'</small>')+
 (exam?examCard(exam,r.bookIndex||0):'')+
 (r.mode==='redo'?btn('島に戻る','home','mint'):'<div class="row">'+btn('島に戻る','home','mint')+'<button id="again" class="gold" data-id="'+id+'" data-do="start '+r.mode+' '+r.items[0].s+' '+r.items[0].i+'">もう一度</button></div><div id="unlock" class="hint">同じコースは3分休憩。別のコースで今日初めて正解する問題が3問あれば、すぐ解除！</div><small>同じ問題のコインと経験値は1日1回。解き直しも学習記録に残るよ。</small>')+btn('別の単元へ','train','blue')+btn('🐾 仲間くじへ　🪙 '+p.coins,'pets')+
 (r.end?'<p>支援後の正解 '+r.items.filter(q=>q.result==='help').length+'問。自力正解とは別に集計。</p>':'')+
 '<h2>答え合わせ</h2>'+r.items.map((q,i)=>card('<small>'+(i+1)+'　'+topics[q.s][q.i]+'</small>'+(q.body?'<details><summary>本文</summary><p class="story">'+q.body+'</p></details>':'')+'<b>'+q.title+'</b><p>'+(q.result==='ok'?'✅':q.result==='help'?'💡':'🔍')+' '+escapeText(q.given||'未回答')+'　正解 '+q.a+'</p><small>'+q.why+'</small>'+lessonBreakdown(q))).join('')),'result')
 refreshLock()
}
function base(){
 show(scene()+wrap(split('<h1>島を開拓しよう</h1>','🪙 '+p.coins)+'<p>好きな順に建てよう。建物は島に残るよ。</p>'+buildings.map((v,i)=>card(split('<b>'+['🗼','🔨','📚','⚓','🏰'][i]+' '+v+'</b>',p.build.includes(i)?'完成！':btn('建てる 🪙 '+(30+i*20),'buy '+i,'gold',p.coins<30+i*20)))).join('')+btn('🛡 防衛戦へ','start fight','hero')),'base')
}
function pets(){
 const total=totalLevels(),limit=names.length*maxLevel,unlocked=opened()
 const found=p.level.filter(Boolean).length,maxed=p.level.filter(l=>l===maxLevel).length
 const next=unlocked<squads.length?'あと'+(threshold(unlocked)-total)+'回で「'+squads[unlocked][0]+'」が登場！':'全チーム解放！'
 const options=squads.map(([label],j)=>{
  const count=p.level.slice(j*8,j*8+8).filter(Boolean).length
  return '<option value="'+j+'" '+(album===j?'selected':'')+'>'+(j>=unlocked?'🔒 ':'')+(j+1)+'　'+label+'　'+count+'/8</option>'
 }).join('')
 const cards=names.slice(album*8,album*8+8).map((name,index)=>{
  const id=album*8+index,lv=p.level[id],selected=p.cat===id
  return '<div class="card member center '+(lv===maxLevel?'maxed':'')+'"><small>No.'+String(id+1).padStart(3,'0')+'</small>'+
   '<img alt="" class="cat '+(lv?'':'unknown')+'" src="'+portrait(id,3,lv)+'"><b>'+(lv?name:'？？？')+'</b>'+
   '<small>'+(lv===maxLevel?'👑 MAX':lv?'Lv.'+lv+' / '+maxLevel:album>=unlocked?'未解放':'未発見')+'</small>'+bar(lv/maxLevel)+
   btn(selected?'相棒':lv?'相棒にする':'未加入','cat '+id,selected?'mint':'',!lv||selected)+'</div>'
 }).join('')
 show(wrap(split('<h1>ねこ図鑑</h1>','🪙 '+p.coins)+
  card(split('<b>仲間 '+found+' / '+names.length+'</b>','👑 最大Lv. '+maxed+'匹')+bar(total/limit)+
  '<small>合計Lv. '+total+' / '+limit+'　・　'+unlocked+' / '+squads.length+'チーム</small><b>'+next+'</b>')+
  btn(total===limit?'🏆 全員が最高レベル！':'🎁 仲間くじ　'+drawCost+' 🪙','draw','hero',p.coins<drawCost||total===limit)+
  '<small>必ず仲間が増えるか、Lv.が1上がるよ。Lv.3で王冠、6で翼、9で星、12で虹のオーラ！</small>'+
  '<div class="albumNav">'+btn('‹','album -1','',album===0)+'<select id="album" aria-label="チームを選択">'+options+'</select>'+btn('›','album 1','',album===squads.length-1)+'</div>'+
  (album>=unlocked?'<div class="hint">合計Lv.'+threshold(album)+'で解放。あと'+(threshold(album)-total)+'回！</div>':'')+
  '<div class="grid">'+cards+'</div>'),'pets')
}
function switchAlbum(index){
 const y=window.scrollY
 usage.log('チーム閲覧',squads[index][0]);album=index;pets();window.scrollTo(0,y)
}
function draw(){
 if(p.coins<drawCost)return
 const before=opened(),end=before*squadSize
 const ids=p.level.slice(0,end).map((_,i)=>i).filter(i=>p.level[i]<maxLevel)
 if(!ids.length)return
 // Welcome each newly opened squad with a guaranteed first recruit.
 const fresh=ids.filter(i=>i>=end-squadSize)
 const i=pick(fresh.length===squadSize&&fresh.every(j=>!p.level[j])?fresh:ids)
 p.level[i]++;p.coins-=drawCost;album=Math.floor(i/squadSize)
 usage.log('ガチャ',names[i]+' Lv.'+p.level[i]+' 残高'+p.coins+(opened()>before?' チーム解放':''))
 save();pets();reveal(i,opened()>before)
}
function stats(list){
 let a=list.flatMap(s=>s.answers),n=a.filter(x=>x.result!=='skip'),ms=list.reduce((t,s)=>t+s.ms,0)
 return {a,ms,n:n.length,m:n.filter(x=>!x.s).length,j:n.filter(x=>x.s).length,ok:n.filter(x=>x.result==='ok').length,h:n.filter(x=>x.result==='help').length,skip:a.length-n.length}
}
function brief(list){
 let z=stats(list);return secs(z.ms)+'　'+z.n+'問（数学'+z.m+'・国語'+z.j+'）\n初回正解 '+z.ok+'　ヒント・再挑戦で正解 '+z.h+'　未正解 '+(z.n-z.ok-z.h)+'　パス '+z.skip
}
function reportText(start=reportDay){
 let rows=p.log.filter(s=>s.d>=start&&s.d<=reportDay)
 return ['ねこ開拓隊　学習記録',start===reportDay?start:start+' 〜 '+reportDay,'合計 '+brief(rows),...rows.map(s=>s.d.slice(5)+' '+time(s.start)+'〜'+time(s.end)+'　'+brief([s])+'\n'+[...new Set(s.answers.map(a=>topics[a.s][a.i]))].join('・')),'時間は目安（日本時間）'].join('\n\n')
}
function report(d=reportDay){
 reportDay=d;let list=sums(d),z=stats(list),days=Array.from({length:7},(_,i)=>day(Date.parse(d)-(6-i)*86400000)),week=stats(p.log.filter(s=>days.includes(s.d))),w=reviewKeys(true)
 show(wrap(split('<h1>学習記録</h1>',btn('今日','today','flat'))+
 '<div class="row">'+btn('‹','date -1')+'<input id="date" type="date" style="flex:4" value="'+d+'" max="'+day()+'">'+btn('›','date 1','',d>=day())+'</div>'+
 btn('📒 模試の復習ノート','examList '+(p.exams[1][0]?.when>(p.exams[0][0]?.when||0)?1:0)+' 0','blue')+
 btn('改善用ログを開く ・ Codex','usage','mint')+
 card(split('<h2>'+secs(z.ms)+'</h2>',list.filter(s=>s.answers.length).length+'回 ・ '+z.n+'問')+bar(z.ms/3600000)+'<div class="row center"><div class="blue">数学 '+z.m+'問</div><div class="pink">国語 '+z.j+'問</div></div><p>初回正解 '+z.ok+'　ヒント・再挑戦 '+z.h+'<br>未正解 '+(z.n-z.ok-z.h)+'　パス '+z.skip+'</p><small>問題・解説を開いていた時間の目安。画面を閉じた時間、建築、90秒を超える無操作は除外。選択式を含み、パスは問題数に含みません。</small>')+
 '<div class="row">'+btn('この日分を共有','share 1','mint')+btn('7日分を共有','share 7','blue')+'</div><small>このブラウザに保存中。共有ボタンから保護者のスマホへ送れます。自動送信はしません。</small>'+
 card('<h3>選んだ日までの7日間</h3><b>'+secs(week.ms)+'・'+week.n+'問</b>'+days.map(k=>'<div class="row"><small>'+k.slice(5)+'</small><div style="flex:3">'+bar(duration(k)/3600000)+'</div><small>'+Math.floor(duration(k)/60000)+'分</small></div>').join(''))+
 '<h2>いつ・何を学んだ？</h2>'+(list.length?list.slice().reverse().map(s=>card(split('<b>'+time(s.start)+' 〜 '+time(s.end)+'</b>',secs(s.ms))+'<p>'+[...new Set(s.answers.map(a=>topics[a.s][a.i]))].join('・')+'</p><details><summary>解答の内訳（'+s.answers.length+'件）</summary>'+s.answers.map(a=>'<hr><small>'+time(a.t)+'　'+({ok:'初回正解',help:'ヒント・再挑戦',skip:'パス',miss:'未正解'})[a.result]+' ・ '+(a.choice?'選択':'入力')+'</small><p>'+a.title+'</p><small>正解 '+a.answer+'</small>').join('')+'</details>')).join(''):'<p>この日の記録はありません。</p>')+
 card('<h3>次に復習する単元（全期間）</h3>'+(w.map(k=>{let [s,i]=k.split('-');return topics[s][i]}).join('、')||'まだありません'))+
 card("<small>ブラウザのデータを消すと記録も消えます。定期的に7日分の共有で控えを残してください。</small>")),"report")
}
async function share(n){
 let text=reportText(day(Date.parse(reportDay)-(n-1)*86400000))
 if(navigator.share)try{await navigator.share({title:'学習記録',text});return}catch(e){if(e.name==='AbortError')return}
 pop('<h3>保護者へ共有</h3><textarea rows="9" readonly style="width:100%">'+escapeText(text)+'</textarea>'+btn('コピー','copy','mint'))
}
modal.addEventListener('close',()=>{if(page==='quiz'&&!document.hidden&&!modal.open){active=true;tick=last=Date.now()}})
function settings(){
 const updates=card(
  split('<b>Ver. '+RELEASE.version+'</b>','<small>公開日 '+RELEASE.date+'</small>')+
  '<span id="updateStatus" role="status" class="pill">確認中…</span>'+
  '<small>最終確認　<span id="checkedAt"></span></small>'+
  '<p id="updateNotes"></p>'+
  '<button id="applyUpdate" class="gold" data-do="updateNow" hidden>今すぐ更新する</button>'+
  '<button id="checkUpdate" data-do="checkUpdate">更新を確認する</button>'
 )
 pop('<h2>設定</h2>'+updates+'<label>効果音　<input type="range" id="vol" min="0" max="100" value="'+p.volume+'"></label><label><input type="checkbox" id="count" '+(p.show?'checked':'')+'> 1月13日までの残り日数を表示</label><hr><b>Pixel でホーム画面に追加</b><p>Chrome の右上の ⁝ から「ホーム画面に追加」を選びます。通常のタブで使ってね。</p><small>令和8年度の出題範囲を参考にしたオリジナル類題です。模試の点数は正答数で表示します。記録はこの端末のブラウザ内のみです。</small>'+btn('保護者用の記録へ','report','mint',page==='quiz'))
 window.nekoUpdates?.render()
}
document.addEventListener('change',e=>{
 let el=e.target
 if(el.id==='examDate')examHub(+el.dataset.s,+el.value)
 if(el.id==='album')switchAlbum(Number(el.value))
 if(el.id==='date'&&el.value&&el.value<=day())report(el.value)
 if(el.id==='vol'){usage.log('音量変更',el.value);p.volume=Number(el.value);sound('yes');soundIcon()}
 if(el.id==='count'){p.show=el.checked;if(page==='home')home()}
 save()
})
function soundIcon(){let b=$('[data-do=sound]');if(b)b.textContent=p.volume?'🔊':'🔇'}
document.addEventListener('submit',e=>{e.preventDefault();let v=$('#answer')?.value.trim();if(v&&e.target.id==='stepForm')checkStep(v);else if(v)answer(v);else toast('答えを入れてね')})
document.addEventListener('click',async e=>{
 let b=e.target.closest('[data-do]');if(!b)return
 e.preventDefault()
 let [cmd,a,i,j]=b.dataset.do.split(' '),r=p.round
 if(cmd==='checkUpdate'){window.nekoUpdates?.check();return}
 if(cmd==='updateNow'){window.nekoUpdates?.apply();return}
 if(modal.open&&!['copy'].includes(cmd))modal.close()
 if(cmd!=='answer')sound('tap')
 switch(cmd){
 case 'home':home();break
 case 'sound':p.volume=p.volume?0:35;usage.log('音',p.volume?'オン':'オフ');sound('yes');soundIcon();toast(p.volume?'効果音オン':'効果音オフ');break
 case 'settings':usage.log('設定を開く');record();active=false;settings();break
 case 'pet':sound('pop');toast(pick(['宝箱を探しにいこう！','1問ずつで大丈夫！','今日はどこへ行く？']));break
 case 'base':base();break
 case 'buy':{let cost=30+20*a;if(!p.build.includes(+a)&&p.coins>=cost){p.build.push(+a);p.coins-=cost;usage.log('建築',buildings[a]+' 残高'+p.coins);sound('build');base();toast(buildings[a]+' 完成！')}break}
 case 'album':switchAlbum(album+Number(a));break
 case 'pets':pets();break
 case 'cat':p.cat=+a;usage.log('相棒変更',names[p.cat]);home();break
 case 'draw':draw();break
 case 'usage':usage.openReport(reportDay);break
 case 'examList':examHub(+a,+i);break
 case 'retryExam':case 'forceReview':retryExam(+a,+i,j?+j:undefined,cmd==='forceReview');break
 case 'report':case 'today':report(day());break
 case 'date':report(day(Date.parse(reportDay)+Number(a)*86400000));break
 case 'share':share(+a);break
 case 'copy':try{await navigator.clipboard.writeText($('textarea').value);modal.close();toast('コピーしました')}catch{$('textarea').select()}break
 case 'train':train(a);break
 case 'start':case 'replace':if(b.id==='again')usage.log('もう一度',usage.courseName(a,i,j));start(a,i,j,cmd==='replace');break
 case 'pause':record();usage.round('中断');home();break
 case 'resume':resume();break
 case 'move':{let q=r.items[r.pos];q.cart=Math.max(-6,Math.min(2,q.cart+Number(a)));tracks(q);break}
 case 'stop':answer(String(r.items[r.pos].cart));break
 case 'key':{
 let el=$('#answer'),k=el.selectionStart
 el.setRangeText(a==='⌫'?'':a,Math.max(0,k-(a==='⌫'&&k===el.selectionEnd?1:0)),el.selectionEnd,'end');el.focus();break
 }
 case 'answer':answer(r.items[r.pos].opts[a]);break
 case 'guided':{const q=r.items[r.pos];q.guided=true;q.hinted=true;usage.round('模試の途中式支援');quiz();break}
 case 'direct':r.items[r.pos].direct=true;usage.round('途中式を省略');quiz();break
 case 'stepHint':{const q=r.items[r.pos];q.hinted=true;q.stepHint=true;usage.round('途中式ヒント');quiz();break}
 case 'lesson':lessonAt(Number(a));break
 case 'hint':record();usage.questionEvent('ヒント');r.items[r.pos].hinted=true;quiz();break
 case 'choices':record();usage.questionEvent('選択式に変更');r.items[r.pos].input=false;quiz();break
 case 'pass':answer('',true);break
 case 'next':next();break
 case 'end':pop('<h2>残りを未回答で採点しますか？</h2>'+btn('採点する','finish','gold'));break
 case 'finish':finish();break
 }
 save()
})
initExams()
home()


// A draw is committed before this presentation starts. Skipping only ends the show.
function reveal(i,unlock){
 const lv=p.level[i],reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 const stage=document.createElement('dialog')
 const title=({1:'新しい仲間',3:'王冠覚醒',6:'翼の覚醒',9:'星の覚醒',12:'虹の覚醒'})[lv]||'レベルアップ'
 const next=[3,6,9,12].find(v=>v>lv)
 const note=unlock?'新チーム「'+squads[opened()-1][0]+'」解放！':next?squads[album][0]+' ・ 次の覚醒はLv.'+next:'最高レベルに到達！'
 stage.className='showtime tier'+(lv===12?4:lv%3===0?3:lv===1?1:2)
 stage.setAttribute('aria-label','仲間くじ')
 const sparkles=Array.from({length:42},(_,k)=>{
  const angle=k*2.4,radius=105+k%7*28
  return '<i style="--dx:'+Math.round(Math.cos(angle)*radius)+'px;--dy:'+Math.round(Math.sin(angle)*radius)+'px;--delay:'+(k%8*34)+'ms;--color:'+['#ffe346','#ff7795','#44efee','#fff','#ad92ff'][k%5]+'"></i>'
 }).join('')
 stage.innerHTML='<button class="skipFX"><span class="beam"></span><span class="ring"></span><span class="ball"><b>★</b></span><span class="crack">ドンッ！</span><span class="confetti">'+sparkles+'</span><img alt="" class="secret" src="'+portrait(i,8,lv)+'"><span class="skipText">タップでスキップ　▶▶</span></button>'
 document.body.append(stage)
 const timers=[]
 function beat(ms,fn){timers.push(setTimeout(fn,ms))}
 function result(){
  if(!stage.open)return
  timers.forEach(clearTimeout)
  stage.querySelector('.skipFX').remove()
  stage.classList.add('prize')
  stage.innerHTML='<div class="winner"><div class="beam"></div><div class="confetti">'+sparkles+'</div><section><div class="rank">★ '+title+' ★</div><img width="200" src="'+portrait(i,8,lv)+'" alt=""><div class="stars">'+'★'.repeat(1+Math.floor(lv/3))+'</div><h1>'+names[i]+' <small>Lv.'+lv+'</small></h1><p>'+note+'</p></section><div class="actions">'+btn('相棒にする','cat '+i,'hero')+btn('図鑑に戻る','close')+'</div></div>'
  stage.addEventListener('click',e=>{if(e.target.closest('[data-do]'))stage.close()})
  stage.querySelector('button').focus({preventScroll:true})
  sound('win')
 }
 stage.addEventListener('close',()=>{timers.forEach(clearTimeout);stage.remove()},{once:true})
 stage.addEventListener('cancel',e=>{if(!stage.classList.contains('prize')){e.preventDefault();usage.log('演出スキップ');result()}})
 stage.showModal()
 if(reduced)return result()
 stage.querySelector('.skipFX').onclick=()=>{usage.log('演出スキップ');result()}
 beat(180,()=>sound('build'))
 beat(680,()=>sound('hit'))
 beat(1060,()=>{stage.classList.add('burst');sound('hit')})
 beat(1500,()=>{stage.classList.add('shine');sound('pop')})
 beat(2380,result)
}
