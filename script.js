const pool = [...QUESTIONS].sort(()=>Math.random()-0.5).slice(0, Math.max(10, QUESTIONS.length));
let idx = 0; let score = 0;
const stage = document.getElementById('stage');
const roundEl = document.getElementById('round');
const scoreEl = document.getElementById('score');
const bar = document.getElementById('bar');

function renderQuestion(){
  const q = pool[idx];
  roundEl.textContent = `Round ${idx+1}/${pool.length}`;
  scoreEl.textContent = `Score ${score}`;
  bar.style.width = `${((idx)/pool.length)*100}%`;
  stage.innerHTML = `
    <div class="emoji" aria-live="polite">${q.emoji}</div>
    <div class="question">${q.prompt}</div>
    <div class="grid">
      ${q.options.map((opt,i)=>`
        <button class="option" data-i="${i}"><strong>${String.fromCharCode(65+i)}.</strong> <span>${opt}</span></button>
      `).join('')}
    </div>
    <div class="footer">
      <div class="hint">💡 Hint: ${q.hint}</div>
      <button class="ghost" id="skipBtn">Skip</button>
    </div>
  `;
  stage.querySelectorAll('.option').forEach(btn=>btn.addEventListener('click', onAnswer));
  stage.querySelector('#skipBtn').addEventListener('click', ()=>reveal(null,true));
}

function onAnswer(e){
  const picked = Number(e.currentTarget.dataset.i);
  reveal(picked,false);
}

function reveal(picked, skipped){
  const q = pool[idx];
  const buttons = [...stage.querySelectorAll('.option')];
  buttons.forEach((b,i)=>{
    b.disabled = true;
    if(i===q.answer) b.classList.add('correct');
    if(picked!==null && i===picked && picked!==q.answer) b.classList.add('wrong');
  });
  if(picked===q.answer) score++;
  const foot = stage.querySelector('.footer');
  foot.innerHTML = `
    <div class="hint">${skipped? '⏭️ Skipped!' : picked===q.answer ? '✅ Correct!' : '❌ Oops!'} 
      <span class="muted">Answer: <strong>${q.options[q.answer]}</strong></span>
    </div>
    <button class="next" id="nextBtn">${idx < pool.length-1 ? 'Next →' : 'See Results →'}</button>
  `;
  document.getElementById('nextBtn').addEventListener('click', next);
}

function next(){
  idx++;
  if(idx < pool.length){
    renderQuestion();
  }else{
    renderEnd();
  }
}

function renderEnd(){
  bar.style.width = '100%';
  roundEl.textContent = `Finished`;
  scoreEl.textContent = `Score ${score}/${pool.length}`;
  const percent = Math.round((score/pool.length)*100);
  const msg = percent>=90 ? "Emoji Grandmaster 🤩" :
              percent>=70 ? "Great job! 🥳" :
              percent>=50 ? "Nice! Keep practicing 😊" :
                            "Warm-up round complete 💪";
  stage.innerHTML = `
    <div class="center">
      <div class="big">${msg}</div>
      <p class="question">You scored <strong>${score}</strong> out of <strong>${pool.length}</strong> (${percent}%).</p>
      <div style="display:flex; gap:10px; justify-content:center; flex-wrap:wrap; margin-top:14px;">
        <button class="restart" id="restartBtn">Play Again</button>
        <button class="share" id="shareBtn">Share my score</button>
      </div>
    </div>
  `;
  document.getElementById('restartBtn').addEventListener('click', ()=>{
    idx=0; score=0; pool.sort(()=>Math.random()-0.5); renderQuestion();
  });
  document.getElementById('shareBtn').addEventListener('click', async ()=>{
    const text = `I scored ${score}/${pool.length} in the Emoji Riddle Game 🧩✨ — can you beat me?`;
    try{
      if(navigator.share){ await navigator.share({text, title:'Emoji Riddle Game'}); }
      else{ await navigator.clipboard.writeText(text); alert('Score copied to clipboard! Paste it anywhere 😄'); }
    }catch(e){}
  });
}

renderQuestion();