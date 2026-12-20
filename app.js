import {Chess} from './chess-lib.js';
import {pieceSvg} from './pieces.js';
import {lessons} from './lessons.js';
import {getGrowthLevel,setGrowthLevel,growthLabel,recordGrowth} from './growth.js';
const $=id=>document.getElementById(id);
const game=new Chess();
const growthKey='junhyeok-chess-player-level',fixedKey='junhyeok-chess-fixed-level',modeKey='junhyeok-chess-ai-mode';let aiMode=localStorage.getItem(modeKey)==='fixed'?'fixed':'adaptive';
let soundPosition=null;let view='home',opponent='ai',side='w',level=getGrowthLevel(aiMode==='adaptive'?growthKey:fixedKey,aiMode==='adaptive'?1:9),active={opponent:'ai',side:'w',level:getGrowthLevel(growthKey,1),aiMode},selected=null,targets=[],worker=null,workerTimer=null,version=0,thinking=false,started=false,elapsed=0,clock=null,lastMove=null,latest=null,growthRecorded=false;
const names=['유치원',...Array.from({length:6},(_,i)=>'초등 '+(i+1)+'학년'),...Array.from({length:3},(_,i)=>'중학생 '+(i+1)+'학년'),...Array.from({length:3},(_,i)=>'고등학생 '+(i+1)+'학년'),...Array.from({length:4},(_,i)=>'대학생 '+(i+1)+'학년'),'박사','교수','프로 체스 선수'];
const traits=['자유롭게 말을 골라요.','잡을 수 있는 말을 조금 더 살펴요.','중앙으로 나오는 말을 살펴요.','말의 가치와 위치를 비교해요.','공격과 수비를 함께 살펴요.','한 수의 결과를 더 꼼꼼히 봐요.','중앙과 말의 활동을 살펴요.','상대의 응수를 한 수 더 읽어요.','두 수를 읽고 교환을 비교해요.','상대의 공격을 살펴요.','유력한 후보를 더 넓게 봐요.','말의 안전을 비교해요.','두 수 앞의 변화를 살펴요.','세 수 앞을 읽기 시작해요.','후보 수의 결과를 비교해요.','상대의 응수를 더 넓게 읽어요.','세 수 앞의 후보를 비교해요.','더 많은 후보를 살펴요.','넓은 후보에서 수를 골라요.','현재 가장 넓게 읽는 단계예요.'];
function show(v){
  if(view==='game'&&clock!==null){elapsed+=Date.now()-clock;clock=null}
  view=v;for(const id of ['home','setup','game','learn'])$(id).hidden=id!==v;
  $('nav').hidden=v==='home';document.querySelectorAll('[data-view]').forEach(b=>b.classList.toggle('selected',b.closest('nav')&&b.dataset.view===v));
  if(v==='game'&&started&&!game.isGameOver())clock=Date.now();
  window.scrollTo(0,0);
}
document.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>show(b.dataset.view));
function setChoices(){
  document.querySelectorAll('[data-opp]').forEach(b=>b.classList.toggle('selected',b.dataset.opp===opponent));
  document.querySelectorAll('[data-side]').forEach(b=>b.classList.toggle('selected',b.dataset.side===side));
  $('aiSettings').hidden=opponent==='human';document.querySelectorAll('[data-ai-mode]').forEach(b=>{b.classList.toggle('selected',b.dataset.aiMode===aiMode);b.setAttribute('aria-pressed',String(b.dataset.aiMode===aiMode))});$('levelSetting').hidden=aiMode==='adaptive';$('botHint').textContent=traits[level-1];$('growthHint').textContent=aiMode==='adaptive'?'AI 모드 · '+level+'단계 '+growthLabel(level)+' · 이기면 +1, 지면 −1':'수준 선택 · '+level+'단계 '+growthLabel(level)+'로 고정';
}
document.querySelectorAll('[data-opp]').forEach(b=>b.onclick=()=>{opponent=b.dataset.opp;setChoices()});document.querySelectorAll('[data-ai-mode]').forEach(b=>b.onclick=()=>{aiMode=b.dataset.aiMode;try{localStorage.setItem(modeKey,aiMode)}catch(e){};level=getGrowthLevel(aiMode==='adaptive'?growthKey:fixedKey,aiMode==='adaptive'?1:9);$('level').value=level;setChoices()});
document.querySelectorAll('[data-side]').forEach(b=>b.onclick=()=>{side=b.dataset.side;setChoices()});
names.forEach((n,i)=>{const o=document.createElement('option');o.value=i+1;o.textContent=(i+1)+'단계 · '+n;$('level').append(o)});
$('level').onchange=()=>{level=setGrowthLevel(fixedKey,+$('level').value,9);setChoices()};
names.forEach((n,i)=>{const row=document.createElement('div');row.className='bot-row';const b=document.createElement('b'),p=document.createElement('p');b.textContent=(i+1)+'단계 · '+n;p.textContent=traits[i];row.append(b,p);$('botList').append(row)});
$('level').value=level;$('helpBot').onclick=()=>$('botDialog').showModal();setChoices();
document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>$(b.dataset.close).close());
function stopWorker(){version++;if(worker){worker.terminate();worker=null}clearTimeout(workerTimer);thinking=false;latest=null}
function duration(){return elapsed+(clock===null?0:Date.now()-clock)}
function timeText(){const s=Math.floor(duration()/1000);return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0')}
setInterval(()=>{$('time').textContent='대국 시간 '+timeText();$('menuTime').textContent='대국 시간 '+timeText()},250);
function resetGame(){
  stopWorker();game.reset();level=getGrowthLevel(aiMode==='adaptive'?growthKey:fixedKey,aiMode==='adaptive'?1:9);$('level').value=level;setChoices();active={opponent,side:opponent==='human'?'w':side,level,aiMode};selected=null;targets=[];lastMove=null;elapsed=0;clock=null;growthRecorded=false;started=true;show('game');render();maybeAI();
}
$('start').onclick=resetGame;
function humanTurn(){return active.opponent==='human'||game.turn()===active.side}
function drawBoard(el,c,orientation,click,sel=null,legal=[],last=null){
  el.textContent='';const files='abcdefgh';
  for(let r=0;r<8;r++)for(let f=0;f<8;f++){
    const file=orientation==='w'?f:7-f,rank=orientation==='w'?8-r:r+1,sq=files[file]+rank;
    const p=c.get(sq),b=document.createElement('button');
    b.className='square '+((file+rank)%2===0?'light':'dark');
    b.setAttribute('aria-label',sq+(p?' '+pieceName(p.type)+' '+(p.color==='w'?'흰색':'검은색'):''));
    if(sq===sel)b.classList.add('chosen');
    if(legal.some(m=>m.to===sq))b.classList.add(p?'capture':'legal');
    if(last&&(last.from===sq||last.to===sq))b.classList.add('last');
    if(p&&p.type==='k'&&p.color===c.turn()&&c.isCheck())b.classList.add('check');
    if(p)b.innerHTML=pieceSvg(p.type,p.color);
    if(f===0||r===7){const co=document.createElement('span');co.className='coord';co.textContent=(f===0?rank:'')+(r===7?files[file]:'');b.append(co)}
    b.onclick=()=>click(sq);el.append(b);
  }
}
function pieceName(p){return {p:'폰',n:'나이트',b:'비숍',r:'룩',q:'퀸',k:'킹'}[p]}
function playerLine(id,color,label){
  const el=$(id);el.textContent='';const n=document.createElement('span'),t=document.createElement('span');
  n.textContent=label+' · '+(color==='w'?'흰색':'검은색');t.textContent=game.turn()===color&&!game.isGameOver()?'차례':'';
  el.classList.toggle('active',game.turn()===color&&!game.isGameOver());el.append(n,t);
}
function render(){
  const position=game.fen().split(" ")[0];if(soundPosition!==null&&position!==soundPosition)playMoveSound();soundPosition=position;
  const bottom=active.opponent==='human'?'w':active.side,top=bottom==='w'?'b':'w';
  drawBoard($('board'),game,bottom,onSquare,selected,targets,lastMove);
  playerLine('topPlayer',top,active.opponent==='human'?'상대 (2P)':'AI · '+active.level+'단계 '+growthLabel(active.level));
  playerLine('bottomPlayer',bottom,active.opponent==='human'?'플레이어 (1P)':'플레이어');
  let s=game.isCheckmate()?'체크메이트 · '+(game.turn()==='w'?'검은색':'흰색')+' 승리':game.isDraw()?'무승부':thinking?'컴퓨터가 생각 중…':game.isCheck()?'체크! 킹을 지켜요':(game.turn()==='w'?'흰색':'검은색')+' 차례';
  if(active.opponent==='ai'&&!growthRecorded&&game.isGameOver()){
    growthRecorded=true;
    if(game.isCheckmate()){
      const aiWon=game.turn()===active.side;if(active.aiMode==='adaptive'){const result=recordGrowth(growthKey,aiWon,1);level=result.next;$('level').value=level;setChoices();s+=' · 다음 AI 단계 '+level+' '+growthLabel(level)}else s+=' · '+active.level+'단계 유지';
    }else s+=' · 비겼어요. AI 단계 유지';
  }
  $('gameStatus').textContent=s;$('undo').disabled=game.history().length===0;
  $('moveList').textContent=game.pgn().replace(/\[[^\]]*\]/g,'').trim()||'아직 둔 수가 없어요.';
  if(game.isGameOver()&&clock!==null){elapsed+=Date.now()-clock;clock=null}
}
function onSquare(sq){
  if(thinking||game.isGameOver()||!humanTurn())return;
  const move=targets.filter(m=>m.to===sq);
  if(selected&&move.length){
    if(move.some(m=>m.promotion)){promote(selected,sq);return}
    makeMove({from:selected,to:sq});return;
  }
  const p=game.get(sq);selected=p&&p.color===game.turn()?sq:null;
  targets=selected?game.moves({square:selected,verbose:true}):[];render();
}
function promote(from,to){
  const box=$('promoteChoices');box.textContent='';
  for(const p of ['q','r','b','n']){const b=document.createElement('button');b.innerHTML=pieceSvg(p,game.turn());b.style.width='64px';b.style.height='64px';b.onclick=()=>{$('promotion').close();makeMove({from,to,promotion:p})};box.append(b)}
  $('promotion').showModal();
}
function makeMove(m){
  try{lastMove=game.move(m);selected=null;targets=[];render();maybeAI()}catch(e){$('gameStatus').textContent='갈 수 없는 자리예요.'}
}
function maybeAI(){
  if(active.opponent!=='ai'||humanTurn()||game.isGameOver()||thinking)return;
  thinking=true;render();const v=++version;
  function finish(m){
    if(v!==version)return;
    if(worker){worker.terminate();worker=null}clearTimeout(workerTimer);thinking=false;
    m=m||game.moves({verbose:true})[0]; if(m){try{lastMove=game.move(m)}catch(e){$('gameStatus').textContent='다시 시작해 주세요.'}}
    render();
  }
  try{
    worker=new Worker('./ai-worker.js',{type:'module'});
    worker.onmessage=e=>{if(e.data.move)latest=e.data.move;if(e.data.done)finish(latest)};
    worker.onerror=()=>finish(latest);
    worker.postMessage({pgn:game.pgn(),level:active.level});
    workerTimer=setTimeout(()=>finish(latest),4000);
  }catch(e){finish(null)}
}
function undo(){
  stopWorker();if(!game.history().length){render();return}
  game.undo();
  if(active.opponent==='ai'&&game.turn()!==active.side&&game.history().length)game.undo();
  lastMove=null;selected=null;targets=[];if(clock===null&&!game.isGameOver()&&view==='game')clock=Date.now();
  render();maybeAI();
}
$('undo').onclick=undo;
function leaveFull(){
  $('app').classList.remove('full');$('fullMenu').hidden=true;
  if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});
}
$('fullscreen').onclick=()=>{
  $('app').classList.add('full');$('fullMenu').hidden=false;
  if($('app').requestFullscreen)$('app').requestFullscreen().catch(()=>{});
};
document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement)leaveFull()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!document.fullscreenElement&&$('app').classList.contains('full'))leaveFull()});
$('fullMenu').onclick=()=>$('menu').showModal();$('exitFull').onclick=()=>{$('menu').close();leaveFull()};
$('settings').onclick=()=>{leaveFull();stopWorker();show('setup')};
document.querySelectorAll('[data-action]').forEach(b=>b.onclick=()=>{$('menu').close();$(b.dataset.action).click()});
function getSaves(){try{return JSON.parse(localStorage.getItem('junhyeok-chess-saves')||'[]')}catch(e){return []}}
function openSaves(mode){
  $('localSave').hidden=mode==='load';$('pgnExport').hidden=mode==='load';$('saveMsg').textContent='';listSaves();$('saveDialog').showModal();
}
$('save').onclick=()=>openSaves('save');$('load').onclick=$('homeLoad').onclick=()=>openSaves('load');
function loadRecord(s){
  const test=new Chess();test.loadPgn(s.pgn);stopWorker();game.loadPgn(s.pgn);
  active={opponent:s.opponent==='human'?'human':'ai',side:s.side==='b'?'b':'w',level:Math.min(20,Math.max(1,+s.level||1)),aiMode:s.aiMode==='fixed'?'fixed':'adaptive'};
  opponent=active.opponent;side=active.side;level=active.level;$('level').value=level;setChoices();
  elapsed=+s.elapsed||0;clock=null;started=true;growthRecorded=game.isGameOver();selected=null;targets=[];lastMove=null;
  $('saveDialog').close();leaveFull();show('game');render();maybeAI();
}
function listSaves(){
  const box=$('saveList');box.textContent='';
  getSaves().forEach((s,i)=>{
    const row=document.createElement('div');row.className='save-row';
    const label=document.createElement('p');label.textContent=new Date(s.date).toLocaleString('ko-KR')+' · '+(s.opponent==='human'?'친구랑':'컴퓨터');
    const b=document.createElement('button');b.textContent='이어 두기';b.onclick=()=>{try{loadRecord(s)}catch(e){$('saveMsg').textContent='불러오지 못했어요.'}};
    row.append(label,b);box.append(row);
  });
}
$('localSave').onclick=()=>{
  try{const a=getSaves();if(a.length>=30){$('saveMsg').textContent='저장 목록이 가득 찼어요. 기보 파일을 받아 주세요.';return}
    a.unshift({...active,pgn:game.pgn(),elapsed:duration(),date:new Date().toISOString()});
    localStorage.setItem('junhyeok-chess-saves',JSON.stringify(a));$('saveMsg').textContent='저장했어요!';listSaves();
  }catch(e){$('saveMsg').textContent='저장하지 못했어요.'}
};
$('pgnExport').onclick=()=>{
  const u=URL.createObjectURL(new Blob([game.pgn()],{type:'application/x-chess-pgn'})),a=document.createElement('a');
  a.href=u;a.download='junhyeok-chess.pgn';a.click();setTimeout(()=>URL.revokeObjectURL(u),30000);
};
$('fileLoad').onchange=async function(){
  const f=this.files[0];if(!f)return;
  try{if(f.size>1000000)throw Error();loadRecord({pgn:await f.text(),...active,elapsed:0})}
  catch(e){$('saveMsg').textContent='기보 파일을 읽지 못했어요.'}finally{this.value=''}
};
$('heroPieces').innerHTML=['r','n','b','q','k','p'].map((p,i)=>pieceSvg(p,i%2?'b':'w')).join('');
show('home');
const tiers=[...new Set(lessons.map(l=>l.tier))],resultKey='junhyeok-chess-lessons';
let results={};try{results=JSON.parse(localStorage.getItem(resultKey)||'{}')||{}}catch(e){}
let tier=tiers[0],li=0,attemptWrong=false,lessonDone=false,lessonGame=null,lessonSel=null,lessonTargets=[];
function mark(result){
  results[li]=result;try{localStorage.setItem(resultKey,JSON.stringify(results))}catch(e){}
  lessonNumbers();
}
function lessonNumbers(){
  $('tiers').textContent='';$('lessonNums').textContent='';
  tiers.forEach(t=>{const b=document.createElement('button');b.textContent=t;b.className=t===tier?'selected':'';b.onclick=()=>{tier=t;li=lessons.findIndex(l=>l.tier===t);loadLesson()};$('tiers').append(b)});
  lessons.forEach((l,i)=>{if(l.tier!==tier)return;
    const b=document.createElement('button');b.textContent=i+1;b.title=l.title;b.className=i===li?'selected':'';
    if(results[i])b.dataset.result=results[i];b.setAttribute('aria-label',(i+1)+'강 '+l.title+(results[i]?' '+results[i]:''));
    b.onclick=()=>{li=i;loadLesson()};$('lessonNums').append(b);
  });
}
function feedback(ok,text){
  $('feedback').textContent=text;$('feedback').className=ok?'good':'bad';
  if(!ok){attemptWrong=true;mark('X');return}
  lessonDone=true;if(!attemptWrong)mark('O');$('nextLesson').disabled=false;
}
function loadLesson(){
  const l=lessons[li];tier=l.tier;attemptWrong=false;lessonDone=false;lessonSel=null;lessonTargets=[];
  $('lessonTitle').textContent=(li+1)+'강 · '+l.title;$('lessonText').textContent=l.text;
  $('question').textContent=l.fen?'말을 눌러 갈 수 있는 칸을 찾아요.':l.question;
  $('feedback').textContent='';$('feedback').className='';$('answers').textContent='';
  $('lessonBoard').hidden=!l.fen;
  if(l.fen){
    lessonGame=new Chess(l.fen);
    drawLessonBoard();
  }else{
    l.options.forEach((o,i)=>{const b=document.createElement('button');b.textContent=o;b.onclick=()=>{
      if(lessonDone)return;feedback(i===l.answer,i===l.answer?l.why:'다시 생각해 봐요. '+l.text);
    };$('answers').append(b)});
  }
  $('prevLesson').disabled=li===0;$('nextLesson').disabled=true;
  $('nextLesson').textContent=li===lessons.length-1?'대국하기':'다음 →';lessonNumbers();
}
function drawLessonBoard(){
  drawBoard($('lessonBoard'),lessonGame,'w',sq=>{
    if(lessonDone)return;const l=lessons[li];
    if(lessonSel&&lessonTargets.some(m=>m.to===sq)){
      if(lessonSel!==l.from){feedback(false,'안내한 말을 찾아보세요.');return}
      const m=lessonTargets.find(m=>m.to===sq);lessonGame.move(m);
      lessonSel=null;lessonTargets=[];drawLessonBoard();feedback(true,'잘했어요! 이 말이 갈 수 있는 칸이에요.');return;
    }
    if(sq===l.from){lessonSel=sq;lessonTargets=lessonGame.moves({square:sq,verbose:true})}
    else {lessonSel=null;lessonTargets=[];feedback(false,'움직일 말을 먼저 눌러요.')}
    drawLessonBoard();
  },lessonSel,lessonTargets);
}
$('prevLesson').onclick=()=>{if(li>0){li--;loadLesson()}};
$('nextLesson').onclick=()=>{if(!lessonDone)return;if(li===lessons.length-1)show('setup');else{li++;loadLesson()}};
document.querySelectorAll('[data-view="learn"]').forEach(b=>b.addEventListener('click',()=>{if(!lessonGame&&li===0)loadLesson()}));
loadLesson();

function toHome(){if(started&&!game.isGameOver()&&!confirm("대국이 끝나지 않았어요. 대국을 종료하고 메인 화면으로 갈까요?"))return;document.getElementById("menu").close();stopWorker();leaveFull();show("home")}
function restartMatch(){if(!game.isGameOver()&&started&&!confirm("진행 중인 대국을 다시 시작할까요?"))return;document.getElementById("menu").close();resetGame()}
document.getElementById("homeGame").onclick=toHome;document.getElementById("restart").onclick=document.getElementById("menuRestart").onclick=restartMatch;

let moveSoundContext=null;function playMoveSound(){try{if(!moveSoundContext)moveSoundContext=new(window.AudioContext||window.webkitAudioContext)();const c=moveSoundContext,o=c.createOscillator(),g=c.createGain();o.type="sine";o.frequency.value=480;g.gain.setValueAtTime(.045,c.currentTime);g.gain.exponentialRampToValueAtTime(.001,c.currentTime+.075);o.connect(g);g.connect(c.destination);o.start();o.stop(c.currentTime+.08)}catch(e){}}document.getElementById("board").addEventListener("pointerdown",()=>{try{if(!moveSoundContext)moveSoundContext=new(window.AudioContext||window.webkitAudioContext)();if(moveSoundContext.state==="suspended")moveSoundContext.resume()}catch(e){}});
