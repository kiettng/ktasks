import type { CSSProperties } from 'react';

/** Readable foreground on arbitrary user-selected badge colors. */
export function solidColor(color: string): CSSProperties {
  const channels = color.slice(1).match(/.{2}/g)!.map(c => {
    const n = parseInt(c, 16) / 255;
    return n <= 0.04045 ? n / 12.92 : ((n + 0.055) / 1.055) ** 2.4;
  });
  const luminance = channels[0] * .2126 + channels[1] * .7152 + channels[2] * .0722;
  const ink = luminance > .179 ? '#000000' : '#ffffff';
  const rgb = color.slice(1).match(/.{2}/g)!.map(c => parseInt(c,16));
  const soft = rgb.map(channel=>Math.round(255*.88+channel*.12));
  const luminanceOf = (values:number[])=>values.map(channel=>{const n=channel/255;return n<=.04045?n/12.92:((n+.055)/1.055)**2.4;}).reduce((sum,n,i)=>sum+n*[.2126,.7152,.0722][i],0);
  let text = [...rgb];
  for(let i=0;i<12&&(luminanceOf(soft)+.05)/(luminanceOf(text)+.05)<4.5;i++)text=text.map(channel=>Math.round(channel*.8));
  const hex = (values:number[])=>'#'+values.map(value=>value.toString(16).padStart(2,'0')).join('');
  return { backgroundColor: color, color: ink, '--badge-fill': color, '--badge-ink': ink, '--badge-soft':hex(soft), '--badge-soft-ink':hex(text) } as CSSProperties;
}
