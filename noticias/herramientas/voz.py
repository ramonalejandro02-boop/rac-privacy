import asyncio, ssl, os, sys, json, edge_tts, edge_tts.communicate as c
c._SSL_CTX = ssl.create_default_context(cafile="/root/.ccr/ca-bundle.crt")
async def one(text,out,voice,rate):
    comm=edge_tts.Communicate(text,voice,rate=rate,proxy=os.environ.get("HTTPS_PROXY"),boundary="WordBoundary")
    sub=[]
    with open(out,"wb") as f:
        async for ch in comm.stream():
            if ch["type"]=="audio": f.write(ch["data"])
            elif ch["type"]=="WordBoundary": sub.append((ch["offset"]/1e7,ch["duration"]/1e7,ch["text"]))
    json.dump(sub,open(out+".json","w"),ensure_ascii=False)
async def main():
    text=open(sys.argv[1]).read().replace('\n',' ').strip()
    await one(text,sys.argv[2],sys.argv[3],sys.argv[4] if len(sys.argv)>4 else "+0%")
asyncio.run(main())
