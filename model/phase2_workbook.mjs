import fs from "node:fs/promises";
import path from "node:path";
import { SpreadsheetFile, Workbook } from "@oai/artifact-tool";

const root = process.argv[2] || process.cwd();
const preview = process.argv[3];
const readCsv = async relative => (await fs.readFile(path.join(root, relative), "utf8"))
  .trim().split(/\r?\n/).slice(1).map(row => row.split(","));
const inputs = await readCsv("build/phase2_inputs.csv");
const checked = await readCsv("build/phase2_results.csv");
const sources = await readCsv("data/phase2_benchmarks.csv");
const wb = Workbook.create();
const sheet = wb.worksheets.add("Route economics");
const reference = wb.worksheets.add("Public inputs");
const dark = {fill:"#1E4534",font:{color:"#FFFFFF",bold:true}};
const blue = {fill:"#EAF2FB",font:{color:"#164984"}};
const green = {fill:"#E4EEE5",font:{color:"#1A3528",bold:true}};
const usd = '$#,##0;($#,##0);$0';
const unit = '$0.000';
const pct = '0.0%;(0.0%);0.0%';
const whole = '#,##0';

function grid(tab, widths, rows) {
  tab.showGridLines = false;
  tab.getRangeByIndexes(0, 0, rows, widths.length).format.rowHeightPx = 24;
  widths.forEach((width, i) => {tab.getCell(0, i).format.columnWidthPx = width;});
  tab.freezePanes.freezeRows(4);
}

function band(tab, address, label, style) {
  const r = tab.getRange(address);
  r.merge();
  r.values = [[label]];
  if (style) r.format = style;
}

grid(sheet, [256, 142, 144, 151, 151, 468], 48);
band(sheet, "A1:F1", "Phase 2 | Delivered route economics", dark);
band(sheet, "A2:F2", "December 5, 2026 · USD · Public inputs with assumptions · Compare equivalent lot sizes");
band(sheet, "A3:F3", "Advance at ≥15% contribution and ≤$15,000 pre-collection cash after verified quotes and diligence.");
sheet.getRange("A4:F4").values = [["Commercial decision", ...inputs.map(row => row[1]), "Basis and interpretation"]];
sheet.getRange("A4:F4").format = dark;

const resultRows = [
  [5,"Landed / saleable bag",unit,"Landed costs spread across usable inventory",c=>`=${c}37/${c}38`],
  [6,"Batch contribution",usd,"After fulfillment and financing",c=>`=${c}40-${c}43`],
  [7,"Contribution margin",pct,"Contribution divided by total batch revenue",c=>`=${c}6/${c}40`],
  [8,"Cash before collection",usd,"Inventory and fulfillment cash outlay",c=>`=${c}37+${c}41`],
  [9,"Price to earn 15% margin",unit,"Per normally sold bag at planned sell-through",
    c=>`=MAX(0,(${c}43/0.85-(${c}38-${c}39)*${c}27)/${c}39)`],
  [10,"Freight ceiling for 15% margin",usd,"At unchanged goods, normal price and payment timing",
    c=>`=MAX(0,${c}17+(0.85*${c}40-${c}43)/(1+${c}34*SUM(${c}31:${c}33)/365))`],
  [11,"Freight ceiling for $15k cash",usd,"At unchanged goods and before any buyer collections",
    c=>`=MAX(0,15000-${c}8+${c}17)`],
];
const fieldRows = [
  ["Ordered bags",whole],["Goods per bag",unit],["Origin fees",usd],["Ocean or inbound freight",usd],
  ["Cargo insurance",usd],["Customs value",usd],["Blended duty rate",pct],["Entry fees incl. MPF / HMF",usd],
  ["Destination fees",usd],["Quality control",usd],["Fulfillment per normal sale",unit],["Defect share",pct],
  ["Normal sell-through",pct],["Salvage value per residual bag",unit],["Normal sale price per bag",unit],
  ["Supplier deposit",pct],["Production days",whole],["Transit / clearance days",whole],["Lot sale days",whole],
  ["Receivable days",whole],["Annual financing rate",pct],
];
const buildRows = [
  [36,"Goods + duties",usd,"",c=>`=${c}14*${c}15+${c}19*${c}20`],
  [37,"Landed costs",usd,"",c=>`=${c}36+SUM(${c}16:${c}18)+SUM(${c}21:${c}23)`],
  [38,"Saleable bags",whole,"",c=>`=${c}14*(1-${c}25)`],
  [39,"Expected normal sales",whole,"",c=>`=${c}38*${c}26`],
  [40,"Total batch revenue",usd,"Normal sales and residual recovery",c=>`=${c}39*${c}28+(${c}38-${c}39)*${c}27`],
  [41,"Fulfillment cost",usd,"",c=>`=${c}39*${c}24`],
  [42,"Funding expense",usd,"Dated deposit · departure · arrival · collection",
    c=>`=(${c}14*${c}15*${c}29*${c}30+(${c}14*${c}15+SUM(${c}16:${c}18))*${c}31+(${c}37+${c}41)*SUM(${c}32:${c}33))*${c}34/365`],
  [43,"Total cost of ownership",usd,"Landed + fulfillment + funding",c=>`=SUM(${c}37,${c}41,${c}42)`],
];
band(sheet,"A13:F13","Editable case inputs",dark);
band(sheet,"A35:F35","Batch build and funding",dark);
const notes = {
  15:"Uline catalog for US goods. Vietnam goods prices are assumptions.",
  17:"US inbound assumption. LCL from Flexport. 20GP/40HC Navo median.",
  20:"Import budget uses 7.0% general + 12.5% conditional Section 301.",
  21:"Broker service allowance + formal MPF and HMF in import columns.",
  28:"$0.50 buyer price hypothesis. Buyer response is pending.",
  29:"Modeled terms. Supplier payment schedule has been requested.",
};
for (const [i,[label,format]] of fieldRows.entries()) {
  const row = 14+i;
  sheet.getRange(`A${row}`).values = [[label]];
  const region = sheet.getRange(`B${row}:E${row}`);
  region.values = [inputs.map(entry=>Number(entry[2+i]))];
  region.format = blue;
  region.setNumberFormat(format);
  if (notes[row]) sheet.getRange(`F${row}`).values = [[notes[row]]];
}
for (const [row,label,format,note,formula] of [...resultRows,...buildRows]) {
  sheet.getRange(`A${row}`).values = [[label]];
  if (note) sheet.getRange(`F${row}`).values = [[note]];
  const region = sheet.getRange(`B${row}:E${row}`);
  region.formulas = [[..."BCDE"].map(formula)];
  region.setNumberFormat(format);
}
for (const row of [7,8,43]) sheet.getRange(`A${row}:E${row}`).format = green;
sheet.getRange("B7:E7").conditionalFormats.add("cellIs",
  {operator:"lessThan",formula:0.15,format:{fill:"#F9E4D9",font:{color:"#812A1B"}}});
sheet.getRange("B8:E8").conditionalFormats.add("cellIs",
  {operator:"greaterThan",formula:15000,format:{fill:"#F9E4D9",font:{color:"#812A1B"}}});

grid(reference, [134, 275, 105, 105, 135, 186, 405], 20);
band(reference,"A1:G1","Public inputs and source dates",dark);
band(reference,"A2:G2","Observed values and benchmark ranges. Use the dated source register for source URLs.");
reference.getRange("A4:G4").values = [["Source key","Measure","Low","High","Unit","Source timing","Scope"]];
reference.getRange("A4:G4").format = dark;
for (const [i,r] of sources.entries()) {
  const row = 5+i;
  reference.getRange(`A${row}:G${row}`).values = [[r[0],r[2],Number(r[3]),Number(r[4]),r[5],r[6],r[9]]];
  const numberFormat = r[5] === "rate" ? (Number(r[3]) >= 0.01 ? "0.0%" : "0.0000%")
    : r[5] === "USD per bag" ? unit : r[5].startsWith("USD") ? "$#,##0.00" : whole;
  reference.getRange(`C${row}:D${row}`).setNumberFormat(numberFormat);
}
reference.getRange("B5:G16").format.wrapText = true;
reference.getRange("A5:G16").format.rowHeightPx = 39;
reference.getRange("A5:G16").format.verticalAlignment = "center";

wb.recalculate();
const expected = checked.map(row=>[Number(row[13]), Number(row[15])]);
const bounds = sheet.getRange("B6:E8").values;
for (const [i,[net,cash]] of expected.entries()) {
  if (Math.abs(bounds[0][i]-net)>0.01 || Math.abs(bounds[2][i]-cash)>0.01) throw new Error("Excel result differs from Python case");
}
const initial = sheet.getRange("D6").values[0][0];
sheet.getRange("D17").values = [[6227]];
wb.recalculate();
if (sheet.getRange("D6").values[0][0]<initial+1000) throw new Error("Freight sensitivity failed");
sheet.getRange("D17").values = [[7227]];
wb.recalculate();
const errors = await wb.inspect({kind:"match",searchTerm:"#REF!|#DIV/0!|#VALUE!|#NAME\\?|#N/A",options:{useRegex:true,maxResults:20}});
console.log(errors.ndjson);
if (preview) {
  for (const [tab,range] of [[sheet,"A1:F24"],[reference,"A1:G16"]]) {
    const image = await wb.render({sheetName:tab.name,range,scale:1,format:"png"});
    await fs.writeFile(path.join(preview,tab.name+".png"),new Uint8Array(await image.arrayBuffer()));
  }
}
const output = path.join(root,"outputs","commercial-model","Phase 2 Trade Economics.xlsx");
await (await SpreadsheetFile.exportXlsx(wb)).save(output);
