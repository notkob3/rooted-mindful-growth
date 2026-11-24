/* Rooted educational demo. Entries are saved in localStorage on this browser only. */
const STORAGE_KEY = 'rooted_demo_wins_v1';
const form = document.getElementById('win-form');
const entry = document.getElementById('win-entry');
const list = document.getElementById('win-list');
const live = document.getElementById('live-status');
const plant = document.getElementById('plant-illustration');
const plantLabel = document.getElementById('plant-label');
const clearButton = document.getElementById('clear-wins');
let wins = [];
try { const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]'); wins = Array.isArray(parsed) ? parsed.filter(x => typeof x === 'string').slice(0,100) : []; } catch { wins=[]; }
function persist(){ try{ localStorage.setItem(STORAGE_KEY, JSON.stringify(wins)); }catch{ live.textContent='Your browser could not save this entry; it remains in this tab until refresh.'; } }
function render(){
 list.replaceChildren();
 if(!wins.length){ const li=document.createElement('li');li.textContent='No wins logged yet. Try adding one!';list.appendChild(li); }
 for(const text of [...wins].reverse()){
   const li=document.createElement('li');li.textContent='🌱 '+text;list.appendChild(li);
 }
 // No pressure mechanic: display milestones, never penalize missed days.
 const label = wins.length === 0 ? 'Your little sprout is ready 🌱' : wins.length < 3 ? 'Little wins make a difference 🌿' : wins.length < 6 ? 'Look how far you have grown 🪴' : 'You are blooming at your own pace 🌻';
 plantLabel.textContent=label;
}
form.addEventListener('submit',event=>{
 event.preventDefault();
 const text = entry.value.trim();
 if(!text) return;
 wins.push(text.slice(0,250)); persist(); render(); entry.value='';
 live.textContent='Another little win! Your effort matters.';
 plant.classList.remove('is-celebrating'); void plant.getBoundingClientRect(); plant.classList.add('is-celebrating');
 window.setTimeout(()=>plant.classList.remove('is-celebrating'),750);
 entry.focus();
});
clearButton.addEventListener('click',()=>{ if(!wins.length)return; if(window.confirm('Delete all demo entries from this browser?')){ wins=[];persist();render();live.textContent='Demo entries cleared.'; }});
render();
