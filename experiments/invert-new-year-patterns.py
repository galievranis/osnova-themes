"""Invert occupied cells of the 5px knitted grid, preserving the original stitch outline."""
from pathlib import Path
import re,xml.etree.ElementTree as ET
root=Path(__file__).resolve().parents[1]
pitch=5; count=110
number=re.compile(r'-?(?:\d*\.\d+|\d+)(?:[eE][-+]?\d+)?')
for brand in ('dtf','vc'):
 source=root/'public'/f'new-year-{brand}.svg'
 tree=ET.parse(source).getroot()
 subpaths=re.findall(r'M[^M]+',tree[0].get('d'))
 occupied=set()
 for path in subpaths:
  coords=list(map(float,number.findall(path)))
  # Each closed subpath is one V. Locate it by its actual visual center.
  xs,ys=coords[::2],coords[1::2]
  center_x=(min(xs)+max(xs))/2
  center_y=(min(ys)+max(ys))/2
  occupied.add((int(center_x//pitch)%count,int(center_y//pitch)%count))
 assert len(occupied)==len(subpaths),'Multiple stitches assigned to one cell'
 cells={(x,y) for y in range(count) for x in range(count)}
 inverted=cells-occupied
 assert not occupied & inverted and occupied | inverted==cells
 prototype=subpaths[0]
 coords=list(map(float,number.findall(prototype)))
 base_x=int(((min(coords[::2])+max(coords[::2]))/2)//pitch)*pitch
 base_y=int(((min(coords[1::2])+max(coords[1::2]))/2)//pitch)*pitch
 def translate(path,dx,dy):
  axis=0
  def shift(match):
   nonlocal axis
   value=float(match.group())+(dy if axis%2 else dx);axis+=1
   return f'{value:.6f}'.rstrip('0').rstrip('.')
  return number.sub(shift,path)
 paths=[translate(prototype,x*pitch-base_x,y*pitch-base_y) for x,y in sorted(inverted,key=lambda c:(c[1],c[0]))]
 output=root/'exports/patterns'/f'new-year-{brand}-inverted.svg'
 output.write_text('<svg xmlns="http://www.w3.org/2000/svg" width="550" height="550" viewBox="0 0 550 550" fill="none">\n<path fill="black" d="'+''.join(paths)+'"/>\n</svg>\n')
 ET.parse(output)
 print(f'{brand}: {len(occupied)} occupied -> {len(inverted)} inverse stitches; all {count*count} cells verified')
