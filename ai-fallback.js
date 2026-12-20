import {Chess} from './chess-lib.js';
const values={p:100,n:325,b:340,r:510,q:930,k:0};
function evaluate(c,side){
 if(c.isCheckmate())return c.turn()===side?-1000000:1000000;
 if(c.isDraw())return 0;
 let score=0;
 const endgame=c.board().flat().filter(p=>p&&p.type!=='k'&&p.type!=='p').length<=4;
 for(const row of c.board())for(const p of row){if(!p)continue;
  const f=p.square.charCodeAt(0)-97,r=+p.square[1]-1,forward=p.color==='w'?r:7-r;
  const center=3.5-(Math.abs(f-3.5)+Math.abs(r-3.5))/2;
  let v=values[p.type];
  if(p.type==='p')v+=forward*(endgame?12:8)+center*5;
  if(p.type==='n')v+=center*(endgame?6:13);
  if(p.type==='b')v+=center*8;
  if(p.type==='q'&&forward>1)v-=forward*3;
  const king=p.type==='k'?(endgame?center*14:-center*8):0;
  score+=(p.color===side?1:-1)*(v+king);
 }
 const mobility=c.moves().length;
 return score+(c.turn()===side?mobility:-mobility)*1.6;
}
function priority(m){
 const from=m.from.charCodeAt(0)-97,to=m.to.charCodeAt(0)-97,rank=+m.to[1],advance=m.color==='w'?rank-1:8-rank;
 const center=3.5-Math.abs(to-3.5);
 let score=(m.captured?values[m.captured]*10-values[m.piece]:0)+(m.promotion?1200:0)+(m.san.includes('+')?65:0)+(m.san.includes('#')?1000000:0);
 if(m.piece==='p')score+=center*12+advance*2+(from===3||from===4?6:0);
 if(m.piece==='n'||m.piece==='b')score+=center*10+(m.piece==='n'?9:2);
 if(m.san.includes('O-O'))score+=38;
 return score;
}function ordered(c){return c.moves({verbose:true}).sort((a,b)=>priority(b)-priority(a))}
function search(c,side,depth,alpha,beta,width,ply=0){
 if(c.isCheckmate())return c.turn()===side?-1000000+ply:1000000-ply;
 if(c.isDraw())return 0;
 if(depth<=0)return evaluate(c,side);
 const moves=ordered(c).slice(0,width);let best=c.turn()===side?-Infinity:Infinity;
 for(const m of moves){c.move(m);const v=search(c,side,depth-1,alpha,beta,width,ply+1);c.undo();
  if(c.turn()===side){best=Math.max(best,v);alpha=Math.max(alpha,best)}else{best=Math.min(best,v);beta=Math.min(beta,best)}
  if(beta<=alpha)break}
 return best;
}
self.onmessage=e=>{const {pgn,level}=e.data,c=new Chess();try{
 if(pgn)c.loadPgn(pgn);const moves=ordered(c);if(!moves.length){self.postMessage({done:true,move:null});return}
 const lv=Math.max(1,Math.min(20,+level||1));
 if(lv===1){const m=moves[Math.floor(Math.random()*moves.length)];self.postMessage({done:true,move:{from:m.from,to:m.to,promotion:m.promotion||'q'}});return}
 if(lv===2){const pool=moves.filter(m=>!m.captured||values[m.captured]<=values[m.piece]);const set=pool.length?pool:moves;
  const m=set[Math.floor(Math.random()*Math.min(set.length,12))];self.postMessage({done:true,move:{from:m.from,to:m.to,promotion:m.promotion||'q'}});return}
 const depth=lv<=5?1:lv<=9?2:lv<=14?3:4;
 const width=lv<=5?8:lv<=9?12:lv<=14?18:24;
 const noise=lv<=5?55:lv<=9?18:lv<=14?4:0;
 let best=-Infinity,chosen=moves[0],nodes=0;const end=Date.now()+(lv>=15?2400:lv>=10?1900:1200);
 for(const m of moves){
  c.move(m);const score=search(c,c.turn()==='w'?'b':'w',depth-1,-Infinity,Infinity,width,1);c.undo();nodes++;
  const jitter=noise?Math.random()*noise:0;
  if(score+jitter>best){best=score+jitter;chosen=m}
  if(Date.now()>end&&nodes>=Math.min(5,Math.ceil(width/2)))break;
  self.postMessage({done:false,move:{from:chosen.from,to:chosen.to,promotion:chosen.promotion||'q'}});
 }
 self.postMessage({done:true,move:{from:chosen.from,to:chosen.to,promotion:chosen.promotion||'q'}});
 }catch(err){self.postMessage({done:true,error:String(err&&err.stack||err)})}
};