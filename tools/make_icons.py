# Рисует иконки приложения (фиолетовый фон, белый шестиугольник-к20) без сторонних библиотек.
import zlib, struct, math, os
def png(path, n):
    bg=(0x20,0x22,0x2C); ac=(0x8E,0x54,0xE9); wh=(255,255,255)
    cx=cy=n/2; R=n*0.36
    pts=[(cx+R*math.sin(math.pi/3*i), cy-R*math.cos(math.pi/3*i)) for i in range(6)]
    def inside(x,y,P):
        c=False
        for i in range(len(P)):
            x1,y1=P[i]; x2,y2=P[(i+1)%len(P)]
            if (y1>y)!=(y2>y) and x < (x2-x1)*(y-y1)/(y2-y1)+x1: c=not c
        return c
    tri=[(cx,cy-R*0.62),(cx+R*0.56,cy+R*0.36),(cx-R*0.56,cy+R*0.36)]
    rows=[]
    for y in range(n):
        row=bytearray([0])
        for x in range(n):
            px=bg
            if inside(x+.5,y+.5,pts): px=ac
            if inside(x+.5,y+.5,tri): px=wh
            row+=bytes(px)
        rows.append(bytes(row))
    raw=b''.join(rows)
    def chunk(t,d): return struct.pack('>I',len(d))+t+d+struct.pack('>I',zlib.crc32(t+d)&0xffffffff)
    data=b'\x89PNG\r\n\x1a\n'+chunk(b'IHDR',struct.pack('>IIBBBBB',n,n,8,2,0,0,0))+chunk(b'IDAT',zlib.compress(raw,9))+chunk(b'IEND',b'')
    open(path,'wb').write(data)
d=os.path.join(os.path.dirname(__file__),'..')
for n in (180,192,512): png(os.path.join(d,f'icon-{n}.png'),n)
