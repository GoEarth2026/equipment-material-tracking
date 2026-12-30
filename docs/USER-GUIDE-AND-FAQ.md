# Equipment & Material Tracking

## User Guide and FAQ

**Current configuration:** December 2026  
**Platform:** Web application with shared Supabase database  
**Branding:** GOFAST Digital Productions

---

## 1. Purpose

Equipment & Material Tracking provides one shared location for project teams to manage materials from initial takeoff and submittal through purchasing, release, delivery, storage, and final cost review.

Use the app to:

- Maintain a project-specific material log.
- Track submittals, release dates, lead times, deliveries, and critical items.
- Standardize suppliers, categories, and submittal statuses.
- Request and compare vendor pricing.
- Organize materials into Buyout Groups and issue purchase orders.
- Track change orders and PO commitments.
- Import logs and Bluebeam takeoff CSV files.
- Print and export project reports.
- Preserve shared records for all authorized users.

## 2. Signing In and Access

1. Open the app URL in a current browser.
2. Enter your email and password, then select **Sign In**.
3. Confirm that the status below the page title says **Shared database connected** or **Saved** before editing.
4. Select the correct project from the **Project** menu at the top of the page.

### Resetting a forgotten password

1. Enter your email on the sign-in page and select **Forgot Password?** No current password is needed.
2. Open the newest reset email. Follow its link and select **Continue** if prompted.
3. On **Set New Password**, confirm the email address is yours. Enter the new password twice (at least eight characters) and select **Update Password**.

If the link has expired or was already used, select **Send New Reset Link** with your email address. If a fresh link fails immediately, tell your administrator what message you see. Never forward a reset link or share your password.

### Permission levels

| Role | Typical access |
|---|---|
| Viewer | View projects, logs, attachments, purchasing records, and reports. Cannot change shared data. |
| Editor | Add and edit log items, deliveries, notes, submittals, Buyout Groups, pricing, and purchasing records. Can rename Buyout Groups. |
| Admin | All Editor capabilities plus user access management, supplier/category administration, Buyout Group deletion, project administration, and recovery snapshots. |

## 3. Main Navigation

### Dashboard

Displays each active project and key counts, including total items, overdue items, items due within 30 days, items due within six months, and critical items. Select a metric to open the Material Log with the corresponding filter applied.

### Material Log

The primary working table for project materials and equipment. It supports editing, filtering, sorting, column management, bulk changes, notes, deliveries, attachments, printing, and Excel export.

The log separates Items Not Submitted at the top from Submitted Items below. Each section keeps the selected sort order, and section headers repeat when a section continues onto another page.

### Procurement

Provides a status-oriented view of materials requiring procurement attention.

### Purchasing

Manages Buyout Groups, vendor pricing, awards, purchase orders, PO details, and change orders. The Purchase Order Summary lists issued POs and their related Buyout Groups.

### Reports

Provides printable and exportable project reports. Current report types include:

- PO vs. Invoice
- Purchase Order Accounting
- Delivery Status
- Upcoming & Overdue Requirements
- Critical Items
- Submittal Log
- Submittal Status
- Unsubmitted Items
- Material Quantity Summary

### Takeoff Import

Imports Bluebeam CSV takeoffs for review, Excel export, or addition to a project Material Log.

### Import Log

Downloads the current Excel template and imports Excel or CSV data into a selected project using Append or Replace mode.

### Development Notes

Records shared requests and development comments. Notes can be marked Implemented or Rejected.

### Admin

Organized into project administration, global lists, submittal documents/setup, user access, and recovery tools.

## 4. Material Log Basics

### Add an item

1. Open **Material Log**.
2. Select **Add Item** to add a row at the top, or select the **+** control on an existing row to insert a row below it.
3. Enter the available information directly into the row.
4. Move between editable fields with **Tab**, **Shift+Tab**, or the keyboard arrow keys.
5. Wait for the shared save status to confirm the change was saved.

### Remove items

- Select the red **x** on a row to remove one item.
- For multiple items, select the row checkboxes, open **Bulk Edit**, and select **Delete Selected Items**.
- Confirm the removal when prompted.

### Filter and sort

- Use the project-level filters for Status, Area / Building, Provider, and Timing.
- Use the filter field beneath an individual column heading for column-specific filtering.
- Supported columns allow multiple filter selections.
- Select a column heading's sort control to change the sort direction.
- Use **Reset** to clear active filters.

### Saved views

Set the desired filters, sorting, visible columns, and column order, then select **Save View**. Use the **Saved Views** menu to restore it later.

### Manage columns

1. Select **Columns**.
2. Check or uncheck columns to control visibility.
3. Drag column names into the desired order.
4. Select **Done**.

Columns can also be resized in the log. Direct drag-to-move remains available but requires a deliberate drag to reduce accidental movement. Actions and Item Description are pinned on the left so the item remains identifiable while scrolling horizontally.

### User-selected color coding

The default is **None**, which applies no status highlighting. Only one mode can be active at a time, and the selection applies only to the current user's browser.

| Mode | Gray with red text | Light red | Light yellow | Light green |
|---|---|---|---|---|
| Submittals | Not submitted | Not used | Submitted, not approved | Submitted and approved |
| Release | Not used | Not submitted | Submitted, not released | Submitted and released |
| Delivery | Not released | Expected after required-onsite date | Expected 14 days or less before required-onsite date | Expected more than 14 days before required-onsite date |

Released items missing an expected-delivery or required-onsite date remain uncolored in Delivery mode because the delivery window cannot be calculated.

### Print or export

- **Print Log** prints only the rows currently shown by the active filters.
- **Export Excel** exports the Material Log data, including delivery details and notes.

## 5. Bulk Editing and Notes

### Apply one value to multiple items

1. Select the checkboxes for the applicable rows.
2. Select **Bulk Edit**.
3. Select one or more columns to update.
4. Enter the value.
5. Select **Apply to Selected Rows** and confirm.

### Add one note to multiple items

1. Select the applicable rows.
2. Open **Bulk Edit**.
3. Select **Add Note to Selected Rows**.
4. Enter initials and the note once.
5. Save the note.

Notes are date/time stamped with user initials and can be edited after creation. Import Notes are stored separately from user-entered Notes.

## 6. Deliveries

### Add a delivery

1. Find the item in the Material Log.
2. In the **Deliveries** column, select **Add Delivery**.
3. Complete the delivery date, ticket number, quantity, units, PO unit price, invoice unit price, and notes as available.
4. Set **Part of Original PO?** to Yes, No, or Not specified.
5. Set **Owner PCO Required?** to Yes, No, or Not specified.
6. If Owner PCO Required is Yes, enter the **Owner PCO #** when it is assigned.
7. Select **Save Delivery**.

Use **Edit** beside an existing delivery to revise all fields in one window. The app totals quantities from all delivery entries and updates the delivered quantity automatically.

The PO vs. Invoice report compares delivery-level PO and invoice pricing and totals discrepancies by project and provider.

## 7. Submittals

### Prepare project submittal settings

In **Admin > Submittals & Documents**:

1. Upload approved submittal form templates.
2. Designate the template for the project.
3. Complete the project submittal setup fields.
4. Choose General Sequence or Specification Section numbering.
5. Add distribution contacts with name, company, email, phone, team, and To/CC designation.

### Create a submittal

1. In the Material Log, select the items to include.
2. Select **Create Submittal**.
3. Review the numbering method and generated number.
4. Complete the form fields and attach product data sheets in the desired order.
5. Generate the package.
6. Prepare the email or mark the submittal sent as applicable.

The app records submission information in the Material Log and creates a project Submittal Log. Items sharing a submittal are bundled under a parent row that can be expanded to view the included items.

For specification-based numbering, the app uses the specification section and tracks the sequence for that section, such as `15092-001`.

## 8. Purchasing Workflow

### Create a Buyout Group

Buyout Groups can be created in two ways:

- Enter or select the group in the Material Log's **Buyout Groups** column.
- In Purchasing, create a group directly or create one from selected Material Log items.

Duplicate group names are not allowed. Editors and Admins can rename groups; only Admins can delete them.

### Request vendor pricing

1. Open **Purchasing** and select the Buyout Group.
2. Add one or more vendors.
3. Select **Print Blank Pricing Request** to issue the material list for quotation.
4. Enter each vendor's unit pricing when received.
5. Compare unit and extended prices. The lowest pricing is highlighted.

Adding a vendor does not remove pricing already entered for other vendors.

### Award materials

- Award individual lines with the **Award To** selection.
- Use **Award Complete List** to award all lines to one vendor.
- Select **Apply Awarded Pricing to Material Log** to update provider and PO pricing fields.

### Issue a PO

1. Select the vendor.
2. Confirm that pricing and awards are complete.
3. Enter the PO number.
4. Select **PO Issued** and confirm.

Issuing a PO locks the Buyout Group baseline. The app automatically updates the Provider, PO unit price, and **PO #** fields for included Material Log items.

### Review issued POs

The **Purchase Order Summary** shows PO number, vendor, Buyout Group, issue date, item count, and current commitment. Select a PO number to view its current item list and total.

### Create a change order

After a PO is issued, use **Create Change Order** to add or deduct quantities. Change-order additions inherit the PO number in the Material Log. The original PO, changes, and current commitment remain separately traceable.

## 9. Imports

### Import a standard material log

1. Open **Import Log**.
2. Download the Excel template if needed.
3. Select the destination project clearly.
4. Select **Append** to add records or **Replace** to replace the selected project's log.
5. Choose or drag-and-drop the import file.
6. Select **Import Log** and review the result.

Use Replace mode carefully. Confirm the selected project before importing.

### Import a Bluebeam takeoff

1. Open **Takeoff Import**.
2. Select the project and optional default provider.
3. Choose or drag-and-drop the Bluebeam CSV.
4. Review categories, descriptions, quantities, units, and inclusion selections.
5. Export the review to Excel or select **Import Included Items to Material Log**.

Bluebeam-generated notes are stored in **Import Notes**, leaving the user Notes column clean.

## 10. Admin Tasks

### Projects

Admins can create projects and archive completed projects. Archiving preserves records while removing the project from active workflows.

### Suppliers

Admins maintain the shared supplier list and can rename a supplier globally. A rename updates current Material Log references for all users. Users should select suggested supplier names rather than creating spelling variations.

### Categories

Admins maintain standardized material categories. Category suggestions appear as users type. Global renames update current references.

### Submittal statuses

Admins create and rename shared submittal statuses. These values populate Material Log status selections.

### User access

Admins can assign Viewer, Editor, or Admin roles to users who have accounts.

### Recovery snapshots

Use recovery snapshots when shared data must be restored to a known prior state. Review the snapshot date and scope carefully before restoring.

## 11. Data Reliability Practices

- Confirm **Shared database connected** before starting work.
- Wait for the save status after making changes.
- Avoid editing the same item simultaneously with another user. The app displays an editing indicator when another active user is working in a row.
- Do not close the browser immediately after a large import or bulk edit.
- Use standardized supplier, category, and status selections.
- Verify the selected project before adding, importing, or replacing data.
- Refresh the browser if a new deployment is available; use a hard refresh if the interface still shows an older version.

---

# Frequently Asked Questions

## Why can I view information but not edit it?

Your account may have Viewer access, the app may not be connected to Supabase, or the database may be temporarily unavailable. Check the role beside your email and the connection status beneath the page title.

## How do I know my change was saved?

The sync status beneath the page title changes while saving and then displays a saved/connected message. If it says Save pending or Local mode, stop entering additional data until the connection recovers.

## Will my filters, column layout, and color coding affect other users?

No. These display preferences are stored for the current browser. Shared project data, Admin lists, purchasing records, submittals, and notes affect all authorized users.

## Why does the app look different on another device?

Column visibility, order, widths, saved views, filters, and color-coding preferences may be different because they are browser-specific. The underlying shared records should be the same.

## Why are some rows grouped under a parent row?

Items assigned to the same submittal are bundled under a submittal parent. Select the **+** control on the parent to expand the individual material items.

## Why does color coding appear on a grouped parent row?

The parent uses the most urgent status among its included items. Expand the parent to inspect the status of each individual item.

## Why is a released item uncolored in Delivery mode?

Delivery coloring requires both Expected Delivery and Date Required Onsite. If either date is missing, the app cannot determine whether the delivery is early, within the two-week warning window, or late.

## How is Expected Delivery calculated?

If an item is marked released and has Date Released plus Lead Time, Expected Delivery is Date Released plus Lead Time. Otherwise, Scheduled Release Date plus Lead Time is used when available.

## How is Submittal Return Date - Expected calculated?

It is Date Submitted plus Submittal Review Duration - Expected.

## How do I enter several deliveries for one material item?

Add each shipment separately in the Deliveries column. The app totals the delivered quantities and preserves the date, ticket, pricing, notes, original-PO status, and Owner-PCO status for each shipment.

## Can a delivery be associated with an Owner PCO before a number exists?

Yes. Mark Owner PCO Required as Yes and leave Owner PCO # blank until the number is assigned. Edit the delivery later to add it.

## Why can I no longer edit a Buyout Group after issuing a PO?

PO Issued locks the baseline used to create the purchase order. Later additions or deductions must be recorded through a Change Order so the original commitment and subsequent changes remain auditable.

## Why is the PO # column read-only?

The value is controlled by issued purchase-order records. It populates automatically to prevent the Material Log from disagreeing with Purchasing.

## Can one material item show more than one PO number?

Yes. If the item is legitimately included in multiple issued POs, the PO # column lists each applicable number.

## Can I print only filtered Material Log items?

Yes. Apply the filters first, then select **Print Log**. Only the currently displayed filtered records are printed.

## What is the difference between Notes and Import Notes?

Notes contains user-entered project history. Import Notes contains source information created during takeoff or file import, such as Bluebeam layer and source-row details.

## Why is an attachment upload failing?

Confirm that the app is connected to Supabase and that the equipment-material-submittals storage bucket and policies are configured. Also confirm your account has Editor or Admin access.

## Why do I see an older version after an update?

GitHub Pages and browser caches may briefly retain older files. Wait for the GitHub Pages deployment to complete, then refresh. If needed, perform a hard refresh or clear the site cache.

## What should I do if data appears on one device but not another?

1. Confirm both devices are using the same app URL and project.
2. Confirm both show a healthy shared-database connection.
3. Refresh both devices.
4. Check whether filters or archived-project settings are hiding the record.
5. Contact an Admin before re-entering missing data so duplicate records are not created.

## What should I do if the app is slow?

- Confirm the connection status is healthy.
- Narrow the log with filters.
- Use 50 or 100 rows per page instead of 200.
- Close unused browser tabs.
- Refresh after long sessions.
- Report the project, browser, approximate time, and action that was slow so performance can be investigated.

## Where should requested changes to the app be recorded?

Use **Development Notes**. Enter the requested change and initials. Shared comments can later be marked Implemented or Rejected.

---

## Support Information to Include

When reporting a problem, provide:

- Project name
- App URL
- Browser and device
- Date and approximate time
- Your access role
- Connection status shown in the app
- Steps that caused the problem
- Screenshot of any error message
- Whether another user can reproduce the issue

