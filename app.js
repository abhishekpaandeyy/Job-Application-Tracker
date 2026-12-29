'use strict';
const $ = selector => document.querySelector(selector);
const stages = ['Saved', 'Applied', 'Interview', 'Offer', 'Closed'];
const colors = [
  ['#6751bd','#eee8ff'], ['#2660b1','#e2efff'], ['#965205','#fff0ce'],
  ['#11725c','#d6f6e9'], ['#555b70','#e3e6ef']
];
const key = 'shortlist.v1';
const form = $('#editor');
const fields = ['company','role','stage','task','due'];
const dateKey = date => [date.getFullYear(), String(date.getMonth()+1).padStart(2,'0'),
  String(date.getDate()).padStart(2,'0')].join('-');

function examples() {
  return [
    ['Orbit Labs','Java Developer Intern',0,'Tailor résumé',1],
    ['Juniper Studio','Frontend Intern',0,'Add portfolio link',3],
    ['Pixel Grove','React Developer',1,'Follow up with recruiter',5],
    ['Bluefin Cloud','Backend Intern',1,'Review SQL joins',2],
    ['Kite Works','Full Stack Intern',2,'Prepare project demo',0],
    ['Mint Valley','UI Developer Intern',3,'Review offer details',4]
  ].map(([company,role,index,task,days],id) => {
    const date = new Date();
    date.setDate(date.getDate()+days);
    return {id,company,role,stage:stages[index],task,due:dateKey(date),sample:true};
  });
}

let rows;
try {
  rows = JSON.parse(localStorage.getItem(key)) ?? examples();
  localStorage.setItem(key, JSON.stringify(rows));
} catch {
  rows = [];
  alert('Storage unavailable. Enable browser storage and reload to save applications.');
}
let selected;
for (const name of stages) {
  $('#filter').add(new Option(name,name));
  $('#stage').add(new Option(name,name));
}

function save(next) {
  try {
    localStorage.setItem(key,JSON.stringify(next));
  } catch {
    alert('Could not save changes. Check available browser storage.');
    return;
  }
  rows = next;
  $('dialog').close();
  render();
}

function edit(item) {
  selected = item.id;
  $('#remove').hidden = selected == null;
  $('h2').textContent = selected == null ? 'New application' : 'Edit application';
  for (const field of fields) form.elements[field].value = item[field] || '';
  $('dialog').showModal();
}

function makeCard(item,today) {
  const card = $('template').content.firstElementChild.cloneNode(true);
  card.querySelector('b').textContent = item.company[0].toUpperCase();
  card.querySelector('.brand span').textContent = item.company;
  card.querySelector('strong').textContent = item.role;
  card.querySelector('.task').textContent = item.task;
  if (item.due) {
    const time = card.querySelector('time');
    time.dateTime = item.due;
    const date = new Date(item.due+'T12:00:00');
    const label = date.toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'});
    time.textContent = item.due === today ? 'Due today' : 'Due '+label;
    if (item.due < today) {
      time.className = 'late';
      time.textContent = 'Overdue · '+label;
    }
  }
  card.onclick = () => edit(item);
  return card;
}

function render() {
  const today = dateKey(new Date());
  const stage = $('#filter').value;
  const query = $('#search').value.trim().toLowerCase();
  const matches = rows.filter(r => (!stage || stage === r.stage) &&
    (r.company+' '+r.role).toLowerCase().includes(query));
  $('#summary').textContent = matches.length+' of '+rows.length+' applications · '+
    matches.filter(r => r.due === today).length+' due today';
  $('#clear').hidden = !rows.some(r => r.sample);
  $('#board').replaceChildren();
  stages.forEach((name,index) => {
    const items = matches.filter(r => r.stage === name);
    if (stage ? stage !== name : name === 'Closed' && !items.length) return;
    const lane = document.createElement('section');
    lane.className = 'lane';
    lane.style.setProperty('--ink',colors[index][0]);
    lane.style.setProperty('--tint',colors[index][1]);
    const title = document.createElement('h3');
    title.textContent = name;
    const count = document.createElement('em');
    count.textContent = items.length;
    title.append(count);
    lane.append(title);
    items.sort((a,b) => (a.due || 'z').localeCompare(b.due || 'z'));
    for (const item of items) lane.append(makeCard(item,today));
    const add = document.createElement('button');
    add.className = 'more';
    add.textContent = '+ Add to '+name;
    add.onclick = () => edit({stage:name});
    lane.append(add);
    $('#board').append(lane);
  });
}

form.onsubmit = event => {
  event.preventDefault();
  const item = {id:selected ?? Date.now()};
  for (const field of fields) item[field] = form.elements[field].value.trim();
  $('#search').value = $('#filter').value = '';
  save(selected == null ? [...rows,item] : rows.map(r => r.id === selected ? item : r));
};
$('#add').onclick = () => edit({stage:$('#filter').value || stages[0]});
$('#cancel').onclick = () => $('dialog').close();
$('#remove').onclick = () => {
  if (confirm('Delete this application?')) save(rows.filter(r => r.id !== selected));
};
$('#clear').onclick = () => {
  if (confirm('Remove all unedited examples?')) save(rows.filter(r => !r.sample));
};
$('#search').oninput = $('#filter').onchange = render;
window.addEventListener('storage', event => {
  if (event.key === key && event.newValue) {
    rows = JSON.parse(event.newValue);
    render();
  }
});
$('#export').onclick = () => {
  // Quote CSV fields and neutralize spreadsheet formulas.
  const quote = value => '"' + value.replace(/^[=+@-]/, "'$&").replaceAll('"','""') + '"';
  const lines = rows.map(row => fields.map(field => quote(row[field])).join(','));
  const csv = [fields.join(','), ...lines].join('\r\n');
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));
  link.download = 'shortlist.csv';
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href),1000);
};
render();
