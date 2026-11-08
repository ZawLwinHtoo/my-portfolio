(() => {
  const routeButton=document.getElementById('route-button');
  const delivery=document.getElementById('delivery');
  const routeStatus=document.getElementById('route-status');
  const labels=[...document.querySelectorAll('.city-label')];
  const steps=['Merchant: an order enters the workflow.','Dispatcher: review the order and assign a rider.','Rider: the order joins the delivery queue.'];
  let routeStep=-1;
  routeButton.addEventListener('click',()=>{
    routeStep=(routeStep+1)%3;
    delivery.classList.remove('route-traced');
    void delivery.offsetWidth;
    delivery.classList.add('route-traced');
    labels.forEach((label,i)=>label.classList.toggle('current',i===routeStep));
    routeStatus.textContent=steps[routeStep];
    routeButton.firstChild.textContent=routeStep===2?'Restart the journey ':'Next stop ';
  });
  const ideas=['Make the complex\nfeel simple.','Build. Learn.\nTry again.','Good ideas\ntravel together.','One small spark.\nMany possibilities.'];
  let idea=0;
  document.getElementById('add-idea').addEventListener('click',()=>{
    document.querySelector('.added-note')?.remove();
    const note=document.createElement('div');note.className='idea-note added-note';
    const label=document.createElement('small');label.textContent='YOUR SPARK / '+String(idea+1).padStart(2,'0');
    const content=document.createElement('strong');content.style.whiteSpace='pre-line';content.textContent=ideas[idea%ideas.length];
    const symbol=document.createElement('span');symbol.textContent='✳';
    note.append(label,content,symbol);document.getElementById('idea-space').append(note);
    document.getElementById('idea-status').textContent='A new idea on the canvas. Add another to change it.';idea++;
  });
  const scanButton=document.getElementById('scan-button');
  scanButton.addEventListener('click',()=>{
    const enabled=document.getElementById('scanner-view').classList.toggle('detected');
    scanButton.setAttribute('aria-pressed',String(enabled));
    scanButton.firstChild.textContent=enabled?'Return to raw view ':'Reveal the detection layer ';
    scanButton.querySelector('span').textContent=enabled?'−':'+';
    document.getElementById('scan-mode').textContent=enabled?'DETECTION LAYER':'RAW VIEW';
  });
})();
