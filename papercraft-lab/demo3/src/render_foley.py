import asyncio, base64, functools, http.server, socketserver, threading
from pathlib import Path
from playwright.async_api import async_playwright
root=Path(__file__).resolve().parent
Handler=functools.partial(http.server.SimpleHTTPRequestHandler,directory=str(root))
server=socketserver.TCPServer(('127.0.0.1',0),Handler); threading.Thread(target=server.serve_forever,daemon=True).start()
async def main():
 async with async_playwright() as p:
  browser=await p.chromium.launch(channel='chrome',headless=True)
  page=await browser.new_page(); await page.goto(f'http://127.0.0.1:{server.server_address[1]}/index.html')
  data=await page.evaluate('''async () => {const {renderOffline,encodeWav16}=await import('./lib/paper-sound.js');let events=[];for(let t=1;t<28;t+=.78)events.push({t,kind:'step',surface:'grass',foot:Math.round(t/.78)%2});[8,16,22,28.5].forEach((t,i)=>events.push({t,kind:'flap',size:.7,pan:i%2?.7:-.7}));let b=encodeWav16(await renderOffline(events,40));let s='';for(let i=0;i<b.length;i+=8192)s+=String.fromCharCode(...b.subarray(i,i+8192));return btoa(s)}''')
  (root/'foley.wav').write_bytes(base64.b64decode(data));await browser.close()
asyncio.run(main());server.shutdown()

