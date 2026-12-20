import {Chess} from './chess-lib.js';
self.onmessage=e=>{
 const input=e.data;let engine=null,fallback=null,finished=false;
 const level=Math.max(1,Math.min(20,+input.level||9));
 function end(){if(finished)return;finished=true;clearTimeout(timer);if(engine)engine.terminate();if(fallback)fallback.terminate()}
 function useFallback(){
  if(finished||fallback)return;
  if(engine){engine.terminate();engine=null}
  try{fallback=new Worker('./ai-fallback.js?v=kindergarten-easy-5',{type:'module'});fallback.onmessage=x=>{if(x.data.done){self.postMessage(x.data);end()}else self.postMessage(x.data)};fallback.onerror=()=>{self.postMessage({done:true,error:true});end()};fallback.postMessage(input)}
  catch{self.postMessage({done:true,error:true});end()}
 }
 let timer=setTimeout(useFallback,3000);
 try{
  const game=new Chess();if(input.pgn)game.loadPgn(input.pgn);
  if(game.isGameOver()){self.postMessage({done:true,move:null});end();return}
  if(level<=5){useFallback();return}
  engine=new Worker('./stockfish-19-lite-single.js');
  engine.onerror=useFallback;
  engine.onmessage=event=>{
   if(finished)return;
   const line=typeof event.data==='string'?event.data:'';
   if(line==='uciok'){
    engine.postMessage('setoption name Threads value 1');
    engine.postMessage('setoption name MultiPV value 1');
    engine.postMessage('setoption name Skill Level value '+Math.max(0,Math.min(20,level)));
    engine.postMessage('setoption name UCI_LimitStrength value true');
    if(level>=6){const elo=Math.round(1320+(level-6)*1870/14);engine.postMessage('setoption name UCI_Elo value '+elo)}
    engine.postMessage('isready');
   }else if(line==='readyok'){
    engine.postMessage('position fen '+game.fen());
    const ms=level<=4?280:level<=8?430:level<=12?650:level<=16?900:1400;
    engine.postMessage('go movetime '+ms);
   }else if(line.startsWith('bestmove ')){
    const m=line.match(/^bestmove\s+([a-h][1-8][a-h][1-8][qrbn]?)/);
    if(!m){useFallback();return}
    const u=m[1],move={from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]||'q'};
    self.postMessage({done:true,move});end();
   }
  };
  engine.postMessage('uci');
 }catch(err){useFallback()}
};
