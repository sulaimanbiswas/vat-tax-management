# Challans and certificate deposits

The Challans page records an A-Challan deposit and links one or more finalized assessments. TDS and VDS are separate deposit types. Each assessment's full deduction is linked once per tax type; splitting one assessment across multiple deposits is not supported. The deposited total can include amounts outside the selected assessments, but cannot be less than the linked total.

Required details: deposit type, challan number, deposit date, bank, total deposited amount, selected assessments and their actual deduction dates. Branch and remarks are optional. Payment medium defaults to A-Challan on the server and is not shown as an input. Economic/treasury code and payment reference are not accepted in new form data; editing clears those obsolete fields. Historical certificate snapshots remain intact. The application records supplied evidence; it does not verify payment with government systems.

Certificates require matching deposits for all selected positive, finalized deductions. Snapshots retain original deposit totals and only the selected recipient's allocations. Later changes to supplier details do not change the saved deposit snapshot. Existing certificates are not backfilled. Missing historical deduction dates and deposits are shown as unavailable.

Authorized users can edit deposit details and assessment links or delete a challan after confirmation. Issued certificates retain their original snapshots; corrections affect future certificates. Linked assessments remain locked until no challan references them. Creation, editing and deletion use MongoDB transactions to maintain links and locks together. Revision checks reject stale edits/deletes. Deploy to a transaction-capable replica set (including Atlas) or sharded cluster. Ensure the Challan model's unique indexes exist before accepting deposits.

Access follows existing VDS/TDS read scope: creation requires CREATE_VDS_TDS plus read permission, and own-record users can link only their own assessments and list/change only their own challans. Editing additionally requires `challan:update`; deletion requires `challan:delete`. These permissions appear in Roles and must be assigned to existing roles explicitly; the super-admin seed includes them for new installations. Existing API authentication protects /api/challan and its item routes. Edit/delete actions are activity-logged. Public certificates show their saved deposit information, not other suppliers' allocations.

## Official reference checked 2026-10-15

NBR, Withholding Tax Rules 2026 (amended), SRO 273, 5 July 2026: https://nbr.gov.bd/uploads/rules/With_holding_2026.pdf — printed pages 20724–20725, Schedule 3, rule 10(3). The deposit table includes serial, challan number, date, bank, entire challan amount, amount attributable to the certificate, remarks, total and amount in words. Its footnote allows details of another payment medium when specifically directed by NBR.

The existing Schedule 3 heading and columns are retained. This change does not determine tax rates, legal sections, deposit deadlines or whether a particular alternate payment medium is approved. Those require the underlying transaction's applicable rules and accurate source data. VDS deposits are shown as an attachment to the existing Mushak 6.6 layout; they do not replace the supplier's Mushak 6.3 invoice number.
