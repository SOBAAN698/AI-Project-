/* prediction.js - exact JavaScript re-implementation of the notebook's final model:
   StandardScaler (mean_/scale_) + LogisticRegression(class_weight='balanced') coefficients/intercept. */
window.Predictor=(function(){
const L=DATA.lr, yn=v=>v==='Yes'?1:0;
function encode(r){const f={gender:r.gender==='Male'?1:0,SeniorCitizen:+r.SeniorCitizen,Partner:yn(r.Partner),Dependents:yn(r.Dependents),tenure:+r.tenure,
  PhoneService:yn(r.PhoneService),PaperlessBilling:yn(r.PaperlessBilling),MonthlyCharges:+r.MonthlyCharges,TotalCharges:+r.TotalCharges};
 return L.features.map(n=>{if(n in f)return f[n];const i=n.indexOf('_');return r[n.slice(0,i)]===n.slice(i+1)?1:0})}
function predictVec(x){let z=L.intercept;for(let i=0;i<x.length;i++)z+=(x[i]-L.mean[i])/L.scale[i]*L.coef[i];
 const c=1/(1+Math.exp(-z));return{z,pChurn:c,pStay:1-c,label:c>0.5?1:0}}
const predict=r=>predictVec(encode(r));
/* compare with sklearn outputs recorded from the notebook pipeline */
function validate(){const rows=DATA.val.map(v=>{const p=predictVec(v.features);return{idx:v.testIndex,skPred:v.pred,jsPred:p.label,skP:v.pChurn,jsP:p.pChurn,diff:Math.abs(p.pChurn-v.pChurn),ok:p.label===v.pred&&Math.abs(p.pChurn-v.pChurn)<1e-9}});
 const n=predictVec(L.ncRow);rows.push({idx:'Notebook new_customer',skPred:1,jsPred:n.label,skP:L.ncProb[1],jsP:n.pChurn,diff:Math.abs(n.pChurn-L.ncProb[1]),ok:n.label===1&&Math.abs(n.pChurn-L.ncProb[1])<1e-9});return rows}
return{encode,predictVec,predict,validate}})();
