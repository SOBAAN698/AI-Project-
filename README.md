# ChurnAI — Telco Customer Churn Prediction System

A static web app (HTML + CSS + vanilla JavaScript only) that presents the project in `My_Project.ipynb`.
No backend, no build step, no server.

## Run
Double-click `index.html` (any modern browser). Nothing else is required.

## Structure
```
index.html        page shell + sidebar
css/style.css     dark navy / blue dashboard theme, responsive
js/data.js        ALL project facts extracted from the notebook (data only)
js/charts.js      dependency-free SVG charts (bars, box plots, heatmaps)
js/prediction.js  scaler + logistic-regression inference in JavaScript
js/app.js         page rendering, routing, dataset table, forms
```

## Where the numbers come from
* Metrics, confusion matrices, train/test accuracies, class counts, EDA data and feature
  importances in `data.js` equal the outputs printed in the notebook (all 10 result sets matched
  to 6 decimals).
* The notebook never printed the final model's `coef_`, `intercept_` or the scaler's `mean_`/`scale_`.
  They were obtained by re-running the notebook's exact pipeline (same cleaning, encoding,
  `train_test_split(test_size=0.2, random_state=42, stratify=y)`, `StandardScaler`,
  `LogisticRegression(max_iter=1000, class_weight='balanced')`) on the public Telco CSV.
  The re-run reproduced every metric and the notebook's `new_customer` probabilities
  (13.1657% stay / 86.8343% churn).
* The dataset preview embeds the first 100 rows; use **Upload full CSV** (File API, local only) for all rows.
* Descriptive texts (objective, "why" explanations, algorithm descriptions) were written for this
  site; the notebook has no Markdown cells.

## Prediction page
Computes `z = intercept + Σ ((xᵢ − meanᵢ)/scaleᵢ)·coefᵢ`, `p = 1/(1+e^−z)`, class = Churn if `p > 0.5`.
Click **Run validation** to compare against scikit-learn outputs for 25 test records plus the
notebook's example. Probabilities come from a class-weight-balanced model, so they are scores,
not calibrated risks.

## Testing checklist
1. Sidebar: every link opens its page; on a narrow window use the ☰ button.
2. Dashboard: 7,043 customers, 21 columns, 30 features, final model Balanced Logistic Regression.
3. Dataset: search "7590", click headers to sort, paginate, upload a CSV (a wrong file shows an error).
4. Preprocessing: 10 steps with notebook code. EDA: 9 charts; hover for values.
5. Algorithms: 8 cards. Evaluation: table, 4 charts + combined chart, overfitting table.
6. Imbalance and Final Model: compare with the numbers printed in your notebook.
7. Prediction: **Load notebook example** → CHURN 86.83%; enter tenure −3 → validation error; **Run validation** → all match.
