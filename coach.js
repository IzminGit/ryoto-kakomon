// Each checkpoint is a blank in a particular transformation, not an unrestricted expression evaluator.
function checkpoints(q){
 if(q.s||q.cart!=null||q.load)return []
 const t=q.title, [a,b,c,d,e]=t.replace('の1辺','の辺').replaceAll('²','').match(/\d+(?:\.\d+)?/g)?.map(Number)||[]
 const list=[]
 const add=(label,value,why)=>list.push({label,value:String(value),why})
 switch(q.i){
 case 2:
 if(t.includes('(−'))add(a+' − (−'+b+') ＝ □',a+b,'マイナスを引くと足し算。'+a+'＋'+b+' になるよ。')
 break
 case 3:add(b+' ÷ (−'+c+') ＝ □',-b/c,'正の数を負の数で割るとマイナス。先に絶対値を割ろう。');break
 case 4:
 if(t.includes('÷')){
 add('÷ (−1/'+d+') を × □ に直そう',-d,'割る数だけを逆数に。−1/'+d+' の上下を逆にしても負のままだよ。')
 add('1/'+b+' × (−'+d+') ＝ □',frac(-d,b),'分子に −'+d+' をかける。分母は '+b+' のまま。')
 add('−'+d+'/'+b+' を通分すると □/'+(b*d),-d*d,'分母を'+d+'倍したら、分子も −'+d+' × '+d+' にするよ。')
 add('＋1/'+d+' を通分すると □/'+(b*d),b,'分母を'+b+'倍したら分子も'+b+'倍。最後に分子どうしを足そう。')
 }else add('1/'+b+' ＋ 1/'+b+' ＝ □/'+b+'（約分前）',2,'同じ大きさの一切れが2つ。分母は足さないよ。')
 break
 case 5:add('(−'+b+')² ＝ □',b*b,'(−'+b+') × (−'+b+')。負と負の積は正。');break
 case 6:{
 const k=d||c
 for(const v of [a,b])add('√'+v+' ＝ □√'+k,Math.sqrt(v/k),v+' ÷ '+k+' ＝ '+(v/k)+'。この数が何の2乗か考えよう。')
 break}
 case 7:
 if(t.includes('/3')){
 add('分母3と2の最小公倍数は？',6,'3の倍数は3、6、9…。初めて2でも割り切れるのは6。')
 add('左の分子　2('+a+'x＋1) ＝ □x＋2',2*a,'分母を2倍したので、かっこの両方に2をかけよう。')
 add('右の分子　3(x−'+d+') ＝ 3x＋□',-3*d,'3を −'+d+' にもかける。マイナスを忘れずに。')
 add('合わせた分子を式で入力（xの項を先に）',(2*a+3)+'x-'+(3*d-2),'数だけの部分は 2 − '+3*d+'。最後は分子全体をかっこで囲もう。')
 }else{
 add('−('+c+'x−'+d+') ＝ −'+c+'x＋□',d,'かっこの前のマイナスで中の符号が両方逆になるよ。')
 add('xの係数　'+a+' − '+c+' ＝ □',a-c,'xの付いた項だけを先にまとめよう。')
 }
 break
 case 8:add('展開したときの真ん中は □x',2*a,'x × '+a+' と '+a+' × x の2つが出てくるよ。');add('最後の数　'+a+'² ＝ □',a*a,'最後は定数どうしをかけるよ。');break
 case 9:add('かっこの中　'+a+' − '+c+' ＝ □',a-c,'a を '+a+' に置き換えてから、かっこの中を先に引こう。');break
 case 10:
 if(!t.includes('²'))add(a+'x ＋ '+b+' ＝ '+a+'(x＋□)',b/a,'外に出した数で両方の項を割る。'+b+' ÷ '+a+' を計算。')
 else if(!b){
 const n=Math.sqrt(a)
 add(a+' ＝ □²　正の数を入れよう',n,'同じ数を2回かけて '+a+' になるのは '+n+' × '+n+'。')
 add('(x＋'+n+')(x＋□)　符号も入れよう',-n,'足すと0、かけると −'+a+'。'+n+' の反対の数なら真ん中のxが消えるよ。')
 }else{
 const m=(a+Math.sqrt(a*a+4*b))/2
 add('積が −'+b+'、和が '+a+' の2数。正の方は？',m,b+'の約数で差が'+a+'の組を探す。和が正なので大きい方が正。')
 add(m+' ＋ □ ＝ '+a,a-m,'積が負なので、もう一つは負。'+a+' から '+m+' を引こう。')
 }
 break
 case 11:
 if(t.startsWith('0.')){
 const k=Math.round(10*a),m=Math.round(10*c)
 add('両辺を10倍　□x − 10 ＝ 10x ＋ '+m,k,'0.'+k+' × 10 を計算。すべての項を10倍するよ。')
 add('10xを左へ　□x − 10 ＝ '+m,k-10,'両辺から10xを引く。左の係数は '+k+' − 10。')
 add('左にxの項、右に数を集めた式は？（割る前）',(k-10)+'x='+(m+10),'左は ('+k+'−10)x。右は '+m+'＋10。左辺と右辺を＝でつないでね。')
 }else if(d!=null){
 add('両辺から '+c+'x を引くと □x − '+b+' ＝ '+d,a-c,'左の係数は '+a+' − '+c+'。数だけの項はそのまま。')
 add('両辺に '+b+' を足した式は？（割る前）',(a-c)+'x='+(d+b),'左の −'+b+' を消すには両辺に同じ数を足すよ。')
 }else add('重りの分を引くと '+a+'x ＝ □',c-b,'合計 '+c+' から '+b+' を引いて、箱だけにする。')
 break
 case 12:{const m=Number(q.a.split(',')[0]);add('(x−□)(x＋'+(m-a)+') ＝ 0',m,'定数の絶対値 '+b+' を '+(m-a)+' で割る。展開してxの係数も確認。');break}
 case 13:{
 const min=Number(t.match(/(\d+)より/)[1])/10
 add('十の位に使えるカードは何枚？',b-min+1,min+'〜'+b+'。一の位に0はないので '+min+' も使えるよ。')
 add('十の位を決めた後、一の位は何通り？',b-1,'引いた1枚は戻さない。残りの枚数を数えよう。')
 break}
 case 14:add('直径ABに対する ∠ACB は何度？',90,'半円の弧に対する円周角は直角だよ。');break
 case 15:
 if(t.includes('²'))add('(−'+b+')² ＝ □',b*b,'−'+b+' をかっこに入れて2回かける。係数の '+a+' はまだかけないよ。')
 else{
 add('xが0のときのy（切片）は？',c,'最初の点は (0, '+c+')。y軸と交わる高さだよ。')
 add('yの増加量　'+e+' − '+c+' ＝ □',e-c,'後の点のyから、最初の点のyを引こう。')
 add('傾き　'+(e-c)+' ÷ '+d+' ＝ □',(e-c)/d,'yの増加量をxの増加量で割る。最後は y＝傾き×x＋切片。')
 }
 break
 case 16:
 if(t.includes('√')){
 add('斜辺の2乗　'+a+'² ＝ □',a*a,'斜辺は一番長い辺。長さを2回かけるよ。')
 add('(√'+b+')² ＝ □',b,'平方根を2乗するとルートの中の数に戻るよ。')
 add('残りの辺の2乗　'+a*a+' − '+b+' ＝ □',a*a-b,'斜辺以外を求めるので引き算。最後に正の平方根をとるよ。')
 }else add('斜辺の2乗　'+a+'² ＋ '+b+'² ＝ □',a*a+b*b,'それぞれを2乗してから足そう。')
 }
 return list
}
function trivia(q){
 const w=q.title.split('「')[1]?.split('」')[0]
 const exact={
 'やうやう':'「やう」が2つ並ぶと「ようよう」。『枕草子』の冒頭では、空がだんだん白くなる様子を表すよ。',
 'こゑ':'「ゑ」は昔の仮名。声は「こゑ」、絵は「ゑ」。今の仮名ではどちらも「え」だよ。',
 'にほひ':'「ほ→お」「ひ→い」の二段変身。「かほ（顔）」と「こひ（恋）」にも同じルールが隠れているよ。',
 'うへ':'「うへ」は上。「まへ」は前。位置を表す2語をセットにして覚えよう。',
 'をかし':'古文の「をかし」は、おもしろい、趣があるという意味もあるよ。笑える話だけに使うわけじゃないんだ。',
 '霞':'春は「霞（かすみ）」、秋は「霧（きり）」。似た景色でも俳句では季節で言葉を使い分けるよ。',
 '柿':'柿は秋。干し柿になると冬の季語だよ。食べ方で季節が変わるね。'
 }
 if(exact[w])return exact[w]
 if(q.s){
 if(q.i===4)return '仲間の例も読もう。'+(w?.includes('ふ')?'「わらふ」は「わらう」。ただし語頭の「ふね」はそのまま。':w?.includes('は')?'「かは」は「かわ」。語頭の「はな」は「はな」のまま。':'「ゐる」は「いる」、「こゑ」は「こえ」。今の仮名で書き直しても、意味はそのままだよ。')
 if(q.i===7)return '「春はあけぼの」は清少納言の随筆『枕草子』。光源氏が登場するのは紫式部の『源氏物語』。冒頭と主人公で区別しよう。'
 if(q.i===3)return '同じ季節の仲間を探そう。'+sets[3].filter(([v,s])=>v!==w&&s===q.a).slice(0,3).map(x=>x[0]).join('・')+' も '+q.a+' の季語だよ。'
 if(q.title.includes('果報'))return '「果報」はよい運のこと。「寝て待て」と、準備した後に慌てず待つ場面を思い浮かべよう。'
 if(q.title.includes('早起き'))return '「文」は昔のお金の単位。三文はわずかな金額。ほんの少しでも得をする、という意味だよ。'
 if(q.title.includes('油'))return '「油を売る」と「道草を食う」。どちらも予定が遅れそうだけど、後者は途中で別のことをする寄り道だよ。'
 if(q.i===2)return '「猫に小判」と「豚に真珠」は動物も宝物も違うのに、ほぼ同じ意味。こんな関係を類義というよ。'
 if(q.i===5)return '「雨だ。だから休む」と「雨だ。しかし走る」。最初の文が同じでも、つなぎ言葉で結末の予想が変わるよ。'
 if(q.i===6||q.i===8)return q.title.includes('題名')?'題名選びのコツは、主人公の最初と最後を比べること。途中の出来事だけを説明する題名に注意！':'「それ」を候補の言葉に入れ替えて音読すると、文のつながりを耳でも確かめられるよ。'
 const word=q.i===1?q.a:w
 const pair=words.find(([v])=>v!==word&&[...v].some(x=>/[一-龠]/.test(x)&&word?.includes(x)))
 return pair?'漢字つながりで「'+pair[0]+'（'+pair[1]+'）」も覚えよう。同じ字はどこかな？':'「生」は「生活」のせい、「一生」のしょう、「生まれる」のう。同じ字も仲間の字で読みが変わるよ。'
 }
 return [
 '1から9を全部足すと45。両端から組にすると10が4組と真ん中の5！',
 '9の段の答えは、十の位と一の位を足すといつも9。9×7＝63も6＋3＝9！',
 '気温が−3℃から2℃に上がると差は 2−(−3)＝5℃。引き算で温度差も測れるよ。',
 '2＋3×4は14。でも (2＋3)×4 は20。かっこ一つで計算の順番を変えられるよ。',
 '1÷1/4は「1の中に1/4が何個入る？」。ピザ1枚を4等分すれば4個。割っても数が大きくなる！',
 '−3²は−9、(−3)²は9。小さな2がどこまでかかるか、かっこが決めるよ。',
 '1辺1の正方形の対角線は√2。三平方の定理で 1²＋1²＝2 だからだよ。',
 'xを0にして式を比べると、数だけの部分の符号ミスが見つかるよ。x＝1でも試してみよう。',
 '正方形の一辺をxと2に分けると、面積には2×xの長方形が2枚ある。これが真ん中の4x！',
 '文字を数字に変えるとき、負の数はかっこで包むと安心。x² に −2 を入れると (−2)² だよ。',
 '99×101も平方の差！ (100−1)(100＋1)＝10000−1＝9999。因数分解の逆で暗算できるよ。',
 '方程式は天びんと同じ。左右を同じ数で割ってもつり合う。ただし0では割れないよ。',
 '2つの数の積が0なら、少なくとも片方が0。因数分解して解を2つ探せる理由だよ。',
 '12と21は使ったカードが同じでも違う整数。順番を区別するかで数え方が変わるよ。',
 '直径の両端を固定すると、円周上の頂点をどこに動かしても、両端以外なら直角になるよ。',
 q.title.includes('²')?'xが2倍になるとx²は4倍。正方形の辺を2倍にしたときの面積と同じだよ。':'坂を右に2進んで6上がると傾きは3。グラフの傾きは坂の急さを表すよ。',
 '長さ3、4、5のひもで三角形を作ると直角ができる。3²＋4²＝5²だからだよ。'
 ][q.i]
}
function lessonBreakdown(q){
 const steps=checkpoints(q)
 return (steps.length?'<details><summary>途中式を見直す</summary>'+steps.map(({label,value})=>'<p>'+label+' → '+value+'</p>').join('')+'</details>':'')+'<aside class="fact"><b>🐾 ねこの豆知識</b><br>'+trivia(q)+'</aside>'
}
function stepPanel(q){
 const all=checkpoints(q),n=q.stage||0,item=all[n]
 if(!item||q.direct)return ''
 return '<form id="stepForm" class="card"><small>✏️ ノートと照合　'+(n+1)+' / '+all.length+'</small>'+
 all.slice(0,n).map(x=>'<small>✓ '+x.label+' → '+x.value+'</small>').join('')+
 '<h3>'+item.label+'</h3><input id="answer" type="text" inputmode="numeric" maxlength="24" autocomplete="off" placeholder="□の数、または指定の式">'+
 '<div class="row">'+btn('−','key −')+btn('/','key /')+btn('x','key x')+btn('=','key =')+'<button class="dark" style="flex:3">確かめる</button></div>'+
 '<div id="stepNote" aria-live="polite">'+(q.stepHint?item.why:'')+'</div>'+btn('考え方を見る','stepHint','flat')+btn('自力で最終回答へ','direct','flat')+'</form>'
}
function checkStep(value){
 const r=p.round,q=r.items[r.pos],n=q.stage||0,step=checkpoints(q)[n]
 if(!step||q.direct||q.result||(r.end&&!q.guided))return
 const formula=step.value.includes('x')
 const ok=formula?normalize(value)===normalize(step.value):correct({s:0,i:0,a:step.value},value)
 usage.round(ok?'途中式正解':'途中式誤答',topics[0][q.i]+' '+step.label)
 if(ok){
 q.stage=n+1;q.stepHint=false;q.stepErrors=0;sound('yes');save();quiz();toast(checkpoints(q)[n+1]?'ここまで正解！':'途中式クリア！ 最後の答えを入れよう');return
 }
 q.hinted=true;q.stepHint=true;q.stepErrors=(q.stepErrors||0)+1;save();sound('hint')
 const x=Number(normalize(value)),y=Number(step.value)
 const parts=normalize(value).split('='),target=step.value.split('=')
 const focus=target.length===2&&parts.length===2?(parts[0]===target[0]?'左辺は合っているよ。右辺を確認。':parts[1]===target[1]?'右辺は合っているよ。左辺の符号と係数を確認。':''):''
 $('#stepNote').textContent=(focus|| (x===-y&&y!==0?'大きさは合ってるよ。符号に注目！ ':'指定の形を確認しよう。 '))+step.why+(q.stepErrors>=2?' ここは '+step.value+'。ノートで確かめて入力しよう。':'')
 if(q.stepErrors>=2&&$('#guide'))$('#stepNote').insertAdjacentHTML('beforeend','<br>'+btn('🐾 問題の意味から確認','lesson 0','mint'))
 $('#answer').select()
}
function trainingSet(type){
 if(type==='kana')return shuffle(['やうやう','にほひ','をかし','うへ','こゑ']).map(w=>make(1,4,true,sets[4].findIndex(a=>a[0]===w)))
 const items=[]
 function take(i,test){
  for(let n=0;n<100;n++){
   const q=make(0,i,true)
   if(test(q.title)&&!items.some(v=>v.title===q.title)){items.push(q);return}
  }
  items.push(make(0,i,true))
 }
 if(type==='square'){
  for(let i=0;i<3;i++)take(10,t=>t.startsWith('x² −'))
 }else if(type==='slope'){
  items.push({...make(0,15,true),...calc(15,true,true)})
  take(15,()=>true);take(15,()=>true)
 }else{
  take(4,()=>true)
  const a=pick([2,4,5]),b=num(2,7)
  items.push({...make(0,7,true),...question('('+a+'x ＋ 1)/3 ＋ (x − '+b+')/2','('+(2*a+3)+'x-'+(3*b-2)+')/6','分母を6にそろえる。','分子は2('+a+'x＋1)＋3(x−'+b+')。xと数を別々にまとめよう。',['('+a+'x-'+b+')/6','('+(2*a+3)+'x+'+(3*b+2)+')/6','('+a+'x+1)/6'])})
  take(11,t=>t.startsWith('0.'))
 }
 return items
}
