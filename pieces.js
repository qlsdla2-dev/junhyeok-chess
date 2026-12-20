export function pieceSvg(type,color){
 const light=color==='w',id='chess-'+type+color,fill='url(#'+id+')',edge=light?'#75563b':'#152635';
 const body={
  p:'<circle cx="32" cy="17" r="8.5"/><path d="M24 27q8 4 16 0l-2 7 8 12q2 4-2 6H20q-4-2-2-6l8-12z"/>',
  r:'<path d="M16 10h8v7h5v-7h6v7h5v-7h8v17l-5 5v14H21V32l-5-5z"/>',
  n:'<path d="M18 49q-3-11 8-19l-11-5 8-12 4-7 8 6q15 3 17 16l5 4-7 5-2 14H21z"/>',
  b:'<path d="M32 5q15 10 14 21-1 8-9 12l8 13H19l8-13q-9-4-9-12Q17 15 32 5z"/>',
  q:'<path d="M13 19l9 8 1-13 9 8 9-8 1 13 9-8-5 19 5 8H18l5-8z"/>',
  k:'<path d="M28 4h8v7h7v7h-7v7q13-7 17 3 3 8-10 14l3 6H18l3-6Q8 36 11 28q4-10 17-3v-7h-7v-7h7z"/>'
 };
 const details={
  p:'<path d="M25 33q7 4 14 0M23 47h18"/>',
  r:'<path d="M20 28h24M22 35h20M24 42h16"/>',
  n:'<path d="M23 25q7-8 15-6M19 30l8 2M38 15q9 6 9 15"/><circle cx="38" cy="20" r="1.8" fill="'+edge+'" stroke="none"/>',
  b:'<path d="M31 12l-6 13 10-2-5-11M22 34q10 5 20 0M24 45h16"/>',
  q:'<circle cx="14" cy="16" r="3"/><circle cx="32" cy="9" r="3"/><circle cx="50" cy="16" r="3"/><path d="M21 38h22"/>',
  k:'<path d="M23 37h18M25 44h14M32 1v17M25 9h14"/>'
 };
 const base='<path d="M19 48h26l4 5v5H15v-5z"/><path d="M17 53h30M20 57h24" fill="none"/>';
 return '<svg viewBox="0 0 64 64" aria-hidden="true" focusable="false"><defs><linearGradient id="'+id+'" x1="0" y1="0" x2="1" y2="1"><stop stop-color="'+(light?'#fffdf3':'#6b8190')+'"/><stop offset=".48" stop-color="'+(light?'#f0dfb7':'#344c5b')+'"/><stop offset="1" stop-color="'+(light?'#bd9560':'#142b3a')+'"/></linearGradient><radialGradient id="shine-'+id+'" cx="28%" cy="18%" r="75%"><stop stop-color="'+(light?'#fff':'#b9c8d0')+'" stop-opacity=".48"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs><g fill="'+fill+'" stroke="'+edge+'" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round">'+body[type]+base+'<path d="'+(type==='n'?'M20 37q6 4 12 2':type==='r'?'M20 25h24':type==='q'?'M19 46h26':type==='k'?'M20 47h24':type==='b'?'M23 46h18':'M22 46h20')+'" fill="none" stroke="'+(light?'#fff8df':'#b7c7ce')+'" stroke-width="1.1"/></g><ellipse cx="29" cy="21" rx="21" ry="17" fill="url(#shine-'+id+')" pointer-events="none"/></svg>';
}
