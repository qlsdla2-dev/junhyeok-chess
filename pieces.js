export function pieceSvg(type,color){
 const light=color==='w',id='jch-'+type+color;
 const body={
  p:'<circle cx="32" cy="18" r="8"/><path d="M24 29Q32 33 40 29L43 39Q48 42 50 49L47 54H17L14 49Q16 42 21 39Z"/>',
  r:'<path d="M14 12H23V20H27V12H37V20H41V12H50V30L45 34V48H19V34L14 30Z"/>',
  n:'<path d="M18 50Q15 43 19 36L27 29L20 23L22 16L30 20Q33 13 42 15L46 20L43 25Q51 27 50 35L45 40L47 50Z"/>',
  b:'<path d="M32 8Q45 18 43 29Q42 36 37 39L46 50L43 55H21L18 50L27 39Q20 35 20 28Q19 17 32 8Z"/>',
  q:'<path d="M14 17L21 26L23 14L32 23L41 14L43 26L50 17L46 37Q44 41 42 43L46 51L43 55H21L18 51L22 43Q18 40 17 37Z"/><circle cx="14" cy="14" r="3"/><circle cx="23" cy="10" r="3"/><circle cx="32" cy="18" r="3"/><circle cx="41" cy="10" r="3"/><circle cx="50" cy="14" r="3"/>',
  k:'<path d="M26 15H38V24Q48 20 51 28Q54 36 42 41L46 51L43 55H21L18 51L22 41Q10 36 13 28Q16 20 26 24Z"/><path d="M29 3H35V9H41V15H35V22H29V15H23V9H29Z"/>'
 };
 const detail={
  p:'<path d="M21 47H43M25 51H39"/>',
  r:'<path d="M18 28H46M22 36H42M22 45H42"/>',
  n:'<path d="M24 35Q30 31 38 32M23 43Q32 47 42 42"/><circle cx="40" cy="22" r="1.8" fill="currentColor" stroke="none"/>',
  b:'<path d="M31 14L27 26L35 24L31 14ZM23 48H41"/>',
  q:'<path d="M21 36H43M24 48H40"/>',
  k:'<path d="M27 32H37M24 48H40"/>'
 };
 const main=light?'#fff7e4':'#253746',edge=light?'#8a623a':'#101d27',hi=light?'#fff':'#9cabb5';
 return '<svg viewBox="0 0 64 64" aria-hidden="true" focusable="false"><defs><linearGradient id="'+id+'" x1="0" y1="0" x2=".9" y2="1"><stop stop-color="'+(light?'#fffdf5':'#718695')+'"/><stop offset=".53" stop-color="'+main+'"/><stop offset="1" stop-color="'+(light?'#c89d63':'#101d27')+'"/></linearGradient></defs><g fill="url(#'+id+')" stroke="'+edge+'" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round">'+body[type]+'<path d="M14 53Q32 49 50 53V58H14Z"/><path d="'+(type==='k'?'M29 5H35M26 12H38':type==='n'?'M23 24L29 26':type==='r'?'M18 30H46':type==='q'?'M20 40H44':'M22 50H42')+'" fill="none" stroke="'+hi+'" stroke-width="1.5"/><g fill="none" stroke="'+edge+'" stroke-width="1.1">'+detail[type]+'</g></g></svg>';
}
