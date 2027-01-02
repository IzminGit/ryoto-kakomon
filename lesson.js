'use strict'
// Walk through the actual numbers on the question card, one notebook line at a time.
function mathLesson(q){
 const t=q.title
 const [a,b,c,d,e]=t.replace('の1辺','の辺').replaceAll('²','').match(/\d+(?:\.\d+)?/g).map(Number)
 const lines=[]
 const write=(text,formula)=>lines.push([text,formula])
 let goal,format='最後に出た数を答えるよ。単位は書かなくて大丈夫。'
 const factor=(product,sum)=>{
  const pairs=[]
  for(let k=1;k*k<=product;k++)if(product%k===0)pairs.push([product/k,k])
  const [large,small]=pairs.find(([m,n])=>m-n===Math.abs(sum))
  const pos=sum>0?large:small,neg=sum>0?small:large
  write('まず、この形をノートに写そう。□と△は、符号も含めてこれから探す数だよ。','(x＋□)(x＋△)')
  write('試しにかっこを開いてみると、真ん中の数は足し算、最後の数はかけ算で決まる。だから、この2つを同時に満たせばいいよ。','x²＋(□＋△)x＋□×△\n□＋△＝'+sum+'　□×△＝−'+product)
  write('かけて負になるのは、プラスとマイナスが1つずつのとき。まず符号を置いておこう。'+product+'を1、2、3…で割って、割り切れる組だけをメモしてね。',pairs.map(([m,n])=>n+' × '+m+'　差 '+(m-n)).join('\n'))
  write('片方がマイナスなので足し算は大きさの差になる。差が'+Math.abs(sum)+'の組を選び、和が'+(sum>0?'正だから大きい方をプラス':'負だから大きい方をマイナス')+'にしよう。',pos+' ＋ (−'+neg+') ＝ '+sum+'\n'+pos+' × (−'+neg+') ＝ −'+product)
  write('2つの数をかっこに入れよう。マイナスの数を足すときは引き算で書けるよ。','(x＋'+pos+')(x−'+neg+')')
  return [pos,neg]
 }
 switch(q.i){
 case 0:
 goal=t.includes('＋')?'2つの数を合わせた合計を求めよう。':'初めの数から取り除いた後、いくつ残るか求めよう。'
 write('ノートに数の目盛りを書いて、'+a+'に丸を付けよう。足すなら右、引くなら左へ進むよ。',a+' から'+(t.includes('＋')?'右':'左')+'へ '+b+' 目盛り')
 break
 case 1:
 goal=t.includes('×')?'同じ数が何組かあるときの合計を求めよう。':'全部を同じ数ずつに分ける問題だよ。'
 if(t.includes('×'))write('×の左の数を、右の数の回数だけ足そう。',Array(b).fill(a).join('＋'))
 else {const total=q.load?a*b:a
 write('割り算は、かけ算を逆から見ると分かりやすいよ。□に入る数を九九から探そう。',b+' × □ ＝ '+total)}
 break
 case 2:
 goal='数直線の上で、最後にどこに着くか調べよう。0より左がマイナスだよ。'
 if(t.includes('(−')){
 write('負の数を引くと逆向きに動くよ。「左へ進むのを取り消す」から右へ進もう。',a+' − (−'+b+') ＝ '+a+' ＋ '+b)
 write('最後の引き算は、左に戻るよ。',(a+b)+' − '+c)
 }else write('地下をマイナス、地上を0にして、上がる分だけ右に動こう。','−'+a+' から右に '+b+' 目盛り')
 break
 case 3:
 goal='足し算と割り算が混ざった計算。どこから計算するかと、答えの符号がポイント。'
 write('足し算をいったん隠して、割り算に線を引こう。まず数字だけで割るよ。',b+' ÷ '+c+' ＝ '+b/c)
 write('プラスとマイナスを割ると答えはマイナス。負の数を足すのは引くのと同じだよ。',a+' ＋ (−'+b/c+') ＝ '+a+' − '+b/c)
 break
 case 4:
 goal='分数の下の数は、1を何等分したか。上の数は、何切れあるか。足す前に一切れの大きさをそろえよう。'
 if(t.includes('÷')){
 write('割り算が先。割る側だけ上下をひっくり返してかける。このとき負の符号は残そう。','1/'+b+' × (−'+d+') ＝ −'+d+'/'+b)
 write('分母をそろえることを「通分」というよ。上下を同じ数でかければ分数の大きさは変わらない。','−'+d+'/'+b+' → −'+d*d+'/'+(b*d)+'（上下を'+d+'倍）\n1/'+d+' → '+b+'/'+(b*d)+'（上下を'+b+'倍）')
 write('同じ大きさの切れになったよ。分母はそのままで、上だけを足そう。','(−'+d*d+' ＋ '+b+') / '+b*d)
 }else write('一切れの大きさが同じだから分子だけ足せばいいよ。','(1＋1) / '+b)
 format='約分できたら約分して、分数は 2/3 のように書くよ。'
 break
 case 5:
 goal='右上の小さい2は「同じものを2回かける」の印。先にそこだけ計算しよう。'
 write('かっこがあるので負の符号も一緒に2回かけよう。負と負の積は正。','(−'+b+') × (−'+b+') ＝ '+b*b)
 write('1/'+a+' をかけることは、'+a+'で割ることと同じ。',b*b+' ÷ '+a+' × '+c)
 break
 case 6:{
 const k=d||c,m=Math.sqrt(a/k),n=Math.sqrt(b/k)
 goal='√は「2乗すると中の数になる、0以上の数」。同じ√が何個分かに直すと足したり引いたりできるよ。'
 write('中の数を、4、9、16、25…のように同じ数を2回かけた数で割れないか試そう。','√'+a+' ＝ √('+m+'×'+m+'×'+k+') ＝ '+m+'√'+k+'\n√'+b+' ＝ '+n+'√'+k)
 write('√'+k+' を1個のブロックだと思って、個数だけ計算しよう。前に何もないときは1個。','('+m+'＋'+n+'−'+(d?c:1)+')√'+k)
 format='1個なら 1 は省いて √'+k+' と書くよ。'
 break}
 case 7:
 goal='x は数字の代わりの文字。xが何個あるかと、普通の数を分けて、短い式にまとめよう。'
 if(t.includes('/3')){
 write('分母3と2はどちらも6にできるよ。左は上下を2倍、右は上下を3倍。分子を丸ごとかっこで囲もう。','{2('+a+'x＋1)＋3(x−'+d+')} / 6')
 write('かっこの中の両方にかけよう。マイナスにも3をかけるよ。','('+2*a+'x＋2＋3x−'+3*d+') / 6')
 write('上の段だけ、文字と数に分けるよ。','('+2*a+'＋3)x ＋ (2−'+3*d+')')
 format='分子全体を ( ) で囲み、最後に /6 を付けよう。'
 }else{
 write('かっこの前の − は中の全部にかかるよ。後ろの −'+d+' は ＋'+d+' に変わる。',a+'x − '+b+' − '+c+'x ＋ '+d)
 write('xの仲間と数字の仲間に分けて計算しよう。','('+a+'−'+c+')x ＋ ('+d+'−'+b+')')
 format='xの項を先に、数を後に書くよ。例は 2x+3。'}
 break
 case 8:
 goal='「展開」は、かっこのかけ算をほどいて足し算の形にすること。xの値を探す必要はないよ。'
 write('右上の2は、かっこ全体をもう一度かける合図。','(x＋'+a+')(x＋'+a+')')
 write('左のxを右の両方にかける。次に左の'+a+'も右の両方にかけよう。','x × x ＋ x × '+a+'\n＋ '+a+' × x ＋ '+a+' × '+a)
 write('真ん中の2つは同じxの仲間。両方を足すから、真ん中は2倍になるよ。','x² ＋ '+a+'x ＋ '+a+'x ＋ '+a*a)
 format='x²、x、数の順に書こう。例は x²+2x+1。'
 break
 case 9:
 goal='「代入」は、文字の場所に決められた数字を入れて計算すること。'
 write('a の場所に '+a+' を書き込むよ。かっこの前に隠れている × も書こう。',b+' × ('+a+' − '+c+') − '+d)
 write('かっこ、かけ算、引き算の順番だよ。',b+' × ('+(a-c)+') − '+d)
 break
 case 10:
 goal='「因数分解」は、足し算や引き算の式を、かけ算の形に組み直すこと。xの値を出す問題ではないよ。'
 if(!t.includes('²')){
 write('どちらにも入っているかけ算の部品を探そう。',a+' × x ＋ '+a+' × '+b/a)
 write('同じ部品をかっこの外へ出す。中には、それぞれを割った残りを書くよ。',a+'(x＋□)　□＝'+b+'÷'+a)
 }else if(!b){
 const k=Math.sqrt(a)
 write('x²は x × x。引いている数も、同じ数を2回かけた形にできるかな？',a+' ＝ '+k+' × '+k+'\nx² − '+k+'²')
 write('同じ数を一方では足し、一方では引く。これが「平方の差」の形だよ。','(x＋□)(x−□)　□はどちらも '+k)
 write('元に戻るか、かっこを開いて確かめよう。真ん中の2つは消えるよ。','x² − '+k+'x ＋ '+k+'x − '+k*k)
 }else factor(b,a)
 format='かっこを並べるだけでかけ算を表せるよ。例は (x+3)(x-2)。'
 break
 case 11:
 goal='「方程式」は、左と右が同じになるxを探す問題。天びんのように両側に同じ操作をしよう。'
 if(t.startsWith('0.')){
 const k=Math.round(10*a),m=Math.round(10*c)
 write('小数点を消すため、全項を10倍。整数の1や、右のxも忘れずに。',k+'x − 10 ＝ 10x ＋ '+m)
 write('両辺から10xを引き、両辺に10を足す。xの仲間が左、数字だけが右に集まるよ。','('+k+'−10)x ＝ '+m+'＋10')
 write('xだけ残すには、xの前の数で両辺を割る。負で割るので符号に注意。','x ＝ '+(m+10)+' ÷ ('+(k-10)+')')
 }else if(d!=null){
 write('右のxを消すため両辺から'+c+'xを引こう。',(a-c)+'x − '+b+' ＝ '+d)
 write('両辺に'+b+'を足し、最後に両辺を'+(a-c)+'で割ろう。',(a-c)+'x ＝ '+(d+b))
 }else write('合計から余分な数を引き、残りを同じ数ずつ分けよう。','x ＝ ('+c+' − '+b+') ÷ '+a)
 break
 case 12:{
 goal='xを2回かけるx²が出てくる方程式。左の式をかけ算に直して、答えを2つ探そう。'
 const [m,n]=factor(b,-a)
 write('かけて0になるには、片方が0ならいいよ。左右のかっこを別々に0と置こう。','x＋'+m+'＝0　または　x−'+n+'＝0')
 format='2つのxをカンマで区切って入力。例は 3,-2。'
 break}
 case 13:{
 const min=Number(t.match(/(\d+)より/)[1])/10
 goal='「何通り」は、作れる整数が全部で何個あるか数える問題。十の位ごとにグループを作ろう。'
 write('一の位に0のカードはないよ。だから十の位が'+min+'でも条件に合うね。',Array.from({length:b-min+1},(_,i)=>(min+i)+'□').join('　'))
 write('十の位で使ったカードは戻さない。各グループに残りの枚数ずつあるので、かけ算で数えよう。',(b-min+1)+' グループ × '+(b-1)+' 通り')
 break}
 case 14:
 goal='∠ABC は真ん中の文字Bの角。三角形の内側の角を足すと180°になることを使おう。'
 write('直径ABを見込む角は必ず直角。図のCに直角マークを書こう。','∠ACB ＝ 90°')
 write('180°から、もう分かっている角を2つとも引こう。','∠ABC ＝ 180° − 90° − '+a+'°')
 break
 case 15:
 if(t.includes('²')){
 goal='xを決めるとyが決まるルール。今回はxに数字を入れて、yを計算しよう。'
 write('xのところだけ置き換える。負の数はかっこで包んでね。','y ＝ '+a+' × (−'+b+')²')
 write('2乗するのはかっこの部分だけ。負どうしのかけ算は正。','(−'+b+') × (−'+b+') ＝ '+b*b+'\ny ＝ '+a+' × '+b*b)
 }else{
 goal='2点を結ぶ直線のルールを式で書く問題。点の左の数が横の位置x、右の数が高さyだよ。'
 write('まずこの形をノートに写そう。xが0のときの高さが、最後の数「切片」だよ。','y ＝ □x ＋ △\n(0, '+c+') から △ ＝ '+c)
 write('2点の間で横にどれだけ進み、縦にどれだけ上がるかを調べよう。','横：'+d+' − 0 ＝ '+d+'\n縦：'+e+' − '+c+' ＝ '+(e-c))
 write('横に1進むときに上がる高さが「傾き」。縦を横で割ろう。','□ ＝ '+(e-c)+' ÷ '+d)
 format='□と△を数字に替えて y= から書こう。例は y=2x+3。'}
 break
 case 16:
 goal='直角三角形の辺の長さを探す問題。直角の向かいの一番長い辺を「斜辺」と呼ぶよ。'
 write('ノートに直角三角形を描き、分かる長さを書こう。使うルールは三平方の定理。','短い辺² ＋ もう一つの辺² ＝ 斜辺²')
 if(t.includes('√')){
 write('斜辺が分かっているときは引き算。√は2乗すると中の数に戻るよ。','□² ＋ (√'+b+')² ＝ '+a+'²\n□² ＝ '+a*a+' − '+b)
 format='長さは正の数。2乗を戻すため、差に√を付けよう。例は √5。'
 }else write('斜辺を探すときは2辺をそれぞれ2乗して足す。最後に、何を2回かけた数か考えよう。','□² ＝ '+a+'² ＋ '+b+'² ＝ '+(a*a+b*b))
 }
 return {goal,lines,format}
}

function lessonButton(q,r){
 if(q.s||q.result||(r.end&&!q.guided))return ''
 return '<section id="guide">'+btn('🐾 解き方がわからない？　最初から教えて','lesson 0','guideOpen')+'</section>'
}
function lessonAt(n){
 const r=p.round,q=r?.items[r.pos],box=$('#guide')
 if(!box||!q||q.s||q.result||(r.end&&!q.guided))return
 if(n<0){
  box.innerHTML=btn('🐾 解き方をもう一度見る','lesson 0','guideOpen')
  box.scrollIntoView({block:'nearest'})
  return
 }
 const lesson=mathLesson(q)
 if(n>lesson.lines.length)return
 q.hinted=true
 usage.round('解き方ガイド',topics[0][q.i]+' '+(n===0?'問題の意味':n+'行目'))
 const step=lesson.lines[n-1],last=n===lesson.lines.length
 box.innerHTML='<article class="guideCard" aria-live="polite">'+
 split('<b>🐾 '+names[p.cat]+'先生</b>',n+' / '+lesson.lines.length)+
 '<h3>'+(step?'ノートの '+n+' 行目':'何を求めるの？')+'</h3>'+
 '<p>'+(step?step[0]:lesson.goal)+'</p>'+
 (step?'<div class="notebook">'+step[1]+'</div>':'<small>まず問題をノートに写してね。次は一緒に一行ずつ進もう。</small>')+
 (last?'<p class="hint"><b>答えの書き方</b><br>'+lesson.format+'</p><details><summary>まだ難しい？ 答えまで見る</summary><p>'+q.why+'</p><p>答え　<b>'+q.a+'</b></p><small>閉じたら、同じ式を自分のノートでもう一度書いてみよう。</small></details>':'')+
 '<div class="row">'+(n?btn('‹ 戻る','lesson '+(n-1)):'')+
 btn(last?'自分で解く！':n?'次の一行 ›':'最初の一行を見る ›','lesson '+(last?-1:n+1),'gold')+'</div>'+
 (!last?btn('ここまでで解いてみる','lesson -1','flat'):'')+
 '<small>ガイドを使うと支援ありの記録になるよ。</small></article>'
 box.scrollIntoView({block:'nearest'})
}
