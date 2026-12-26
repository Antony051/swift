const $ = s => document.querySelector(s);
const icons = {
history:'M3 4v6h6M3 10a9 9 0 1 1 1 7M12 7v6l4 2',
download:'M12 2v13m-5-5 5 5 5-5M3 15v6h18v-6',
mountain:'M1 15 9 4l4 5 3-4 7 10H12c-9 2 11 3-4 7M6 9l3 1 2-2',
pin:'M8 9 2 7v13l6 2 8-2 6 2V9l-5-2M8 14v8m8-8v6M12 16S7 10 7 7a5 5 0 0 1 10 0c0 3-5 9-5 9ZM12 6v2',
qc:'M3 18V8m5 7V3m5 6V6m5 3V1M16 11a4.5 4.5 0 1 0 .1 9A4.5 4.5 0 1 0 16 11m3 8 4 4',
file:'M5 2h10l5 5v15H5ZM15 2v6h5M8 13h9m-9 4h6',
rain:'M2 14V5m6 9V2m6 12V8m6 6V4M2 18q3-2 6 0t6 0 6 0M2 22q3-2 6 0t6 0 6 0',
tool:'M21 4l-5 5-2-2 5-5a6 6 0 0 0-8 7L2 18l4 4 9-9a6 6 0 0 0 6-9Z',
chart:'M2 2v19h20M5 16l5-7 4 4 7-10',
cloud:'M6 19a4 4 0 0 1 0-8 7 7 0 0 1 14 1 3.5 3.5 0 0 1-1 7Z',
book:'M12 6Q7 3 2 5v15q5-2 10 1 5-3 10-1V5q-5-2-10 1v15',
copy:'M8 8h13v14H8ZM4 16H2V2h13v2',
user:'M12 3a4 4 0 1 0 .1 8A4 4 0 1 0 12 3M3 21a9 7 0 0 1 18 0Z',
sun:'M12 7a5 5 0 1 0 .1 10A5 5 0 1 0 12 7M12 1v2m0 18v2M1 12h2m18 0h2M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2',
moon:'M20 16A10 10 0 0 1 8 3a10 10 0 1 0 12 13Z'
};
const icon = name => `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[name]}"/></svg>`;
document.querySelectorAll('i').forEach(i=>i.innerHTML=icon(i.dataset.icon));
const night = ()=>document.documentElement.classList.contains('night');
const screenshot = ()=>night()?'assets/grid-night.png':'assets/grid-day.png';
function syncTheme(){
  $('#theme').innerHTML='<i>'+icon(night()?'sun':'moon')+'</i>';
  $('#theme').ariaLabel=night()?'Switch to Lake Blue & Teal':'Switch to Slate & Seafoam';
  if($('#demo img')) $('#demo img').src=screenshot();
}
syncTheme();
$('#theme').onclick=()=>{
  document.documentElement.classList.toggle('night');
  syncTheme();
  try{localStorage.swiftView=night()?'night':'day'}catch{}
};
function menu(open){
  $('#links').classList.toggle('open',open);
  $('#menu').setAttribute('aria-expanded',open);
}
$('#menu').onclick=()=>menu(!$('#links').classList.contains('open'));
document.addEventListener('click',e=>{if(!e.target.closest('#menu'))menu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)});

const motion=matchMedia('(prefers-reduced-motion: reduce)');
let frame;
function scrollScene(){
  if(frame||motion.matches)return;
  frame=requestAnimationFrame(()=>{
    frame=null;
    const progress=scrollY/Math.max(1,document.body.scrollHeight-innerHeight);
    $('.land').style.setProperty('--drift',(progress-.5)*15+'px');
    $('.shot').style.setProperty('--float',Math.min(scrollY*.055,32)+'px');
    $('#stream').style.setProperty('--current',-progress*170);
    $('.glint').style.transform='translateX('+Math.sin(36*progress)+'px)';
  });
}
addEventListener('scroll',scrollScene,{passive:true});
scrollScene();
const watcher=new IntersectionObserver(entries=>entries.forEach(e=>{
  if(e.isIntersecting)e.target.classList.add('visible');
}),{threshold:.18});
document.querySelectorAll('section').forEach(el=>watcher.observe(el));

const months='Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ');
const line=(d,color,width=2)=>`<path class="series" pathLength="1" fill="none" stroke="${color}" stroke-width="${width}" d="${d}"/>`;
const label=(x,y,t)=>`<text x="${x}" y="${y}" text-anchor="middle">${t}</text>`;
function chart(type){
  const wind=type==='wind',rain=type==='rain';
  const title=wind?'Robit · Monthly wind speed (m/s)':rain?'Peak 30-minute rainfall (mm)':'Mean daily maximum temperature (°C)';
  const names=rain?['Source 1','Source 2']:['Model 1','Model 2'];
  const colors=['var(--blue)','var(--accent)'];
  const low=wind ? .7 : rain?0:24, step=wind ? .15 : rain?6:2;
  const x=v=>48+v*419,y=v=>188-(v-low)*127/(4*step);
  let s=label(250,16,title);
  for(let i=0;i<=4;i++){
    const v=low+step*i;
    s+=`<path stroke="var(--line)" opacity=".6" d="M48 ${y(v)}H467"/>`+label(24,y(v)+4,+v.toFixed(2));
  }
  if(wind){
    s+=line('M48 188L467 61','var(--accent)')+label(250,40,'SWIFT vs independent calculation');
    for(let i=0;i<=4;i++)s+=label(x(i/4),207,+(.7+.15*i).toFixed(2));
    s+=label(255,228,'Independent monthly mean (m/s)');
    measurements.wind.forEach(([a,b],i)=>s+=`<circle cx="${x((a-.7)/.6)}" cy="${y(b)}" r="4" fill="var(--blue)"><title>${months[i]} · SWIFT ${b} m/s</title></circle>`);
  }else{
    months.forEach((m,i)=>s+=label(x(i/11),210,m));
    measurements[type].forEach((values,j)=>{
      s+=`<circle cx="${145+135*j}" cy="37" r="5" fill="${colors[j]}"/>`+label(204+135*j,42,names[j]);
      s+=line('M'+values.map((v,i)=>x(i/11)+' '+y(v)).join(' L'),colors[j],2.6);
      values.forEach((v,i)=>s+=`<circle cx="${x(i/11)}" cy="${y(v)}" r="3.5" fill="${colors[j]}"><title>${months[i]} · ${names[j]} ${v.toFixed(2)}</title></circle>`);
    });
  }
  return `<svg class="plot" role="img" aria-label="${title}" viewBox="0 0 500 235">${s}</svg>`;
}
$('#validation').innerHTML=chart('wind');
const captions={
 map:'Select individual rainfall cells or use the full grid. Other variables follow the same coordinates.',
 rain:'Compare rainfall sources at a station over the same period. This chart shows monthly peaks.',
 repair:'Preview suggested values from nearby stations and dates before applying a repair.',
 wgn:'Compare two sets of weather generator statistics month by month.',
 history:'Compare saved runs, verify output receipts or restore an earlier revision as a new draft.'
};
function feature(tab){
  $('#caption').textContent=captions[tab];
  document.querySelectorAll('[data-tab]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.tab===tab));
  $('#demo').innerHTML=tab==='history'?
    '<strong>Run history · Example comparison</strong><table><tr><th>Setting</th><th>Run 01</th><th>Run 02</th></tr><tr><td>Rainfall</td><td>Source 1</td><td>Source 2</td></tr><tr><td>End year</td><td>2020</td><td>2025</td></tr></table><button data-info="history">How revisions work ↗</button>':tab==='map'?`<img src="${screenshot()}" alt="Example grid map in SWIFT">`:tab==='repair'?
    '<strong>Missing rainfall · Example</strong><table><tr><th>Date</th><th>Recorded</th><th>Suggested</th></tr><tr><td>12 Jun</td><td>4 mm</td><td>—</td></tr><tr><td>13 Jun</td><td>Missing</td><td>6 mm</td></tr></table><button data-info="check">Review methods ↗</button>':chart(tab);
}
document.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>feature(b.dataset.tab));
feature('rain');
const example=`<h3>Robit, Ethiopia</h3>
<p>Follow the <a href="https://swat.tamu.edu/software/quick-start/">SWAT+ Quick Start</a> for the Lake Tana basin example. Look for ClimateRobit in the extracted files.</p>
<a href="https://swat.tamu.edu/media/0mfdsemi/robit-swatplus-exampledatasets.zip">Download Robit from SWAT (ZIP) ↗</a>
<h3>Spain</h3><p>Use the <a href="https://swat.tamu.edu/data/spain/">SWAT Spain data page</a> for station observations and the SWAT+ weather generator database.</p>
<ul><li><a href="https://swat.tamu.edu/docs/swat/spain-dataset/pcp.rar">Rainfall (RAR) ↗</a></li>
<li><a href="https://swat.tamu.edu/docs/swat/spain-dataset/tmp.rar">Temperature (RAR) ↗</a></li>
<li><a href="https://swat.tamu.edu/docs/swat/spain-dataset/swatplus_wgn_SPAIN_sqlite.zip">SWAT+ WGN database (ZIP) ↗</a></li></ul>
<p>These are original archives. Extract the files and check their format, units and dates before importing into SWIFT.</p>`;
const quick='<ol><li>Open SWIFT.exe on Windows 64-bit with WebView2 installed. Choose <b>New Project</b> and a folder for the run.</li><li>Choose the data you have. Import station metadata or draw a polygon under Watershed.</li><li>Load daily files or select a product and period under Weather Sources. Preview the grid before downloading.</li><li>Review the QC Audit, confirm dates and units in Settings and choose Generate Output.</li></ol>';
const help={
 quick:['Quick start',quick+example],
 area:['Define your study area','<p>Already have stations? Import a CSV with id, name, lat, lon and elev columns. Otherwise, open Watershed and load a boundary or draw a polygon around your area. Use an existing watershed outline if you need a precise basin.</p>'],
 stations:['Select stations','<p>Pick a rainfall source in Weather Sources. Preview cells that intersect the boundary. A cell centre may be outside the basin. Select all or click individual markers, then choose Use previewed stations.</p><p>Temperature and other variables are sampled at the rainfall coordinates. Interpolation preserves alignment without increasing the original spatial resolution.</p>'],
 check:['Quality checks','<p>Use QC Audit and the Visualizer to inspect missing dates, unusual rainfall and inconsistent temperature ranges. Check the original series and units before making changes.</p><p>Data Mending can estimate missing observations using a nearest neighbour, nearby stations or a space-time window. Review the suggestions before applying them. Keep the original measurements for comparison.</p>'],
 export:['Export to SWAT+','<p>Confirm the simulation period and evapotranspiration method in Settings. Run Generate Output and inspect the saved files. In SWAT+ Editor, import the weather generator tables and observed weather files. Verify the assigned stations and simulation dates.</p>'],
 sources:['Weather data sources','<p>SWIFT reads NASA POWER data from AWS. The table lists the earliest selectable year for daily rainfall in SWIFT. Check availability for your requested dates and location. Solar coverage starts in 1984.</p><p>Downloads use UTC days. Check the day boundary when comparing with local observations. Internet access is required for online data, elevation lookups and map tiles.</p><a href="https://power.larc.nasa.gov/">NASA POWER documentation ↗</a>'],
 stats:['Weather statistics','<p>SWIFT groups daily records by station and calendar month to calculate weather generator (WGN) inputs. These include rainfall totals, variability, skewness, wet-day transition probabilities and temperature statistics.</p><p>Rainfall shows monthly peak half-hour depths from two neighbouring cells. The WGN view compares monthly mean maximum temperatures.</p>'],
 validation:['Robit wind validation','<p>All 12 monthly wind means agreed to three decimal places in this check. Daily wind speeds from the original Robit file were grouped by calendar month across years and averaged independently. The line shows equality. This check tests the calculation for this dataset.</p><table><tr><th>Month</th><th>Independent</th><th>SWIFT</th></tr>'+measurements.wind.map(([a,b],i)=>'<tr><td>'+months[i]+'</td><td>'+a.toFixed(6)+'</td><td>'+b.toFixed(3)+'</td></tr>').join('')+'</table><p>All values in m/s.</p>'],
 example:['Example datasets',example],
 history:['Project versioning','<p>Save your work in a project to keep its history. Open Run History and select two saved runs to compare the input files and settings used to generate them.</p><p>The Changes tab under Generate Output compares your last two runs. Use Verify receipt to check the saved outputs. To revisit a setup, select a saved revision and choose Restore revision. SWIFT opens it as a new draft, preserving the earlier run.</p>'],
 discussion:['Discussion',`<p class="notice"><a href="https://github.com/Antony051/swift/issues/new/choose">Start a public thread on GitHub ↗</a> or <a href="https://github.com/Antony051/swift/issues">browse existing issues</a>.</p><p>Choose a topic to see what to include.</p>
 <details><summary>Ask for help</summary>Include the SWIFT version, the step you tried and what happened. Remove private data from screenshots.</details>
 <details><summary>Share a tip</summary>Describe the problem, the steps that worked and how you checked the result.</details>
 <details><summary>Suggest a feature</summary>Which part of the workflow would you change? Give an example of the result you need.</details>
 <details><summary>Request a new tool</summary>Describe the modelling task, available inputs and desired output files.</details>`]
};
help.tour=['All features',[
 ['Projects & revisions',help.history[1]],
 ['Boundaries & stations','Draw a study area or load a polygon. Preview intersecting rainfall cells, select stations on the map and export selected coordinates as CSV. Use your own metadata when stations are already known.'],
 ['Imports & weather downloads','Load CSV or NetCDF weather files, work with an existing SWAT+ weather folder or acquire weather for your stations. Download rainfall, temperature, wind, dew point and solar radiation.'],
 ['Visualizer, QC & data mending','Inspect rainfall and temperature by station and year. Export the audit as CSV. '+captions.repair],
 ['Rainfall & WGN comparisons',captions.rain.split('. ')[0]+'. '+captions.wgn],
 ['Statistics & export',help.stats[1]+help.export[1]]
].map(([title,body])=>'<details><summary>'+title+'</summary>'+body+'</details>').join('')];
const dialog=$('dialog');
function openInfo(title,body,preview=false){
  dialog.classList.toggle('preview',preview);
  $('#heading').textContent=title;
  $('#details').innerHTML=body;
  dialog.showModal();
  dialog.scrollTop=0;
}
$('.close').onclick=()=>dialog.close();
dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
document.addEventListener('click',e=>{
  const item=e.target.closest('[data-info]');
  if(item)openInfo(...help[item.dataset.info]);
});
$('.shot').onclick=()=>openInfo('Station preview','<img alt="Station Preview" src="'+screenshot()+'">',true);
const citation=`@software{swift2026v21,
  year = {2026},
  version = {2.1.0},
  author = {{Antony Kishoare J}},
  title = {{SWIFT: SWAT+ Input File Tool}},
  publisher = {Zenodo},
  doi = {10.5281/zenodo.19425949},
  url = {https://doi.org/10.5281/zenodo.19425949}
}`;
$('#copy').onclick=async()=>{
  try{
    await navigator.clipboard.writeText(citation);
    $('#copy').textContent='Copied ✓';
    setTimeout(()=>$('#copy').innerHTML='<i>'+icon('copy')+'</i>Copy BibTeX',2000);
  }catch{
    openInfo('Copy BibTeX','<textarea readonly rows="10" style="width:100%"></textarea>');
    $('textarea').value=citation;
    $('textarea').select();
  }
};

