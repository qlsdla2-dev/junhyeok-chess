export function pieceSvg(type,color){
  const light=color==='w',id='p'+type+color;
  const fill='url(#'+id+')',edge=light?'#765c43':'#172b3c';
  const shapes={
    p:'<circle cx="32" cy="16" r="9"/><path d="M24 25q8 5 16 0l-2 9 7 14H19l7-14z"/>',
    r:'<path d="M16 9h7v7h6V9h6v7h6V9h7v17l-5 5 2 17H19l2-17-5-5z"/><path d="M18 26h28"/>',
    n:'<path d="M18 48q-1-11 10-20l-9 3-7-6 10-13 2-8 9 6q18 2 18 22l-5 16z"/><path d="M33 13q10 7 8 19M18 24l6 1"/>',
    b:'<path d="M32 4q14 10 13 20-1 8-9 12l7 12H21l7-12q-9-4-9-12Q18 14 32 4z"/><path d="m34 10-8 16"/>',
    q:'<path d="m13 17 8 24-2 7h26l-2-7 8-24-12 10-7-17-7 17z"/><circle cx="12" cy="15" r="4"/><circle cx="32" cy="8" r="4"/><circle cx="52" cy="15" r="4"/><path d="M20 39h24"/>',
    k:'<path d="M28 5h8v6h6v7h-6v6q12-8 16 2 3 8-10 17l2 5H20l2-5Q9 34 12 26q4-10 16-2v-6h-6v-7h6z"/><path d="M21 39h22"/>'
  };
  return '<svg viewBox="0 0 64 64" aria-hidden="true"><defs><linearGradient id="'+id+'" x2=".85" y2="1"><stop stop-color="'+(light?'#fffefa':'#728597')+'"/><stop offset=".55" stop-color="'+(light?'#fff0d3':'#344a60')+'"/><stop offset="1" stop-color="'+(light?'#dfbf8e':'#172839')+'"/></linearGradient></defs><g fill="'+fill+'" stroke="'+edge+'" stroke-width="2.1" stroke-linejoin="round" stroke-linecap="round">'+shapes[type]+'<path d="M19 47h26l4 6v5H15v-5z"/><path d="M17 53h30" fill="none"/></g>'+(type==='n'?'<circle cx="25" cy="18" r="2.1" fill="'+edge+'"/>':'')+'</svg>';
}