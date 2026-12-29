const input = document.getElementById('fileInput');
const drop = document.getElementById('dropzone');
const browse = document.getElementById('browseBtn');
const statusEl = document.getElementById('status');
const stage = document.getElementById('mediaStage');
const exportBtn = document.getElementById('exportBtn');
const brightness = document.getElementById('brightness');
const contrast = document.getElementById('contrast');
let current = null;

browse.addEventListener('click', e => { e.stopPropagation(); input.click(); });
drop.addEventListener('click', () => input.click());
['dragenter','dragover'].forEach(evt => drop.addEventListener(evt, e => {e.preventDefault();drop.classList.add('dragover');}));
['dragleave','drop'].forEach(evt => drop.addEventListener(evt, e => {e.preventDefault();drop.classList.remove('dragover');}));
drop.addEventListener('drop', e => { if(e.dataTransfer.files.length) upload(e.dataTransfer.files[0]); });
input.addEventListener('change', () => { if(input.files[0]) upload(input.files[0]); });

function prettySize(bytes){return bytes < 1024*1024 ? (bytes/1024).toFixed(0)+' KB' : (bytes/1024/1024).toFixed(1)+' MB';}
async function upload(file){
  statusEl.textContent = 'Uploading your file…';
  const wrap=document.getElementById('progressWrap'), bar=document.getElementById('progressBar');
  wrap.classList.add('visible'); bar.style.width='20%';
  const form=new FormData(); form.append('file',file);
  try{
    const xhr=new XMLHttpRequest();
    const result=await new Promise((resolve,reject)=>{
      xhr.open('POST','/api/upload');
      xhr.upload.onprogress=e=>{if(e.lengthComputable)bar.style.width=(e.loaded/e.total*90)+'%';};
      xhr.onload=()=>{let d;try{d=JSON.parse(xhr.responseText)}catch{d={error:'Upload failed.'}};xhr.status>=200&&xhr.status<300?resolve(d):reject(new Error(d.error||'Upload failed.'));};
      xhr.onerror=()=>reject(new Error('Network error while uploading.'));
      xhr.send(form);
    });
    current=result; bar.style.width='100%'; statusEl.textContent='Upload complete. Your media is ready.';
    document.getElementById('fileName').textContent=result.name;
    document.getElementById('fileSize').textContent=prettySize(result.size);
    document.getElementById('previewType').textContent=result.kind.toUpperCase();
    document.getElementById('editorHint').textContent=result.kind==='image'?'Adjust your image and export a high-quality copy.':'Preview your video and export the original file.';
    stage.innerHTML='';
    const el=document.createElement(result.kind==='image'?'img':'video');
    el.src=result.url;
    if(result.kind==='video'){el.controls=true;el.playsInline=true;}
    el.alt=result.kind==='image'?'Uploaded image preview':'';
    stage.appendChild(el);
    brightness.disabled=result.kind!=='image'; contrast.disabled=result.kind!=='image';
    exportBtn.disabled=false;
    document.querySelector('.control-heading span').textContent=result.kind.toUpperCase();
    if(result.kind==='video'){brightness.value=100;contrast.value=100;updatePreview();}
    document.getElementById('editor').scrollIntoView({behavior:'smooth',block:'start'});
  }catch(err){statusEl.textContent=err.message;}
  setTimeout(()=>wrap.classList.remove('visible'),700);
}
function updatePreview(){
  document.getElementById('brightnessValue').textContent=brightness.value+'%';
  document.getElementById('contrastValue').textContent=contrast.value+'%';
  const img=stage.querySelector('img');
  if(img)img.style.filter=`brightness(${brightness.value}%) contrast(${contrast.value}%)`;
}
brightness.addEventListener('input',updatePreview);contrast.addEventListener('input',updatePreview);
document.getElementById('resetBtn').addEventListener('click',()=>{brightness.value=100;contrast.value=100;updatePreview();});
exportBtn.addEventListener('click',async()=>{
  if(!current)return;
  exportBtn.disabled=true;exportBtn.textContent='Preparing export…';
  try{
    const endpoint=current.kind==='image'?'/api/process-image':'/api/export-original';
    const payload=current.kind==='image'?{id:current.id,brightness:Number(brightness.value)/100,contrast:Number(contrast.value)/100}:{id:current.id};
    const res=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});
    const data=await res.json();if(!res.ok)throw new Error(data.error||'Export failed.');
    const a=document.createElement('a');a.href=data.url;a.download=data.name;document.body.appendChild(a);a.click();a.remove();
    statusEl.textContent='Export ready. Your download has started.';
  }catch(err){statusEl.textContent=err.message;}
  finally{exportBtn.disabled=false;exportBtn.innerHTML='Export media <span>↓</span>';}
});
document.querySelectorAll('.card-link').forEach(link=>link.addEventListener('click',()=>{if(!current)statusEl.textContent='Upload a file first, then your studio will be ready.';}));
updatePreview();
