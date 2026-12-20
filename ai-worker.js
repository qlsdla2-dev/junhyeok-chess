import {Chess} from './chess-lib.js';
const values={p:100,n:320,b:335,r:500,q:900,k:0};
function evaluate(c,side){
  if(c.isCheckmate())return c.turn()===side?-100000:100000;
  if(c.isDraw())return 0;
  let score=0;
  for(const row of c.board())for(const p of row){if(!p)continue;
    const file=p.square.charCodeAt(0)-97,rank=+p.square[1]-1;
    const center=3.5-(Math.abs(file-3.5)+Math.abs(rank-3.5))/2;
    const advance=p.color==='w'?rank:7-rank;
    let v=values[p.type]+(p.type==='p'?advance*7+center*4:p.type==='n'||p.type==='b'?center*10:0);
    score+=(p.color===side?1:-1)*v;
  }
  return score;
}
function ordered(c){
  return c.moves({verbose:true}).sort((a,b)=>priority(b)-priority(a));
}
function priority(m){return (m.captured?values[m.captured]*10-values[m.piece]:0)+(m.promotion?800:0)+(m.san.includes('+')?45:0)}
function search(c,side,depth,alpha,beta,width){
  if(depth===0||c.isGameOver())return evaluate(c,side);
  const max=c.turn()===side;let best=max?-Infinity:Infinity;
  for(const m of ordered(c).slice(0,width)){
    c.move(m);const s=search(c,side,depth-1,alpha,beta,width);c.undo();
    if(max){best=Math.max(best,s);alpha=Math.max(alpha,best)}
    else{best=Math.min(best,s);beta=Math.min(beta,best)}
    if(beta<=alpha)break;
  }
  return best;
}
self.onmessage=e=>{
  const {pgn,level}=e.data,c=new Chess();
  try{
    if(pgn)c.loadPgn(pgn);
    const side=c.turn(),moves=ordered(c);
    if(!moves.length){self.postMessage({done:true,move:null});return}
    if(level<=3){
      const m=moves[Math.floor(Math.random()*moves.length)];
      self.postMessage({done:true,move:{from:m.from,to:m.to,promotion:m.promotion||'q'}});return;
    }
    const depth=level<8?1:level<14?2:3,width=level<8?12:Math.min(14,5+Math.floor(level/2));
    let best=-Infinity,chosen=moves[0];
    for(const m of moves.slice(0,width)){
      c.move(m);let s=search(c,side,depth-1,-Infinity,Infinity,Math.max(4,Math.floor(width/2)));c.undo();
      s+=Math.random()*(21-level)*2;
      if(s>best){best=s;chosen=m}
      self.postMessage({done:false,move:{from:chosen.from,to:chosen.to,promotion:chosen.promotion||'q'}});
    }
    self.postMessage({done:true,move:{from:chosen.from,to:chosen.to,promotion:chosen.promotion||'q'}});
  }catch(err){self.postMessage({done:true,error:true})}
};