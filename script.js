// Slytherin Puzzle — Vanilla JS implementation
(function(){
  // DOM
  const board = document.getElementById('board');
  const movesEl = document.getElementById('moves');
  const statusEl = document.getElementById('status');
  const btnShuffle = document.getElementById('btn-shuffle');
  const btnLevels = document.getElementById('btn-levels');
  const levelModal = document.getElementById('level-modal');
  const levelBtns = document.querySelectorAll('.level-btn');
  const btnCloseLevels = document.getElementById('close-levels');
  const btnSound = document.getElementById('btn-sound');

  let SIZE = 4;
  let tiles = [];
  let moves = 0;
  let soundOn = true;

  // Audio using WebAudio API (no external files)
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  const audioCtx = new AudioCtx();

  function beep(freq, dur, type='sine', when=0){
    if(!soundOn) return;
    const o = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, audioCtx.currentTime + when);
    g.gain.setValueAtTime(0.0001, audioCtx.currentTime + when);
    g.gain.exponentialRampToValueAtTime(0.12, audioCtx.currentTime + when + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + when + dur);
    o.connect(g); g.connect(audioCtx.destination);
    o.start(audioCtx.currentTime + when);
    o.stop(audioCtx.currentTime + when + dur + 0.02);
  }

  function moveSound(){ beep(880,0.08,'square'); }
  function victorySound(){
    beep(660,0.16,'sine', 0);
    beep(880,0.14,'sine', 0.12);
    beep(1320,0.2,'sawtooth', 0.26);
  }

  function createSolved(size){
    const arr = [];
    for(let i=1;i< size*size;i++) arr.push(i);
    arr.push(0);
    return arr;
  }

  function isNeighbor(i,j){
    const xi = i % SIZE, xj = j % SIZE;
    const yi = Math.floor(i / SIZE), yj = Math.floor(j / SIZE);
    return Math.abs(xi-xj) + Math.abs(yi-yj) === 1;
  }

  function render(){
    board.innerHTML = '';
    board.style.gridTemplateColumns = `repeat(${SIZE}, 1fr)`;
    board.style.gridTemplateRows = `repeat(${SIZE}, 1fr)`;
    tiles.forEach((n,i)=>{
      const t = document.createElement('div');
      t.className = 'tile' + (n===0? ' empty':'');
      t.dataset.index = i;
      if(n!==0){
        t.innerHTML = `<span class="snake">🐍</span><span class="num">${n}</span>`;
      } else {
        t.innerHTML = '';
      }
      t.addEventListener('click', ()=> onTileClick(i));
      board.appendChild(t);
    });
    movesEl.textContent = 'الحركات: ' + moves;
  }

  function onTileClick(i){
    const zi = tiles.indexOf(0);
    if(isNeighbor(i, zi)){
      tiles[zi] = tiles[i];
      tiles[i] = 0;
      moves++;
      render();
      moveSound();
      statusEl.textContent = 'جاري اللعب...';
      if(isSolved()){
        statusEl.textContent = 'مبروك! حلّيت اللغز';
        victorySound();
        setTimeout(()=> alert('🎉 مبروك! حلّيت اللغز في ' + moves + ' حركة'), 120);
      }
    }
  }

  function isSolved(){
    for(let i=0;i<tiles.length;i++){
      if(tiles[i] !== (i+1) % (SIZE*SIZE)) return false;
    }
    return true;
  }

  function shuffleArray(arr){
    // make solvable by performing random valid moves
    let grid = arr.slice();
    let emptyIdx = grid.indexOf(0);
    const movesDelta = [-SIZE, SIZE, -1, 1];
    for(let k=0;k<200;k++){
      const possible = movesDelta.map(d=>emptyIdx+d)
        .filter(j=> j>=0 && j<grid.length && isNeighbor(emptyIdx,j));
      const pick = possible[Math.floor(Math.random()*possible.length)];
      [grid[emptyIdx],grid[pick]] = [grid[pick],grid[emptyIdx]];
      emptyIdx = pick;
    }
    return grid;
  }

  function shuffle(){
    tiles = shuffleArray(createSolved(SIZE));
    moves = 0;
    render();
    statusEl.textContent = 'تم الخلط! ابدأ الآن';
  }

  // Level selection handlers
  btnLevels.addEventListener('click', ()=> {
    levelModal.classList.remove('hidden');
  });
  btnCloseLevels.addEventListener('click', ()=> {
    levelModal.classList.add('hidden');
  });
  levelBtns.forEach(b=>{
    b.addEventListener('click', ()=>{
      SIZE = parseInt(b.dataset.size,10);
      tiles = createSolved(SIZE);
      tiles = shuffleArray(tiles);
      moves = 0;
      render();
      levelModal.classList.add('hidden');
      statusEl.textContent = 'المستوى: ' + SIZE + '×' + SIZE;
    });
  });

  btnShuffle.addEventListener('click', shuffle);
  btnSound.addEventListener('click', ()=>{
    soundOn = !soundOn;
    btnSound.textContent = soundOn? '🔊 صوت':'🔇 كتم';
  });

  // init default
  (function init(){
    tiles = shuffleArray(createSolved(SIZE));
    render();
    statusEl.textContent = 'المستوى: ' + SIZE + '×' + SIZE + ' — اضغط على المستويات لتغيير';
  })();

})();
