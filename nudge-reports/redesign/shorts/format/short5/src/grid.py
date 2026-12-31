"""python src/grid.py out.jpg cols cellwidth files...  quick contact sheet, time stamped from the frame number in the name"""
import sys, re; from PIL import Image, ImageDraw, ImageFont
o, c, w, f = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4:]; h = w*16//9; g = 6
S = Image.new('RGB', (c*(w+g), -(-len(f)//c)*(h+g))); d = ImageDraw.Draw(S); F = ImageFont.truetype('arialbd.ttf', w//9)
for i, p in enumerate(f):
    x, y = i%c*(w+g), i//c*(h+g); S.paste(Image.open(p).convert('RGB').resize((w, h), Image.LANCZOS), (x, y)); s = f"{int(re.findall(r'(\d+)\.', p)[-1])/30:.2f}s"
    b = d.textbbox((x+6, y+4), s, font=F); d.rectangle((b[0]-6, b[1]-4, b[2]+6, b[3]+4), fill='black'); d.text((x+6, y+4), s, font=F, fill='white')
S.save(o, quality=90)
