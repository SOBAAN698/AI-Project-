/* app.js - UI rendering. All project facts come from js/data.js (extracted from My_Project.ipynb). */
(function(){
const D=window.DATA,C=window.Charts,P=window.Predictor,$=(s,r=document)=>r.querySelector(s);
const f4=v=>v.toFixed(4),pc=v=>(v*100).toFixed(2)+'%',ALL=D.models.concat(D.imb),byKey=k=>ALL.find(m=>m.key===k);
const card=(v,l,x='')=>`<div class="card metric"><div class="v" ${String(v).length>14?'style="font-size:20px"':''}>${v}</div><div class="l">${l}</div>${x}</div>`;
const note=(t,c='')=>`<div class="note ${c}">${t}</div>`;
const head=(t,s)=>`<h1>${t}</h1><p class="sub">${s}</p>`;
const tbl=(cols,rows,cls=()=>'')=>`<div class="tw"><table><thead><tr>${cols.map(c=>`<th>${c}</th>`).join('')}</tr></thead><tbody>${rows.map((r,i)=>`<tr class="${cls(i)}">${r.map(c=>`<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const best=(arr,k)=>arr.reduce((a,b)=>b[k]>a[k]?b:a);
const cmChart=(m,t)=>`<div class="card" style="max-width:360px;margin:auto">${C.heat({labels:['Stay (0)','Churn (1)'],matrix:m.cm,seq:true,max:Math.max(...m.cm.flat()),small:true,cell:70,title:t,xTitle:'Predicted Values',yTitle:'Actual Values'})}</div>`;
const metricBars=(list,title,k,lab)=>C.bars({labels:list.map(m=>m.name.replace(' (MLP)','')),series:[{name:lab,values:list.map(m=>m[k])}],title,xLabel:'Model',yLabel:lab,max:1,fmt:f4,rot:1});
const sorted=(l,k='f1')=>l.slice().sort((a,b)=>b[k]-a[k]);
const FINAL=D.imb[0],LR0=D.models[0],E=D.eda;

/* ---------- PAGE 1 ---------- */
function dashboard(){const d=D.dataset;
return `<div class="card hero"><span class="tag">Academic ML project</span><h1 style="font-size:34px">ChurnAI — Telco Customer Churn Prediction System</h1>
<p class="sub" style="max-width:820px"><b>Objective:</b> predict whether a telecom customer will churn (Churn = 1) or stay (Churn = 0) from account, service and billing attributes, by training and comparing several classification algorithms.</p>
<a class="btn" href="#/prediction">Try the prediction →</a> <a class="btn alt" href="#/final">See final model</a></div>
<h2>Project at a glance</h2><div class="grid g4">${card(d.rows.toLocaleString(),'Total customers (rows)')}${card(d.cols,'Original columns')}${card(d.features,'Features used for modelling (after encoding)')}${card('8 + 2','Algorithms + 2 imbalance-handling variants of Logistic Regression')}${card('Balanced Logistic Regression','Final selected model (saved as best_churn_model.pkl)')}</div>
<div class="grid g2"><div><h2>What is customer churn?</h2><div class="card">Churn means a customer stops using a company’s service. In telecom, winning a new customer usually costs more than keeping an existing one, so identifying likely churners early lets a business target retention offers.</div></div>
<div><h2>Problem statement</h2><div class="card">Given a customer’s demographics, subscribed services, contract and billing details, classify the customer as <b>Churn</b> or <b>Stay</b> — a binary classification problem on the Telco Customer Churn dataset, where only ${pc(d.churn.Yes/d.rows)} of customers churned (class imbalance).</div></div></div>
<h2>Project workflow</h2><div class="flow"><div><b>1</b>Load CSV<br>7043 × 21</div><div><b>2</b>Clean<br>TotalCharges, drop ID</div><div><b>3</b>Encode<br>binary + one-hot</div><div><b>4</b>EDA<br>9 visualisations</div><div><b>5</b>Split + scale<br>80/20 stratified</div><div><b>6</b>Train 8 models<br>evaluate</div><div><b>7</b>Imbalance<br>class_weight, ROS</div><div><b>8</b>Select + save<br>joblib</div></div>
${note('The project summary text on this page was written for this website; the notebook itself contains only code and outputs (no Markdown cells). Every number comes from the notebook.')}`}

/* ---------- PAGE 2 ---------- */
const T={rows:D.dataset.preview.slice(),q:'',sort:-1,asc:true,page:0,size:10,uploaded:false};
function dataset(){const d=D.dataset;
return head('Dataset Exploration','Telco Customer Churn dataset (file name used in notebook: '+d.name+')')+
`<div class="grid g4">${card(d.rows.toLocaleString(),'Rows')}${card(d.cols,'Columns')}${card(d.blankTotal,'Blank TotalCharges strings (filled with 0.0)')}${card('0','Duplicate rows')}</div>
<div class="note">Dataset source is not stated in the notebook (it was loaded from <code>/content/${d.name}</code>). The data is the public Telco customer churn dataset; the notebook does not name a URL.</div>
<div class="grid g2"><div><h2>Target variable</h2><div class="card"><b>Churn</b> (Yes/No, later mapped to 1/0). No = ${d.churn.No} (${pc(d.churn.No/d.rows)}) · Yes = ${d.churn.Yes} (${pc(d.churn.Yes/d.rows)}).</div></div>
<div class="card">${C.bars({labels:['No (0)','Yes (1)'],series:[{name:'Customers',values:[d.churn.No,d.churn.Yes]}],title:'Customer Churn Distribution',xLabel:'Churn (0 = No, 1 = Yes)',yLabel:'Number of Customers',pt:['#3b82f6','#f59e0b']})}</div></div>
<h2>Columns, data types and missing values</h2>${tbl(['#','Column','Dtype (df.info)','Missing (df.isnull)'],d.columns.map((c,i)=>[i,c.name,c.dtype,c.missing+(c.name==='TotalCharges'?' <span class="tag w">11 blank strings</span>':'')]))}
<h2>Numeric summary (df.describe)</h2>${tbl(['Statistic','SeniorCitizen','tenure','MonthlyCharges'],Object.keys(d.desc.tenure).map(k=>[k,...['SeniorCitizen','tenure','MonthlyCharges'].map(c=>(+d.desc[c][k]).toFixed(4))]))}
<h2>Dataset preview</h2><div class="row" style="margin-bottom:10px"><input type="search" id="q" placeholder="Search all columns…" style="max-width:320px" aria-label="Search dataset"><label class="btn alt" style="cursor:pointer">Upload full CSV<input type="file" id="up" accept=".csv" hidden></label><span id="tinfo" class="sub" style="margin:0"></span></div><div id="tmsg"></div><div class="tw" id="tw"></div><div class="pager" id="pg"></div>
${note('Showing the first 100 rows embedded from the dataset. Use “Upload full CSV” to browse all rows — the file is read locally in your browser and never uploaded anywhere.')}`}
function drawTable(){let r=T.rows.filter(x=>!T.q||x.some(c=>String(c).toLowerCase().includes(T.q)));
 if(T.sort>=0)r.sort((a,b)=>{const x=a[T.sort],y=b[T.sort],n=!isNaN(x)&&!isNaN(y)&&x!==''&&y!=='';const c=n?x-y:String(x).localeCompare(y);return T.asc?c:-c});
 const pages=Math.max(1,Math.ceil(r.length/T.size));T.page=Math.min(T.page,pages-1);const s=r.slice(T.page*T.size,(T.page+1)*T.size);
 $('#tw').innerHTML=`<table><thead><tr>${D.dataset.head.map((h,i)=>`<th class="s" data-i="${i}">${h}${T.sort===i?(T.asc?' ▲':' ▼'):''}</th>`).join('')}</tr></thead><tbody>${s.length?s.map(x=>`<tr>${x.map(c=>`<td>${c}</td>`).join('')}</tr>`).join(''):`<tr><td colspan="21">No matching rows.</td></tr>`}</tbody></table>`;
 $('#pg').innerHTML=`<button class="btn alt" id="pp" ${T.page?'':'disabled'}>‹ Prev</button> Page ${T.page+1} / ${pages} <button class="btn alt" id="pn" ${T.page<pages-1?'':'disabled'}>Next ›</button>`;
 $('#tinfo').textContent=`${r.length} of ${T.rows.length} rows${T.uploaded?' (uploaded file)':''}`;
 $('#pp').onclick=()=>{T.page--;drawTable()};$('#pn').onclick=()=>{T.page++;drawTable()};
 document.querySelectorAll('th.s').forEach(h=>h.onclick=()=>{const i=+h.dataset.i;T.asc=T.sort===i?!T.asc:true;T.sort=i;drawTable()})}
function parseCSV(t){const o=[];let r=[],c='',q=false;for(let i=0;i<t.length;i++){const ch=t[i];if(q){if(ch==='"'){if(t[i+1]==='"'){c+='"';i++}else q=false}else c+=ch}else if(ch==='"')q=true;else if(ch===','){r.push(c);c=''}else if(ch==='\n'||ch==='\r'){if(ch==='\r'&&t[i+1]==='\n')i++;r.push(c);c='';if(r.length>1||r[0]!=='')o.push(r);r=[]}else c+=ch}
 if(c!==''||r.length){r.push(c);o.push(r)}return o}
function dsInit(){drawTable();$('#q').oninput=e=>{T.q=e.target.value.toLowerCase();T.page=0;drawTable()};
 $('#up').onchange=e=>{const f=e.target.files[0];if(!f)return;const m=$('#tmsg');m.innerHTML='<div class="loading">Reading file…</div>';const rd=new FileReader();
  rd.onerror=()=>m.innerHTML=note('Could not read the file.','er');
  rd.onload=()=>{try{const p=parseCSV(rd.result),h=p[0].map(x=>x.trim());
   if(h.join()!==D.dataset.head.join())throw new Error('Column headers do not match the Telco dataset (expected: '+D.dataset.head.join(', ')+').');
   T.rows=p.slice(1).filter(r=>r.length===h.length);T.uploaded=true;T.page=0;m.innerHTML=note(`Loaded ${T.rows.length} rows from ${f.name}.`,'ok');drawTable()}catch(x){m.innerHTML=note(x.message,'er')}};rd.readAsText(f)}}

/* ---------- PAGE 3 ---------- */
function preprocessing(){return head('Data Preprocessing','Every preprocessing step performed in the notebook, in order')+
`<div class="flow">${D.steps.map((s,i)=>`<div><b>${i+1}</b>${s.t}</div>`).join('')}</div><div class="grid g2" style="margin-top:18px">${D.steps.map((s,i)=>`<div class="card"><h3>${i+1}. ${s.t}</h3><p><b>What:</b> ${s.what}</p><p><b>Why:</b> ${s.why}</p><b>How (notebook code):</b><pre>${s.code}</pre><p><b>Output:</b> ${s.out}</p></div>`).join('')}</div>
${note('The “Why” explanations are written for this site; the notebook contains no Markdown commentary. Not performed in the notebook: outlier removal, feature selection, or a validation split.')}`}

/* ---------- PAGE 4 ---------- */
function eda(){const rate=(o,k)=>{const v=o[k];return v.Yes/(v.Yes+v.No)};
 const cat=(k,t,xl)=>{const L=Object.keys(E[k]);return `<div class="card">${C.bars({labels:L,series:[{name:'Stayed (0)',values:L.map(l=>E[k][l].No)},{name:'Left (1)',values:L.map(l=>E[k][l].Yes)}],title:t,xLabel:xl,yLabel:'Number of Customers',rot:k==='PaymentMethod'})}
  <p><b>Churn rate:</b> ${L.map(l=>`${l} <span class="tag ${rate(E[k],l)>.3?'w':'g'}">${pc(rate(E[k],l))}</span>`).join(' ')}</p></div>`};
 const bx=(k,t,yl)=>`<div class="card">${C.box({groups:[{label:'Stayed (0)',s:E[k]['0']},{label:'Left (1)',s:E[k]['1']}],title:t,xLabel:'Churn (0 = No, 1 = Yes)',yLabel:yl})}<p><b>Median:</b> stayed ${+E[k]['0'].median.toFixed(2)} vs left ${+E[k]['1'].median.toFixed(2)}. <b>Mean:</b> ${E[k]['0'].mean.toFixed(2)} vs ${E[k]['1'].mean.toFixed(2)}.</p></div>`;
 const ci=E.corr_labels.indexOf('Churn'),cr=E.corr_labels.map((l,i)=>[l,E.corr[ci][i]]).filter(x=>x[0]!=='Churn').sort((a,b)=>Math.abs(b[1])-Math.abs(a[1])).slice(0,5);
 const fi=Object.entries(E.fi);
 return head('Exploratory Data Analysis','Reproductions of the visualisations created in the notebook (hover for exact values)')+
 `<div class="grid g2"><div class="card">${C.bars({labels:['No (0)','Yes (1)'],series:[{name:'Customers',values:[E.churn_all[0],E.churn_all[1]]}],title:'Customer Churn Distribution',xLabel:'Churn (0 = No, 1 = Yes)',yLabel:'Number of Customers',pt:['#3b82f6','#f59e0b']})}<p><b>Finding:</b> ${pc(E.churn_all[1]/7043)} of customers churned — the dataset is imbalanced.</p></div>
 <div class="card">${C.bars({labels:['No (0)','Yes (1)'],series:[{name:'Customers',values:[E.churn_train[0],E.churn_train[1]]}],title:'Customer Churn Distribution in Training Data',xLabel:'Churn (0 = No, 1 = Yes)',yLabel:'Number of Customers',pt:['#3b82f6','#f59e0b']})}<p><b>Finding:</b> stratified split keeps ${pc(E.churn_train[1]/5634)} churn in the training set.</p></div>
 ${bx('tenure_box','Customer Tenure vs Churn','Tenure (Months)')}${bx('monthly_box','Monthly Charges vs Customer Churn','Monthly Charges')}
 ${cat('Contract','Contract Type vs Customer Churn','Contract Type')}${cat('InternetService','Internet Service vs Customer Churn','Internet Service')}</div>
 <div class="card" style="margin-top:16px">${cat('PaymentMethod','Payment Method vs Customer Churn','Payment Method')}</div>
 <h2>Correlation heatmap</h2><div class="card"><div class="scroll">${C.heat({labels:E.corr_labels,matrix:E.corr,title:'Correlation Heatmap',cell:24})}</div><p><b>Legend:</b> blue = negative, red = positive correlation (−1 to +1). <b>Strongest correlations with Churn:</b> ${cr.map(x=>`${x[0]} (${x[1].toFixed(2)})`).join(', ')}.</p></div>
 <h2>Top 15 important features (Random Forest)</h2><div class="card">${C.bars({labels:fi.map(x=>x[0]),series:[{name:'Importance',values:fi.map(x=>x[1])}],title:'Top 15 Important Features for Customer Churn',xLabel:'Features',yLabel:'Importance Score',fmt:v=>v.toFixed(3),rot:1,h:420})}<p>From <code>rf_model.feature_importances_</code>: tenure, TotalCharges and MonthlyCharges rank highest.</p></div>
 ${note('The Contract/Payment/Internet plots use the original (un-encoded) CSV, exactly as in the notebook where a first attempt on the encoded data raised a KeyError and was redone with <code>df_visual</code>.')}`}

/* ---------- PAGE 5 ---------- */
function algorithms(){return head('Machine Learning Algorithms','The 8 algorithms implemented in the notebook, trained on the 80% training split')+
`<div class="grid g3">${D.models.map(m=>`<div class="card"><h3>${m.name}</h3><span class="tag">${m.scaled?'StandardScaler data':'Unscaled data'}</span><span class="tag g">${m.params}</span><p>${m.desc}</p><p><b>How it works:</b> ${m.how}</p><p><b>Why for classification:</b> ${m.why}</p><pre>${m.code}</pre>
<table><tr><td>Training accuracy</td><td>${f4(m.train)}</td></tr><tr><td>Testing accuracy</td><td>${f4(m.acc)}</td></tr><tr><td>Precision</td><td>${f4(m.prec)}</td></tr><tr><td>Recall</td><td>${f4(m.rec)}</td></tr><tr><td>F1-score</td><td>${f4(m.f1)}</td></tr></table></div>`).join('')}</div>
<h2>Confusion matrices</h2><div class="grid g4">${D.models.map(m=>cmChart(m,m.name)).join('')}</div>`}

/* ---------- PAGE 6 ---------- */
function evaluation(){const L=sorted(D.models),b=k=>best(D.models,k),gap=D.models.map(m=>[m.name,f4(m.train),f4(m.test),(m.train-m.test).toFixed(4),m.train-m.test>.1?'<span class="tag w">Large gap</span>':m.train-m.test>.05?'<span class="tag w">Moderate gap</span>':'<span class="tag g">Small gap</span>']);
return head('Model Evaluation & Comparison','8 algorithms on the 1409-row test set, sorted by F1 score as in the notebook')+
tbl(['Model','Accuracy','Precision','Recall','F1-Score'],L.map(m=>[m.name,f4(m.acc),f4(m.prec),f4(m.rec),f4(m.f1)]),i=>i===0?'best':'')+
`<div class="grid g4" style="margin-top:16px">${card(b('acc').name,'Highest accuracy',f4(b('acc').acc))}${card(b('prec').name,'Highest precision',f4(b('prec').prec))}${card(b('rec').name,'Highest recall',f4(b('rec').rec))}${card(b('f1').name,'Highest F1-score',f4(b('f1').f1))}</div>
<h2>Metric comparison</h2><div class="grid g2">${[['acc','Accuracy Comparison','Accuracy'],['prec','Precision Comparison','Precision'],['rec','Recall Comparison','Recall'],['f1','F1 Score Comparison of All Models','F1 Score']].map(x=>`<div class="card">${metricBars(L,x[1],x[0],x[2])}</div>`).join('')}</div>
<div class="card" style="margin-top:16px">${C.bars({labels:L.map(m=>m.name.replace(' (MLP)','')),series:[['acc','Accuracy'],['prec','Precision'],['rec','Recall'],['f1','F1-Score']].map(x=>({name:x[1],values:L.map(m=>m[x[0]])})),title:'Combined Model Comparison',xLabel:'Model',yLabel:'Score',max:1,fmt:v=>v.toFixed(2),rot:1,h:420,w:900})}</div>
<h2>Understanding the metrics</h2><div class="grid g4"><div class="card"><h3>Accuracy</h3>Share of all predictions that are correct: (TP+TN) / total.</div><div class="card"><h3>Precision</h3>Of customers predicted to churn, the share that really churned: TP / (TP+FP).</div><div class="card"><h3>Recall</h3>Of customers who really churned, the share the model caught: TP / (TP+FN).</div><div class="card"><h3>F1-score</h3>Harmonic mean of precision and recall; balances the two.</div></div>
${note(`<b>Why highest accuracy ≠ best model:</b> only ${pc(D.dataset.churn.Yes/D.dataset.rows)} of customers churn, so a model can score well on accuracy by mostly predicting “Stay”. Here ${b('acc').name} has the top accuracy (${f4(b('acc').acc)}) but misses ${pc(1-b('acc').rec)} of churners, while ${b('rec').name} catches ${pc(b('rec').rec)} of churners at the cost of accuracy (${f4(b('rec').acc)}). Which metric matters depends on the cost of missing a churner versus contacting a loyal customer.`,'w')}
<h2>Overfitting / underfitting check (training vs testing accuracy)</h2>${tbl(['Model','Training Accuracy','Testing Accuracy','Difference','Reading'],gap)}
<div class="note">Notebook output: Neural Network (MLP) shows the largest train–test gap (0.1329), then KNN (0.0869) and Random Forest (0.0651). Logistic Regression’s gap is about zero (−0.0004).</div>
<h2>Confusion matrix of the top model in this table</h2>${cmChart(L[0],'Confusion Matrix - '+L[0].name)}`}

/* ---------- PAGE 7 ---------- */
function imbalance(){const O=LR0,B=D.imb[0],R=D.imb[1],tri=[['Original LR',O],['Balanced LR',B],['Random Oversampling',R]];
return head('Class Imbalance Handling','Two techniques applied to Logistic Regression in the notebook')+
`<div class="card"><h3>What is class imbalance?</h3>One class has far fewer examples than the other. Here the training set has ${D.ros.before.No} Stay vs ${D.ros.before.Yes} Churn rows (73.46% / 26.54%), so a model tends to favour the majority class and miss churners.</div>
<div class="grid g3" style="margin-top:16px"><div class="card"><h3>1. class_weight='balanced'</h3>The training data is unchanged; the loss weights errors on the minority class more heavily. <pre>LogisticRegression(max_iter=1000, class_weight='balanced')</pre></div><div class="card"><h3>2. RandomOverSampler</h3>Minority rows were randomly duplicated in the unscaled training set until both classes had ${D.ros.after.Yes} rows, then scaled with the existing scaler.<pre>ros = RandomOverSampler(random_state=42)\nX_train_resampled, y_train_resampled = ros.fit_resample(X_train, y_train)</pre></div><div class="card">${C.bars({labels:['Original','After oversampling'],series:[{name:'Stay (0)',values:[D.ros.before.No,D.ros.after.No]},{name:'Churn (1)',values:[D.ros.before.Yes,D.ros.after.Yes]}],title:'Training Class Distribution',xLabel:'Training set',yLabel:'Rows'})}</div></div>
<h2>Results before vs after</h2>${tbl(['Technique','Accuracy','Precision','Recall','F1 Score'],tri.map(t=>[t[0],f4(t[1].acc),f4(t[1].prec),f4(t[1].rec),f4(t[1].f1)]),i=>i===1?'best':'')}
<div class="card" style="margin-top:16px">${C.bars({labels:['Accuracy','Precision','Recall','F1 Score'],series:tri.map(t=>({name:t[0],values:[t[1].acc,t[1].prec,t[1].rec,t[1].f1]})),title:'Comparison of Class Imbalance Techniques',xLabel:'Metric',yLabel:'Score',max:1,fmt:v=>v.toFixed(3),w:760})}</div>
<div class="grid g3" style="margin-top:16px">${tri.map(t=>cmChart(t[1],t[0]+' - Confusion Matrix')).join('')}</div>
${note(`<b>Finding:</b> both techniques raise recall from ${f4(O.rec)} to ${f4(B.rec)} (+${(B.rec-O.rec).toFixed(4)}) but reduce precision (${f4(O.prec)} → ${f4(B.prec)}) and accuracy (${f4(O.acc)} → ${f4(B.acc)}). F1 changes only slightly: ${f4(O.f1)} → ${f4(B.f1)} (class_weight) and ${f4(R.f1)} (oversampling). SMOTE or other techniques were not used in the notebook.`)}`}

/* ---------- PAGE 8 ---------- */
function final(){const F=FINAL,O=LR0,acc=best(ALL,'acc'),L=sorted(ALL);
return head('Final Model Selection','Selected from the 10 results compared in the notebook')+
`<div class="card hero"><span class="tag g">Final model</span><h1>${F.name}</h1><p>${F.code}</p><div class="grid g4">${card(f4(F.acc),'Accuracy')}${card(f4(F.prec),'Precision')}${card(f4(F.rec),'Recall')}${card(f4(F.f1),'F1-score')}</div></div>
${note(`<b>Selection criterion (notebook):</b> the final results table is sorted by <code>F1 Score</code> and the top row is taken as best; this model was saved with joblib as <code>best_churn_model.pkl</code> (scaler: <code>churn_scaler.pkl</code>). The notebook gives no written rationale beyond this ranking.`,'ok')}
${note(`<b>Highest accuracy ≠ selected model.</b> The highest-accuracy model is <b>${acc.name}</b> (${f4(acc.acc)}), but the selected model is <b>${F.name}</b> because it has the highest F1-score (${f4(F.f1)}) and much higher recall (${f4(F.rec)} vs ${f4(O.rec)}).`,'w')}
<h2>Comparison with all other models</h2>${tbl(['Rank','Model','Accuracy','Precision','Recall','F1 Score'],L.map((m,i)=>[i+1,m.name,f4(m.acc),f4(m.prec),f4(m.rec),f4(m.f1)]),i=>i===0?'best':'')}
<div class="grid g2" style="margin-top:16px"><div class="card">${C.bars({labels:L.map(m=>m.name.replace(' (MLP)','')),series:[{name:'F1 Score',values:L.map(m=>m.f1)}],title:'F1 Score — All 10 Results',xLabel:'Model',yLabel:'F1 Score',max:1,fmt:f4,rot:1,h:420})}</div>${cmChart(F,'Confusion Matrix - '+F.name)}</div>
<h2>Important observations</h2><div class="card"><ul><li>Trade-off versus original Logistic Regression: accuracy ${f4(O.acc)} → ${f4(F.acc)}, precision ${f4(O.prec)} → ${f4(F.prec)}, recall ${f4(O.rec)} → ${f4(F.rec)}, F1 ${f4(O.f1)} → ${f4(F.f1)}.</li><li>The F1 margin is small: ${(F.f1-O.f1).toFixed(4)} over original LR and ${(F.f1-D.imb[1].f1).toFixed(4)} over random oversampling.</li><li>It misses fewer churners: of ${F.cm[1][0]+F.cm[1][1]} test churners it catches ${F.cm[1][1]} (original LR catches ${O.cm[1][1]}), but flags ${F.cm[0][1]} loyal customers as churners (original: ${O.cm[0][1]}).</li><li>Models were compared on the same test set that was used for the final choice; no separate validation set or cross-validation appears in the notebook.</li></ul></div>`}

/* ---------- PAGE 9 ---------- */
const YN=['No','Yes'],ADD=['No','Yes','No internet service'];
const FIELDS=[['gender','Gender','radio',['Female','Male'],'Female'],['SeniorCitizen','Senior citizen','check',null,0],['Partner','Partner','radio',YN,'No'],['Dependents','Dependents','radio',YN,'No'],
['tenure','Tenure (months)','num',{min:0,step:1},12],['PhoneService','Phone service','radio',YN,'Yes'],['MultipleLines','Multiple lines','sel',['No','Yes','No phone service'],'No'],
['InternetService','Internet service','sel',['DSL','Fiber optic','No'],'DSL'],...['OnlineSecurity','OnlineBackup','DeviceProtection','TechSupport','StreamingTV','StreamingMovies'].map(k=>[k,k.replace(/([A-Z])/g,' $1').replace('T V','TV').trim(),'sel',ADD,'No']),
['Contract','Contract','sel',['Month-to-month','One year','Two year'],'Month-to-month'],['PaperlessBilling','Paperless billing','radio',YN,'Yes'],['PaymentMethod','Payment method','sel',['Electronic check','Mailed check','Bank transfer (automatic)','Credit card (automatic)'],'Electronic check'],
['MonthlyCharges','Monthly charges','num',{min:0,step:0.01},50],['TotalCharges','Total charges','num',{min:0,step:0.01},600]];
const EXAMPLE={gender:'Male',SeniorCitizen:0,Partner:'Yes',Dependents:'No',tenure:12,PhoneService:'Yes',MultipleLines:'No phone service',InternetService:'Fiber optic',OnlineSecurity:'No',OnlineBackup:'No',DeviceProtection:'Yes',TechSupport:'No',StreamingTV:'Yes',StreamingMovies:'Yes',Contract:'Month-to-month',PaperlessBilling:'No',PaymentMethod:'Electronic check',MonthlyCharges:85,TotalCharges:1020};
const fld=([k,l,t,o,d])=>`<div class="fld"><label class="t" for="f_${k}">${l}</label>`+(t==='radio'?`<div class="opts">${o.map(v=>`<label><input type="radio" name="${k}" value="${v}" ${v===d?'checked':''}>${v}</label>`).join('')}</div>`:t==='check'?`<div class="opts"><label><input type="checkbox" name="${k}" id="f_${k}"> Yes (65+ / senior)</label></div>`:t==='sel'?`<select id="f_${k}" name="${k}">${o.map(v=>`<option ${v===d?'selected':''}>${v}</option>`).join('')}</select>`:`<input type="number" id="f_${k}" name="${k}" min="${o.min}" step="${o.step}" value="${d}" inputmode="decimal"><div class="err" id="e_${k}"></div>`)+`</div>`;
function prediction(){const L=D.lr,idx=L.coef.map((c,i)=>i).sort((a,b)=>Math.abs(L.coef[b])-Math.abs(L.coef[a]));
return head('Customer Churn Prediction','Real inference in your browser with the notebook’s final model (Balanced Logistic Regression)')+
note('<b>Genuine model inference.</b> This page runs the same maths as the notebook’s <code>StandardScaler</code> + <code>LogisticRegression(class_weight=\'balanced\')</code>: z = intercept + Σ ((xᵢ − meanᵢ) / scaleᵢ) × coefᵢ, probability = 1 / (1 + e<sup>−z</sup>), class = Churn if probability &gt; 0.5. No random or hard-coded outputs. See “Validation” below.','ok')+
`<div class="grid g2"><form id="pf" class="card" novalidate><h3>Customer information</h3><div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(170px,1fr))">${FIELDS.map(fld).join('')}</div><div id="warn"></div><div class="row"><button class="btn" type="submit">Predict churn</button><button class="btn alt" type="button" id="ex">Load notebook example</button><button class="btn alt" type="button" id="est">Estimate TotalCharges</button></div></form>
<div class="card" id="res" aria-live="polite"><h3>Prediction result</h3><p class="sub">Fill in the form and press <b>Predict churn</b>.</p></div></div>
<h2>Validation against the notebook</h2><div class="card"><p>Compares this JavaScript implementation with scikit-learn’s <code>predict</code>/<code>predict_proba</code> for 25 test-set customers plus the notebook’s own <code>new_customer</code> example (86.8343% churn).</p><button class="btn alt" id="val">Run validation</button><div id="vres" style="margin-top:12px"></div></div>
<h2>Model parameters used (from the fitted notebook pipeline)</h2><div class="card"><p>Intercept: <code>${L.intercept}</code> · 30 features, in the notebook’s column order.</p><div class="tw" style="max-height:380px">${tbl(['#','Feature','Scaler mean','Scaler scale','Coefficient'],idx.map(i=>[i,L.features[i],L.mean[i].toFixed(6),L.scale[i].toFixed(6),L.coef[i].toFixed(6)]))}</div></div>
${note('<b>How these parameters were obtained:</b> the notebook never printed <code>coef_</code>, <code>intercept_</code> or scaler statistics. They were obtained by re-running the notebook’s exact preprocessing, split (random_state=42, stratify) and fits on the public Telco CSV; the re-run reproduced all 10 metric sets printed in your notebook to 6 decimals and the new_customer probabilities. Probabilities come from a class-weight-balanced model, so they overstate churn relative to the real 26.5% base rate — treat them as scores, not calibrated risk.','w')}`}
function readForm(){const f=$('#pf'),r={};FIELDS.forEach(([k,,t])=>{r[k]=t==='radio'?f.querySelector(`[name=${k}]:checked`).value:t==='check'?f.elements[k].checked?1:0:f.elements[k].value});return r}
function setForm(r){const f=$('#pf');FIELDS.forEach(([k,,t])=>{if(t==='radio')f.querySelector(`[name=${k}][value="${r[k]}"]`).checked=true;else if(t==='check')f.elements[k].checked=!!r[k];else f.elements[k].value=r[k]})}
function check(r){const e={},w=[],num=(k,l)=>{const v=r[k];if(v===''||isNaN(v))e[k]=l+' is required and must be a number.';else if(+v<0)e[k]=l+' cannot be negative.';else if(k==='tenure'&&!Number.isInteger(+v))e[k]='Tenure must be a whole number of months.'};
 num('tenure','Tenure');num('MonthlyCharges','Monthly charges');num('TotalCharges','Total charges');
 if(!e.tenure&&+r.tenure>72)w.push('Tenure above 72 months is outside the training data (0–72).');if(!e.MonthlyCharges&&(+r.MonthlyCharges<18.25||+r.MonthlyCharges>118.75))w.push('Monthly charges outside the training range (18.25–118.75); the result is an extrapolation.');
 if(r.PhoneService==='No'&&r.MultipleLines!=='No phone service'||r.PhoneService==='Yes'&&r.MultipleLines==='No phone service')w.push('Phone service and Multiple lines are inconsistent (this combination does not occur in the dataset).');
 const ad=['OnlineSecurity','OnlineBackup','DeviceProtection','TechSupport','StreamingTV','StreamingMovies'];if(ad.some(k=>(r.InternetService==='No')!==(r[k]==='No internet service')))w.push('Internet service and the add-on services are inconsistent (“No internet service” should apply to all add-ons exactly when Internet service is “No”).');
 return{e,w}}
function predInit(){const f=$('#pf');
 f.onsubmit=ev=>{ev.preventDefault();const r=readForm(),{e,w}=check(r);FIELDS.forEach(([k,,t])=>{if(t==='num'){$('#e_'+k).textContent=e[k]||'';f.elements[k].classList.toggle('bad',!!e[k])}});
  $('#warn').innerHTML=w.map(x=>note(x,'w')).join('');
  if(Object.keys(e).length){$('#res').innerHTML='<h3>Prediction result</h3>'+note('Please correct the highlighted fields.','er');return}
  const p=P.predict(r),c=p.label===1;
  $('#res').innerHTML=`<h3>Prediction result</h3><div class="big"><span class="pill ${c?'c':'s'}">${c?'CHURN':'STAY'}</span></div>
  <p>Churn probability: <b>${(p.pChurn*100).toFixed(2)}%</b></p><div class="pb"><span style="width:${p.pChurn*100}%;background:var(--er)"></span></div>
  <p>Stay probability: <b>${(p.pStay*100).toFixed(2)}%</b></p><div class="pb"><span style="width:${p.pStay*100}%;background:var(--ok)"></span></div>
  <p>${c?'The model predicts this customer is <b>likely to churn</b>':'The model predicts this customer is <b>likely to stay</b>'} (churn probability ${c?'above':'at or below'} the 50% threshold; logit z = ${p.z.toFixed(4)}).</p>${note('Model: Balanced Logistic Regression from the notebook. Probabilities are not calibrated to the real churn base rate.')}`};
 $('#ex').onclick=()=>{setForm(EXAMPLE);f.requestSubmit()};
 $('#est').onclick=()=>{const t=+f.elements.tenure.value,m=+f.elements.MonthlyCharges.value;if(isNaN(t)||isNaN(m)){$('#warn').innerHTML=note('Enter tenure and monthly charges first.','er');return}f.elements.TotalCharges.value=(t*m).toFixed(2);$('#warn').innerHTML=note('TotalCharges set to tenure × monthly charges — a convenience estimate, not a notebook rule.')};
 $('#val').onclick=()=>{const v=P.validate(),ok=v.every(x=>x.ok);$('#vres').innerHTML=note(ok?`All ${v.length} records match scikit-learn (same class, probability difference &lt; 1e-9; max ${Math.max(...v.map(x=>x.diff)).toExponential(2)}).`:'Mismatch detected!',ok?'ok':'er')+tbl(['Record','sklearn class','JS class','sklearn P(churn)','JS P(churn)','|diff|','Match'],v.map(x=>[x.idx,x.skPred,x.jsPred,x.skP.toFixed(8),x.jsP.toFixed(8),x.diff.toExponential(1),x.ok?'✔':'✘']))}}

/* ---------- PAGE 10 ---------- */
function conclusion(){const F=FINAL,O=LR0,a=best(D.models,'acc'),r=best(D.models,'rec');
return head('Project Conclusion','Summary of the complete project')+
`<div class="grid g3">${[['Objective','Predict customer churn (Churn = 1) vs stay (0) from customer attributes.'],['Dataset',`${D.dataset.name}: ${D.dataset.rows} rows × ${D.dataset.cols} columns; ${pc(D.dataset.churn.Yes/D.dataset.rows)} churn.`],['Preprocessing','TotalCharges fixed (11 blanks → 0.0), customerID dropped, binary + one-hot encoding (30 features), stratified 80/20 split, StandardScaler.'],
['EDA','Churn distribution, tenure and monthly charges vs churn, contract, payment method and internet service vs churn, correlation heatmap, Random Forest feature importance.'],['Algorithms','Logistic Regression, KNN, SVM, Gaussian Naive Bayes, Decision Tree, Random Forest, Gradient Boosting, Neural Network (MLP).'],
['Evaluation',`Highest accuracy: ${a.name} (${f4(a.acc)}). Highest recall: ${r.name} (${f4(r.rec)}). Highest F1 among the 8: ${best(D.models,'f1').name} (${f4(O.f1)}).`],['Class imbalance',`class_weight='balanced' and RandomOverSampler on Logistic Regression: recall ${f4(O.rec)} → ${f4(F.rec)}, accuracy ${f4(O.acc)} → ${f4(F.acc)}.`],
['Final model',`${F.name}: accuracy ${f4(F.acc)}, precision ${f4(F.prec)}, recall ${f4(F.rec)}, F1 ${f4(F.f1)} (highest F1 of all 10 results).`],['Practical importance','Flagging likely churners lets a telecom target retention offers where they matter most; the chosen model favours catching churners over raw accuracy.']].map(x=>`<div class="card"><h3>${x[0]}</h3>${x[1]}</div>`).join('')}</div>
<h2>Key findings</h2><div class="card"><ul><li>Month-to-month contracts, fiber-optic internet and electronic-check payment show the highest churn rates in the EDA charts.</li><li>Churners have shorter tenure and higher monthly charges (medians on the EDA page).</li><li>Tenure, TotalCharges and MonthlyCharges are the most important features in the Random Forest.</li><li>Accuracy alone favours Logistic Regression; recall-oriented handling of imbalance gives the best F1.</li></ul></div>
${note('Limitations visible in the notebook: single train/test split used for both comparison and final choice, default decision threshold, and an MLP that did not converge within 500 iterations.','w')}`}

/* ---------- router ---------- */
const PAGES=[['dashboard','Dashboard','▦',dashboard],['dataset','Dataset Exploration','☰',dataset,dsInit],['preprocessing','Data Preprocessing','⚙',preprocessing],['eda','EDA','✦',eda],['algorithms','ML Algorithms','◈',algorithms],['evaluation','Model Evaluation','▤',evaluation],['imbalance','Class Imbalance','⚖',imbalance],['final','Final Model','★',final],['prediction','Churn Prediction','⚡',prediction,predInit],['conclusion','Conclusion','✔',conclusion]];
$('#nav').innerHTML=PAGES.map(p=>`<a href="#/${p[0]}" data-p="${p[0]}"><i>${p[2]}</i>${p[1]}</a>`).join('');
function route(){const id=(location.hash.match(/#\/(\w+)/)||[])[1]||'dashboard',p=PAGES.find(x=>x[0]===id)||PAGES[0],v=$('#view');
 document.querySelectorAll('#nav a').forEach(a=>a.classList.toggle('on',a.dataset.p===p[0]));$('#side').classList.remove('open');
 try{v.innerHTML=p[3]();if(p[4])p[4]();}catch(e){v.innerHTML=`<div class="note er"><b>Something went wrong rendering this page.</b><br>${e.message}</div>`;console.error(e)}
 v.style.animation='none';v.offsetHeight;v.style.animation='';window.scrollTo(0,0);document.title=p[1]+' · ChurnAI'}
$('#menu').onclick=()=>$('#side').classList.toggle('open');addEventListener('hashchange',route);route();
})();
