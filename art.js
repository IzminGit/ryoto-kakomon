const ink='#20334a',pal=['#ffaf41','#80c2db','#ee8872','#a3cc62','#aa93ed','#f677b3','#5be6cc','#ffd442']
function cat(g,X,Y,n=0,k=1,pose=0,lvl=1){
 g.save();g.translate(X,Y);g.scale(k,k)
 const r=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)},fur=pal[n%8],s=n%2?'#2d80ae':'#f35c48'
 r(21,21,9,5,ink);r(27,17,5,7,ink);r(28,18,3,5,fur)
 r(5,17,19,11,ink);r(7,18,15,9,'#fff6da');r(4,26,8,4,ink);r(16,26,8,4,ink);r(6,27,5,2,'white');r(17,27,5,2,'white')
 g.translate(0,pose%2)
 r(0,20,8,4,ink);r(1,21,6,2,s);r(4,18,20,4,ink);r(5,18,18,3,s);r(7,19,8,1,'#ffb55e')
 const lines=['  ##                 ##  ','  #o##             ##o#  ','  #ooo#############ooo#  ','  #oppoooowwowwwoopppo#  ','  #oppoooowwowwwoopppo#  ',' ##oooooowwwwwwwwooooo## ',' #ooowwwwwwwwwwwwwwwooo# ','##oowwwwwwwwwwwwwwwwwoo##','#oowwwwwwwwwwwwwwwwwwwoo#','#oowwww##wwwwwwww##wwwoo#','#wwwwww##wwwwwwww##wwwww#','#wwwwww##wwwppwww##wwwww#','#wwwppwwwwww##wwwwwwppww#','#wwppppwww#w##w#wwwppppw#','##wwwwwwwww#ww#wwwwwwww##',' ##wwwwwwwwwwwwwwwwwww## ','  ##wwwwwwwwwwwwwwwww##  ','    #################    ']
 lines.forEach((line,y)=>[...line].forEach((v,x)=>{if(v!=' '){if(pose===3&&y>=9&&y<=11&&[7,8,17,18].includes(x))v=y===11?'#':'w';r(x,y,1,1,({'#':ink,o:fur,p:'#ffac93',w:'#fffcf1'})[v])}}))
 if(n||lvl>1){r(7,-2,12,4,ink);r(8,-1,10,2,fur);r(5,1,16,2,ink);r(6,1,14,1,fur);r(11,-3,4,4,ink);r(12,-2,2,2,'#ffef68')}
 if(lvl>=3)for(let x of [7,12,17]){r(x,-6,3,5,'#fca428');r(x,-6,2,2,'#ffff76')}
 g.restore()
}
function portrait(n,k=2,lvl=1){let c=document.createElement('canvas');c.width=36*k;c.height=40*k;cat(c.getContext('2d'),2*k,8*k,n,k,0,lvl);return c.toDataURL()}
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
