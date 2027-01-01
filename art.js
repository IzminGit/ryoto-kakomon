const ink='#20334a',pal=['#ffaf41','#80c2db','#ee8872','#a3cc62','#aa93ed','#f677b3','#5be6cc','#ffd442']
function cat(g,X,Y,n=0,k=1,pose=0,lvl=1){
 g.save();g.translate(X,Y);g.scale(k,k)
 const r=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)},fur=pal[n%8],s=n%2?'#2d80ae':'#f35c48'
 const team=Math.floor(n/8)
 if(lvl>=12){
  for(let j=0;j<5;j++){
   g.beginPath();g.strokeStyle=['#ff6399','#ffc647','#f7fe97','#67f0de','#9673ff'][j]
   g.lineWidth=1.5;g.arc(12,10,23-j*1.4,0,Math.PI*2);g.stroke()
  }
 }
 if(lvl>=6){
  for(let j=0;j<4;j++){
   let w=10-j*2
   for(let x of [1-w,24]){r(x,12+j*3,w,5,ink);r(x+1,13+j*3,w-1,3,j%2?'#bfeffe':'#fffceb')}
  }
 }
 r(21,21,9,5,ink);r(27,17,5,7,ink);r(28,18,3,5,fur)
 r(5,17,19,11,ink);r(7,18,15,9,'#fff6da');r(4,26,8,4,ink);r(16,26,8,4,ink);r(6,27,5,2,'white');r(17,27,5,2,'white')
 g.translate(0,pose%2)
 r(0,20,8,4,ink);r(1,21,6,2,s);r(4,18,20,4,ink);r(5,18,18,3,s);r(7,19,8,1,'#ffb55e')
 const lines=['  ##                 ##  ','  #o##             ##o#  ','  #ooo#############ooo#  ','  #oppoooowwowwwoopppo#  ','  #oppoooowwowwwoopppo#  ',' ##oooooowwwwwwwwooooo## ',' #ooowwwwwwwwwwwwwwwooo# ','##oowwwwwwwwwwwwwwwwwoo##','#oowwwwwwwwwwwwwwwwwwwoo#','#oowwww##wwwwwwww##wwwoo#','#wwwwww##wwwwwwww##wwwww#','#wwwwww##wwwppwww##wwwww#','#wwwppwwwwww##wwwwwwppww#','#wwppppwww#w##w#wwwppppw#','##wwwwwwwww#ww#wwwwwwww##',' ##wwwwwwwwwwwwwwwwwww## ','  ##wwwwwwwwwwwwwwwww##  ','    #################    ']
 lines.forEach((line,y)=>[...line].forEach((v,x)=>{if(v!=' '){if(pose===3&&y>=9&&y<=11&&[7,8,17,18].includes(x))v=y===11?'#':'w';r(x,y,1,1,({'#':ink,o:fur,p:'#ffac93',w:'#fffcf1'})[v])}}))
 if(n||lvl>1)gear(r,team,fur,lvl)
 g.restore()
}
function gear(r,team,fur,lv){
 const white='#fff9e3',gold='#ffcc32',blue='#3760a4',red='#e34135',green='#449e50'
 // Local pixel coordinates, shared by island sprites and the album.
 function box(x,y,w,h,color){
  r(x-1,y,w+2,h,ink);r(x,y-1,w,h+2,ink);r(x,y,w,h,color)
 }
 switch(team){
 case 0:
  box(7,-2,12,4,fur);box(5,1,16,1,fur);box(11,-3,3,3,gold);break
 case 1:
  box(0,3,25,4,'#40365f');box(8,3,9,4,'#a7bece')
  r(12,3,1,4,ink);r(10,5,5,1,ink);box(26,2,4,2,red);box(26,6,3,2,red);break
 case 2:
  box(4,-4,17,7,ink);box(0,0,25,3,ink);r(1,2,23,1,gold)
  r(10,-3,5,4,white);r(11,-2,1,1,ink);r(13,-2,1,1,ink)
  box(5,8,6,5,ink);r(1,6,5,1,ink);r(3,7,4,1,ink);break
 case 3:
  for(let j=0;j<6;j++)box(5+j*2,2-j*2,15-j*2,2,'#583987')
  box(0,2,25,2,'#7347ae');r(5,0,15,2,gold);r(13,-4,2,2,white);break
 case 4:
  box(4,-6,17,6,white);box(7,-8,10,5,white);box(6,-1,13,4,white)
  r(9,-4,1,4,'#c1d4ea');r(15,-4,1,4,'#c1d4ea');r(6,2,13,1,red);break
 case 5:
  box(-3,5,4,9,blue);box(24,5,4,9,blue);box(3,-3,19,5,white)
  box(10,-2,5,3,'#4ee4fa');r(19,-7,2,4,ink);box(18,-8,4,2,red)
  r(-2,7,2,3,gold);r(25,7,2,3,gold);break
 case 6:
  box(12,-4,2,8,green);box(5,-6,6,4,'#82cf42');box(15,-7,7,4,green)
  r(6,-5,4,1,'#c5f852');r(12,-3,2,4,'#75da5d')
  box(0,4,5,3,'#fa7b9b');r(2,5,2,2,gold);break
 case 7:
  box(3,-2,19,6,fur);box(7,-5,11,4,fur);box(0,3,25,3,white);box(10,-8,5,3,white)
  for(let x=4;x<22;x+=4)r(x,0,2,2,white)
  box(3,16,19,4,'#ca374b');r(6,16,3,4,white);r(12,16,3,4,white);break
 case 8:
  box(0,3,25,2,'#965231')
  for(let x of [3,14]){box(x,0,8,7,gold);box(x+1,1,6,5,'#44cdda');r(x+2,2,2,2,white)}
  break
 case 9:
  box(3,-2,19,5,red);box(0,3,25,2,ink)
  for(let j=0;j<5;j++){r(3+j*2,-6+j*2,3,3,gold);r(19-j*2,-6+j*2,3,3,gold)}
  box(11,-2,3,5,gold);break
 case 10:
  for(let j=0;j<2;j++){
   box(j?19:1,-3,5,6,red);box(j?22:-1,-6,4,4,'#ff9139');r(j?25:-2,-8,2,4,gold)
   box(j?23:-2,8,3,5,fur)
  }
  box(8,0,9,4,fur);r(11,0,3,3,gold);break
 case 11:
  box(4,-6,17,2,gold);box(6,-8,13,1,white);r(6,-6,13,1,'#ffe58c')
  for(let x of [1,20]){box(x,4,4,2,'#dfafff');r(x+1,2,2,6,gold)}
  break
 }
 if(lv>=3){
  let x=team===0?7:8,y=team===0?-6:18
  r(x,y+3,10,2,'#ff9224')
  for(let k=0;k<3;k++)r(x+k*4,y,2,4,k===1?'#fff593':gold)
 }
 if(lv>=9)for(let [x,y] of [[-6,2],[30,-4],[32,16],[-5,21]]){
  r(x-2,y,5,1,gold);r(x,y-2,1,5,gold);r(x,y,1,1,white)
 }
}
function portrait(n,k=2,lvl=1){let c=document.createElement('canvas');c.width=50*k;c.height=50*k;cat(c.getContext('2d'),13*k,15*k,n,k,0,lvl);return c.toDataURL()}
function paint(c,p,phase,mode='',step=0){
 let g=c.getContext('2d'),w=c.width,h=c.height
 const r=(x,y,a,b,col)=>{g.fillStyle=col;g.fillRect(Math.floor(x),Math.floor(y),a,b)}
 let grad=g.createLinearGradient(0,0,0,h);grad.addColorStop(0,'#57c4f3');grad.addColorStop(.8,'#fff6bb');r(0,0,w,h,grad)
 function cloud(x,y){for(let a of [[0,5,32,4],[5,2,21,4],[9,0,10,3]])r(x+a[0],y+a[1],a[2],a[3],'#fffde9')}
 for(let i=0;i<5;i++)cloud((i*57+phase/3)%265-40,5+i*13%32)
 for(let i=0;i<2;i++)for(let x=0;x<w;x+=3){let y=48+i*16+Math.floor((Math.sin(x*.048+i*3)*11+Math.cos(x*.11)*5)/3)*3;r(x,y,3,h,i?'#5caea6':'#8dcfd3')}
 r(0,72,w,30,'#6ed5e4');for(let i=0;i<40;i++)r((i*43+phase)%w,72+i*7%19,6,1,'#c0f7ec')
 function tree(x,y,k=1){r(x-2,y-16,5,18,'#804938');for(let i=0;i<4;i++){let d=10-2*i;r(x-d,y-12-i*5,2*d,7,'#23665e');r(x-d,y-14-i*5,2*d,6,i>1?'#79be40':'#52aa46');r(x-d,y-14-i*5,d,3,'#aadb46')}}
 for(let x of [11,28,45,162,182,209])tree(x,86+x%6)
 for(let x=0;x<w;x+=6){let y=87+Math.floor(Math.cos(x*.055)*2);r(x,y,6,36,'#975b46');r(x,y,6,8,'#3a8651');r(x,y,6,5,'#92ca3e');r(x,y,6,2,'#d6ee71');r(x,y+8+x%5,5,6,'#ca8050');r(x,y+17+x%7,5,4,'#714842')}
 function house(x,y,t){
 let roof=['#e95337','#4987c1','#9c63ba','#158b86','#f19723'][t%5]
 r(x-14,y-20,28,20,ink);r(x-12,y-19,24,18,'#ffe19b');r(x-4,y-12,8,12,ink);r(x-2,y-10,5,10,'#ae6039')
 for(let i of [-10,6]){r(x+i,y-14,5,7,ink);r(x+i+1,y-13,3,4,'#9eeafa')}
 for(let i=0;i<7;i++){r(x-17+2*i,y-20-2*i,34-4*i,4,ink);r(x-15+2*i,y-20-2*i,30-4*i,3,roof);r(x-15+2*i,y-20-2*i,8,1,'#ffd17d')}
 r(x,y-44,2,12,ink);r(x+2,y-44,9,6,roof);r(x+4,y-43,2,2,'white')
 }
 house(53,86,0)
 for(let i=0;i<p.build.length;i++){let xy=[[164,86],[19,89],[195,85],[78,87],[136,88]][i];house(...xy,p.build[i])}
 r(87,86,37,3,'#538444')
 cat(g,92,56,p.cat,1,phase%13===0?3:phase%4<2?0:1,p.level[p.cat]||1)
 if(mode==='fight'){let x=153+Math.round(36*step);r(x,68,20,17,ink);r(x+2,70,16,13,'#9263d3');r(x+4,74,3,4,'white');r(x+11,74,3,4,'white');r(x+8,79,3,2,ink);if(phase%4<2)r(119,74,10,2,'#fff487')}
 else if(!p.build.length){r(147,76,17,12,ink);r(149,77,13,10,'#dd7833');r(149,79,13,2,'#ffce4b');r(154,81,4,4,'#fff08b')}
 for(let i=0;i<10;i++)r(i*21,86+i%4,2,2,i%2?'#fff':'#ff935e')
}
