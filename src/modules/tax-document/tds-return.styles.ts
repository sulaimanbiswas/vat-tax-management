// Dimensions are measured in the reference images, with the viewer border cropped.
export const tdsReturnStyles = `
  @page portrait { size: letter; margin: 0; }
  @page schedule-c { size: 1545px 1118px; margin: 0; }

  * { box-sizing: border-box; }
  body { margin: 0; }
  .toolbar {
    position: sticky;
    z-index: 1;
    top: 0;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding: 10px 16px;
    background: #fff;
    border-bottom: 1px solid #d4d4d4;
    font: 14px system-ui, sans-serif;
  }
  .toolbar a { text-decoration: none; color: #222; }
  .toolbar .download {
    padding: 8px 12px;
    border-radius: 6px;
    background: #18181b;
    color: #fff;
  }
  .sheets { overflow-x: auto; padding: 6px 4px; background: #303030; }
  .sheet {
    position: relative;
    width: 631px;
    height: 816px;
    margin: 0 auto 6px;
    background: #fff;
    color: #000;
    font: 9px/1.23 "Times New Roman", "Liberation Serif", serif;
    page: portrait;
  }
  .sheet:last-child { margin-bottom: 0; }
  .return-sample { position: absolute; inset: 8px 0 auto; z-index: 1; text-align: center; font: bold 11px sans-serif; }
  .landscape { width: 1195px; height: 865px; page: schedule-c; }
  .sheet-content { position: relative; height: 100%; }
  .block { position: absolute; left: var(--x); top: var(--y); width: var(--w); }
  .agency { display: flex; justify-content: space-between; font-size: 7.8px; }
  .heading { text-align: center; }
  .heading h2 { margin: 0; font-size: inherit; line-height: inherit; }
  .headline { font-size: 10px; }
  .receipt { font-size: 8.7px; }
  .grid { border-collapse: collapse; width: 100%; table-layout: fixed; }
  .grid :is(td, th) { border: 0.75px solid #000; padding: 1px 2px; vertical-align: top; }
  .grid th { font-weight: normal; }
  .center { text-align: center; }
  .right { text-align: right; padding-right: 4px !important; }
  .middle { vertical-align: middle !important; }
  .value-gap { margin-left: 8px; }
  .digits { display: inline-flex; vertical-align: top; gap: 14px; margin-left: 3px; }
  .digit-group { display: inline-flex; }
  .digit {
    display: inline-grid;
    place-items: center;
    width: var(--digit-width, 16px);
    height: var(--digit-height, 13px);
    border: 0.75px solid #000;
    font: bold 8px/1 Arial, sans-serif;
  }
  .digit + .digit { border-left: 0; }
  .year { gap: 6px; align-items: center; }
  .large-digits { --digit-width: 18px; --digit-height: 26px; }
  .check { float: right; width: 16px; height: 13px; border: 0.75px solid; margin: -1px 17px 0 2px; }
  .details td { vertical-align: middle; }
  .details td:nth-last-child(-n + 2) { padding-right: 4px; }
  .details .deduction-gutter { vertical-align: top; }
  .details .dash { text-align: right; padding-right: 13px !important; }
  .part-two-opening th { text-align: left; }
  .part-two-head th { text-align: center; }
  .part-two-head .serial { vertical-align: middle; }
  .first-deductions .serial { vertical-align: top; text-align: left; }
  .second-deductions .deduction-gutter { border-left: 0; }
  .second-deductions::before {
    position: absolute;
    content: '';
    left: 0;
    top: 37px;
    bottom: 36px;
    border-left: 0.75px solid;
  }
  .entry-table tbody td, .schedule tbody td { padding-top: 0; padding-bottom: 0; }
  .entry-table thead th { vertical-align: middle; }
  .verification p { margin: 0; }
  .verification .indented { margin-top: 3px; padding-left: 16px; }
  .schedule { font-size: 8px; line-height: 1.1; }
  .schedule th { font-weight: bold; }
  .schedule :is(th, td) { vertical-align: middle; }
  .schedule-c-total td { border-bottom-width: 1.5px; }
  .schedule-c-total .open { border-bottom: 0; border-right: 0; }
  .schedule-g { font-size: 5.7px; line-height: 1.15; }
  .schedule-g .grid :is(th, td) { padding: 0 1.5px; }
  .schedule-g .grid tbody td:nth-child(3) { white-space: nowrap; }
  .signature-line { display: grid; grid-template-columns: 91px auto; }
  .employee-signature .signature-line { grid-template-columns: 62px auto; }

  @media print {
    .toolbar { display: none; }
    .sheets { overflow: visible; padding: 0; background: #fff; }
    .sheet {
      margin: 0;
      width: 816px;
      height: 1055px;
      break-after: page;
    }
    .sheet:last-child { break-after: auto; }
    .sheet-content { width: 631px; height: 816px; zoom: 1.293; }
    .landscape { width: 1545px; height: 1117px; }
    .landscape .sheet-content { width: 1195px; height: 865px; }
  }
`;
