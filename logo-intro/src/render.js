// node render.js            -> renders both formats into ../
// node render.js stills     -> a few check frames into /tmp-style dir given by OUT
const {chromium}=require('playwright'),fs=require('fs'),{spawn}=require('child_process'),path=require('path');
const FPS=30,DUR=15,here=__dirname;
(async()=>{const M=JSON.parse(fs.readFileSync(path.join(here,'mark.json')));
 const src='data:image/png;base64,'+fs.readFileSync(path.join(here,'rings.png')).toString('base64');
 const b=await chromium.launch(),stills=process.argv[2]==='stills';
 for(const[name,w,h]of[['16x9',1920,1080],['9x16',1080,1920]]){
  const p=await b.newPage({viewport:{width:w,height:h}});await p.goto('file://'+path.join(here,'intro.html'));
  await p.evaluate(a=>init(...a),[w,h,M,src]);
  const frame=async t=>Buffer.from((await p.evaluate(t=>{renderAt(t);return c.toDataURL('image/png')},t)).split(',')[1],'base64');
  if(stills){for(const t of[1.4,4.4,6.2,9,14])fs.writeFileSync(`${process.env.OUT}/${name}-${t}.png`,await frame(t));continue;}
  const ff=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-framerate',FPS,'-i','-','-i',path.join(here,'soundtrack.wav'),
   '-c:v','libx264','-preset','slow','-crf','17','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-t',DUR,'-movflags','+faststart',
   path.join(here,'..',`concha-intro-${name}.mp4`)].map(String),{stdio:['pipe','inherit','inherit']});
  for(let i=0;i<FPS*DUR;i++)if(!ff.stdin.write(await frame(i/FPS)))await new Promise(r=>ff.stdin.once('drain',r));
  ff.stdin.end();const code=await new Promise(r=>ff.on('close',r));if(code)throw Error('ffmpeg '+code);}
 await b.close();})();
