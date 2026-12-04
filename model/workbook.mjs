import fs from "node:fs/promises";
import path from "node:path";
import { SpreadsheetFile, Workbook } from "@oai/artifact-tool";

const root = process.argv[2] || process.cwd();
const output = path.join(root, "outputs/commercial-model");
const preview = process.argv[3];
const wb = Workbook.create();
const economics = wb.worksheets.add("Economics");
const market = wb.worksheets.add("Market sizing");
const scorecard = wb.worksheets.add("Supplier scorecard");
const read = name => fs.readFile(path.join(root, name), "utf8");
const cases = (await read("data/scenarios.csv")).trim().split("\n").slice(1).map(line => line.split(","));
const sizing = (await read("data/market_sizing.csv")).trim().split("\n").slice(1).map(line => line.split(","));
const suppliers = (await read("data/suppliers.csv")).trim().split("\n").slice(1)
  .map(line => line.match(/^([^,]+),([^,]+),/).slice(1));
const dollars = '$#,##0;($#,##0);$0';
const unitDollars = '$0.000;($0.000);$0.000';
const number = '#,##0;(#,##0);0';
const percentage = '0.0%;(0.0%);0.0%';
const input = { fill: "#EAF2FB", font: {color: "#164984"} };
const subtotal = { fill: "#E4EEE5", font: {color: "#1A3528", bold: true} };
const header = { fill: "#1E4534", font: {color: "#FFFFFF", bold: true} };

function cell(sheet, address, value, isFormula = false) {
  const range = sheet.getRange(address);
  if (isFormula) range.formulas = [[value]];
  else range.values = [[value]];
}
function caption(sheet, address, value, format) {
  const range = sheet.getRange(address);
  range.merge();
  range.values = [[value]];
  if (format) range.format = format;
}
function setup(sheet, widths, rows) {
  sheet.showGridLines = false;
  sheet.getRangeByIndexes(0, 0, rows, widths.length).format.rowHeightPx = 23;
  for (const [index, width] of widths.entries()) sheet.getCell(0, index).format.columnWidthPx = width;
  sheet.freezePanes.freezeRows(4);
}

setup(economics, [245, 180, 180, 180, 430], 47);
caption(economics, "A1:E1", "Batch economics | Southern California supply", header);
economics.getRange("A1:E1").format.rowHeightPx = 30;
caption(economics, "A2:E2", "USD · Editable inputs in blue · Illustrative assumptions · No supplier quotes received");
economics.getRange("A4:E4").values = [["Commercial outcome", "US stock · 10k", "Vietnam LCL · 10k", "Vietnam FCL · 50k", "Definition"]];
economics.getRange("A4:E4").format = header;
const outcomes = [
  [5, "Landed / saleable bag", "landed / usable units", unitDollars, c => `=${c}37/${c}38`],
  [6, "Batch contribution", "revenue less landed, fulfillment and financing", dollars, c => `=${c}40-${c}43`],
  [7, "Contribution margin", "batch contribution / batch revenue", percentage, c => `=${c}6/${c}40`],
  [8, "Break-even selling price", "normal price after salvage recovery", unitDollars, c => `=MAX(0,(${c}43-(${c}38-${c}39)*${c}27)/${c}39)`],
  [9, "Selling price for 15% margin", "price required at planned sell-through", unitDollars, c => `=MAX(0,(${c}43/0.85-(${c}38-${c}39)*${c}27)/${c}39)`],
  [10, "Pre-collection funding", "landed outlays + fulfillment", dollars, c => `=${c}37+${c}41`],
  [11, "Cash cycle (days)", "production through final collection", number, c => `=SUM(${c}30:${c}33)`],
];
const inputs = [
  ["Ordered bags", number], ["Goods / bag", unitDollars], ["Origin fees", dollars],
  ["Freight", dollars], ["Cargo insurance", dollars], ["Customs value", dollars],
  ["Blended duty rate", percentage], ["Entry fees", dollars], ["Destination fees", dollars],
  ["Quality control", dollars], ["Fulfillment / normal sale", unitDollars],
  ["Defect share", percentage], ["Normal sell-through", percentage], ["Salvage / residual bag", unitDollars],
  ["Normal sale price / bag", unitDollars], ["Supplier deposit", percentage], ["Production days", number],
  ["Transit and clearance days", number], ["Lot sale days", number], ["Receivable days", number],
  ["Annual financing rate", percentage],
];
// Inputs occupy rows 14–34 in source column order.
caption(economics, "A13:E13", "Case assumptions and payment timing", header);
for (const [index, [label, format]] of inputs.entries()) {
  const row = index + 14;
  cell(economics, `A${row}`, label);
  const range = economics.getRange(`B${row}:D${row}`);
  range.values = [cases.map(c => Number(c[index + 2]))];
  range.format = input;
  range.setNumberFormat(format);
}
cell(economics, "E15", "USD per ordered bag. Separate only uncovered origin fees.");
cell(economics, "E20", "Illustrative rate. Replace after broker review.");
cell(economics, "E28", "Buyer price assumption. Compare on equivalent terms.");
caption(economics, "A35:E35", "Cost build and revenue", header);
const build = [
  [36, "Goods + duty", dollars, c => `=${c}14*${c}15+${c}19*${c}20`],
  [37, "Landed cost", dollars, c => `=${c}36+SUM(${c}16:${c}18)+SUM(${c}21:${c}23)`],
  [38, "Saleable units", number, c => `=${c}14*(1-${c}25)`],
  [39, "Expected normal sales (bags)", number, c => `=${c}38*${c}26`],
  [40, "Batch revenue", dollars, c => `=${c}39*${c}28+(${c}38-${c}39)*${c}27`],
  [41, "Fulfillment", dollars, c => `=${c}39*${c}24`],
  [42, "Financing", dollars, c => `=(${c}14*${c}15*${c}29*${c}30+(${c}14*${c}15+SUM(${c}16:${c}18))*${c}31+(${c}37+${c}41)*SUM(${c}32:${c}33))*${c}34/365`],
  [43, "Total cost of ownership", dollars, c => `=SUM(${c}37,${c}41,${c}42)`],
];
for (const [row, label, note, format, formula] of outcomes) {
  cell(economics, `A${row}`, label);
  cell(economics, `E${row}`, note);
  for (const c of "BCD") cell(economics, `${c}${row}`, formula(c), true);
  economics.getRange(`B${row}:D${row}`).setNumberFormat(format);
}
for (const [row, label, format, formula] of build) {
  cell(economics, `A${row}`, label);
  for (const c of "BCD") cell(economics, `${c}${row}`, formula(c), true);
  economics.getRange(`B${row}:D${row}`).setNumberFormat(format);
}
for (const row of [7, 10, 37, 43]) economics.getRange(`A${row}:D${row}`).format = subtotal;
economics.getRange("B7:D7").conditionalFormats.add("cellIs", {operator:"lessThan",formula:0,format:{fill:"#F9E4D9",font:{color:"#812A1B",bold:true}}});

setup(market, [255, 150, 150, 150, 365], 22);
caption(market, "A1:E1", "Buyer-spend opportunity | Annual sizing", header);
caption(market, "A2:E2", "Planning scenarios · Account counts, volumes and win rates await field verification.");
market.getRange("A4:E4").values = [["USD per year", ...sizing.map(c => c[0]), "Definition"]];
market.getRange("A4:E4").format = header;
const marketOut = [
  [5, "US TAM", "US accounts × annual bags × price", c => `=${c}10*${c}11*${c}14`],
  [6, "SoCal SAM", "Regional accounts × annual bags × price", c => `=${c}12*${c}13*${c}14`],
  [7, "Year-one SOM", "Units converted capped at capacity × price", c => `=MIN(INT(${c}15*${c}16*${c}17)*${c}18,${c}19)*${c}14`],
];
for (const [row, label, definition, formula] of marketOut) {
  cell(market, `A${row}`, label);
  cell(market, `E${row}`, definition);
  for (const c of "BCD") cell(market, `${c}${row}`, formula(c), true);
  market.getRange(`B${row}:D${row}`).setNumberFormat(dollars);
}
market.getRange("A7:D7").format = subtotal;
caption(market, "A9:E9", "Sizing assumptions", header);
const marketLabels = [
  "Eligible US accounts", "Bags / US account / year", "Eligible SoCal accounts",
  "Bags / SoCal account / year", "USD / bag", "Reachable accounts", "Qualification rate",
  "Win rate of qualified", "Year-one bags / won account", "Year-one capacity (bags)",
];
for (const [i, label] of marketLabels.entries()) {
  const row = 10 + i;
  cell(market, `A${row}`, label);
  const range = market.getRange(`B${row}:D${row}`);
  range.values = [sizing.map(c => Number(c[i + 1]))];
  range.format = input;
  range.setNumberFormat(row === 14 ? unitDollars : [16,17].includes(row) ? percentage : number);
}
cell(market, "E14", "Uline S-8419W · $0.43 at 10+ bundles.");
cell(market, "E15", "Seed list in data/buyers.csv.");
cell(market, "E19", "Fulfillment ceiling is an operating assumption.");

setup(scorecard, [65, 270, 86, 86, 86, 86, 72, 72, 72, 72, 72, 104, 104, 165], 36);
caption(scorecard, "A1:N1", "Supplier scorecard | Diligence and commercial terms", header);
caption(scorecard, "A2:N2", "Enter 1 for each cleared gate, 0 for a failed gate. Use 0–5 for scores and record a private evidence reference.");
scorecard.getRange("A4:N4").values = [["ID","Supplier","Identity","Origin","Sample","Broker","QA","TCO","Lead","MOQ","Docs","Score / 100","Decision","Evidence ref"]];
scorecard.getRange("A4:N4").format = header;
scorecard.getRange("A5:B34").values = suppliers;
scorecard.getRange("C5:K34").format = input;
scorecard.getRange("N5:N34").format = input;
scorecard.dataValidations.add({range:"C5:F34",rule:{type:"whole",operator:"between",formula1:0,formula2:1}});
scorecard.dataValidations.add({range:"G5:K34",rule:{type:"whole",operator:"between",formula1:0,formula2:5}});
for (let row = 5; row <= 34; row++) {
  cell(scorecard, `L${row}`, `=IF(COUNT(G${row}:K${row})<5,"",G${row}*6+H${row}*5+I${row}*4+J${row}*3+K${row}*2)`, true);
  cell(scorecard, `M${row}`, `=IF(OR(COUNTIF(C${row}:F${row},1)<>4,COUNT(G${row}:K${row})<5,N${row}=""),"HOLD",IF(OR(L${row}<75,MIN(G${row}:K${row})=0),"REVIEW","SHORTLIST"))`, true);
}

wb.recalculate();
const results = economics.getRange("B5:D11").values;
const sizingResults = market.getRange("B5:D7").values;
if (Math.abs(results[1][1] + 270.767178) > 0.01 || sizingResults[2][1] !== 15000) {
  throw new Error("Workbook failed reference case");
}
const initial = economics.getRange("D6").values[0][0];
cell(economics, "D17", 3500);
wb.recalculate();
if (!(economics.getRange("D6").values[0][0] < initial - 600)) throw new Error("Freight edit did not flow to contribution");
cell(economics, "D17", 2900);
scorecard.getRange("C5:K5").values = [[1,1,1,1,5,5,4,4,4]];
wb.recalculate();
if (scorecard.getRange("M5").values[0][0] !== "HOLD") throw new Error("Missing evidence reference gate failed");
cell(scorecard, "N5", "Temporary test");
wb.recalculate();
if (scorecard.getRange("M5").values[0][0] !== "SHORTLIST") throw new Error("Scorecard qualification failed");
scorecard.getRange("C5:K5").clear({applyTo:"contents"});
scorecard.getRange("N5").clear({applyTo:"contents"});
wb.recalculate();
const errors = await wb.inspect({kind:"match",searchTerm:"#REF!|#DIV/0!|#VALUE!|#NAME\\?|#N/A|#NUM!|#NULL!",options:{useRegex:true,maxResults:100}});
console.log(JSON.stringify({results,sizingResults,scan:errors.ndjson}));
if (preview) {
  for (const [sheet, range] of [[economics,"A1:E18"],[market,"A1:E19"],[scorecard,"A1:N15"]]) {
    const image = await wb.render({sheetName:sheet.name,range,scale:1,format:"png"});
    await fs.writeFile(path.join(preview, sheet.name + ".png"), new Uint8Array(await image.arrayBuffer()));
  }
}
await fs.mkdir(output,{recursive:true});
await (await SpreadsheetFile.exportXlsx(wb)).save(path.join(output,"Trade Economics and Scorecard.xlsx"));
