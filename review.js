'use strict'
// Keep the original exam score separate from progress on second attempts.
function reviewItem(q,index){
 const {s,i,key,title,a,body,hint,why,diagram,input,opts}=q
 return {s,i,key,title,a,body,hint,why,diagram,input,opts,number:index+1,
  original:q.result||'blank',stars:0,attempts:0}
}
function archiveExam(items,when=Date.now(),legacy=false){
 const s=items[0].s
 const book={s,when,legacy,count:items.length,items:items.map(reviewItem).filter(q=>q.original!=='ok')}
 p.exams[s].unshift(book)
 p.exams[s].length=Math.min(10,p.exams[s].length)
 return book
}
function restoreOld(a){
 const {s,i,title,answer}=a
 let source
 if(s){
  // The old history did not store passages. Only use an unambiguous match.
  const match=sets[i].map((_,j)=>language(i,j)).filter(q=>q.title===title&&q.a===answer)
  if(!match.length)return null
  source=match[0];if(match.length>1)source.title='【同じ答えの類題】'+source.title
 }else{
  source=question(title,answer,'まず一行目をノートに書いてみよう。','',[], '',
   i===14?'circle'+title.match(/(\d+)°/)[1]:i===16?'triangle':'')
  source.opts=[]
  const steps=checkpoints({...source,s,i})
  source.hint=steps[0]?.why||source.hint
  source.why=steps.map(x=>x.label+' → '+x.value).join('。')+'。最後は '+answer+'。'
 }
 return {...source,s,i,key:s+'-'+i,input:!s||!a.choice,result:a.result}
}
function initExams(){
 if(p.exams)return
 p.exams=[[],[]]
 const layouts=[[2,3,4,5,6,7,8,7,9,10,10,10,11,11,12,13,14,15,15,16],
 [0,0,0,1,1,1,8,8,8,5,5,5,6,6,6,6,6,7,2,2,2,2,2,3,3,3,3,3,4,4,4,4,4]]
 const history=p.log.flatMap(x=>x.answers)
 for(let end=0;end<history.length;end++){
  const last=history[end],order=layouts[last.s]
  if(last.i!==order.at(-1)||end+1<order.length)continue
  const group=history.slice(end+1-order.length,end+1)
  if(!group.every((x,j)=>x.s===last.s&&x.i===order[j]))continue
  try{
   const items=group.map(a=>a.result==='ok'?a:restoreOld(a))
   if(items.every(Boolean))archiveExam(items,last.t,true)
  }catch{continue}
 }
 save()
}
const reviewStatus={miss:'不正解',skip:'パス',blank:'未回答',help:'支援あり'}
const pendingCount=book=>book.items.filter(q=>q.stars<2).length
function examCard(book,index=0,inside=false){
 const left=pendingCount(book),tag=book.s+' '+index
 const correctCount=book.count-book.items.length
 return card('<h3>🐾 '+subjects[book.s]+'の模試を復習</h3><small>'+day(book.when)+' '+time(book.when)+(book.legacy?' ・ 旧記録から復元':'')+'　模試の自力正解 '+correctCount+'/'+book.count+'</small>'+
 (book.items.length?bar(1-left/book.items.length)+'<b>'+(left?'あと'+left+'問で全問クリア！':'🏆 全問クリア！')+'</b>':'<b>🏆 全問自力正解！</b>')+
 (left?btn('解き直す　'+Math.min(left,3)+'問','retryExam '+tag,'gold'):'')+
 (!inside&&book.items.length?btn('1問ずつ選ぶ・解説を見る','examList '+tag,'mint'):''))
}
function examHub(s=0,index=0){
 const books=p.exams[s],book=books[index]
 show(wrap('<h1>📒 模試の復習ノート</h1><div class="row">'+subjects.map((name,j)=>btn(name,'examList '+j+' 0',j===s?'dark':'')).join('')+'</div>'+
 (book?'<select id="examDate" data-s="'+s+'" aria-label="復習する模試">'+books.map((v,j)=>'<option value="'+j+'" '+(j===index?'selected':'')+'>'+day(v.when)+' '+time(v.when)+(j===0?'　最新':'')+'</option>').join('')+'</select>'+
 examCard(book,index,true)+'<small>⭐ ヒントでできた　🌟 自力でクリア<br>模試の点数は変わらないよ。支援ありや時間切れの問題も練習できるよ。</small>'+
 book.items.map((q,j)=>card(split('<b>問'+q.number+'　'+topics[s][q.i]+'</b>',q.stars===2?'🌟 自力':q.stars?'⭐ 練習中':reviewStatus[q.original])+
 '<p>'+q.title+'</p>'+btn('この1問に挑戦','retryExam '+s+' '+index+' '+j,'blue')+
 '<details><summary>先に解き方を読む</summary>'+(q.body?'<p class="story">'+q.body+'</p>':'')+teach(q)+'<p>'+q.why+'</p><b>答え　'+q.a+'</b>'+lessonBreakdown(q)+'</details>')).join(''):
 card('<p>復元できる模試がありません。模試を終えると、ここに復習問題が並ぶよ。</p>'+btn('練習へ','train '+s,'gold')))+
 '<small>各教科の直近10回を保存。旧版は問題を特定できた模試のみ表示します。</small>'),'examList')
}
function retryExam(s,index,one,force=false){
 const book=p.exams[s][index]
 if(p.round&&!force){
  pop('<h2>途中の冒険があります</h2><p>復習に切り替えると、途中の冒険は終了します。未採点の模試も破棄されます。</p>'+btn('続きを遊ぶ','resume','mint')+btn('終了して復習する','forceReview '+s+' '+index+' '+(one??'')))
  return
 }
 if(p.round)usage.round('切替破棄')
 const picked=one==null?book.items.filter(q=>q.stars<2).sort((a,b)=>a.attempts-b.attempts).slice(0,3):[book.items[one]]
 if(!picked.length)return examHub(s,index)
 const items=picked.map(q=>({...q,opts:q.opts.length?shuffle(q.opts):[],wrong:0,hinted:false}))
 p.turn++;p.round={items,mode:'redo',bookIndex:index,pos:0,score:0,earned:0,end:0}
 save();resume(true)
}
function markReview(r,q){
 const book=p.exams[q.s][r.bookIndex],item=book.items.find(v=>v.number===q.number)
 item.attempts++
 if(q.result==='ok')item.stars=2
 else if(q.result==='help')item.stars=Math.max(item.stars,1)
 usage.round('復習結果','元の問'+q.number+' '+q.result+' 残り'+pendingCount(book))
}
function teach(q){
 const clue={
 'やうやう':'「やう｜やう」と半分に切ろう。「やう」は「よう」。同じ音が2回だね。空が少しずつ明るくなるところを想像してみよう。',
 'こゑ':'最後の「ゑ」は、今の「え」に変身。声を出して「こ・え」と読もう。似た形の「ゐ」は「い」だよ。',
 'にほひ':'最初の「に」はそのまま。語の途中の「ほ」は「お」、最後の「ひ」は「い」。鼻を近づけて、何の「に・お・い」かな？',
 'うへ':'絵で想像しよう。屋根の「うへ」にねこがいる。ここで「へ」は場所を示す助詞ではなく「上」の一部。今の書き方は「え」で終わるよ。',
 'をかし':'最初の「を」は言葉の一部だから「お」に変えるよ。「本を読む」の「を」は助詞だからそのまま。この違いに注目しよう。',
 '霞':'春の山がぼんやり見えるのが「霞」。秋の「霧」と季節をセットで覚えよう。',
 '柿':'木の枝にオレンジ色の実。紅葉や栗と同じ実りの秋の景色を描いてみよう。'
 }
 const word=q.title.split('「')[1]?.split('」')[0]
 let idea=clue[word]
 if(q.i===5)idea=({しかし:'前半から予想したとおりになる？ 逆の結果なら「しかし」。たとえば「雨だ。しかし出かけた」。',だから:'後半は前半が原因で起きているね。「雨だ。だから傘を持つ」と同じ順番。',つまり:'前と後で同じことを違う表現に直しているよ。言い換えの合図を選ぼう。',たとえば:'後ろに具体的なものが並ぶね。仲間の例を紹介するときの言葉を探そう。'})[q.a]
 if(q.i===8&&q.title.includes('題名')&&q.body.includes('丸太'))idea='最初は「速さ」が一番。最後は「周りを見よう」に変わったよ。妹に勝てたかより、石の道から学んだことを表す題名を探そう。'
 if(q.title.includes('清少納言'))idea='「春はあけぼの」と、季節の好きな時間を語る随筆の作者だよ。光源氏が主人公の物語は、別の作者の作品だね。'
 const tips=[
 '違う読みを試したら、熟語を声に出してみよう。',
 '読みを隠して紙に書き、見本と一画ずつ比べよう。',
 'まず、どんな場面で使うか想像しよう。次に、空欄を埋めて一息で言ってみよう。',
 '景色が見える？　そのときの気温や、周りの植物も思い浮かべてみよう。',
 '昔の仮名を一文字ずつ比べよう。「やう」のように、ひとまとまりで変わる音もあるよ。',
 '空欄の前後だけ読もう。予想どおりなら「だから」、逆なら「しかし」。例や言い換えにも注目！',
 'まず問われた言葉を探そう。指示語なら直前の候補と入れ替えて、文が自然か読んでみよう。',
 '作品名と作者をペアにして、片方を隠してクイズにしてみよう。',
 '最初と最後の段落を読み比べよう。途中の一場面だけに合う答えに注意！']
 const explain={
  2:'負の数を引くときは、数直線で右に進もう。',3:'先に割り算を囲み、符号を決めよう。',
  4:'逆数にするのは割る数だけ。かけ算を終えてから、足す分数の分母をそろえよう。',
  5:'かっこの中を丸ごと2回かけてから、分数を計算しよう。',
  6:'ルートの中で同じ数をペアにして、外に1個出そう。同じ√どうしなら前の数をまとめられるよ。',
  7:q.title.includes('/3')?'分母を6にするには左は2倍、右は3倍。分子全体にかけるので、かっこをつけよう。':'引くかっこの中の符号を両方変えてから、文字と数に分けよう。',
  8:'同じかっこを2つ並べて、前と後ろの項を一つずつかけ合わせよう。',
  9:'文字を数字に置き換えたら、かっこの中を先に計算しよう。',
  10:q.title.includes('² −')?'2乗の差は (x＋□)(x−□)。広げると真ん中が打ち消し合うよ。':'共通する数があれば外へ。3項なら積と和が合う数の組を探そう。',
  11:'小数があったら全部の項を10倍。左にx、右に数を集めて、最後にxの係数で割ろう。',
  12:'積と和を使って因数分解したら、どちらかのかっこが0になる数を1つずつ探そう。',
  13:'先に十の位の候補を列挙しよう。そのそれぞれについて一の位が何通りかを考え、かけ算しよう。',
  14:'直径を見つけたら向かいの角に直角マーク。あとは内角の和180°から引き算！',
  15:q.title.includes('²')?'負の数をかっこに入れて2乗。前の係数をかけるのはその後だよ。':'y＝ax＋b の b は x＝0 の高さ。a は縦の変化を横の変化で割るよ。',
  16:'まず斜辺に印をつけよう。斜辺の2乗から短い辺の2乗を引き、最後に正の平方根をとろう。'}
 return '<div class="hint"><b>🐱 '+names[p.cat]+'の作戦</b><p>'+(q.s?idea||tips[q.i]:explain[q.i]||q.hint)+'</p></div>'
}
