"""Generate seamless knitted holiday tiles with stitch-grid brand wordmarks.

Run manually with Python 3; no external dependencies.
"""

from pathlib import Path
cells=set()
# 100 stitch columns across a seamless 550 px tile.
def stitch(x,y):cells.add((x%100,y%100))
def motif(pattern,cx,cy):
 h=len(pattern);w=len(pattern[0])
 for y,row in enumerate(pattern):
  for x,v in enumerate(row):
   if v=='#':stitch(cx+x-w//2,cy+y-h//2)
flake=[
'......#......',
'..#...#...#..',
'...#..#..#...',
'.#..#.#.#..#.',
'..#..###..#..',
'...#######...',
'#############',
'...#######...',
'..#..###..#..',
'.#..#.#.#..#.',
'...#..#..#...',
'..#...#...#..',
'......#......']
tree=['.....#.....','....###....','...#####...','....###....','...#####...','..#######..','...#####...','..#######..','.#########.','###########','....###....','....###....']
deer = [
    '..........#...#..',
    '.........##..##..',
    '..........####...',
    '............##...',
    '...........#####.',
    '...........##.###',
    '...........###...',
    '..#........###...',
    '.##.##########...',
    '..###########....',
    '..###########....',
    '...##########....',
    '...##.....###....',
    '...##.....#.#....',
    '..##......#..#...',
    '..#.......#..#...',
    '.##......##..##..',
]
assert all(len(row) == 17 for row in deer)
small_diamond = ['.#.', '#.#', '.#.']
diamond=['...#...','..#.#..','.#...#.','#..#..#','.#...#.','..#.#..','...#...']
for x in range(100):
 for y in [0,1,48,49]:stitch(x,y)
 # Chevron bands around each half of the repeat.
 for offset in [7,41,57,91]:
  stitch(x,offset+abs((x%10)-5))
for x in [10,30,50,70,90]:motif(flake,x,25)
for index, x in enumerate([0,20,40,60,80]):
    motif(deer if index % 2 == 0 else tree, x, 75)

# Alternate little diamonds between the large snowflakes.
for x in [0,20,40,60,80]:motif(diamond,x,25)
for x in [10,30,50,70,90]:motif(small_diamond,x,75)


def write_tile(name, stitches):
    paths = []
    for x, y in sorted(stitches, key=lambda point: (point[1], point[0])):
        px, py = x * 5.5, y * 5.5
        paths.append(f'M{px+1:.2f} {py+0.8:.2f}Q{px+1.5:.2f} {py+3:.2f} {px+2.75:.2f} {py+4.5:.2f}Q{px+4:.2f} {py+3:.2f} {px+4.5:.2f} {py+0.8:.2f}')
    svg = '<svg xmlns="http://www.w3.org/2000/svg" width="550" height="550" viewBox="0 0 550 550" fill="none">\n<path stroke="black" stroke-width="1.15" stroke-linecap="round" stroke-linejoin="round" d="' + ' '.join(paths) + '"/>\n</svg>\n'
    (root / 'public' / name).write_text(svg)


root = Path(__file__).resolve().parent.parent
write_tile('new-year.svg', cells)

# Small knitted wordmarks: block DTF and the stacked vc.ru signature.
glyphs = {
    'D': ['####.', '#...#', '#...#', '#...#', '#...#', '#...#', '####.'],
    'T': ['#####', '..#..', '..#..', '..#..', '..#..', '..#..', '..#..'],
    'F': ['#####', '#....', '#....', '####.', '#....', '#....', '#....'],
    'v': ['.....', '.....', '#...#', '#...#', '.#.#.', '.#.#.', '..#..'],
    'c': ['.....', '.....', '.####', '#....', '#....', '#....', '.####'],
    'r': ['.....', '.....', '#.##.', '##..#', '#....', '#....', '#....'],
    'u': ['.....', '.....', '#...#', '#...#', '#...#', '#..##', '.##.#'],
}

def word(text):
    return ['.'.join(glyphs[letter][y] for letter in text) for y in range(7)]

dtf = word('DTF')
vc_top = ['.' + row + '.' for row in word('vc')]
vc_bottom = [('##' if y >= 5 else '..') + row for y, row in enumerate(word('ru'))]
vc = vc_top + ['.' * 13] + vc_bottom
for brand, bitmap, width, height in [('dtf', dtf, 34, 14), ('vc', vc, 20, 23)]:
    branded = {(x, y) for x, y in cells if not (0 <= x <= 40 and 14 <= y <= 36)}
    for y in range(height):
        for x in range(width):
            if bitmap[y * len(bitmap) // height][x * len(bitmap[0]) // width] == '#':
                branded.add((20-width//2+x, 25-height//2+y))
    write_tile(f'new-year-{brand}.svg', branded)
