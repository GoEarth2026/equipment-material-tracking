const DATA_URL = "./workbook-data.json";
const PRODUCTION_APP_URL = "https://www.neearthprojectmanagement.com/";

const FIELD = {
  drawing: "DRAWING #",
  tag: "TAG #",
  pipeCategory: "PIPE CATEGORY",
  category: "CATEGORY",
  type: "TYPE",
  endConnection: "END CONNECTION",
  item: "ITEM DESCRIPTION",
  quantity: "QUANTITY",
  units: "UNITS",
  unitPricePo: "UNIT PRICE - PER PO",
  qtyDelivered: "QTY. DELIVERED",
  spec: "SPECIFICATION SECTION",
  provider: "PROVIDED BY:",
  neemResponsibleParty: "NEEM RESPONSIBLE PARTY",
  buyoutGroup: "BUYOUT GROUPS",
  poNumber: "PO #",
  area: "AREA / BUILDING",
  room: "ROOM",
  system: "SYSTEM",
  submittal: "SUBMITTAL #",
  dateSubmitted: "DATE SUBMITTED",
  submittalFiles: "SUBMITTAL FILES",
  submittalReturnExpected: "SUBMITTAL RETURN DATE - EXPECTED",
  submittalReturnActual: "SUBMITTAL RETURN DATE - ACTUAL",
  submittalReviewExpected: "SUBMITTAL REVIEW DURATION - EXPECTED",
  submittalReviewActual: "SUBMITTAL REVIEW DURATION - ACTUAL",
  status: "SUBMITTAL STATUS",
  scheduledRelease: "SCHEDULED RELEASE DATE",
  isReleased: "Released",
  released: "DATE RELEASED",
  lead: "LEAD TIME (DAYS)",
  delivery: "EXPECTED DELIVERY",
  required: "DATE REQUIRED ONSITE",
  critical: "Critical Item",
  delivered: "Delivered",
  deliveries: "Deliveries",
  stored: "Stored Location",
  remaining: "DAYS REMAININIG",
  importNotes: "IMPORT NOTES",
  notes: "NOTES",
};

const LEGACY_ROOM_SYSTEM_FIELD = "ROOM / SYSTEM";

const state = {
  data: null,
  rows: [],
  baseRows: [],
  rowsByProject: {},
  filtered: [],
  projects: [],
  activeProjectId: "hampton-wwtp-phase-ii",
  activeView: "dashboard",
  colorCodingMode: "none",
  hiddenColumns: new Set(),
  columnOrder: [],
  columnWidths: {},
  selectedBulkRows: new Set(),
  selectedBulkColumns: new Set(),
  expandedSubmittalParents: new Set(),
  deletedRowsByProject: {},
  logColumnFilters: {},
  logSort: { column: null, direction: "asc" },
  submittalLogSort: { column: 1, direction: "asc" },
  logPage: 1,
  logPageSize: 50,
  deletedRowKeys: new Set(),
  adminLists: {
    suppliers: [],
    statuses: [],
    categories: [],
  },
  supplierAliases: {},
  categoryAliases: {},
  documentTemplates: [],
  projectDocuments: [],
  editingProjectDocumentSection: null,
  specificationEditorPdf: null,
  specificationEditorPage: 1,
  deletedDocumentTemplateIds: [],
  submittals: [],
  pricingRequests: [],
  activePricingRequestId: "",
  selectedPricingAwardRows: new Set(),
  activePricingChangeOrder: null,
  activePoIssueContext: null,
  submittalDraft: { rowKeys: [], attachments: [] },
  editingDistributionContactId: "",
  developmentNotes: [],
  userInitials: "",
  selectedImportFile: null,
  specTocDraft: null,
  takeoffDraft: null,
  supabaseClient: null,
  cloudReady: false,
  cloudSaveTimer: null,
  pendingSaveTimer: null,
  cloudRetryTimer: null,
  cloudUpdatedAt: null,
  savePending: false,
  currentUser: null,
  recoveryUserId: null,
  currentRole: "viewer",
  userRoles: [],
  backups: [],
  activityLog: [],
  savedViews: [],
  detailRowKey: "",
  selectedPurchasingPoId: "",
  editingChannel: null,
  activeEditors: [],
  adminListsLoadedFromCloud: false,
  deliveryEditor: {
    rowKey: "",
    index: null,
  },
};

const VALID_VIEWS = new Set(["dashboard", "log", "procurement", "documents", "purchasing", "reports", "takeoff", "import", "help", "development", "admin"]);
const VALID_ADMIN_SECTIONS = new Set(["projects", "lists", "submittals", "access"]);
const ADMIN_SECTION_PREF_KEY = "equipmentMaterialAdminSection";
const LOG_PAGE_SIZE_PREF_KEY = "equipmentMaterialLogPageSize";
const ACTION_COLUMN_WIDTH = 148;
const DEFAULT_COLUMN_WIDTH = 150;
const DEFAULT_WIDE_COLUMN_WIDTHS = {
  [FIELD.submittalFiles]: 280,
  [FIELD.deliveries]: 360,
  [FIELD.importNotes]: 280,
  [FIELD.notes]: 280,
};
const MIN_COLUMN_WIDTH = 80;
const MAX_COLUMN_WIDTH = 520;
const AUTOCOMPLETE_FILTERS = new Set([
  FIELD.drawing,
  FIELD.pipeCategory,
  FIELD.category,
  FIELD.type,
  FIELD.endConnection,
  FIELD.spec,
  FIELD.provider,
  FIELD.neemResponsibleParty,
  FIELD.buyoutGroup,
  FIELD.area,
  FIELD.room,
  FIELD.system,
  FIELD.submittal,
  FIELD.status,
]);
const PRESERVE_NONBLANK_FIELDS = [
  FIELD.drawing,
  FIELD.pipeCategory,
  FIELD.category,
  FIELD.type,
  FIELD.endConnection,
  FIELD.buyoutGroup,
  FIELD.submittal,
  FIELD.unitPricePo,
];
const COLUMN_PREF_KEY = "equipmentMaterialHiddenColumns";
const COLUMN_ORDER_PREF_KEY = "equipmentMaterialColumnOrder";
const COLUMN_WIDTH_PREF_KEY = "equipmentMaterialColumnWidths";
const LOG_FILTER_PREF_KEY = "equipmentMaterialLogColumnFilters";
const LOG_SORT_PREF_KEY = "equipmentMaterialLogSort";
const COLOR_CODING_PREF_KEY = "equipmentMaterialLogColorCoding";
const EDIT_PREF_KEY = "equipmentMaterialLogEdits";
const ADMIN_PREF_KEY = "equipmentMaterialAdminLists";
const INITIALS_PREF_KEY = "equipmentMaterialUserInitials";
const ADDED_ITEMS_PREF_KEY = "equipmentMaterialAddedItems";
const DELETED_ITEMS_PREF_KEY = "equipmentMaterialDeletedItems";
const ROW_ORDER_PREF_KEY = "equipmentMaterialRowOrder";
const PROJECTS_PREF_KEY = "equipmentMaterialProjects";
const ACTIVE_PROJECT_PREF_KEY = "equipmentMaterialActiveProject";
const ACTIVE_WORKSPACE_SESSION_KEY = "equipmentMaterialActiveWorkspace";
const PROJECT_ROWS_PREFIX = "equipmentMaterialProjectRows:";
const DEVELOPMENT_NOTES_PREF_KEY = "equipmentMaterialDevelopmentNotes";
const SIDEBAR_PREF_KEY = "equipmentMaterialSidebarHidden";
const PENDING_SAVE_PREF_KEY = "equipmentMaterialPendingSharedSave";
const SAVED_VIEWS_PREF_KEY = "equipmentMaterialSavedViews";
const SUBMITTAL_FILE_BUCKET = "equipment-material-submittals";
const BULK_EDIT_EXCLUDED_FIELDS = new Set([
  FIELD.qtyDelivered,
  FIELD.deliveries,
  FIELD.remaining,
  FIELD.notes,
  FIELD.submittalFiles,
  FIELD.poNumber,
]);

const els = {
  appShell: document.querySelector("#appShell"),
  projectHub: document.querySelector("#projectHub"),
  projectHubGrid: document.querySelector("#projectHubGrid"),
  projectHubSearch: document.querySelector("#projectHubSearch"),
  projectHubSignOut: document.querySelector("#projectHubSignOut"),
  workspaceProjectName: document.querySelector("#workspaceProjectName"),
  switchProject: document.querySelector("#switchProjectButton"),
  sidebarToggle: document.querySelector("#sidebarToggleButton"),
  viewTitle: document.querySelector("#view-title"),
  syncStatus: document.querySelector("#syncStatus"),
  authGate: document.querySelector("#authGate"),
  authForm: document.querySelector("#authForm"),
  authEmail: document.querySelector("#authEmail"),
  authPassword: document.querySelector("#authPassword"),
  authMessage: document.querySelector("#authMessage"),
  forgotPassword: document.querySelector("#forgotPasswordButton"),
  createAccount: document.querySelector("#createAccountButton"),
  recoveryLinkPanel: document.querySelector("#recoveryLinkPanel"),
  recoveryLinkStatus: document.querySelector("#recoveryLinkStatus"),
  verifyRecoveryLink: document.querySelector("#verifyRecoveryLink"),
  recoveryBack: document.querySelector("#recoveryBack"),
  requestNewLink: document.querySelector("#requestNewLink"),
  recoveryEmail: document.querySelector("#recoveryEmail"),
  passwordResetForm: document.querySelector("#passwordResetForm"),
  passwordResetAccount: document.querySelector("#passwordResetAccount"),
  newPassword: document.querySelector("#newPasswordInput"),
  confirmNewPassword: document.querySelector("#confirmNewPasswordInput"),
  passwordResetMessage: document.querySelector("#passwordResetMessage"),
  passwordResetCancel: document.querySelector("#passwordResetCancelButton"),
  currentUserLabel: document.querySelector("#currentUserLabel"),
  signOut: document.querySelector("#signOutButton"),
  alertsButton: document.querySelector("#alertsButton"),
  alertCount: document.querySelector("#alertCount"),
  alertsDialog: document.querySelector("#alertsDialog"),
  alertsClose: document.querySelector("#alertsClose"),
  alertsList: document.querySelector("#alertsList"),
  projectSelect: document.querySelector("#projectSelect"),
  search: document.querySelector("#searchInput"),
  status: document.querySelector("#statusFilter"),
  area: document.querySelector("#areaFilter"),
  provider: document.querySelector("#providerFilter"),
  timing: document.querySelector("#timingFilter"),
  reset: document.querySelector("#resetFilters"),
  addItem: document.querySelector("#addItemButton"),
  bulkEditToggle: document.querySelector("#bulkEditToggle"),
  bulkEditPanel: document.querySelector("#bulkEditPanel"),
  bulkSelectionCount: document.querySelector("#bulkSelectionCount"),
  bulkColumnList: document.querySelector("#bulkColumnList"),
  bulkEditValue: document.querySelector("#bulkEditValue"),
  bulkAddNote: document.querySelector("#bulkAddNoteButton"),
  createSubmittal: document.querySelector("#createSubmittalButton"),
  bulkApply: document.querySelector("#bulkApplyButton"),
  bulkDelete: document.querySelector("#bulkDeleteButton"),
  bulkClear: document.querySelector("#bulkClearButton"),
  exportExcel: document.querySelector("#exportExcelButton"),
  printLog: document.querySelector("#printLogButton"),
  savedViewSelect: document.querySelector("#savedViewSelect"),
  saveView: document.querySelector("#saveViewButton"),
  deleteView: document.querySelector("#deleteViewButton"),
  columnToggle: document.querySelector("#columnToggle"),
  colorCodingSelect: document.querySelector("#colorCodingSelect"),
  columnMenu: document.querySelector("#columnMenu"),
  columnsDialog: document.querySelector("#columnsDialog"),
  columnsDialogClose: document.querySelector("#columnsDialogClose"),
  columnsDialogDone: document.querySelector("#columnsDialogDone"),
  showAllColumns: document.querySelector("#showAllColumns"),
  resetColumnLayout: document.querySelector("#resetColumnLayout"),
  projectDashboard: document.querySelector("#projectDashboard"),
  kpiGrid: document.querySelector("#kpiGrid"),
  attentionCount: document.querySelector("#attentionCount"),
  attentionList: document.querySelector("#attentionList"),
  statusBars: document.querySelector("#statusBars"),
  providerBars: document.querySelector("#providerBars"),
  upcomingList: document.querySelector("#upcomingList"),
  logHead: document.querySelector("#logHead"),
  logBody: document.querySelector("#logBody"),
  tableShell: document.querySelector(".table-shell"),
  tableScrollTop: document.querySelector("#tableScrollTop"),
  tableScrollTopInner: document.querySelector("#tableScrollTopInner"),
  logPagination: document.querySelector("#logPagination"),
  logPageSummary: document.querySelector("#logPageSummary"),
  logPageSize: document.querySelector("#logPageSize"),
  logPreviousPage: document.querySelector("#logPreviousPage"),
  logPageNumber: document.querySelector("#logPageNumber"),
  logNextPage: document.querySelector("#logNextPage"),
  procurementBoard: document.querySelector("#procurementBoard"),
  projectDocumentForm: document.querySelector("#projectDocumentForm"),
  projectDocumentType: document.querySelector("#projectDocumentType"),
  projectDocumentTitle: document.querySelector("#projectDocumentTitle"),
  projectDocumentFile: document.querySelector("#projectDocumentFile"),
  projectDocumentStatus: document.querySelector("#projectDocumentStatus"),
  projectDocumentCount: document.querySelector("#projectDocumentCount"),
  projectDocumentList: document.querySelector("#projectDocumentList"),
  specificationSectionDialog: document.querySelector("#specificationSectionDialog"),
  specificationSectionDialogTitle: document.querySelector("#specificationSectionDialogTitle"),
  specificationSectionForm: document.querySelector("#specificationSectionForm"),
  specificationSectionDialogClose: document.querySelector("#specificationSectionDialogClose"),
  specificationSectionCancel: document.querySelector("#specificationSectionCancel"),
  specificationSectionNumber: document.querySelector("#specificationSectionNumber"),
  specificationSectionTitle: document.querySelector("#specificationSectionTitle"),
  specificationSectionStartPage: document.querySelector("#specificationSectionStartPage"),
  specificationSectionEndPage: document.querySelector("#specificationSectionEndPage"),
  specificationSectionEditStatus: document.querySelector("#specificationSectionEditStatus"),
  specificationPdfCanvas: document.querySelector("#specificationPdfCanvas"),
  specificationPdfPrevious: document.querySelector("#specificationPdfPrevious"),
  specificationPdfNext: document.querySelector("#specificationPdfNext"),
  specificationPdfPageLabel: document.querySelector("#specificationPdfPageLabel"),
  specificationSetStartPage: document.querySelector("#specificationSetStartPage"),
  specificationSetEndPage: document.querySelector("#specificationSetEndPage"),
  reportType: document.querySelector("#reportTypeSelect"),
  reportGroupControl: document.querySelector("#reportGroupControl"),
  reportGroup: document.querySelector("#reportGroupSelect"),
  reportProject: document.querySelector("#reportProjectSelect"),
  reportProvider: document.querySelector("#reportProviderSelect"),
  reportProviderControl: document.querySelector("#reportProviderControl"),
  reportPricingDate: document.querySelector("#reportPricingDate"),
  providerReportSummary: document.querySelector("#providerReportSummary"),
  providerReportHead: document.querySelector("#providerReportHead"),
  providerReportBody: document.querySelector("#providerReportBody"),
  printProviderReport: document.querySelector("#printProviderReportButton"),
  exportProviderReport: document.querySelector("#exportProviderReportButton"),
  pricingRequestWorkspace: document.querySelector("#pricingRequestWorkspace"),
  buyoutGroupForm: document.querySelector("#buyoutGroupForm"),
  buyoutGroupInput: document.querySelector("#buyoutGroupInput"),
  buyoutGroupList: document.querySelector("#buyoutGroupList"),
  buyoutGroupCount: document.querySelector("#buyoutGroupCount"),
  purchasingPoSummaryCount: document.querySelector("#purchasingPoSummaryCount"),
  purchasingPoSummaryList: document.querySelector("#purchasingPoSummaryList"),
  purchasingPoSummaryDetail: document.querySelector("#purchasingPoSummaryDetail"),
  pricingReportSummary: document.querySelector("#pricingReportSummary"),
  pricingReportHead: document.querySelector("#pricingReportHead"),
  pricingReportBody: document.querySelector("#pricingReportBody"),
  printPricingRequest: document.querySelector("#printPricingRequestButton"),
  pricingRequestSelect: document.querySelector("#pricingRequestSelect"),
  savePricingRequest: document.querySelector("#savePricingRequestButton"),
  addPricingItems: document.querySelector("#addPricingItemsButton"),
  pricingVendorSelect: document.querySelector("#pricingVendorSelect"),
  pricingVendorInput: document.querySelector("#pricingVendorInput"),
  pricingVendorOptions: document.querySelector("#pricingVendorOptions"),
  addPricingVendor: document.querySelector("#addPricingVendorButton"),
  purchasingSupplierList: document.querySelector("#purchasingSupplierList"),
  pricingAwardModeAuto: document.querySelector("#pricingAwardModeAuto"),
  pricingAwardModeManual: document.querySelector("#pricingAwardModeManual"),
  purchasingAddItemSelect: document.querySelector("#purchasingAddItemSelect"),
  purchasingAddItemButton: document.querySelector("#purchasingAddItemButton"),
  pricingAwardAllVendor: document.querySelector("#pricingAwardAllVendor"),
  pricingAwardAll: document.querySelector("#pricingAwardAllButton"),
  pricingAwardSelectedVendor: document.querySelector("#pricingAwardSelectedVendor"),
  pricingAwardSelected: document.querySelector("#pricingAwardSelectedButton"),
  pricingSelectedAwardCount: document.querySelector("#pricingSelectedAwardCount"),
  pricingAwardVendorButtons: document.querySelector("#pricingAwardVendorButtons"),
  pricingAwardAllVendorButtons: document.querySelector("#pricingAwardAllVendorButtons"),
  pricingAwardSummary: document.querySelector("#pricingAwardSummary"),
  applyPricingAwards: document.querySelector("#applyPricingAwardsButton"),
  pricingSaveStatus: document.querySelector("#pricingSaveStatus"),
  pricingPoNumber: document.querySelector("#pricingPoNumber"),
  issuePricingPo: document.querySelector("#issuePricingPoButton"),
  createPricingChangeOrder: document.querySelector("#createPricingChangeOrderButton"),
  printPricingPoDetail: document.querySelector("#printPricingPoDetailButton"),
  pricingPoStatus: document.querySelector("#pricingPoStatus"),
  pricingPoHistory: document.querySelector("#pricingPoHistory"),
  purchasingProgress: document.querySelector("#purchasingProgress"),
  poIssueDialog: document.querySelector("#poIssueDialog"),
  poIssueForm: document.querySelector("#poIssueForm"),
  poIssueContext: document.querySelector("#poIssueContext"),
  poIssueNumber: document.querySelector("#poIssueNumber"),
  poIssueDate: document.querySelector("#poIssueDate"),
  poIssueBody: document.querySelector("#poIssueBody"),
  poIssueTotal: document.querySelector("#poIssueTotal"),
  poIssueStatus: document.querySelector("#poIssueStatus"),
  poIssueSubmit: document.querySelector("#poIssueSubmit"),
  poIssueClose: document.querySelector("#poIssueClose"),
  poIssueCancel: document.querySelector("#poIssueCancel"),
  takeoffProject: document.querySelector("#takeoffProjectSelect"),
  takeoffProvider: document.querySelector("#takeoffProviderSelect"),
  takeoffFile: document.querySelector("#takeoffFileInput"),
  takeoffDropZone: document.querySelector("#takeoffDropZone"),
  takeoffFileName: document.querySelector("#takeoffFileName"),
  takeoffSummary: document.querySelector("#takeoffSummary"),
  takeoffHead: document.querySelector("#takeoffHead"),
  takeoffBody: document.querySelector("#takeoffBody"),
  takeoffAddRow: document.querySelector("#takeoffAddRowButton"),
  takeoffExport: document.querySelector("#takeoffExportButton"),
  takeoffImport: document.querySelector("#takeoffImportButton"),
  takeoffClear: document.querySelector("#takeoffClearButton"),
  takeoffCategoryOptions: document.querySelector("#takeoffCategoryOptions"),
  developmentNoteForm: document.querySelector("#developmentNoteForm"),
  developmentNoteInput: document.querySelector("#developmentNoteInput"),
  developmentNoteInitials: document.querySelector("#developmentNoteInitials"),
  developmentNotesList: document.querySelector("#developmentNotesList"),
  developmentNotesCount: document.querySelector("#developmentNotesCount"),
  projectForm: document.querySelector("#projectForm"),
  projectInput: document.querySelector("#projectInput"),
  projectList: document.querySelector("#projectList"),
  projectCount: document.querySelector("#projectCount"),
  supplierForm: document.querySelector("#supplierForm"),
  supplierInput: document.querySelector("#supplierInput"),
  supplierList: document.querySelector("#supplierList"),
  supplierCount: document.querySelector("#supplierCount"),
  userInitialsInput: document.querySelector("#userInitialsInput"),
  statusAdminForm: document.querySelector("#statusAdminForm"),
  statusAdminInput: document.querySelector("#statusAdminInput"),
  statusAdminList: document.querySelector("#statusAdminList"),
  statusAdminCount: document.querySelector("#statusAdminCount"),
  categoryForm: document.querySelector("#categoryForm"),
  categoryInput: document.querySelector("#categoryInput"),
  categoryList: document.querySelector("#categoryList"),
  categoryCount: document.querySelector("#categoryCount"),
  userAccessPanel: document.querySelector("#userAccessPanel"),
  userAccessList: document.querySelector("#userAccessList"),
  userAccessCount: document.querySelector("#userAccessCount"),
  backupPanel: document.querySelector("#backupPanel"),
  backupList: document.querySelector("#backupList"),
  backupCount: document.querySelector("#backupCount"),
  templateUploadForm: document.querySelector("#templateUploadForm"),
  templateName: document.querySelector("#templateNameInput"),
  templateFile: document.querySelector("#templateFileInput"),
  templateList: document.querySelector("#templateList"),
  templateCount: document.querySelector("#templateCount"),
  documentProject: document.querySelector("#documentProjectSelect"),
  projectTemplate: document.querySelector("#projectTemplateSelect"),
  submittalNumberingMethod: document.querySelector("#submittalNumberingMethod"),
  projectTemplateForm: document.querySelector("#projectTemplateForm"),
  submittalContractor: document.querySelector("#submittalContractor"),
  submittalContractorProject: document.querySelector("#submittalContractorProject"),
  submittalProjectLocation: document.querySelector("#submittalProjectLocation"),
  submittalEngineer: document.querySelector("#submittalEngineer"),
  submittalEngineerProject: document.querySelector("#submittalEngineerProject"),
  submittalEngineerAttention: document.querySelector("#submittalEngineerAttention"),
  submittalEngineerAddress: document.querySelector("#submittalEngineerAddress"),
  distributionContactForm: document.querySelector("#distributionContactForm"),
  distributionContactName: document.querySelector("#distributionContactName"),
  distributionContactTeam: document.querySelector("#distributionContactTeam"),
  distributionContactCompany: document.querySelector("#distributionContactCompany"),
  distributionContactEmail: document.querySelector("#distributionContactEmail"),
  distributionContactPhone: document.querySelector("#distributionContactPhone"),
  distributionContactRecipientType: document.querySelector("#distributionContactRecipientType"),
  distributionContactSubmit: document.querySelector("#distributionContactSubmit"),
  distributionContactCancel: document.querySelector("#distributionContactCancel"),
  distributionContactList: document.querySelector("#distributionContactList"),
  distributionContactCount: document.querySelector("#distributionContactCount"),
  submittalLogCount: document.querySelector("#submittalLogCount"),
  submittalLogHead: document.querySelector("#submittalLogHead"),
  submittalLogBody: document.querySelector("#submittalLogBody"),
  submittalDialog: document.querySelector("#submittalDialog"),
  submittalForm: document.querySelector("#submittalForm"),
  submittalDialogSummary: document.querySelector("#submittalDialogSummary"),
  submittalSelectedItems: document.querySelector("#submittalSelectedItems"),
  submittalTemplateName: document.querySelector("#submittalTemplateName"),
  submittalDialogNumberingMethod: document.querySelector("#submittalDialogNumberingMethod"),
  submittalNumber: document.querySelector("#submittalNumber"),
  submittalRevision: document.querySelector("#submittalRevision"),
  submittalSpec: document.querySelector("#submittalSpec"),
  submittalProvider: document.querySelector("#submittalProvider"),
  submittalManufacturer: document.querySelector("#submittalManufacturer"),
  submittalDescription: document.querySelector("#submittalDescription"),
  submittalIntendedUse: document.querySelector("#submittalIntendedUse"),
  submittalDeviationType: document.querySelector("#submittalDeviationType"),
  submittalDeviations: document.querySelector("#submittalDeviations"),
  submittalContractorBy: document.querySelector("#submittalContractorBy"),
  submittalSubmitterTitle: document.querySelector("#submittalSubmitterTitle"),
  submittalContractorDate: document.querySelector("#submittalContractorDate"),
  submittalManufacturerBy: document.querySelector("#submittalManufacturerBy"),
  submittalManufacturerDate: document.querySelector("#submittalManufacturerDate"),
  submittalProductFiles: document.querySelector("#submittalProductFiles"),
  submittalAttachmentList: document.querySelector("#submittalAttachmentList"),
  submittalAttachmentCount: document.querySelector("#submittalAttachmentCount"),
  submittalRecipients: document.querySelector("#submittalRecipients"),
  submittalCc: document.querySelector("#submittalCc"),
  submittalEmailSubject: document.querySelector("#submittalEmailSubject"),
  submittalEmailBody: document.querySelector("#submittalEmailBody"),
  submittalStatusMessage: document.querySelector("#submittalStatusMessage"),
  submittalCancel: document.querySelector("#submittalCancel"),
  submittalClose: document.querySelector("#submittalDialogClose"),
  submittalDownload: document.querySelector("#submittalDownload"),
  submittalPrepareEmail: document.querySelector("#submittalPrepareEmail"),
  submittalMarkSent: document.querySelector("#submittalMarkSent"),
  downloadTemplate: document.querySelector("#downloadTemplateButton"),
  importProject: document.querySelector("#importProjectSelect"),
  importMode: document.querySelector("#importMode"),
  importFile: document.querySelector("#importFileInput"),
  importDropZone: document.querySelector("#importDropZone"),
  importFileName: document.querySelector("#importFileName"),
  importLog: document.querySelector("#importLogButton"),
  importStatus: document.querySelector("#importStatus"),
  specTocProject: document.querySelector("#specTocProjectSelect"),
  specTocFile: document.querySelector("#specTocFileInput"),
  specTocDropZone: document.querySelector("#specTocDropZone"),
  specTocFileName: document.querySelector("#specTocFileName"),
  specTocStatus: document.querySelector("#specTocStatus"),
  specTocReviewBody: document.querySelector("#specTocReviewBody"),
  specTocImport: document.querySelector("#specTocImportButton"),
  specTocClear: document.querySelector("#specTocClearButton"),
  specTocCategoryOptions: document.querySelector("#specTocCategoryOptions"),
  helpContent: document.querySelector("#helpContent"),
  printHelp: document.querySelector("#printHelpButton"),
  deliveryDialog: document.querySelector("#deliveryDialog"),
  deliveryForm: document.querySelector("#deliveryForm"),
  deliveryDialogTitle: document.querySelector("#deliveryDialogTitle"),
  deliveryDialogItem: document.querySelector("#deliveryDialogItem"),
  deliveryDialogClose: document.querySelector("#deliveryDialogClose"),
  deliveryCancel: document.querySelector("#deliveryCancelButton"),
  deliveryDate: document.querySelector("#deliveryDateInput"),
  deliveryTicket: document.querySelector("#deliveryTicketInput"),
  deliveryQty: document.querySelector("#deliveryQtyInput"),
  deliveryUnits: document.querySelector("#deliveryUnitsInput"),
  deliveryUnitPricePo: document.querySelector("#deliveryUnitPricePoInput"),
  deliveryUnitPriceInvoice: document.querySelector("#deliveryUnitPriceInvoiceInput"),
  deliveryOriginalPo: document.querySelector("#deliveryOriginalPoInput"),
  deliveryOwnerPco: document.querySelector("#deliveryOwnerPcoInput"),
  deliveryOwnerPcoNumberField: document.querySelector("#deliveryOwnerPcoNumberField"),
  deliveryOwnerPcoNumber: document.querySelector("#deliveryOwnerPcoNumberInput"),
  deliveryNotes: document.querySelector("#deliveryNotesInput"),
  bulkNoteDialog: document.querySelector("#bulkNoteDialog"),
  bulkNoteForm: document.querySelector("#bulkNoteForm"),
  bulkNoteDialogCount: document.querySelector("#bulkNoteDialogCount"),
  bulkNoteInitials: document.querySelector("#bulkNoteInitials"),
  bulkNoteText: document.querySelector("#bulkNoteText"),
  bulkNoteCancel: document.querySelector("#bulkNoteCancel"),
  bulkNoteClose: document.querySelector("#bulkNoteDialogClose"),
  itemDetailsDialog: document.querySelector("#itemDetailsDialog"),
  itemDetailsTitle: document.querySelector("#itemDetailsTitle"),
  itemDetailsSubtitle: document.querySelector("#itemDetailsSubtitle"),
  itemDetailsContent: document.querySelector("#itemDetailsContent"),
  itemDetailsClose: document.querySelector("#itemDetailsClose"),
  pricingChangeOrderDialog: document.querySelector("#pricingChangeOrderDialog"),
  pricingChangeOrderForm: document.querySelector("#pricingChangeOrderForm"),
  pricingChangeOrderContext: document.querySelector("#pricingChangeOrderContext"),
  pricingChangeOrderNumber: document.querySelector("#pricingChangeOrderNumber"),
  pricingChangeOrderDate: document.querySelector("#pricingChangeOrderDate"),
  pricingChangeOrderNote: document.querySelector("#pricingChangeOrderNote"),
  pricingChangeOrderBody: document.querySelector("#pricingChangeOrderBody"),
  pricingChangeOrderClose: document.querySelector("#pricingChangeOrderClose"),
  pricingChangeOrderCancel: document.querySelector("#pricingChangeOrderCancel"),
};

function clean(value) {
  return value === null || value === undefined ? "" : String(value).trim();
}

function normalizeKey(value) {
  return clean(value).replace(/\s+/g, " ").toUpperCase();
}

function excelDate(value) {
  if (value === null || value === undefined || value === "") return null;
  if (typeof value === "string" && Number.isNaN(Number(value))) return value;
  const serial = Number(value);
  if (!Number.isFinite(serial) || serial <= 0) return clean(value);
  const utcDays = Math.floor(serial - 25569);
  const date = new Date(utcDays * 86400 * 1000);
  return date.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
}

function numeric(value) {
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
}

function rowKey(row) {
  return String(row._rowNumber || row[FIELD.tag] || state.rows.indexOf(row));
}

function hasMeaningfulValue(value) {
  return value !== undefined && value !== null && String(value).trim() !== "";
}

function mergeObjectsPreservingValues(current = {}, existing = {}) {
  const merged = { ...existing, ...current };
  Object.keys(existing).forEach((field) => {
    if (!hasMeaningfulValue(current[field]) && hasMeaningfulValue(existing[field])) {
      merged[field] = existing[field];
    }
  });
  return merged;
}

function deliveryKey(delivery, index) {
  return clean(delivery?.id) || [
    clean(delivery?.deliveryDate),
    clean(delivery?.ticketNumber),
    clean(delivery?.qtyDelivered),
    index,
  ].join("|");
}

function mergeDeliveries(currentDeliveries = [], existingDeliveries = []) {
  const currentKeys = new Set(currentDeliveries.map(deliveryKey));
  const existingByKey = new Map(existingDeliveries.map((delivery, index) => [deliveryKey(delivery, index), delivery]));
  const merged = currentDeliveries.map((delivery, index) => {
    const existing = existingByKey.get(deliveryKey(delivery, index));
    return existing ? mergeObjectsPreservingValues(delivery, existing) : delivery;
  });
  existingDeliveries.forEach((delivery, index) => {
    if (!currentKeys.has(deliveryKey(delivery, index))) merged.push(delivery);
  });
  return merged;
}

function submittalFiles(value) {
  return Array.isArray(value) ? value : [];
}

function fileAttachmentKey(file, index) {
  return clean(file?.path) || clean(file?.url) || `${clean(file?.name)}|${index}`;
}

function mergeSubmittalFiles(currentFiles = [], existingFiles = []) {
  const existingByKey = new Map(submittalFiles(existingFiles).map((file, index) => [fileAttachmentKey(file, index), file]));
  const currentKeys = new Set(submittalFiles(currentFiles).map(fileAttachmentKey));
  const merged = submittalFiles(currentFiles).map((file, index) => {
    const existing = existingByKey.get(fileAttachmentKey(file, index));
    return existing ? mergeObjectsPreservingValues(file, existing) : file;
  });
  submittalFiles(existingFiles).forEach((file, index) => {
    if (!currentKeys.has(fileAttachmentKey(file, index))) merged.push(file);
  });
  return merged;
}

function mergeRowsPreservingMissingFields(currentRows = [], existingRows = [], deletedKeys = new Set()) {
  const existingByKey = new Map(existingRows.map((row) => [rowKey(row), row]));
  const currentKeys = new Set(currentRows.map(rowKey));
  const mergedRows = currentRows.map((row) => {
    const existing = existingByKey.get(rowKey(row));
    if (!existing) return row;
    const merged = mergeObjectsPreservingValues(row, existing);
    const currentFieldTimes = row._fieldUpdatedAt || {};
    const existingFieldTimes = existing._fieldUpdatedAt || {};
    const trackedFields = new Set([...Object.keys(currentFieldTimes), ...Object.keys(existingFieldTimes)]);
    trackedFields.forEach((field) => {
      const currentTime = clean(currentFieldTimes[field]);
      const existingTime = clean(existingFieldTimes[field]);
      merged[field] = existingTime > currentTime ? existing[field] : row[field];
    });
    merged._fieldUpdatedAt = { ...existingFieldTimes, ...currentFieldTimes };
    Object.entries(existingFieldTimes).forEach(([field, timestamp]) => {
      if (clean(timestamp) > clean(currentFieldTimes[field])) merged._fieldUpdatedAt[field] = timestamp;
    });
    PRESERVE_NONBLANK_FIELDS.forEach((field) => {
      if (!currentFieldTimes[field] && !hasMeaningfulValue(row[field]) && hasMeaningfulValue(existing[field])) {
        merged[field] = existing[field];
      }
    });
    if (Array.isArray(row._deliveries) || Array.isArray(existing._deliveries)) {
      merged._deliveries = mergeDeliveries(row._deliveries || [], existing._deliveries || []);
    }
    if (Array.isArray(row[FIELD.submittalFiles]) || Array.isArray(existing[FIELD.submittalFiles])) {
      merged[FIELD.submittalFiles] = mergeSubmittalFiles(row[FIELD.submittalFiles], existing[FIELD.submittalFiles]);
    }
    return merged;
  });
  existingRows.forEach((row) => {
    const key = rowKey(row);
    if (!currentKeys.has(key) && !deletedKeys.has(key)) mergedRows.push(row);
  });
  return mergedRows;
}

function projectNameFromId(projectId) {
  return clean(projectId)
    .split("-")
    .filter(Boolean)
    .map((part) => part.length <= 3 ? part.toUpperCase() : part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ") || "Recovered Project";
}

function normalizeProject(project) {
  const id = clean(project?.id);
  if (!id) return null;
  return {
    id,
    name: clean(project?.name) || projectNameFromId(id),
    archived: Boolean(project?.archived),
    baseline: Boolean(project?.baseline || id === "hampton-wwtp-phase-ii"),
    submittalTemplateId: clean(project?.submittalTemplateId),
    submittalSettings: {
      contractor: clean(project?.submittalSettings?.contractor),
      contractorProjectNo: clean(project?.submittalSettings?.contractorProjectNo),
      projectLocation: clean(project?.submittalSettings?.projectLocation),
      engineer: clean(project?.submittalSettings?.engineer),
      engineerProjectNo: clean(project?.submittalSettings?.engineerProjectNo),
      engineerAttention: clean(project?.submittalSettings?.engineerAttention),
      engineerAddress: clean(project?.submittalSettings?.engineerAddress),
      numberingMethod: project?.submittalSettings?.numberingMethod === "specification" ? "specification" : "general",
      distributionList: Array.isArray(project?.submittalSettings?.distributionList)
        ? project.submittalSettings.distributionList.map((contact) => ({
          id: clean(contact?.id) || storageRecordId("contact"),
          name: clean(contact?.name),
          team: clean(contact?.team) || "Other",
          company: clean(contact?.company),
          email: clean(contact?.email),
          phone: clean(contact?.phone),
          recipientType: contact?.recipientType === "cc" ? "cc" : "to",
        })).filter((contact) => contact.name || contact.email || contact.phone)
        : [],
    },
  };
}

function mergeRecordsById(current = [], existing = []) {
  const records = new Map();
  [...existing, ...current].filter((item) => clean(item?.id)).forEach((item) => {
    const previous = records.get(item.id);
    if (previous?.deletedAt && !item.deletedAt) return;
    if (item.deletedAt && !previous?.deletedAt) {
      records.set(item.id, item);
      return;
    }
    const itemTime = Date.parse(item.updatedAt || item.sentAt || item.createdAt || 0) || 0;
    const previousTime = Date.parse(previous?.updatedAt || previous?.sentAt || previous?.createdAt || 0) || 0;
    if (!previous || itemTime >= previousTime) records.set(item.id, item);
  });
  return [...records.values()];
}

function projectsWithStoredRows(projects = [], rowsByProject = {}) {
  const projectMap = new Map();
  projects.map(normalizeProject).filter(Boolean).forEach((project) => {
    projectMap.set(project.id, project);
  });
  if (!projectMap.size) {
    defaultProjects().forEach((project) => projectMap.set(project.id, project));
  }
  Object.keys(rowsByProject || {}).forEach((projectId) => {
    if (!projectMap.has(projectId)) {
      projectMap.set(projectId, {
        id: projectId,
        name: projectNameFromId(projectId),
        archived: false,
        baseline: projectId === "hampton-wwtp-phase-ii",
      });
    }
  });
  return [...projectMap.values()];
}

function mergeProjectsPreservingExisting(currentProjects = [], existingProjects = [], rowsByProject = {}) {
  const projectMap = new Map();
  existingProjects.map(normalizeProject).filter(Boolean).forEach((project) => {
    projectMap.set(project.id, project);
  });
  currentProjects.map(normalizeProject).filter(Boolean).forEach((project) => {
    projectMap.set(project.id, {
      ...(projectMap.get(project.id) || {}),
      ...project,
    });
  });
  return projectsWithStoredRows([...projectMap.values()], rowsByProject);
}

function mergeSharedState(currentState, existingState = {}) {
  const existingRowsByProject = existingState.rowsByProject || {};
  const currentDeleted = currentState.deletedRowsByProject || {};
  const existingDeleted = existingState.deletedRowsByProject || {};
  const deletedRowsByProject = { ...existingDeleted };
  Object.entries(currentDeleted).forEach(([projectId, keys]) => {
    deletedRowsByProject[projectId] = [...new Set([...(existingDeleted[projectId] || []), ...(keys || [])])];
  });
  const mergedRowsByProject = {};
  Object.entries(currentState.rowsByProject || {}).forEach(([projectId, rows]) => {
    mergedRowsByProject[projectId] = mergeRowsPreservingMissingFields(
      rows,
      existingRowsByProject[projectId] || [],
      new Set(deletedRowsByProject[projectId] || []),
    );
  });
  Object.entries(existingRowsByProject).forEach(([projectId, rows]) => {
    if (!mergedRowsByProject[projectId]) {
      const deletedKeys = new Set(deletedRowsByProject[projectId] || []);
      mergedRowsByProject[projectId] = rows.filter((row) => !deletedKeys.has(rowKey(row)));
    }
  });
  const deletedDocumentTemplateIds = [...new Set([
    ...(existingState.deletedDocumentTemplateIds || []),
    ...(currentState.deletedDocumentTemplateIds || []),
  ])];
  return {
    ...existingState,
    ...currentState,
    projects: mergeProjectsPreservingExisting(currentState.projects, existingState.projects, mergedRowsByProject),
    rowsByProject: mergedRowsByProject,
    deletedRowsByProject,
    adminLists: {
      ...(existingState.adminLists || {}),
      ...(currentState.adminLists || {}),
      categories: uniqueSorted([
        ...(existingState.adminLists?.categories || []),
        ...(currentState.adminLists?.categories || []),
      ]),
    },
    supplierAliases: {
      ...(existingState.supplierAliases || {}),
      ...(currentState.supplierAliases || {}),
    },
    categoryAliases: {
      ...(existingState.categoryAliases || {}),
      ...(currentState.categoryAliases || {}),
    },
    documentTemplates: mergeRecordsById(currentState.documentTemplates, existingState.documentTemplates)
      .filter((template) => !deletedDocumentTemplateIds.includes(template.id)),
    projectDocuments: mergeRecordsById(currentState.projectDocuments, existingState.projectDocuments)
      .sort((a, b) => clean(b.updatedAt || b.createdAt).localeCompare(clean(a.updatedAt || a.createdAt))),
    deletedDocumentTemplateIds,
    submittals: mergeRecordsById(currentState.submittals, existingState.submittals)
      .sort((a, b) => clean(b.createdAt).localeCompare(clean(a.createdAt))),
    pricingRequests: mergeRecordsById(currentState.pricingRequests, existingState.pricingRequests)
      .sort((a, b) => clean(b.updatedAt || b.createdAt).localeCompare(clean(a.updatedAt || a.createdAt))),
    activityLog: [...new Map([
      ...(currentState.activityLog || []),
      ...(existingState.activityLog || []),
    ].map((entry) => [entry.id, entry])).values()]
      .sort((a, b) => clean(b.createdAt).localeCompare(clean(a.createdAt)))
      .slice(0, 10000),
  };
}

function stripSharedBackups(sharedState = {}) {
  const { backupSnapshots, ...withoutBackups } = sharedState || {};
  return withoutBackups;
}

function supplierSetFromSharedState(sharedState = {}) {
  const suppliers = new Set();
  Object.values(sharedState.rowsByProject || {}).forEach((rows) => {
    (rows || []).forEach((row) => {
      const supplier = clean(row?.[FIELD.provider]);
      if (supplier) suppliers.add(supplier);
    });
  });
  return suppliers;
}

function backfillBuyoutGroupAssignments(sharedState = {}) {
  const groupsByProject = new Map();
  (sharedState.pricingRequests || []).forEach((group) => {
    if (group.deletedAt) return;
    if (!groupsByProject.has(group.projectId)) groupsByProject.set(group.projectId, []);
    groupsByProject.get(group.projectId).push(group);
  });
  Object.entries(sharedState.rowsByProject || {}).forEach(([projectId, rows]) => {
    const memberships = new Map();
    (groupsByProject.get(projectId) || []).forEach((group) => {
      (group.rowKeys || []).forEach((key) => {
        if (!memberships.has(String(key))) memberships.set(String(key), new Set());
        memberships.get(String(key)).add(group.name);
      });
    });
    (rows || []).forEach((row, index) => {
      if (clean(row?.[FIELD.buyoutGroup])) return;
      const key = String(row?._rowNumber || row?.[FIELD.tag] || index);
      const names = [...(memberships.get(key) || [])];
      if (names.length === 1) row[FIELD.buyoutGroup] = names[0];
    });
  });
}

function normalizeSharedStateForSave(sharedState = {}) {
  const cleaned = stripSharedBackups(sharedState);
  backfillBuyoutGroupAssignments(cleaned);
  cleaned.projects = projectsWithStoredRows(
    Array.isArray(cleaned.projects) ? cleaned.projects : [],
    cleaned.rowsByProject || {},
  );
  const aliases = cleaned.supplierAliases || {};
  Object.values(cleaned.rowsByProject || {}).forEach((rows) => {
    (rows || []).forEach((row) => {
      const renamed = supplierAliasFor(row?.[FIELD.provider], aliases);
      if (renamed) row[FIELD.provider] = renamed;
    });
  });
  cleaned.supplierAliases = aliases;
  const categoryAliases = cleaned.categoryAliases || {};
  Object.values(cleaned.rowsByProject || {}).forEach((rows) => {
    (rows || []).forEach((row) => {
      const renamed = categoryAliasFor(row?.[FIELD.category], categoryAliases);
      if (renamed) row[FIELD.category] = renamed;
    });
  });
  cleaned.categoryAliases = categoryAliases;
  const protectedSuppliers = supplierSetFromSharedState(cleaned);
  const listedSuppliers = (cleaned.adminLists?.suppliers || [])
    .map((supplier) => supplierAliasFor(supplier, aliases) || supplier);
  cleaned.adminLists = {
    ...(cleaned.adminLists || {}),
    suppliers: cleanSupplierList([...listedSuppliers, ...protectedSuppliers], protectedSuppliers),
    statuses: uniqueSorted(cleaned.adminLists?.statuses || []),
    categories: uniqueSorted((cleaned.adminLists?.categories?.length
      ? cleaned.adminLists.categories
      : keeneBaselineCategories(cleaned))
      .map((category) => categoryAliasFor(category, categoryAliases) || category)),
  };
  return cleaned;
}

function isAddedRow(row) {
  return rowKey(row).startsWith("new-");
}

function projectRowsKey(projectId = state.activeProjectId) {
  return `${PROJECT_ROWS_PREFIX}${projectId}`;
}

function defaultProjects() {
  return [{
    id: "hampton-wwtp-phase-ii",
    name: "Hampton WWTP Upgrade Phase II",
    archived: false,
    baseline: true,
  }];
}

function setSyncStatus(message, mode = "local") {
  if (!els.syncStatus) return;
  els.syncStatus.textContent = message;
  els.syncStatus.dataset.mode = mode;
  updateSharedEditingControls();
}

function withTimeout(promise, milliseconds, message) {
  let timeoutId;
  const timeout = new Promise((_, reject) => {
    timeoutId = setTimeout(() => reject(new Error(message)), milliseconds);
  });
  return Promise.race([Promise.resolve(promise), timeout]).finally(() => clearTimeout(timeoutId));
}

function canEditSharedData() {
  return Boolean(state.supabaseClient && state.cloudReady && ["admin", "editor"].includes(state.currentRole));
}

function sharedEditingDisabledMessage() {
  if (state.currentUser && state.currentRole === "viewer") {
    return "Your account has View Only access. Ask an administrator to change your role before editing.";
  }
  return "Editing is disabled because the shared Supabase database is not connected. Refresh after Supabase is healthy, then try again.";
}

function actorLabel() {
  return clean(state.currentUser?.email) || clean(state.userInitials).toUpperCase() || "User";
}

function valuesMatch(first, second) {
  return JSON.stringify(first ?? null) === JSON.stringify(second ?? null);
}

function recordActivity(row, field, previousValue, nextValue, action = "updated", projectId = state.activeProjectId) {
  if (valuesMatch(previousValue, nextValue)) return;
  state.activityLog.unshift({
    id: `activity-${Date.now()}-${Math.floor(Math.random() * 1000000)}`,
    projectId,
    rowKey: rowKey(row),
    field,
    action,
    previousValue,
    nextValue,
    actor: actorLabel(),
    initials: clean(state.userInitials).toUpperCase(),
    createdAt: new Date().toISOString(),
  });
  state.activityLog = state.activityLog.slice(0, 10000);
}

function formattedSavedTime(date = new Date()) {
  return date.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });
}

function requireSharedEditing() {
  if (canEditSharedData()) return true;
  alert(sharedEditingDisabledMessage());
  return false;
}

function requireAdminEditing(action = "make this change") {
  if (!requireSharedEditing()) return false;
  if (state.currentRole === "admin") return true;
  alert(`Only an Admin user can ${action}.`);
  return false;
}

function updateSharedEditingControls() {
  const disabled = !canEditSharedData();
  document.body.classList.toggle("is-shared-readonly", disabled);

  [
    els.addItem,
    els.bulkEditToggle,
    els.bulkEditValue,
    els.bulkApply,
    els.bulkClear,
    els.importLog,
    els.projectInput,
    els.supplierInput,
    els.statusAdminInput,
    els.categoryInput,
    els.importFile,
    els.importMode,
    els.specTocFile,
    els.projectDocumentType,
    els.projectDocumentTitle,
    els.projectDocumentFile,
    els.developmentNoteInput,
    els.developmentNoteInitials,
    els.userInitialsInput,
    els.deliveryDate,
    els.deliveryTicket,
    els.deliveryQty,
    els.deliveryUnits,
    els.deliveryUnitPricePo,
    els.deliveryUnitPriceInvoice,
    els.deliveryOriginalPo,
    els.deliveryOwnerPco,
    els.deliveryOwnerPcoNumber,
    els.deliveryNotes,
    els.bulkNoteInitials,
    els.bulkNoteText,
    els.submittalNumber,
    els.submittalDialogNumberingMethod,
    els.submittalRevision,
    els.submittalSpec,
    els.submittalProvider,
    els.submittalManufacturer,
    els.submittalDescription,
    els.submittalIntendedUse,
    els.submittalDeviationType,
    els.submittalDeviations,
    els.submittalContractorBy,
    els.submittalSubmitterTitle,
    els.submittalContractorDate,
    els.submittalManufacturerBy,
    els.submittalManufacturerDate,
    els.submittalProductFiles,
    els.submittalRecipients,
    els.submittalCc,
    els.submittalEmailSubject,
    els.submittalEmailBody,
  ].filter(Boolean).forEach((control) => {
    control.disabled = disabled;
  });

  [
    els.projectForm?.querySelector("button"),
    els.supplierForm?.querySelector("button"),
    els.statusAdminForm?.querySelector("button"),
    els.categoryForm?.querySelector("button"),
    els.developmentNoteForm?.querySelector("button[type='submit']"),
    els.deliveryForm?.querySelector("button[type='submit']"),
    els.bulkNoteForm?.querySelector("button[type='submit']"),
    els.submittalForm?.querySelector("button[type='submit']"),
    els.projectDocumentForm?.querySelector("button[type='submit']"),
  ].filter(Boolean).forEach((button) => {
    button.disabled = disabled;
  });

  [els.categoryInput, els.categoryForm?.querySelector("button")].filter(Boolean).forEach((control) => {
    control.disabled = disabled || state.currentRole !== "admin";
  });
  if (els.bulkAddNote) els.bulkAddNote.disabled = disabled || state.selectedBulkRows.size === 0;
  if (els.createSubmittal) els.createSubmittal.disabled = disabled || state.selectedBulkRows.size === 0;
  [els.templateName, els.templateFile, els.templateUploadForm?.querySelector("button"), els.projectTemplate, els.submittalNumberingMethod,
    els.submittalContractor, els.submittalContractorProject, els.submittalEngineer, els.submittalEngineerProject,
    els.submittalProjectLocation, els.submittalEngineerAttention, els.submittalEngineerAddress,
    els.projectTemplateForm?.querySelector("button"), els.distributionContactName, els.distributionContactTeam,
    els.distributionContactCompany, els.distributionContactEmail, els.distributionContactPhone,
    els.distributionContactRecipientType, els.distributionContactSubmit, els.distributionContactCancel].filter(Boolean).forEach((control) => {
    control.disabled = disabled || state.currentRole !== "admin";
  });

  document.querySelectorAll(
    "[data-edit-column], [data-provider-row], [data-category-row], [data-status-row], [data-checkbox-row], [data-bulk-row], [data-bulk-select-visible], #bulkColumnList input, [data-attach-submittal-row], [data-remove-submittal-file-row], [data-add-delivery-row], [data-edit-delivery-row], [data-remove-delivery-row], [data-add-note-row], [data-edit-note-row], [data-insert-row], [data-remove-row], [data-remove-list], [data-rename-status], [data-rename-supplier], [data-rename-category], [data-archive-project], [data-restore-project], [data-edit-distribution-contact], [data-remove-distribution-contact]",
  ).forEach((control) => {
    if (control.matches("[data-edit-column]")) {
      control.contentEditable = disabled ? "false" : "true";
      control.tabIndex = disabled ? -1 : 0;
      control.setAttribute("aria-readonly", disabled ? "true" : "false");
    } else if (control.matches("[data-rename-supplier], [data-rename-category], [data-edit-distribution-contact], [data-remove-distribution-contact]")) {
      control.disabled = disabled || state.currentRole !== "admin";
    } else {
      control.disabled = disabled;
    }
  });
}

function projectRowsFromStorage(projectId) {
  const savedRows = localStorage.getItem(projectRowsKey(projectId));
  if (savedRows) {
    try {
      return JSON.parse(savedRows);
    } catch {
      localStorage.removeItem(projectRowsKey(projectId));
    }
  }
  return null;
}

function collectSharedState() {
  state.rowsByProject[state.activeProjectId] = state.rows;
  state.deletedRowsByProject[state.activeProjectId] = [...state.deletedRowKeys];
  state.projects.forEach((project) => {
    if (!state.rowsByProject[project.id]) {
      state.rowsByProject[project.id] = projectRowsFromStorage(project.id)
        || (project.baseline ? state.baseRows.map((row) => ({ ...row })) : []);
    }
  });
  return {
    projects: state.projects,
    rowsByProject: state.rowsByProject,
    deletedRowsByProject: state.deletedRowsByProject,
    adminLists: state.adminLists,
    supplierAliases: state.supplierAliases,
    categoryAliases: state.categoryAliases,
    documentTemplates: state.documentTemplates,
    projectDocuments: state.projectDocuments,
    deletedDocumentTemplateIds: state.deletedDocumentTemplateIds,
    submittals: state.submittals,
    pricingRequests: state.pricingRequests,
    developmentNotes: state.developmentNotes,
    activityLog: state.activityLog,
    updatedAt: new Date().toISOString(),
  };
}

function restorePendingSharedSave() {
  const pending = safeJsonParse(localStorage.getItem(PENDING_SAVE_PREF_KEY), null);
  if (!pending) return false;
  const remoteState = {
    projects: state.projects,
    rowsByProject: state.rowsByProject,
    deletedRowsByProject: state.deletedRowsByProject,
    adminLists: state.adminLists,
    supplierAliases: state.supplierAliases,
    categoryAliases: state.categoryAliases,
    documentTemplates: state.documentTemplates,
    projectDocuments: state.projectDocuments,
    deletedDocumentTemplateIds: state.deletedDocumentTemplateIds,
    submittals: state.submittals,
    pricingRequests: state.pricingRequests,
    developmentNotes: state.developmentNotes,
    activityLog: state.activityLog,
  };
  const merged = normalizeSharedStateForSave(mergeSharedState(pending, remoteState));
  state.projects = merged.projects || state.projects;
  state.rowsByProject = merged.rowsByProject || state.rowsByProject;
  state.deletedRowsByProject = merged.deletedRowsByProject || state.deletedRowsByProject;
  state.adminLists = merged.adminLists || state.adminLists;
  state.supplierAliases = merged.supplierAliases || state.supplierAliases;
  state.categoryAliases = merged.categoryAliases || state.categoryAliases;
  state.documentTemplates = merged.documentTemplates || state.documentTemplates;
  state.projectDocuments = merged.projectDocuments || state.projectDocuments;
  state.deletedDocumentTemplateIds = merged.deletedDocumentTemplateIds || state.deletedDocumentTemplateIds;
  state.submittals = merged.submittals || state.submittals;
  state.pricingRequests = merged.pricingRequests || state.pricingRequests;
  state.developmentNotes = merged.developmentNotes || state.developmentNotes;
  state.activityLog = merged.activityLog || state.activityLog;
  state.savePending = true;
  return true;
}

function initializeSupabase() {
  const config = window.EQUIPMENT_TRACKING_SUPABASE || {};
  if (!config.url || !config.anonKey || !window.supabase?.createClient) {
    throw new Error("Sign-in is unavailable. Check the Supabase connection and try again.");
  }
  state.supabaseClient = window.supabase.createClient(config.url, config.anonKey);
  setSyncStatus("Connecting to Supabase...", "pending");
}

function showAuthGate(message = "") {
  els.authGate.hidden = false;
  els.appShell.hidden = true;
  els.authMessage.textContent = message;
}

function hideAuthGate() {
  els.authGate.hidden = true;
  els.appShell.hidden = false;
}

function takeRecoveryLink() {
  // Capture the callback before Supabase can consume the fragment or restore a different session.
  const params = new URLSearchParams(location.search);
  for (const [key, value] of new URLSearchParams(location.hash.slice(1))) params.set(key, value);
  const type = params.get("type");
  if (type && type !== "recovery") return null;
  if (!type && !["error", "error_code", "error_description", "access_token", "refresh_token", "code"]
    .some((key) => params.has(key))) return null;
  history.replaceState(null, "", location.pathname);
  return params;
}

function passwordRecoveryRedirectUrl() {
  const base = ["localhost", "127.0.0.1"].includes(location.hostname)
    ? `${location.origin}${location.pathname}`
    : PRODUCTION_APP_URL;
  return `${base}?type=recovery`;
}

function showAuthStep(step, message = "") {
  for (const panel of [els.authForm, els.recoveryLinkPanel, els.passwordResetForm]) {
    panel.hidden = panel !== step;
  }
  if (step !== els.passwordResetForm) {
    state.recoveryUserId = null;
    els.passwordResetForm.reset();
    els.passwordResetAccount.textContent = "";
  }
  showAuthGate(message);
}

function showRecoveryProblem(message = "This reset link is invalid, expired, or already used. Request a new link below.") {
  showAuthStep(els.recoveryLinkPanel);
  els.recoveryLinkStatus.textContent = message;
  els.verifyRecoveryLink.hidden = true;
  els.requestNewLink.hidden = false;
  els.recoveryBack.disabled = false;
}

async function verifyRecoveryLink(params) {
  showAuthStep(els.recoveryLinkPanel);
  els.recoveryLinkStatus.textContent = "Verifying password reset link...";
  els.verifyRecoveryLink.hidden = true;
  els.requestNewLink.hidden = true;
  els.recoveryBack.disabled = true;
  const auth = state.supabaseClient.auth;
  try {
    let verification;
    if (params.get("token_hash") && params.get("type") === "recovery") {
      verification = auth.verifyOtp({ type: "recovery", token_hash: params.get("token_hash") });
    } else if (params.get("code")) {
      const flowId = params.get("sb_flow_id");
      verification = auth.exchangeCodeForSession(params.get("code"), flowId ? { flowId } : undefined);
    } else if (params.get("access_token") && params.get("refresh_token")) {
      verification = auth.setSession({
        access_token: params.get("access_token"),
        refresh_token: params.get("refresh_token"),
      });
    } else {
      return showRecoveryProblem("This reset link is incomplete. Request a new link below.");
    }
    const { data, error } = await withTimeout(verification, 15000, "Verification timed out");
    if (error || !data?.session?.user?.id) return showRecoveryProblem();
    if (params.has("code") && !params.has("type") && data.redirectType !== "recovery") {
      // A normal sign-in code must not open the password editor.
      location.reload();
      return;
    }
    const user = data.session.user;
    state.recoveryUserId = user.id;
    els.passwordResetAccount.textContent = user.email || "";
    els.passwordResetMessage.textContent = "";
    showAuthStep(els.passwordResetForm);
    els.newPassword.focus();
  } catch {
    showRecoveryProblem("We couldn't verify this link. Check your connection and request a new link.");
  }
}

async function startPasswordRecovery(params) {
  if (params.has("error") || params.has("error_code") || params.has("error_description")) {
    return showRecoveryProblem();
  }
  if (params.get("token_hash")) {
    // An email preview must not redeem a one-time token on page load.
    showAuthStep(els.recoveryLinkPanel);
    els.recoveryLinkStatus.textContent = "Continue to verify your email and set a new password.";
    els.verifyRecoveryLink.hidden = false;
    els.verifyRecoveryLink.onclick = () => {
      els.verifyRecoveryLink.onclick = null;
      verifyRecoveryLink(params);
    };
    return;
  }
  await verifyRecoveryLink(params);
}

async function sendPasswordReset(email, button, status) {
  if (!email.reportValidity() || button.disabled) return;
  button.disabled = true;
  status.textContent = "Sending password reset email...";
  try {
    const { error } = await state.supabaseClient.auth.resetPasswordForEmail(clean(email.value), {
      redirectTo: passwordRecoveryRedirectUrl(),
    });
    if (error) {
      status.textContent = error.status === 429 || error.code === "over_email_send_rate_limit"
        ? "Too many reset requests. Wait before trying again, or open the latest email you received."
        : error.message;
      return;
    }
    status.textContent = "Check your email and open only the newest reset link to set your password.";
    if (email === els.recoveryEmail) els.requestNewLink.hidden = true;
  } catch {
    status.textContent = "Could not send the reset email. Check your connection and try again.";
  } finally {
    button.disabled = false;
  }
}

async function loadCurrentUserRole() {
  if (!state.currentUser || !state.supabaseClient) return;
  const { data, error } = await withTimeout(state.supabaseClient
    .from("equipment_material_user_roles")
    .select("role")
    .eq("user_id", state.currentUser.id)
    .maybeSingle(), 15000, "Supabase user access lookup timed out.");
  if (error) throw error;
  state.currentRole = clean(data?.role).toLowerCase() || "viewer";
  els.currentUserLabel.textContent = `${state.currentUser.email} · ${state.currentRole}`;
}

async function initializeAuthenticatedUser() {
  if (!state.supabaseClient) return false;
  const { data, error } = await withTimeout(state.supabaseClient.auth.getSession(), 15000, "Supabase sign-in session lookup timed out.");
  if (error) throw error;
  state.currentUser = data.session?.user || null;
  if (!state.currentUser) {
    showAuthGate();
    return false;
  }
  try {
    await loadCurrentUserRole();
  } catch (roleError) {
    console.error(roleError);
    showAuthGate("User access setup is not complete. Run the updated Supabase SQL, then refresh.");
    return false;
  }
  hideAuthGate();
  return true;
}

function bindAuthentication() {
  els.authForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    els.authMessage.textContent = "Signing in...";
    const { error } = await state.supabaseClient.auth.signInWithPassword({
      email: clean(els.authEmail.value),
      password: els.authPassword.value,
    });
    if (error) {
      els.authMessage.textContent = error.message;
      return;
    }
    location.reload();
  });
  els.forgotPassword.addEventListener("click", () => {
    sendPasswordReset(els.authEmail, els.forgotPassword, els.authMessage);
  });
  els.requestNewLink.addEventListener("submit", (event) => {
    event.preventDefault();
    sendPasswordReset(els.recoveryEmail, els.requestNewLink.querySelector("button"), els.recoveryLinkStatus);
  });
  els.recoveryBack.addEventListener("click", () => {
    els.verifyRecoveryLink.onclick = null;
    showAuthStep(els.authForm);
    els.authEmail.focus();
  });
  els.createAccount.addEventListener("click", async () => {
    if (!els.authEmail.checkValidity() || !els.authPassword.checkValidity()) {
      els.authForm.reportValidity();
      return;
    }
    els.authMessage.textContent = "Creating account...";
    const { data, error } = await state.supabaseClient.auth.signUp({
      email: clean(els.authEmail.value),
      password: els.authPassword.value,
      options: { emailRedirectTo: `${location.origin}${location.pathname}` },
    });
    if (error) {
      els.authMessage.textContent = error.message;
      return;
    }
    els.authMessage.textContent = data.session
      ? "Account created. Loading the app..."
      : "Account created. Check your email to confirm it, then sign in.";
    if (data.session) location.reload();
  });
  els.signOut.addEventListener("click", async () => {
    await state.supabaseClient.auth.signOut();
    location.reload();
  });
  const submit = els.passwordResetForm.querySelector('button[type="submit"]');
  els.passwordResetForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (submit.disabled || !state.recoveryUserId) return;
    if (els.newPassword.value !== els.confirmNewPassword.value) {
      els.passwordResetMessage.textContent = "The passwords do not match.";
      els.confirmNewPassword.focus();
      return;
    }
    submit.disabled = true;
    els.passwordResetCancel.disabled = true;
    els.passwordResetMessage.textContent = "Updating password...";
    try {
      const auth = state.supabaseClient.auth;
      const { data, error: sessionError } = await auth.getSession();
      if (sessionError || data?.session?.user?.id !== state.recoveryUserId) {
        return showRecoveryProblem("Your reset session has changed or expired. Request a new link.");
      }
      const { error } = await auth.updateUser({ password: els.newPassword.value });
      if (error) {
        if ([401, 403].includes(error.status) || error.name === "AuthSessionMissingError") return showRecoveryProblem();
        els.passwordResetMessage.textContent = error.message;
        return;
      }
      state.recoveryUserId = null;
      els.passwordResetForm.reset();
      els.passwordResetMessage.textContent = "Password updated. Loading the app...";
      setTimeout(() => location.reload(), 700);
    } catch {
      els.passwordResetMessage.textContent = "Could not confirm the update. Check your connection and try again.";
    } finally {
      if (state.recoveryUserId) {
        submit.disabled = false;
        els.passwordResetCancel.disabled = false;
      }
    }
  });
  els.passwordResetCancel.addEventListener("click", async () => {
    if (!state.recoveryUserId || submit.disabled) return;
    submit.disabled = true;
    els.passwordResetCancel.disabled = true;
    try {
      const auth = state.supabaseClient.auth;
      const { data, error } = await auth.getSession();
      if (error) throw error;
      if (data?.session?.user?.id === state.recoveryUserId) {
        const { error: signOutError } = await auth.signOut({ scope: "local" });
        if (signOutError) throw signOutError;
      }
      showAuthStep(els.authForm, "Password reset canceled.");
    } catch {
      els.passwordResetMessage.textContent = "Could not close this reset session. Check your connection and try again.";
      submit.disabled = false;
      els.passwordResetCancel.disabled = false;
    }
  });
}

async function loadSharedState() {
  if (!state.supabaseClient) return false;
  try {
    const { data, error } = await withTimeout(state.supabaseClient
      .from("equipment_material_app_state")
      .select("data, updated_at")
      .eq("id", "main")
      .maybeSingle(), 30000, "The shared database read timed out. No data was changed.");
    if (error) throw error;

    if (data?.data) {
      const shared = normalizeSharedStateForSave(data.data);
      state.projects = Array.isArray(shared.projects) && shared.projects.length ? shared.projects : state.projects;
      state.rowsByProject = shared.rowsByProject || {};
      state.deletedRowsByProject = shared.deletedRowsByProject || {};
      Object.entries(state.deletedRowsByProject).forEach(([projectId, keys]) => {
        const deletedKeys = new Set(keys || []);
        state.rowsByProject[projectId] = (state.rowsByProject[projectId] || []).filter((row) => !deletedKeys.has(rowKey(row)));
      });
      state.adminLists = shared.adminLists || state.adminLists;
      state.supplierAliases = shared.supplierAliases || {};
      state.categoryAliases = shared.categoryAliases || {};
      state.documentTemplates = Array.isArray(shared.documentTemplates) ? shared.documentTemplates : [];
      state.projectDocuments = Array.isArray(shared.projectDocuments) ? shared.projectDocuments : [];
      state.deletedDocumentTemplateIds = Array.isArray(shared.deletedDocumentTemplateIds) ? shared.deletedDocumentTemplateIds : [];
      state.submittals = Array.isArray(shared.submittals) ? shared.submittals : [];
      state.pricingRequests = Array.isArray(shared.pricingRequests) ? shared.pricingRequests : [];
      state.developmentNotes = Array.isArray(shared.developmentNotes) ? shared.developmentNotes : [];
      state.activityLog = Array.isArray(shared.activityLog) ? shared.activityLog : [];
      state.cloudUpdatedAt = data.updated_at || null;
      state.adminListsLoadedFromCloud = Boolean(shared.adminLists);
      state.cloudReady = true;
      if (restorePendingSharedSave() && ["admin", "editor"].includes(state.currentRole)) {
        setSyncStatus("Recovering unsaved changes...", "pending");
        setTimeout(saveSharedState, 0);
      } else {
        setSyncStatus("Shared database connected", "cloud");
      }
    } else {
      state.rowsByProject = {
        [defaultProjects()[0].id]: state.baseRows.map((row) => ({ ...row })),
      };
      await saveSharedState();
      state.cloudReady = true;
      setSyncStatus("Shared database initialized", "cloud");
    }
    return true;
  } catch (error) {
    console.error(error);
    setSyncStatus("Local mode - Supabase connection failed", "local");
    state.supabaseClient = null;
    state.cloudReady = false;
    return false;
  }
}

async function maybeMigrateLocalStorageToSupabase() {
  const params = new URLSearchParams(location.search);
  if (params.get("migrateLocalToSupabase") !== "1") return false;
  if (!state.supabaseClient) {
    setSyncStatus("Migration failed - Supabase not configured", "local");
    return false;
  }

  try {
    setSyncStatus("Migrating local data to shared database...", "pending");
    const localState = collectLocalStorageSharedState();
    const { error } = await state.supabaseClient
      .from("equipment_material_app_state")
      .upsert({ id: "main", data: localState });
    if (error) throw error;
    state.projects = localState.projects;
    state.rowsByProject = localState.rowsByProject;
    state.deletedRowsByProject = localState.deletedRowsByProject || {};
    state.adminLists = localState.adminLists;
    state.supplierAliases = localState.supplierAliases || {};
    state.categoryAliases = localState.categoryAliases || {};
    state.documentTemplates = localState.documentTemplates || [];
    state.projectDocuments = localState.projectDocuments || [];
    state.deletedDocumentTemplateIds = localState.deletedDocumentTemplateIds || [];
    state.submittals = localState.submittals || [];
    state.pricingRequests = localState.pricingRequests || [];
    state.developmentNotes = localState.developmentNotes || [];
    state.adminListsLoadedFromCloud = true;
    state.cloudReady = true;
    setSyncStatus("Local data migrated to shared database", "cloud");
    history.replaceState(null, "", `${location.pathname}${location.hash || "#dashboard"}`);
    return true;
  } catch (error) {
    console.error(error);
    setSyncStatus("Migration failed - see console", "local");
    return false;
  }
}

function queueSharedSave() {
  if (!canEditSharedData()) return;
  state.savePending = true;
  setSyncStatus("Saving...", "pending");
  clearTimeout(state.pendingSaveTimer);
  state.pendingSaveTimer = setTimeout(() => {
    localStorage.setItem(PENDING_SAVE_PREF_KEY, JSON.stringify(normalizeSharedStateForSave(collectSharedState())));
  }, 50);
  clearTimeout(state.cloudSaveTimer);
  state.cloudSaveTimer = setTimeout(() => {
    saveSharedState();
  }, 500);
}

async function saveSharedState() {
  if (!state.supabaseClient) return;
  try {
    clearTimeout(state.pendingSaveTimer);
    state.pendingSaveTimer = null;
    const currentState = normalizeSharedStateForSave(collectSharedState());
    const { data: existingData, error: readError } = await state.supabaseClient
      .from("equipment_material_app_state")
      .select("data, updated_at")
      .eq("id", "main")
      .maybeSingle();
    if (readError) throw readError;
    const existingState = existingData?.data ? normalizeSharedStateForSave(existingData.data) : null;
    if (existingData?.data) await ensureDailyBackup(existingData.data);
    const mergedState = normalizeSharedStateForSave(
      existingState ? mergeSharedState(currentState, existingState) : currentState,
    );
    let savedRecord;
    let error;
    if (existingData) {
      let request = state.supabaseClient
        .from("equipment_material_app_state")
        .update({ data: mergedState })
        .eq("id", "main");
      if (existingData.updated_at) request = request.eq("updated_at", existingData.updated_at);
      ({ data: savedRecord, error } = await request.select("updated_at").maybeSingle());
    } else {
      ({ data: savedRecord, error } = await state.supabaseClient
        .from("equipment_material_app_state")
        .insert({ id: "main", data: mergedState })
        .select("updated_at")
        .single());
    }
    if (error) throw error;
    if (!savedRecord) {
      setSyncStatus("Another user saved changes. Merging updates...", "pending");
      clearTimeout(state.cloudRetryTimer);
      state.cloudRetryTimer = setTimeout(saveSharedState, 400);
      return;
    }
    state.projects = mergedState.projects || state.projects;
    state.rowsByProject = mergedState.rowsByProject || state.rowsByProject;
    state.deletedRowsByProject = mergedState.deletedRowsByProject || state.deletedRowsByProject;
    state.documentTemplates = mergedState.documentTemplates || state.documentTemplates;
    state.projectDocuments = mergedState.projectDocuments || state.projectDocuments;
    state.deletedDocumentTemplateIds = mergedState.deletedDocumentTemplateIds || state.deletedDocumentTemplateIds;
    state.submittals = mergedState.submittals || state.submittals;
    state.pricingRequests = mergedState.pricingRequests || state.pricingRequests;
    state.activityLog = mergedState.activityLog || state.activityLog;
    state.cloudUpdatedAt = savedRecord.updated_at;
    state.savePending = false;
    localStorage.removeItem(PENDING_SAVE_PREF_KEY);
    setSyncStatus(`Saved ${formattedSavedTime()}`, "cloud");
  } catch (error) {
    console.error(error);
    const detail = clean(error?.message || error?.details || error?.code);
    state.savePending = true;
    setSyncStatus(detail ? `Save pending - ${detail}` : "Save pending - reconnecting", "local");
    clearTimeout(state.cloudRetryTimer);
    state.cloudRetryTimer = setTimeout(saveSharedState, 5000);
  }
}

async function ensureDailyBackup(sharedData) {
  if (!state.supabaseClient || !["admin", "editor"].includes(state.currentRole)) return;
  const today = new Date().toISOString().slice(0, 10);
  if (localStorage.getItem("equipmentMaterialLastBackupDate") === today) return;
  const { error } = await state.supabaseClient.from("equipment_material_backups").insert({
    backup_date: today,
    created_by: actorLabel(),
    data: sharedData,
  });
  if (error && error.code !== "23505") throw error;
  localStorage.setItem("equipmentMaterialLastBackupDate", today);
}

function saveProjects() {
  localStorage.setItem(PROJECTS_PREF_KEY, JSON.stringify(state.projects));
  queueSharedSave();
}

function loadProjects() {
  try {
    const saved = JSON.parse(localStorage.getItem(PROJECTS_PREF_KEY) || "[]");
    state.projects = saved.length ? saved : defaultProjects();
  } catch {
    state.projects = defaultProjects();
  }
  if (!state.projects.some((project) => project.id === "hampton-wwtp-phase-ii")) {
    state.projects.unshift(defaultProjects()[0]);
  }
  saveProjects();
}

function safeJsonParse(value, fallback) {
  try {
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
}

function legacyBaselineRowsFromStorage() {
  let rows = state.baseRows.map((row) => ({ ...row }));
  const added = safeJsonParse(localStorage.getItem(ADDED_ITEMS_PREF_KEY), []);
  if (Array.isArray(added) && added.length) rows = [...added, ...rows];

  const edits = safeJsonParse(localStorage.getItem(EDIT_PREF_KEY), {});
  rows.forEach((row) => {
    const rowEdits = edits[rowKey(row)];
    if (rowEdits) Object.assign(row, rowEdits);
  });

  const deleted = new Set(safeJsonParse(localStorage.getItem(DELETED_ITEMS_PREF_KEY), []));
  rows = rows.filter((row) => !deleted.has(rowKey(row)));

  const order = safeJsonParse(localStorage.getItem(ROW_ORDER_PREF_KEY), []);
  if (Array.isArray(order) && order.length) {
    const rowMap = new Map(rows.map((row) => [rowKey(row), row]));
    const orderedRows = order.map((key) => rowMap.get(key)).filter(Boolean);
    const orderedKeys = new Set(orderedRows.map(rowKey));
    rows = [...orderedRows, ...rows.filter((row) => !orderedKeys.has(rowKey(row)))];
  }

  return rows;
}

function collectLocalStorageSharedState() {
  const projects = safeJsonParse(localStorage.getItem(PROJECTS_PREF_KEY), defaultProjects());
  const normalizedProjects = Array.isArray(projects) && projects.length ? projects : defaultProjects();
  if (!normalizedProjects.some((project) => project.id === "hampton-wwtp-phase-ii")) {
    normalizedProjects.unshift(defaultProjects()[0]);
  }

  const rowsByProject = {};
  const deletedRowsByProject = {};
  normalizedProjects.forEach((project) => {
    const localRows = projectRowsFromStorage(project.id);
    deletedRowsByProject[project.id] = safeJsonParse(localStorage.getItem(DELETED_ITEMS_PREF_KEY), []);
    const isBaselineProject = project.baseline || project.id === "hampton-wwtp-phase-ii";
    rowsByProject[project.id] = localRows?.length
      ? localRows
      : (isBaselineProject ? legacyBaselineRowsFromStorage() : []);
    if (isBaselineProject && !rowsByProject[project.id].length) {
      rowsByProject[project.id] = state.baseRows.map((row) => ({ ...row }));
    }
  });

  let adminLists = safeJsonParse(localStorage.getItem(ADMIN_PREF_KEY), null);
  if (!adminLists) {
    const allRows = Object.values(rowsByProject).flat();
    adminLists = {
      suppliers: cleanSupplierList(allRows.map((row) => row[FIELD.provider])),
      statuses: uniqueSorted(allRows.map((row) => row[FIELD.status])),
    };
  }

  return {
    projects: normalizedProjects,
    rowsByProject,
    deletedRowsByProject,
    adminLists,
    supplierAliases: {},
    categoryAliases: {},
    documentTemplates: [],
    projectDocuments: [],
    deletedDocumentTemplateIds: [],
    submittals: [],
    developmentNotes: safeJsonParse(localStorage.getItem(DEVELOPMENT_NOTES_PREF_KEY), []),
    updatedAt: new Date().toISOString(),
    migratedFromLocalStorage: true,
  };
}

function activeProject() {
  return state.projects.find((project) => project.id === state.activeProjectId) || state.projects[0];
}

function saveCurrentProjectRows() {
  state.rowsByProject[state.activeProjectId] = state.rows;
  state.deletedRowsByProject[state.activeProjectId] = [...state.deletedRowKeys];
  localStorage.setItem(projectRowsKey(), JSON.stringify(state.rows));
  queueSharedSave();
}

function loadRowsForProject(project) {
  if (state.rowsByProject[project.id]) {
    return state.rowsByProject[project.id].map((row) => ({ ...row }));
  }
  const savedRows = localStorage.getItem(projectRowsKey(project.id));
  if (savedRows) {
    try {
      return JSON.parse(savedRows);
    } catch {
      localStorage.removeItem(projectRowsKey(project.id));
    }
  }
  return project.baseline ? state.baseRows.map((row) => ({ ...row })) : [];
}

function resetLogControlsForProject() {
  els.search.value = "";
  els.status.value = "all";
  els.area.value = "all";
  els.provider.value = "all";
  els.timing.value = "all";
  state.logColumnFilters = {};
  state.logSort = { column: null, direction: "asc" };
  state.logPage = 1;
  saveLogControls();
}

function loadProject(projectId) {
  const nextProject = state.projects.find((project) => project.id === projectId) || state.projects[0];
  if (!nextProject) return;
  saveCurrentProjectRows();
  state.activeProjectId = nextProject.id;
  state.selectedBulkRows.clear();
  localStorage.setItem(ACTIVE_PROJECT_PREF_KEY, state.activeProjectId);
  state.deletedRowKeys = new Set(state.deletedRowsByProject[state.activeProjectId] || []);
  state.rows = loadRowsForProject(nextProject);
  state.rows = state.rows.filter((row) => !state.deletedRowKeys.has(rowKey(row)));
  syncMaterialPoNumbers();
  state.filtered = state.rows.filter(matchesFilters);
  loadAdminLists();
  resetLogControlsForProject();
  populateGlobalFilters();
  populateProjectSelect();
  renderColumnMenu();
  render();
}

function slugProjectName(name) {
  const base = clean(name).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "project";
  let id = base;
  let index = 2;
  while (state.projects.some((project) => project.id === id)) {
    id = `${base}-${index}`;
    index += 1;
  }
  return id;
}

function addProject(name) {
  if (!requireSharedEditing()) return;
  const projectName = clean(name);
  if (!projectName) return;
  saveCurrentProjectRows();
  const project = {
    id: slugProjectName(projectName),
    name: projectName,
    archived: false,
    baseline: false,
  };
  state.projects.push(project);
  saveProjects();
  localStorage.setItem(projectRowsKey(project.id), JSON.stringify([]));
  loadProject(project.id);
}

function archiveProject(projectId) {
  if (!requireSharedEditing()) return;
  const project = state.projects.find((item) => item.id === projectId);
  if (!project || project.archived) return;
  if (!confirm(`Archive ${project.name}?`)) return;
  project.archived = true;
  saveProjects();
  if (projectId === state.activeProjectId) {
    const nextProject = state.projects.find((item) => !item.archived) || project;
    loadProject(nextProject.id);
  } else {
    renderAdmin();
    populateProjectSelect();
  }
}

function restoreProject(projectId) {
  if (!requireSharedEditing()) return;
  const project = state.projects.find((item) => item.id === projectId);
  if (!project) return;
  project.archived = false;
  saveProjects();
  renderAdmin();
  populateProjectSelect();
}

function excelSerialFromDate(value) {
  const text = clean(value);
  if (!text) return "";
  const dashedUsDate = text.match(/^(\d{1,2})-(\d{1,2})-(\d{4})$/);
  if (dashedUsDate) {
    const [, monthText, dayText, yearText] = dashedUsDate;
    const month = Number(monthText);
    const day = Number(dayText);
    const year = Number(yearText);
    const utc = Date.UTC(year, month - 1, day);
    const parsed = new Date(utc);
    if (parsed.getUTCFullYear() === year && parsed.getUTCMonth() === month - 1 && parsed.getUTCDate() === day) {
      return Math.round(utc / 86400000 + 25569);
    }
  }
  const parsed = new Date(text);
  if (Number.isNaN(parsed.getTime())) return value;
  const utc = Date.UTC(parsed.getFullYear(), parsed.getMonth(), parsed.getDate());
  return Math.round(utc / 86400000 + 25569);
}

function todayExcelSerial() {
  const now = new Date();
  const todayUtc = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.round(todayUtc / 86400000 + 25569);
}

function addMonths(date, months) {
  const next = new Date(date);
  next.setMonth(next.getMonth() + months);
  return next;
}

function requiredDateRangeOptions() {
  return [
    ["", "All required dates"],
    ["overdue", "Items overdue"],
    ["next-30", "Required onsite within next 30 days"],
    ["next-6-months", "Required onsite within next 6 months"],
    ["30-90", "Required onsite from 30 to 90 days"],
    ["90-6-months", "Required onsite 90 days to 6 months"],
    ["6-months-plus", "Required onsite 6 months or later"],
  ];
}

function matchesRequiredDateRange(row, range) {
  if (!range) return true;
  const required = numeric(row[FIELD.required]);
  if (required === null) return false;

  const today = new Date();
  const todaySerial = todayExcelSerial();
  const sixMonthsSerial = excelSerialFromDate(addMonths(today, 6).toISOString().slice(0, 10));
  const daysOut = required - todaySerial;
  const delivered = Boolean(row[FIELD.delivered]);

  if (range === "overdue") return daysOut < 0 && !delivered;
  if (range === "next-30") return daysOut >= 0 && daysOut <= 30 && !delivered;
  if (range === "30-90") return daysOut > 30 && daysOut <= 90;
  if (range === "90-6-months") return daysOut > 90 && required < sixMonthsSerial;
  if (range === "next-6-months") return daysOut >= 0 && required <= sixMonthsSerial && !delivered;
  if (range === "6-months-plus") return required >= sixMonthsSerial;
  return true;
}

function editableValue(row, header) {
  return displayValue(row, header) || "";
}

function normalizeEditedValue(header, value) {
  const text = clean(value);
  if (!text) return [FIELD.isReleased, FIELD.critical, FIELD.delivered].includes(header) ? false : null;
  if ([FIELD.dateSubmitted, FIELD.submittalReturnExpected, FIELD.submittalReturnActual, FIELD.scheduledRelease, FIELD.released, FIELD.delivery, FIELD.required].includes(header)) {
    return excelSerialFromDate(text);
  }
  if (header === FIELD.lead) {
    const parsedLead = leadTimeDays(text);
    return parsedLead === null ? text : parsedLead;
  }
  if ([FIELD.quantity, FIELD.unitPricePo, FIELD.submittalReviewExpected, FIELD.submittalReviewActual, FIELD.remaining].includes(header)) {
    const valueNumber = Number(text.replace(/[$,]/g, ""));
    return Number.isFinite(valueNumber) ? valueNumber : text;
  }
  if ([FIELD.isReleased, FIELD.critical, FIELD.delivered].includes(header)) return Boolean(value);
  return text;
}

function leadTimeDays(value) {
  const text = clean(value);
  if (!text) return null;
  const numbers = [...text.matchAll(/\d+(?:\.\d+)?/g)].map((match) => Number(match[0]));
  if (!numbers.length) return null;
  const highValue = Math.max(...numbers);
  const normalized = normalizeKey(text);
  if (normalized.includes("WEEK")) return Math.round(highValue * 7);
  if (normalized.includes("MONTH")) return Math.round(highValue * 30);
  return Math.round(highValue);
}

function rowDeliveries(row) {
  if (!Array.isArray(row._deliveries)) row._deliveries = [];
  return row._deliveries;
}

function quantityDelivered(row) {
  return rowDeliveries(row).reduce((total, delivery) => {
    const quantity = numeric(delivery.qtyDelivered);
    return total + (quantity === null ? 0 : quantity);
  }, 0);
}

function syncDeliveredFromDeliveryQuantity(row) {
  const requiredQuantity = numeric(row[FIELD.quantity]);
  if (requiredQuantity === null || requiredQuantity <= 0) return;
  row[FIELD.delivered] = quantityDelivered(row) >= requiredQuantity;
}

function formattedDeliveryDate(delivery) {
  return excelDate(delivery.deliveryDate) || clean(delivery.deliveryDate);
}

function formattedDeliveryMoney(value) {
  const amount = numeric(value);
  if (amount === null) return clean(value);
  return amount.toLocaleString(undefined, {
    style: "currency",
    currency: "USD",
  });
}

function moneyValue(value) {
  const amount = numeric(value);
  return amount === null ? 0 : amount;
}

function formattedMoney(value) {
  return moneyValue(value).toLocaleString(undefined, {
    style: "currency",
    currency: "USD",
  });
}

function reportLineAmount(quantity, unitPrice) {
  const qty = numeric(quantity);
  const price = numeric(unitPrice);
  if (qty === null || price === null) return 0;
  return qty * price;
}

function fileSizeLabel(bytes) {
  const size = Number(bytes);
  if (!Number.isFinite(size) || size <= 0) return "";
  if (size < 1024) return `${size} B`;
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`;
  return `${(size / 1024 / 1024).toFixed(1)} MB`;
}

function submittalFileUrl(file) {
  if (clean(file?.url)) return clean(file.url);
  return "";
}

async function openSubmittalFile(file) {
  const path = clean(file?.path);
  if (!path || !state.supabaseClient) return;
  const { data, error } = await state.supabaseClient.storage
    .from(SUBMITTAL_FILE_BUCKET)
    .createSignedUrl(path, 300);
  if (error || !data?.signedUrl) {
    alert(`The file could not be opened: ${error?.message || "signed link unavailable"}`);
    return;
  }
  window.open(data.signedUrl, "_blank", "noopener");
}

function calculatedExpectedDelivery(row) {
  const lead = numeric(row[FIELD.lead]);
  if (lead === null) return null;
  const released = numeric(row[FIELD.released]);
  if (row[FIELD.isReleased] && released !== null) return released + lead;
  const scheduledRelease = numeric(row[FIELD.scheduledRelease]);
  if (scheduledRelease === null) return null;
  return scheduledRelease + lead;
}

function calculatedSubmittalReturnExpected(row) {
  const submitted = numeric(row[FIELD.dateSubmitted]);
  const duration = numeric(row[FIELD.submittalReviewExpected]);
  if (submitted === null || duration === null) return null;
  return submitted + duration;
}

function applyExpectedDeliveryCalculation(row, savedEdits = null, force = false) {
  const calculated = calculatedExpectedDelivery(row);
  if (calculated === null) return false;
  if (!force && clean(row[FIELD.delivery])) return false;
  row[FIELD.delivery] = calculated;
  if (savedEdits) savedEdits[FIELD.delivery] = calculated;
  return true;
}

function applySubmittalReturnCalculation(row, savedEdits = null, force = false) {
  const calculated = calculatedSubmittalReturnExpected(row);
  if (calculated === null) return false;
  if (!force && clean(row[FIELD.submittalReturnExpected])) return false;
  row[FIELD.submittalReturnExpected] = calculated;
  if (savedEdits) savedEdits[FIELD.submittalReturnExpected] = calculated;
  return true;
}

function loadSavedEdits() {
  try {
    const saved = JSON.parse(localStorage.getItem(EDIT_PREF_KEY) || "{}");
    state.rows.forEach((row) => {
      const edits = saved[rowKey(row)];
      if (!edits) return;
      Object.entries(edits).forEach(([header, value]) => {
        row[header] = value;
      });
    });
  } catch {
    localStorage.removeItem(EDIT_PREF_KEY);
  }
}

function saveCellEdit(row, header, value) {
  if (!requireSharedEditing()) return;
  if (header === FIELD.buyoutGroup) {
    value = syncRowBuyoutGroup(row, value);
    if (value === undefined) return false;
  }
  const previousValue = row[header];
  let saved = {};
  try {
    saved = JSON.parse(localStorage.getItem(EDIT_PREF_KEY) || "{}");
  } catch {
    saved = {};
  }

  const key = rowKey(row);
  saved[key] = { ...(saved[key] || {}), [header]: value };
  row[header] = value;
  row._updatedAt = new Date().toISOString();
  row._updatedBy = actorLabel();
  row._fieldUpdatedAt = { ...(row._fieldUpdatedAt || {}), [header]: row._updatedAt };
  recordActivity(row, header, previousValue, value);
  if ([FIELD.scheduledRelease, FIELD.isReleased, FIELD.released, FIELD.lead].includes(header)) {
    applyExpectedDeliveryCalculation(row, saved[key], true);
  }
  if ([FIELD.dateSubmitted, FIELD.submittalReviewExpected].includes(header)) {
    applySubmittalReturnCalculation(row, saved[key], true);
  }
  if (header === FIELD.quantity) {
    syncDeliveredFromDeliveryQuantity(row);
    saved[key][FIELD.delivered] = row[FIELD.delivered];
  }
  localStorage.setItem(EDIT_PREF_KEY, JSON.stringify(saved));
  if (header === FIELD.provider) addAdminValue("suppliers", value, false);
  if (isAddedRow(row)) saveAddedItems();
  saveCurrentProjectRows();
  return true;
}

function populateProjectSelect() {
  const activeProjects = state.projects.filter((project) => !project.archived || project.id === state.activeProjectId);
  els.projectSelect.innerHTML = activeProjects.map((project) => (
    `<option value="${escapeHtml(project.id)}" ${project.id === state.activeProjectId ? "selected" : ""}>${escapeHtml(project.name)}${project.archived ? " (Archived)" : ""}</option>`
  )).join("");
  populateImportProjectSelect();
  if (els.workspaceProjectName) els.workspaceProjectName.textContent = activeProject()?.name || "Select a Project";
}

function renderProjectHub() {
  if (!els.projectHubGrid) return;
  const query = normalizeKey(els.projectHubSearch.value);
  const projects = state.projects
    .filter((project) => !project.archived && (!query || normalizeKey(project.name).includes(query)))
    .sort((a, b) => a.name.localeCompare(b.name));
  els.projectHubGrid.innerHTML = projects.map((project) => {
    const itemCount = (state.rowsByProject[project.id] || []).length;
    return `<article class="project-hub-card">
      <div><span>Active Project</span><h3>${escapeHtml(project.name)}</h3><p>${itemCount} material item${itemCount === 1 ? "" : "s"}</p></div>
      <button class="ghost-button primary-action" type="button" data-open-project-workspace="${escapeHtml(project.id)}">Open Project</button>
    </article>`;
  }).join("") || `<p class="empty">No active projects match your search.</p>`;
}

function showProjectHub() {
  saveActiveEditableCell();
  saveCurrentProjectRows();
  sessionStorage.removeItem(ACTIVE_WORKSPACE_SESSION_KEY);
  els.projectHub.hidden = false;
  renderProjectHub();
  setTimeout(() => els.projectHubSearch.focus(), 0);
}

function openProjectWorkspace(projectId) {
  const project = state.projects.find((item) => item.id === projectId && !item.archived);
  if (!project) return;
  if (project.id !== state.activeProjectId) loadProject(project.id);
  sessionStorage.setItem(ACTIVE_WORKSPACE_SESSION_KEY, project.id);
  els.projectHub.hidden = true;
  els.workspaceProjectName.textContent = project.name;
  setView("dashboard");
}

function populateImportProjectSelect() {
  if (!els.importProject) return;
  const project = activeProject();
  els.importProject.innerHTML = `<option value="${escapeHtml(project.id)}">${escapeHtml(project.name)}</option>`;
  els.importProject.value = project.id;
  els.importProject.disabled = true;
  if (els.specTocProject) {
    els.specTocProject.innerHTML = `<option value="${escapeHtml(project.id)}">${escapeHtml(project.name)}</option>`;
    els.specTocProject.value = project.id;
    els.specTocProject.disabled = true;
  }
}

function saveAddedItems() {
  localStorage.setItem(ADDED_ITEMS_PREF_KEY, JSON.stringify(state.rows.filter(isAddedRow)));
  saveCurrentProjectRows();
}

function saveRowOrder() {
  localStorage.setItem(ROW_ORDER_PREF_KEY, JSON.stringify(state.rows.map(rowKey)));
}

function loadAddedItems() {
  try {
    const added = JSON.parse(localStorage.getItem(ADDED_ITEMS_PREF_KEY) || "[]");
    state.rows = [...added, ...state.rows];
  } catch {
    localStorage.removeItem(ADDED_ITEMS_PREF_KEY);
  }
}

function applySavedRowOrder() {
  try {
    const order = JSON.parse(localStorage.getItem(ROW_ORDER_PREF_KEY) || "[]");
    if (!order.length) return;
    const rowMap = new Map(state.rows.map((row) => [rowKey(row), row]));
    const orderedRows = order.map((key) => rowMap.get(key)).filter(Boolean);
    const orderedKeys = new Set(orderedRows.map(rowKey));
    const remainingRows = state.rows.filter((row) => !orderedKeys.has(rowKey(row)));
    state.rows = [...orderedRows, ...remainingRows];
  } catch {
    localStorage.removeItem(ROW_ORDER_PREF_KEY);
  }
}

function loadDeletedItems() {
  try {
    state.deletedRowKeys = new Set(JSON.parse(localStorage.getItem(DELETED_ITEMS_PREF_KEY) || "[]"));
    state.rows = state.rows.filter((row) => !state.deletedRowKeys.has(rowKey(row)));
  } catch {
    state.deletedRowKeys = new Set();
    localStorage.removeItem(DELETED_ITEMS_PREF_KEY);
  }
}

function saveDeletedItems() {
  state.deletedRowsByProject[state.activeProjectId] = [...state.deletedRowKeys];
  localStorage.setItem(DELETED_ITEMS_PREF_KEY, JSON.stringify([...state.deletedRowKeys]));
  saveCurrentProjectRows();
}

function addItem() {
  if (!requireSharedEditing()) return;
  const row = { _rowNumber: `new-${Date.now()}` };
  allTableHeaders().forEach((header) => {
    row[header] = [FIELD.isReleased, FIELD.critical, FIELD.delivered].includes(header) ? false : null;
  });
  state.rows.unshift(row);
  recordActivity(row, "Item", null, "New item", "created");
  saveAddedItems();
  saveRowOrder();
  els.search.value = "";
  els.status.value = "all";
  els.area.value = "all";
  els.provider.value = "all";
  els.timing.value = "all";
  state.logColumnFilters = {};
  state.logSort = { column: null, direction: "asc" };
  saveLogControls();
  state.filtered = state.rows.filter(matchesFilters);
  setView("log");
}

function clearLogPlacementFilters() {
  els.search.value = "";
  els.status.value = "all";
  els.area.value = "all";
  els.provider.value = "all";
  els.timing.value = "all";
  state.logColumnFilters = {};
  state.logSort = { column: null, direction: "asc" };
  state.logPage = 1;
  saveLogControls();
}

function createBlankItem() {
  const row = { _rowNumber: `new-${Date.now()}-${Math.floor(Math.random() * 1000)}` };
  allTableHeaders().forEach((header) => {
    row[header] = [FIELD.isReleased, FIELD.critical, FIELD.delivered].includes(header) ? false : null;
  });
  return row;
}

function insertItemNearRow(targetRowKey, position) {
  if (!requireSharedEditing()) return;
  const targetIndex = state.rows.findIndex((row) => rowKey(row) === targetRowKey);
  const row = createBlankItem();
  const insertIndex = targetIndex === -1
    ? 0
    : targetIndex + (position === "below" ? 1 : 0);
  state.rows.splice(insertIndex, 0, row);
  recordActivity(row, "Item", null, "Inserted item", "created");
  saveAddedItems();
  saveRowOrder();
  clearLogPlacementFilters();
  state.filtered = state.rows.filter(matchesFilters);
  setView("log");
}

function removeItem(rowKeyValue) {
  if (!requireSharedEditing()) return;
  const row = state.rows.find((candidate) => rowKey(candidate) === rowKeyValue);
  const label = clean(row?.[FIELD.tag]) || clean(row?.[FIELD.item]) || "this item";
  if (!confirm(`Remove ${label} from the log?`)) return;
  recordActivity(row, "Item", label, null, "removed");
  state.deletedRowKeys.add(rowKeyValue);
  state.selectedBulkRows.delete(rowKeyValue);
  state.rows = state.rows.filter((candidate) => rowKey(candidate) !== rowKeyValue);
  saveDeletedItems();
  saveAddedItems();
  saveRowOrder();
  state.filtered = state.rows.filter(matchesFilters);
  renderLog();
}

function formatNoteTimestamp(date = new Date()) {
  return date.toLocaleString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function parseNotes(value) {
  const text = clean(value);
  if (!text) return [];
  try {
    const parsed = JSON.parse(text);
    if (Array.isArray(parsed)) return parsed.filter((note) => note && clean(note.text));
  } catch {
    return [{ timestamp: "", initials: "Source", text }];
  }
  return [{ timestamp: "", initials: "Source", text }];
}

function serializeNotes(notes) {
  return JSON.stringify(notes);
}

function notesForExport(value) {
  return parseNotes(value).map((note) => {
    const meta = [note.timestamp, note.initials].filter(Boolean).join(" - ");
    const editedMeta = [note.editedTimestamp, note.editedInitials].filter(Boolean).join(" - ");
    const editedText = editedMeta ? `\nEdited ${editedMeta}` : "";
    return `${meta ? `${meta}: ` : ""}${note.text}${editedText}`;
  }).join("\n");
}

function deliveriesForExport(row) {
  return rowDeliveries(row).map((delivery, index) => {
    const parts = [
      `Delivery ${index + 1}`,
      formattedDeliveryDate(delivery),
      clean(delivery.ticketNumber) ? `Ticket: ${delivery.ticketNumber}` : "",
      clean(delivery.qtyDelivered) ? `Qty: ${delivery.qtyDelivered}` : "",
      clean(delivery.units) ? `Units: ${delivery.units}` : "",
      clean(delivery.unitPricePo) ? `Unit Price - PO: ${formattedDeliveryMoney(delivery.unitPricePo)}` : "",
      clean(delivery.unitPriceInvoice) ? `Unit Price - Invoice: ${formattedDeliveryMoney(delivery.unitPriceInvoice)}` : "",
      clean(delivery.originalPoStatus) ? `Part of Original PO: ${delivery.originalPoStatus === "yes" ? "Yes" : "No"}` : "",
      clean(delivery.ownerPcoRequired) ? `Owner PCO Required: ${delivery.ownerPcoRequired === "yes" ? "Yes" : "No"}` : "",
      clean(delivery.ownerPcoNumber) ? `Owner PCO #: ${delivery.ownerPcoNumber}` : "",
      clean(delivery.notes) ? `Notes: ${delivery.notes}` : "",
    ].filter(Boolean);
    return parts.join(" | ");
  }).join("\n");
}

function xmlEscape(value) {
  return clean(value).replace(/[<>&'"]/g, (char) => ({
    "<": "&lt;",
    ">": "&gt;",
    "&": "&amp;",
    "'": "&apos;",
    '"': "&quot;",
  }[char]));
}

function exportValue(row, header) {
  if (header === FIELD.qtyDelivered) return quantityDelivered(row);
  if (header === FIELD.deliveries) return deliveriesForExport(row);
  if (header === FIELD.submittalFiles) {
    return submittalFiles(row[FIELD.submittalFiles])
      .map((file) => [clean(file.name), submittalFileUrl(file)].filter(Boolean).join(" - "))
      .join("\n");
  }
  if ([FIELD.isReleased, FIELD.critical, FIELD.delivered].includes(header)) return row[header] ? "Yes" : "No";
  if (header === FIELD.notes) return notesForExport(row[FIELD.notes]);
  if (header === FIELD.unitPricePo) return formattedDeliveryMoney(row[header]);
  if ([FIELD.dateSubmitted, FIELD.submittalReturnExpected, FIELD.submittalReturnActual, FIELD.scheduledRelease, FIELD.released, FIELD.delivery, FIELD.required].includes(header)) return excelDate(row[header]) || "";
  if (header === FIELD.system) return displayValue(row, header);
  return row[header] ?? "";
}

function safeFileName(value) {
  return clean(value).replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "").toLowerCase() || "material-log";
}

function buildExcelXml(title, worksheetRows) {
  const xmlRows = worksheetRows.map((row) => `
    <Row>
      ${row.map((value) => `<Cell><Data ss:Type="String">${xmlEscape(value)}</Data></Cell>`).join("")}
    </Row>
  `).join("");

  return `<?xml version="1.0"?>
<?mso-application progid="Excel.Sheet"?>
<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet"
  xmlns:o="urn:schemas-microsoft-com:office:office"
  xmlns:x="urn:schemas-microsoft-com:office:excel"
  xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">
  <DocumentProperties xmlns="urn:schemas-microsoft-com:office:office">
    <Title>${xmlEscape(title)}</Title>
    <Created>${new Date().toISOString()}</Created>
  </DocumentProperties>
  <Styles>
    <Style ss:ID="Default" ss:Name="Normal">
      <Alignment ss:Vertical="Top" ss:WrapText="1"/>
      <Font ss:FontName="Arial" ss:Size="10"/>
    </Style>
  </Styles>
  <Worksheet ss:Name="Material Log">
    <Table>
      ${xmlRows}
    </Table>
  </Worksheet>
</Workbook>`;
}

function downloadTextFile(contents, fileName, type) {
  const blob = new Blob([contents], { type });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

function downloadImportTemplate() {
  const worksheetRows = [
    allTableHeaders(),
    allTableHeaders().map(() => ""),
  ];
  const xml = buildExcelXml("Material Log Import Template", worksheetRows);
  downloadTextFile(xml, "material-log-import-template.xls", "application/vnd.ms-excel;charset=utf-8");
}

function exportMaterialLog() {
  const project = activeProject();
  const headers = allTableHeaders();
  const rows = state.rows;
  const worksheetRows = [
    headers,
    ...rows.map((row) => headers.map((header) => exportValue(row, header))),
  ];
  const xml = buildExcelXml(project?.name || "Material Log", worksheetRows);
  const dateStamp = new Date().toISOString().slice(0, 10);
  downloadTextFile(xml, `${safeFileName(project?.name)}-material-log-${dateStamp}.xls`, "application/vnd.ms-excel;charset=utf-8");
}

function selectedOptionLabel(select) {
  return clean(select.options[select.selectedIndex]?.textContent);
}

function requiredDateRangeLabel(value) {
  return requiredDateRangeOptions().find(([range]) => range === value)?.[1] || value;
}

function printFilterSummary() {
  const summary = [];
  if (clean(els.search.value)) summary.push(`Search: ${clean(els.search.value)}`);
  if (els.status.value !== "all") summary.push(`Status: ${selectedOptionLabel(els.status)}`);
  if (els.area.value !== "all") summary.push(`Area / Building: ${selectedOptionLabel(els.area)}`);
  if (els.provider.value !== "all") summary.push(`Provider: ${selectedOptionLabel(els.provider)}`);
  if (els.timing.value !== "all") summary.push(`Timing: ${selectedOptionLabel(els.timing)}`);

  Object.entries(state.logColumnFilters).forEach(([header, filter]) => {
    if (!hasLogFilter(filter)) return;
    const parts = [];
    const text = filterText(filter);
    const selected = filterSelections(filter);
    if (text) parts.push(header === FIELD.required ? requiredDateRangeLabel(text) : text);
    if (selected.length) parts.push(selected.join(", "));
    summary.push(`${header}: ${parts.join("; ")}`);
  });

  if (state.logSort.column) {
    summary.push(`Sorted by ${state.logSort.column} ${state.logSort.direction.toUpperCase()}`);
  }
  return summary;
}

function printMaterialLog() {
  closeColumnFilterMenus();
  const project = activeProject();
  const headers = visibleLogHeaders();
  const rows = getLogRows();
  const generatedAt = new Date().toLocaleString();
  const filterSummary = printFilterSummary();
  const printWindow = window.open("", "_blank");
  if (!printWindow) {
    window.print();
    return;
  }

  const tableRows = rows.map((row) => `
    <tr>
      ${headers.map((header) => `<td>${escapeHtml(exportValue(row, header))}</td>`).join("")}
    </tr>
  `).join("");

  printWindow.document.open();
  printWindow.document.write(`<!doctype html>
<html>
  <head>
    <meta charset="utf-8" />
    <title>${escapeHtml(project?.name || "Material Log")}</title>
    <style>
      @page { size: landscape; margin: 0.35in; }
      * { box-sizing: border-box; }
      body { margin: 0; color: #15221d; font-family: Arial, sans-serif; font-size: 9px; }
      header { margin-bottom: 12px; }
      h1 { margin: 0 0 4px; font-size: 18px; }
      .meta { color: #52635d; font-size: 10px; margin-bottom: 6px; }
      .filters { display: flex; flex-wrap: wrap; gap: 4px; margin: 8px 0; }
      .filter { border: 1px solid #c4cec9; border-radius: 4px; padding: 3px 5px; }
      table { width: 100%; border-collapse: collapse; table-layout: auto; }
      th, td { border: 1px solid #9eadab; padding: 4px 5px; text-align: left; vertical-align: top; white-space: pre-wrap; overflow-wrap: anywhere; }
      th { background: #edf2ef; font-size: 8px; text-transform: uppercase; }
      tbody tr:nth-child(even) td { background: #f8faf8; }
      .empty { border: 1px solid #c4cec9; padding: 12px; color: #52635d; }
    </style>
  </head>
  <body>
    <header>
      <h1>${escapeHtml(project?.name || "Material Log")}</h1>
      <div class="meta">Material Log - ${rows.length} item${rows.length === 1 ? "" : "s"} - Printed ${escapeHtml(generatedAt)}</div>
      ${filterSummary.length ? `<div class="filters">${filterSummary.map((item) => `<span class="filter">${escapeHtml(item)}</span>`).join("")}</div>` : ""}
    </header>
    ${rows.length ? `
      <table>
        <thead>
          <tr>${headers.map((header) => `<th>${escapeHtml(header)}</th>`).join("")}</tr>
        </thead>
        <tbody>${tableRows}</tbody>
      </table>
    ` : `<div class="empty">No material log items match the current filters.</div>`}
    <script>
      window.addEventListener("load", () => {
        window.focus();
        window.print();
      });
    <\/script>
  </body>
</html>`);
  printWindow.document.close();
}

function parseDelimited(text, delimiter) {
  const rows = [];
  let row = [];
  let cell = "";
  let inQuotes = false;

  for (let index = 0; index < text.length; index += 1) {
    const char = text[index];
    const next = text[index + 1];
    if (char === '"' && inQuotes && next === '"') {
      cell += '"';
      index += 1;
    } else if (char === '"') {
      inQuotes = !inQuotes;
    } else if (char === delimiter && !inQuotes) {
      row.push(cell);
      cell = "";
    } else if ((char === "\n" || char === "\r") && !inQuotes) {
      if (char === "\r" && next === "\n") index += 1;
      row.push(cell);
      rows.push(row);
      row = [];
      cell = "";
    } else {
      cell += char;
    }
  }

  row.push(cell);
  rows.push(row);
  return rows.filter((line) => line.some((value) => clean(value)));
}

function parseExcelXml(text) {
  const doc = new DOMParser().parseFromString(text, "text/xml");
  const rows = [...doc.getElementsByTagName("Row")];
  return rows.map((row) => [...row.getElementsByTagName("Cell")].map((cell) => {
    const data = cell.getElementsByTagName("Data")[0];
    return data?.textContent || "";
  })).filter((line) => line.some((value) => clean(value)));
}

function importHeaderKey(value) {
  return clean(value)
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, "");
}

function importHeaderLookup(headers) {
  const lookup = new Map(headers.map((header) => [importHeaderKey(header), header]));
  Object.entries({
    ITEMDESCRIPTION: FIELD.item,
    LOCATION: FIELD.area,
    AREABUILDING: FIELD.area,
    PIPECATEGORY: FIELD.pipeCategory,
    CATEGORY: FIELD.category,
    NOTES: FIELD.notes,
    NOTE: FIELD.notes,
    IMPORTNOTES: FIELD.importNotes,
    OTY: FIELD.quantity,
    QTY: FIELD.quantity,
    QUANTITY: FIELD.quantity,
    UNITS: FIELD.units,
    UNITCOST: FIELD.unitPricePo,
    UNITPRICEPERPO: FIELD.unitPricePo,
    LEADTIME: FIELD.lead,
    LEADTIMEDAYS: FIELD.lead,
    PROVIDEDBY: FIELD.provider,
    DATESUBMITTED: FIELD.dateSubmitted,
    SUBMITTALRETURNDATEEXPECTED: FIELD.submittalReturnExpected,
    SUBMITTALRETURNEXPECTED: FIELD.submittalReturnExpected,
    SUBMITTALRETURNDATEACTUAL: FIELD.submittalReturnActual,
    SUBMITTALRETURNACTUAL: FIELD.submittalReturnActual,
    SUBMITTALREVIEWDURATIONEXPECTED: FIELD.submittalReviewExpected,
    SUBMITTALREVIEWEXPECTED: FIELD.submittalReviewExpected,
    SUBMITTALREVIEWDURATIONACTUAL: FIELD.submittalReviewActual,
    SUBMITTALREVIEWACTUAL: FIELD.submittalReviewActual,
    SUBMITTALFILES: FIELD.submittalFiles,
    SUBMITTALFILE: FIELD.submittalFiles,
  }).forEach(([sourceHeader, appHeader]) => {
    lookup.set(sourceHeader, appHeader);
  });
  return lookup;
}

async function parseImportFile(file) {
  const extension = file.name.split(".").pop().toLowerCase();
  if (["xlsx", "xlsm"].includes(extension)) {
    if (!window.XLSX?.read) throw new Error("Excel import parser is not loaded. Refresh the app and try again.");
    const workbook = window.XLSX.read(await file.arrayBuffer(), { type: "array", cellDates: false });
    const sheet = workbook.Sheets[workbook.SheetNames[0]];
    return window.XLSX.utils.sheet_to_json(sheet, { header: 1, raw: false, defval: "" })
      .filter((line) => line.some((value) => clean(value)));
  }

  const text = await file.text();
  return extension === "xls" || extension === "xml"
    ? parseExcelXml(text)
    : parseDelimited(text, extension === "csv" ? "," : "\t");
}

function isSupportedImportFile(file) {
  const extension = clean(file?.name).split(".").pop().toLowerCase();
  return ["xlsx", "xlsm", "xls", "xml", "csv", "tsv", "txt"].includes(extension);
}

function setSelectedImportFile(file) {
  if (!file) {
    state.selectedImportFile = null;
    if (els.importFileName) els.importFileName.textContent = "No file selected";
    return;
  }
  if (!isSupportedImportFile(file)) {
    state.selectedImportFile = null;
    if (els.importFile) els.importFile.value = "";
    if (els.importFileName) els.importFileName.textContent = "Unsupported file type";
    els.importStatus.textContent = "Choose an Excel, CSV, TSV, XML, or text file";
    return;
  }
  state.selectedImportFile = file;
  if (els.importFileName) els.importFileName.textContent = file.name;
  els.importStatus.textContent = `Ready to import ${file.name}`;
}

function importedValue(header, value) {
  const text = clean(value);
  if ([FIELD.qtyDelivered, FIELD.deliveries].includes(header)) return null;
  if (header === FIELD.submittalFiles) return [];
  if (!text) return [FIELD.isReleased, FIELD.critical, FIELD.delivered].includes(header) ? false : null;
  if ([FIELD.isReleased, FIELD.critical, FIELD.delivered].includes(header)) return ["YES", "TRUE", "Y", "1", "RELEASED", "CRITICAL", "DELIVERED"].includes(normalizeKey(text));
  if (header === FIELD.provider) {
    return canonicalSupplierName(text) || text;
  }
  if (header === FIELD.category) {
    return canonicalCategoryName(text) || text;
  }
  if (header === FIELD.notes) {
    return serializeNotes([{ timestamp: formatNoteTimestamp(), initials: "Import", text }]);
  }
  return normalizeEditedValue(header, text);
}

function rowsFromImportGrid(grid) {
  if (!grid.length) return [];
  const expectedHeaders = allTableHeaders();
  const headerRow = grid[0].map(clean);
  const headerLookup = importHeaderLookup(expectedHeaders);
  const headerMap = new Map();
  headerRow.forEach((header, index) => {
    const appHeader = headerLookup.get(importHeaderKey(header));
    if (appHeader) headerMap.set(appHeader, index);
  });
  const hasKnownHeaders = expectedHeaders.some((header) => headerMap.has(header));
  const dataRows = hasKnownHeaders ? grid.slice(1) : grid;

  return dataRows.map((line) => {
    const row = { _rowNumber: `new-${Date.now()}-${Math.floor(Math.random() * 1000000)}` };
    expectedHeaders.forEach((header, index) => {
      const sourceIndex = hasKnownHeaders ? headerMap.get(header) : index;
      row[header] = importedValue(header, sourceIndex === undefined ? "" : line[sourceIndex]);
    });
    applyExpectedDeliveryCalculation(row);
    applySubmittalReturnCalculation(row);
    return row;
  }).filter((row) => expectedHeaders.some((header) => ![FIELD.isReleased, FIELD.critical, FIELD.delivered, FIELD.qtyDelivered, FIELD.deliveries].includes(header) && clean(row[header])));
}

async function importMaterialLog() {
  if (!requireSharedEditing()) return;
  const file = state.selectedImportFile || els.importFile.files?.[0];
  if (!file) {
    els.importStatus.textContent = "Choose a file first";
    return;
  }
  const targetProjectId = els.importProject.value || state.activeProjectId;
  const targetProject = state.projects.find((project) => project.id === targetProjectId);
  if (!targetProject || targetProject.archived) {
    els.importStatus.textContent = "Choose an active project";
    return;
  }

  let rows = [];
  try {
    rows = rowsFromImportGrid(await parseImportFile(file));
  } catch (error) {
    els.importStatus.textContent = error.message || "Import failed";
    return;
  }

  if (!rows.length) {
    els.importStatus.textContent = "No rows found";
    return;
  }

  if (els.importMode.value === "replace" && !confirm(`Replace ${targetProject.name} with ${rows.length} imported item(s)?`)) {
    return;
  }

  if (targetProject.id !== state.activeProjectId) {
    loadProject(targetProject.id);
  }
  state.rows = els.importMode.value === "replace" ? rows : [...state.rows, ...rows];
  state.filtered = state.rows.filter(matchesFilters);
  saveCurrentProjectRows();
  loadAdminLists();
  populateGlobalFilters();
  populateProjectSelect();
  renderColumnMenu();
  render();
  setView("log");
  els.importStatus.textContent = `${rows.length} item(s) imported to ${targetProject.name}`;
  els.importFile.value = "";
  setSelectedImportFile(null);
}

function normalizeSpecificationNumber(value) {
  const compact = clean(value).replace(/\s+/g, "").toUpperCase();
  return /^(?:\d{5}[A-Z]?|\d{6}(?:\.\d{2})?)$/.test(compact) ? compact : "";
}

function cleanSpecificationTitle(value) {
  return clean(value)
    .replace(/^[\s.\-–—:]+/, "")
    .replace(/\s*\.{2,}\s*[A-Z]?\d+(?:[-.]\d+)*\s*$/i, "")
    .replace(/\s{2,}/g, " ");
}

function specificationTitleNearLine(lines, lineIndex, inlineTitle = "") {
  const candidates = [
    { value: inlineTitle, score: 100 },
    ...[1, 2, 3, 4].map((distance) => ({ value: lines[lineIndex + distance], score: 60 - distance })),
    ...[1, 2].map((distance) => ({ value: lines[lineIndex - distance], score: 40 - distance })),
  ].map((candidate) => ({ ...candidate, value: cleanSpecificationTitle(candidate.value) }))
    .filter((candidate) => {
      const value = candidate.value;
      if (!value || !/[A-Z]/i.test(value)) return false;
      if (/^(?:PAGE\s*)?[A-Z]?\d+(?:[-.][A-Z]?\d+)*$/i.test(value)) return false;
      if (/^(?:PART|SECTION|ARTICLE)\s+\d+/i.test(value)) return false;
      if (/^S\s*E\s*C\s*T\s*I\s*O\s*N\b/i.test(value)) return false;
      return true;
    })
    .map((candidate) => ({
      ...candidate,
      score: candidate.score + (candidate.value === candidate.value.toUpperCase() ? 8 : 0) + Math.min(candidate.value.split(/\s+/).length, 8),
    }))
    .sort((a, b) => b.score - a.score);
  return candidates[0]?.value || "";
}

function parseSpecificationLines(lines) {
  const parsed = new Map();
  lines.forEach((rawLine, index) => {
    const line = clean(rawLine).replace(/\u00a0/g, " ");
    const match = line.match(/^\s*(?:S\s*E\s*C\s*T\s*I\s*O\s*N\s+)?((?:\d\s*){5}\d(?:\s*\.\s*\d\s*\d)?|(?:\d\s*){4}\d[A-Z]?)\s*(.*)$/i);
    if (!match) return;
    const number = normalizeSpecificationNumber(match[1]);
    if (!number) return;
    let title = specificationTitleNearLine(lines, index, match[2]);
    if (!title || /^\d+$/.test(title)) title = "Specification Section";
    const existing = parsed.get(number);
    if (!existing || title.length > existing.title.length) {
      parsed.set(number, {
        id: `spec-${number}-${index}`,
        number,
        title,
        category: "",
        included: !["00", "01"].includes(number.slice(0, 2)),
      });
    }
  });
  return [...parsed.values()];
}

async function extractPdfLines(file) {
  if (!window.pdfjsLib?.getDocument) throw new Error("PDF reader is not loaded. Refresh the app and try again.");
  window.pdfjsLib.GlobalWorkerOptions.workerSrc = "https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.worker.min.js";
  const document = await window.pdfjsLib.getDocument({ data: await file.arrayBuffer() }).promise;
  const lines = [];
  for (let pageNumber = 1; pageNumber <= document.numPages; pageNumber += 1) {
    const page = await document.getPage(pageNumber);
    const content = await page.getTextContent();
    const grouped = [];
    content.items.forEach((item) => {
      const y = Math.round((item.transform?.[5] || 0) / 2) * 2;
      let group = grouped.find((entry) => Math.abs(entry.y - y) <= 2);
      if (!group) {
        group = { y, items: [] };
        grouped.push(group);
      }
      group.items.push({ x: item.transform?.[4] || 0, text: item.str });
    });
    grouped.sort((a, b) => b.y - a.y).forEach((group) => {
      const line = clean(group.items.sort((a, b) => a.x - b.x).map((item) => item.text).join(" "));
      if (line) lines.push(line);
    });
  }
  return lines;
}

async function extractSpecificationLines(file) {
  const extension = clean(file?.name).split(".").pop().toLowerCase();
  if (extension === "pdf") return extractPdfLines(file);
  if (["xlsx", "xlsm", "xls"].includes(extension)) {
    if (!window.XLSX?.read) throw new Error("Excel reader is not loaded. Refresh the app and try again.");
    const workbook = window.XLSX.read(await file.arrayBuffer(), { type: "array", cellDates: false });
    return workbook.SheetNames.flatMap((sheetName) => window.XLSX.utils.sheet_to_json(workbook.Sheets[sheetName], { header: 1, raw: false, defval: "" })
      .map((row) => row.map(clean).filter(Boolean).join(" "))
      .filter(Boolean));
  }
  return (await file.text()).split(/\r?\n/).flatMap((line) => line.split(/\t|,(?=(?:[^\"]*\"[^\"]*\")*[^\"]*$)/).map(clean).filter(Boolean).length > 1
    ? [line.split(/\t|,(?=(?:[^\"]*\"[^\"]*\")*[^\"]*$)/).map(clean).filter(Boolean).join(" ")]
    : [line]);
}

function specificationNumbersForProject(projectId) {
  const rows = projectId === state.activeProjectId ? state.rows : (state.rowsByProject[projectId] || []);
  return new Set(rows.map((row) => normalizeSpecificationNumber(specificationParts(row[FIELD.spec]).number)).filter(Boolean));
}

function renderSpecificationTocReview() {
  if (!els.specTocReviewBody) return;
  populateImportProjectSelect();
  els.specTocCategoryOptions.innerHTML = (state.adminLists.categories || []).map((value) => `<option value="${escapeHtml(value)}"></option>`).join("");
  const sections = state.specTocDraft?.sections || [];
  const existing = specificationNumbersForProject(els.specTocProject.value || state.activeProjectId);
  if (!sections.length) {
    els.specTocReviewBody.innerHTML = `<tr><td colspan="5" class="empty">Upload a specifications table of contents to review sections before importing.</td></tr>`;
    els.specTocImport.disabled = true;
    els.specTocClear.disabled = true;
    return;
  }
  els.specTocReviewBody.innerHTML = sections.map((section) => {
    const duplicate = existing.has(normalizeSpecificationNumber(section.number));
    const administrative = ["00", "01"].includes(section.number.slice(0, 2));
    const review = duplicate ? "Already in project" : administrative ? "Administrative section" : "Ready";
    return `<tr data-spec-toc-id="${escapeHtml(section.id)}" class="${section.included ? "" : "spec-toc-excluded"} ${duplicate ? "spec-toc-duplicate" : ""}">
      <td><input type="checkbox" data-spec-toc-field="included" ${section.included && !duplicate ? "checked" : ""} ${duplicate ? "disabled" : ""} aria-label="Include ${escapeHtml(section.number)}"></td>
      <td><input type="text" data-spec-toc-field="number" value="${escapeHtml(section.number)}"></td>
      <td><input type="text" data-spec-toc-field="title" value="${escapeHtml(section.title)}"></td>
      <td><input type="text" data-spec-toc-field="category" list="specTocCategoryOptions" value="${escapeHtml(section.category)}" placeholder="Optional"></td>
      <td><span class="spec-toc-review-status ${duplicate ? "is-warning" : ""}">${escapeHtml(review)}</span></td>
    </tr>`;
  }).join("");
  const selected = sections.filter((section) => section.included && !existing.has(normalizeSpecificationNumber(section.number))).length;
  const duplicates = sections.filter((section) => existing.has(normalizeSpecificationNumber(section.number))).length;
  els.specTocStatus.textContent = `${selected} selected of ${sections.length}${duplicates ? ` · ${duplicates} already in project` : ""}`;
  els.specTocImport.disabled = !selected || !canEditSharedData();
  els.specTocClear.disabled = false;
}

async function loadSpecificationTocFile(file) {
  if (!file) return;
  const extension = clean(file.name).split(".").pop().toLowerCase();
  if (!["pdf", "xlsx", "xlsm", "xls", "csv", "tsv", "txt"].includes(extension)) {
    els.specTocStatus.textContent = "Choose a PDF, Excel, CSV, TSV, or text file";
    return;
  }
  els.specTocFileName.textContent = file.name;
  els.specTocStatus.textContent = `Reading ${file.name}...`;
  try {
    const lines = await extractSpecificationLines(file);
    const sections = parseSpecificationLines(lines);
    if (!lines.length) throw new Error("No text was found. This may be a scanned PDF; searchable text is required.");
    if (!sections.length) throw new Error("No specification section numbers were found. Review the file format and try again.");
    state.specTocDraft = { fileName: file.name, sections };
    renderSpecificationTocReview();
  } catch (error) {
    state.specTocDraft = null;
    els.specTocStatus.textContent = error.message || "The specifications TOC could not be read";
    renderSpecificationTocReview();
  }
}

function clearSpecificationTocReview() {
  state.specTocDraft = null;
  els.specTocFile.value = "";
  els.specTocFileName.textContent = "No file selected";
  els.specTocStatus.textContent = "Choose a searchable PDF, Excel, CSV, or text file";
  renderSpecificationTocReview();
}

function importSpecificationToc() {
  if (!requireSharedEditing()) return;
  const projectId = els.specTocProject.value || state.activeProjectId;
  const project = state.projects.find((item) => item.id === projectId);
  if (!project || project.archived) return;
  const existing = specificationNumbersForProject(projectId);
  const sections = (state.specTocDraft?.sections || []).filter((section) => section.included && normalizeSpecificationNumber(section.number) && !existing.has(normalizeSpecificationNumber(section.number)));
  if (!sections.length) {
    els.specTocStatus.textContent = "No new sections are selected";
    return;
  }
  if (!confirm(`Create ${sections.length} starter log item(s) in ${project.name}?`)) return;
  if (projectId !== state.activeProjectId) loadProject(projectId);
  const importedAt = new Date().toLocaleString();
  const source = state.specTocDraft.fileName;
  const rows = sections.map((section, index) => ({
    _rowNumber: `new-${Date.now()}-${index}-${Math.floor(Math.random() * 1000000)}`,
    [FIELD.spec]: `${normalizeSpecificationNumber(section.number)} - ${clean(section.title)}`,
    [FIELD.item]: clean(section.title),
    [FIELD.category]: clean(section.category) || null,
    [FIELD.status]: "Not Submitted",
    [FIELD.importNotes]: `Specifications TOC import | Source: ${source} | Imported ${importedAt} by ${actorLabel()}`,
  }));
  state.rows = [...state.rows, ...rows];
  state.adminLists.statuses = uniqueSorted([...(state.adminLists.statuses || []), "Not Submitted"]);
  state.adminLists.categories = uniqueSorted([...(state.adminLists.categories || []), ...sections.map((section) => section.category)]);
  saveAdminLists();
  saveCurrentProjectRows();
  state.filtered = state.rows.filter(matchesFilters);
  populateGlobalFilters();
  render();
  setView("log");
  clearSpecificationTocReview();
  alert(`${rows.length} specification section(s) were added to ${project.name}.`);
}

function ensureUserInitials() {
  if (clean(state.userInitials)) return clean(state.userInitials).toUpperCase();
  const entered = prompt("Enter your initials for timeline notes:");
  const initials = clean(entered).toUpperCase();
  if (!initials) return "";
  state.userInitials = initials;
  localStorage.setItem(INITIALS_PREF_KEY, initials);
  if (els.userInitialsInput) els.userInitialsInput.value = initials;
  return initials;
}

function appendNote(row) {
  if (!requireSharedEditing()) return;
  const initials = ensureUserInitials();
  if (!initials) return;
  const text = prompt("Add note:");
  if (!clean(text)) return;
  const notes = parseNotes(row[FIELD.notes]);
  notes.push({
    timestamp: formatNoteTimestamp(),
    initials,
    text: clean(text),
  });
  saveCellEdit(row, FIELD.notes, serializeNotes(notes));
  state.filtered = state.rows.filter(matchesFilters);
  renderLog();
  renderDashboard();
  renderProcurement();
}

function editItemNote(row, noteIndex) {
  if (!requireSharedEditing()) return;
  const notes = parseNotes(row[FIELD.notes]);
  const note = notes[noteIndex];
  if (!note) return;
  const updatedText = prompt("Edit note:", note.text);
  if (updatedText === null) return;
  if (!clean(updatedText)) return;
  const initials = ensureUserInitials();
  if (!initials) return;
  notes[noteIndex] = {
    ...note,
    text: clean(updatedText),
    editedTimestamp: formatNoteTimestamp(),
    editedInitials: initials,
  };
  saveCellEdit(row, FIELD.notes, serializeNotes(notes));
  state.filtered = state.rows.filter(matchesFilters);
  renderLog();
  renderDashboard();
  renderProcurement();
}

async function attachSubmittalFile(row, file) {
  if (!requireSharedEditing() || !file) return;
  if (!state.supabaseClient) {
    alert("File attachments require the shared Supabase database connection.");
    return;
  }
  const key = rowKey(row);
  const safeName = clean(file.name).replace(/[^a-z0-9._-]+/gi, "-").replace(/^-|-$/g, "") || "submittal-file";
  const path = `${state.activeProjectId}/${key}/${Date.now()}-${safeName}`;
  setSyncStatus("Uploading submittal file...", "pending");
  try {
    const { error } = await state.supabaseClient.storage
      .from(SUBMITTAL_FILE_BUCKET)
      .upload(path, file, { upsert: false, contentType: file.type || undefined });
    if (error) throw error;
    const files = submittalFiles(row[FIELD.submittalFiles]);
    files.push({
      name: file.name,
      path,
      size: file.size,
      type: file.type,
      uploadedAt: new Date().toISOString(),
    });
    recordActivity(row, FIELD.submittalFiles, null, file.name, "attached");
    saveCellEdit(row, FIELD.submittalFiles, files);
    state.filtered = state.rows.filter(matchesFilters);
    renderLog();
    setSyncStatus("Submittal file attached", "cloud");
  } catch (error) {
    console.error(error);
    const detail = clean(error?.message || error?.error_description);
    setSyncStatus(detail ? `Submittal upload failed - ${detail}` : "Submittal upload failed", "local");
    alert("The submittal file could not be uploaded. Confirm the Supabase storage bucket is set up, then try again.");
  }
}

async function removeSubmittalFile(row, index) {
  if (!requireSharedEditing()) return;
  const files = submittalFiles(row[FIELD.submittalFiles]);
  const file = files[index];
  if (!file) return;
  if (!confirm(`Remove ${clean(file.name) || "this submittal file"} from this item?`)) return;
  try {
    const path = clean(file.path);
    if (path && state.supabaseClient) {
      const { error } = await state.supabaseClient.storage.from(SUBMITTAL_FILE_BUCKET).remove([path]);
      if (error) throw error;
    }
    files.splice(index, 1);
    recordActivity(row, FIELD.submittalFiles, file.name, null, "removed");
    saveCellEdit(row, FIELD.submittalFiles, files);
    state.filtered = state.rows.filter(matchesFilters);
    renderLog();
  } catch (error) {
    console.error(error);
    const detail = clean(error?.message || error?.error_description);
    alert(detail ? `The submittal file could not be removed: ${detail}` : "The submittal file could not be removed.");
  }
}

function developmentNoteCounts() {
  return state.developmentNotes.reduce((counts, note) => {
    const status = note.status || "open";
    counts[status] = (counts[status] || 0) + 1;
    return counts;
  }, { open: 0, implemented: 0, rejected: 0 });
}

function saveDevelopmentNotes() {
  localStorage.setItem(DEVELOPMENT_NOTES_PREF_KEY, JSON.stringify(state.developmentNotes));
  queueSharedSave();
}

function loadDevelopmentNotes() {
  if (state.cloudReady) return;
  state.developmentNotes = safeJsonParse(localStorage.getItem(DEVELOPMENT_NOTES_PREF_KEY), []);
}

function addDevelopmentNote(text, initials) {
  if (!requireSharedEditing()) return;
  const noteText = clean(text);
  if (!noteText) return;
  const author = clean(initials || state.userInitials).toUpperCase() || "USER";
  state.developmentNotes.unshift({
    id: `dev-${Date.now()}-${Math.floor(Math.random() * 1000000)}`,
    text: noteText,
    initials: author,
    createdAt: new Date().toISOString(),
    status: "open",
  });
  state.userInitials = author === "USER" ? state.userInitials : author;
  if (state.userInitials) {
    localStorage.setItem(INITIALS_PREF_KEY, state.userInitials);
    if (els.userInitialsInput) els.userInitialsInput.value = state.userInitials;
  }
  saveDevelopmentNotes();
  renderDevelopmentNotes();
}

function updateDevelopmentNoteStatus(noteId, status) {
  if (!requireSharedEditing()) return;
  const note = state.developmentNotes.find((item) => item.id === noteId);
  if (!note) return;
  note.status = status;
  note.resolvedAt = status === "open" ? "" : new Date().toISOString();
  saveDevelopmentNotes();
  renderDevelopmentNotes();
}

function uniqueSorted(values) {
  return [...new Set(values.map(clean).filter(Boolean))]
    .sort((a, b) => a.localeCompare(b));
}

function currentRowSupplierSet() {
  return new Set(state.rows.map((row) => clean(row[FIELD.provider])).filter(Boolean));
}

function isLikelyPartialSupplier(value, allValues, protectedValues = new Set()) {
  const text = clean(value);
  if (!text || protectedValues.has(text)) return false;
  if (text.length <= 2) return true;
  if (/^[A-Z& ]{3,4}$/.test(text)) return true;
  const normalized = normalizeKey(text);
  return allValues.some((candidate) => {
    const candidateText = clean(candidate);
    const candidateNormalized = normalizeKey(candidateText);
    if (candidateNormalized === normalized) return false;
    return candidateNormalized.length >= normalized.length + 2
      && candidateNormalized.startsWith(normalized);
  });
}

function cleanSupplierList(values, protectedValues = currentRowSupplierSet()) {
  const suppliers = uniqueSorted(values);
  return suppliers.filter((supplier) => !isLikelyPartialSupplier(supplier, suppliers, protectedValues));
}

function supplierMatchKey(value) {
  return normalizeKey(value)
    .replace(/\bAND\b/g, "&")
    .replace(/[^A-Z0-9&]+/g, " ")
    .replace(/\s*&\s*/g, " & ")
    .replace(/\s+/g, " ")
    .trim();
}

function supplierCompactKey(value) {
  return supplierMatchKey(value).replace(/[^A-Z0-9]+/g, "");
}

function supplierAliasFor(value, aliases = state.supplierAliases) {
  return aliases?.[supplierMatchKey(value)] || aliases?.[`COMPACT:${supplierCompactKey(value)}`] || "";
}

function categoryMatchKey(value) {
  return normalizeKey(value).replace(/[^A-Z0-9]+/g, " ").replace(/\s+/g, " ").trim();
}

function categoryCompactKey(value) {
  return categoryMatchKey(value).replace(/[^A-Z0-9]+/g, "");
}

function categoryAliasFor(value, aliases = state.categoryAliases) {
  return aliases?.[categoryMatchKey(value)] || aliases?.[`COMPACT:${categoryCompactKey(value)}`] || "";
}

function keeneBaselineCategories(sharedState = state) {
  const projects = sharedState.projects || [];
  const keeneProject = projects.find((project) => {
    const identity = normalizeKey(`${project?.id || ""} ${project?.name || ""}`);
    return identity.includes("KEENE") && identity.includes("MARTEL");
  });
  if (!keeneProject) return [];
  return uniqueSorted((sharedState.rowsByProject?.[keeneProject.id] || []).map((row) => row?.[FIELD.category]));
}

function canonicalCategoryName(value) {
  const text = clean(value);
  if (!text) return null;
  const alias = categoryAliasFor(text);
  if (alias) return alias;
  const categoryKey = categoryMatchKey(text);
  const compactKey = categoryCompactKey(text);
  const categories = uniqueSorted(state.adminLists.categories || []);
  const exact = categories.find((category) => (
    categoryMatchKey(category) === categoryKey || categoryCompactKey(category) === compactKey
  ));
  if (exact) return exact;
  const prefixMatches = categories.filter((category) => (
    categoryMatchKey(category).startsWith(categoryKey) || categoryCompactKey(category).startsWith(compactKey)
  ));
  if (prefixMatches.length === 1 && text.length >= 2) return prefixMatches[0];
  return undefined;
}

function canonicalSupplierName(value) {
  const text = clean(value);
  if (!text) return null;
  const supplierKey = supplierMatchKey(text);
  const compactKey = supplierCompactKey(text);
  const suppliers = cleanSupplierList(state.adminLists.suppliers || []);
  const exact = suppliers
    .find((supplier) => supplierMatchKey(supplier) === supplierKey || supplierCompactKey(supplier) === compactKey);
  if (exact) return exact;

  const prefixMatches = suppliers
    .filter((supplier) => supplierMatchKey(supplier).startsWith(supplierKey) || supplierCompactKey(supplier).startsWith(compactKey));
  if (prefixMatches.length === 1 && text.length >= 3) return prefixMatches[0];
  if (prefixMatches.length > 1 && text.length >= 3) return undefined;
  return text;
}

function normalizeAdminLists() {
  state.adminLists = {
    suppliers: cleanSupplierList(state.adminLists.suppliers || []),
    statuses: uniqueSorted(state.adminLists.statuses || []),
    categories: uniqueSorted(state.adminLists.categories?.length ? state.adminLists.categories : keeneBaselineCategories()),
  };
  localStorage.setItem(ADMIN_PREF_KEY, JSON.stringify(state.adminLists));
}

function seedAdminLists() {
  state.adminLists = {
    suppliers: cleanSupplierList(state.rows.map((row) => row[FIELD.provider])),
    statuses: uniqueSorted(state.rows.map((row) => row[FIELD.status])),
    categories: keeneBaselineCategories(),
  };
}

function loadAdminLists() {
  if (state.adminListsLoadedFromCloud) {
    normalizeAdminLists();
    return;
  }
  seedAdminLists();
  try {
    const saved = JSON.parse(localStorage.getItem(ADMIN_PREF_KEY) || "{}");
    state.adminLists.suppliers = cleanSupplierList([...(state.adminLists.suppliers || []), ...(saved.suppliers || [])]);
    state.adminLists.statuses = uniqueSorted([...(state.adminLists.statuses || []), ...(saved.statuses || [])]);
    state.adminLists.categories = uniqueSorted([...(state.adminLists.categories || []), ...(saved.categories || [])]);
  } catch {
    localStorage.removeItem(ADMIN_PREF_KEY);
  }
}

function saveAdminLists() {
  localStorage.setItem(ADMIN_PREF_KEY, JSON.stringify(state.adminLists));
  queueSharedSave();
}

function addAdminValue(listName, value, rerender = true) {
  if (!requireSharedEditing()) return;
  const text = clean(value);
  if (!text) return;
  const values = [...(state.adminLists[listName] || []), text];
  state.adminLists[listName] = listName === "suppliers" ? cleanSupplierList(values) : uniqueSorted(values);
  saveAdminLists();
  if (rerender) {
    renderAdmin();
    renderLog();
    populateGlobalFilters();
  }
}

function removeAdminValue(listName, value) {
  if (!requireSharedEditing()) return;
  const text = clean(value);
  state.adminLists[listName] = (state.adminLists[listName] || []).filter((item) => item !== text);
  saveAdminLists();
  renderAdmin();
  renderLog();
  populateGlobalFilters();
}

function renameStatus(oldValue) {
  if (!requireSharedEditing()) return;
  const oldStatus = clean(oldValue);
  if (!oldStatus) return;
  const newStatus = clean(prompt("Rename submittal status:", oldStatus));
  if (!newStatus || newStatus === oldStatus) return;

  state.adminLists.statuses = uniqueSorted(
    state.adminLists.statuses.map((status) => (status === oldStatus ? newStatus : status)),
  );

  state.rows.forEach((row) => {
    if (clean(row[FIELD.status]) === oldStatus) {
      saveCellEdit(row, FIELD.status, newStatus);
    }
  });

  saveAdminLists();
  state.filtered = state.rows.filter(matchesFilters);
  renderAdmin();
  renderLog();
  renderDashboard();
  renderProcurement();
  populateGlobalFilters();
}

function renameSupplier(oldValue) {
  if (!requireAdminEditing("rename suppliers")) return;
  const oldSupplier = clean(oldValue);
  if (!oldSupplier) return;
  const newSupplier = clean(prompt("Rename supplier:", oldSupplier));
  if (!newSupplier || newSupplier === oldSupplier) return;

  state.rowsByProject[state.activeProjectId] = state.rows;
  state.projects.forEach((project) => {
    if (!state.rowsByProject[project.id]) state.rowsByProject[project.id] = loadRowsForProject(project);
  });

  const oldMatchKey = supplierMatchKey(oldSupplier);
  const oldCompactKey = supplierCompactKey(oldSupplier);
  const matchingRows = [];
  Object.entries(state.rowsByProject).forEach(([projectId, rows]) => {
    (rows || []).forEach((row) => {
      const supplier = row[FIELD.provider];
      if (supplierMatchKey(supplier) === oldMatchKey || supplierCompactKey(supplier) === oldCompactKey) {
        matchingRows.push({ projectId, row });
      }
    });
  });

  if (!confirm(`Rename supplier "${oldSupplier}" to "${newSupplier}" in ${matchingRows.length} material item(s) across all projects?`)) return;

  const updatedAt = new Date().toISOString();
  state.supplierAliases = Object.fromEntries(
    Object.entries(state.supplierAliases || {})
      .map(([key, value]) => [key, supplierMatchKey(value) === oldMatchKey ? newSupplier : value]),
  );
  state.supplierAliases[oldMatchKey] = newSupplier;
  state.supplierAliases[`COMPACT:${oldCompactKey}`] = newSupplier;

  const savedEdits = safeJsonParse(localStorage.getItem(EDIT_PREF_KEY), {});
  matchingRows.forEach(({ projectId, row }) => {
    const previousValue = row[FIELD.provider];
    row[FIELD.provider] = newSupplier;
    row._updatedAt = updatedAt;
    row._updatedBy = actorLabel();
    row._fieldUpdatedAt = { ...(row._fieldUpdatedAt || {}), [FIELD.provider]: updatedAt };
    savedEdits[rowKey(row)] = { ...(savedEdits[rowKey(row)] || {}), [FIELD.provider]: newSupplier };
    recordActivity(row, FIELD.provider, previousValue, newSupplier, "supplier renamed", projectId);
  });

  state.adminLists.suppliers = cleanSupplierList(
    [...state.adminLists.suppliers.filter((supplier) => (
      supplierMatchKey(supplier) !== oldMatchKey && supplierCompactKey(supplier) !== oldCompactKey
    )), newSupplier],
    supplierSetFromSharedState({ rowsByProject: state.rowsByProject }),
  );
  state.rows = state.rowsByProject[state.activeProjectId] || state.rows;
  state.projects.forEach((project) => {
    localStorage.setItem(projectRowsKey(project.id), JSON.stringify(state.rowsByProject[project.id] || []));
  });
  localStorage.setItem(EDIT_PREF_KEY, JSON.stringify(savedEdits));
  saveAdminLists();
  state.filtered = state.rows.filter(matchesFilters);
  renderAdmin();
  renderLog();
  renderDashboard();
  renderProcurement();
  renderProviderReport();
  renderPurchasing();
  populateGlobalFilters();
}

function renameCategory(oldValue) {
  if (!requireAdminEditing("rename categories")) return;
  const oldCategory = clean(oldValue);
  if (!oldCategory) return;
  const newCategory = clean(prompt("Rename category:", oldCategory));
  if (!newCategory || newCategory === oldCategory) return;

  state.rowsByProject[state.activeProjectId] = state.rows;
  state.projects.forEach((project) => {
    if (!state.rowsByProject[project.id]) state.rowsByProject[project.id] = loadRowsForProject(project);
  });
  const oldMatchKey = categoryMatchKey(oldCategory);
  const oldCompactKey = categoryCompactKey(oldCategory);
  const matchingRows = [];
  Object.entries(state.rowsByProject).forEach(([projectId, rows]) => {
    (rows || []).forEach((row) => {
      if (categoryMatchKey(row[FIELD.category]) === oldMatchKey || categoryCompactKey(row[FIELD.category]) === oldCompactKey) {
        matchingRows.push({ projectId, row });
      }
    });
  });
  if (!confirm(`Rename category "${oldCategory}" to "${newCategory}" in ${matchingRows.length} material item(s) across all projects?`)) return;

  const updatedAt = new Date().toISOString();
  state.categoryAliases = Object.fromEntries(
    Object.entries(state.categoryAliases || {})
      .map(([key, value]) => [key, categoryMatchKey(value) === oldMatchKey ? newCategory : value]),
  );
  state.categoryAliases[oldMatchKey] = newCategory;
  state.categoryAliases[`COMPACT:${oldCompactKey}`] = newCategory;
  const savedEdits = safeJsonParse(localStorage.getItem(EDIT_PREF_KEY), {});
  matchingRows.forEach(({ projectId, row }) => {
    const previousValue = row[FIELD.category];
    row[FIELD.category] = newCategory;
    row._updatedAt = updatedAt;
    row._updatedBy = actorLabel();
    row._fieldUpdatedAt = { ...(row._fieldUpdatedAt || {}), [FIELD.category]: updatedAt };
    savedEdits[rowKey(row)] = { ...(savedEdits[rowKey(row)] || {}), [FIELD.category]: newCategory };
    recordActivity(row, FIELD.category, previousValue, newCategory, "category renamed", projectId);
  });
  state.adminLists.categories = uniqueSorted([
    ...state.adminLists.categories.filter((category) => (
      categoryMatchKey(category) !== oldMatchKey && categoryCompactKey(category) !== oldCompactKey
    )),
    newCategory,
  ]);
  state.rows = state.rowsByProject[state.activeProjectId] || state.rows;
  state.projects.forEach((project) => {
    localStorage.setItem(projectRowsKey(project.id), JSON.stringify(state.rowsByProject[project.id] || []));
  });
  localStorage.setItem(EDIT_PREF_KEY, JSON.stringify(savedEdits));
  saveAdminLists();
  state.filtered = state.rows.filter(matchesFilters);
  renderAdmin();
  renderLog();
  renderDashboard();
  renderProcurement();
  populateGlobalFilters();
}

function statusClass(status) {
  const key = normalizeKey(status);
  if (key.includes("APPROVED") || key === "CLOSED" || key === "PURCHASED") return "ok";
  if (key.includes("REQUEST") || key.includes("QUOTE") || key.includes("SUBMIT")) return "warn";
  if (key.includes("RAN") || key.includes("RAR") || key.includes("NET")) return "danger";
  return "";
}

function timing(row) {
  const remaining = numeric(row[FIELD.remaining]);
  if (remaining === null) return "No timing";
  if (remaining <= 0) return "Late / due now";
  if (remaining <= 30) return "Due within 30 days";
  return `${remaining} days out`;
}

function attentionRank(row) {
  const remaining = numeric(row[FIELD.remaining]);
  const releaseMissing = !clean(row[FIELD.released]);
  const deliveryMissing = !clean(row[FIELD.delivery]);
  let score = 0;
  if (remaining !== null && remaining <= 0) score += 4;
  if (remaining !== null && remaining <= 30) score += 2;
  if (releaseMissing) score += 2;
  if (deliveryMissing) score += 2;
  if (!clean(row[FIELD.status])) score += 1;
  return score;
}

function countBy(rows, field) {
  return rows.reduce((map, row) => {
    const key = clean(row[field]) || "Blank";
    map.set(key, (map.get(key) || 0) + 1);
    return map;
  }, new Map());
}

function sortedCounts(rows, field) {
  return [...countBy(rows, field).entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
}

function populateSelect(select, label, rows, field) {
  const options = [...new Set(rows.map((row) => clean(row[field])).filter(Boolean))]
    .sort((a, b) => a.localeCompare(b));
  select.innerHTML = [`<option value="all">All ${label}</option>`]
    .concat(options.map((value) => `<option value="${escapeHtml(value)}">${escapeHtml(value)}</option>`))
    .join("");
}

function populateGlobalFilters() {
  const statusRows = uniqueSorted([...state.adminLists.statuses, ...state.rows.map((row) => row[FIELD.status])])
    .map((status) => ({ [FIELD.status]: status }));
  const providerRows = cleanSupplierList([...state.adminLists.suppliers, ...state.rows.map((row) => row[FIELD.provider])])
    .map((provider) => ({ [FIELD.provider]: provider }));
  populateSelect(els.status, "statuses", statusRows, FIELD.status);
  populateSelect(els.area, "areas", state.rows, FIELD.area);
  populateSelect(els.provider, "providers", providerRows, FIELD.provider);
}

function escapeHtml(value) {
  return clean(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;",
  }[char]));
}

function escapeCssIdentifier(value) {
  return window.CSS?.escape ? CSS.escape(value) : String(value).replace(/["\\]/g, "\\$&");
}

function matchesFilters(row) {
  const term = normalizeKey(els.search.value);
  const searchable = normalizeKey([
    row[FIELD.drawing],
    row[FIELD.tag],
    row[FIELD.category],
    row[FIELD.type],
    row[FIELD.endConnection],
    row[FIELD.item],
    row[FIELD.quantity],
    row[FIELD.units],
    quantityDelivered(row),
    deliveriesForExport(row),
    row[FIELD.spec],
    row[FIELD.provider],
    row[FIELD.buyoutGroup],
    row[FIELD.poNumber],
    row[FIELD.area],
    row[FIELD.room],
    displayValue(row, FIELD.system),
    row[FIELD.submittal],
    row[FIELD.status],
    row[FIELD.importNotes],
    row[FIELD.notes],
  ].join(" "));

  if (term && !searchable.includes(term)) return false;
  if (els.status.value !== "all" && clean(row[FIELD.status]) !== els.status.value) return false;
  if (els.area.value !== "all" && clean(row[FIELD.area]) !== els.area.value) return false;
  if (els.provider.value !== "all" && clean(row[FIELD.provider]) !== els.provider.value) return false;

  const remaining = numeric(row[FIELD.remaining]);
  if (els.timing.value === "late" && !(remaining !== null && remaining <= 0)) return false;
  if (els.timing.value === "30" && !(remaining !== null && remaining >= 0 && remaining <= 30)) return false;
  if (els.timing.value === "missing-release" && clean(row[FIELD.released])) return false;
  if (els.timing.value === "missing-delivery" && clean(row[FIELD.delivery])) return false;

  return true;
}

function applyFilters() {
  state.filtered = state.rows.filter(matchesFilters);
  state.logPage = 1;
  if (state.activeView === "dashboard") {
    renderDashboard();
  } else if (state.activeView === "procurement") {
    renderProcurement();
  } else {
    renderLog();
  }
}

function renderKpis(rows) {
  const late = rows.filter((row) => numeric(row[FIELD.remaining]) !== null && numeric(row[FIELD.remaining]) <= 0).length;
  const dueSoon = rows.filter((row) => {
    const days = numeric(row[FIELD.remaining]);
    return days !== null && days > 0 && days <= 30;
  }).length;
  const missingDelivery = rows.filter((row) => !clean(row[FIELD.delivery])).length;
  const providers = new Set(rows.map((row) => clean(row[FIELD.provider])).filter(Boolean)).size;

  const cards = [
    ["Total Items", rows.length, "Rows from the imported log"],
    ["Late / Due Now", late, "Based on days remaining"],
    ["Due Within 30", dueSoon, "Upcoming required onsite dates"],
    ["Providers", providers, `${missingDelivery} missing expected delivery`],
  ];

  els.kpiGrid.innerHTML = cards.map(([label, value, note]) => `
    <article class="panel kpi">
      <span>${label}</span>
      <strong>${value}</strong>
      <p>${note}</p>
    </article>
  `).join("");
}

function projectMetrics(rows) {
  const today = todayExcelSerial();
  const sixMonths = excelSerialFromDate(addMonths(new Date(), 6).toISOString().slice(0, 10));
  return rows.reduce((metrics, row) => {
    const required = numeric(row[FIELD.required]);
    const delivered = Boolean(row[FIELD.delivered]);
    metrics.total += 1;
    if (row[FIELD.critical]) metrics.critical += 1;
    if (required !== null && required < today && !delivered) metrics.overdue += 1;
    if (required !== null && required >= today && required <= today + 30 && !delivered) metrics.due30 += 1;
    if (required !== null && required >= today && required <= sixMonths && !delivered) metrics.due6Months += 1;
    return metrics;
  }, {
    total: 0,
    overdue: 0,
    due30: 0,
    due6Months: 0,
    critical: 0,
  });
}

function resetTopFilters() {
  els.search.value = "";
  els.status.value = "all";
  els.area.value = "all";
  els.provider.value = "all";
  els.timing.value = "all";
}

function openProjectLogWithRequiredDateFilter(projectId, range) {
  loadProject(projectId);
  resetTopFilters();
  state.logColumnFilters = range ? { [FIELD.required]: range } : {};
  state.logSort = { column: FIELD.required, direction: "asc" };
  saveLogControls();
  state.filtered = state.rows.filter(matchesFilters);
  renderLog();
  setView("log");
}

function openProjectLogWithCriticalFilter(projectId) {
  loadProject(projectId);
  resetTopFilters();
  state.logColumnFilters = { [FIELD.critical]: "true" };
  state.logSort = { column: FIELD.critical, direction: "desc" };
  saveLogControls();
  state.filtered = state.rows.filter(matchesFilters);
  renderLog();
  setView("log");
}

function renderDashboard() {
  els.projectDashboard.innerHTML = [activeProject()].filter(Boolean).map((project) => {
    const rows = loadRowsForProject(project);
    const metrics = projectMetrics(rows);
    return `
      <article class="panel project-card ${project.archived ? "is-archived" : ""}">
        <div class="project-card-header">
          <div>
            <h3>${escapeHtml(project.name)}</h3>
            <span class="badge ${project.archived ? "warn" : "ok"}">${project.archived ? "Archived" : "Active"}</span>
          </div>
        </div>
        <div class="project-metrics">
          <div><span>Total Items</span><strong>${metrics.total}</strong></div>
          <button class="metric-button" type="button" data-project-filter="${escapeHtml(project.id)}" data-required-range="overdue"><span>Items Overdue</span><strong>${metrics.overdue}</strong></button>
          <button class="metric-button" type="button" data-project-filter="${escapeHtml(project.id)}" data-required-range="next-30"><span>Items Due Within 30-Days</span><strong>${metrics.due30}</strong></button>
          <button class="metric-button" type="button" data-project-filter="${escapeHtml(project.id)}" data-required-range="next-6-months"><span>Items Due Within 6-Months</span><strong>${metrics.due6Months}</strong></button>
          <button class="metric-button" type="button" data-critical-project="${escapeHtml(project.id)}"><span>Critical Items</span><strong>${metrics.critical}</strong></button>
        </div>
      </article>
    `;
  }).join("") || `<p class="empty">No projects have been added.</p>`;

  document.querySelectorAll("[data-project-filter]").forEach((button) => {
    button.addEventListener("click", () => {
      openProjectLogWithRequiredDateFilter(button.dataset.projectFilter, button.dataset.requiredRange);
    });
  });

  document.querySelectorAll("[data-critical-project]").forEach((button) => {
    button.addEventListener("click", () => {
      openProjectLogWithCriticalFilter(button.dataset.criticalProject);
    });
  });
}

function renderList(target, rows, emptyText) {
  if (!rows.length) {
    target.innerHTML = `<p class="empty">${emptyText}</p>`;
    return;
  }

  target.innerHTML = rows.map((row) => `
    <article class="list-row">
      <div class="title-line">
        <span>${escapeHtml(row[FIELD.tag] || "No tag")} · ${escapeHtml(row[FIELD.item])}</span>
        <span class="badge ${statusClass(row[FIELD.status])}">${escapeHtml(row[FIELD.status] || "No status")}</span>
      </div>
      <div class="meta">${escapeHtml(row[FIELD.area])} · ${escapeHtml(row[FIELD.provider])}</div>
      <div class="meta">Required onsite: ${escapeHtml(excelDate(row[FIELD.required]) || "Not set")} · ${escapeHtml(timing(row))}</div>
    </article>
  `).join("");
}

function renderBars(target, rows, field, limit = 8) {
  const counts = sortedCounts(rows, field).slice(0, limit);
  const max = counts[0]?.[1] || 1;
  target.innerHTML = counts.map(([label, value]) => `
    <div class="bar-row">
      <span>${escapeHtml(label)}</span>
      <div class="bar-track"><div class="bar-fill" style="width: ${(value / max) * 100}%"></div></div>
      <strong>${value}</strong>
    </div>
  `).join("") || `<p class="empty">No records match the current filters.</p>`;
}

function renderTable(head, body, rows, headers, raw = false) {
  const visibleHeaders = headers.filter((header) => !state.hiddenColumns.has(header));
  head.innerHTML = visibleHeaders.map((header) => `<th>${escapeHtml(header)}</th>`).join("");
  body.innerHTML = rows.map((row) => `
    <tr>
      ${visibleHeaders.map((header) => {
        const value = raw ? row[header] : row[header];
        const isDate = [FIELD.dateSubmitted, FIELD.submittalReturnExpected, FIELD.submittalReturnActual, FIELD.scheduledRelease, FIELD.released, FIELD.delivery, FIELD.required].includes(header);
        const display = isDate ? excelDate(value) : value;
        const dateConflict = numeric(row[FIELD.delivery]) !== null
          && numeric(row[FIELD.required]) !== null
          && numeric(row[FIELD.delivery]) > numeric(row[FIELD.required])
          && [FIELD.delivery, FIELD.required].includes(header);
        if (header === FIELD.status) {
          return `<td><span class="badge ${statusClass(display)}">${escapeHtml(display)}</span></td>`;
        }
        return `<td class="${dateConflict ? "date-conflict" : ""}">${escapeHtml(display)}</td>`;
      }).join("")}
    </tr>
  `).join("");
}

function displayValue(row, header) {
  if (header === FIELD.system) return row[FIELD.system] ?? row[LEGACY_ROOM_SYSTEM_FIELD] ?? "";
  const value = row[header];
  if (header === FIELD.qtyDelivered) return quantityDelivered(row);
  if (header === FIELD.deliveries) return deliveriesForExport(row);
  if (header === FIELD.submittalFiles) return submittalFiles(value).map((file) => clean(file.name)).filter(Boolean).join(", ");
  if (header === FIELD.isReleased) return value ? "Released" : "";
  if (header === FIELD.critical) return value ? "Critical" : "";
  if (header === FIELD.delivered) return value ? "Delivered" : "";
  if (header === FIELD.unitPricePo) return clean(value) ? formattedDeliveryMoney(value) : "";
  return [FIELD.dateSubmitted, FIELD.submittalReturnExpected, FIELD.submittalReturnActual, FIELD.scheduledRelease, FIELD.released, FIELD.delivery, FIELD.required].includes(header) ? excelDate(value) : value;
}

function sortValue(row, header) {
  if (header === FIELD.qtyDelivered) return quantityDelivered(row);
  if (header === FIELD.isReleased) return row[FIELD.isReleased] ? 1 : 0;
  if (header === FIELD.critical) return row[FIELD.critical] ? 1 : 0;
  if (header === FIELD.delivered) return row[FIELD.delivered] ? 1 : 0;
  if ([FIELD.quantity, FIELD.unitPricePo, FIELD.dateSubmitted, FIELD.submittalReturnExpected, FIELD.submittalReturnActual, FIELD.submittalReviewExpected, FIELD.submittalReviewActual, FIELD.scheduledRelease, FIELD.released, FIELD.delivery, FIELD.required, FIELD.lead, FIELD.remaining].includes(header)) {
    const value = numeric(row[header]);
    return value === null ? Number.POSITIVE_INFINITY : value;
  }
  return normalizeKey(displayValue(row, header));
}

function dateConflict(row, header) {
  return numeric(row[FIELD.delivery]) !== null
    && numeric(row[FIELD.required]) !== null
    && numeric(row[FIELD.delivery]) > numeric(row[FIELD.required])
    && [FIELD.delivery, FIELD.required].includes(header);
}

function logHeaders() {
  return [FIELD.drawing, FIELD.tag, FIELD.pipeCategory, FIELD.category, FIELD.type, FIELD.endConnection, FIELD.item, FIELD.quantity, FIELD.units, FIELD.unitPricePo, FIELD.qtyDelivered, FIELD.spec, FIELD.provider, FIELD.neemResponsibleParty, FIELD.buyoutGroup, FIELD.poNumber, FIELD.area, FIELD.room, FIELD.system, FIELD.submittal, FIELD.dateSubmitted, FIELD.submittalFiles, FIELD.submittalReviewExpected, FIELD.submittalReturnExpected, FIELD.submittalReturnActual, FIELD.submittalReviewActual, FIELD.status, FIELD.scheduledRelease, FIELD.isReleased, FIELD.released, FIELD.lead, FIELD.delivery, FIELD.required, FIELD.critical, FIELD.delivered, FIELD.deliveries, FIELD.stored, FIELD.remaining, FIELD.importNotes, FIELD.notes];
}

function orderedLogHeaders() {
  const defaults = logHeaders();
  const ordered = state.columnOrder.filter((header) => defaults.includes(header));
  const missing = defaults.filter((header) => !ordered.includes(header));
  if (missing.includes(FIELD.poNumber)) {
    const buyoutIndex = ordered.indexOf(FIELD.buyoutGroup);
    ordered.splice(buyoutIndex === -1 ? ordered.length : buyoutIndex + 1, 0, FIELD.poNumber);
  }
  if (missing.includes(FIELD.neemResponsibleParty)) {
    const providerIndex = ordered.indexOf(FIELD.provider);
    ordered.splice(providerIndex === -1 ? ordered.length : providerIndex + 1, 0, FIELD.neemResponsibleParty);
  }
  const complete = [...ordered, ...missing.filter((header) => ![FIELD.poNumber, FIELD.neemResponsibleParty].includes(header))];
  return [FIELD.item, ...complete.filter((header) => header !== FIELD.item)];
}

function columnOptions(header) {
  if (header === FIELD.provider) return cleanSupplierList(state.adminLists.suppliers || []);
  if (header === FIELD.status) return state.adminLists.statuses;
  if (header === FIELD.buyoutGroup) return buyoutGroupsForProject().map((group) => group.name);
  return [...new Set(state.rows.map((row) => clean(displayValue(row, header))).filter(Boolean))]
    .sort((a, b) => a.localeCompare(b));
}

function listIdForColumn(header) {
  return `list-${header.replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "").toLowerCase()}`;
}

function visibleLogHeaders() {
  return orderedLogHeaders().filter((header) => header === FIELD.item || !state.hiddenColumns.has(header));
}

function columnWidth(header) {
  const value = Number(state.columnWidths[header]);
  const defaultWidth = DEFAULT_WIDE_COLUMN_WIDTHS[header] || DEFAULT_COLUMN_WIDTH;
  return Number.isFinite(value) ? Math.min(Math.max(value, MIN_COLUMN_WIDTH), MAX_COLUMN_WIDTH) : defaultWidth;
}

function tableWidth(headers = visibleLogHeaders()) {
  return ACTION_COLUMN_WIDTH + headers.reduce((total, header) => total + columnWidth(header), 0);
}

function columnStyle(header) {
  return `width: ${columnWidth(header)}px; min-width: ${columnWidth(header)}px; max-width: ${columnWidth(header)}px;`;
}

function filterText(filter) {
  if (filter && typeof filter === "object" && !Array.isArray(filter)) return clean(filter.text);
  return clean(filter);
}

function filterSelections(filter) {
  if (!filter || typeof filter !== "object" || Array.isArray(filter)) return [];
  return Array.isArray(filter.selected) ? filter.selected.map(clean).filter(Boolean) : [];
}

function hasLogFilter(filter) {
  return Boolean(filterText(filter) || filterSelections(filter).length);
}

function setLogFilterText(header, text) {
  const selected = filterSelections(state.logColumnFilters[header]);
  const cleanedText = clean(text);
  state.logColumnFilters[header] = selected.length ? { text: cleanedText, selected } : cleanedText;
}

function toggleLogFilterSelection(header, value) {
  const text = filterText(state.logColumnFilters[header]);
  const selected = new Set(filterSelections(state.logColumnFilters[header]));
  if (selected.has(value)) {
    selected.delete(value);
  } else {
    selected.add(value);
  }
  const selectedValues = [...selected].sort((a, b) => a.localeCompare(b));
  state.logColumnFilters[header] = selectedValues.length ? { text, selected: selectedValues } : text;
}

function clearLogFilterSelections(header) {
  state.logColumnFilters[header] = filterText(state.logColumnFilters[header]);
}

function getLogRows() {
  const activeFilters = Object.entries(state.logColumnFilters)
    .filter(([, value]) => hasLogFilter(value));

  let rows = state.filtered.filter((row) => activeFilters.every(([header, value]) => {
    const text = filterText(value);
    const selected = filterSelections(value);
    if (header === FIELD.required) return matchesRequiredDateRange(row, text);
    if (header === FIELD.isReleased) return text === "true" ? Boolean(row[FIELD.isReleased]) : !Boolean(row[FIELD.isReleased]);
    if (header === FIELD.critical) return text === "true" ? Boolean(row[FIELD.critical]) : !Boolean(row[FIELD.critical]);
    const display = clean(displayValue(row, header));
    const textMatches = !text || normalizeKey(display).includes(normalizeKey(text));
    const selectionMatches = !selected.length || selected.some((selection) => normalizeKey(display) === normalizeKey(selection));
    return textMatches && selectionMatches;
  }));

  if (state.logSort.column) {
    const { column, direction } = state.logSort;
    rows = [...rows].sort((a, b) => {
      const aValue = sortValue(a, column);
      const bValue = sortValue(b, column);
      const result = typeof aValue === "number" && typeof bValue === "number"
        ? aValue - bValue
        : String(aValue).localeCompare(String(bValue));
      return direction === "asc" ? result : -result;
    });
  }

  return [
    ...rows.filter((row) => !materialItemIsSubmitted(row)),
    ...rows.filter((row) => materialItemIsSubmitted(row)),
  ];
}

function logPageDetails() {
  const rows = getLogRows();
  const totalPages = Math.max(1, Math.ceil(rows.length / state.logPageSize));
  state.logPage = Math.min(Math.max(state.logPage, 1), totalPages);
  const start = (state.logPage - 1) * state.logPageSize;
  return { rows, totalPages, start, pageRows: rows.slice(start, start + state.logPageSize) };
}

function getPagedLogRows() {
  return logPageDetails().pageRows;
}

function renderLogPagination() {
  if (!els.logPagination) return;
  const { rows, totalPages, start, pageRows } = logPageDetails();
  const first = rows.length ? start + 1 : 0;
  const last = start + pageRows.length;
  els.logPageSummary.textContent = rows.length ? `Showing ${first}-${last} of ${rows.length} items` : "No matching items";
  els.logPageNumber.textContent = `Page ${state.logPage} of ${totalPages}`;
  els.logPageSize.value = String(state.logPageSize);
  els.logPreviousPage.disabled = state.logPage <= 1;
  els.logNextPage.disabled = state.logPage >= totalPages;
}

function saveLogControls() {
  localStorage.setItem(LOG_FILTER_PREF_KEY, JSON.stringify(state.logColumnFilters));
  localStorage.setItem(LOG_SORT_PREF_KEY, JSON.stringify(state.logSort));
}

function savedViewsStorageKey() {
  return `${SAVED_VIEWS_PREF_KEY}:${state.currentUser?.id || "local"}`;
}

function loadSavedViews() {
  state.savedViews = safeJsonParse(localStorage.getItem(savedViewsStorageKey()), []);
  renderSavedViews();
}

function renderSavedViews() {
  if (!els.savedViewSelect) return;
  const current = els.savedViewSelect.value;
  els.savedViewSelect.innerHTML = `<option value="">Saved Views</option>${state.savedViews.map((view) => (
    `<option value="${escapeHtml(view.id)}">${escapeHtml(view.name)}</option>`
  )).join("")}`;
  if (state.savedViews.some((view) => view.id === current)) els.savedViewSelect.value = current;
  els.deleteView.disabled = !els.savedViewSelect.value;
}

function saveCurrentView() {
  const name = clean(prompt("Name this saved view:"));
  if (!name) return;
  const existing = state.savedViews.find((view) => normalizeKey(view.name) === normalizeKey(name));
  const view = {
    id: existing?.id || `view-${Date.now()}`,
    name,
    projectId: state.activeProjectId,
    search: els.search.value,
    status: els.status.value,
    area: els.area.value,
    provider: els.provider.value,
    timing: els.timing.value,
    columnFilters: state.logColumnFilters,
    sort: state.logSort,
    hiddenColumns: [...state.hiddenColumns],
    columnOrder: state.columnOrder,
    columnWidths: state.columnWidths,
  };
  state.savedViews = existing
    ? state.savedViews.map((item) => item.id === existing.id ? view : item)
    : [...state.savedViews, view];
  localStorage.setItem(savedViewsStorageKey(), JSON.stringify(state.savedViews));
  renderSavedViews();
  els.savedViewSelect.value = view.id;
  els.deleteView.disabled = false;
}

function applySavedView(viewId) {
  const view = state.savedViews.find((item) => item.id === viewId);
  if (!view) return;
  if (view.projectId && view.projectId !== state.activeProjectId) {
    alert("That saved view belongs to another project. Switch projects before opening it.");
    return;
  }
  els.search.value = view.search || "";
  els.status.value = view.status || "all";
  els.area.value = view.area || "all";
  els.provider.value = view.provider || "all";
  els.timing.value = view.timing || "all";
  state.logColumnFilters = view.columnFilters || {};
  state.logSort = view.sort || { column: null, direction: "asc" };
  state.hiddenColumns = new Set(view.hiddenColumns || []);
  state.columnOrder = view.columnOrder || [];
  state.columnWidths = view.columnWidths || {};
  saveLogControls();
  saveColumnPrefs();
  localStorage.setItem(COLUMN_ORDER_PREF_KEY, JSON.stringify(state.columnOrder));
  localStorage.setItem(COLUMN_WIDTH_PREF_KEY, JSON.stringify(state.columnWidths));
  state.filtered = state.rows.filter(matchesFilters);
  renderColumnMenu();
  render();
  setView("log");
}

function deleteSavedView() {
  const id = els.savedViewSelect.value;
  const view = state.savedViews.find((item) => item.id === id);
  if (!view || !confirm(`Delete the saved view "${view.name}"?`)) return;
  state.savedViews = state.savedViews.filter((item) => item.id !== id);
  localStorage.setItem(savedViewsStorageKey(), JSON.stringify(state.savedViews));
  renderSavedViews();
}

function syncTopScrollbarWidth() {
  if (!els.tableShell || !els.tableScrollTopInner) return;
  els.tableScrollTopInner.style.width = `${els.tableShell.scrollWidth}px`;
  if (els.tableScrollTop) {
    els.tableScrollTop.scrollLeft = els.tableShell.scrollLeft;
  }
}

function bindTableScrollbars() {
  if (!els.tableShell || !els.tableScrollTop) return;
  let syncing = false;
  els.tableShell.addEventListener("scroll", () => {
    if (syncing) return;
    syncing = true;
    els.tableScrollTop.scrollLeft = els.tableShell.scrollLeft;
    syncing = false;
  });
  els.tableScrollTop.addEventListener("scroll", () => {
    if (syncing) return;
    syncing = true;
    els.tableShell.scrollLeft = els.tableScrollTop.scrollLeft;
    syncing = false;
  });
  window.addEventListener("resize", syncTopScrollbarWidth);
}

function closeColumnFilterMenus(exceptId = "") {
  els.logHead.querySelectorAll(".column-filter-menu").forEach((menu) => {
    if (menu.id !== exceptId) menu.hidden = true;
  });
}

function openColumnFilterMenu(menuId) {
  const menu = document.getElementById(menuId);
  if (!menu) return;
  closeColumnFilterMenus(menuId);
  menu.hidden = false;
}

function saveColumnLayoutPrefs() {
  localStorage.setItem(COLUMN_ORDER_PREF_KEY, JSON.stringify(orderedLogHeaders()));
  localStorage.setItem(COLUMN_WIDTH_PREF_KEY, JSON.stringify(state.columnWidths));
}

function keepColumnMenuOpen() {
  if (!els.columnsDialog.open) els.columnsDialog.showModal();
  els.columnToggle.setAttribute("aria-expanded", "true");
}

function closeColumnsDialog() {
  if (els.columnsDialog.open) els.columnsDialog.close();
  els.columnToggle.setAttribute("aria-expanded", "false");
}

function moveColumn(sourceHeader, targetHeader) {
  if (!sourceHeader || !targetHeader || sourceHeader === targetHeader || sourceHeader === FIELD.item || targetHeader === FIELD.item) return;
  const headers = orderedLogHeaders();
  const sourceIndex = headers.indexOf(sourceHeader);
  const targetIndex = headers.indexOf(targetHeader);
  if (sourceIndex === -1 || targetIndex === -1) return;
  headers.splice(sourceIndex, 1);
  headers.splice(targetIndex, 0, sourceHeader);
  state.columnOrder = headers;
  saveColumnLayoutPrefs();
  renderLog();
  renderColumnMenu();
  keepColumnMenuOpen();
}

function moveColumnByStep(header, direction) {
  if (header === FIELD.item) return;
  const headers = orderedLogHeaders();
  const index = headers.indexOf(header);
  const nextIndex = index + direction;
  if (index === -1 || nextIndex < 0 || nextIndex >= headers.length) return;
  [headers[index], headers[nextIndex]] = [headers[nextIndex], headers[index]];
  state.columnOrder = headers;
  saveColumnLayoutPrefs();
  renderLog();
  renderColumnMenu();
  keepColumnMenuOpen();
}

function moveColumnBefore(sourceHeader, targetHeader) {
  if (!sourceHeader) return;
  if (sourceHeader === targetHeader || sourceHeader === FIELD.item || targetHeader === FIELD.item) return;
  const headers = orderedLogHeaders();
  const sourceIndex = headers.indexOf(sourceHeader);
  if (sourceIndex === -1) return;
  headers.splice(sourceIndex, 1);
  if (targetHeader === "__end") {
    headers.push(sourceHeader);
  } else {
    const targetIndex = headers.indexOf(targetHeader);
    headers.splice(targetIndex === -1 ? headers.length : targetIndex, 0, sourceHeader);
  }
  state.columnOrder = headers;
  saveColumnLayoutPrefs();
  renderLog();
  renderColumnMenu();
  keepColumnMenuOpen();
}

function moveColumnToDropPosition(sourceHeader, targetHeader, placeAfter) {
  if (!sourceHeader || !targetHeader || sourceHeader === targetHeader || sourceHeader === FIELD.item || targetHeader === FIELD.item) return;
  const headers = orderedLogHeaders();
  const sourceIndex = headers.indexOf(sourceHeader);
  if (sourceIndex === -1) return;
  headers.splice(sourceIndex, 1);
  const targetIndex = headers.indexOf(targetHeader);
  if (targetIndex === -1) return;
  headers.splice(targetIndex + (placeAfter ? 1 : 0), 0, sourceHeader);
  state.columnOrder = headers;
  saveColumnLayoutPrefs();
  renderLog();
  renderColumnMenu();
  keepColumnMenuOpen();
}

function bindColumnDragAndResize() {
  let resizing = null;

  const finishResize = () => {
    if (!resizing) return;
    saveColumnLayoutPrefs();
    resizing = null;
    document.body.classList.remove("is-resizing-column");
    document.removeEventListener("pointermove", handleResizeMove);
    document.removeEventListener("pointerup", finishResize);
    syncTopScrollbarWidth();
  };

  function handleResizeMove(event) {
    if (!resizing) return;
    const width = Math.min(Math.max(resizing.startWidth + event.clientX - resizing.startX, MIN_COLUMN_WIDTH), MAX_COLUMN_WIDTH);
    state.columnWidths[resizing.header] = width;
    els.logHead.querySelectorAll(`[data-header-column="${escapeCssIdentifier(resizing.header)}"]`).forEach((cell) => {
      cell.style.width = `${width}px`;
      cell.style.minWidth = `${width}px`;
      cell.style.maxWidth = `${width}px`;
    });
    els.logBody.querySelectorAll(`[data-cell-column="${escapeCssIdentifier(resizing.header)}"]`).forEach((cell) => {
      cell.style.width = `${width}px`;
      cell.style.minWidth = `${width}px`;
      cell.style.maxWidth = `${width}px`;
    });
    const table = els.tableShell?.querySelector("table");
    if (table) table.style.width = `${tableWidth()}px`;
    syncTopScrollbarWidth();
  }

  els.logHead.querySelectorAll("[data-resize-column]").forEach((handle) => {
    handle.addEventListener("pointerdown", (event) => {
      event.preventDefault();
      event.stopPropagation();
      resizing = {
        header: handle.dataset.resizeColumn,
        startX: event.clientX,
        startWidth: columnWidth(handle.dataset.resizeColumn),
      };
      document.body.classList.add("is-resizing-column");
      document.addEventListener("pointermove", handleResizeMove);
      document.addEventListener("pointerup", finishResize);
    });
  });

  els.logHead.querySelectorAll("[data-drag-column]").forEach((handle) => {
    handle.addEventListener("dragstart", (event) => {
      const headerCell = handle.closest("[data-header-column]");
      if (!headerCell) return;
      headerCell.classList.add("is-dragging");
      event.dataTransfer.effectAllowed = "move";
      event.dataTransfer.setData("text/plain", handle.dataset.dragColumn);
    });
    handle.addEventListener("dragend", () => {
      handle.closest("[data-header-column]")?.classList.remove("is-dragging");
      els.logHead.querySelectorAll(".is-drop-target").forEach((cell) => cell.classList.remove("is-drop-target"));
    });
  });

  els.logHead.querySelectorAll("[data-header-column]").forEach((headerCell) => {
    headerCell.addEventListener("dragover", (event) => {
      event.preventDefault();
      headerCell.classList.add("is-drop-target");
      event.dataTransfer.dropEffect = "move";
    });
    headerCell.addEventListener("dragleave", () => {
      headerCell.classList.remove("is-drop-target");
    });
    headerCell.addEventListener("drop", (event) => {
      event.preventDefault();
      headerCell.classList.remove("is-drop-target");
      moveColumn(event.dataTransfer.getData("text/plain"), headerCell.dataset.headerColumn);
    });
  });
}

function renderLogHead() {
  const headers = visibleLogHeaders();
  els.logHead.innerHTML = `
    <th class="action-header" style="width: ${ACTION_COLUMN_WIDTH}px; min-width: ${ACTION_COLUMN_WIDTH}px; max-width: ${ACTION_COLUMN_WIDTH}px;">
      <div class="th-control">
        <span>Actions</span>
        <label class="bulk-select-all">
          <input type="checkbox" data-bulk-select-visible aria-label="Select all visible rows" />
          <span>Select visible</span>
        </label>
      </div>
    </th>
    ${headers.map((header) => {
    const isSorted = state.logSort.column === header;
    const indicator = isSorted ? (state.logSort.direction === "asc" ? "ASC" : "DESC") : "";
    const hasAutocomplete = AUTOCOMPLETE_FILTERS.has(header);
    const datalistId = listIdForColumn(header);
    const options = hasAutocomplete ? columnOptions(header) : [];
    const selectedOptions = filterSelections(state.logColumnFilters[header]);
    let filterControl = hasAutocomplete
      ? `
        <div class="column-filter-combo">
          <input class="column-filter-input" data-filter-column="${escapeHtml(header)}" data-filter-menu="${escapeHtml(datalistId)}" value="${escapeHtml(filterText(state.logColumnFilters[header]))}" placeholder="Filter" autocomplete="off" />
          <button class="filter-menu-button" type="button" data-filter-menu-toggle="${escapeHtml(datalistId)}" aria-label="Show ${escapeHtml(header)} filter options">▾</button>
          <div class="column-filter-menu" id="${escapeHtml(datalistId)}" hidden>
            ${selectedOptions.length ? `<button class="filter-clear-button" type="button" data-filter-clear="${escapeHtml(header)}">Clear selected (${selectedOptions.length})</button>` : ""}
            ${options.map((value) => `
              <label class="column-filter-option">
                <input type="checkbox" data-filter-option="${escapeHtml(header)}" data-filter-value="${escapeHtml(value)}" ${selectedOptions.includes(value) ? "checked" : ""} />
                <span>${escapeHtml(value)}</span>
              </label>
            `).join("") || `<span>No values yet</span>`}
          </div>
        </div>
      `
      : `
        <input class="column-filter-input" data-filter-column="${escapeHtml(header)}" value="${escapeHtml(filterText(state.logColumnFilters[header]))}" placeholder="Filter" />
      `;
    if (header === FIELD.required) {
      filterControl = `
        <select class="column-filter-input" data-filter-column="${escapeHtml(header)}">
          ${requiredDateRangeOptions().map(([value, label]) => `<option value="${escapeHtml(value)}" ${filterText(state.logColumnFilters[header]) === value ? "selected" : ""}>${escapeHtml(label)}</option>`).join("")}
        </select>
      `;
    }
    if (header === FIELD.critical) {
      filterControl = `
        <select class="column-filter-input" data-filter-column="${escapeHtml(header)}">
          <option value="" ${filterText(state.logColumnFilters[header]) ? "" : "selected"}>All items</option>
          <option value="true" ${filterText(state.logColumnFilters[header]) === "true" ? "selected" : ""}>Critical only</option>
          <option value="false" ${filterText(state.logColumnFilters[header]) === "false" ? "selected" : ""}>Not critical</option>
        </select>
      `;
    }
    if (header === FIELD.isReleased) {
      filterControl = `
        <select class="column-filter-input" data-filter-column="${escapeHtml(header)}">
          <option value="" ${filterText(state.logColumnFilters[header]) ? "" : "selected"}>All items</option>
          <option value="true" ${filterText(state.logColumnFilters[header]) === "true" ? "selected" : ""}>Released only</option>
          <option value="false" ${filterText(state.logColumnFilters[header]) === "false" ? "selected" : ""}>Not released</option>
        </select>
      `;
    }
    return `
      <th class="resizable-header ${header === FIELD.item ? "pinned-item-header" : ""}" data-header-column="${escapeHtml(header)}" style="${columnStyle(header)}">
        <div class="th-control">
          ${header === FIELD.item ? `<span class="column-pin-indicator" title="Pinned column" aria-label="Pinned column">PIN</span>` : `<span class="column-drag-handle" draggable="true" data-drag-column="${escapeHtml(header)}" title="Drag to move column" aria-label="Drag to move ${escapeHtml(header)} column">::</span>`}
          <button class="sort-button" type="button" data-sort-column="${escapeHtml(header)}">
            <span>${escapeHtml(header)}</span>
            <span class="sort-indicator">${indicator}</span>
          </button>
          ${filterControl}
        </div>
        <span class="column-resize-handle" data-resize-column="${escapeHtml(header)}" aria-hidden="true"></span>
      </th>
    `;
  }).join("")}
  `;

  els.logHead.querySelectorAll("[data-sort-column]").forEach((button) => {
    button.addEventListener("click", () => {
      const column = button.dataset.sortColumn;
      if (state.logSort.column === column) {
        state.logSort.direction = state.logSort.direction === "asc" ? "desc" : "asc";
      } else {
        state.logSort = { column, direction: "asc" };
      }
      saveLogControls();
      state.logPage = 1;
      renderLog();
    });
  });

  els.logHead.querySelectorAll("[data-filter-column]").forEach((input) => {
    const updateFilter = () => {
      setLogFilterText(input.dataset.filterColumn, input.value);
      saveLogControls();
      state.logPage = 1;
      renderLogBody();
      renderLogPagination();
    };
    input.addEventListener("input", updateFilter);
    input.addEventListener("change", updateFilter);
    input.addEventListener("focus", () => {
      if (input.dataset.filterMenu) openColumnFilterMenu(input.dataset.filterMenu);
    });
    input.addEventListener("click", () => {
      if (input.dataset.filterMenu) openColumnFilterMenu(input.dataset.filterMenu);
    });
  });

  els.logHead.querySelectorAll("[data-filter-menu-toggle]").forEach((button) => {
    button.addEventListener("click", () => {
      openColumnFilterMenu(button.dataset.filterMenuToggle);
    });
  });

  els.logHead.querySelectorAll("[data-filter-option]").forEach((button) => {
    button.addEventListener("change", () => {
      toggleLogFilterSelection(button.dataset.filterOption, button.dataset.filterValue);
      saveLogControls();
      state.logPage = 1;
      renderLogHead();
      renderLogBody();
      renderLogPagination();
      openColumnFilterMenu(listIdForColumn(button.dataset.filterOption));
    });
  });

  els.logHead.querySelectorAll("[data-filter-clear]").forEach((button) => {
    button.addEventListener("click", () => {
      clearLogFilterSelections(button.dataset.filterClear);
      saveLogControls();
      state.logPage = 1;
      renderLogHead();
      renderLogBody();
      renderLogPagination();
      openColumnFilterMenu(listIdForColumn(button.dataset.filterClear));
    });
  });

  const visibleKeys = selectedVisibleRowKeys();
  const selectVisible = els.logHead.querySelector("[data-bulk-select-visible]");
  if (selectVisible) {
    selectVisible.checked = Boolean(visibleKeys.length) && visibleKeys.every((key) => state.selectedBulkRows.has(key));
    selectVisible.indeterminate = visibleKeys.some((key) => state.selectedBulkRows.has(key)) && !selectVisible.checked;
    selectVisible.addEventListener("change", () => toggleVisibleBulkRows(selectVisible.checked));
  }

  bindColumnDragAndResize();
}

function tabbableLogHeaders() {
  return visibleLogHeaders().filter((header) => ![FIELD.qtyDelivered, FIELD.deliveries, FIELD.notes, FIELD.poNumber].includes(header));
}

function bulkEditableHeaders() {
  return visibleLogHeaders().filter((header) => !BULK_EDIT_EXCLUDED_FIELDS.has(header));
}

function selectedVisibleRowKeys() {
  return getPagedLogRows().map(rowKey);
}

function cleanBulkSelection() {
  const validKeys = new Set(state.rows.map(rowKey));
  state.selectedBulkRows = new Set([...state.selectedBulkRows].filter((key) => validKeys.has(key)));
}

function selectedBulkRows() {
  cleanBulkSelection();
  return state.rows.filter((row) => state.selectedBulkRows.has(rowKey(row)));
}

function renderBulkEditPanel() {
  if (!els.bulkSelectionCount || !els.bulkColumnList) return;
  cleanBulkSelection();
  const selectedCount = state.selectedBulkRows.size;
  const headers = bulkEditableHeaders();
  els.bulkSelectionCount.textContent = `${selectedCount} row${selectedCount === 1 ? "" : "s"} selected`;
  if (els.bulkAddNote) els.bulkAddNote.disabled = !canEditSharedData() || selectedCount === 0;
  if (els.bulkDelete) els.bulkDelete.disabled = !canEditSharedData() || selectedCount === 0;
  if (els.createSubmittal) els.createSubmittal.disabled = !canEditSharedData() || selectedCount === 0;
  els.bulkColumnList.innerHTML = headers.map((header) => `
    <label>
      <input type="checkbox" value="${escapeHtml(header)}" ${state.selectedBulkColumns.has(header) ? "checked" : ""} />
      <span>${escapeHtml(header)}</span>
    </label>
  `).join("");
  els.bulkColumnList.querySelectorAll("input[type='checkbox']").forEach((checkbox) => {
    checkbox.addEventListener("change", () => {
      if (checkbox.checked) {
        state.selectedBulkColumns.add(checkbox.value);
      } else {
        state.selectedBulkColumns.delete(checkbox.value);
      }
    });
  });
}

function openBulkNoteDialog() {
  if (!requireSharedEditing()) return;
  const rows = selectedBulkRows();
  if (!rows.length) {
    alert("Select at least one row first.");
    return;
  }
  els.bulkNoteDialogCount.textContent = `This note will be added to ${rows.length} selected item${rows.length === 1 ? "" : "s"}.`;
  els.bulkNoteInitials.value = clean(state.userInitials).toUpperCase();
  els.bulkNoteText.value = "";
  els.bulkNoteDialog.showModal();
  requestAnimationFrame(() => (els.bulkNoteInitials.value ? els.bulkNoteText : els.bulkNoteInitials).focus());
}

function closeBulkNoteDialog() {
  els.bulkNoteDialog.close();
}

function saveBulkNote() {
  if (!requireSharedEditing()) return;
  const rows = selectedBulkRows();
  const initials = clean(els.bulkNoteInitials.value).toUpperCase();
  const text = clean(els.bulkNoteText.value);
  if (!rows.length || !initials || !text) {
    els.bulkNoteForm.reportValidity();
    return;
  }
  state.userInitials = initials;
  localStorage.setItem(INITIALS_PREF_KEY, initials);
  if (els.userInitialsInput) els.userInitialsInput.value = initials;
  const timestamp = formatNoteTimestamp();
  rows.forEach((row) => {
    const notes = parseNotes(row[FIELD.notes]);
    notes.push({ timestamp, initials, text });
    saveCellEdit(row, FIELD.notes, serializeNotes(notes));
  });
  state.filtered = state.rows.filter(matchesFilters);
  closeBulkNoteDialog();
  renderLog();
  renderDashboard();
  renderProcurement();
}

function toggleVisibleBulkRows(checked) {
  selectedVisibleRowKeys().forEach((key) => {
    if (checked) {
      state.selectedBulkRows.add(key);
    } else {
      state.selectedBulkRows.delete(key);
    }
  });
  renderLog();
}

function clearBulkSelection() {
  state.selectedBulkRows.clear();
  renderLog();
}

function deleteSelectedItems() {
  if (!requireSharedEditing()) return;
  const rows = selectedBulkRows();
  if (!rows.length) {
    alert("Select at least one row first.");
    return;
  }
  const count = rows.length;
  if (!confirm(`Permanently remove ${count} selected item${count === 1 ? "" : "s"} from this project's material log?`)) return;
  const selectedKeys = new Set(rows.map(rowKey));
  rows.forEach((row) => {
    const label = clean(row[FIELD.tag]) || clean(row[FIELD.item]) || "Material item";
    recordActivity(row, "Item", label, null, "removed");
    state.deletedRowKeys.add(rowKey(row));
  });
  state.rows = state.rows.filter((row) => !selectedKeys.has(rowKey(row)));
  state.selectedBulkRows.clear();
  saveDeletedItems();
  localStorage.setItem(ADDED_ITEMS_PREF_KEY, JSON.stringify(state.rows.filter(isAddedRow)));
  saveRowOrder();
  state.filtered = state.rows.filter(matchesFilters);
  renderLog();
  renderDashboard();
  renderProcurement();
  setSyncStatus(`Deleted ${count} item${count === 1 ? "" : "s"} - saving...`, "pending");
}

function bulkNormalizedValue(header, value) {
  const text = clean(value);
  if (header === FIELD.provider) return canonicalSupplierName(text) || text;
  if (header === FIELD.category) return canonicalCategoryName(text);
  if ([FIELD.isReleased, FIELD.critical, FIELD.delivered].includes(header)) {
    return ["YES", "TRUE", "Y", "1", "CHECKED", "RELEASED", "CRITICAL", "DELIVERED"].includes(normalizeKey(text));
  }
  return normalizeEditedValue(header, value);
}

function applyBulkEdit() {
  if (!requireSharedEditing()) return;
  const rows = selectedBulkRows();
  const headers = [...state.selectedBulkColumns].filter((header) => bulkEditableHeaders().includes(header));
  if (!rows.length) {
    alert("Select at least one row first.");
    return;
  }
  if (!headers.length) {
    alert("Select at least one column to update.");
    return;
  }
  const value = els.bulkEditValue.value;
  if (headers.includes(FIELD.category) && canonicalCategoryName(value) === undefined) {
    alert("Select a category from the standardized list. Ask an Admin to add a new category if needed.");
    return;
  }
  if (!confirm(`Apply this value to ${headers.length} column(s) across ${rows.length} selected row(s)?`)) return;
  rows.forEach((row) => {
    headers.forEach((header) => {
      saveCellEdit(row, header, bulkNormalizedValue(header, value));
    });
  });
  state.filtered = state.rows.filter(matchesFilters);
  loadAdminLists();
  populateGlobalFilters();
  renderColumnMenu();
  render();
}

function focusLogField(rowKeyValue, header) {
  const escapeSelector = (value) => (window.CSS?.escape ? CSS.escape(value) : String(value).replace(/"/g, '\\"'));
  const selector = `[data-log-field-row="${escapeSelector(rowKeyValue)}"][data-log-field-column="${escapeSelector(header)}"]`;
  const target = els.logBody.querySelector(selector);
  if (!target) return;
  target.focus();
  target.scrollIntoView({ block: "nearest", inline: "nearest" });
  if (target.isContentEditable) {
    const range = document.createRange();
    range.selectNodeContents(target);
    range.collapse(false);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
  }
}

function focusDirectionalLogField(rowKeyValue, header, rowOffset = 0, columnOffset = 0) {
  const rows = getPagedLogRows();
  const headers = tabbableLogHeaders();
  const rowIndex = rows.findIndex((row) => rowKey(row) === rowKeyValue);
  const columnIndex = headers.indexOf(header);
  if (rowIndex === -1 || columnIndex === -1) return;
  const nextRowIndex = Math.min(Math.max(rowIndex + rowOffset, 0), rows.length - 1);
  const nextColumnIndex = Math.min(Math.max(columnIndex + columnOffset, 0), headers.length - 1);
  requestAnimationFrame(() => focusLogField(rowKey(rows[nextRowIndex]), headers[nextColumnIndex]));
}

function focusAdjacentLogField(rowKeyValue, header, direction = 1) {
  const rows = getPagedLogRows();
  const headers = tabbableLogHeaders();
  const positions = [];
  rows.forEach((row) => {
    headers.forEach((fieldHeader) => {
      positions.push({ rowKeyValue: rowKey(row), header: fieldHeader });
    });
  });
  if (!positions.length) return;
  const currentIndex = positions.findIndex((position) => position.rowKeyValue === rowKeyValue && position.header === header);
  const fallbackIndex = direction > 0 ? 0 : positions.length - 1;
  const nextIndex = currentIndex === -1
    ? fallbackIndex
    : Math.min(Math.max(currentIndex + direction, 0), positions.length - 1);
  const next = positions[nextIndex];
  requestAnimationFrame(() => focusLogField(next.rowKeyValue, next.header));
}

function logArrowOffset(key) {
  if (key === "ArrowLeft") return { rowOffset: 0, columnOffset: -1 };
  if (key === "ArrowRight") return { rowOffset: 0, columnOffset: 1 };
  if (key === "ArrowUp") return { rowOffset: -1, columnOffset: 0 };
  if (key === "ArrowDown") return { rowOffset: 1, columnOffset: 0 };
  return null;
}

function moveLogFieldWithArrow(event, rowKeyValue, header) {
  const offset = logArrowOffset(event.key);
  if (!offset) return false;
  event.preventDefault();
  focusDirectionalLogField(rowKeyValue, header, offset.rowOffset, offset.columnOffset);
  return true;
}

function bindLogFieldTabbing() {
  els.logBody.querySelectorAll("[data-log-field-row]").forEach((control) => {
    control.addEventListener("focus", () => markActiveEditing(control.dataset.logFieldRow, control.dataset.logFieldColumn));
    control.addEventListener("blur", () => clearActiveEditing());
    if (control.isContentEditable) return;
    if (control.matches("[data-provider-row]")) return;
    if (control.matches("[data-category-row]")) return;
    if (control.matches("[data-buyout-group-row]")) return;
    control.addEventListener("keydown", (event) => {
      if (moveLogFieldWithArrow(event, control.dataset.logFieldRow, control.dataset.logFieldColumn)) return;
      if (event.key === "Tab") {
        event.preventDefault();
        focusAdjacentLogField(control.dataset.logFieldRow, control.dataset.logFieldColumn, event.shiftKey ? -1 : 1);
      }
    });
  });
}

function editingPresenceList() {
  if (!state.editingChannel) return [];
  return Object.values(state.editingChannel.presenceState())
    .flat()
    .filter((presence) => presence?.rowKey && presence.userId !== state.currentUser?.id);
}

function updateEditingIndicators() {
  state.activeEditors = editingPresenceList();
  els.logBody?.querySelectorAll("tr[data-row-key]").forEach((rowElement) => {
    const editors = state.activeEditors.filter((presence) => (
      presence.projectId === state.activeProjectId && presence.rowKey === rowElement.dataset.rowKey
    ));
    rowElement.classList.toggle("is-being-edited", editors.length > 0);
    const indicator = rowElement.querySelector("[data-editing-indicator]");
    if (indicator) indicator.textContent = editors.length ? `${editors[0].email || "Another user"} editing` : "";
  });
}

async function markActiveEditing(rowKeyValue, field) {
  if (!state.editingChannel) return;
  await state.editingChannel.track({
    userId: state.currentUser?.id,
    email: state.currentUser?.email,
    projectId: state.activeProjectId,
    rowKey: rowKeyValue,
    field,
    onlineAt: new Date().toISOString(),
  });
}

async function clearActiveEditing() {
  if (!state.editingChannel) return;
  await state.editingChannel.track({ userId: state.currentUser?.id, email: state.currentUser?.email, rowKey: "" });
}

function initializeEditingPresence() {
  if (!state.supabaseClient || !state.currentUser) return;
  state.editingChannel = state.supabaseClient.channel("equipment-material-editing", {
    config: { presence: { key: state.currentUser.id } },
  });
  state.editingChannel
    .on("presence", { event: "sync" }, updateEditingIndicators)
    .subscribe(async (status) => {
      if (status === "SUBSCRIBED") await clearActiveEditing();
    });
}

function commitEditableCell(cell) {
  if (!canEditSharedData()) return false;
  const row = state.rows.find((candidate) => rowKey(candidate) === cell.dataset.editRow);
  if (!row) return false;
  const header = cell.dataset.editColumn;
  const value = normalizeEditedValue(header, cell.textContent);
  if (String(row[header] ?? "") === String(value ?? "")) return true;
  saveCellEdit(row, header, value);
  state.filtered = state.rows.filter(matchesFilters);
  if ([FIELD.provider, FIELD.area, FIELD.status].includes(header)) populateGlobalFilters();
  renderLog();
  return true;
}

function bindEditableCells() {
  els.logBody.querySelectorAll("[data-edit-column]").forEach((cell) => {
    cell.addEventListener("keydown", (event) => {
      if (!canEditSharedData()) return;
      if (event.key === "Enter") {
        event.preventDefault();
        cell.blur();
      }
      if (event.key === "Tab") {
        event.preventDefault();
        const rowKeyValue = cell.dataset.editRow;
        const header = cell.dataset.editColumn;
        cell.dataset.skipBlurCommit = "true";
        commitEditableCell(cell);
        focusAdjacentLogField(rowKeyValue, header, event.shiftKey ? -1 : 1);
      }
      const offset = logArrowOffset(event.key);
      if (offset) {
        event.preventDefault();
        const rowKeyValue = cell.dataset.editRow;
        const header = cell.dataset.editColumn;
        cell.dataset.skipBlurCommit = "true";
        commitEditableCell(cell);
        focusDirectionalLogField(rowKeyValue, header, offset.rowOffset, offset.columnOffset);
      }
    });

    cell.addEventListener("blur", () => {
      if (cell.dataset.skipBlurCommit === "true") return;
      commitEditableCell(cell);
    });
  });
}

function saveActiveEditableCell() {
  if (!canEditSharedData()) return;
  const cell = document.activeElement?.matches?.("[data-edit-column]") ? document.activeElement : null;
  if (!cell) return;
  const row = state.rows.find((candidate) => rowKey(candidate) === cell.dataset.editRow);
  if (!row) return;
  saveCellEdit(row, cell.dataset.editColumn, normalizeEditedValue(cell.dataset.editColumn, cell.textContent));
}

function bindStatusSelects() {
  els.logBody.querySelectorAll("[data-status-row]").forEach((select) => {
    select.addEventListener("change", () => {
      const row = state.rows.find((candidate) => rowKey(candidate) === select.dataset.statusRow);
      if (!row) return;
      saveCellEdit(row, FIELD.status, normalizeEditedValue(FIELD.status, select.value));
      state.filtered = state.rows.filter(matchesFilters);
      renderLog();
      renderDashboard();
      renderProcurement();
      populateGlobalFilters();
    });
  });
}

function saveProviderInput(input) {
  if (!canEditSharedData()) return false;
  const row = state.rows.find((candidate) => rowKey(candidate) === input.dataset.providerRow);
  if (!row) return false;
  const canonical = canonicalSupplierName(input.value);
  if (canonical === undefined) {
    input.value = editableValue(row, FIELD.provider);
    alert("Please choose the matching provider from the dropdown list before saving.");
    return false;
  }
  input.value = canonical || "";
  if (clean(row[FIELD.provider]) === clean(canonical)) return true;
  saveCellEdit(row, FIELD.provider, canonical);
  state.filtered = state.rows.filter(matchesFilters);
  renderAdmin();
  populateGlobalFilters();
  renderColumnMenu();
  renderLog();
  renderDashboard();
  renderProcurement();
  return true;
}

function bindProviderInputs() {
  els.logBody.querySelectorAll("[data-provider-row]").forEach((input) => {
    input.addEventListener("change", () => {
      saveProviderInput(input);
    });

    input.addEventListener("keydown", (event) => {
      if (!canEditSharedData()) return;
      if (event.key === "Enter") {
        event.preventDefault();
        input.blur();
      }
      if (event.key === "Tab") {
        event.preventDefault();
        const rowKeyValue = input.dataset.providerRow;
        saveProviderInput(input);
        focusAdjacentLogField(rowKeyValue, FIELD.provider, event.shiftKey ? -1 : 1);
      }
    });

    input.addEventListener("blur", () => {
      saveProviderInput(input);
    });
  });
}

function saveCategoryInput(input) {
  if (!canEditSharedData()) return false;
  const row = state.rows.find((candidate) => rowKey(candidate) === input.dataset.categoryRow);
  if (!row) return false;
  const canonical = canonicalCategoryName(input.value);
  if (canonical === undefined) {
    input.value = editableValue(row, FIELD.category);
    alert("Please select a category from the standardized list. Ask an Admin to add a new category if needed.");
    return false;
  }
  input.value = canonical || "";
  if (clean(row[FIELD.category]) === clean(canonical)) return true;
  saveCellEdit(row, FIELD.category, canonical);
  state.filtered = state.rows.filter(matchesFilters);
  populateGlobalFilters();
  renderColumnMenu();
  renderLog();
  renderDashboard();
  renderProcurement();
  return true;
}

function bindCategoryInputs() {
  els.logBody.querySelectorAll("[data-category-row]").forEach((input) => {
    input.addEventListener("change", () => saveCategoryInput(input));
    input.addEventListener("keydown", (event) => {
      if (!canEditSharedData()) return;
      if (event.key === "Enter") {
        event.preventDefault();
        input.blur();
      }
      if (event.key === "Tab") {
        event.preventDefault();
        const rowKeyValue = input.dataset.categoryRow;
        if (saveCategoryInput(input)) focusAdjacentLogField(rowKeyValue, FIELD.category, event.shiftKey ? -1 : 1);
      }
    });
    input.addEventListener("blur", () => saveCategoryInput(input));
  });
}

function saveBuyoutGroupInput(input) {
  if (!canEditSharedData()) return false;
  const row = state.rows.find((candidate) => rowKey(candidate) === input.dataset.buyoutGroupRow);
  if (!row) return false;
  const typed = clean(input.value);
  const existing = buyoutGroupByName(typed);
  const value = existing?.name || typed;
  if (clean(row[FIELD.buyoutGroup]) === value) return true;
  const saved = saveCellEdit(row, FIELD.buyoutGroup, value);
  if (!saved) {
    input.value = editableValue(row, FIELD.buyoutGroup);
    return false;
  }
  input.value = editableValue(row, FIELD.buyoutGroup);
  state.filtered = state.rows.filter(matchesFilters);
  renderColumnMenu();
  renderPurchasing();
  renderLog();
  return true;
}

function bindBuyoutGroupInputs() {
  els.logBody.querySelectorAll("[data-buyout-group-row]").forEach((input) => {
    input.addEventListener("change", () => saveBuyoutGroupInput(input));
    input.addEventListener("keydown", (event) => {
      if (!canEditSharedData()) return;
      if (event.key === "Enter") {
        event.preventDefault();
        input.blur();
      }
      if (event.key === "Tab") {
        event.preventDefault();
        const rowKeyValue = input.dataset.buyoutGroupRow;
        saveBuyoutGroupInput(input);
        focusAdjacentLogField(rowKeyValue, FIELD.buyoutGroup, event.shiftKey ? -1 : 1);
      }
    });
  });
}

function bindLogCheckboxes() {
  els.logBody.querySelectorAll("[data-checkbox-row]").forEach((checkbox) => {
    checkbox.addEventListener("change", () => {
      const row = state.rows.find((candidate) => rowKey(candidate) === checkbox.dataset.checkboxRow);
      if (!row) return;
      saveCellEdit(row, checkbox.dataset.checkboxColumn, checkbox.checked);
      state.filtered = state.rows.filter(matchesFilters);
      renderLog();
      renderDashboard();
      renderProcurement();
    });
  });
}

function normalizedNumberOrText(value) {
  const text = clean(value);
  if (!text) return null;
  const valueNumber = Number(text.replace(/[$,]/g, ""));
  return Number.isFinite(valueNumber) ? valueNumber : text;
}

function deliveryDetailsFromForm(existing = {}) {
  const ownerPcoRequired = clean(els.deliveryOwnerPco.value);
  return {
    ...existing,
    id: existing.id || `delivery-${Date.now()}-${Math.floor(Math.random() * 1000000)}`,
    deliveryDate: clean(els.deliveryDate.value) ? excelSerialFromDate(els.deliveryDate.value) : null,
    ticketNumber: clean(els.deliveryTicket.value),
    qtyDelivered: normalizedNumberOrText(els.deliveryQty.value),
    units: clean(els.deliveryUnits.value),
    unitPricePo: normalizedNumberOrText(els.deliveryUnitPricePo.value),
    unitPriceInvoice: normalizedNumberOrText(els.deliveryUnitPriceInvoice.value),
    originalPoStatus: clean(els.deliveryOriginalPo.value),
    ownerPcoRequired,
    ownerPcoNumber: ownerPcoRequired === "yes" ? clean(els.deliveryOwnerPcoNumber.value) : "",
    notes: clean(els.deliveryNotes.value),
    updatedAt: new Date().toISOString(),
  };
}

function updateDeliveryPcoNumberField() {
  const show = els.deliveryOwnerPco.value === "yes";
  els.deliveryOwnerPcoNumberField.hidden = !show;
  if (!show) els.deliveryOwnerPcoNumber.value = "";
}

function closeDeliveryDialog() {
  if (!els.deliveryDialog) return;
  els.deliveryDialog.close();
  state.deliveryEditor = { rowKey: "", index: null };
}

function openDeliveryDialog(row, index = null) {
  if (!requireSharedEditing()) return;
  const deliveries = rowDeliveries(row);
  const existing = index === null ? {} : deliveries[index] || {};
  state.deliveryEditor = { rowKey: rowKey(row), index };
  els.deliveryDialogTitle.textContent = index === null ? "Add Delivery" : "Edit Delivery";
  const itemLabel = clean(row[FIELD.item]) || "No item description";
  const itemContext = [
    clean(row[FIELD.tag]) ? `Tag: ${clean(row[FIELD.tag])}` : "",
    clean(row[FIELD.quantity]) ? `Qty: ${clean(row[FIELD.quantity])}` : "",
    clean(row[FIELD.units]) ? `Units: ${clean(row[FIELD.units])}` : "",
  ].filter(Boolean).join(" | ");
  els.deliveryDialogItem.textContent = itemContext ? `${itemLabel} (${itemContext})` : itemLabel;
  els.deliveryDate.value = formattedDeliveryDate(existing) || "";
  els.deliveryTicket.value = clean(existing.ticketNumber);
  els.deliveryQty.value = clean(existing.qtyDelivered);
  els.deliveryUnits.value = clean(existing.units);
  els.deliveryUnitPricePo.value = clean(existing.unitPricePo) || clean(row[FIELD.unitPricePo]);
  els.deliveryUnitPriceInvoice.value = clean(existing.unitPriceInvoice);
  els.deliveryOriginalPo.value = clean(existing.originalPoStatus);
  els.deliveryOwnerPco.value = clean(existing.ownerPcoRequired);
  els.deliveryOwnerPcoNumber.value = clean(existing.ownerPcoNumber);
  updateDeliveryPcoNumberField();
  els.deliveryNotes.value = clean(existing.notes);
  els.deliveryDialog.showModal();
  els.deliveryDate.focus();
}

function saveDeliveryDialog() {
  if (!requireSharedEditing()) return;
  const row = state.rows.find((candidate) => rowKey(candidate) === state.deliveryEditor.rowKey);
  if (!row) return;
  const deliveries = rowDeliveries(row);
  const index = state.deliveryEditor.index;
  const existing = index === null ? {} : deliveries[index] || {};
  const previousDelivery = index === null ? null : { ...existing };
  const delivery = deliveryDetailsFromForm(existing);
  if (index === null) {
    deliveries.push({
      ...delivery,
      createdAt: delivery.updatedAt,
    });
  } else {
    deliveries[index] = delivery;
  }
  recordActivity(row, FIELD.deliveries, previousDelivery, delivery, index === null ? "added" : "updated");
  closeDeliveryDialog();
  saveDeliveryChanges(row);
}

function saveDeliveryChanges(row) {
  if (!requireSharedEditing()) return;
  syncDeliveredFromDeliveryQuantity(row);
  if (isAddedRow(row)) saveAddedItems();
  saveCurrentProjectRows();
  state.filtered = state.rows.filter(matchesFilters);
  renderLog();
  renderDashboard();
  renderProcurement();
}

function addDelivery(row) {
  openDeliveryDialog(row);
}

function editDelivery(row, index) {
  const deliveries = rowDeliveries(row);
  const delivery = deliveries[index];
  if (!delivery) return;
  openDeliveryDialog(row, index);
}

function removeDelivery(row, index) {
  if (!requireSharedEditing()) return;
  const deliveries = rowDeliveries(row);
  const delivery = deliveries[index];
  if (!delivery) return;
  const label = clean(delivery.ticketNumber) || formattedDeliveryDate(delivery) || `delivery ${index + 1}`;
  if (!confirm(`Remove ${label}?`)) return;
  recordActivity(row, FIELD.deliveries, delivery, null, "removed");
  deliveries.splice(index, 1);
  saveDeliveryChanges(row);
}

function bindDeliveryButtons() {
  els.logBody.querySelectorAll("[data-add-delivery-row]").forEach((button) => {
    button.addEventListener("click", () => {
      const row = state.rows.find((candidate) => rowKey(candidate) === button.dataset.addDeliveryRow);
      if (row) addDelivery(row);
    });
  });
  els.logBody.querySelectorAll("[data-edit-delivery-row]").forEach((button) => {
    button.addEventListener("click", () => {
      const row = state.rows.find((candidate) => rowKey(candidate) === button.dataset.editDeliveryRow);
      if (row) editDelivery(row, Number(button.dataset.deliveryIndex));
    });
  });
  els.logBody.querySelectorAll("[data-remove-delivery-row]").forEach((button) => {
    button.addEventListener("click", () => {
      const row = state.rows.find((candidate) => rowKey(candidate) === button.dataset.removeDeliveryRow);
      if (row) removeDelivery(row, Number(button.dataset.deliveryIndex));
    });
  });
}

function bindNoteButtons() {
  els.logBody.querySelectorAll("[data-add-note-row]").forEach((button) => {
    button.addEventListener("click", () => {
      const row = state.rows.find((candidate) => rowKey(candidate) === button.dataset.addNoteRow);
      if (row) appendNote(row);
    });
  });
  els.logBody.querySelectorAll("[data-edit-note-row]").forEach((button) => {
    button.addEventListener("click", () => {
      const row = state.rows.find((candidate) => rowKey(candidate) === button.dataset.editNoteRow);
      if (row) editItemNote(row, Number(button.dataset.noteIndex));
    });
  });
}

function renderProviderCell(row, header = FIELD.provider) {
  const key = rowKey(row);
  const listId = `supplier-options-${escapeHtml(key).replace(/[^a-z0-9_-]+/gi, "-")}`;
  const disabled = canEditSharedData() ? "" : "disabled";
  const options = cleanSupplierList([
    clean(row[FIELD.provider]),
    ...(state.adminLists.suppliers || []),
  ]);
  return `
    <td data-cell-column="${escapeHtml(header)}" style="${columnStyle(header)}">
      <input class="cell-input provider-cell-input" list="${listId}" value="${escapeHtml(editableValue(row, header))}" data-provider-row="${escapeHtml(key)}" data-log-field-row="${escapeHtml(key)}" data-log-field-column="${escapeHtml(header)}" autocomplete="off" ${disabled} />
      <datalist id="${listId}">
        ${options.map((supplier) => `<option value="${escapeHtml(supplier)}"></option>`).join("")}
      </datalist>
    </td>
  `;
}

function renderCategoryCell(row, header = FIELD.category) {
  const key = rowKey(row);
  const listId = `category-options-${escapeHtml(key).replace(/[^a-z0-9_-]+/gi, "-")}`;
  const disabled = canEditSharedData() ? "" : "disabled";
  const options = uniqueSorted([clean(row[FIELD.category]), ...(state.adminLists.categories || [])]);
  return `
    <td data-cell-column="${escapeHtml(header)}" style="${columnStyle(header)}">
      <input class="cell-input" list="${listId}" value="${escapeHtml(editableValue(row, header))}" data-category-row="${escapeHtml(key)}" data-log-field-row="${escapeHtml(key)}" data-log-field-column="${escapeHtml(header)}" autocomplete="off" ${disabled} />
      <datalist id="${listId}">
        ${options.map((category) => `<option value="${escapeHtml(category)}"></option>`).join("")}
      </datalist>
    </td>
  `;
}

function renderBuyoutGroupCell(row, header = FIELD.buyoutGroup) {
  const key = rowKey(row);
  const listId = `buyout-group-options-${escapeHtml(key).replace(/[^a-z0-9_-]+/gi, "-")}`;
  const disabled = canEditSharedData() ? "" : "disabled";
  const options = uniqueSorted([clean(row[FIELD.buyoutGroup]), ...buyoutGroupsForProject().map((group) => group.name)]);
  return `
    <td data-cell-column="${escapeHtml(header)}" style="${columnStyle(header)}">
      <input class="cell-input" list="${listId}" value="${escapeHtml(editableValue(row, header))}" data-buyout-group-row="${escapeHtml(key)}" data-log-field-row="${escapeHtml(key)}" data-log-field-column="${escapeHtml(header)}" autocomplete="off" ${disabled} />
      <datalist id="${listId}">
        ${options.map((group) => `<option value="${escapeHtml(group)}"></option>`).join("")}
      </datalist>
    </td>
  `;
}

function renderNotesCell(row, header = FIELD.notes) {
  const notes = parseNotes(row[FIELD.notes]);
  const key = rowKey(row);
  const disabled = canEditSharedData() ? "" : "disabled";
  return `
    <td class="notes-cell" data-cell-column="${escapeHtml(header)}" style="${columnStyle(header)}">
      <div class="note-timeline">
        ${notes.map((note, index) => `
          <div class="note-entry">
            <div class="note-entry-header">
              <div class="note-meta">${escapeHtml([note.timestamp, note.initials].filter(Boolean).join(" · "))}</div>
              <button class="note-edit-button" type="button" data-edit-note-row="${escapeHtml(key)}" data-note-index="${index}" ${disabled}>Edit</button>
            </div>
            <div class="note-text">${escapeHtml(note.text)}</div>
            ${note.editedTimestamp ? `<div class="note-edited-meta">${escapeHtml(["Edited", note.editedTimestamp, note.editedInitials].filter(Boolean).join(" · "))}</div>` : ""}
          </div>
        `).join("") || `<div class="meta">No notes yet.</div>`}
        <button class="add-note-button" type="button" data-add-note-row="${escapeHtml(key)}" ${disabled}>Add Note</button>
      </div>
    </td>
  `;
}

function renderSubmittalFilesCell(row, header = FIELD.submittalFiles) {
  const files = submittalFiles(row[FIELD.submittalFiles]);
  const key = rowKey(row);
  const disabled = canEditSharedData() ? "" : "disabled";
  return `
    <td class="submittal-files-cell" data-cell-column="${escapeHtml(header)}" style="${columnStyle(header)}">
      <div class="submittal-file-list">
        ${files.map((file, index) => {
          const url = submittalFileUrl(file);
          return `
            <div class="submittal-file-entry">
              ${url ? `<a href="${escapeHtml(url)}" target="_blank" rel="noopener">${escapeHtml(clean(file.name) || "Submittal file")}</a>` : `<button class="submittal-file-link" type="button" data-open-submittal-file-row="${escapeHtml(key)}" data-file-index="${index}">${escapeHtml(clean(file.name) || "Submittal file")}</button>`}
              <div class="meta">${escapeHtml([fileSizeLabel(file.size), clean(file.type)].filter(Boolean).join(" · "))}</div>
              <button class="note-edit-button danger" type="button" data-remove-submittal-file-row="${escapeHtml(key)}" data-file-index="${index}" ${disabled}>Remove</button>
            </div>
          `;
        }).join("") || `<div class="meta">No files attached.</div>`}
        <label class="attach-file-button">
          Attach File
          <input type="file" data-attach-submittal-row="${escapeHtml(key)}" multiple ${disabled} />
        </label>
      </div>
    </td>
  `;
}

function renderDeliveriesCell(row, header = FIELD.deliveries) {
  const deliveries = rowDeliveries(row);
  const key = rowKey(row);
  const disabled = canEditSharedData() ? "" : "disabled";
  const deliveredQuantity = quantityDelivered(row);
  const requiredQuantity = numeric(row[FIELD.quantity]);
  const units = clean(deliveries.find((delivery) => clean(delivery.units))?.units);
  const summary = requiredQuantity === null
    ? `${deliveredQuantity}${units ? ` ${units}` : ""} delivered`
    : `${deliveredQuantity}${units ? ` ${units}` : ""} of ${requiredQuantity} delivered`;

  return `
    <td class="deliveries-cell" data-cell-column="${escapeHtml(header)}" style="${columnStyle(header)}">
      <div class="delivery-tracker">
        <strong>${escapeHtml(summary)}</strong>
        <div class="delivery-list">
          ${deliveries.map((delivery, index) => `
            <div class="delivery-entry">
              <div class="delivery-entry-header">
                <span>${escapeHtml(formattedDeliveryDate(delivery) || "No date")}</span>
                <div class="delivery-actions">
                  <button class="note-edit-button" type="button" data-edit-delivery-row="${escapeHtml(key)}" data-delivery-index="${index}" ${disabled}>Edit</button>
                  <button class="note-edit-button danger" type="button" data-remove-delivery-row="${escapeHtml(key)}" data-delivery-index="${index}" ${disabled}>Remove</button>
                </div>
              </div>
              <div class="meta">${escapeHtml([
                clean(delivery.ticketNumber) ? `Ticket ${delivery.ticketNumber}` : "",
                clean(delivery.qtyDelivered) ? `Qty ${delivery.qtyDelivered}` : "",
                clean(delivery.units),
              ].filter(Boolean).join(" · "))}</div>
              <div class="meta">${escapeHtml([
                clean(delivery.unitPricePo) ? `PO ${formattedDeliveryMoney(delivery.unitPricePo)}` : "",
                clean(delivery.unitPriceInvoice) ? `Invoice ${formattedDeliveryMoney(delivery.unitPriceInvoice)}` : "",
              ].filter(Boolean).join(" · "))}</div>
              ${(clean(delivery.originalPoStatus) || clean(delivery.ownerPcoRequired)) ? `<div class="delivery-status-flags">
                ${clean(delivery.originalPoStatus) ? `<span class="delivery-status-flag ${delivery.originalPoStatus === "no" ? "is-warning" : ""}">${delivery.originalPoStatus === "yes" ? "Original PO" : "Not Original PO"}</span>` : ""}
                ${clean(delivery.ownerPcoRequired) ? `<span class="delivery-status-flag ${delivery.ownerPcoRequired === "yes" ? "is-alert" : ""}">${delivery.ownerPcoRequired === "yes" ? `Owner PCO Required${clean(delivery.ownerPcoNumber) ? ` · #${escapeHtml(delivery.ownerPcoNumber)}` : ""}` : "No Owner PCO"}</span>` : ""}
              </div>` : ""}
              ${clean(delivery.notes) ? `<div class="note-text">${escapeHtml(delivery.notes)}</div>` : ""}
            </div>
          `).join("") || `<div class="meta">No deliveries yet.</div>`}
        </div>
        <button class="add-note-button" type="button" data-add-delivery-row="${escapeHtml(key)}" ${disabled}>Add Delivery</button>
      </div>
    </td>
  `;
}

function groupedLogEntries(rows) {
  const groups = new Map();
  rows.forEach((row) => {
    const number = clean(row[FIELD.submittal]);
    if (!number) return;
    const key = normalizeKey(number);
    if (!groups.has(key)) groups.set(key, { key, number, rows: [] });
    groups.get(key).rows.push(row);
  });
  const renderedGroups = new Set();
  const entries = [];
  rows.forEach((row) => {
    const number = clean(row[FIELD.submittal]);
    if (!number) {
      entries.push({ type: "row", row, parentId: "" });
      return;
    }
    const key = normalizeKey(number);
    if (renderedGroups.has(key)) return;
    renderedGroups.add(key);
    const group = groups.get(key);
    const parentId = `${state.activeProjectId}|${key}`;
    entries.push({ type: "parent", parentId, ...group });
    if (state.expandedSubmittalParents.has(parentId)) {
      group.rows.forEach((child) => entries.push({ type: "row", row: child, parentId }));
    }
  });
  return entries;
}

function sectionedLogEntries(pageRows, allRows) {
  const sections = [
    { key: "unsubmitted", label: "ITEMS NOT SUBMITTED", matches: (row) => !materialItemIsSubmitted(row) },
    { key: "submitted", label: "SUBMITTED ITEMS", matches: materialItemIsSubmitted },
  ];
  return sections.flatMap((section) => {
    const rows = pageRows.filter(section.matches);
    if (!rows.length) return [];
    return [
      {
        type: "section",
        key: section.key,
        label: section.label,
        count: allRows.filter(section.matches).length,
      },
      ...groupedLogEntries(rows),
    ];
  });
}

function submittalParentCell(group, header, record = null) {
  const specificationValue = group.rows.map((row) => clean(row[FIELD.spec])).find(Boolean) || "";
  const specification = specificationParts(specificationValue);
  const submittalTitle = clean(record?.title || record?.description);
  const submitted = group.rows.map((row) => reportNumeric(row[FIELD.dateSubmitted])).filter((value) => value !== null);
  const approved = group.rows.map((row) => reportNumeric(row[FIELD.submittalReturnActual])).filter((value) => value !== null);
  if (header === FIELD.item) return submittalTitle || `Submittal ${group.number}${specification.title ? ` - ${specification.title}` : ""}`;
  if (header === FIELD.spec) return specificationValue;
  if (header === FIELD.submittal) return group.number;
  if (header === FIELD.dateSubmitted) return submitted.length ? excelDate(Math.max(...submitted)) : "";
  if (header === FIELD.submittalReturnActual) return approved.length ? excelDate(Math.max(...approved)) : "";
  if (header === FIELD.status) return approved.length ? "Approved" : (group.rows.map((row) => clean(row[FIELD.status])).find(Boolean) || "Submitted");
  return "";
}

function submittalRecordForGroup(group) {
  return submittalParentRecordsForProject(activeProject())
    .find((record) => normalizeKey(record.number) === group.key) || null;
}

function renderSubmittalParentRow(group, headers) {
  const expanded = state.expandedSubmittalParents.has(group.parentId);
  const record = submittalRecordForGroup(group);
  const detailId = record?.id || "";
  const colorClass = materialLogGroupColorClass(group.rows);
  return `
    <tr class="submittal-log-parent-row ${colorClass}" data-submittal-group="${escapeHtml(group.parentId)}">
      <td class="action-cell submittal-parent-actions" style="width: ${ACTION_COLUMN_WIDTH}px; min-width: ${ACTION_COLUMN_WIDTH}px; max-width: ${ACTION_COLUMN_WIDTH}px;">
        <button class="icon-row-button submittal-expand-button" type="button" data-toggle-submittal-group="${escapeHtml(group.parentId)}" aria-expanded="${expanded}" aria-label="${expanded ? "Collapse" : "Expand"} submittal ${escapeHtml(group.number)}" title="${expanded ? "Collapse" : "Expand"}">${expanded ? "-" : "+"}</button>
        ${detailId ? `<button class="icon-row-button view-row-button" type="button" data-view-submittal-parent="${escapeHtml(detailId)}" aria-label="View submittal details" title="View submittal details">i</button>` : ""}
        <span class="submittal-child-count">${group.rows.length} item${group.rows.length === 1 ? "" : "s"}</span>
      </td>
      ${headers.map((header) => `<td class="submittal-parent-cell" data-cell-column="${escapeHtml(header)}" style="${columnStyle(header)}">${escapeHtml(submittalParentCell(group, header, record))}</td>`).join("")}
    </tr>
  `;
}

function submittalStatusIndicatesSubmitted(value) {
  const status = normalizeKey(value);
  if (!status) return false;
  if (["NOT SUBMITTED", "UNSUBMITTED", "PENDING SUBMITTAL", "TO BE SUBMITTED", "NOT REQUIRED"].some((term) => status.includes(term))) return false;
  return ["SUBMIT", "REVIEW", "APPROV", "ACCEPT", "RETURN"].some((term) => status.includes(term));
}

function materialItemIsSubmitted(row) {
  if (reportNumeric(row[FIELD.dateSubmitted]) !== null || clean(row[FIELD.submittal])) return true;
  return submittalStatusIndicatesSubmitted(row[FIELD.status]);
}

function materialItemIsApproved(row) {
  if (reportNumeric(row[FIELD.submittalReturnActual]) !== null) return true;
  const status = normalizeKey(row[FIELD.status]);
  return ["APPROV", "ACCEPT", "NO EXCEPTION"].some((term) => status.includes(term));
}

function materialItemIsReleased(row) {
  return Boolean(row[FIELD.isReleased] || clean(row[FIELD.released]));
}

function materialLogColorClass(row) {
  const mode = state.colorCodingMode;
  const submitted = materialItemIsSubmitted(row);
  const released = materialItemIsReleased(row);
  if (mode === "submittals") {
    if (!submitted) return "status-color-gray-red";
    return materialItemIsApproved(row) ? "status-color-green" : "status-color-yellow";
  }
  if (mode === "release") {
    if (!submitted) return "status-color-red";
    return released ? "status-color-green" : "status-color-yellow";
  }
  if (mode === "delivery") {
    if (!released) return "status-color-gray-red";
    const expected = reportNumeric(row[FIELD.delivery]);
    const required = reportNumeric(row[FIELD.required]);
    if (expected === null || required === null) return "";
    if (expected > required) return "status-color-red";
    return required - expected <= 14 ? "status-color-yellow" : "status-color-green";
  }
  return "";
}

function materialLogGroupColorClass(rows) {
  const classes = new Set(rows.map(materialLogColorClass).filter(Boolean));
  return ["status-color-red", "status-color-gray-red", "status-color-yellow", "status-color-green"]
    .find((className) => classes.has(className)) || "";
}

function renderLogBody() {
  const headers = visibleLogHeaders();
  const { rows, pageRows } = logPageDetails();
  const entries = sectionedLogEntries(pageRows, rows);
  const editingEnabled = canEditSharedData();
  const disabled = editingEnabled ? "" : "disabled";
  const editableAttribute = editingEnabled ? "true" : "false";
  const editableTabIndex = editingEnabled ? "0" : "-1";
  els.logBody.innerHTML = entries.map((entry) => {
    if (entry.type === "section") return `<tr class="material-section-row is-${escapeHtml(entry.key)}"><td colspan="${headers.length + 1}"><span>${escapeHtml(entry.label)}</span><strong>${entry.count} item${entry.count === 1 ? "" : "s"}</strong></td></tr>`;
    if (entry.type === "parent") return renderSubmittalParentRow(entry, headers);
    const row = entry.row;
    return `
    <tr class="${entry.parentId ? "submittal-log-child-row" : ""} ${materialLogColorClass(row)}" data-row-key="${escapeHtml(rowKey(row))}">
      <td class="action-cell" style="width: ${ACTION_COLUMN_WIDTH}px; min-width: ${ACTION_COLUMN_WIDTH}px; max-width: ${ACTION_COLUMN_WIDTH}px;">
        <label class="bulk-row-select" title="Select row for bulk edit">
          <input type="checkbox" data-bulk-row="${escapeHtml(rowKey(row))}" aria-label="Select row for bulk edit" ${state.selectedBulkRows.has(rowKey(row)) ? "checked" : ""} ${disabled} />
        </label>
        <button class="icon-row-button view-row-button" type="button" data-view-row="${escapeHtml(rowKey(row))}" aria-label="View item details" title="View item details">i</button>
        <button class="icon-row-button remove-row-button" type="button" data-remove-row="${escapeHtml(rowKey(row))}" aria-label="Remove item" title="Remove item" ${disabled}>×</button>
        <button class="icon-row-button insert-row-button" type="button" data-insert-row="${escapeHtml(rowKey(row))}" data-insert-position="below" aria-label="Insert row below" title="Insert row below" ${disabled}>+</button>
        <small class="editing-indicator" data-editing-indicator></small>
      </td>
      ${headers.map((header) => {
        const display = displayValue(row, header);
        const key = rowKey(row);
        if (header === FIELD.status) {
          const current = clean(display);
          const options = uniqueSorted([current, ...state.adminLists.statuses]);
          return `
            <td data-cell-column="${escapeHtml(header)}" style="${columnStyle(header)}">
              <select class="cell-select" data-status-row="${escapeHtml(key)}" data-log-field-row="${escapeHtml(key)}" data-log-field-column="${escapeHtml(header)}" ${disabled}>
                <option value=""></option>
                ${options.map((status) => `<option value="${escapeHtml(status)}" ${status === current ? "selected" : ""}>${escapeHtml(status)}</option>`).join("")}
              </select>
            </td>
          `;
        }
        if (header === FIELD.provider) {
          return renderProviderCell(row, header);
        }
        if (header === FIELD.category) {
          return renderCategoryCell(row, header);
        }
        if (header === FIELD.buyoutGroup) {
          return renderBuyoutGroupCell(row, header);
        }
        if ([FIELD.isReleased, FIELD.critical, FIELD.delivered].includes(header)) {
          return `
            <td class="checkbox-cell" data-cell-column="${escapeHtml(header)}" style="${columnStyle(header)}">
              <input type="checkbox" data-checkbox-row="${escapeHtml(key)}" data-checkbox-column="${escapeHtml(header)}" data-log-field-row="${escapeHtml(key)}" data-log-field-column="${escapeHtml(header)}" ${row[header] ? "checked" : ""} aria-label="${escapeHtml(header)}" ${disabled} />
            </td>
          `;
        }
        if ([FIELD.qtyDelivered, FIELD.poNumber].includes(header)) {
          return `<td class="calculated-cell" data-cell-column="${escapeHtml(header)}" style="${columnStyle(header)}">${escapeHtml(display)}</td>`;
        }
        if (header === FIELD.deliveries) {
          return renderDeliveriesCell(row, header);
        }
        if (header === FIELD.submittalFiles) {
          return renderSubmittalFilesCell(row, header);
        }
        if (header === FIELD.notes) {
          return renderNotesCell(row, header);
        }
        return `<td class="editable-cell ${dateConflict(row, header) ? "date-conflict" : ""}" contenteditable="${editableAttribute}" tabindex="${editableTabIndex}" aria-readonly="${editingEnabled ? "false" : "true"}" data-cell-column="${escapeHtml(header)}" style="${columnStyle(header)}" data-edit-row="${escapeHtml(key)}" data-edit-column="${escapeHtml(header)}" data-log-field-row="${escapeHtml(key)}" data-log-field-column="${escapeHtml(header)}">${escapeHtml(editableValue(row, header))}</td>`;
      }).join("")}
    </tr>
  `;
  }).join("");
  bindEditableCells();
  bindLogFieldTabbing();
  bindProviderInputs();
  bindCategoryInputs();
  bindBuyoutGroupInputs();
  bindStatusSelects();
  bindLogCheckboxes();
  bindDeliveryButtons();
  bindNoteButtons();
  bindSubmittalFileButtons();
  bindInsertButtons();
  bindRemoveButtons();
  bindItemDetailButtons();
  bindSubmittalGroupButtons();
  bindBulkRowSelection();
  renderBulkEditPanel();
  updateSharedEditingControls();
  updateEditingIndicators();
  syncTopScrollbarWidth();
}

function bindBulkRowSelection() {
  els.logBody.querySelectorAll("[data-bulk-row]").forEach((checkbox) => {
    checkbox.addEventListener("change", () => {
      if (checkbox.checked) {
        state.selectedBulkRows.add(checkbox.dataset.bulkRow);
      } else {
        state.selectedBulkRows.delete(checkbox.dataset.bulkRow);
      }
      renderBulkEditPanel();
      renderLogHead();
    });
  });
}

function bindSubmittalGroupButtons() {
  els.logBody.querySelectorAll("[data-toggle-submittal-group]").forEach((button) => {
    button.addEventListener("click", () => {
      const parentId = button.dataset.toggleSubmittalGroup;
      if (state.expandedSubmittalParents.has(parentId)) {
        state.expandedSubmittalParents.delete(parentId);
      } else {
        state.expandedSubmittalParents.add(parentId);
      }
      renderLogBody();
    });
  });
  els.logBody.querySelectorAll("[data-view-submittal-parent]").forEach((button) => {
    button.addEventListener("click", () => openSubmittalParentDetails(button.dataset.viewSubmittalParent));
  });
}

function bindSubmittalFileButtons() {
  els.logBody.querySelectorAll("[data-open-submittal-file-row]").forEach((button) => {
    button.addEventListener("click", () => {
      const row = state.rows.find((candidate) => rowKey(candidate) === button.dataset.openSubmittalFileRow);
      const file = row ? submittalFiles(row[FIELD.submittalFiles])[Number(button.dataset.fileIndex)] : null;
      if (file) openSubmittalFile(file);
    });
  });
  els.logBody.querySelectorAll("[data-attach-submittal-row]").forEach((input) => {
    input.addEventListener("change", async () => {
      const row = state.rows.find((candidate) => rowKey(candidate) === input.dataset.attachSubmittalRow);
      if (row && input.files?.length) {
        const files = Array.from(input.files);
        for (const file of files) {
          await attachSubmittalFile(row, file);
        }
      }
      input.value = "";
    });
  });
  els.logBody.querySelectorAll("[data-remove-submittal-file-row]").forEach((button) => {
    button.addEventListener("click", () => {
      const row = state.rows.find((candidate) => rowKey(candidate) === button.dataset.removeSubmittalFileRow);
      if (row) removeSubmittalFile(row, Number(button.dataset.fileIndex));
    });
  });
}

function bindInsertButtons() {
  els.logBody.querySelectorAll("[data-insert-row]").forEach((button) => {
    button.addEventListener("click", () => {
      insertItemNearRow(button.dataset.insertRow, button.dataset.insertPosition);
    });
  });
}

function bindRemoveButtons() {
  els.logBody.querySelectorAll("[data-remove-row]").forEach((button) => {
    button.addEventListener("click", () => removeItem(button.dataset.removeRow));
  });
}

function allTableHeaders() {
  return [FIELD.drawing, FIELD.tag, FIELD.pipeCategory, FIELD.category, FIELD.type, FIELD.endConnection, FIELD.item, FIELD.quantity, FIELD.units, FIELD.unitPricePo, FIELD.qtyDelivered, FIELD.spec, FIELD.provider, FIELD.neemResponsibleParty, FIELD.buyoutGroup, FIELD.poNumber, FIELD.area, FIELD.room, FIELD.system, FIELD.submittal, FIELD.dateSubmitted, FIELD.submittalFiles, FIELD.submittalReviewExpected, FIELD.submittalReturnExpected, FIELD.submittalReturnActual, FIELD.submittalReviewActual, FIELD.status, FIELD.scheduledRelease, FIELD.isReleased, FIELD.released, FIELD.lead, FIELD.delivery, FIELD.required, FIELD.critical, FIELD.delivered, FIELD.deliveries, FIELD.stored, FIELD.remaining, FIELD.importNotes, FIELD.notes];
}

function saveColumnPrefs() {
  localStorage.setItem(COLUMN_PREF_KEY, JSON.stringify([...state.hiddenColumns]));
}

function resetColumnLayout() {
  state.columnOrder = [];
  state.columnWidths = {};
  localStorage.removeItem(COLUMN_ORDER_PREF_KEY);
  localStorage.removeItem(COLUMN_WIDTH_PREF_KEY);
  renderColumnMenu();
  renderLog();
  keepColumnMenuOpen();
}

function renderColumnMenu() {
  const headers = orderedLogHeaders();
  els.columnMenu.innerHTML = headers.map((header) => `
    <div class="column-option ${header === FIELD.item ? "is-pinned-column" : ""}" data-column-list-item="${escapeHtml(header)}">
      <label class="column-visibility-control" title="Show or hide ${escapeHtml(header)}">
        <input type="checkbox" value="${escapeHtml(header)}" aria-label="Show ${escapeHtml(header)}" ${header === FIELD.item || !state.hiddenColumns.has(header) ? "checked" : ""} ${header === FIELD.item ? "disabled" : ""} />
      </label>
      <div class="column-list-drag-handle" draggable="${header === FIELD.item ? "false" : "true"}" ${header === FIELD.item ? "" : `data-column-list-drag="${escapeHtml(header)}"`} title="${header === FIELD.item ? "Pinned column" : `Drag to reorder ${escapeHtml(header)}`}">
        <span class="column-list-grip" aria-hidden="true">${header === FIELD.item ? "PIN" : "::"}</span>
        <strong>${escapeHtml(header)}</strong>
      </div>
    </div>
  `).join("");

  els.columnMenu.querySelectorAll("input[type='checkbox']").forEach((checkbox) => {
    checkbox.addEventListener("change", () => {
      if (checkbox.checked) {
        state.hiddenColumns.delete(checkbox.value);
      } else {
        state.hiddenColumns.add(checkbox.value);
      }
      saveColumnPrefs();
      renderLog();
      keepColumnMenuOpen();
    });
  });
  els.columnMenu.querySelectorAll("[data-column-list-drag]").forEach((handle) => {
    handle.addEventListener("dragstart", (event) => {
      const item = handle.closest("[data-column-list-item]");
      item.classList.add("is-dragging");
      event.dataTransfer.effectAllowed = "move";
      event.dataTransfer.setData("text/plain", handle.dataset.columnListDrag);
    });
    handle.addEventListener("dragend", () => {
      els.columnMenu.querySelectorAll(".is-dragging, .is-drag-over").forEach((item) => item.classList.remove("is-dragging", "is-drag-over"));
    });
  });
  els.columnMenu.querySelectorAll("[data-column-list-item]").forEach((item) => {
    item.addEventListener("dragover", (event) => {
      event.preventDefault();
      event.dataTransfer.dropEffect = "move";
      item.classList.add("is-drag-over");
    });
    item.addEventListener("dragleave", () => item.classList.remove("is-drag-over"));
    item.addEventListener("drop", (event) => {
      event.preventDefault();
      const sourceHeader = event.dataTransfer.getData("text/plain");
      const targetHeader = item.dataset.columnListItem;
      const placeAfter = event.clientY > item.getBoundingClientRect().top + (item.getBoundingClientRect().height / 2);
      moveColumnToDropPosition(sourceHeader, targetHeader, placeAfter);
    });
  });
}

function renderLog() {
  const table = els.tableShell?.querySelector("table");
  if (table) table.style.width = `${tableWidth()}px`;
  renderLogHead();
  renderLogBody();
  renderLogPagination();
}

function activityDisplayValue(value) {
  if (value === null || value === undefined || value === "") return "Blank";
  if (Array.isArray(value)) return `${value.length} record${value.length === 1 ? "" : "s"}`;
  if (typeof value === "object") return "Updated information";
  return clean(value);
}

function itemActivity(row) {
  const key = rowKey(row);
  return state.activityLog
    .filter((entry) => entry.projectId === state.activeProjectId && entry.rowKey === key)
    .sort((a, b) => clean(b.createdAt).localeCompare(clean(a.createdAt)));
}

function openItemDetails(row) {
  state.detailRowKey = rowKey(row);
  els.itemDetailsTitle.textContent = clean(row[FIELD.item]) || "Item Details";
  els.itemDetailsSubtitle.textContent = [clean(row[FIELD.tag]), clean(row[FIELD.provider]), clean(row[FIELD.area])].filter(Boolean).join(" · ");
  const history = itemActivity(row);
  els.itemDetailsContent.innerHTML = `
    <section class="item-details-grid">
      ${logHeaders().filter((header) => ![FIELD.notes, FIELD.deliveries, FIELD.submittalFiles].includes(header)).map((header) => `
        <div><span>${escapeHtml(header)}</span><strong>${escapeHtml(displayValue(row, header) || "—")}</strong></div>
      `).join("")}
    </section>
    <section class="item-history">
      <h4>Change History</h4>
      ${history.map((entry) => `
        <article>
          <div><strong>${escapeHtml(entry.field || entry.action)}</strong><span>${escapeHtml(formatNoteTimestamp(new Date(entry.createdAt)))} · ${escapeHtml(entry.actor || "User")}</span></div>
          <p>${escapeHtml(activityDisplayValue(entry.previousValue))} → ${escapeHtml(activityDisplayValue(entry.nextValue))}</p>
          ${canEditSharedData() && entry.field && ![FIELD.deliveries, FIELD.submittalFiles].includes(entry.field)
            ? `<button class="text-button neutral" type="button" data-restore-activity="${escapeHtml(entry.id)}">Restore previous value</button>`
            : ""}
        </article>
      `).join("") || `<p class="empty">No recorded changes yet.</p>`}
    </section>
  `;
  els.itemDetailsContent.querySelectorAll("[data-restore-activity]").forEach((button) => {
    button.addEventListener("click", () => restoreActivityValue(button.dataset.restoreActivity));
  });
  if (!els.itemDetailsDialog.open) els.itemDetailsDialog.showModal();
}

function openSubmittalParentDetails(submittalId) {
  let record = null;
  let project = null;
  state.projects.some((candidate) => {
    const match = submittalParentRecordsForProject(candidate).find((item) => item.id === submittalId);
    if (!match) return false;
    record = match;
    project = candidate;
    return true;
  });
  if (!record || !project) return;
  const childKeySet = new Set(record.rowKeys || []);
  const childRows = loadRowsForProject(project).filter((row) => childKeySet.has(rowKey(row)));
  const specification = specificationParts(record.specificationSection);
  const approvedSerials = childRows.map((row) => reportNumeric(row[FIELD.submittalReturnActual])).filter((value) => value !== null);
  const approvedDate = approvedSerials.length ? excelDate(Math.max(...approvedSerials)) : "";
  const submittedDate = record.sentAt
    ? new Date(record.sentAt).toLocaleDateString()
    : (childRows.map((row) => excelDate(row[FIELD.dateSubmitted])).find(Boolean) || "");
  els.itemDetailsTitle.textContent = `Submittal ${clean(record.number) || "Details"}`;
  els.itemDetailsSubtitle.textContent = `${project.name} · ${childRows.length} item${childRows.length === 1 ? "" : "s"}`;
  els.itemDetailsContent.innerHTML = `
    <section class="item-details-grid">
      <div><span>Submittal Number</span><strong>${escapeHtml(record.number || "—")}</strong></div>
      <div><span>Specification Section</span><strong>${escapeHtml(specification.number || "—")}</strong></div>
      <div><span>Specification Description</span><strong>${escapeHtml(specification.title || record.description || "—")}</strong></div>
      <div><span>Submitted Date</span><strong>${escapeHtml(submittedDate || "—")}</strong></div>
      <div><span>Approved Date</span><strong>${escapeHtml(approvedDate || "—")}</strong></div>
      <div><span>Status</span><strong>${escapeHtml(approvedDate ? "Approved" : record.status || "Draft")}</strong></div>
    </section>
    <section class="item-history">
      <h4>Included Material Log Items</h4>
      <div class="table-shell">
        <table class="report-table">
          <thead><tr><th>Tag #</th><th>Item Description</th><th>Provider</th><th>Category</th><th>Quantity</th><th>Units</th><th>Submittal Status</th></tr></thead>
          <tbody>${childRows.map((row) => `<tr><td>${escapeHtml(row[FIELD.tag] || "")}</td><td>${escapeHtml(row[FIELD.item] || "")}</td><td>${escapeHtml(row[FIELD.provider] || "")}</td><td>${escapeHtml(row[FIELD.category] || "")}</td><td>${escapeHtml(row[FIELD.quantity] ?? "")}</td><td>${escapeHtml(row[FIELD.units] || "")}</td><td>${escapeHtml(row[FIELD.status] || "")}</td></tr>`).join("") || `<tr><td colspan="7" class="empty">No linked material items were found.</td></tr>`}</tbody>
        </table>
      </div>
    </section>
  `;
  if (!els.itemDetailsDialog.open) els.itemDetailsDialog.showModal();
}

function restoreActivityValue(activityId) {
  if (!requireSharedEditing()) return;
  const entry = state.activityLog.find((item) => item.id === activityId);
  const row = state.rows.find((item) => rowKey(item) === state.detailRowKey);
  if (!entry || !row || !confirm(`Restore the previous ${entry.field} value?`)) return;
  saveCellEdit(row, entry.field, entry.previousValue);
  state.filtered = state.rows.filter(matchesFilters);
  render();
  openItemDetails(row);
}

function bindItemDetailButtons() {
  els.logBody.querySelectorAll("[data-view-row]").forEach((button) => {
    button.addEventListener("click", () => {
      const row = state.rows.find((candidate) => rowKey(candidate) === button.dataset.viewRow);
      if (row) openItemDetails(row);
    });
  });
}

function projectAlerts() {
  const today = todayExcelSerial();
  const alerts = [];
  state.projects.filter((project) => !project.archived).forEach((project) => {
    (state.rowsByProject[project.id] || []).forEach((row) => {
      const base = { projectId: project.id, projectName: project.name, rowKey: rowKey(row), row };
      const scheduled = numeric(row[FIELD.scheduledRelease]);
      const expectedDelivery = numeric(row[FIELD.delivery]);
      const required = numeric(row[FIELD.required]);
      const submittalExpected = numeric(row[FIELD.submittalReturnExpected]);
      if (scheduled !== null && scheduled < today && !clean(row[FIELD.released])) alerts.push({ ...base, type: "Scheduled release overdue" });
      if (expectedDelivery !== null && required !== null && expectedDelivery > required) alerts.push({ ...base, type: "Delivery later than required date" });
      if (submittalExpected !== null && submittalExpected < today && !clean(row[FIELD.submittalReturnActual])) alerts.push({ ...base, type: "Submittal return overdue" });
      if (required !== null && required >= today && required <= today + 30 && !row[FIELD.delivered]) alerts.push({ ...base, type: "Required onsite within 30 days" });
    });
  });
  return alerts;
}

function renderAlerts() {
  const alerts = projectAlerts();
  els.alertCount.textContent = alerts.length;
  els.alertsList.innerHTML = alerts.map((alert) => `
    <button type="button" data-alert-project="${escapeHtml(alert.projectId)}" data-alert-row="${escapeHtml(alert.rowKey)}">
      <strong>${escapeHtml(alert.type)}</strong>
      <span>${escapeHtml(clean(alert.row[FIELD.item]) || clean(alert.row[FIELD.tag]) || "Material item")}</span>
      <small>${escapeHtml(alert.projectName)}</small>
    </button>
  `).join("") || `<p class="empty">No active alerts.</p>`;
  els.alertsList.querySelectorAll("[data-alert-project]").forEach((button) => {
    button.addEventListener("click", () => {
      loadProject(button.dataset.alertProject);
      const row = state.rows.find((item) => rowKey(item) === button.dataset.alertRow);
      els.search.value = clean(row?.[FIELD.tag]) || clean(row?.[FIELD.item]);
      state.filtered = state.rows.filter(matchesFilters);
      render();
      setView("log");
      els.alertsDialog.close();
    });
  });
}

function procurementBucket(row) {
  const status = normalizeKey(row[FIELD.status]);
  if (!clean(row[FIELD.released]) || status.includes("REQUEST") || status.includes("QUOTE") || status.includes("SUBMIT")) return "Pre-release";
  if (!clean(row[FIELD.delivery]) || status.includes("RAN") || status.includes("RAR") || status.includes("NET")) return "Pending delivery";
  if (numeric(row[FIELD.remaining]) !== null && numeric(row[FIELD.remaining]) <= 30) return "Due onsite";
  return "Released / tracking";
}

function renderProcurement() {
  const buckets = ["Pre-release", "Pending delivery", "Due onsite", "Released / tracking"];
  els.procurementBoard.innerHTML = buckets.map((bucket) => {
    const rows = state.filtered.filter((row) => procurementBucket(row) === bucket);
    return `
      <section class="board-column">
        <header><span>${bucket}</span><span>${rows.length}</span></header>
        <div class="cards">
          ${rows.slice(0, 30).map((row) => `
            <article class="list-row">
              <div class="title-line">
                <span>${escapeHtml(row[FIELD.tag] || "No tag")}</span>
                <span class="badge ${statusClass(row[FIELD.status])}">${escapeHtml(row[FIELD.status] || "No status")}</span>
              </div>
              <strong>${escapeHtml(row[FIELD.item])}</strong>
              <div class="meta">${escapeHtml(row[FIELD.provider])}</div>
              <div class="meta">Delivery: ${escapeHtml(excelDate(row[FIELD.delivery]) || "Not set")}</div>
            </article>
          `).join("") || `<p class="empty">No matching records.</p>`}
        </div>
      </section>
    `;
  }).join("");
}

function reportProjects() {
  return state.projects.filter((project) => !project.archived || project.id === state.activeProjectId);
}

function usesKeeneSubmittalBackfill(project) {
  return /KEENE|MARTEL/.test(normalizeKey(project?.name));
}

function canonicalSubmittalNumber(value) {
  return normalizeKey(value).replace(/[–—]/g, "-").replace(/\s*-\s*/g, "-");
}

function savedRecordMatchesSubmittal(record, number) {
  const key = canonicalSubmittalNumber(number);
  if (!key) return false;
  return canonicalSubmittalNumber(record.number) === key
    || canonicalSubmittalNumber(record.fileName).includes(key);
}

function submittalTitleFromAttachedFiles(rows, number) {
  const numberPattern = clean(number).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const candidate = rows.flatMap((row) => submittalFiles(row[FIELD.submittalFiles]))
    .map((file) => clean(file.name))
    .find((name) => canonicalSubmittalNumber(name).includes(canonicalSubmittalNumber(number)));
  if (!candidate) return "";
  return candidate
    .replace(/\.[a-z0-9]{2,5}$/i, "")
    .replace(/[–—]/g, "-")
    .replace(new RegExp(`^\\s*${numberPattern}\\s*[-_:]?\\s*`, "i"), "")
    .replace(/\s*\((?:submitted|approved|returned|resubmitted|revised)\)\s*$/i, "")
    .trim();
}

function submittalParentRecordsForProject(project) {
  if (!usesKeeneSubmittalBackfill(project)) {
    return state.submittals.filter((record) => record.projectId === project.id);
  }
  const grouped = new Map();
  const projectRows = loadRowsForProject(project);
  const projectRowsByKey = new Map(projectRows.map((row) => [rowKey(row), row]));
  projectRows.forEach((row) => {
    const number = clean(row[FIELD.submittal]);
    if (!number) return;
    const key = normalizeKey(number);
    if (!grouped.has(key)) {
      grouped.set(key, {
        id: `keene-log-${project.id}-${key}`,
        projectId: project.id,
        number,
        specificationSection: clean(row[FIELD.spec]),
        description: specificationParts(row[FIELD.spec]).title || clean(row[FIELD.item]),
        status: clean(row[FIELD.status]) || "Submitted",
        rowKeys: [],
        createdAt: "",
        source: "material-log-backfill",
      });
    }
    const parent = grouped.get(key);
    parent.rowKeys.push(rowKey(row));
    if (!parent.specificationSection && clean(row[FIELD.spec])) parent.specificationSection = clean(row[FIELD.spec]);
    const submittedSerial = reportNumeric(row[FIELD.dateSubmitted]);
    if (submittedSerial !== null && (!parent.createdAt || submittedSerial > Number(parent.createdAt))) {
      parent.createdAt = String(submittedSerial);
    }
  });
  const savedRecords = state.submittals
    .filter((record) => record.projectId === project.id)
    .sort((a, b) => clean(b.createdAt).localeCompare(clean(a.createdAt)));
  return [...grouped.values()].map((backfillRecord) => {
    const attachedTitle = submittalTitleFromAttachedFiles(
      (backfillRecord.rowKeys || []).map((key) => projectRowsByKey.get(key)).filter(Boolean),
      backfillRecord.number,
    );
    const recordWithLegacyTitle = attachedTitle ? { ...backfillRecord, description: attachedTitle } : backfillRecord;
    const savedRecord = savedRecords.find((record) => savedRecordMatchesSubmittal(record, backfillRecord.number));
    if (!savedRecord) return recordWithLegacyTitle;
    return {
      ...recordWithLegacyTitle,
      ...savedRecord,
      number: backfillRecord.number,
      description: clean(savedRecord.title || savedRecord.description) || attachedTitle || backfillRecord.description,
      rowKeys: [...new Set([...(backfillRecord.rowKeys || []), ...(savedRecord.rowKeys || [])])],
      source: savedRecord.source || "saved-submittal",
    };
  });
}

function selectedReportProjects() {
  const selected = els.reportProject.value;
  const projects = reportProjects();
  return selected === "all"
    ? projects
    : projects.filter((project) => project.id === selected);
}

function providerReportLines() {
  const selectedProvider = clean(els.reportProvider.value);
  return selectedReportProjects().flatMap((project) => {
    const rows = loadRowsForProject(project);
    return rows.flatMap((row) => {
      const provider = clean(row[FIELD.provider]) || "No provider";
      if (selectedProvider !== "all" && provider !== selectedProvider) return [];
      return rowDeliveries(row)
        .filter((delivery) => numeric(delivery.qtyDelivered) !== null && numeric(delivery.qtyDelivered) > 0)
        .map((delivery) => {
          const poUnitSource = clean(delivery.unitPricePo) ? delivery.unitPricePo : row[FIELD.unitPricePo];
          const poAmount = reportLineAmount(delivery.qtyDelivered, poUnitSource);
          const invoiceAmount = reportLineAmount(delivery.qtyDelivered, delivery.unitPriceInvoice);
          return {
            project: project.name,
            provider,
            tag: clean(row[FIELD.tag]),
            item: clean(row[FIELD.item]),
            deliveryDate: formattedDeliveryDate(delivery),
            ticket: clean(delivery.ticketNumber),
            quantity: numeric(delivery.qtyDelivered) ?? clean(delivery.qtyDelivered),
            units: clean(delivery.units) || clean(row[FIELD.units]),
            poUnit: moneyValue(poUnitSource),
            invoiceUnit: moneyValue(delivery.unitPriceInvoice),
            poAmount,
            invoiceAmount,
            variance: invoiceAmount - poAmount,
            notes: clean(delivery.notes),
          };
        });
    });
  });
}

function providerReportTotals(lines) {
  return lines.reduce((totals, line) => {
    totals.quantity += numeric(line.quantity) || 0;
    totals.poAmount += line.poAmount;
    totals.invoiceAmount += line.invoiceAmount;
    totals.variance += line.variance;
    if (Math.abs(line.variance) > 0.005) totals.discrepancies += 1;
    return totals;
  }, {
    quantity: 0,
    poAmount: 0,
    invoiceAmount: 0,
    variance: 0,
    discrepancies: 0,
  });
}

function selectedReportItems() {
  const selectedProvider = clean(els.reportProvider.value || "all");
  return selectedReportProjects().flatMap((project) => loadRowsForProject(project)
    .map((row) => ({ project, row }))
    .filter(({ row }) => selectedProvider === "all" || (clean(row[FIELD.provider]) || "No provider") === selectedProvider));
}

function reportItemLabel(row) {
  return clean(row[FIELD.item]) || clean(row[FIELD.tag]) || "Material item";
}

function reportNumeric(value) {
  return hasMeaningfulValue(value) ? numeric(value) : null;
}

function deliveryReportStatus(row) {
  const quantity = reportNumeric(row[FIELD.quantity]) || 0;
  const deliveredQuantity = quantityDelivered(row);
  if (row[FIELD.delivered] || (quantity > 0 && deliveredQuantity >= quantity)) return "Delivered";
  if (deliveredQuantity > 0) return "Partially Delivered";
  const expected = reportNumeric(row[FIELD.delivery]);
  if (expected !== null && expected < todayExcelSerial()) return "Delivery Overdue";
  if (row[FIELD.isReleased] || clean(row[FIELD.released])) return "Released / Awaiting Delivery";
  return "Not Released";
}

function requiredOnsiteStatus(row) {
  const required = reportNumeric(row[FIELD.required]);
  if (required === null) return "Date Not Set";
  const days = required - todayExcelSerial();
  if (row[FIELD.delivered]) return "Delivered";
  if (days < 0) return "Overdue";
  if (days <= 30) return "Due Within 30 Days";
  if (days <= 180) return "Due Within 6 Months";
  return "Due Later";
}

function itemHasBeenSubmitted(project, row) {
  if (reportNumeric(row[FIELD.dateSubmitted]) !== null || clean(row[FIELD.submittal])) return true;
  if (submittalStatusIndicatesSubmitted(row[FIELD.status])) return true;
  const key = rowKey(row);
  return state.submittals.some((record) => (
    record.projectId === project.id
    && record.sentAt
    && Array.isArray(record.rowKeys)
    && record.rowKeys.includes(key)
  ));
}

function vendorPricingReportItems() {
  const request = activePricingRequest();
  const rows = request
    ? state.rows.filter((row) => request.rowKeys.includes(rowKey(row)))
    : selectedBulkRows();
  return rows.map((row) => ({ project: activeProject(), row }));
}

function activePricingRequest() {
  return state.pricingRequests.find((request) => !request.deletedAt && request.id === state.activePricingRequestId && request.projectId === state.activeProjectId) || null;
}

function pricingVendorId(name) {
  return `vendor-${safeFileName(name)}-${Date.now()}-${Math.floor(Math.random() * 10000)}`;
}

function selectedPricingVendor(request = activePricingRequest()) {
  if (!request?.vendors?.length) return null;
  return request.vendors.find((vendor) => vendor.id === els.pricingVendorSelect.value) || request.vendors[0];
}

function pricingQuote(request, vendorId, rowKeyValue) {
  return request?.quotes?.[vendorId]?.[rowKeyValue] || {};
}

function pricingRequestIsFinalized(request = activePricingRequest()) {
  return Boolean(request?.finalizedAt && !(request?.rowKeys || []).length && pricingPurchaseOrders(request).length);
}

function pricingPurchaseOrders(request = activePricingRequest()) {
  return Array.isArray(request?.purchaseOrders) ? request.purchaseOrders : [];
}

function reconcileBuyoutGroupProgress(request) {
  if (!request) return false;
  const issuedKeys = new Set(pricingPurchaseOrders(request).flatMap((purchaseOrder) => (purchaseOrder.baselineItems || []).map((line) => line.rowKey)).filter(Boolean));
  const previousKeys = request.rowKeys || [];
  const remainingKeys = previousKeys.filter((key) => !issuedKeys.has(key));
  let changed = remainingKeys.length !== previousKeys.length;
  if (changed) {
    request.rowKeys = remainingKeys;
    issuedKeys.forEach((key) => {
      if (request.awards) delete request.awards[key];
      Object.values(request.quotes || {}).forEach((quotes) => { if (quotes) delete quotes[key]; });
    });
  }
  if (remainingKeys.length === 0 && pricingPurchaseOrders(request).length) {
    if (!request.finalizedAt) {
      request.finalizedAt = pricingPurchaseOrders(request).map((purchaseOrder) => purchaseOrder.issuedAt).filter(Boolean).sort().at(-1) || new Date().toISOString();
      changed = true;
    }
  } else if (request.finalizedAt) {
    delete request.finalizedAt;
    delete request.finalizedBy;
    changed = true;
  }
  if (changed) request.updatedAt = new Date().toISOString();
  return changed;
}

function appendMaterialPoNumber(row, poNumber) {
  const numbers = uniqueSorted([
    ...clean(row[FIELD.poNumber]).split(" | ").map(clean).filter(Boolean),
    clean(poNumber),
  ]);
  row[FIELD.poNumber] = numbers.join(" | ") || null;
}

function syncMaterialPoNumbers() {
  const numbersByRow = new Map();
  buyoutGroupsForProject().forEach((group) => {
    pricingPurchaseOrders(group).forEach((purchaseOrder) => {
      const rowKeys = [
        ...(purchaseOrder.baselineItems || []).map((line) => line.rowKey),
        ...(purchaseOrder.changeOrders || []).flatMap((changeOrder) => (changeOrder.lines || []).map((line) => line.rowKey)),
      ];
      rowKeys.filter(Boolean).forEach((key) => {
        const numbers = numbersByRow.get(key) || new Set();
        numbers.add(clean(purchaseOrder.poNumber));
        numbersByRow.set(key, numbers);
      });
    });
  });
  state.rows.forEach((row) => {
    const numbers = [...(numbersByRow.get(rowKey(row)) || [])].filter(Boolean).sort((a, b) => a.localeCompare(b));
    row[FIELD.poNumber] = numbers.join(" | ") || null;
  });
  state.rowsByProject[state.activeProjectId] = state.rows;
}

function selectedVendorPurchaseOrder(request = activePricingRequest(), vendor = selectedPricingVendor(request)) {
  if (!request || !vendor) return null;
  return pricingPurchaseOrders(request).filter((purchaseOrder) => purchaseOrder.vendorId === vendor.id).at(-1) || null;
}

function purchaseOrderChangeTotal(purchaseOrder) {
  return (purchaseOrder?.changeOrders || []).reduce((total, changeOrder) => (
    total + (changeOrder.lines || []).reduce((lineTotal, line) => lineTotal + (Number(line.amount) || 0), 0)
  ), 0);
}

function purchaseOrderOriginalTotal(purchaseOrder) {
  return (purchaseOrder?.baselineItems || []).reduce((total, line) => total + (Number(line.extended) || 0), 0);
}

function purchaseOrderCurrentLines(purchaseOrder) {
  const lines = new Map();
  (purchaseOrder?.baselineItems || []).forEach((line) => {
    lines.set(line.rowKey, {
      ...line,
      quantity: Number(line.quantity) || 0,
      committedAmount: Number(line.extended) || 0,
    });
  });
  (purchaseOrder?.changeOrders || []).forEach((changeOrder) => {
    (changeOrder.lines || []).forEach((changeLine) => {
      const existing = lines.get(changeLine.rowKey) || {
        rowKey: changeLine.rowKey,
        category: changeLine.category,
        description: changeLine.description,
        units: changeLine.units,
        quantity: 0,
        unitPrice: Number(changeLine.unitPrice) || 0,
        notes: changeLine.notes || "",
        committedAmount: 0,
      };
      existing.quantity += Number(changeLine.quantityChange) || 0;
      existing.committedAmount += Number(changeLine.amount) || 0;
      if (Number(changeLine.unitPrice) >= 0) existing.unitPrice = Number(changeLine.unitPrice);
      lines.set(changeLine.rowKey, existing);
    });
  });
  return [...lines.values()];
}

function comparePricingReportLines(a, b) {
  return clean(a.category).localeCompare(clean(b.category))
    || clean(a.description).localeCompare(clean(b.description));
}

function purchaseOrderReportLines(purchaseOrder) {
  return purchaseOrderCurrentLines(purchaseOrder)
    .filter((line) => line.quantity !== 0 || line.committedAmount !== 0)
    .map((line) => ({
      rowKey: line.rowKey,
      category: line.category,
      description: line.description,
      quantity: line.quantity,
      unit: line.units,
      notes: line.notes,
      unitPrice: line.quantity ? line.committedAmount / line.quantity : line.unitPrice,
      extended: line.committedAmount,
    }))
    .sort(comparePricingReportLines);
}

function finalizedPricingEditWarning() {
  alert("Every item in this Buyout Group has been placed on an issued PO. Use a Change Order to add or deduct material.");
}

function pricingRequestItems(request = activePricingRequest()) {
  if (!request) return vendorPricingReportItems();
  const keys = new Set(request.rowKeys || []);
  return state.rows.filter((row) => keys.has(rowKey(row))).map((row) => ({ project: activeProject(), row }));
}

function buyoutGroupsForProject(projectId = state.activeProjectId) {
  return state.pricingRequests
    .filter((group) => !group.deletedAt && group.projectId === projectId)
    .sort((a, b) => clean(a.name).localeCompare(clean(b.name)));
}

function buyoutGroupByName(name, projectId = state.activeProjectId) {
  const key = normalizeKey(name);
  return buyoutGroupsForProject(projectId).find((group) => normalizeKey(group.name) === key) || null;
}

function createBuyoutGroupRecord(name, rowKeys = [], selectGroup = true) {
  const groupName = clean(name);
  if (!groupName) return null;
  if (buyoutGroupByName(groupName)) {
    alert(`A Buyout Group named "${groupName}" already exists in ${activeProject().name}. Enter a different name.`);
    return null;
  }
  const now = new Date().toISOString();
  const group = {
    id: `pricing-${Date.now()}-${Math.floor(Math.random() * 100000)}`,
    projectId: state.activeProjectId,
    name: groupName,
    completedDate: els.reportPricingDate.value || now.slice(0, 10),
    rowKeys: [...new Set(rowKeys)],
    vendors: [],
    quotes: {},
    awards: {},
    createdAt: now,
    updatedAt: now,
    createdBy: actorLabel(),
  };
  state.pricingRequests.unshift(group);
  if (selectGroup) state.activePricingRequestId = group.id;
  return group;
}

function syncRowBuyoutGroup(row, rawName) {
  const name = clean(rawName);
  const key = rowKey(row);
  let target = name ? buyoutGroupByName(name) : null;
  if (name && !target) target = createBuyoutGroupRecord(name, [], false);
  if (name && !target) return undefined;
  if (target?.finalizedAt && !(target.rowKeys || []).includes(key)) {
    alert(`The ${target.name} Buyout Group is finalized. Add this material through a Change Order instead.`);
    return undefined;
  }
  const now = new Date().toISOString();
  buyoutGroupsForProject().forEach((group) => {
    if (group.finalizedAt) return;
    const keys = new Set(group.rowKeys || []);
    const wasIncluded = keys.has(key);
    if (group.id === target?.id) keys.add(key);
    else keys.delete(key);
    if (wasIncluded === keys.has(key)) return;
    group.rowKeys = [...keys];
    group.updatedAt = now;
  });
  return target?.name || null;
}

function savePricingRequestSelection() {
  if (!requireSharedEditing()) return;
  const rows = selectedBulkRows();
  if (!rows.length) return alert("Select material-log items before creating a Buyout Group from selected items.");
  const defaultName = `${activeProject().name} Buyout Group ${new Date().toLocaleDateString()}`;
  const name = clean(prompt("Buyout Group name:", defaultName));
  if (!name) return;
  const group = createBuyoutGroupRecord(name, rows.map(rowKey));
  if (!group) return;
  rows.forEach((row) => saveCellEdit(row, FIELD.buyoutGroup, group.name));
  queueSharedSave();
  renderPurchasing();
  els.pricingSaveStatus.textContent = "Buyout Group created";
}

function createBuyoutGroupFromForm(event) {
  event.preventDefault();
  if (!requireSharedEditing()) return;
  const group = createBuyoutGroupRecord(els.buyoutGroupInput.value);
  if (!group) return;
  els.buyoutGroupInput.value = "";
  queueSharedSave();
  renderPurchasing();
  els.pricingSaveStatus.textContent = `${group.name} created`;
}

function updateBuyoutGroupRowNames(group, oldName, newName) {
  const rows = group.projectId === state.activeProjectId ? state.rows : (state.rowsByProject[group.projectId] || []);
  let savedEdits = {};
  try {
    savedEdits = JSON.parse(localStorage.getItem(EDIT_PREF_KEY) || "{}");
  } catch {
    savedEdits = {};
  }
  const now = new Date().toISOString();
  rows.forEach((row) => {
    if (normalizeKey(row[FIELD.buyoutGroup]) !== normalizeKey(oldName)) return;
    const previousValue = row[FIELD.buyoutGroup];
    row[FIELD.buyoutGroup] = newName || null;
    row._updatedAt = now;
    row._updatedBy = actorLabel();
    row._fieldUpdatedAt = { ...(row._fieldUpdatedAt || {}), [FIELD.buyoutGroup]: now };
    savedEdits[rowKey(row)] = { ...(savedEdits[rowKey(row)] || {}), [FIELD.buyoutGroup]: newName || null };
    recordActivity(row, FIELD.buyoutGroup, previousValue, newName || null, newName ? "Buyout Group renamed" : "Buyout Group deleted", group.projectId);
  });
  state.rowsByProject[group.projectId] = rows;
  localStorage.setItem(projectRowsKey(group.projectId), JSON.stringify(rows));
  localStorage.setItem(EDIT_PREF_KEY, JSON.stringify(savedEdits));
  if (group.projectId === state.activeProjectId) {
    state.rows = rows;
    state.filtered = state.rows.filter(matchesFilters);
  }
}

function renameBuyoutGroup(groupId) {
  if (!requireSharedEditing()) return;
  if (!["admin", "editor"].includes(state.currentRole)) return alert("Editor or Admin access is required to rename a Buyout Group.");
  const group = state.pricingRequests.find((item) => item.id === groupId && !item.deletedAt);
  if (!group) return;
  const name = clean(prompt("Rename Buyout Group:", group.name));
  if (!name || name === group.name) return;
  const duplicate = buyoutGroupsForProject(group.projectId).some((item) => item.id !== group.id && normalizeKey(item.name) === normalizeKey(name));
  if (duplicate) return alert(`A Buyout Group named "${name}" already exists in this project.`);
  const oldName = group.name;
  group.name = name;
  group.updatedAt = new Date().toISOString();
  group.renamedBy = actorLabel();
  updateBuyoutGroupRowNames(group, oldName, name);
  queueSharedSave();
  renderLog();
  renderColumnMenu();
  renderPurchasing();
}

function deleteBuyoutGroup(groupId) {
  if (!requireSharedEditing()) return;
  if (state.currentRole !== "admin") return alert("Admin access is required to delete a Buyout Group.");
  const group = state.pricingRequests.find((item) => item.id === groupId && !item.deletedAt);
  if (!group) return;
  const purchaseOrders = pricingPurchaseOrders(group);
  const changeOrderCount = purchaseOrders.reduce((count, purchaseOrder) => count + (purchaseOrder.changeOrders || []).length, 0);
  const historyWarning = purchaseOrders.length
    ? ` This will also remove ${purchaseOrders.length} PO record${purchaseOrders.length === 1 ? "" : "s"} and ${changeOrderCount} Change Order record${changeOrderCount === 1 ? "" : "s"} from the app.`
    : "";
  if (!confirm(`Delete the ${group.name} Buyout Group and clear it from assigned Material Log items?${historyWarning} This cannot be undone in the app.`)) return;
  updateBuyoutGroupRowNames(group, group.name, null);
  group.deletedAt = new Date().toISOString();
  group.deletedBy = actorLabel();
  group.updatedAt = group.deletedAt;
  if (state.activePricingRequestId === group.id) state.activePricingRequestId = "";
  queueSharedSave();
  renderLog();
  renderColumnMenu();
  renderPurchasing();
}

function addPricingVendor() {
  if (!requireSharedEditing()) return;
  const request = activePricingRequest();
  if (!request) return alert("Create or select a Buyout Group before adding vendors.");
  if (pricingRequestIsFinalized(request)) return finalizedPricingEditWarning();
  const currentVendorId = selectedPricingVendor(request)?.id || "";
  const name = canonicalSupplierName(els.pricingVendorInput.value) || clean(els.pricingVendorInput.value);
  if (!name) return;
  const existing = request.vendors.find((vendor) => normalizeKey(vendor.name) === normalizeKey(name));
  if (existing) {
    els.pricingVendorSelect.value = existing.id;
    els.pricingVendorInput.value = "";
    renderPurchasing();
    return;
  }
  const vendor = { id: pricingVendorId(name), name };
  request.vendors.push(vendor);
  request.quotes[vendor.id] = {};
  request.updatedAt = new Date().toISOString();
  state.adminLists.suppliers = cleanSupplierList([...state.adminLists.suppliers, name]);
  saveAdminLists();
  els.pricingVendorInput.value = "";
  renderPurchasing();
  els.pricingVendorSelect.value = currentVendorId || vendor.id;
  renderVendorPricingReport();
}

function removePricingVendor(vendorId) {
  if (!requireSharedEditing()) return;
  const request = activePricingRequest();
  const vendor = request?.vendors?.find((item) => item.id === vendorId);
  if (!request || !vendor || pricingRequestIsFinalized(request)) return;
  const awardedCount = (request.rowKeys || []).filter((key) => request.awards?.[key] === vendorId).length;
  if (!confirm(`Remove ${vendor.name} from this Buyout Group?${awardedCount ? ` ${awardedCount} award assignment${awardedCount === 1 ? "" : "s"} will also be cleared.` : ""}`)) return;
  request.vendors = request.vendors.filter((item) => item.id !== vendorId);
  if (request.quotes) delete request.quotes[vendorId];
  Object.keys(request.awards || {}).forEach((key) => {
    if (request.awards[key] === vendorId) delete request.awards[key];
  });
  request.updatedAt = new Date().toISOString();
  queueSharedSave();
  renderPurchasing();
}

function applyLowestPricingAwards(request = activePricingRequest()) {
  if (!request || request.awardMode !== "auto") return;
  request.awards ||= {};
  (request.rowKeys || []).forEach((key) => {
    const priced = (request.vendors || []).map((vendor) => ({
      vendor,
      price: Number(pricingQuote(request, vendor.id, key).unitPrice),
      raw: pricingQuote(request, vendor.id, key).unitPrice,
    })).filter((bid) => bid.raw !== "" && bid.raw !== undefined && Number.isFinite(bid.price));
    if (!priced.length) delete request.awards[key];
    else request.awards[key] = priced.sort((a, b) => a.price - b.price || a.vendor.name.localeCompare(b.vendor.name))[0].vendor.id;
  });
  syncPricingAwardsToMaterialLog(request, request.rowKeys || []);
  request.updatedAt = new Date().toISOString();
  queueSharedSave();
}

function setPricingAwardMode(mode) {
  if (!requireSharedEditing()) return;
  const request = activePricingRequest();
  if (!request || pricingRequestIsFinalized(request)) return;
  request.awardMode = mode === "auto" ? "auto" : "manual";
  if (request.awardMode === "auto") applyLowestPricingAwards(request);
  else queueSharedSave();
  renderPurchasing();
}

function addMaterialLogItemToBuyoutGroup() {
  if (!requireSharedEditing()) return;
  const request = activePricingRequest();
  const key = els.purchasingAddItemSelect.value;
  const row = state.rows.find((item) => rowKey(item) === key);
  if (!request || !row || pricingRequestIsFinalized(request)) return;
  if (!(request.rowKeys || []).includes(key)) request.rowKeys = [...(request.rowKeys || []), key];
  request.updatedAt = new Date().toISOString();
  saveCellEdit(row, FIELD.buyoutGroup, request.name);
  renderPurchasing();
}

function addSelectedItemsToPricingRequest() {
  if (!requireSharedEditing()) return;
  const request = activePricingRequest();
  if (!request) return alert("Select a Buyout Group first.");
  if (pricingRequestIsFinalized(request)) return finalizedPricingEditWarning();
  const selectedKeys = selectedBulkRows().map(rowKey);
  if (!selectedKeys.length) return alert("Select additional items in the Material Log first.");
  const existingKeys = new Set(request.rowKeys || []);
  const newKeys = selectedKeys.filter((key) => !existingKeys.has(key));
  if (!newKeys.length) return alert("All selected material-log items are already in this Buyout Group.");
  request.rowKeys = [...request.rowKeys, ...newKeys];
  request.updatedAt = new Date().toISOString();
  selectedBulkRows().filter((row) => newKeys.includes(rowKey(row))).forEach((row) => saveCellEdit(row, FIELD.buyoutGroup, request.name));
  renderPurchasing();
  els.pricingSaveStatus.textContent = `${newKeys.length} item${newKeys.length === 1 ? "" : "s"} added to the Buyout Group`;
}

function removeItemFromPricingRequest(rowKeyValue) {
  if (!requireSharedEditing()) return;
  const request = activePricingRequest();
  if (pricingRequestIsFinalized(request)) return finalizedPricingEditWarning();
  const row = state.rows.find((item) => rowKey(item) === rowKeyValue);
  if (!request || !request.rowKeys.includes(rowKeyValue)) return;
  const label = reportItemLabel(row || {});
  if (!confirm(`Remove ${label} from this Buyout Group? The material-log item will not be deleted.`)) return;
  request.rowKeys = request.rowKeys.filter((key) => key !== rowKeyValue);
  if (request.awards) delete request.awards[rowKeyValue];
  Object.values(request.quotes || {}).forEach((vendorQuotes) => {
    if (vendorQuotes) delete vendorQuotes[rowKeyValue];
  });
  request.updatedAt = new Date().toISOString();
  if (row && normalizeKey(row[FIELD.buyoutGroup]) === normalizeKey(request.name)) saveCellEdit(row, FIELD.buyoutGroup, null);
  else queueSharedSave();
  renderPurchasing();
  els.pricingSaveStatus.textContent = `${label} removed from the Buyout Group`;
}

function savePricingQuoteField(rowKeyValue, field, value, updateSummary = true, vendorId = "") {
  if (!requireSharedEditing()) return;
  const request = activePricingRequest();
  if (pricingRequestIsFinalized(request)) return finalizedPricingEditWarning();
  const vendor = request?.vendors?.find((item) => item.id === vendorId) || selectedPricingVendor(request);
  if (!request || !vendor) return;
  request.quotes ||= {};
  request.quotes[vendor.id] ||= {};
  request.quotes[vendor.id][rowKeyValue] = {
    ...(request.quotes[vendor.id][rowKeyValue] || {}),
    [field]: field === "unitPrice" ? (takeoffNumber(value) ?? "") : clean(value),
  };
  request.updatedAt = new Date().toISOString();
  queueSharedSave();
  if (updateSummary) renderPricingSummary(request);
}

function syncPricingAwardsToMaterialLog(request, rowKeys) {
  const now = new Date().toISOString();
  let changed = false;
  rowKeys.forEach((key) => {
    const row = state.rows.find((item) => rowKey(item) === key);
    const vendorId = request.awards?.[key];
    const vendor = request.vendors.find((item) => item.id === vendorId);
    if (!row || !vendor) return;
    const quote = pricingQuote(request, vendorId, key);
    const previousProvider = row[FIELD.provider];
    const previousPrice = row[FIELD.unitPricePo];
    row[FIELD.provider] = vendor.name;
    if (quote.unitPrice !== "" && quote.unitPrice !== undefined) row[FIELD.unitPricePo] = quote.unitPrice;
    row._updatedAt = now;
    row._updatedBy = actorLabel();
    row._fieldUpdatedAt = { ...(row._fieldUpdatedAt || {}), [FIELD.provider]: now, [FIELD.unitPricePo]: now };
    if (previousProvider !== row[FIELD.provider]) recordActivity(row, FIELD.provider, previousProvider, row[FIELD.provider], "Purchasing award saved");
    if (previousPrice !== row[FIELD.unitPricePo]) recordActivity(row, FIELD.unitPricePo, previousPrice, row[FIELD.unitPricePo], "Purchasing award saved");
    changed = true;
  });
  if (!changed) return;
  state.adminLists.suppliers = cleanSupplierList([...state.adminLists.suppliers, ...request.vendors.map((vendor) => vendor.name)]);
  saveCurrentProjectRows();
}

function awardPricingItem(rowKeyValue, vendorId) {
  if (!requireSharedEditing()) return;
  const request = activePricingRequest();
  if (!request) return;
  if (pricingRequestIsFinalized(request)) return finalizedPricingEditWarning();
  request.awards ||= {};
  if (vendorId) request.awards[rowKeyValue] = vendorId;
  else delete request.awards[rowKeyValue];
  if (vendorId) syncPricingAwardsToMaterialLog(request, [rowKeyValue]);
  request.updatedAt = new Date().toISOString();
  queueSharedSave();
  renderPurchasing();
}

function awardCompletePricingList(vendorOverride = "") {
  if (!requireSharedEditing()) return;
  const request = activePricingRequest();
  if (pricingRequestIsFinalized(request)) return finalizedPricingEditWarning();
  const vendorId = typeof vendorOverride === "string" && vendorOverride ? vendorOverride : (els.pricingAwardAllVendor.value || selectedPricingVendor(request)?.id || "");
  if (!request || !vendorId) return alert("Select a vendor first.");
  if (!confirm(`Award all ${request.rowKeys.length} items to ${request.vendors.find((vendor) => vendor.id === vendorId)?.name || "this vendor"}? This will replace all current item-by-item awards for this Buyout Group.`)) return;
  request.awards = Object.fromEntries(request.rowKeys.map((key) => [key, vendorId]));
  syncPricingAwardsToMaterialLog(request, request.rowKeys);
  request.updatedAt = new Date().toISOString();
  state.selectedPricingAwardRows.clear();
  queueSharedSave();
  renderPurchasing();
}

function awardSelectedPricingItems(vendorOverride = "") {
  if (!requireSharedEditing()) return;
  const request = activePricingRequest();
  if (!request) return;
  if (pricingRequestIsFinalized(request)) return finalizedPricingEditWarning();
  const selectedKeys = [...state.selectedPricingAwardRows].filter((key) => request.rowKeys.includes(key));
  const vendorId = typeof vendorOverride === "string" && vendorOverride ? vendorOverride : (els.pricingAwardSelectedVendor.value || selectedPricingVendor(request)?.id || "");
  const vendor = request.vendors.find((item) => item.id === vendorId);
  if (!selectedKeys.length) return alert("Select one or more material items first.");
  if (!vendor) return alert("Select the vendor receiving the selected items.");
  if (!confirm(`Award ${selectedKeys.length} selected item${selectedKeys.length === 1 ? "" : "s"} to ${vendor.name}?`)) return;
  request.awards ||= {};
  selectedKeys.forEach((key) => { request.awards[key] = vendorId; });
  syncPricingAwardsToMaterialLog(request, selectedKeys);
  request.updatedAt = new Date().toISOString();
  state.selectedPricingAwardRows.clear();
  queueSharedSave();
  renderPurchasing();
}

function pendingPoLines(request, vendor) {
  if (!request || !vendor) return [];
  const rowsByKey = new Map(pricingRequestItems(request).map(({ row }) => [rowKey(row), row]));
  return (request.rowKeys || []).filter((key) => request.awards?.[key] === vendor.id).map((key) => {
    const row = rowsByKey.get(key);
    const rawPrice = pricingQuote(request, vendor.id, key).unitPrice;
    const unitPrice = rawPrice === "" || rawPrice === undefined ? null : Number(rawPrice);
    const quantity = numeric(row?.[FIELD.quantity]) || 0;
    return { key, row, quantity, unitPrice, extended: Number.isFinite(unitPrice) ? quantity * unitPrice : null };
  });
}

function closePoIssueDialog() {
  state.activePoIssueContext = null;
  els.poIssueDialog.close();
}

function openPoIssueDialog(requestId, vendorId) {
  if (!requireSharedEditing()) return;
  const request = state.pricingRequests.find((item) => item.id === requestId && !item.deletedAt);
  const vendor = request?.vendors?.find((item) => item.id === vendorId);
  if (!request || !vendor) return alert("The Buyout Group or vendor could not be found.");
  const lines = pendingPoLines(request, vendor);
  if (!lines.length) return alert(`No active items are awarded to ${vendor.name}.`);
  const missingPrices = lines.filter((line) => !Number.isFinite(line.unitPrice));
  const total = lines.reduce((sum, line) => sum + (line.extended || 0), 0);
  state.activePoIssueContext = { requestId, vendorId, poDate: "" };
  els.poIssueContext.textContent = `${request.name} · ${vendor.name} · ${lines.length} item${lines.length === 1 ? "" : "s"}`;
  els.poIssueNumber.value = "";
  els.poIssueDate.value = new Date().toISOString().slice(0, 10);
  els.poIssueBody.innerHTML = lines.map((line) => `<tr><td>${escapeHtml(reportItemLabel(line.row || {}))}</td><td class="number-cell">${escapeHtml(line.quantity)}</td><td>${escapeHtml(line.row?.[FIELD.units] || "")}</td><td class="number-cell ${Number.isFinite(line.unitPrice) ? "" : "missing-price"}">${Number.isFinite(line.unitPrice) ? escapeHtml(formattedMoney(line.unitPrice)) : "Missing price"}</td><td class="number-cell">${line.extended === null ? "—" : escapeHtml(formattedMoney(line.extended))}</td></tr>`).join("");
  els.poIssueTotal.textContent = formattedMoney(total);
  els.poIssueStatus.textContent = missingPrices.length ? `${missingPrices.length} item${missingPrices.length === 1 ? " is" : "s are"} missing a unit price. Enter pricing before issuing the PO.` : "Review the item list and total before confirming.";
  els.poIssueSubmit.disabled = missingPrices.length > 0;
  els.poIssueDialog.showModal();
}

function submitPoIssueDialog(event) {
  event.preventDefault();
  const context = state.activePoIssueContext;
  const request = state.pricingRequests.find((item) => item.id === context?.requestId && !item.deletedAt);
  const vendor = request?.vendors?.find((item) => item.id === context?.vendorId);
  if (!request || !vendor) return alert("The Buyout Group or vendor could not be found.");
  const poNumber = clean(els.poIssueNumber.value);
  if (!poNumber) return void (els.poIssueStatus.textContent = "Enter a PO number.");
  if (pricingPurchaseOrders(request).some((purchaseOrder) => normalizeKey(purchaseOrder.poNumber) === normalizeKey(poNumber))) {
    return void (els.poIssueStatus.textContent = "That PO number is already used in this Buyout Group.");
  }
  context.poDate = els.poIssueDate.value;
  state.activePricingRequestId = request.id;
  renderPurchasing();
  els.pricingVendorSelect.value = vendor.id;
  els.pricingPoNumber.value = poNumber;
  els.poIssueDialog.close();
  issueSelectedVendorPurchaseOrder();
  state.activePoIssueContext = null;
}

function issueSelectedVendorPurchaseOrder() {
  if (!requireSharedEditing()) return;
  const request = activePricingRequest();
  const vendor = selectedPricingVendor(request);
  if (!request || !vendor) return alert("Select a Buyout Group and vendor first.");
  const poNumber = clean(els.pricingPoNumber.value);
  if (!poNumber) return alert("Enter the PO number before selecting PO Issued.");
  const duplicatePo = pricingPurchaseOrders(request).some((purchaseOrder) => normalizeKey(purchaseOrder.poNumber) === normalizeKey(poNumber));
  if (duplicatePo) return alert("That PO number is already used in this Buyout Group.");
  const baselineItems = pricingRequestItems(request).filter(({ row }) => {
    const key = rowKey(row);
    const unitPrice = pricingQuote(request, vendor.id, key).unitPrice;
    return request.awards?.[key] === vendor.id && unitPrice !== "" && unitPrice !== undefined && Number.isFinite(Number(unitPrice));
  }).map(({ row }) => {
    const key = rowKey(row);
    const quantity = numeric(row[FIELD.quantity]) || 0;
    const unitPrice = Number(pricingQuote(request, vendor.id, key).unitPrice);
    return {
      rowKey: key,
      category: clean(row[FIELD.category]) || "REVIEW / OTHER",
      description: reportItemLabel(row),
      quantity,
      units: clean(row[FIELD.units]),
      unitPrice,
      extended: quantity * unitPrice,
      notes: notesForExport(row[FIELD.notes]),
    };
  });
  if (!baselineItems.length) return alert(`No priced items are awarded to ${vendor.name}. Enter pricing and award items before issuing the PO.`);
  const total = baselineItems.reduce((sum, line) => sum + line.extended, 0);
  const remainingAfterIssue = request.rowKeys.length - baselineItems.length;
  const completionMessage = remainingAfterIssue > 0
    ? `${remainingAfterIssue} item${remainingAfterIssue === 1 ? " will" : "s will"} remain active in this Buyout Group.`
    : "All items will be covered and this Buyout Group will be finalized.";
  if (!confirm(`Issue PO ${poNumber} to ${vendor.name} for ${formattedMoney(total)}? ${completionMessage}`)) return;
  const now = new Date().toISOString();
  request.purchaseOrders ||= [];
  const newPurchaseOrder = {
    id: `po-${Date.now()}-${Math.floor(Math.random() * 100000)}`,
    poNumber,
    vendorId: vendor.id,
    vendorName: vendor.name,
    issuedAt: now,
    issuedBy: actorLabel(),
    baselineItems,
    changeOrders: [],
  };
  request.purchaseOrders.push(newPurchaseOrder);
  if (state.activePoIssueContext?.poDate) newPurchaseOrder.poDate = state.activePoIssueContext.poDate;
  state.selectedPurchasingPoId = newPurchaseOrder.id;
  const issuedKeys = new Set(baselineItems.map((line) => line.rowKey));
  request.rowKeys = request.rowKeys.filter((key) => !issuedKeys.has(key));
  issuedKeys.forEach((key) => {
    if (request.awards) delete request.awards[key];
    Object.values(request.quotes || {}).forEach((quotes) => { if (quotes) delete quotes[key]; });
    state.selectedPricingAwardRows.delete(key);
  });
  if (request.rowKeys.length === 0) {
    request.finalizedAt = now;
    request.finalizedBy = actorLabel();
  } else {
    delete request.finalizedAt;
    delete request.finalizedBy;
  }
  request.updatedAt = now;
  baselineItems.forEach((line) => {
    const materialRow = state.rows.find((row) => rowKey(row) === line.rowKey);
    if (!materialRow) return;
    const previousProvider = materialRow[FIELD.provider];
    const previousPrice = materialRow[FIELD.unitPricePo];
    const previousPoNumber = materialRow[FIELD.poNumber];
    materialRow[FIELD.provider] = vendor.name;
    materialRow[FIELD.unitPricePo] = line.unitPrice;
    appendMaterialPoNumber(materialRow, poNumber);
    materialRow._updatedAt = now;
    materialRow._updatedBy = actorLabel();
    materialRow._fieldUpdatedAt = { ...(materialRow._fieldUpdatedAt || {}), [FIELD.provider]: now, [FIELD.unitPricePo]: now, [FIELD.poNumber]: now };
    recordActivity(materialRow, FIELD.provider, previousProvider, vendor.name);
    recordActivity(materialRow, FIELD.unitPricePo, previousPrice, line.unitPrice);
    recordActivity(materialRow, FIELD.poNumber, previousPoNumber, materialRow[FIELD.poNumber], "PO issued");
  });
  state.adminLists.suppliers = cleanSupplierList([...state.adminLists.suppliers, vendor.name]);
  saveCurrentProjectRows();
  if (request.rowKeys.length) els.pricingPoNumber.value = "";
  renderPurchasing();
}

function changeOrderCandidates(purchaseOrder, request, vendor) {
  const currentLines = purchaseOrderCurrentLines(purchaseOrder);
  const candidates = new Map(currentLines.map((line) => [line.rowKey, {
    rowKey: line.rowKey,
    category: line.category,
    description: line.description,
    currentQuantity: line.quantity,
    units: line.units,
    unitPrice: Number(line.unitPrice) || 0,
    notes: line.notes || "",
  }]));
  selectedBulkRows().forEach((row) => {
    const key = rowKey(row);
    if (candidates.has(key)) return;
    const quotedPrice = pricingQuote(request, vendor.id, key).unitPrice;
    candidates.set(key, {
      rowKey: key,
      category: clean(row[FIELD.category]) || "REVIEW / OTHER",
      description: reportItemLabel(row),
      currentQuantity: 0,
      units: clean(row[FIELD.units]),
      unitPrice: quotedPrice !== "" && quotedPrice !== undefined ? Number(quotedPrice) : (numeric(row[FIELD.unitPricePo]) || 0),
      notes: notesForExport(row[FIELD.notes]),
    });
  });
  return [...candidates.values()];
}

function updateChangeOrderLineAmount(row) {
  const quantity = Number(row.querySelector("[data-change-quantity]").value) || 0;
  const unitPrice = Number(row.querySelector("[data-change-unit-price]").value) || 0;
  row.querySelector("[data-change-amount]").textContent = formattedMoney(quantity * unitPrice);
}

function openPricingChangeOrderDialog() {
  if (!requireSharedEditing()) return;
  const request = activePricingRequest();
  const vendor = selectedPricingVendor(request);
  const purchaseOrder = selectedVendorPurchaseOrder(request, vendor);
  if (!purchaseOrder) return alert("Issue a PO to the selected vendor before creating a Change Order.");
  const candidates = changeOrderCandidates(purchaseOrder, request, vendor);
  state.activePricingChangeOrder = { requestId: request.id, purchaseOrderId: purchaseOrder.id, candidates };
  els.pricingChangeOrderContext.textContent = `${vendor.name} | PO ${purchaseOrder.poNumber}`;
  els.pricingChangeOrderNumber.value = `CO-${String((purchaseOrder.changeOrders || []).length + 1).padStart(2, "0")}`;
  els.pricingChangeOrderDate.value = new Date().toISOString().slice(0, 10);
  els.pricingChangeOrderNote.value = "";
  els.pricingChangeOrderBody.innerHTML = candidates.map((line, index) => `<tr data-change-line="${index}">
    <td>${escapeHtml(line.description)}</td>
    <td class="number">${escapeHtml(line.currentQuantity)}</td>
    <td><input type="number" step="any" value="0" data-change-quantity aria-label="Quantity change for ${escapeHtml(line.description)}" /></td>
    <td>${escapeHtml(line.units)}</td>
    <td><input type="number" min="0" step="any" value="${escapeHtml(line.unitPrice)}" data-change-unit-price aria-label="Unit price for ${escapeHtml(line.description)}" /></td>
    <td class="number" data-change-amount>${formattedMoney(0)}</td>
  </tr>`).join("") || `<tr><td colspan="6" class="empty">No PO items are available.</td></tr>`;
  els.pricingChangeOrderBody.querySelectorAll("input").forEach((input) => {
    input.addEventListener("input", () => updateChangeOrderLineAmount(input.closest("tr")));
  });
  els.pricingChangeOrderDialog.showModal();
}

function savePricingChangeOrder(event) {
  event.preventDefault();
  if (!requireSharedEditing()) return;
  const context = state.activePricingChangeOrder;
  const request = state.pricingRequests.find((item) => item.id === context?.requestId);
  const purchaseOrder = pricingPurchaseOrders(request).find((item) => item.id === context?.purchaseOrderId);
  if (!request || !purchaseOrder) return alert("The PO could not be found. Close the window and try again.");
  const number = clean(els.pricingChangeOrderNumber.value);
  if (!number) return alert("Enter a Change Order number.");
  if ((purchaseOrder.changeOrders || []).some((changeOrder) => normalizeKey(changeOrder.number) === normalizeKey(number))) return alert("That Change Order number already exists for this PO.");
  const lines = [];
  els.pricingChangeOrderBody.querySelectorAll("[data-change-line]").forEach((row) => {
    const candidate = context.candidates[Number(row.dataset.changeLine)];
    const quantityChange = Number(row.querySelector("[data-change-quantity]").value) || 0;
    const unitPrice = Number(row.querySelector("[data-change-unit-price]").value);
    if (!candidate || quantityChange === 0) return;
    lines.push({
      rowKey: candidate.rowKey,
      category: candidate.category,
      description: candidate.description,
      quantityChange,
      units: candidate.units,
      unitPrice,
      amount: quantityChange * unitPrice,
      notes: candidate.notes,
      previousQuantity: candidate.currentQuantity,
    });
  });
  if (!lines.length) return alert("Enter a positive or negative quantity for at least one item.");
  const invalidPrice = lines.find((line) => !Number.isFinite(line.unitPrice) || line.unitPrice < 0);
  if (invalidPrice) return alert(`Enter a valid unit price for ${invalidPrice.description}.`);
  const overDeduction = lines.find((line) => line.previousQuantity + line.quantityChange < 0);
  if (overDeduction) return alert(`The deduction for ${overDeduction.description} is greater than the current PO quantity.`);
  const changeTotal = lines.reduce((total, line) => total + line.amount, 0);
  if (!confirm(`Save ${number} for ${formattedMoney(changeTotal)} against PO ${purchaseOrder.poNumber}?`)) return;
  const now = new Date().toISOString();
  purchaseOrder.changeOrders ||= [];
  purchaseOrder.changeOrders.push({
    id: `co-${Date.now()}-${Math.floor(Math.random() * 100000)}`,
    number,
    date: els.pricingChangeOrderDate.value,
    note: clean(els.pricingChangeOrderNote.value),
    lines,
    createdAt: now,
    createdBy: actorLabel(),
  });
  request.updatedAt = now;
  lines.filter((line) => line.quantityChange > 0).forEach((line) => {
    const materialRow = state.rows.find((row) => rowKey(row) === line.rowKey);
    if (!materialRow) return;
    const previousProvider = materialRow[FIELD.provider];
    const previousPrice = materialRow[FIELD.unitPricePo];
    const previousPoNumber = materialRow[FIELD.poNumber];
    materialRow[FIELD.provider] = purchaseOrder.vendorName;
    materialRow[FIELD.unitPricePo] = line.unitPrice;
    appendMaterialPoNumber(materialRow, purchaseOrder.poNumber);
    materialRow._updatedAt = now;
    materialRow._updatedBy = actorLabel();
    materialRow._fieldUpdatedAt = { ...(materialRow._fieldUpdatedAt || {}), [FIELD.provider]: now, [FIELD.unitPricePo]: now, [FIELD.poNumber]: now };
    recordActivity(materialRow, FIELD.provider, previousProvider, purchaseOrder.vendorName);
    recordActivity(materialRow, FIELD.unitPricePo, previousPrice, line.unitPrice);
    recordActivity(materialRow, FIELD.poNumber, previousPoNumber, materialRow[FIELD.poNumber], "Change Order added to PO");
  });
  saveCurrentProjectRows();
  els.pricingChangeOrderDialog.close();
  state.activePricingChangeOrder = null;
  renderPurchasing();
}

function applyPricingAwardsToLog() {
  if (!requireSharedEditing()) return;
  const request = activePricingRequest();
  if (!request) return;
  const awarded = Object.entries(request.awards || {}).filter(([, vendorId]) => vendorId);
  if (!awarded.length) return alert("Award at least one item to a vendor first.");
  if (!confirm(`Update ${awarded.length} material-log item${awarded.length === 1 ? "" : "s"} with the awarded vendor and quoted unit price?`)) return;
  const now = new Date().toISOString();
  let updated = 0;
  awarded.forEach(([key, vendorId]) => {
    const row = state.rows.find((item) => rowKey(item) === key);
    const vendor = request.vendors.find((item) => item.id === vendorId);
    if (!row || !vendor) return;
    const quote = pricingQuote(request, vendorId, key);
    const previousProvider = row[FIELD.provider];
    const previousPrice = row[FIELD.unitPricePo];
    row[FIELD.provider] = vendor.name;
    if (quote.unitPrice !== "" && quote.unitPrice !== undefined) row[FIELD.unitPricePo] = quote.unitPrice;
    row._updatedAt = now;
    row._updatedBy = actorLabel();
    row._fieldUpdatedAt = { ...(row._fieldUpdatedAt || {}), [FIELD.provider]: now, [FIELD.unitPricePo]: now };
    recordActivity(row, FIELD.provider, previousProvider, vendor.name);
    if (quote.unitPrice !== "" && quote.unitPrice !== undefined) recordActivity(row, FIELD.unitPricePo, previousPrice, quote.unitPrice);
    updated += 1;
  });
  state.adminLists.suppliers = cleanSupplierList([...state.adminLists.suppliers, ...request.vendors.map((vendor) => vendor.name)]);
  localStorage.setItem(ADMIN_PREF_KEY, JSON.stringify(state.adminLists));
  saveCurrentProjectRows();
  state.filtered = state.rows.filter(matchesFilters);
  populateGlobalFilters();
  request.appliedAt = now;
  request.appliedBy = actorLabel();
  request.updatedAt = now;
  queueSharedSave();
  renderPurchasing();
  els.pricingSaveStatus.textContent = `${updated} item${updated === 1 ? "" : "s"} updated in the material log`;
}

function genericReportDefinition() {
  const reportType = els.reportType.value;
  const items = selectedReportItems();
  const projectLabel = selectedOptionLabel(els.reportProject);
  const providerLabel = selectedOptionLabel(els.reportProvider);
  const suffix = `${projectLabel} - ${providerLabel}`;

  if (reportType === "purchase-accounting") {
    const selectedProjects = selectedReportProjects();
    const projectById = new Map(selectedProjects.map((project) => [project.id, project]));
    const selectedProvider = clean(els.reportProvider.value || "all");
    const rows = state.pricingRequests.filter((request) => !request.deletedAt).flatMap((request) => pricingPurchaseOrders(request).map((purchaseOrder) => {
      const originalTotal = purchaseOrderOriginalTotal(purchaseOrder);
      const changeTotal = purchaseOrderChangeTotal(purchaseOrder);
      return {
        projectId: request.projectId,
        vendorName: purchaseOrder.vendorName,
        originalTotal,
        changeTotal,
        cells: [
          projectById.get(request.projectId)?.name || request.projectId,
          purchaseOrder.vendorName,
          purchaseOrder.poNumber,
          purchaseOrder.issuedAt ? new Date(purchaseOrder.issuedAt).toLocaleDateString() : "",
          formattedMoney(originalTotal),
          formattedMoney(changeTotal),
          formattedMoney(originalTotal + changeTotal),
          (purchaseOrder.changeOrders || []).length,
        ],
      };
    })).filter((line) => (
      projectById.has(line.projectId)
      && (selectedProvider === "all" || normalizeKey(line.vendorName) === normalizeKey(selectedProvider))
    )).sort((a, b) => clean(a.cells[0]).localeCompare(clean(b.cells[0])) || clean(a.vendorName).localeCompare(clean(b.vendorName)) || clean(a.cells[2]).localeCompare(clean(b.cells[2])));
    const originalTotal = rows.reduce((total, line) => total + line.originalTotal, 0);
    const changeTotal = rows.reduce((total, line) => total + line.changeTotal, 0);
    return {
      title: `Purchase Order Accounting - ${suffix}`,
      headers: ["Project", "Supplier", "PO Number", "Issued", "Original PO", "Change Orders", "Current Commitment", "CO Count"],
      rows,
      summaries: [
        ["Purchase Orders", rows.length],
        ["Suppliers", new Set(rows.map((line) => normalizeKey(line.vendorName))).size],
        ["Original PO Total", formattedMoney(originalTotal)],
        ["Change Order Total", formattedMoney(changeTotal)],
        ["Current Commitment", formattedMoney(originalTotal + changeTotal)],
      ],
    };
  }

  if (reportType === "submittal-log") {
    const selectedProjects = selectedReportProjects();
    const selectedProvider = clean(els.reportProvider.value || "all");
    const rows = selectedProjects.flatMap((project) => {
      const records = submittalParentRecordsForProject(project);
      const projectRows = loadRowsForProject(project);
      const representedRowKeys = new Set(records.flatMap((record) => record.rowKeys || []));
      const submittedRows = records.map((record) => {
        const childKeySet = new Set(record.rowKeys || []);
        const childRows = projectRows.filter((row) => childKeySet.has(rowKey(row)));
        const providers = uniqueSorted(childRows.map((row) => clean(row[FIELD.provider]) || "No provider"));
        const responsibleParties = uniqueSorted(childRows.map((row) => clean(row[FIELD.neemResponsibleParty])).filter(Boolean));
        const approvedSerials = childRows.map((row) => reportNumeric(row[FIELD.submittalReturnActual])).filter((value) => value !== null);
        const approvedDate = approvedSerials.length ? excelDate(Math.max(...approvedSerials)) : "";
        const submittedDate = record.sentAt
          ? new Date(record.sentAt).toLocaleDateString()
          : (childRows.map((row) => excelDate(row[FIELD.dateSubmitted])).find(Boolean) || "");
        const specification = specificationParts(record.specificationSection);
        return {
          submittalId: record.id,
          providers,
          submitted: Boolean(submittedDate),
          approved: Boolean(approvedDate),
          createdAt: record.sentAt || record.createdAt || "",
          sortKey: `${specification.number}\u0000${clean(record.number)}`,
          cells: [
            clean(record.number),
            specification.number,
            clean(record.title || record.description) || specification.title,
            providers.join(", "),
            responsibleParties.join(", "),
            submittedDate,
            approvedDate,
            approvedDate ? "Approved" : clean(record.status) || "Draft",
            childRows.length,
          ],
        };
      });
      const unsubmittedRows = projectRows
        .filter((row) => !representedRowKeys.has(rowKey(row)) && !itemHasBeenSubmitted(project, row))
        .map((row) => {
          const provider = clean(row[FIELD.provider]) || "No provider";
          const specification = specificationParts(row[FIELD.spec]);
          return {
            providers: [provider],
            submitted: false,
            approved: false,
            createdAt: "",
            sortKey: `${specification.number}\u0000${reportItemLabel(row)}`,
            className: row[FIELD.critical] ? "report-discrepancy" : "",
            cells: [
              "",
              specification.number,
              reportItemLabel(row),
              provider,
              clean(row[FIELD.neemResponsibleParty]),
              "",
              "",
              "Not Submitted",
              1,
            ],
          };
        });
      return [...submittedRows, ...unsubmittedRows];
    }).filter((line) => selectedProvider === "all" || line.providers.includes(selectedProvider));
    const sortColumn = state.submittalLogSort.column;
    const sortDirection = state.submittalLogSort.direction === "desc" ? -1 : 1;
    rows.sort((first, second) => {
      const firstValue = first.cells[sortColumn];
      const secondValue = second.cells[sortColumn];
      const firstBlank = !clean(firstValue);
      const secondBlank = !clean(secondValue);
      if (firstBlank !== secondBlank) return firstBlank ? 1 : -1;
      if (firstBlank) return clean(first.sortKey).localeCompare(clean(second.sortKey), undefined, { numeric: true });
      if ([5, 6].includes(sortColumn)) {
        const firstDate = Date.parse(firstValue) || 0;
        const secondDate = Date.parse(secondValue) || 0;
        return (firstDate - secondDate) * sortDirection;
      }
      if (sortColumn === 8) return (Number(firstValue) - Number(secondValue)) * sortDirection;
      return clean(firstValue).localeCompare(clean(secondValue), undefined, { numeric: true, sensitivity: "base" }) * sortDirection;
    });
    return {
      title: `Submittal Log - ${suffix}`,
      headers: ["Submittal #", "Specification Section", "Description / Item", "Provider", "NEEM Responsible Party", "Submitted Date", "Approved Date", "Status", "Items"],
      rows,
      summaries: [
        ["Report Lines", rows.length],
        ["Submitted", rows.filter((line) => line.submitted).length],
        ["Not Submitted", rows.filter((line) => !line.submitted).length],
        ["Approved", rows.filter((line) => line.approved).length],
        ["Awaiting Approval", rows.filter((line) => line.submitted && !line.approved).length],
      ],
    };
  }

  if (reportType === "delivery-status") {
    const rows = items.map(({ project, row }) => {
      const status = deliveryReportStatus(row);
      const quantity = reportNumeric(row[FIELD.quantity]) ?? clean(row[FIELD.quantity]);
      const delivered = quantityDelivered(row);
      const remaining = reportNumeric(quantity) === null ? "" : Math.max(Number(quantity) - delivered, 0);
      return {
        status,
        cells: [project.name, clean(row[FIELD.provider]) || "No provider", clean(row[FIELD.category]), clean(row[FIELD.tag]), reportItemLabel(row), quantity, clean(row[FIELD.units]), delivered, remaining, excelDate(row[FIELD.released]), excelDate(row[FIELD.delivery]), excelDate(row[FIELD.required]), status],
      };
    });
    return {
      title: `Delivery Status Report - ${suffix}`,
      headers: ["Project", "Provider", "Category", "Tag #", "Item Description", "Qty", "Units", "Qty Delivered", "Qty Remaining", "Date Released", "Expected Delivery", "Required Onsite", "Delivery Status"],
      rows,
      summaries: [
        ["Total Items", rows.length],
        ["Delivered", rows.filter((line) => line.status === "Delivered").length],
        ["Partially Delivered", rows.filter((line) => line.status === "Partially Delivered").length],
        ["Delivery Overdue", rows.filter((line) => line.status === "Delivery Overdue").length],
        ["Not Released", rows.filter((line) => line.status === "Not Released").length],
      ],
    };
  }

  if (reportType === "material-summary") {
    const groupField = els.reportGroup.value || FIELD.type;
    const groupLabels = {
      [FIELD.type]: "Type",
      [FIELD.category]: "Category",
      [FIELD.item]: "Item Description",
      [FIELD.provider]: "Provider",
      [FIELD.endConnection]: "End Connection",
    };
    const grouped = new Map();
    items.forEach(({ project, row }) => {
      const groupValue = clean(row[groupField]) || "Unspecified";
      const key = `${project.id}\u0000${normalizeKey(groupValue)}`;
      if (!grouped.has(key)) {
        grouped.set(key, {
          project: project.name,
          group: groupValue,
          required: 0,
          delivered: 0,
          units: new Set(),
          itemCount: 0,
        });
      }
      const summary = grouped.get(key);
      summary.required += reportNumeric(row[FIELD.quantity]) || 0;
      summary.delivered += quantityDelivered(row);
      summary.itemCount += 1;
      if (clean(row[FIELD.units])) summary.units.add(clean(row[FIELD.units]));
    });
    const groups = [...grouped.values()].sort((a, b) => (
      a.project.localeCompare(b.project) || a.group.localeCompare(b.group)
    ));
    const rows = groups.map((group) => {
      const remaining = Math.max(group.required - group.delivered, 0);
      return {
        cells: [group.project, group.group, group.itemCount, group.required, group.delivered, remaining, group.units.size === 1 ? [...group.units][0] : (group.units.size ? "Mixed" : "")],
      };
    });
    const totals = groups.reduce((result, group) => {
      result.required += group.required;
      result.delivered += group.delivered;
      result.remaining += Math.max(group.required - group.delivered, 0);
      result.items += group.itemCount;
      return result;
    }, { required: 0, delivered: 0, remaining: 0, items: 0 });
    return {
      title: `Material Quantity Summary by ${groupLabels[groupField] || groupField} - ${suffix}`,
      headers: ["Project", groupLabels[groupField] || groupField, "Line Items", "Total Required", "Total Delivered", "Total Remaining", "Units"],
      rows,
      summaries: [
        ["Summary Groups", rows.length],
        ["Line Items", totals.items],
        ["Total Required", totals.required],
        ["Total Delivered", totals.delivered],
        ["Total Remaining", totals.remaining],
      ],
    };
  }

  if (reportType === "required-onsite") {
    const rows = items
      .filter(({ row }) => reportNumeric(row[FIELD.required]) !== null && !row[FIELD.delivered])
      .sort((a, b) => reportNumeric(a.row[FIELD.required]) - reportNumeric(b.row[FIELD.required]))
      .map(({ project, row }) => {
        const status = requiredOnsiteStatus(row);
        const days = reportNumeric(row[FIELD.required]) - todayExcelSerial();
        return {
          status,
          className: status === "Overdue" ? "report-discrepancy" : "",
          cells: [project.name, clean(row[FIELD.provider]) || "No provider", clean(row[FIELD.category]), clean(row[FIELD.tag]), reportItemLabel(row), excelDate(row[FIELD.required]), days, excelDate(row[FIELD.delivery]), deliveryReportStatus(row), status],
        };
      });
    return {
      title: `Upcoming & Overdue Requirements - ${suffix}`,
      headers: ["Project", "Provider", "Category", "Tag #", "Item Description", "Required Onsite", "Days Until Required", "Expected Delivery", "Delivery Status", "Timing"],
      rows,
      summaries: [
        ["Open Requirements", rows.length],
        ["Overdue", rows.filter((line) => line.status === "Overdue").length],
        ["Due Within 30 Days", rows.filter((line) => line.status === "Due Within 30 Days").length],
        ["Due Within 6 Months", rows.filter((line) => line.status === "Due Within 6 Months").length],
        ["Due Later", rows.filter((line) => line.status === "Due Later").length],
      ],
    };
  }

  if (reportType === "critical-items") {
    const rows = items.filter(({ row }) => Boolean(row[FIELD.critical])).map(({ project, row }) => ({
      status: requiredOnsiteStatus(row),
      cells: [project.name, clean(row[FIELD.provider]) || "No provider", clean(row[FIELD.category]), clean(row[FIELD.tag]), reportItemLabel(row), clean(row[FIELD.status]), row[FIELD.isReleased] ? "Yes" : "No", excelDate(row[FIELD.delivery]), excelDate(row[FIELD.required]), deliveryReportStatus(row), notesForExport(row[FIELD.notes])],
    }));
    return {
      title: `Critical Items Report - ${suffix}`,
      headers: ["Project", "Provider", "Category", "Tag #", "Item Description", "Submittal Status", "Released", "Expected Delivery", "Required Onsite", "Delivery Status", "Notes"],
      rows,
      summaries: [
        ["Critical Items", rows.length],
        ["Delivered", rows.filter((line) => line.cells[9] === "Delivered").length],
        ["Not Released", rows.filter((line) => line.cells[9] === "Not Released").length],
        ["Overdue Requirements", rows.filter((line) => line.status === "Overdue").length],
        ["Due Within 30 Days", rows.filter((line) => line.status === "Due Within 30 Days").length],
      ],
    };
  }

  if (reportType === "unsubmitted-items") {
    const rows = items
      .filter(({ project, row }) => !itemHasBeenSubmitted(project, row))
      .sort((a, b) => (
        a.project.name.localeCompare(b.project.name)
        || clean(a.row[FIELD.provider]).localeCompare(clean(b.row[FIELD.provider]))
        || clean(a.row[FIELD.spec]).localeCompare(clean(b.row[FIELD.spec]))
        || reportItemLabel(a.row).localeCompare(reportItemLabel(b.row))
      ))
      .map(({ project, row }) => ({
        status: requiredOnsiteStatus(row),
        className: row[FIELD.critical] ? "report-discrepancy" : "",
        cells: [
          project.name,
          clean(row[FIELD.provider]) || "No provider",
          clean(row[FIELD.spec]),
          clean(row[FIELD.category]),
          clean(row[FIELD.drawing]),
          clean(row[FIELD.tag]),
          reportItemLabel(row),
          row[FIELD.quantity] ?? "",
          clean(row[FIELD.units]),
          clean(row[FIELD.area]),
          clean(row[FIELD.room]),
          clean(row[FIELD.system]),
          excelDate(row[FIELD.required]),
          row[FIELD.critical] ? "Yes" : "No",
          notesForExport(row[FIELD.notes]),
        ],
      }));
    return {
      title: `Unsubmitted Items Report - ${suffix}`,
      headers: ["Project", "Provider", "Specification Section", "Category", "Drawing #", "Tag #", "Item Description", "Qty", "Units", "Area / Building", "Room", "System", "Required Onsite", "Critical Item", "Notes"],
      rows,
      summaries: [
        ["Unsubmitted Items", rows.length],
        ["Critical Items", rows.filter((line) => line.cells[13] === "Yes").length],
        ["Required Within 30 Days", rows.filter((line) => line.status === "Due Within 30 Days").length],
        ["Overdue Requirements", rows.filter((line) => line.status === "Overdue").length],
        ["Without Provider", rows.filter((line) => line.cells[1] === "No provider").length],
      ],
    };
  }

  const rows = items
    .filter(({ row }) => [FIELD.submittal, FIELD.status, FIELD.dateSubmitted, FIELD.submittalReturnExpected, FIELD.submittalReturnActual].some((field) => clean(row[field])))
    .map(({ project, row }) => {
      const expected = reportNumeric(row[FIELD.submittalReturnExpected]);
      const actual = reportNumeric(row[FIELD.submittalReturnActual]);
      const overdue = expected !== null && expected < todayExcelSerial() && actual === null;
      return {
        status: overdue ? "Overdue" : clean(row[FIELD.status]) || "No Status",
        className: overdue ? "report-discrepancy" : "",
        cells: [project.name, clean(row[FIELD.provider]) || "No provider", clean(row[FIELD.category]), clean(row[FIELD.tag]), reportItemLabel(row), clean(row[FIELD.submittal]), clean(row[FIELD.status]), excelDate(row[FIELD.dateSubmitted]), row[FIELD.submittalReviewExpected] ?? "", excelDate(row[FIELD.submittalReturnExpected]), excelDate(row[FIELD.submittalReturnActual]), row[FIELD.submittalReviewActual] ?? "", overdue ? "Overdue" : ""],
      };
    });
  return {
    title: `Submittal Status Report - ${suffix}`,
    headers: ["Project", "Provider", "Category", "Tag #", "Item Description", "Submittal #", "Status", "Date Submitted", "Expected Review Days", "Expected Return", "Actual Return", "Actual Review Days", "Alert"],
    rows,
    summaries: [
      ["Submittal Items", rows.length],
      ["Overdue Returns", rows.filter((line) => line.status === "Overdue").length],
      ["Returned", rows.filter((line) => clean(line.cells[10])).length],
      ["Awaiting Return", rows.filter((line) => clean(line.cells[7]) && !clean(line.cells[10])).length],
      ["No Status", rows.filter((line) => !clean(line.cells[6])).length],
    ],
  };
}

function populateReportFilters() {
  const project = activeProject();
  els.reportProject.innerHTML = `<option value="${escapeHtml(project.id)}">${escapeHtml(project.name)}</option>`;
  els.reportProject.value = project.id;
  els.reportProject.disabled = true;

  const selectedProjectIds = new Set(selectedReportProjects().map((project) => project.id));
  const providers = uniqueSorted([
    ...selectedReportProjects().flatMap((project) => loadRowsForProject(project)).map((row) => clean(row[FIELD.provider]) || "No provider"),
    ...state.pricingRequests.filter((request) => !request.deletedAt && selectedProjectIds.has(request.projectId))
      .flatMap((request) => pricingPurchaseOrders(request).map((purchaseOrder) => purchaseOrder.vendorName)),
  ]);
  const currentProviderValue = els.reportProvider.value || "all";
  els.reportProvider.innerHTML = [
    `<option value="all">All providers</option>`,
    ...providers.map((provider) => `<option value="${escapeHtml(provider)}">${escapeHtml(provider)}</option>`),
  ].join("");
  els.reportProvider.value = providers.includes(currentProviderValue) ? currentProviderValue : "all";
}

function reportTableRows(lines) {
  return lines.map((line) => `
    <tr class="${Math.abs(line.variance) > 0.005 ? "report-discrepancy" : ""}">
      <td>${escapeHtml(line.project)}</td>
      <td>${escapeHtml(line.provider)}</td>
      <td>${escapeHtml(line.tag)}</td>
      <td>${escapeHtml(line.item)}</td>
      <td>${escapeHtml(line.deliveryDate)}</td>
      <td>${escapeHtml(line.ticket)}</td>
      <td class="number-cell">${escapeHtml(line.quantity)}</td>
      <td>${escapeHtml(line.units)}</td>
      <td class="number-cell">${escapeHtml(formattedMoney(line.poUnit))}</td>
      <td class="number-cell">${escapeHtml(formattedMoney(line.invoiceUnit))}</td>
      <td class="number-cell">${escapeHtml(formattedMoney(line.poAmount))}</td>
      <td class="number-cell">${escapeHtml(formattedMoney(line.invoiceAmount))}</td>
      <td class="number-cell">${escapeHtml(formattedMoney(line.variance))}</td>
      <td>${escapeHtml(line.notes)}</td>
    </tr>
  `).join("");
}

function renderPoInvoiceReport() {
  if (!els.reportProject || !els.reportProvider) return;
  populateReportFilters();
  const lines = providerReportLines();
  const totals = providerReportTotals(lines);
  els.providerReportSummary.innerHTML = `
    <article><span>Delivered Lines</span><strong>${lines.length}</strong></article>
    <article><span>Discrepancies</span><strong>${totals.discrepancies}</strong></article>
    <article><span>PO Total</span><strong>${escapeHtml(formattedMoney(totals.poAmount))}</strong></article>
    <article><span>Invoice Total</span><strong>${escapeHtml(formattedMoney(totals.invoiceAmount))}</strong></article>
    <article><span>Variance</span><strong class="${Math.abs(totals.variance) > 0.005 ? "is-negative" : ""}">${escapeHtml(formattedMoney(totals.variance))}</strong></article>
  `;
  els.providerReportHead.innerHTML = `
    <tr>
      ${["Project", "Provider", "Tag #", "Item Description", "Delivery Date", "Ticket #", "Qty", "Units", "PO Unit", "Invoice Unit", "PO Amount", "Invoice Amount", "Variance", "Notes"].map((header) => `<th>${escapeHtml(header)}</th>`).join("")}
    </tr>
  `;
  els.providerReportBody.innerHTML = reportTableRows(lines) || `<tr><td colspan="14" class="empty">No delivered items match this report.</td></tr>`;
}

function genericReportTableRows(definition) {
  return definition.rows.map((line) => `
    <tr class="${escapeHtml(line.className || "")} ${line.submittalId ? "submittal-parent-row" : ""}" ${line.submittalId ? `data-submittal-parent-id="${escapeHtml(line.submittalId)}" tabindex="0"` : ""}>
      ${line.cells.map((cell, index) => `<td>${line.submittalId && index === 0 ? `<button class="submittal-parent-link" type="button">${escapeHtml(cell ?? "")}</button>` : escapeHtml(cell ?? "")}</td>`).join("")}
    </tr>
  `).join("");
}

function bindSubmittalReportParents() {
  els.providerReportBody.querySelectorAll("[data-submittal-parent-id]").forEach((row) => {
    const open = () => openSubmittalParentDetails(row.dataset.submittalParentId);
    row.addEventListener("click", open);
    row.addEventListener("keydown", (event) => {
      if (!["Enter", " "].includes(event.key)) return;
      event.preventDefault();
      open();
    });
  });
}

function renderGenericReport() {
  const definition = genericReportDefinition();
  els.providerReportSummary.innerHTML = definition.summaries.map(([label, value]) => `
    <article><span>${escapeHtml(label)}</span><strong>${escapeHtml(value)}</strong></article>
  `).join("");
  const sortableSubmittalLog = els.reportType.value === "submittal-log";
  els.providerReportHead.innerHTML = `<tr>${definition.headers.map((header, index) => {
    if (!sortableSubmittalLog) return `<th>${escapeHtml(header)}</th>`;
    const active = state.submittalLogSort.column === index;
    const direction = active ? state.submittalLogSort.direction : "";
    return `<th aria-sort="${active ? (direction === "asc" ? "ascending" : "descending") : "none"}"><button class="report-sort-button" type="button" data-submittal-log-sort="${index}">${escapeHtml(header)}${active ? `<span aria-hidden="true">${direction === "asc" ? " &uarr;" : " &darr;"}</span>` : ""}</button></th>`;
  }).join("")}</tr>`;
  els.providerReportBody.innerHTML = genericReportTableRows(definition)
    || `<tr><td colspan="${definition.headers.length}" class="empty">No items match this report.</td></tr>`;
  bindSubmittalReportParents();
  els.providerReportHead.querySelectorAll("[data-submittal-log-sort]").forEach((button) => {
    button.addEventListener("click", () => {
      const column = Number(button.dataset.submittalLogSort);
      state.submittalLogSort = {
        column,
        direction: state.submittalLogSort.column === column && state.submittalLogSort.direction === "asc" ? "desc" : "asc",
      };
      renderGenericReport();
    });
  });
}

function renderPricingSummary(request = activePricingRequest()) {
  const vendor = selectedPricingVendor(request);
  const items = pricingRequestItems(request);
  const quoteTotal = items.reduce((total, { row }) => {
    const unitPrice = pricingQuote(request, vendor?.id, rowKey(row)).unitPrice;
    return total + (unitPrice === "" || unitPrice === undefined ? 0 : (numeric(row[FIELD.quantity]) || 0) * Number(unitPrice));
  }, 0);
  const awardedCount = request ? Object.keys(request.awards || {}).length : 0;
  els.pricingReportSummary.innerHTML = [
    ["Request Items", items.length],
    ["Categories", new Set(items.map(({ row }) => clean(row[FIELD.category]) || "REVIEW / OTHER")).size],
    ["Quote Vendor", vendor?.name || "Not selected"],
    ["Quote Total", formattedMoney(quoteTotal)],
    ["Vendors", request?.vendors?.length || 0],
    ["Awarded Items", awardedCount],
  ].map(([label, value]) => `<article><span>${escapeHtml(label)}</span><strong>${escapeHtml(value)}</strong></article>`).join("");
}

function renderPricingPurchaseOrderHistory(request = activePricingRequest()) {
  const purchaseOrders = pricingPurchaseOrders(request);
  if (!purchaseOrders.length) {
    els.pricingPoHistory.innerHTML = "";
    return;
  }
  els.pricingPoHistory.innerHTML = `<table>
    <thead><tr><th>Vendor / PO</th><th>Issued</th><th>Original PO</th><th>Change Orders</th><th>Current Commitment</th><th>History</th></tr></thead>
    <tbody>${purchaseOrders.map((purchaseOrder) => {
      const originalTotal = purchaseOrderOriginalTotal(purchaseOrder);
      const changeTotal = purchaseOrderChangeTotal(purchaseOrder);
      const history = (purchaseOrder.changeOrders || []).map((changeOrder) => {
        const total = (changeOrder.lines || []).reduce((sum, line) => sum + (Number(line.amount) || 0), 0);
        return `${escapeHtml(changeOrder.number)} (${escapeHtml(changeOrder.date || "No date")}): ${escapeHtml(formattedMoney(total))}`;
      }).join("<br>") || "No change orders";
      return `<tr>
        <td><strong>${escapeHtml(purchaseOrder.vendorName)}</strong><br>PO ${escapeHtml(purchaseOrder.poNumber)}</td>
        <td>${escapeHtml(new Date(purchaseOrder.issuedAt).toLocaleDateString())}<br>${escapeHtml(purchaseOrder.issuedBy || "")}</td>
        <td class="number">${escapeHtml(formattedMoney(originalTotal))}</td>
        <td class="number">${escapeHtml(formattedMoney(changeTotal))}</td>
        <td class="number"><strong>${escapeHtml(formattedMoney(originalTotal + changeTotal))}</strong></td>
        <td>${history}</td>
      </tr>`;
    }).join("")}</tbody>
  </table>`;
}

function projectPurchaseOrders() {
  return buyoutGroupsForProject().flatMap((group) => pricingPurchaseOrders(group).map((purchaseOrder) => ({
    group,
    purchaseOrder,
  }))).sort((a, b) => {
    const issuedOrder = clean(b.purchaseOrder.issuedAt).localeCompare(clean(a.purchaseOrder.issuedAt));
    return issuedOrder || clean(a.purchaseOrder.poNumber).localeCompare(clean(b.purchaseOrder.poNumber));
  });
}

function renderPurchasingPoSummary() {
  const records = projectPurchaseOrders();
  const pendingAssignments = buyoutGroupsForProject().flatMap((group) => {
    const requestItems = new Map(pricingRequestItems(group).map(({ row }) => [rowKey(row), row]));
    return (group.vendors || []).map((vendor) => {
      const keys = (group.rowKeys || []).filter((key) => group.awards?.[key] === vendor.id);
      if (!keys.length) return null;
      const total = keys.reduce((sum, key) => {
        const row = requestItems.get(key);
        const unitPrice = pricingQuote(group, vendor.id, key).unitPrice;
        return sum + (row && unitPrice !== "" && unitPrice !== undefined ? (numeric(row[FIELD.quantity]) || 0) * Number(unitPrice) : 0);
      }, 0);
      return { group, vendor, keys, total };
    }).filter(Boolean);
  });
  const selectedRecord = records.find(({ purchaseOrder }) => purchaseOrder.id === state.selectedPurchasingPoId) || null;
  if (state.selectedPurchasingPoId && !selectedRecord) state.selectedPurchasingPoId = "";
  els.purchasingPoSummaryCount.textContent = `${records.length} purchase order${records.length === 1 ? "" : "s"}`;
  const pendingHtml = pendingAssignments.length ? `<section class="pending-po-assignments"><div class="section-heading"><h4>Draft Purchase Orders</h4><span>${pendingAssignments.reduce((sum, item) => sum + item.keys.length, 0)} awarded items</span></div><div class="pending-po-grid">
    ${pendingAssignments.map(({ group, vendor, keys, total }) => `<article class="pending-po-card"><div><span class="pending-po-badge">Draft PO</span><h5>${escapeHtml(vendor.name)}</h5><p>${escapeHtml(group.name)}</p></div><dl><div><dt>Items</dt><dd>${keys.length}</dd></div><div><dt>Priced Total</dt><dd>${escapeHtml(formattedMoney(total))}</dd></div></dl><button class="ghost-button primary-action" type="button" data-issue-pending-po="${escapeHtml(group.id)}" data-pending-vendor="${escapeHtml(vendor.id)}">Review &amp; Issue PO</button></article>`).join("")}
  </div></section>` : "";
  const issuedHtml = records.length ? `<div class="purchasing-po-summary-table-wrap"><table class="purchasing-po-summary-table">
    <thead><tr><th>PO Number</th><th>Vendor</th><th>Buyout Group</th><th>Issued</th><th>Items</th><th>Current Commitment</th></tr></thead>
    <tbody>${records.map(({ group, purchaseOrder }) => {
      const lines = purchaseOrderReportLines(purchaseOrder);
      const total = purchaseOrderOriginalTotal(purchaseOrder) + purchaseOrderChangeTotal(purchaseOrder);
      const isSelected = purchaseOrder.id === state.selectedPurchasingPoId;
      return `<tr class="${isSelected ? "is-selected" : ""}">
        <td><button class="po-summary-open" type="button" data-open-purchasing-po="${escapeHtml(purchaseOrder.id)}" aria-expanded="${isSelected}">${escapeHtml(purchaseOrder.poNumber)}</button></td>
        <td>${escapeHtml(purchaseOrder.vendorName)}</td>
        <td>${escapeHtml(group.name)}</td>
        <td>${escapeHtml(purchaseOrder.issuedAt ? new Date(purchaseOrder.issuedAt).toLocaleDateString() : "")}</td>
        <td class="number-cell">${escapeHtml(lines.length)}</td>
        <td class="number-cell"><strong>${escapeHtml(formattedMoney(total))}</strong></td>
      </tr>`;
    }).join("")}</tbody>
  </table></div>` : `<p class="empty">No purchase orders have been issued for this project.</p>`;
  els.purchasingPoSummaryList.innerHTML = `${pendingHtml}${issuedHtml}`;
  els.purchasingPoSummaryList.querySelectorAll("[data-open-purchasing-po]").forEach((button) => {
    button.addEventListener("click", () => {
      state.selectedPurchasingPoId = state.selectedPurchasingPoId === button.dataset.openPurchasingPo ? "" : button.dataset.openPurchasingPo;
      renderPurchasingPoSummary();
    });
  });
  els.purchasingPoSummaryList.querySelectorAll("[data-issue-pending-po]").forEach((button) => {
    button.addEventListener("click", () => openPoIssueDialog(button.dataset.issuePendingPo, button.dataset.pendingVendor));
  });
  if (!selectedRecord) {
    els.purchasingPoSummaryDetail.innerHTML = records.length ? `<p class="po-summary-prompt">Select a PO number to view its material list.</p>` : "";
    return;
  }
  const { group, purchaseOrder } = selectedRecord;
  const lines = purchaseOrderReportLines(purchaseOrder);
  const originalTotal = purchaseOrderOriginalTotal(purchaseOrder);
  const changeTotal = purchaseOrderChangeTotal(purchaseOrder);
  els.purchasingPoSummaryDetail.innerHTML = `<div class="po-summary-detail-heading">
    <div><h4>PO ${escapeHtml(purchaseOrder.poNumber)} · ${escapeHtml(purchaseOrder.vendorName)}</h4><p>${escapeHtml(group.name)} · ${lines.length} item${lines.length === 1 ? "" : "s"}</p></div>
    <strong>${escapeHtml(formattedMoney(originalTotal + changeTotal))}</strong>
  </div>
  <div class="purchasing-po-detail-table-wrap"><table class="purchasing-po-detail-table">
    <thead><tr><th>Category</th><th>Item</th><th>Quantity</th><th>Units</th><th>Unit Cost</th><th>Extended Cost</th></tr></thead>
    <tbody>${lines.map((line) => `<tr>
      <td>${escapeHtml(line.category)}</td><td>${escapeHtml(line.description)}</td><td class="number-cell">${escapeHtml(line.quantity)}</td><td>${escapeHtml(line.unit)}</td><td class="number-cell">${escapeHtml(formattedMoney(line.unitPrice))}</td><td class="number-cell">${escapeHtml(formattedMoney(line.extended))}</td>
    </tr>`).join("") || `<tr><td colspan="6" class="empty">No materials remain on this PO.</td></tr>`}</tbody>
    <tfoot><tr><td colspan="5">Current PO Total</td><td class="number-cell">${escapeHtml(formattedMoney(originalTotal + changeTotal))}</td></tr></tfoot>
  </table></div>`;
}

function renderBuyoutGroupManager() {
  const groups = buyoutGroupsForProject();
  const canRename = ["admin", "editor"].includes(state.currentRole);
  const canDelete = state.currentRole === "admin";
  els.buyoutGroupCount.textContent = `${groups.length} group${groups.length === 1 ? "" : "s"}`;
  els.buyoutGroupList.innerHTML = groups.map((group) => `<div class="buyout-group-entry ${group.id === state.activePricingRequestId ? "is-active" : ""}"><button class="buyout-group-select" type="button" data-select-buyout-group="${escapeHtml(group.id)}"><strong>${escapeHtml(group.name)}</strong><span>${(group.rowKeys || []).length} active item${(group.rowKeys || []).length === 1 ? "" : "s"}${pricingRequestIsFinalized(group) ? " · Finalized" : ""}</span></button>${canRename ? `<button class="icon-row-button" type="button" data-rename-buyout-group="${escapeHtml(group.id)}" aria-label="Rename ${escapeHtml(group.name)}" title="Rename Buyout Group">✎</button>` : ""}${canDelete ? `<button class="icon-row-button danger" type="button" data-delete-buyout-group="${escapeHtml(group.id)}" aria-label="Delete ${escapeHtml(group.name)}" title="Delete Buyout Group">×</button>` : ""}</div>`).join("") || `<span class="meta">No Buyout Groups have been created for this project.</span>`;
  els.buyoutGroupList.querySelectorAll("[data-select-buyout-group]").forEach((button) => {
    button.addEventListener("click", () => {
      state.activePricingRequestId = button.dataset.selectBuyoutGroup;
      state.selectedPricingAwardRows.clear();
      renderPurchasing();
    });
  });
  els.buyoutGroupList.querySelectorAll("[data-rename-buyout-group]").forEach((button) => {
    button.addEventListener("click", () => renameBuyoutGroup(button.dataset.renameBuyoutGroup));
  });
  els.buyoutGroupList.querySelectorAll("[data-delete-buyout-group]").forEach((button) => {
    button.addEventListener("click", () => deleteBuyoutGroup(button.dataset.deleteBuyoutGroup));
  });
}

function renderPricingRequestControls() {
  const requests = buyoutGroupsForProject();
  const request = activePricingRequest();
  els.pricingRequestSelect.innerHTML = `<option value="">Select Buyout Group</option>${requests.map((item) => `<option value="${escapeHtml(item.id)}" ${item.id === request?.id ? "selected" : ""}>${escapeHtml(item.name)} · ${(item.rowKeys || []).length} active item${(item.rowKeys || []).length === 1 ? "" : "s"}${pricingRequestIsFinalized(item) ? " · Finalized" : ""}</option>`).join("")}`;
  const vendors = request?.vendors || [];
  const currentVendorId = vendors.some((vendor) => vendor.id === els.pricingVendorSelect.value) ? els.pricingVendorSelect.value : vendors[0]?.id || "";
  const selectedAwardVendorId = vendors.some((vendor) => vendor.id === els.pricingAwardSelectedVendor.value) ? els.pricingAwardSelectedVendor.value : currentVendorId;
  const allAwardVendorId = vendors.some((vendor) => vendor.id === els.pricingAwardAllVendor.value) ? els.pricingAwardAllVendor.value : currentVendorId;
  const vendorOptions = vendors.map((vendor) => `<option value="${escapeHtml(vendor.id)}">${escapeHtml(vendor.name)}</option>`).join("");
  els.pricingVendorSelect.innerHTML = vendorOptions || `<option value="">Add a vendor</option>`;
  els.pricingVendorSelect.value = currentVendorId;
  els.pricingAwardAllVendor.innerHTML = `<option value="">Select vendor</option>${vendorOptions}`;
  els.pricingAwardSelectedVendor.innerHTML = `<option value="">Select vendor</option>${vendorOptions}`;
  els.pricingAwardAllVendor.value = allAwardVendorId;
  els.pricingAwardSelectedVendor.value = selectedAwardVendorId;
  els.pricingVendorOptions.innerHTML = state.adminLists.suppliers.map((vendor) => `<option value="${escapeHtml(vendor)}"></option>`).join("");
  els.reportPricingDate.value = request?.completedDate || els.reportPricingDate.value || new Date().toISOString().slice(0, 10);
  const finalized = pricingRequestIsFinalized(request);
  const awardMode = request?.awardMode === "auto" ? "auto" : "manual";
  els.pricingAwardModeAuto.checked = awardMode === "auto";
  els.pricingAwardModeManual.checked = awardMode === "manual";
  els.pricingAwardModeAuto.disabled = !request || finalized || !canEditSharedData();
  els.pricingAwardModeManual.disabled = !request || finalized || !canEditSharedData();
  els.purchasingSupplierList.innerHTML = vendors.length ? vendors.map((vendor) => `<span class="purchasing-supplier-chip"><strong>${escapeHtml(vendor.name)}</strong><button type="button" data-remove-pricing-vendor="${escapeHtml(vendor.id)}" aria-label="Remove ${escapeHtml(vendor.name)}" title="Remove supplier" ${finalized || !canEditSharedData() ? "disabled" : ""}>×</button></span>`).join("") : `<span class="meta">No suppliers have been added to this Buyout Group.</span>`;
  els.purchasingSupplierList.querySelectorAll("[data-remove-pricing-vendor]").forEach((button) => button.addEventListener("click", () => removePricingVendor(button.dataset.removePricingVendor)));
  const availableRows = request ? state.rows.filter((row) => !(request.rowKeys || []).includes(rowKey(row))).sort((a, b) => reportItemLabel(a).localeCompare(reportItemLabel(b))) : [];
  els.purchasingAddItemSelect.innerHTML = `<option value="">Select a Material Log item</option>${availableRows.map((row) => `<option value="${escapeHtml(rowKey(row))}">${escapeHtml(reportItemLabel(row))}</option>`).join("")}`;
  els.purchasingAddItemSelect.disabled = !request || finalized || !availableRows.length || !canEditSharedData();
  els.purchasingAddItemButton.disabled = !request || finalized || !availableRows.length || !canEditSharedData();
  const activeItemCount = request?.rowKeys?.length || 0;
  const awardedItemCount = (request?.rowKeys || []).filter((key) => request?.awards?.[key]).length;
  const progressStage = finalized ? 4 : !request || !vendors.length || !activeItemCount ? 1 : awardedItemCount < activeItemCount ? 2 : 3;
  els.purchasingProgress.innerHTML = ["Pricing", "Award", "Issue PO", "Complete"].map((label, index) => `<div class="purchasing-progress-step ${index + 1 < progressStage ? "is-complete" : ""} ${index + 1 === progressStage ? "is-current" : ""}"><span>${index + 1}</span><strong>${label}</strong></div>`).join("");
  const selectedVendor = selectedPricingVendor(request);
  const selectedPurchaseOrder = selectedVendorPurchaseOrder(request, selectedVendor);
  const selectedVendorPurchaseOrders = selectedVendor ? pricingPurchaseOrders(request).filter((purchaseOrder) => purchaseOrder.vendorId === selectedVendor.id) : [];
  els.addPricingVendor.disabled = !request || finalized || !canEditSharedData();
  els.addPricingItems.disabled = !request || finalized || !selectedBulkRows().some((row) => !(request.rowKeys || []).includes(rowKey(row))) || !canEditSharedData();
  els.pricingVendorInput.disabled = !request || finalized || !canEditSharedData();
  els.pricingAwardAll.disabled = !request || finalized || !vendors.length || !canEditSharedData();
  els.pricingAwardSelected.disabled = !request || finalized || !vendors.length || !state.selectedPricingAwardRows.size || !canEditSharedData();
  els.pricingAwardSelected.textContent = state.selectedPricingAwardRows.size
    ? `Award ${state.selectedPricingAwardRows.size} Selected Item${state.selectedPricingAwardRows.size === 1 ? "" : "s"}`
    : "Award Selected Items";
  const selectedAwardCount = [...state.selectedPricingAwardRows].filter((key) => request?.rowKeys?.includes(key)).length;
  els.pricingSelectedAwardCount.textContent = `${selectedAwardCount} item${selectedAwardCount === 1 ? "" : "s"} selected`;
  els.pricingAwardVendorButtons.innerHTML = vendors.length
    ? vendors.map((vendor) => `<button class="ghost-button primary-action" type="button" data-award-selected-vendor="${escapeHtml(vendor.id)}" ${selectedAwardCount && !finalized && canEditSharedData() ? "" : "disabled"}>Award ${selectedAwardCount || "Selected"} to ${escapeHtml(vendor.name)}</button>`).join("")
    : `<span class="meta">Add suppliers before awarding items.</span>`;
  els.pricingAwardAllVendorButtons.innerHTML = vendors.length
    ? vendors.map((vendor) => `<button class="ghost-button" type="button" data-award-all-vendor="${escapeHtml(vendor.id)}" ${activeItemCount && !finalized && canEditSharedData() ? "" : "disabled"}>Award All ${activeItemCount} to ${escapeHtml(vendor.name)}</button>`).join("")
    : `<span class="meta">Add suppliers before awarding the list.</span>`;
  els.pricingAwardVendorButtons.querySelectorAll("[data-award-selected-vendor]").forEach((button) => {
    button.addEventListener("click", () => awardSelectedPricingItems(button.dataset.awardSelectedVendor));
  });
  els.pricingAwardAllVendorButtons.querySelectorAll("[data-award-all-vendor]").forEach((button) => {
    button.addEventListener("click", () => awardCompletePricingList(button.dataset.awardAllVendor));
  });
  els.applyPricingAwards.disabled = !request || !Object.keys(request.awards || {}).length || !canEditSharedData();
  els.savePricingRequest.disabled = !selectedBulkRows().length || !canEditSharedData();
  els.reportPricingDate.disabled = finalized;
  els.pricingPoNumber.disabled = !request || !selectedVendor || finalized || !canEditSharedData();
  if (!request || !selectedVendor) els.pricingPoNumber.value = "";
  else if (finalized && selectedPurchaseOrder) els.pricingPoNumber.value = selectedPurchaseOrder.poNumber;
  els.issuePricingPo.disabled = !request || !selectedVendor || finalized || !canEditSharedData();
  els.createPricingChangeOrder.disabled = !selectedPurchaseOrder || !canEditSharedData();
  els.printPricingPoDetail.disabled = !selectedPurchaseOrder;
  els.pricingPoStatus.textContent = finalized
    ? "Buyout Group finalized · all items are on issued POs"
    : selectedPurchaseOrder
      ? `${selectedVendorPurchaseOrders.length} PO${selectedVendorPurchaseOrders.length === 1 ? "" : "s"} issued to ${selectedVendor.name}; latest is ${selectedPurchaseOrder.poNumber}`
      : "Issue POs for all active items to finalize this Buyout Group";
  els.pricingSaveStatus.textContent = request
    ? `${request.rowKeys.length} items | ${vendors.length} vendor${vendors.length === 1 ? "" : "s"}${finalized ? ` | Finalized ${new Date(request.finalizedAt).toLocaleString()}` : ""}${request.appliedAt ? ` | Applied ${new Date(request.appliedAt).toLocaleString()}` : ""}`
    : "Create or select a Buyout Group to begin purchasing.";
  const awardCounts = vendors.map((vendor) => [vendor.name, (request?.rowKeys || []).filter((key) => request?.awards?.[key] === vendor.id).length]);
  const unassigned = (request?.rowKeys || []).filter((key) => !request?.awards?.[key]).length;
  els.pricingAwardSummary.innerHTML = request ? `
    <article class="pricing-award-summary-item ${unassigned ? "is-unassigned" : "is-complete"}"><span>Unassigned</span><strong>${unassigned}</strong></article>
    ${awardCounts.map(([name, count]) => `<article class="pricing-award-summary-item"><span>${escapeHtml(name)}</span><strong>${count}</strong></article>`).join("")}
  ` : `<p class="empty">Select a Buyout Group to review award assignments.</p>`;
  renderPricingPurchaseOrderHistory(request);
}

function renderIssuedPurchaseOrderList(purchaseOrder) {
  const lines = purchaseOrderReportLines(purchaseOrder);
  const originalTotal = purchaseOrderOriginalTotal(purchaseOrder);
  const changeTotal = purchaseOrderChangeTotal(purchaseOrder);
  els.pricingReportSummary.innerHTML = [
    ["PO Items", lines.length],
    ["Vendor", purchaseOrder.vendorName],
    ["Original PO", formattedMoney(originalTotal)],
    ["Change Orders", formattedMoney(changeTotal)],
    ["Current Commitment", formattedMoney(originalTotal + changeTotal)],
  ].map(([label, value]) => `<article><span>${escapeHtml(label)}</span><strong>${escapeHtml(value)}</strong></article>`).join("");
  els.pricingReportHead.innerHTML = `<tr>${["Category", "Item", "Qty", "Units", "Notes", "Unit Cost", "Extended Cost"].map((header) => `<th>${escapeHtml(header)}</th>`).join("")}</tr>`;
  els.pricingReportBody.innerHTML = lines.map((line) => `<tr>
    <td>${escapeHtml(line.category)}</td>
    <td>${escapeHtml(line.description)}</td>
    <td>${escapeHtml(line.quantity)}</td>
    <td>${escapeHtml(line.unit)}</td>
    <td>${escapeHtml(line.notes)}</td>
    <td class="number-cell">${escapeHtml(formattedMoney(line.unitPrice))}</td>
    <td class="number-cell">${escapeHtml(formattedMoney(line.extended))}</td>
  </tr>`).join("") || `<tr><td colspan="7" class="empty">No materials remain on this PO.</td></tr>`;
}

function updatePricingComparisonRow(tableRow, request) {
  const quantity = Number(tableRow.dataset.pricingQuantity) || 0;
  const bids = [...tableRow.querySelectorAll("[data-pricing-unit-price]")].map((input) => ({
    vendorId: input.dataset.pricingVendorId,
    vendor: request.vendors.find((item) => item.id === input.dataset.pricingVendorId),
    input,
    unitCell: tableRow.querySelector(`[data-pricing-unit-cell="${CSS.escape(input.dataset.pricingVendorId)}"]`),
    extendedCell: tableRow.querySelector(`[data-pricing-extended-cell="${CSS.escape(input.dataset.pricingVendorId)}"]`),
    unitPrice: input.value === "" ? null : Number(input.value),
  })).filter((bid) => bid.unitPrice !== null && Number.isFinite(bid.unitPrice));
  tableRow.querySelectorAll(".pricing-lowest").forEach((cell) => cell.classList.remove("pricing-lowest"));
  [...tableRow.querySelectorAll("[data-pricing-extended-cell]")].forEach((cell) => {
    const input = tableRow.querySelector(`[data-pricing-unit-price][data-pricing-vendor-id="${CSS.escape(cell.dataset.pricingExtendedCell)}"]`);
    cell.textContent = input?.value === "" ? "" : formattedMoney(quantity * (Number(input?.value) || 0));
  });
  if (!bids.length) {
    tableRow.querySelector("[data-lowest-unit]")?.replaceChildren();
    tableRow.querySelector("[data-lowest-extended]")?.replaceChildren();
    tableRow.querySelector("[data-lowest-vendor]")?.replaceChildren();
    return;
  }
  const lowestUnit = Math.min(...bids.map((bid) => bid.unitPrice));
  const lowestExtended = Math.min(...bids.map((bid) => bid.unitPrice * quantity));
  const lowestUnitBids = bids.filter((bid) => Math.abs(bid.unitPrice - lowestUnit) < 0.000001);
  const lowestExtendedBids = bids.filter((bid) => Math.abs((bid.unitPrice * quantity) - lowestExtended) < 0.000001);
  lowestUnitBids.forEach((bid) => bid.unitCell?.classList.add("pricing-lowest"));
  lowestExtendedBids.forEach((bid) => bid.extendedCell?.classList.add("pricing-lowest"));
  const lowestUnitCell = tableRow.querySelector("[data-lowest-unit]");
  const lowestExtendedCell = tableRow.querySelector("[data-lowest-extended]");
  const lowestVendorCell = tableRow.querySelector("[data-lowest-vendor]");
  if (lowestUnitCell) lowestUnitCell.textContent = formattedMoney(lowestUnit);
  if (lowestExtendedCell) lowestExtendedCell.textContent = formattedMoney(lowestExtended);
  if (lowestVendorCell) lowestVendorCell.textContent = lowestUnitBids.map((bid) => bid.vendor?.name || "Unknown vendor").join(" / ");
}

function renderVendorPricingReport() {
  const request = activePricingRequest();
  const finalized = pricingRequestIsFinalized(request);
  const vendors = request?.vendors || [];
  const showComparison = vendors.length > 1;
  const items = pricingRequestItems(request).sort((a, b) => clean(a.row[FIELD.category]).localeCompare(clean(b.row[FIELD.category])) || reportItemLabel(a.row).localeCompare(reportItemLabel(b.row)));
  renderPricingSummary(request);
  const comparisonHeaders = showComparison
    ? `<th class="pricing-comparison-heading" rowspan="2">Lowest Unit Cost</th><th class="pricing-comparison-heading" rowspan="2">Lowest Extended Cost</th><th class="pricing-comparison-heading" rowspan="2">Lowest Unit Cost Vendor</th>`
    : "";
  const vendorHeaders = vendors.map((item) => `<th class="pricing-vendor-heading" colspan="3">${escapeHtml(item.name)}</th>`).join("");
  const vendorSubheaders = vendors.map((item) => `<th class="pricing-award-check-heading">Award<br><input type="checkbox" data-award-all-to-vendor="${escapeHtml(item.id)}" aria-label="Award all items to ${escapeHtml(item.name)}" /></th><th>Unit Cost</th><th>Extended Cost</th>`).join("");
  els.pricingReportHead.innerHTML = `<tr><th rowspan="2">Category</th><th rowspan="2">Item Description</th><th rowspan="2">Qty</th><th rowspan="2">Units</th><th rowspan="2">Notes</th>${comparisonHeaders}${vendorHeaders}<th rowspan="2">Remove</th></tr><tr>${vendorSubheaders}</tr>`;
  const columnCount = 6 + (showComparison ? 3 : 0) + (vendors.length * 3);
  els.pricingReportBody.innerHTML = items.map(({ row }) => {
    const key = rowKey(row);
    const quantity = numeric(row[FIELD.quantity]) || 0;
    const comparisonCells = showComparison ? `<td class="number-cell" data-lowest-unit></td><td class="number-cell" data-lowest-extended></td><td data-lowest-vendor></td>` : "";
    const bidCells = vendors.map((item) => {
      const unitPrice = pricingQuote(request, item.id, key).unitPrice ?? "";
      const awarded = request?.awards?.[key] === item.id;
      return `<td class="pricing-award-check-cell"><input type="checkbox" data-award-row-to-vendor="${escapeHtml(item.id)}" aria-label="Award ${escapeHtml(reportItemLabel(row))} to ${escapeHtml(item.name)}" ${awarded ? "checked" : ""} ${canEditSharedData() && !finalized && request?.awardMode !== "auto" ? "" : "disabled"} /></td><td data-pricing-unit-cell="${escapeHtml(item.id)}"><input class="pricing-cell-input" type="number" min="0" step="any" data-pricing-unit-price data-pricing-vendor-id="${escapeHtml(item.id)}" value="${escapeHtml(unitPrice)}" aria-label="${escapeHtml(item.name)} unit cost for ${escapeHtml(reportItemLabel(row))}" ${canEditSharedData() && !finalized ? "" : "disabled"} /></td><td class="number-cell" data-pricing-extended-cell="${escapeHtml(item.id)}"></td>`;
    }).join("");
    const awardedVendor = vendors.find((item) => item.id === request?.awards?.[key]);
    return `<tr class="${awardedVendor ? "pricing-row-awarded" : "pricing-row-unassigned"}" data-pricing-row="${escapeHtml(key)}" data-pricing-quantity="${escapeHtml(quantity)}">
      <td>${escapeHtml(clean(row[FIELD.category]) || "REVIEW / OTHER")}</td>
      <td>${escapeHtml(reportItemLabel(row))}</td>
      <td>${escapeHtml(row[FIELD.quantity] ?? "")}</td>
      <td>${escapeHtml(row[FIELD.units])}</td>
      <td>${escapeHtml(notesForExport(row[FIELD.notes]))}</td>
      ${comparisonCells}${bidCells}
      <td>${request ? `<button class="icon-row-button danger" type="button" data-remove-pricing-item="${escapeHtml(key)}" aria-label="Remove ${escapeHtml(reportItemLabel(row))} from Buyout Group" title="Remove from Buyout Group" ${canEditSharedData() && !finalized ? "" : "disabled"}>×</button>` : ""}</td>
    </tr>`;
  }).join("") || `<tr><td colspan="${columnCount}" class="empty">Assign material-log items to this Buyout Group.</td></tr>`;
  els.pricingReportBody.querySelectorAll("[data-pricing-row]").forEach((tableRow) => updatePricingComparisonRow(tableRow, request || { vendors: [] }));
  els.pricingReportBody.querySelectorAll("[data-pricing-unit-price]").forEach((input) => {
    const savePrice = (updateSummary) => {
      const tableRow = input.closest("[data-pricing-row]");
      savePricingQuoteField(tableRow.dataset.pricingRow, "unitPrice", input.value, updateSummary, input.dataset.pricingVendorId);
      updatePricingComparisonRow(tableRow, request);
      if (request?.awardMode === "auto") {
        applyLowestPricingAwards(request);
        renderPurchasing();
      }
    };
    input.addEventListener("input", () => savePrice(false));
    input.addEventListener("change", () => savePrice(true));
  });
  els.pricingReportBody.querySelectorAll("[data-award-row-to-vendor]").forEach((checkbox) => {
    checkbox.addEventListener("change", () => awardPricingItem(checkbox.closest("[data-pricing-row]").dataset.pricingRow, checkbox.checked ? checkbox.dataset.awardRowToVendor : ""));
  });
  els.pricingReportBody.querySelectorAll("[data-select-pricing-award]").forEach((checkbox) => {
    checkbox.addEventListener("change", () => {
      const key = checkbox.closest("[data-pricing-row]").dataset.pricingRow;
      if (checkbox.checked) state.selectedPricingAwardRows.add(key); else state.selectedPricingAwardRows.delete(key);
      renderPricingRequestControls();
    });
  });
  els.pricingReportHead.querySelectorAll("[data-award-all-to-vendor]").forEach((checkbox) => {
    const vendorId = checkbox.dataset.awardAllToVendor;
    checkbox.checked = items.length > 0 && items.every(({ row }) => request?.awards?.[rowKey(row)] === vendorId);
    checkbox.disabled = finalized || request?.awardMode === "auto" || !canEditSharedData();
    checkbox.addEventListener("change", () => {
      if (checkbox.checked) awardCompletePricingList(vendorId);
      else {
        items.forEach(({ row }) => { if (request.awards?.[rowKey(row)] === vendorId) delete request.awards[rowKey(row)]; });
        queueSharedSave();
        renderPurchasing();
      }
    });
  });
  els.pricingReportBody.querySelectorAll("[data-remove-pricing-item]").forEach((button) => {
    button.addEventListener("click", () => removeItemFromPricingRequest(button.dataset.removePricingItem));
  });
}

function renderProviderReport() {
  if (!els.reportProject || !els.reportProvider || !els.reportType) return;
  els.reportGroupControl.hidden = els.reportType.value !== "material-summary";
  els.reportProviderControl.hidden = false;
  populateReportFilters();
  els.reportProject.disabled = true;
  if (els.reportType.value === "po-invoice") {
    renderPoInvoiceReport();
  } else {
    renderGenericReport();
  }
}

function renderPurchasing() {
  if (!els.reportPricingDate.value) els.reportPricingDate.value = new Date().toISOString().slice(0, 10);
  let reconciled = false;
  buyoutGroupsForProject().forEach((group) => {
    if (reconcileBuyoutGroupProgress(group)) reconciled = true;
  });
  if (reconciled) queueSharedSave();
  renderBuyoutGroupManager();
  renderPricingRequestControls();
  renderVendorPricingReport();
  renderPurchasingPoSummary();
}

function providerReportWorksheetRows(lines = providerReportLines()) {
  return [
    ["Project", "Provider", "Tag #", "Item Description", "Delivery Date", "Ticket #", "Qty", "Units", "PO Unit", "Invoice Unit", "PO Amount", "Invoice Amount", "Variance", "Notes"],
    ...lines.map((line) => [
      line.project,
      line.provider,
      line.tag,
      line.item,
      line.deliveryDate,
      line.ticket,
      line.quantity,
      line.units,
      formattedMoney(line.poUnit),
      formattedMoney(line.invoiceUnit),
      formattedMoney(line.poAmount),
      formattedMoney(line.invoiceAmount),
      formattedMoney(line.variance),
      line.notes,
    ]),
  ];
}

function providerReportTitle() {
  const projectLabel = selectedOptionLabel(els.reportProject);
  const providerLabel = selectedOptionLabel(els.reportProvider);
  return `PO vs Invoice Report - ${projectLabel} - ${providerLabel}`;
}

function exportPoInvoiceReport() {
  const lines = providerReportLines();
  const totals = providerReportTotals(lines);
  const worksheetRows = [
    ...providerReportWorksheetRows(lines),
    [],
    ["Totals", "", "", "", "", "", "", "", "", "", formattedMoney(totals.poAmount), formattedMoney(totals.invoiceAmount), formattedMoney(totals.variance), ""],
  ];
  const xml = buildExcelXml(providerReportTitle(), worksheetRows);
  const dateStamp = new Date().toISOString().slice(0, 10);
  downloadTextFile(xml, `${safeFileName(providerReportTitle())}-${dateStamp}.xls`, "application/vnd.ms-excel;charset=utf-8");
}

function exportGenericReport() {
  const definition = genericReportDefinition();
  const worksheetRows = [definition.headers, ...definition.rows.map((line) => line.cells)];
  const xml = buildExcelXml(definition.title, worksheetRows);
  const dateStamp = new Date().toISOString().slice(0, 10);
  downloadTextFile(xml, `${safeFileName(definition.title)}-${dateStamp}.xls`, "application/vnd.ms-excel;charset=utf-8");
}

function exportProviderReport() {
  if (els.reportType.value === "po-invoice") exportPoInvoiceReport();
  else exportGenericReport();
}

function printPoInvoiceReport() {
  const lines = providerReportLines();
  const totals = providerReportTotals(lines);
  const printWindow = window.open("", "_blank");
  if (!printWindow) {
    window.print();
    return;
  }
  const generatedAt = new Date().toLocaleString();
  printWindow.document.open();
  printWindow.document.write(`<!doctype html>
<html>
  <head>
    <meta charset="utf-8" />
    <title>${escapeHtml(providerReportTitle())}</title>
    <style>
      @page { size: landscape; margin: 0.35in; }
      * { box-sizing: border-box; }
      body { margin: 0; color: #15221d; font-family: Arial, sans-serif; font-size: 9px; }
      header { margin-bottom: 12px; }
      h1 { margin: 0 0 4px; font-size: 18px; }
      .meta { color: #52635d; font-size: 10px; margin-bottom: 6px; }
      .summary { display: flex; flex-wrap: wrap; gap: 6px; margin: 8px 0; }
      .summary span { border: 1px solid #c4cec9; border-radius: 4px; padding: 4px 6px; }
      table { width: 100%; border-collapse: collapse; table-layout: auto; }
      th, td { border: 1px solid #9eadab; padding: 4px 5px; text-align: left; vertical-align: top; overflow-wrap: anywhere; }
      th { background: #edf2ef; font-size: 8px; text-transform: uppercase; }
      .number-cell { text-align: right; white-space: nowrap; }
      .report-discrepancy td { background: #fff6e9; }
      tbody tr:nth-child(even) td { background: #f8faf8; }
      tfoot td { font-weight: 800; background: #edf2ef; }
    </style>
  </head>
  <body>
    <header>
      <h1>${escapeHtml(providerReportTitle())}</h1>
      <div class="meta">Generated ${escapeHtml(generatedAt)}</div>
      <div class="summary">
        <span>Delivered Lines: ${lines.length}</span>
        <span>Discrepancies: ${totals.discrepancies}</span>
        <span>PO Total: ${escapeHtml(formattedMoney(totals.poAmount))}</span>
        <span>Invoice Total: ${escapeHtml(formattedMoney(totals.invoiceAmount))}</span>
        <span>Variance: ${escapeHtml(formattedMoney(totals.variance))}</span>
      </div>
    </header>
    <table>
      <thead>
        <tr>${providerReportWorksheetRows([])[0].map((header) => `<th>${escapeHtml(header)}</th>`).join("")}</tr>
      </thead>
      <tbody>${reportTableRows(lines) || `<tr><td colspan="14">No delivered items match this report.</td></tr>`}</tbody>
      <tfoot>
        <tr>
          <td colspan="10">Totals</td>
          <td class="number-cell">${escapeHtml(formattedMoney(totals.poAmount))}</td>
          <td class="number-cell">${escapeHtml(formattedMoney(totals.invoiceAmount))}</td>
          <td class="number-cell">${escapeHtml(formattedMoney(totals.variance))}</td>
          <td></td>
        </tr>
      </tfoot>
    </table>
    <script>
      window.addEventListener("load", () => {
        window.focus();
        window.print();
      });
    <\/script>
  </body>
</html>`);
  printWindow.document.close();
}

function printGenericReport() {
  const definition = genericReportDefinition();
  const printWindow = window.open("", "_blank");
  if (!printWindow) {
    window.print();
    return;
  }
  const generatedAt = new Date().toLocaleString();
  printWindow.document.open();
  printWindow.document.write(`<!doctype html>
<html>
  <head>
    <meta charset="utf-8" />
    <title>${escapeHtml(definition.title)}</title>
    <style>
      @page { size: landscape; margin: 0.35in; }
      * { box-sizing: border-box; }
      body { margin: 0; color: #15221d; font-family: Arial, sans-serif; font-size: 9px; }
      header { margin-bottom: 12px; }
      h1 { margin: 0 0 4px; font-size: 18px; }
      .meta { color: #52635d; font-size: 10px; margin-bottom: 6px; }
      .summary { display: flex; flex-wrap: wrap; gap: 6px; margin: 8px 0; }
      .summary span { border: 1px solid #c4cec9; border-radius: 4px; padding: 4px 6px; }
      table { width: 100%; border-collapse: collapse; table-layout: auto; }
      th, td { border: 1px solid #9eadab; padding: 4px 5px; text-align: left; vertical-align: top; overflow-wrap: anywhere; }
      th { background: #edf2ef; font-size: 8px; text-transform: uppercase; }
      .report-discrepancy td { background: #fff0ed; }
      tbody tr:nth-child(even) td { background: #f8faf8; }
    </style>
  </head>
  <body>
    <header>
      <h1>${escapeHtml(definition.title)}</h1>
      <div class="meta">Generated ${escapeHtml(generatedAt)}</div>
      <div class="summary">${definition.summaries.map(([label, value]) => `<span>${escapeHtml(label)}: ${escapeHtml(value)}</span>`).join("")}</div>
    </header>
    <table>
      <thead><tr>${definition.headers.map((header) => `<th>${escapeHtml(header)}</th>`).join("")}</tr></thead>
      <tbody>${genericReportTableRows(definition) || `<tr><td colspan="${definition.headers.length}">No items match this report.</td></tr>`}</tbody>
    </table>
    <script>
      window.addEventListener("load", () => {
        window.focus();
        window.print();
      });
    <\/script>
  </body>
</html>`);
  printWindow.document.close();
}

function printProviderReport() {
  if (els.reportType.value === "po-invoice") printPoInvoiceReport();
  else printGenericReport();
}

function takeoffKey(value) {
  return clean(value).replace(/\s+/g, " ").toUpperCase();
}

function takeoffNumber(value) {
  const text = clean(value);
  if (!text) return null;
  const parsed = Number(text.replace(/,/g, ""));
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : null;
}

function takeoffUnit(value) {
  const unit = takeoffKey(value);
  if (["COUNT", "EACH", "EA"].includes(unit)) return "EA";
  if (["FT", "FEET", "FOOT", "LF", "LINEAR FEET", "LINEAR FOOT"].includes(unit)) return "LF";
  return clean(value).toUpperCase();
}

function takeoffPipeCategory(row) {
  const text = takeoffKey(`${row.subject} ${row.label}`);
  const context = `${text} ${takeoffKey(row.layer)}`;
  if (/FLANGE ACCESSORY KIT/.test(text)) return "FLANGE ACCESSORY KITS";
  if (/LINK[ _-]?SEAL|PENETRATION/.test(text)) return "PENETRATION SEALING MATERIALS";
  if (/THREADED ROD|\bNUTS?\b|WASHERS?/.test(text)) return "HARDWARE";
  if (/\bDI\b|DUCTILE IRON/.test(context)) return /VALVE/.test(text) ? "VALVES - DUCTILE IRON" : /CLASS\s*53|\bDI PIPE/.test(text) ? "DUCTILE IRON PIPE" : "DUCTILE IRON FITTINGS";
  if (/COPPER|BRASS|BRONZE/.test(context)) return "COPPER";
  if (/STAINLESS|\b30[46]\s*SS|\b316\s*SS|SWAGELO[CK]+/.test(context)) return "STAINLESS STEEL";
  if (/SCHED(?:ULE)?\s*40\s*PVC/.test(context)) return "SCHED 40 PVC";
  if (/SCHED(?:ULE)?\s*80\s*PVC/.test(context)) return "SCHED 80 PVC";
  return "";
}

function bluebeamValue(row, names) {
  for (const name of names) {
    const key = Object.keys(row).find((header) => takeoffKey(header.replace(/^\uFEFF/, "")) === takeoffKey(name));
    if (key !== undefined) return clean(row[key]);
  }
  return "";
}

function parseBluebeamTakeoff(matrix, fileName) {
  if (!matrix.length) throw new Error("The CSV is empty.");
  const sourceRows = matrix.map((source, index) => ({
    sourceRow: index + 2,
    space: bluebeamValue(source, ["Space", "Location"]),
    layer: bluebeamValue(source, ["Layer"]),
    subject: bluebeamValue(source, ["Subject"]),
    page: bluebeamValue(source, ["Page Label", "Page"]),
    label: bluebeamValue(source, ["Label", "Description", "Comments"]),
    measurement: bluebeamValue(source, ["Measurement", "Count"]),
    measurementUnit: bluebeamValue(source, ["Measurement Unit", "Unit"]),
    roundedLength: bluebeamValue(source, ["ROUNDED LENGTH", "Rounded Length"]),
  })).filter((row) => Object.entries(row).some(([field, value]) => field !== "sourceRow" && clean(value)));
  if (!sourceRows.length) throw new Error("The CSV contains no takeoff rows.");
  if (!sourceRows.some((row) => row.subject || row.label)) throw new Error("The CSV needs a Subject, Label, Description, or Comments column.");
  if (!sourceRows.some((row) => row.measurement)) throw new Error("The CSV needs a Measurement or Count column.");

  const grouped = new Map();
  sourceRows.forEach((source) => {
    let description = source.label || source.subject || "Unlabeled markup";
    const category = takeoffPipeCategory(source) || source.subject || source.layer || "REVIEW / OTHER";
    let unit = takeoffUnit(source.measurementUnit) || "EA";
    let quantity = takeoffNumber(unit === "LF" && source.roundedLength ? source.roundedLength : source.measurement);
    let notes = source.layer ? `Bluebeam layer: ${source.layer}` : "";
    const warnings = [];
    const spool = /^(FxF|FxPE|FxFE)$/i.test(source.label) && category === "DUCTILE IRON PIPE";
    if (spool && quantity !== null) {
      const inches = quantity * 12;
      const lower = Math.floor((inches + 1e-8) / 6) * 6;
      const roundedFeet = (inches - lower <= 2 + 1e-8 ? lower : lower + 6) / 12;
      const feet = Math.floor(roundedFeet);
      const remainderInches = Math.round((roundedFeet - feet) * 12);
      description = `${source.subject.replace(/_/g, " ")} PIPE ${feet}'-${remainderInches}\" LONG ${source.label}`.trim();
      quantity = 1;
      unit = "EA";
      notes = [notes, source.label].filter(Boolean).join("; ");
      warnings.push("Verify spool length and end connections against drawings");
    } else if (/LINK[ _-]?SEAL/i.test(source.label)) {
      const model = source.label.match(/LS[-_ ]?(\d+)/i);
      const links = source.label.match(/(\d+)\s+LINKS?\s+PER\s+ROW/i);
      if (model && links && quantity !== null) {
        description = `LINK SEAL LS-${model[1]}`;
        quantity *= Number(links[1]);
        unit = "EA";
        notes = [notes, "Individual links; verify hardware grade"].filter(Boolean).join("; ");
      } else {
        warnings.push("Confirm link-seal model and links per penetration");
      }
    } else if (unit === "LF") {
      warnings.push("Review stock lengths, waste, and purchasing quantity");
    }
    if (quantity === null) warnings.push("Missing or invalid quantity");
    if (!source.space) warnings.push("Location is blank");
    if (!source.page) warnings.push("Drawing / page is blank");
    if (!source.subject) warnings.push("Category was inferred and should be reviewed");
    const groupKey = JSON.stringify([takeoffKey(category), takeoffKey(description), unit, takeoffKey(source.space), takeoffKey(source.page)]);
    if (!grouped.has(groupKey)) grouped.set(groupKey, {
      id: `takeoff-${Date.now()}-${grouped.size}`,
      included: true,
      category,
      description,
      quantity: 0,
      unit,
      area: source.space,
      drawing: source.page,
      notes,
      warnings: [],
      sourceRows: [],
    });
    const item = grouped.get(groupKey);
    item.quantity += quantity || 0;
    item.sourceRows.push(source.sourceRow);
    item.warnings = uniqueSorted([...item.warnings, ...warnings]);
  });
  return {
    fileName,
    importedAt: new Date().toISOString(),
    completedDate: new Date().toISOString().slice(0, 10),
    sourceRows,
    rows: [...grouped.values()].map((row) => ({ ...row, quantity: Number(row.quantity.toFixed(4)) })),
  };
}

function populateTakeoffControls() {
  if (!els.takeoffProject) return;
  const project = activeProject();
  els.takeoffProject.innerHTML = `<option value="${escapeHtml(project.id)}">${escapeHtml(project.name)}</option>`;
  els.takeoffProject.value = project.id;
  els.takeoffProject.disabled = true;
  const providerValue = els.takeoffProvider.value;
  els.takeoffProvider.innerHTML = `<option value="">No default provider</option>${state.adminLists.suppliers.map((provider) => `<option value="${escapeHtml(provider)}">${escapeHtml(provider)}</option>`).join("")}`;
  if (state.adminLists.suppliers.includes(providerValue)) els.takeoffProvider.value = providerValue;
}

function renderTakeoff() {
  if (!els.takeoffBody) return;
  populateTakeoffControls();
  const draft = state.takeoffDraft;
  const hasDraft = Boolean(draft);
  [els.takeoffAddRow, els.takeoffExport, els.takeoffImport, els.takeoffClear].forEach((button) => { button.disabled = !hasDraft; });
  els.takeoffImport.disabled = !hasDraft || !canEditSharedData();
  els.takeoffFileName.textContent = draft?.fileName || "No file selected";
  const included = draft?.rows.filter((row) => row.included) || [];
  const warnings = included.filter((row) => row.warnings.length).length;
  els.takeoffCategoryOptions.innerHTML = uniqueSorted([...state.adminLists.categories, ...(draft?.rows.map((row) => row.category) || [])]).map((category) => `<option value="${escapeHtml(category)}"></option>`).join("");
  els.takeoffSummary.textContent = draft ? `${draft.sourceRows.length} source rows | ${included.length} included items | ${warnings} to review` : "No file loaded";
  els.takeoffHead.innerHTML = `<tr>${["Include", "Category", "Item Description", "Quantity", "Units", "Area / Building", "Drawing #", "Notes", "Review"].map((header) => `<th>${header}</th>`).join("")}</tr>`;
  if (!draft) {
    els.takeoffBody.innerHTML = `<tr><td colspan="9" class="empty">Import a Bluebeam CSV to begin.</td></tr>`;
    return;
  }
  els.takeoffBody.innerHTML = draft.rows.map((row) => `<tr data-takeoff-row="${escapeHtml(row.id)}" class="${row.included ? "" : "takeoff-excluded"}">
    <td><input type="checkbox" data-takeoff-field="included" ${row.included ? "checked" : ""} aria-label="Include item" /></td>
    <td><input data-takeoff-field="category" value="${escapeHtml(row.category)}" list="takeoffCategoryOptions" /></td>
    <td><textarea data-takeoff-field="description" rows="2">${escapeHtml(row.description)}</textarea></td>
    <td><input type="number" min="0" step="any" data-takeoff-field="quantity" value="${escapeHtml(row.quantity)}" /></td>
    <td><input data-takeoff-field="unit" value="${escapeHtml(row.unit)}" /></td>
    <td><input data-takeoff-field="area" value="${escapeHtml(row.area)}" /></td>
    <td><input data-takeoff-field="drawing" value="${escapeHtml(row.drawing)}" /></td>
    <td><textarea data-takeoff-field="notes" rows="2">${escapeHtml(row.notes)}</textarea></td>
    <td>${row.warnings.length ? `<details><summary>${row.warnings.length} check${row.warnings.length === 1 ? "" : "s"}</summary>${row.warnings.map((warning) => `<p>${escapeHtml(warning)}</p>`).join("")}</details>` : "Ready"}<small>${row.sourceRows.length} source row${row.sourceRows.length === 1 ? "" : "s"}</small></td>
  </tr>`).join("");
}

async function loadTakeoffFile(file) {
  if (!file) return;
  if (!/\.csv$/i.test(file.name)) return alert("Choose a Bluebeam CSV file.");
  if (file.size > 10 * 1024 * 1024) return alert("Choose a CSV file smaller than 10 MB.");
  try {
    const workbook = XLSX.read(await file.arrayBuffer(), { type: "array" });
    const matrix = XLSX.utils.sheet_to_json(workbook.Sheets[workbook.SheetNames[0]], { defval: "", raw: false });
    state.takeoffDraft = parseBluebeamTakeoff(matrix, file.name);
    renderTakeoff();
  } catch (error) {
    alert(`The Bluebeam CSV could not be imported: ${error.message}`);
  } finally {
    els.takeoffFile.value = "";
  }
}

function addTakeoffRow() {
  if (!state.takeoffDraft) return;
  state.takeoffDraft.rows.push({
    id: `takeoff-manual-${Date.now()}`,
    included: true,
    category: "REVIEW / OTHER",
    description: "",
    quantity: 1,
    unit: "EA",
    area: "",
    drawing: "",
    notes: "Manually added item",
    warnings: ["Complete and review this manually added item"],
    sourceRows: [],
  });
  renderTakeoff();
}

function exportTakeoffExcel() {
  const draft = state.takeoffDraft;
  if (!draft) return;
  const project = state.projects.find((item) => item.id === els.takeoffProject.value);
  const provider = clean(els.takeoffProvider.value);
  const rows = draft.rows.filter((row) => row.included);
  const worksheet = XLSX.utils.aoa_to_sheet([
    ["Project", project?.name || ""],
    ["Provider", provider],
    ["Source File", draft.fileName],
    ["Takeoff Completed", draft.completedDate],
    [],
    ["CATEGORY", "ITEM DESCRIPTION", "QUANTITY", "UNITS", "AREA / BUILDING", "DRAWING #", "PROVIDED BY:", "NOTES", "SOURCE CSV ROWS"],
    ...rows.map((row) => [row.category, row.description, row.quantity, row.unit, row.area, row.drawing, provider, row.notes, row.sourceRows.join(", ")]),
  ]);
  worksheet["!cols"] = [{ wch: 24 }, { wch: 48 }, { wch: 12 }, { wch: 10 }, { wch: 24 }, { wch: 16 }, { wch: 24 }, { wch: 42 }, { wch: 18 }];
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Material Takeoff");
  XLSX.writeFile(workbook, `${safeFileName(project?.name || "project")}-material-takeoff.xlsx`);
}

function takeoffDisplayDate(value) {
  if (!clean(value)) return "";
  const date = new Date(`${value}T00:00:00`);
  return Number.isNaN(date.getTime()) ? clean(value) : date.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
}

function printVendorPricingRequest(mode = "pricing-request") {
  const project = activeProject();
  const request = activePricingRequest();
  const vendor = selectedPricingVendor(request);
  const isPoDetail = mode === "po-detail";
  if (!request) return alert("Select a Buyout Group before printing this report.");
  if (isPoDetail && !vendor) return alert("Select the vendor whose PO Detail you want to print.");
  const purchaseOrder = isPoDetail ? selectedVendorPurchaseOrder(request, vendor) : null;
  if (isPoDetail && !purchaseOrder) return alert("Issue a PO to the selected vendor before printing a PO Detail report.");
  const reportName = isPoDetail ? "PO Detail" : "Vendor Pricing Request";
  const poIssuedDate = purchaseOrder?.issuedAt
    ? new Date(purchaseOrder.issuedAt).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" })
    : "";
  const logoUrl = new URL("./neem-logo.jpg", location.href).href;
  const included = isPoDetail
    ? purchaseOrderReportLines(purchaseOrder)
    : pricingRequestItems(request)
      .map(({ row }) => {
        return {
          category: clean(row[FIELD.category]) || "REVIEW / OTHER",
          description: reportItemLabel(row),
          quantity: row[FIELD.quantity] ?? "",
          unit: clean(row[FIELD.units]),
          notes: notesForExport(row[FIELD.notes]),
          unitPrice: "",
          extended: "",
        };
      });
  included.sort(comparePricingReportLines);
  if (!included.length) return alert(isPoDetail ? "No materials remain on this PO." : "Assign materials to the Buyout Group before printing it.");
  const reportTotal = isPoDetail ? included.reduce((total, row) => total + row.extended, 0) : null;
  const categories = [];
  const grouped = new Map();
  included.forEach((row) => {
    const category = clean(row.category) || "REVIEW / OTHER";
    if (!grouped.has(category)) {
      grouped.set(category, []);
      categories.push(category);
    }
    grouped.get(category).push(row);
  });
  const tables = categories.map((category) => `<table class="materials">
    <colgroup><col class="item"><col class="qty"><col class="units"><col class="notes"><col class="price"><col class="extended"></colgroup>
    <thead><tr><th colspan="6" class="category">${escapeHtml(category)}</th></tr><tr><th>ITEM</th><th>QTY</th><th>UNITS</th><th>NOTES</th><th>UNIT COST</th><th>EXTENDED COST</th></tr></thead>
    <tbody>${grouped.get(category).map((row) => `<tr><td>${escapeHtml(row.description)}</td><td class="number">${escapeHtml(row.quantity)}</td><td>${escapeHtml(row.unit)}</td><td>${escapeHtml(row.notes)}</td><td class="number">${row.unitPrice === "" ? "" : escapeHtml(formattedMoney(row.unitPrice))}</td><td class="number">${row.extended === "" ? "" : escapeHtml(formattedMoney(row.extended))}</td></tr>`).join("")}</tbody>
  </table>`).join("");
  const printWindow = window.open("", "_blank");
  if (!printWindow) return alert(`Allow pop-ups to print the ${reportName}.`);
  printWindow.document.open();
  printWindow.document.write(`<!doctype html><html><head><meta charset="utf-8"><title>${escapeHtml(project?.name || "Project")} - ${escapeHtml(reportName)}${vendor ? ` - ${escapeHtml(vendor.name)}` : ""}</title><style>
    @page { size: letter portrait; margin: 0.45in; @bottom-right { content: "Page " counter(page) " of " counter(pages); font: 9pt Arial, sans-serif; } }
    * { box-sizing: border-box; }
    body { margin: 0; color: #111; font: 9pt Arial, sans-serif; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    header { display: grid; grid-template-columns: 1fr 190px 1fr; gap: 14px; align-items: center; margin: 0 0 22px; }
    header p { margin: 3px 0; }
    header img { display: block; width: 190px; height: auto; }
    .header-right { text-align: right; }
    .materials { width: 100%; border-collapse: collapse; table-layout: fixed; margin: 0 0 18px; }
    .materials col.item { width: 43%; } .materials col.qty { width: 6%; } .materials col.units { width: 7%; }
    .materials col.notes { width: 18%; } .materials col.price, .materials col.extended { width: 13%; }
    .materials th, .materials td { border: 1px solid #222; padding: 3px; text-align: left; vertical-align: top; overflow-wrap: anywhere; }
    .materials th { font-size: 8pt; font-weight: 400; }
    .materials .category { background: #e8e8e8; font-size: 10pt; font-weight: 700; }
    .number { text-align: right; white-space: nowrap; }
    .report-total { width: 38%; min-width: 260px; margin: 6px 0 0 auto; border-collapse: collapse; break-inside: avoid; }
    .report-total th, .report-total td { border: 2px solid #111; padding: 7px 9px; font-size: 11pt; font-weight: 700; }
    .report-total th { text-align: left; background: #e8e8e8; }
    .report-total td { text-align: right; white-space: nowrap; }
    thead { display: table-header-group; }
    tr { break-inside: avoid; }
  </style></head><body>
    <header><div><p>${escapeHtml(project?.name || "Project")}</p><p>NORTHEAST EARTH MECHANICS, LLC</p></div><img src="${escapeHtml(logoUrl)}" alt="Northeast Earth Mechanics, LLC"><div class="header-right">${vendor ? `<p>VENDOR: ${escapeHtml(vendor.name)}</p>` : ""}${purchaseOrder ? `<p>PO NUMBER: ${escapeHtml(purchaseOrder.poNumber)}</p><p>PO ISSUED: ${escapeHtml(poIssuedDate)}</p><p>ORIGINAL PO: ${escapeHtml(formattedMoney(purchaseOrderOriginalTotal(purchaseOrder)))}</p><p>CHANGE ORDERS: ${escapeHtml(formattedMoney(purchaseOrderChangeTotal(purchaseOrder)))}</p>` : `<p>TAKEOFF COMPLETED: ${escapeHtml(takeoffDisplayDate(request?.completedDate || els.reportPricingDate.value))}</p>`}</div></header>
    ${tables}
    <table class="report-total"><tr><th>${isPoDetail ? "CURRENT COMMITMENT" : "TOTAL"}</th><td>${isPoDetail ? escapeHtml(formattedMoney(reportTotal)) : ""}</td></tr></table>
    <script>window.addEventListener("load",()=>{window.focus();window.print();});<\/script>
  </body></html>`);
  printWindow.document.close();
}

function importTakeoffToMaterialLog() {
  if (!requireSharedEditing() || !state.takeoffDraft) return;
  const project = state.projects.find((item) => item.id === els.takeoffProject.value);
  if (!project) return;
  const included = state.takeoffDraft.rows.filter((row) => row.included && clean(row.description) && takeoffNumber(row.quantity) !== null);
  if (!included.length) return alert("There are no complete included items to import.");
  if (!confirm(`Add ${included.length} takeoff item${included.length === 1 ? "" : "s"} to the material log for "${project.name}"?`)) return;
  const provider = clean(els.takeoffProvider.value);
  const importedAt = new Date();
  const newRows = included.map((item, index) => {
    const row = createBlankItem();
    row._rowNumber = `takeoff-${Date.now()}-${index}`;
    row[FIELD.category] = clean(item.category);
    row[FIELD.item] = clean(item.description);
    row[FIELD.quantity] = takeoffNumber(item.quantity);
    row[FIELD.units] = clean(item.unit);
    row[FIELD.provider] = provider;
    row[FIELD.area] = clean(item.area);
    row[FIELD.drawing] = clean(item.drawing);
    row[FIELD.importNotes] = [clean(item.notes), `Imported from Bluebeam CSV ${state.takeoffDraft.fileName}; source row${item.sourceRows.length === 1 ? "" : "s"} ${item.sourceRows.join(", ") || "manual"}`].filter(Boolean).join(". ");
    row[FIELD.notes] = null;
    row._updatedAt = importedAt.toISOString();
    row._updatedBy = actorLabel();
    return row;
  });
  const projectRows = project.id === state.activeProjectId ? state.rows : loadRowsForProject(project);
  const mergedRows = [...newRows, ...projectRows];
  state.rowsByProject[project.id] = mergedRows;
  localStorage.setItem(projectRowsKey(project.id), JSON.stringify(mergedRows));
  if (project.id === state.activeProjectId) {
    state.rows = mergedRows;
    state.filtered = state.rows.filter(matchesFilters);
  }
  const categories = included.map((row) => clean(row.category)).filter(Boolean);
  state.adminLists.categories = uniqueSorted([...state.adminLists.categories, ...categories]);
  if (provider) state.adminLists.suppliers = cleanSupplierList([...state.adminLists.suppliers, provider]);
  localStorage.setItem(ADMIN_PREF_KEY, JSON.stringify(state.adminLists));
  queueSharedSave();
  alert(`${newRows.length} item${newRows.length === 1 ? "" : "s"} added to ${project.name}.`);
  state.activeProjectId = project.id;
  localStorage.setItem(ACTIVE_PROJECT_PREF_KEY, project.id);
  state.rows = mergedRows;
  state.deletedRowKeys = new Set(state.deletedRowsByProject[project.id] || []);
  state.filtered = state.rows.filter(matchesFilters);
  populateProjectSelect();
  populateGlobalFilters();
  setView("log");
}

function renderDevelopmentNotes() {
  const disabled = canEditSharedData() ? "" : "disabled";
  const notes = [...state.developmentNotes].sort((a, b) => {
    const statusOrder = { open: 0, implemented: 1, rejected: 2 };
    const statusA = statusOrder[a.status || "open"] ?? 0;
    const statusB = statusOrder[b.status || "open"] ?? 0;
    if (statusA !== statusB) return statusA - statusB;
    return clean(b.createdAt).localeCompare(clean(a.createdAt));
  });
  const counts = developmentNoteCounts();
  els.developmentNotesCount.textContent = `${notes.length} notes - ${counts.open || 0} open`;
  els.developmentNoteInitials.value = state.userInitials;
  els.developmentNotesList.innerHTML = notes.map((note) => {
    const status = note.status || "open";
    const created = note.createdAt ? formatNoteTimestamp(new Date(note.createdAt)) : "";
    const resolved = note.resolvedAt ? formatNoteTimestamp(new Date(note.resolvedAt)) : "";
    return `
      <article class="development-note-card is-${escapeHtml(status)}">
        <div class="development-note-header">
          <span class="badge note-status ${escapeHtml(status)}">${escapeHtml(status)}</span>
          <span class="development-note-meta">${escapeHtml([created, note.initials].filter(Boolean).join(" - "))}</span>
        </div>
        <p>${escapeHtml(note.text)}</p>
        ${resolved ? `<div class="meta">Updated: ${escapeHtml(resolved)}</div>` : ""}
        <div class="development-note-status-actions">
          <button class="text-button neutral" type="button" data-note-status="implemented" data-note-id="${escapeHtml(note.id)}" ${disabled}>Implemented</button>
          <button class="text-button" type="button" data-note-status="rejected" data-note-id="${escapeHtml(note.id)}" ${disabled}>Rejected</button>
          ${status !== "open" ? `<button class="text-button neutral" type="button" data-note-status="open" data-note-id="${escapeHtml(note.id)}" ${disabled}>Reopen</button>` : ""}
        </div>
      </article>
    `;
  }).join("") || `<section class="panel empty-state"><p class="empty">No development notes yet.</p></section>`;

  document.querySelectorAll("[data-note-status]").forEach((button) => {
    button.addEventListener("click", () => {
      updateDevelopmentNoteStatus(button.dataset.noteId, button.dataset.noteStatus);
    });
  });
  updateSharedEditingControls();
}

let helpGuideLoaded = false;

async function renderHelpGuide() {
  if (helpGuideLoaded || !els.helpContent) return;
  try {
    const response = await fetch("./docs/USER-GUIDE-AND-FAQ.md", { cache: "no-cache" });
    if (!response.ok) throw new Error(`Guide request failed with ${response.status}`);
    const markdown = await response.text();
    if (window.marked?.parse && window.DOMPurify?.sanitize) {
      els.helpContent.innerHTML = window.DOMPurify.sanitize(window.marked.parse(markdown));
    } else {
      els.helpContent.innerHTML = `<pre class="help-fallback">${escapeHtml(markdown)}</pre>`;
    }
    helpGuideLoaded = true;
  } catch (error) {
    console.error(error);
    els.helpContent.innerHTML = `<p class="empty">The user guide could not be loaded. Refresh the app and try again.</p>`;
  }
}

function printHelpGuide() {
  const printWindow = window.open("", "_blank");
  if (!printWindow) return window.print();
  printWindow.document.open();
  printWindow.document.write(`<!doctype html><html><head><meta charset="utf-8"><title>Equipment &amp; Material Tracking - User Guide and FAQ</title><style>
    @page { margin: 0.55in; }
    body { max-width: 8.5in; margin: 0 auto; color: #1b1b1b; font: 10pt/1.45 Arial, sans-serif; }
    h1 { border-bottom: 3px solid #e96f16; padding-bottom: 8px; font-size: 22pt; }
    h2 { border-bottom: 1px solid #d9d5d0; padding-bottom: 4px; margin-top: 24px; font-size: 15pt; }
    h3 { margin-top: 18px; font-size: 12pt; }
    table { width: 100%; border-collapse: collapse; }
    th, td { border: 1px solid #bbb; padding: 5px; text-align: left; vertical-align: top; }
    th { background: #292929; color: #fff; }
    code { background: #f1efec; padding: 1px 3px; }
    a { color: #b94f08; }
  </style></head><body>${els.helpContent.innerHTML}<script>window.addEventListener("load",()=>window.print());<\/script></body></html>`);
  printWindow.document.close();
}

function renderAdminList(target, listName, values) {
  const disabled = canEditSharedData() ? "" : "disabled";
  const adminDisabled = canEditSharedData() && state.currentRole === "admin" ? "" : "disabled";
  target.innerHTML = values.map((value) => `
    <div class="admin-row">
      <span>${escapeHtml(value)}</span>
      <div class="admin-row-actions">
        ${listName === "suppliers" ? `<button class="text-button neutral" type="button" data-rename-supplier="${escapeHtml(value)}" ${adminDisabled}>Rename</button>` : ""}
        ${listName === "categories" ? `<button class="text-button neutral" type="button" data-rename-category="${escapeHtml(value)}" ${adminDisabled}>Rename</button>` : ""}
        ${listName === "statuses" ? `<button class="text-button neutral" type="button" data-rename-status="${escapeHtml(value)}" ${disabled}>Rename</button>` : ""}
        ${listName === "categories" ? "" : `<button class="text-button" type="button" data-remove-list="${listName}" data-remove-value="${escapeHtml(value)}" ${disabled}>Remove</button>`}
      </div>
    </div>
  `).join("") || `<p class="empty">No values yet.</p>`;
}

function renderProjectList() {
  const disabled = canEditSharedData() ? "" : "disabled";
  els.projectCount.textContent = `${state.projects.length} projects`;
  els.projectList.innerHTML = state.projects.map((project) => `
    <div class="admin-row">
      <span>${escapeHtml(project.name)}${project.archived ? " (Archived)" : ""}</span>
      <div class="admin-row-actions">
        ${project.archived
          ? `<button class="text-button neutral" type="button" data-restore-project="${escapeHtml(project.id)}" ${disabled}>Restore</button>`
          : `<button class="text-button" type="button" data-archive-project="${escapeHtml(project.id)}" ${disabled}>Archive</button>`}
      </div>
    </div>
  `).join("");

  document.querySelectorAll("[data-archive-project]").forEach((button) => {
    button.addEventListener("click", () => archiveProject(button.dataset.archiveProject));
  });

  document.querySelectorAll("[data-restore-project]").forEach((button) => {
    button.addEventListener("click", () => restoreProject(button.dataset.restoreProject));
  });
}

async function loadUserRoles() {
  if (state.currentRole !== "admin") {
    state.userRoles = [];
    return;
  }
  const { data, error } = await state.supabaseClient
    .from("equipment_material_user_roles")
    .select("user_id, email, role, created_at")
    .order("email");
  if (error) throw error;
  state.userRoles = data || [];
}

async function loadBackups() {
  if (state.currentRole !== "admin") {
    state.backups = [];
    return;
  }
  const { data, error } = await state.supabaseClient
    .from("equipment_material_backups")
    .select("id, backup_date, created_at, created_by")
    .order("backup_date", { ascending: false })
    .limit(30);
  if (error) throw error;
  state.backups = data || [];
}

async function restoreBackup(backupId) {
  if (state.currentRole !== "admin") return;
  const backup = state.backups.find((item) => item.id === backupId);
  if (!backup || !confirm(`Restore all app data to the ${backup.backup_date} snapshot? A new safety snapshot will be created first.`)) return;
  const { data: current } = await state.supabaseClient.from("equipment_material_app_state").select("data").eq("id", "main").single();
  if (current?.data) {
    const safetyDate = new Date().toISOString().slice(0, 10);
    await state.supabaseClient.from("equipment_material_backups").insert({
      backup_date: `${safetyDate}-restore-${Date.now()}`,
      created_by: `${actorLabel()} before restore`,
      data: current.data,
    });
  }
  const { data, error } = await state.supabaseClient.from("equipment_material_backups").select("data").eq("id", backupId).single();
  if (error) {
    alert(`Snapshot could not be loaded: ${error.message}`);
    return;
  }
  const { error: restoreError } = await state.supabaseClient.from("equipment_material_app_state").update({ data: data.data }).eq("id", "main");
  if (restoreError) {
    alert(`Snapshot could not be restored: ${restoreError.message}`);
    return;
  }
  location.reload();
}

async function updateUserRole(userId, role) {
  if (state.currentRole !== "admin") return;
  const { error } = await state.supabaseClient
    .from("equipment_material_user_roles")
    .update({ role })
    .eq("user_id", userId);
  if (error) {
    alert(`User access could not be updated: ${error.message}`);
    return;
  }
  await loadUserRoles();
  await loadBackups();
  initializeEditingPresence();
  renderUserAccess();
}

function renderUserAccess() {
  if (!els.userAccessPanel) return;
  els.userAccessPanel.hidden = state.currentRole !== "admin";
  if (state.currentRole !== "admin") return;
  els.userAccessCount.textContent = `${state.userRoles.length} users`;
  els.userAccessList.innerHTML = state.userRoles.map((user) => `
    <div class="admin-row">
      <span>${escapeHtml(user.email)}</span>
      <select data-user-role="${escapeHtml(user.user_id)}" ${user.user_id === state.currentUser?.id ? "disabled" : ""}>
        ${["viewer", "editor", "admin"].map((role) => `<option value="${role}" ${user.role === role ? "selected" : ""}>${role}</option>`).join("")}
      </select>
    </div>
  `).join("") || `<p class="empty">No users have signed up yet.</p>`;
  els.userAccessList.querySelectorAll("[data-user-role]").forEach((select) => {
    select.addEventListener("change", () => updateUserRole(select.dataset.userRole, select.value));
  });
}

function renderBackups() {
  if (!els.backupPanel) return;
  els.backupPanel.hidden = state.currentRole !== "admin";
  if (state.currentRole !== "admin") return;
  els.backupCount.textContent = `${state.backups.length} snapshots`;
  els.backupList.innerHTML = state.backups.map((backup) => `
    <div class="admin-row">
      <span>${escapeHtml(backup.backup_date)}<small>${escapeHtml(backup.created_by || "Automatic")}</small></span>
      <button class="text-button neutral" type="button" data-restore-backup="${escapeHtml(backup.id)}">Restore</button>
    </div>
  `).join("") || `<p class="empty">The first daily snapshot will be created when an edit is saved.</p>`;
  els.backupList.querySelectorAll("[data-restore-backup]").forEach((button) => {
    button.addEventListener("click", () => restoreBackup(button.dataset.restoreBackup));
  });
}

function renderAdmin() {
  renderProjectList();
  els.userInitialsInput.value = state.userInitials;
  els.supplierCount.textContent = `${state.adminLists.suppliers.length} values`;
  els.statusAdminCount.textContent = `${state.adminLists.statuses.length} values`;
  els.categoryCount.textContent = `${state.adminLists.categories.length} values`;
  renderAdminList(els.supplierList, "suppliers", state.adminLists.suppliers);
  renderAdminList(els.statusAdminList, "statuses", state.adminLists.statuses);
  renderAdminList(els.categoryList, "categories", state.adminLists.categories);
  renderUserAccess();
  renderBackups();

  document.querySelectorAll("[data-remove-list]").forEach((button) => {
    button.addEventListener("click", () => {
      removeAdminValue(button.dataset.removeList, button.dataset.removeValue);
    });
  });

  document.querySelectorAll("[data-rename-status]").forEach((button) => {
    button.addEventListener("click", () => {
      renameStatus(button.dataset.renameStatus);
    });
  });
  document.querySelectorAll("[data-rename-supplier]").forEach((button) => {
    button.addEventListener("click", () => {
      renameSupplier(button.dataset.renameSupplier);
    });
  });
  document.querySelectorAll("[data-rename-category]").forEach((button) => {
    button.addEventListener("click", () => {
      renameCategory(button.dataset.renameCategory);
    });
  });
  updateSharedEditingControls();
}

function storageRecordId(prefix) {
  return `${prefix}-${Date.now()}-${Math.floor(Math.random() * 1000000)}`;
}

function selectedDocumentProject() {
  const id = clean(els.documentProject?.value) || state.activeProjectId;
  return state.projects.find((project) => project.id === id) || activeProject();
}

function fillProjectTemplateForm() {
  const project = selectedDocumentProject();
  if (!project) return;
  const settings = project.submittalSettings || {};
  els.projectTemplate.value = clean(project.submittalTemplateId);
  els.submittalNumberingMethod.value = settings.numberingMethod === "specification" ? "specification" : "general";
  els.submittalContractor.value = clean(settings.contractor);
  els.submittalContractorProject.value = clean(settings.contractorProjectNo);
  els.submittalProjectLocation.value = clean(settings.projectLocation);
  els.submittalEngineer.value = clean(settings.engineer);
  els.submittalEngineerProject.value = clean(settings.engineerProjectNo);
  els.submittalEngineerAttention.value = clean(settings.engineerAttention);
  els.submittalEngineerAddress.value = clean(settings.engineerAddress);
}

async function searchablePdfPages(file) {
  if (!window.pdfjsLib?.getDocument) throw new Error("PDF reader is not loaded. Refresh the app and try again.");
  window.pdfjsLib.GlobalWorkerOptions.workerSrc = "https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.worker.min.js";
  const pdf = await window.pdfjsLib.getDocument({ data: await file.arrayBuffer() }).promise;
  const pages = [];
  for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
    const page = await pdf.getPage(pageNumber);
    const content = await page.getTextContent();
    const lines = [];
    const grouped = new Map();
    content.items.forEach((item) => {
      const y = Math.round((item.transform?.[5] || 0) / 3) * 3;
      if (!grouped.has(y)) grouped.set(y, []);
      grouped.get(y).push({ x: item.transform?.[4] || 0, text: item.str });
    });
    [...grouped.entries()].sort((a, b) => b[0] - a[0]).forEach(([, items]) => {
      const line = clean(items.sort((a, b) => a.x - b.x).map((item) => item.text).join(" "));
      if (line) lines.push(line);
    });
    pages.push({ pageNumber, lines });
  }
  return pages;
}

function specificationSectionIndex(pages) {
  const occurrences = new Map();
  const pageSignals = new Map(pages.map((page) => [page.pageNumber, {
    sectionNumbers: new Set(),
    hasTocHeading: page.lines.some((line) => /\b(?:table\s+of\s+contents|specification\s+contents)\b/i.test(line)),
    dotLeaderCount: page.lines.filter((line) => /\.{3,}\s*[A-Z]?\d+(?:[-.]\d+)*\s*$/i.test(line)).length,
  }]));
  pages.forEach((page) => page.lines.forEach((line, lineIndex) => {
    const match = line.match(/^\s*(?:S\s*E\s*C\s*T\s*I\s*O\s*N\s+)?((?:\d\s*){5}\d(?:\s*\.\s*\d\s*\d)?|(?:\d\s*){4}\d[A-Z]?)\s*(.*)$/i);
    if (!match) return;
    const number = normalizeSpecificationNumber(match[1]);
    if (!number) return;
    const title = specificationTitleNearLine(page.lines, lineIndex, match[2]);
    const nearbyLines = page.lines.slice(lineIndex, lineIndex + 60);
    const hasPartOne = nearbyLines.some((nearbyLine) => /^\s*PART\s+1\b/i.test(nearbyLine));
    const previousLine = clean(page.lines[lineIndex - 1]);
    const explicitSection = /^\s*S\s*E\s*C\s*T\s*I\s*O\s*N\b/i.test(line)
      || /^\s*S\s*E\s*C\s*T\s*I\s*O\s*N\s*$/i.test(previousLine);
    const compactNumber = number.replace(/[^A-Z0-9.]/gi, "");
    const hasMatchingPageNumber = page.lines.some((pageLine) => {
      const compactLine = clean(pageLine).replace(/\s+/g, "").toUpperCase();
      return compactLine.startsWith(`${compactNumber}-`) && /^\d+$/.test(compactLine.slice(compactNumber.length + 1));
    });
    if (!occurrences.has(number)) occurrences.set(number, []);
    occurrences.get(number).push({ pageNumber: page.pageNumber, lineIndex, title, hasPartOne, explicitSection, hasMatchingPageNumber });
    pageSignals.get(page.pageNumber).sectionNumbers.add(number);
  }));
  const sections = [...occurrences.entries()].map(([number, matches]) => {
    const uniquePages = [...new Map(matches.map((match) => [match.pageNumber, match])).values()];
    const rankedPages = uniquePages.map((match) => {
      const signals = pageSignals.get(match.pageNumber);
      const isTocPage = signals.hasTocHeading || signals.dotLeaderCount >= 3 || (signals.sectionNumbers.size >= 3 && !match.hasPartOne);
      const score = (match.hasPartOne ? 100 : 0) + (match.explicitSection ? 10 : 0) - (isTocPage ? 1000 : 0);
      return { ...match, isTocPage, score };
    }).sort((a, b) => b.score - a.score || a.pageNumber - b.pageNumber);
    const genuinePages = rankedPages.filter((match) => !match.isTocPage);
    if (!genuinePages.length) return null;
    const structuredOpenings = genuinePages.filter((match) => match.hasPartOne);
    const headingOpenings = genuinePages.filter((match) => (
      (match.explicitSection && match.lineIndex <= 60)
      || match.hasMatchingPageNumber
    ));
    const start = structuredOpenings[0] || headingOpenings[0];
    if (!start) return null;
    const bestTitle = start.title
      || structuredOpenings.find((match) => match.title)?.title
      || headingOpenings.find((match) => match.title)?.title
      || "Specification Section";
    return { number, title: bestTitle, startPage: start.pageNumber, endPage: start.pageNumber };
  }).filter(Boolean).sort((a, b) => a.startPage - b.startPage || a.number.localeCompare(b.number, undefined, { numeric: true }));
  sections.forEach((section, index) => {
    section.endPage = index < sections.length - 1 ? Math.max(section.startPage, sections[index + 1].startPage - 1) : pages.length;
  });
  return sections;
}

const DRAWING_DISCIPLINES = [
  ["GENERAL", "General"], ["COVER", "General"], ["CIVIL", "Civil"], ["SITE", "Civil"],
  ["STRUCTURAL", "Structural"], ["ARCHITECTURAL", "Architectural"], ["MECHANICAL", "Mechanical"],
  ["PLUMBING", "Plumbing"], ["PROCESS", "Process"], ["ELECTRICAL", "Electrical"],
  ["INSTRUMENTATION", "Instrumentation"], ["CONTROLS", "Controls"], ["FIRE", "Fire Protection"],
  ["LANDSCAPE", "Landscape"], ["SURVEY", "Survey"],
];

function drawingDiscipline(value, drawingNumber = "") {
  const text = clean(value).toUpperCase();
  const named = DRAWING_DISCIPLINES.find(([keyword]) => text.includes(keyword));
  if (named) return named[1];
  const prefix = clean(drawingNumber).toUpperCase().replace(/[^A-Z]/g, "").slice(0, 1);
  return ({ G: "General", C: "Civil", S: "Structural", A: "Architectural", M: "Mechanical", P: "Plumbing", E: "Electrical", I: "Instrumentation", L: "Landscape" })[prefix] || "Other";
}

function normalizedDrawingNumber(value) {
  return clean(value).toUpperCase().replace(/\s+/g, "").replace(/[–—]/g, "-");
}

function drawingIndexEntries(pages) {
  const drawingPattern = /^\s*([A-Z]{1,4}[\s.-]?\d{1,4}(?:\.\d{1,2})?)\s+(.+)$/i;
  const indexPages = pages.filter((page) => page.lines.some((line) => /\b(?:drawing|sheet|plan)\s+index\b|\bindex\s+of\s+(?:drawings|sheets)\b/i.test(line)));
  const entries = new Map();
  indexPages.forEach((page) => {
    let currentDiscipline = "";
    page.lines.forEach((line) => {
      const disciplineHeading = DRAWING_DISCIPLINES.find(([keyword]) => new RegExp(`^${keyword}(?:\s+(?:DRAWINGS|SHEETS|PLANS))?$`, "i").test(clean(line)));
      if (disciplineHeading) currentDiscipline = disciplineHeading[1];
      const match = clean(line).match(drawingPattern);
      if (!match) return;
      const number = normalizedDrawingNumber(match[1]);
      let title = clean(match[2]).replace(/\s*\.{2,}\s*\d+\s*$/, "");
      if (!title || /^(?:PAGE|SHEET)\s+\d+$/i.test(title)) return;
      entries.set(number, { number, title, discipline: currentDiscipline || drawingDiscipline(title, number) });
    });
  });
  return { entries: [...entries.values()], indexPageNumbers: new Set(indexPages.map((page) => page.pageNumber)) };
}

function planSheetIndex(pages) {
  const { entries, indexPageNumbers } = drawingIndexEntries(pages);
  const drawingToken = /\b([A-Z]{1,4}[.-]?\d{1,4}(?:\.\d{1,2})?)\b/i;
  return pages.map((page) => {
    if (indexPageNumbers.has(page.pageNumber)) {
      return { number: `INDEX-${page.pageNumber}`, title: "Drawing Index", discipline: "General", pageNumber: page.pageNumber, indexPage: true };
    }
    const searchable = page.lines.join("\n").toUpperCase();
    const footerLines = page.lines.slice(-35);
    const footerText = footerLines.join("\n").toUpperCase();
    const entryMatches = (entry, text) => new RegExp(`(^|[^A-Z0-9])${entry.number.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}([^A-Z0-9]|$)`, "i").test(text);
    const matchedEntry = entries.find((entry) => entryMatches(entry, footerText)) || entries.find((entry) => entryMatches(entry, searchable));
    const detectedNumber = matchedEntry?.number || normalizedDrawingNumber(footerLines.map((line) => clean(line).match(drawingToken)?.[1]).find(Boolean) || `SHEET-${page.pageNumber}`);
    const nearbyTitle = matchedEntry?.title || footerLines.find((line) => {
      const text = clean(line);
      return text.length >= 5 && /[A-Z]/i.test(text) && !drawingToken.test(text) && !/^(?:PAGE|SHEET|DRAWING|PROJECT|DATE|SCALE)\b/i.test(text);
    }) || `Plan Sheet ${page.pageNumber}`;
    return {
      number: detectedNumber,
      title: nearbyTitle,
      discipline: matchedEntry?.discipline || drawingDiscipline(nearbyTitle, detectedNumber),
      pageNumber: page.pageNumber,
      indexPage: false,
    };
  });
}

async function createPlanSheetPdfs(sourceBytes, documentPath, drawings, onProgress = () => {}) {
  if (!window.PDFLib?.PDFDocument) throw new Error("PDF splitting tools are not loaded. Refresh the app and try again.");
  const source = await PDFLib.PDFDocument.load(sourceBytes);
  const created = [];
  for (let index = 0; index < drawings.length; index += 1) {
    const drawing = drawings[index];
    onProgress(index + 1, drawings.length, drawing);
    const drawingPdf = await PDFLib.PDFDocument.create();
    const [page] = await drawingPdf.copyPages(source, [drawing.pageNumber - 1]);
    drawingPdf.addPage(page);
    const bytes = await drawingPdf.save();
    const basePath = documentPath.replace(/\.pdf$/i, "");
    const path = `${basePath}-drawings/${safeFileName(`${drawing.number}-${drawing.title}`)}.pdf`;
    const blob = new Blob([bytes], { type: "application/pdf" });
    const { error } = await state.supabaseClient.storage.from(SUBMITTAL_FILE_BUCKET).upload(path, blob, { contentType: "application/pdf", upsert: true });
    if (error) throw error;
    created.push({ ...drawing, path, size: blob.size });
  }
  return created;
}

async function rebuildPlanDocument(documentId) {
  if (!requireSharedEditing()) return;
  const document = state.projectDocuments.find((item) => item.id === documentId && item.type === "plans" && !item.deletedAt);
  if (!document) return;
  els.projectDocumentStatus.textContent = `Reading ${document.title}...`;
  try {
    const sourceBytes = await signedStorageBytes(document.path, `The plan set "${document.title}"`);
    const pages = await searchablePdfPages(new File([sourceBytes], document.fileName || "plans.pdf", { type: "application/pdf" }));
    const indexedDrawings = planSheetIndex(pages);
    const oldPaths = (document.drawings || []).map((drawing) => drawing.path).filter(Boolean);
    const drawings = await createPlanSheetPdfs(sourceBytes, document.path, indexedDrawings, (current, total, drawing) => {
      els.projectDocumentStatus.textContent = `Creating drawing ${current} of ${total}: ${drawing.number} ${drawing.title}`;
    });
    const retainedPaths = new Set(drawings.map((drawing) => drawing.path));
    const stalePaths = oldPaths.filter((path) => !retainedPaths.has(path));
    if (stalePaths.length) await state.supabaseClient.storage.from(SUBMITTAL_FILE_BUCKET).remove(stalePaths);
    document.drawings = drawings;
    document.updatedAt = new Date().toISOString();
    queueSharedSave();
    renderProjectDocuments();
    els.projectDocumentStatus.textContent = `${drawings.length} separate drawing PDFs created.`;
  } catch (error) {
    els.projectDocumentStatus.textContent = `The plan set could not be separated: ${error.message}`;
  }
}

async function createSpecificationSectionPdfs(sourceBytes, documentPath, sections, onProgress = () => {}) {
  if (!window.PDFLib?.PDFDocument) throw new Error("PDF splitting tools are not loaded. Refresh the app and try again.");
  const source = await PDFLib.PDFDocument.load(sourceBytes);
  const created = [];
  for (let index = 0; index < sections.length; index += 1) {
    const section = sections[index];
    onProgress(index + 1, sections.length, section);
    const sectionPdf = await PDFLib.PDFDocument.create();
    const firstPage = Math.max(0, section.startPage - 1);
    const lastPage = Math.min(source.getPageCount() - 1, section.endPage - 1);
    if (firstPage >= source.getPageCount() || section.endPage > source.getPageCount()) {
      throw new Error(`The page range for ${section.number} is outside the ${source.getPageCount()}-page specification.`);
    }
    const pageIndexes = Array.from({ length: lastPage - firstPage + 1 }, (_, offset) => firstPage + offset);
    const copiedPages = await sectionPdf.copyPages(source, pageIndexes);
    copiedPages.forEach((page) => sectionPdf.addPage(page));
    const bytes = await sectionPdf.save();
    const basePath = documentPath.replace(/\.pdf$/i, "");
    const path = `${basePath}-sections/${safeFileName(`${section.number}-${section.title}`)}.pdf`;
    const blob = new Blob([bytes], { type: "application/pdf" });
    const { error } = await state.supabaseClient.storage.from(SUBMITTAL_FILE_BUCKET).upload(path, blob, {
      contentType: "application/pdf",
      upsert: true,
    });
    if (error) throw error;
    created.push({ ...section, path, size: blob.size });
  }
  return created;
}

async function buildSpecificationSections(document, sourceBytes = null) {
  const bytes = sourceBytes || await signedStorageBytes(document.path, `The specification "${document.title}"`);
  const pages = await searchablePdfPages(new File([bytes], document.fileName || "specifications.pdf", { type: "application/pdf" }));
  const sections = specificationSectionIndex(pages);
  if (!sections.length) throw new Error("No searchable specification section headings were detected. Scanned specifications require OCR before they can be separated automatically.");
  return createSpecificationSectionPdfs(bytes, document.path, sections, (current, total, section) => {
    els.projectDocumentStatus.textContent = `Creating section ${current} of ${total}: ${section.number} ${section.title}`;
  });
}

async function uploadProjectDocument(event) {
  event.preventDefault();
  if (!requireSharedEditing()) return;
  const file = els.projectDocumentFile.files?.[0];
  if (!file || !file.name.toLowerCase().endsWith(".pdf")) {
    els.projectDocumentStatus.textContent = "Select a PDF document.";
    return;
  }
  const type = els.projectDocumentType.value;
  const id = storageRecordId("project-document");
  const path = `project-documents/${state.activeProjectId}/${id}/${safeFileName(file.name.replace(/\.pdf$/i, ""))}.pdf`;
  const button = els.projectDocumentForm.querySelector("button[type='submit']");
  button.disabled = true;
  els.projectDocumentStatus.textContent = type === "specifications" ? "Reading specification sections..." : "Preparing document...";
  try {
    let sections = [];
    let drawings = [];
    let indexingMessage = "";
    const sourceBytes = await file.arrayBuffer();
    if (type === "specifications") {
      const pages = await searchablePdfPages(new File([sourceBytes], file.name, { type: "application/pdf" }));
      sections = specificationSectionIndex(pages);
      indexingMessage = sections.length
        ? `${sections.length} specification sections found.`
        : "No searchable section headings were detected. The complete PDF is still available.";
    } else if (type === "plans") {
      const pages = await searchablePdfPages(new File([sourceBytes], file.name, { type: "application/pdf" }));
      drawings = planSheetIndex(pages);
      indexingMessage = `${drawings.length} plan sheets found.`;
    }
    els.projectDocumentStatus.textContent = "Uploading document...";
    const { error } = await state.supabaseClient.storage.from(SUBMITTAL_FILE_BUCKET).upload(path, file, { contentType: "application/pdf", upsert: false });
    if (error) throw error;
    if (type === "specifications" && sections.length) {
      try {
        sections = await createSpecificationSectionPdfs(sourceBytes, path, sections, (current, total, section) => {
          els.projectDocumentStatus.textContent = `Creating section ${current} of ${total}: ${section.number} ${section.title}`;
        });
        indexingMessage = `${sections.length} separate specification section PDFs created.`;
      } catch (splitError) {
        indexingMessage = `The complete PDF was uploaded, but its section files could not all be created: ${splitError.message}`;
      }
    } else if (type === "plans" && drawings.length) {
      try {
        drawings = await createPlanSheetPdfs(sourceBytes, path, drawings, (current, total, drawing) => {
          els.projectDocumentStatus.textContent = `Creating drawing ${current} of ${total}: ${drawing.number} ${drawing.title}`;
        });
        indexingMessage = `${drawings.length} separate drawing PDFs created.`;
      } catch (splitError) {
        indexingMessage = `The complete plan set was uploaded, but its drawing files could not all be created: ${splitError.message}`;
      }
    }
    state.projectDocuments.unshift({
      id,
      projectId: state.activeProjectId,
      type,
      title: clean(els.projectDocumentTitle.value) || file.name.replace(/\.pdf$/i, ""),
      fileName: file.name,
      path,
      size: file.size,
      sections,
      drawings,
      createdAt: new Date().toISOString(),
      createdBy: actorLabel(),
    });
    els.projectDocumentForm.reset();
    queueSharedSave();
    renderProjectDocuments();
    els.projectDocumentStatus.textContent = `Upload complete. ${indexingMessage}`.trim();
  } catch (error) {
    els.projectDocumentStatus.textContent = `The document could not be uploaded: ${error.message}`;
  } finally {
    button.disabled = !canEditSharedData();
  }
}

async function splitExistingSpecificationDocument(documentId) {
  if (!requireSharedEditing()) return;
  const document = state.projectDocuments.find((item) => item.id === documentId && item.type === "specifications" && !item.deletedAt);
  if (!document) return;
  els.projectDocumentStatus.textContent = `Reading ${document.title}...`;
  try {
    const oldSectionPaths = (document.sections || []).map((section) => section.path).filter(Boolean);
    const rebuiltSections = await buildSpecificationSections(document);
    const manualSections = (document.sections || []).filter((section) => section.manual);
    const manualNumbers = new Set(manualSections.map((section) => normalizeSpecificationNumber(section.number)));
    const discardedRebuiltPaths = rebuiltSections
      .filter((section) => manualNumbers.has(normalizeSpecificationNumber(section.number)))
      .map((section) => section.path)
      .filter(Boolean);
    document.sections = [
      ...rebuiltSections.filter((section) => !manualNumbers.has(normalizeSpecificationNumber(section.number))),
      ...manualSections,
    ].sort((a, b) => a.startPage - b.startPage || a.number.localeCompare(b.number, undefined, { numeric: true }));
    const retainedPaths = new Set(document.sections.map((section) => section.path).filter(Boolean));
    const stalePaths = [...new Set([
      ...oldSectionPaths.filter((path) => !retainedPaths.has(path)),
      ...discardedRebuiltPaths.filter((path) => !retainedPaths.has(path)),
    ])];
    if (stalePaths.length) await state.supabaseClient.storage.from(SUBMITTAL_FILE_BUCKET).remove(stalePaths);
    document.updatedAt = new Date().toISOString();
    queueSharedSave();
    renderProjectDocuments();
    els.projectDocumentStatus.textContent = `${document.sections.length} separate specification section PDFs created.`;
  } catch (error) {
    els.projectDocumentStatus.textContent = `The specification could not be separated: ${error.message}`;
  }
}

async function renderSpecificationEditorPage(pageNumber) {
  const pdf = state.specificationEditorPdf;
  if (!pdf) return;
  const targetPage = Math.min(Math.max(1, Number(pageNumber) || 1), pdf.numPages);
  state.specificationEditorPage = targetPage;
  const page = await pdf.getPage(targetPage);
  const baseViewport = page.getViewport({ scale: 1 });
  const availableWidth = Math.max(320, els.specificationPdfCanvas.parentElement.clientWidth - 24);
  const scale = Math.min(1.5, availableWidth / baseViewport.width);
  const viewport = page.getViewport({ scale });
  const pixelRatio = window.devicePixelRatio || 1;
  const canvas = els.specificationPdfCanvas;
  canvas.width = Math.floor(viewport.width * pixelRatio);
  canvas.height = Math.floor(viewport.height * pixelRatio);
  canvas.style.width = `${Math.floor(viewport.width)}px`;
  canvas.style.height = `${Math.floor(viewport.height)}px`;
  const context = canvas.getContext("2d");
  await page.render({ canvasContext: context, viewport, transform: pixelRatio === 1 ? null : [pixelRatio, 0, 0, pixelRatio, 0, 0] }).promise;
  els.specificationPdfPageLabel.textContent = `Page ${targetPage} of ${pdf.numPages}`;
  els.specificationPdfPrevious.disabled = targetPage <= 1;
  els.specificationPdfNext.disabled = targetPage >= pdf.numPages;
}

async function loadSpecificationEditorPdf(document, startPage, editingKey) {
  state.specificationEditorPdf = null;
  state.specificationEditorPage = Number(startPage) || 1;
  els.specificationPdfPageLabel.textContent = "Loading full specification...";
  els.specificationPdfPrevious.disabled = true;
  els.specificationPdfNext.disabled = true;
  try {
    const bytes = await signedStorageBytes(document.path, `The specification "${document.title}"`);
    if (!window.pdfjsLib?.getDocument) throw new Error("PDF reader is not loaded. Refresh the app and try again.");
    window.pdfjsLib.GlobalWorkerOptions.workerSrc = "https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.worker.min.js";
    const pdf = await window.pdfjsLib.getDocument({ data: bytes }).promise;
    const activeKey = state.editingProjectDocumentSection;
    if (activeKey?.documentId !== editingKey.documentId || activeKey?.sectionIndex !== editingKey.sectionIndex) return;
    state.specificationEditorPdf = pdf;
    await renderSpecificationEditorPage(state.specificationEditorPage);
  } catch (error) {
    if (!state.editingProjectDocumentSection) return;
    els.specificationPdfPageLabel.textContent = "PDF preview unavailable";
    els.specificationSectionEditStatus.textContent = `The full specification could not be displayed: ${error.message}`;
  }
}

async function openSpecificationSectionEditor(documentId, sectionIndex) {
  if (!requireSharedEditing()) return;
  const document = state.projectDocuments.find((item) => item.id === documentId && item.type === "specifications" && !item.deletedAt);
  const section = document?.sections?.[Number(sectionIndex)];
  if (!document || !section) return;
  state.editingProjectDocumentSection = { documentId, sectionIndex: Number(sectionIndex) };
  els.specificationSectionDialogTitle.textContent = "Edit Specification Section";
  els.specificationSectionNumber.value = section.number;
  els.specificationSectionTitle.value = section.title;
  els.specificationSectionStartPage.value = section.startPage;
  els.specificationSectionEndPage.value = section.endPage;
  els.specificationSectionEditStatus.textContent = "";
  els.specificationSectionDialog.showModal();
  await loadSpecificationEditorPdf(document, section.startPage, state.editingProjectDocumentSection);
}

async function openSpecificationSectionCreator(documentId) {
  if (!requireSharedEditing()) return;
  const document = state.projectDocuments.find((item) => item.id === documentId && item.type === "specifications" && !item.deletedAt);
  if (!document) return;
  state.editingProjectDocumentSection = { documentId, sectionIndex: null };
  els.specificationSectionDialogTitle.textContent = "Add Specification Section";
  els.specificationSectionNumber.value = "";
  els.specificationSectionTitle.value = "";
  els.specificationSectionStartPage.value = 1;
  els.specificationSectionEndPage.value = 1;
  els.specificationSectionEditStatus.textContent = "";
  els.specificationSectionDialog.showModal();
  await loadSpecificationEditorPdf(document, 1, state.editingProjectDocumentSection);
}

function closeSpecificationSectionEditor() {
  state.editingProjectDocumentSection = null;
  state.specificationEditorPdf = null;
  els.specificationSectionDialog.close();
}

async function saveSpecificationSectionEdit(event) {
  event.preventDefault();
  if (!requireSharedEditing()) return;
  const editing = state.editingProjectDocumentSection;
  const document = state.projectDocuments.find((item) => item.id === editing?.documentId && !item.deletedAt);
  const oldSection = editing?.sectionIndex === null ? null : document?.sections?.[editing?.sectionIndex];
  if (!document || (editing?.sectionIndex !== null && !oldSection)) return;
  const number = normalizeSpecificationNumber(els.specificationSectionNumber.value);
  const title = clean(els.specificationSectionTitle.value);
  const startPage = Number(els.specificationSectionStartPage.value);
  const endPage = Number(els.specificationSectionEndPage.value);
  if (!number) return void (els.specificationSectionEditStatus.textContent = "Enter a valid specification section number.");
  if (!title) return void (els.specificationSectionEditStatus.textContent = "Enter a section title.");
  const duplicateIndex = (document.sections || []).findIndex((section) => normalizeSpecificationNumber(section.number) === number);
  if (duplicateIndex >= 0 && duplicateIndex !== editing.sectionIndex) {
    return void (els.specificationSectionEditStatus.textContent = `Section ${number} already exists in this specification.`);
  }
  if (!Number.isInteger(startPage) || !Number.isInteger(endPage) || startPage < 1 || endPage < startPage) {
    return void (els.specificationSectionEditStatus.textContent = "Enter a valid page range.");
  }
  const submit = els.specificationSectionForm.querySelector("button[type='submit']");
  submit.disabled = true;
  els.specificationSectionEditStatus.textContent = "Rebuilding section PDF...";
  try {
    const sourceBytes = await signedStorageBytes(document.path, `The specification "${document.title}"`);
    const [generatedSection] = await createSpecificationSectionPdfs(sourceBytes, document.path, [{ number, title, startPage, endPage }]);
    const updatedSection = { ...generatedSection, manual: true };
    if (oldSection?.path && oldSection.path !== updatedSection.path) {
      await state.supabaseClient.storage.from(SUBMITTAL_FILE_BUCKET).remove([oldSection.path]);
    }
    if (editing.sectionIndex === null) {
      if (!Array.isArray(document.sections)) document.sections = [];
      document.sections.push(updatedSection);
    }
    else document.sections[editing.sectionIndex] = updatedSection;
    document.sections.sort((a, b) => a.startPage - b.startPage || a.number.localeCompare(b.number, undefined, { numeric: true }));
    document.updatedAt = new Date().toISOString();
    queueSharedSave();
    closeSpecificationSectionEditor();
    renderProjectDocuments();
    els.projectDocumentStatus.textContent = `${number} - ${title} ${oldSection ? "updated" : "created"}.`;
  } catch (error) {
    els.specificationSectionEditStatus.textContent = `The section could not be updated: ${error.message}`;
  } finally {
    submit.disabled = !canEditSharedData();
  }
}

async function openProjectDocument(documentId, pageNumber = 1) {
  const document = state.projectDocuments.find((item) => item.id === documentId && !item.deletedAt);
  if (!document) return;
  const section = (document.sections || []).find((item) => String(item.startPage) === String(pageNumber));
  const drawing = (document.drawings || []).find((item) => String(item.pageNumber) === String(pageNumber));
  const filePath = section?.path || drawing?.path || document.path;
  const { data, error } = await state.supabaseClient.storage.from(SUBMITTAL_FILE_BUCKET).createSignedUrl(filePath, 600);
  if (error || !data?.signedUrl) return alert(`The document could not be opened: ${error?.message || "signed link unavailable"}`);
  const pageFragment = section?.path || drawing?.path ? "" : `#page=${Math.max(1, Number(pageNumber) || 1)}`;
  window.open(`${data.signedUrl}${pageFragment}`, "_blank", "noopener");
}

async function removeProjectDocument(documentId) {
  if (!requireSharedEditing()) return;
  const document = state.projectDocuments.find((item) => item.id === documentId && !item.deletedAt);
  if (!document || !confirm(`Remove "${document.title}" from this project?`)) return;
  const paths = [document.path, ...(document.sections || []).map((section) => section.path).filter(Boolean), ...(document.drawings || []).map((drawing) => drawing.path).filter(Boolean)];
  const { error } = await state.supabaseClient.storage.from(SUBMITTAL_FILE_BUCKET).remove(paths);
  if (error) return alert(`The document could not be removed: ${error.message}`);
  document.deletedAt = new Date().toISOString();
  document.updatedAt = document.deletedAt;
  queueSharedSave();
  renderProjectDocuments();
}

function specificationDivisionLabel(sectionNumber) {
  const digits = clean(sectionNumber).replace(/\D/g, "");
  return `Division ${digits.slice(0, 2).padStart(2, "0")}`;
}

function renderSpecificationSections(document) {
  const indexedSections = (document.sections || []).map((section, sectionIndex) => ({ section, sectionIndex }));
  if (!indexedSections.length) return `<p class="empty">No searchable section headings were detected. Open the full PDF to view this specification.</p>`;
  const divisions = new Map();
  indexedSections.forEach((entry) => {
    const division = specificationDivisionLabel(entry.section.number);
    if (!divisions.has(division)) divisions.set(division, []);
    divisions.get(division).push(entry);
  });
  return [...divisions.entries()].sort(([a], [b]) => a.localeCompare(b, undefined, { numeric: true })).map(([division, entries]) => `
    <section class="specification-division">
      <div class="specification-division-heading"><h5>${escapeHtml(division)}</h5><span>${entries.length} section${entries.length === 1 ? "" : "s"}</span></div>
      <div class="specification-section-index">${entries.map(({ section, sectionIndex }) => `<article class="specification-section-card"><button class="specification-section-open" type="button" data-open-project-document="${escapeHtml(document.id)}" data-document-page="${section.startPage}"><strong>${escapeHtml(section.number)}</strong><span>${escapeHtml(section.title)}</span><small>${section.manual ? "User managed · " : ""}${section.path ? "Separate PDF" : "Open at"} · Pages ${section.startPage}-${section.endPage}</small></button><button class="specification-section-edit" type="button" data-edit-project-section="${sectionIndex}" data-project-document="${escapeHtml(document.id)}" ${canEditSharedData() ? "" : "disabled"}>Edit</button></article>`).join("")}</div>
    </section>`).join("");
}

function renderPlanDrawings(document) {
  const drawings = document.drawings || [];
  if (!drawings.length) return `<p class="empty">No individual drawing sheets were created. Open the full PDF to view this plan set.</p>`;
  const disciplines = new Map();
  drawings.forEach((drawing) => {
    const discipline = clean(drawing.discipline) || "Other";
    if (!disciplines.has(discipline)) disciplines.set(discipline, []);
    disciplines.get(discipline).push(drawing);
  });
  return [...disciplines.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([discipline, records]) => `
    <section class="specification-division drawing-discipline">
      <div class="specification-division-heading"><h5>${escapeHtml(discipline)}</h5><span>${records.length} drawing${records.length === 1 ? "" : "s"}</span></div>
      <div class="specification-section-index">${records.sort((a, b) => a.number.localeCompare(b.number, undefined, { numeric: true })).map((drawing) => `<article class="specification-section-card"><button class="specification-section-open" type="button" data-open-project-document="${escapeHtml(document.id)}" data-document-page="${drawing.pageNumber}"><strong>${escapeHtml(drawing.number)}</strong><span>${escapeHtml(drawing.title)}</span><small>Separate PDF · Original page ${drawing.pageNumber}</small></button></article>`).join("")}</div>
    </section>`).join("");
}

function renderProjectDocuments() {
  if (!els.projectDocumentList) return;
  const documents = state.projectDocuments.filter((item) => item.projectId === state.activeProjectId && !item.deletedAt);
  els.projectDocumentCount.textContent = `${documents.length} document${documents.length === 1 ? "" : "s"}`;
  const labels = { plans: "Plans", specifications: "Specifications", other: "Other Project Documents" };
  els.projectDocumentList.innerHTML = ["plans", "specifications", "other"].map((type) => {
    const records = documents.filter((item) => item.type === type);
    return `<section class="panel project-document-group"><div class="section-heading"><h3>${labels[type]}</h3><span>${records.length}</span></div>
      ${records.map((document) => `<article class="project-document-card">
        <div class="project-document-card-header"><div><h4>${escapeHtml(document.title)}</h4><p>${escapeHtml(document.fileName)} · ${escapeHtml(fileSizeLabel(document.size))}</p></div><div class="admin-row-actions"><button class="ghost-button" type="button" data-open-project-document="${escapeHtml(document.id)}">Open Full PDF</button>${type === "plans" ? `<button class="ghost-button" type="button" data-rebuild-plan-document="${escapeHtml(document.id)}" ${canEditSharedData() ? "" : "disabled"}>${(document.drawings || []).length ? "Rebuild Drawing PDFs" : "Create Drawing PDFs"}</button>` : ""}${type === "specifications" ? `<button class="ghost-button" type="button" data-add-project-section="${escapeHtml(document.id)}" ${canEditSharedData() ? "" : "disabled"}>Add Section</button><button class="ghost-button" type="button" data-split-project-document="${escapeHtml(document.id)}" ${canEditSharedData() ? "" : "disabled"}>${(document.sections || []).some((section) => section.path) ? "Rebuild Section PDFs" : "Create Section PDFs"}</button>` : ""}<button class="icon-row-button danger" type="button" data-remove-project-document="${escapeHtml(document.id)}" ${canEditSharedData() ? "" : "disabled"}>×</button></div></div>
        ${type === "plans" ? `<div class="specification-divisions drawing-disciplines">${renderPlanDrawings(document)}</div>` : ""}
        ${type === "specifications" ? `<div class="specification-divisions">${renderSpecificationSections(document)}</div>` : ""}
      </article>`).join("") || `<p class="empty">No ${labels[type].toLowerCase()} uploaded.</p>`}</section>`;
  }).join("");
  els.projectDocumentList.querySelectorAll("[data-open-project-document]").forEach((button) => button.addEventListener("click", () => openProjectDocument(button.dataset.openProjectDocument, button.dataset.documentPage)));
  els.projectDocumentList.querySelectorAll("[data-split-project-document]").forEach((button) => button.addEventListener("click", () => splitExistingSpecificationDocument(button.dataset.splitProjectDocument)));
  els.projectDocumentList.querySelectorAll("[data-rebuild-plan-document]").forEach((button) => button.addEventListener("click", () => rebuildPlanDocument(button.dataset.rebuildPlanDocument)));
  els.projectDocumentList.querySelectorAll("[data-add-project-section]").forEach((button) => button.addEventListener("click", () => openSpecificationSectionCreator(button.dataset.addProjectSection)));
  els.projectDocumentList.querySelectorAll("[data-edit-project-section]").forEach((button) => button.addEventListener("click", () => openSpecificationSectionEditor(button.dataset.projectDocument, button.dataset.editProjectSection)));
  els.projectDocumentList.querySelectorAll("[data-remove-project-document]").forEach((button) => button.addEventListener("click", () => removeProjectDocument(button.dataset.removeProjectDocument)));
  updateSharedEditingControls();
}

async function uploadDocumentTemplate(event) {
  event.preventDefault();
  if (!requireAdminEditing("upload submittal forms")) return;
  const file = els.templateFile.files?.[0];
  if (!file || !file.name.toLowerCase().endsWith(".pdf")) {
    alert("Select a PDF submittal form.");
    return;
  }
  const id = storageRecordId("template");
  const path = `templates/${id}/${safeFileName(file.name.replace(/\.pdf$/i, ""))}.pdf`;
  const button = els.templateUploadForm.querySelector("button[type='submit']");
  button.disabled = true;
  button.textContent = "Uploading...";
  try {
    const { error } = await state.supabaseClient.storage.from(SUBMITTAL_FILE_BUCKET).upload(path, file, {
      contentType: "application/pdf",
      upsert: false,
    });
    if (error) throw error;
    state.documentTemplates.unshift({
      id,
      name: clean(els.templateName.value) || file.name.replace(/\.pdf$/i, ""),
      fileName: file.name,
      path,
      size: file.size,
      createdAt: new Date().toISOString(),
      createdBy: actorLabel(),
    });
    els.templateUploadForm.reset();
    queueSharedSave();
    renderDocuments();
  } catch (error) {
    alert(`The form could not be uploaded: ${error.message}`);
  } finally {
    button.textContent = "Upload Form";
    updateSharedEditingControls();
  }
}

async function removeDocumentTemplate(id) {
  if (!requireAdminEditing("remove submittal forms")) return;
  const template = state.documentTemplates.find((item) => item.id === id);
  if (!template || !confirm(`Remove the form "${template.name}"?`)) return;
  if (state.projects.some((project) => project.submittalTemplateId === id)) {
    alert("This form is assigned to a project. Assign a different form before removing it.");
    return;
  }
  const { error } = await state.supabaseClient.storage.from(SUBMITTAL_FILE_BUCKET).remove([template.path]);
  if (error) {
    alert(`The form could not be removed: ${error.message}`);
    return;
  }
  state.documentTemplates = state.documentTemplates.filter((item) => item.id !== id);
  state.deletedDocumentTemplateIds = [...new Set([...state.deletedDocumentTemplateIds, id])];
  queueSharedSave();
  renderDocuments();
}

function saveProjectTemplateSetup(event) {
  event.preventDefault();
  if (!requireAdminEditing("change project submittal setup")) return;
  const project = selectedDocumentProject();
  if (!project) return;
  project.submittalTemplateId = clean(els.projectTemplate.value);
  project.submittalSettings = {
    ...(project.submittalSettings || {}),
    contractor: clean(els.submittalContractor.value),
    contractorProjectNo: clean(els.submittalContractorProject.value),
    projectLocation: clean(els.submittalProjectLocation.value),
    engineer: clean(els.submittalEngineer.value),
    engineerProjectNo: clean(els.submittalEngineerProject.value),
    engineerAttention: clean(els.submittalEngineerAttention.value),
    engineerAddress: clean(els.submittalEngineerAddress.value),
    numberingMethod: els.submittalNumberingMethod.value === "specification" ? "specification" : "general",
  };
  saveProjects();
  queueSharedSave();
  renderDocuments();
  alert("Project submittal setup saved.");
}

function submittalDisplayDate(value) {
  if (!value) return "";
  const date = new Date(`${value}T12:00:00`);
  return Number.isNaN(date.getTime()) ? clean(value) : date.toLocaleDateString();
}

function specificationParts(value) {
  const text = clean(value);
  const match = text.match(/\b(?:\d{6}(?:\.\d{2})?|\d{5}[A-Z]?)\b/i);
  if (!match) return { number: "", title: text };
  return {
    number: match[0],
    title: clean(text.slice((match.index || 0) + match[0].length).replace(/^[\s\-–—:]+/, "")),
  };
}

function nextSpecificationSubmittalSequence(sectionNumber) {
  const escapedSection = sectionNumber.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const numberPattern = new RegExp(`^${escapedSection}-(\\d{1,3})(?:\\D|$)`);
  const assignedSequences = state.rows
    .filter((row) => specificationParts(row[FIELD.spec]).number === sectionNumber)
    .map((row) => clean(row[FIELD.submittal]).match(numberPattern))
    .filter(Boolean)
    .map((match) => Number(match[1]))
    .filter((sequence) => Number.isInteger(sequence) && sequence > 0);
  return (assignedSequences.length ? Math.max(...assignedSequences) : 0) + 1;
}

function nextSubmittalNumber(project, specificationText = "", method = project?.submittalSettings?.numberingMethod) {
  const projectSubmittals = state.submittals.filter((item) => item.projectId === project?.id);
  if (method === "specification") {
    const sectionNumber = specificationParts(specificationText).number;
    if (!sectionNumber) return "";
    const sequence = nextSpecificationSubmittalSequence(sectionNumber);
    return `${sectionNumber}-${String(sequence).padStart(3, "0")}`;
  }
  const highestSequence = projectSubmittals.reduce((highest, item) => {
    const number = clean(item.number);
    return /^\d+$/.test(number) ? Math.max(highest, Number(number)) : highest;
  }, 0);
  return String(Math.max(highestSequence, projectSubmittals.length) + 1).padStart(3, "0");
}

function updateAutomaticSubmittalNumber() {
  const project = activeProject();
  const method = els.submittalDialogNumberingMethod.value;
  const usesSpecification = method === "specification";
  const sectionNumber = specificationParts(els.submittalSpec.value).number;
  els.submittalSpec.setCustomValidity(usesSpecification && !sectionNumber
    ? "Enter a five-digit specification section or a six-digit section followed by a decimal and two digits."
    : "");
  els.submittalNumber.value = nextSubmittalNumber(project, els.submittalSpec.value, method);
}

function submittalPackageFileName() {
  const number = clean(els.submittalNumber.value) || "Unnumbered";
  const parts = specificationParts(els.submittalSpec.value);
  const description = clean(els.submittalDescription.value || parts.title || "Submittal");
  const safeDescription = description
    .replace(/[\\/:*?"<>|]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 120);
  return `${number} ${safeDescription || "Submittal"} (Submitted).pdf`;
}

function submittalFormNumberParts() {
  const fullNumber = clean(els.submittalNumber.value);
  const sectionNumber = specificationParts(els.submittalSpec.value).number;
  const sequenceMatch = fullNumber.match(/-(\d+)$/);
  return {
    fullNumber,
    sectionNumber: sectionNumber || clean(els.submittalSpec.value),
    sequenceNumber: sequenceMatch ? sequenceMatch[1] : fullNumber,
  };
}

async function refreshSharedSubmittals(required = false) {
  if (!state.supabaseClient) return;
  const { data, error } = await state.supabaseClient
    .from("equipment_material_app_state")
    .select("data")
    .eq("id", "main")
    .maybeSingle();
  if (error) {
    if (required) throw new Error(`The shared submittal sequence could not be verified: ${error.message}`);
    return;
  }
  const remoteSubmittals = Array.isArray(data?.data?.submittals) ? data.data.submittals : [];
  state.submittals = mergeRecordsById(state.submittals, remoteSubmittals)
    .sort((a, b) => clean(b.createdAt).localeCompare(clean(a.createdAt)));
}

function initialSubmittalAttachments(rows) {
  const seenPaths = new Set();
  return rows.flatMap((row) => submittalFiles(row[FIELD.submittalFiles]))
    .filter((file) => clean(file.name).toLowerCase().endsWith(".pdf") && clean(file.path))
    .filter((file) => {
      if (seenPaths.has(file.path)) return false;
      seenPaths.add(file.path);
      return true;
    })
    .map((file) => ({
      id: storageRecordId("attachment"),
      name: clean(file.name) || "Product data.pdf",
      size: Number(file.size) || 0,
      source: "storage",
      path: file.path,
    }));
}

function renderSubmittalAttachments() {
  if (!els.submittalAttachmentList) return;
  const attachments = state.submittalDraft.attachments || [];
  els.submittalAttachmentCount.textContent = `${attachments.length} file${attachments.length === 1 ? "" : "s"}`;
  els.submittalAttachmentList.innerHTML = attachments.map((attachment, index) => `
    <div class="submittal-attachment-row">
      <span class="attachment-order">${index + 1}</span>
      <div class="attachment-name"><strong>${escapeHtml(attachment.name)}</strong><small>${escapeHtml(fileSizeLabel(attachment.size))}${attachment.source === "storage" ? " · Material log attachment" : " · Newly selected"}</small></div>
      <div class="attachment-actions">
        <button class="icon-row-button" type="button" data-move-submittal-attachment="${escapeHtml(attachment.id)}" data-direction="up" aria-label="Move ${escapeHtml(attachment.name)} up" title="Move up" ${index === 0 ? "disabled" : ""}>↑</button>
        <button class="icon-row-button" type="button" data-move-submittal-attachment="${escapeHtml(attachment.id)}" data-direction="down" aria-label="Move ${escapeHtml(attachment.name)} down" title="Move down" ${index === attachments.length - 1 ? "disabled" : ""}>↓</button>
        <button class="icon-row-button danger" type="button" data-remove-submittal-attachment="${escapeHtml(attachment.id)}" aria-label="Remove ${escapeHtml(attachment.name)}" title="Remove">×</button>
      </div>
    </div>
  `).join("") || `<p class="empty">No product data PDFs are attached yet.</p>`;
}

function addSubmittalAttachments(files) {
  const pdfFiles = [...files].filter((file) => file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf"));
  pdfFiles.forEach((file) => {
    state.submittalDraft.attachments.push({
      id: storageRecordId("attachment"),
      name: file.name,
      size: file.size,
      source: "local",
      file,
    });
  });
  els.submittalProductFiles.value = "";
  renderSubmittalAttachments();
}

function moveSubmittalAttachment(id, direction) {
  const attachments = state.submittalDraft.attachments;
  const index = attachments.findIndex((attachment) => attachment.id === id);
  const nextIndex = index + (direction === "up" ? -1 : 1);
  if (index < 0 || nextIndex < 0 || nextIndex >= attachments.length) return;
  [attachments[index], attachments[nextIndex]] = [attachments[nextIndex], attachments[index]];
  renderSubmittalAttachments();
}

function removeSubmittalAttachment(id) {
  state.submittalDraft.attachments = state.submittalDraft.attachments.filter((attachment) => attachment.id !== id);
  renderSubmittalAttachments();
}

async function openCreateSubmittal() {
  if (!requireSharedEditing()) return;
  const rows = selectedBulkRows();
  const project = activeProject();
  const template = state.documentTemplates.find((item) => item.id === project?.submittalTemplateId);
  if (!rows.length) return alert("Select at least one material log item first.");
  if (!template) return alert("An Admin must assign a submittal form to this project in Documents first.");
  await refreshSharedSubmittals(false);
  state.submittalDraft = { rowKeys: rows.map(rowKey), attachments: initialSubmittalAttachments(rows), recordId: "" };
  const specs = uniqueSorted(rows.map((row) => clean(row[FIELD.spec])).filter(Boolean));
  const providers = uniqueSorted(rows.map((row) => clean(row[FIELD.provider])).filter(Boolean));
  els.submittalDialogSummary.textContent = `${project.name} · ${rows.length} selected item${rows.length === 1 ? "" : "s"}`;
  els.submittalSelectedItems.innerHTML = rows.map((row) => `<div><strong>${escapeHtml(clean(row[FIELD.item]) || "Untitled item")}</strong><span>${escapeHtml(clean(row[FIELD.tag]))}</span></div>`).join("");
  els.submittalTemplateName.value = template.name;
  els.submittalSpec.value = specs.join(", ");
  const isKeeneProject = /KEENE|MARTEL/.test(normalizeKey(project.name));
  els.submittalDialogNumberingMethod.value = isKeeneProject && specificationParts(els.submittalSpec.value).number
    ? "specification"
    : (project.submittalSettings?.numberingMethod || "general");
  els.submittalNumber.value = nextSubmittalNumber(project, els.submittalSpec.value, els.submittalDialogNumberingMethod.value);
  updateAutomaticSubmittalNumber();
  els.submittalRevision.value = "0";
  els.submittalProvider.value = providers.join(", ");
  els.submittalManufacturer.value = providers.join(", ");
  els.submittalDescription.value = rows.map((row) => clean(row[FIELD.item])).filter(Boolean).join("; ");
  els.submittalIntendedUse.value = uniqueSorted(rows.map((row) => clean(row[FIELD.area])).filter(Boolean)).join(", ");
  els.submittalDeviationType.value = "none";
  els.submittalDeviations.value = "";
  els.submittalContractorBy.value = clean(state.userInitials).toUpperCase();
  els.submittalSubmitterTitle.value = "";
  els.submittalContractorDate.value = new Date().toISOString().slice(0, 10);
  els.submittalManufacturerBy.value = "";
  els.submittalManufacturerDate.value = "";
  els.submittalProductFiles.value = "";
  renderSubmittalAttachments();
  const distributionList = project.submittalSettings?.distributionList || [];
  els.submittalRecipients.value = distributionList.filter((contact) => contact.recipientType !== "cc").map((contact) => contact.email).filter(Boolean).join(", ");
  els.submittalCc.value = distributionList.filter((contact) => contact.recipientType === "cc").map((contact) => contact.email).filter(Boolean).join(", ");
  els.submittalEmailSubject.value = `${project.name} - Submittal ${els.submittalNumber.value}`;
  els.submittalEmailBody.value = `Please find attached Submittal ${els.submittalNumber.value} for ${project.name}.`;
  els.submittalStatusMessage.textContent = "";
  [els.submittalDownload, els.submittalPrepareEmail, els.submittalMarkSent].forEach((button) => { button.hidden = true; });
  els.submittalDialog.showModal();
}

function closeSubmittalDialog() {
  els.submittalDialog.close();
}

async function signedStorageBytes(path, label = "PDF") {
  const { data, error } = await state.supabaseClient.storage.from(SUBMITTAL_FILE_BUCKET).createSignedUrl(path, 300);
  if (error || !data?.signedUrl) {
    const detail = clean(error?.message);
    throw new Error(`${label} could not be found in shared storage${detail ? ` (${detail})` : ""}.`);
  }
  const response = await fetch(data.signedUrl);
  if (!response.ok) throw new Error(`${label} could not be loaded (${response.status}).`);
  return response.arrayBuffer();
}

function setPdfText(form, name, value, fontSize = null) {
  try {
    const field = form.getTextField(name);
    if (Number.isFinite(fontSize)) field.setFontSize(fontSize);
    field.setText(clean(value));
  } catch { /* Template may omit this optional field. */ }
}

function setPdfCheck(form, name, checked) {
  try {
    const field = form.getCheckBox(name);
    if (checked) field.check(); else field.uncheck();
  } catch { /* Template may omit this optional field. */ }
}

async function buildSubmittalPackage() {
  if (!window.PDFLib) throw new Error("The PDF tools did not load. Refresh and try again.");
  const project = activeProject();
  const template = state.documentTemplates.find((item) => item.id === project?.submittalTemplateId);
  if (!template) throw new Error("No submittal form is assigned to this project.");
  let templateBytes;
  try {
    templateBytes = await signedStorageBytes(template.path, `The assigned form "${template.name}"`);
  } catch (error) {
    throw new Error(`${error.message} An Admin should upload the form again in Documents and reassign it to this project.`);
  }
  const pdf = await PDFLib.PDFDocument.load(templateBytes);
  const form = pdf.getForm();
  const settings = project.submittalSettings || {};
  const formNumber = submittalFormNumberParts();
  setPdfText(form, "PROJECT", project.name);
  setPdfText(form, "CONTRACTORS PROJ NO", settings.contractorProjectNo);
  setPdfText(form, "CONTRACTOR", settings.contractor);
  setPdfText(form, "ENGINEERS PROJ NO", settings.engineerProjectNo);
  setPdfText(form, "ENGINEER", settings.engineer);
  setPdfText(form, "SPECIFICATION SECTION", formNumber.sectionNumber);
  setPdfText(form, "SEQUENTIAL NUMBER", formNumber.sequenceNumber);
  setPdfText(form, "DESCRIPTION", els.submittalDescription.value);
  setPdfText(form, "MANUFACTURER", els.submittalManufacturer.value);
  const deviations = clean(els.submittalDeviations.value).split(/\n+/).filter(Boolean);
  [1, 2, 3, 4].forEach((number, index) => setPdfText(form, `A COMPLETE LIST OF DEVIATIONS AS FOLLOWS a ${number}`, deviations[index] || ""));
  setPdfText(form, "By", els.submittalContractorBy.value);
  setPdfText(form, "Date", submittalDisplayDate(els.submittalContractorDate.value));
  setPdfText(form, "By_2", els.submittalManufacturerBy.value);
  setPdfText(form, "Date_2", submittalDisplayDate(els.submittalManufacturerDate.value));
  setPdfCheck(form, "No Deviations", els.submittalDeviationType.value === "none");
  setPdfCheck(form, "Deviation List", els.submittalDeviationType.value === "list");

  const skippedFiles = [];
  for (const attachment of state.submittalDraft.attachments) {
    try {
      const bytes = attachment.source === "storage"
        ? await signedStorageBytes(attachment.path, `Product data file "${attachment.name}"`)
        : await attachment.file.arrayBuffer();
      const source = await PDFLib.PDFDocument.load(bytes);
      const pages = await pdf.copyPages(source, source.getPageIndices());
      pages.forEach((page) => pdf.addPage(page));
    } catch {
      skippedFiles.push(clean(attachment.name) || "Unnamed product data file");
    }
  }
  setPdfText(form, "Page", "1");
  setPdfText(form, "of", String(pdf.getPageCount()));

  // Northeast Earth contractor form. Its source PDF uses several generic and
  // duplicated field names, so these mappings intentionally follow page position.
  setPdfText(form, "ENGINEER’S PROJECT #", settings.contractorProjectNo);
  setPdfText(form, "ENGINEER’S PROJECT # (1)", settings.engineerProjectNo);
  setPdfText(form, "Text3", project.name);
  setPdfText(form, "PROJECT LOCATION", settings.projectLocation);
  setPdfText(form, "REVISION #", els.submittalSpec.value);
  setPdfText(form, "REVISION # (1)", formNumber.fullNumber);
  setPdfText(form, "Text20", els.submittalRevision.value);
  setPdfText(form, "PRODUCT NAME / DESCRIPTION", els.submittalDescription.value);
  setPdfText(form, "REVISION # (3)", els.submittalProvider.value);
  setPdfText(form, "REVISION # (4)", els.submittalManufacturer.value);
  setPdfText(form, "Text12", els.submittalIntendedUse.value, 10);
  setPdfText(form, "DEVIATIONS & CLARIFICATIONS", els.submittalDeviationType.value === "none" ? "None" : els.submittalDeviations.value, 10);
  setPdfText(form, "Text14", els.submittalContractorBy.value);
  setPdfText(form, "Text15", settings.engineer);
  setPdfText(form, "Text16", settings.engineerAttention);
  setPdfText(form, "Text17", settings.engineerAddress);
  setPdfText(form, "Text18", els.submittalContractorBy.value);
  setPdfText(form, "Text19", els.submittalSubmitterTitle.value);
  setPdfText(form, "DATE", submittalDisplayDate(els.submittalContractorDate.value));
  return { bytes: await pdf.save(), skippedFiles };
}

async function generateSubmittal(event) {
  event.preventDefault();
  if (!requireSharedEditing()) return;
  try {
    await refreshSharedSubmittals(true);
    updateAutomaticSubmittalNumber();
  } catch (error) {
    els.submittalStatusMessage.textContent = error.message;
    return;
  }
  if (!els.submittalForm.reportValidity()) return;
  const submit = els.submittalForm.querySelector("button[type='submit']");
  submit.disabled = true;
  els.submittalStatusMessage.textContent = "Generating and saving the submittal package...";
  try {
    const { bytes, skippedFiles } = await buildSubmittalPackage();
    const id = storageRecordId("submittal");
    const fileName = submittalPackageFileName();
    const path = `packages/${activeProject().id}/${id}/${fileName}`;
    const { error } = await state.supabaseClient.storage.from(SUBMITTAL_FILE_BUCKET).upload(path, new Blob([bytes], { type: "application/pdf" }), {
      contentType: "application/pdf",
      upsert: false,
    });
    if (error) throw error;
    const record = {
      id,
      projectId: state.activeProjectId,
      rowKeys: [...state.submittalDraft.rowKeys],
      number: clean(els.submittalNumber.value),
      numberingMethod: els.submittalDialogNumberingMethod.value,
      revision: clean(els.submittalRevision.value),
      specificationSection: clean(els.submittalSpec.value),
      specificationNumber: specificationParts(els.submittalSpec.value).number,
      provider: clean(els.submittalProvider.value),
      manufacturer: clean(els.submittalManufacturer.value),
      description: clean(els.submittalDescription.value),
      templateId: activeProject().submittalTemplateId,
      fileName,
      path,
      recipients: clean(els.submittalRecipients.value),
      cc: clean(els.submittalCc.value),
      emailSubject: clean(els.submittalEmailSubject.value),
      emailBody: clean(els.submittalEmailBody.value),
      attachments: state.submittalDraft.attachments.map((attachment, index) => ({
        name: attachment.name,
        size: attachment.size,
        source: attachment.source,
        path: attachment.path || "",
        order: index + 1,
      })),
      status: "Draft",
      createdAt: new Date().toISOString(),
      createdBy: actorLabel(),
    };
    state.submittals.unshift(record);
    state.submittalDraft.recordId = id;
    queueSharedSave();
    els.submittalStatusMessage.textContent = skippedFiles.length
      ? `Package saved. ${skippedFiles.length} unavailable older attachment${skippedFiles.length === 1 ? " was" : "s were"} skipped: ${skippedFiles.join(", ")}.`
      : "Package saved. Download it, prepare the email, then mark it sent after delivery.";
    [els.submittalDownload, els.submittalPrepareEmail, els.submittalMarkSent].forEach((button) => { button.hidden = false; });
    renderDocuments();
  } catch (error) {
    els.submittalStatusMessage.textContent = `The package could not be created: ${error.message}`;
  } finally {
    submit.disabled = false;
  }
}

function activeDraftSubmittal() {
  return state.submittals.find((item) => item.id === state.submittalDraft.recordId);
}

function downloadSubmittalRecord(record = activeDraftSubmittal()) {
  if (record) openSubmittalFile(record);
}

function prepareSubmittalEmail() {
  const record = activeDraftSubmittal();
  if (!record) return;
  downloadSubmittalRecord(record);
  const url = `mailto:${encodeURIComponent(record.recipients)}?cc=${encodeURIComponent(record.cc)}&subject=${encodeURIComponent(record.emailSubject)}&body=${encodeURIComponent(`${record.emailBody}\n\nThe submittal package has been downloaded. Please attach ${record.fileName} to this message.`)}`;
  window.location.href = url;
  els.submittalStatusMessage.textContent = "Your email draft was opened and the package was downloaded. Attach the PDF, send it, then select Mark Sent.";
}

function markSubmittalSent() {
  if (!requireSharedEditing()) return;
  const record = activeDraftSubmittal();
  if (!record || !confirm("Confirm that this submittal was sent to the listed recipients?")) return;
  record.status = "Sent";
  record.sentAt = new Date().toISOString();
  record.updatedAt = record.sentAt;
  record.sentBy = actorLabel();
  record.rowKeys.forEach((key) => {
    const row = state.rows.find((item) => rowKey(item) === key);
    if (!row) return;
    saveCellEdit(row, FIELD.submittal, record.number);
    saveCellEdit(row, FIELD.dateSubmitted, excelSerialFromDate(record.sentAt.slice(0, 10)));
    saveCellEdit(row, FIELD.status, "Submitted");
    const files = submittalFiles(row[FIELD.submittalFiles]);
    if (!files.some((file) => file.path === record.path)) {
      saveCellEdit(row, FIELD.submittalFiles, [...files, { name: record.fileName, path: record.path, size: 0, uploadedAt: record.sentAt, uploadedBy: record.sentBy }]);
    }
  });
  if (!state.adminLists.statuses.some((value) => normalizeKey(value) === "SUBMITTED")) {
    state.adminLists.statuses.push("Submitted");
  }
  queueSharedSave();
  els.submittalStatusMessage.textContent = `Sent ${new Date(record.sentAt).toLocaleString()} and logged to ${record.rowKeys.length} material item(s).`;
  els.submittalMarkSent.hidden = true;
  state.filtered = state.rows.filter(matchesFilters);
  render();
}

function resetDistributionContactForm() {
  state.editingDistributionContactId = "";
  els.distributionContactForm.reset();
  els.distributionContactTeam.value = "Engineering";
  els.distributionContactRecipientType.value = "to";
  els.distributionContactSubmit.textContent = "Add Contact";
  els.distributionContactCancel.hidden = true;
}

function saveDistributionContact(event) {
  event.preventDefault();
  if (!requireAdminEditing("manage the submittal distribution list")) return;
  if (!els.distributionContactForm.reportValidity()) return;
  const project = selectedDocumentProject();
  if (!project) return;
  const contacts = [...(project.submittalSettings?.distributionList || [])];
  const contact = {
    id: state.editingDistributionContactId || storageRecordId("contact"),
    name: clean(els.distributionContactName.value),
    team: clean(els.distributionContactTeam.value) || "Other",
    company: clean(els.distributionContactCompany.value),
    email: clean(els.distributionContactEmail.value),
    phone: clean(els.distributionContactPhone.value),
    recipientType: els.distributionContactRecipientType.value === "cc" ? "cc" : "to",
  };
  if (contacts.some((item) => item.id !== contact.id && normalizeKey(item.email) === normalizeKey(contact.email))) {
    alert("That email address is already in this project's distribution list.");
    return;
  }
  const existingIndex = contacts.findIndex((item) => item.id === contact.id);
  if (existingIndex >= 0) contacts[existingIndex] = contact; else contacts.push(contact);
  project.submittalSettings = { ...(project.submittalSettings || {}), distributionList: contacts };
  saveProjects();
  resetDistributionContactForm();
  renderDocuments();
}

function editDistributionContact(contactId) {
  const contact = selectedDocumentProject()?.submittalSettings?.distributionList?.find((item) => item.id === contactId);
  if (!contact) return;
  state.editingDistributionContactId = contact.id;
  els.distributionContactName.value = contact.name;
  els.distributionContactTeam.value = contact.team;
  els.distributionContactCompany.value = contact.company;
  els.distributionContactEmail.value = contact.email;
  els.distributionContactPhone.value = contact.phone;
  els.distributionContactRecipientType.value = contact.recipientType;
  els.distributionContactSubmit.textContent = "Save Contact";
  els.distributionContactCancel.hidden = false;
  els.distributionContactName.focus();
}

function removeDistributionContact(contactId) {
  if (!requireAdminEditing("manage the submittal distribution list")) return;
  const project = selectedDocumentProject();
  const contact = project?.submittalSettings?.distributionList?.find((item) => item.id === contactId);
  if (!project || !contact || !confirm(`Remove ${contact.name} from this project's submittal distribution list?`)) return;
  project.submittalSettings.distributionList = project.submittalSettings.distributionList.filter((item) => item.id !== contactId);
  saveProjects();
  if (state.editingDistributionContactId === contactId) resetDistributionContactForm();
  renderDocuments();
}

function renderDistributionContacts() {
  const contacts = selectedDocumentProject()?.submittalSettings?.distributionList || [];
  els.distributionContactCount.textContent = `${contacts.length} contact${contacts.length === 1 ? "" : "s"}`;
  els.distributionContactList.innerHTML = contacts.map((contact) => `
    <article class="distribution-contact-row">
      <div><strong>${escapeHtml(contact.name)}</strong><span>${escapeHtml([contact.team, contact.company].filter(Boolean).join(" · "))}</span></div>
      <div><a href="mailto:${escapeHtml(contact.email)}">${escapeHtml(contact.email)}</a><a href="tel:${escapeHtml(contact.phone)}">${escapeHtml(contact.phone)}</a></div>
      <span class="distribution-recipient-badge">${contact.recipientType === "cc" ? "CC" : "TO"}</span>
      <div class="admin-row-actions"><button class="ghost-button" type="button" data-edit-distribution-contact="${escapeHtml(contact.id)}">Edit</button><button class="icon-row-button danger" type="button" data-remove-distribution-contact="${escapeHtml(contact.id)}" aria-label="Remove ${escapeHtml(contact.name)}">×</button></div>
    </article>
  `).join("") || `<p class="empty">No contacts have been added for this project.</p>`;
  els.distributionContactList.querySelectorAll("[data-edit-distribution-contact]").forEach((button) => button.addEventListener("click", () => editDistributionContact(button.dataset.editDistributionContact)));
  els.distributionContactList.querySelectorAll("[data-remove-distribution-contact]").forEach((button) => button.addEventListener("click", () => removeDistributionContact(button.dataset.removeDistributionContact)));
}

function renderDocuments() {
  if (!els.templateList) return;
  const selectedProjectId = state.activeProjectId;
  els.documentProject.innerHTML = `<option value="${escapeHtml(selectedProjectId)}">${escapeHtml(activeProject().name)}</option>`;
  els.documentProject.value = selectedProjectId;
  els.documentProject.disabled = true;
  els.projectTemplate.innerHTML = `<option value="">No form assigned</option>${state.documentTemplates.map((template) => `<option value="${escapeHtml(template.id)}">${escapeHtml(template.name)}</option>`).join("")}`;
  fillProjectTemplateForm();
  renderDistributionContacts();
  els.templateCount.textContent = `${state.documentTemplates.length} form${state.documentTemplates.length === 1 ? "" : "s"}`;
  els.templateList.innerHTML = state.documentTemplates.map((template) => `<div class="admin-list-row"><div><strong>${escapeHtml(template.name)}</strong><small>${escapeHtml(template.fileName)} · ${escapeHtml(fileSizeLabel(template.size))}</small></div><div class="admin-row-actions"><button class="ghost-button" type="button" data-open-template="${escapeHtml(template.id)}">Open</button><button class="icon-row-button danger" type="button" data-remove-template="${escapeHtml(template.id)}" aria-label="Remove ${escapeHtml(template.name)}">×</button></div></div>`).join("") || `<p class="empty">No submittal forms uploaded yet.</p>`;
  const project = selectedDocumentProject();
  const records = state.submittals.filter((item) => item.projectId === project?.id);
  els.submittalLogCount.textContent = `${records.length} submittal${records.length === 1 ? "" : "s"}`;
  els.submittalLogHead.innerHTML = `<tr><th>Submittal #</th><th>Description</th><th>Specification</th><th>Status</th><th>Created</th><th>Sent</th><th>Recipients</th><th>Package</th></tr>`;
  els.submittalLogBody.innerHTML = records.map((record) => `<tr><td>${escapeHtml(record.number)}</td><td>${escapeHtml(record.description)}</td><td>${escapeHtml(record.specificationSection)}</td><td>${escapeHtml(record.status)}</td><td>${escapeHtml(record.createdAt ? new Date(record.createdAt).toLocaleDateString() : "")}</td><td>${escapeHtml(record.sentAt ? new Date(record.sentAt).toLocaleString() : "")}</td><td>${escapeHtml(record.recipients)}</td><td><button class="ghost-button" type="button" data-open-submittal="${escapeHtml(record.id)}">Open PDF</button></td></tr>`).join("") || `<tr><td colspan="8" class="empty">No submittals have been created for this project.</td></tr>`;
  els.templateList.querySelectorAll("[data-open-template]").forEach((button) => button.addEventListener("click", () => openSubmittalFile(state.documentTemplates.find((item) => item.id === button.dataset.openTemplate))));
  els.templateList.querySelectorAll("[data-remove-template]").forEach((button) => button.addEventListener("click", () => removeDocumentTemplate(button.dataset.removeTemplate)));
  els.submittalLogBody.querySelectorAll("[data-open-submittal]").forEach((button) => button.addEventListener("click", () => downloadSubmittalRecord(state.submittals.find((item) => item.id === button.dataset.openSubmittal))));
  updateSharedEditingControls();
}

function render() {
  renderProjectHub();
  renderDashboard();
  renderLog();
  renderProcurement();
  renderProviderReport();
  renderPurchasing();
  renderTakeoff();
  renderDevelopmentNotes();
  renderHelpGuide();
  renderAdmin();
  renderDocuments();
  renderProjectDocuments();
  renderSpecificationTocReview();
  renderAlerts();
  updateSharedEditingControls();
}

function renderView(view) {
  if (!state.data) return;
  if (view === "dashboard") renderDashboard();
  if (view === "log") renderLog();
  if (view === "procurement") renderProcurement();
  if (view === "purchasing") renderPurchasing();
  if (view === "reports") renderProviderReport();
  if (view === "takeoff") renderTakeoff();
  if (view === "import") renderSpecificationTocReview();
  if (view === "help") renderHelpGuide();
  if (view === "development") renderDevelopmentNotes();
  if (view === "documents") renderProjectDocuments();
  if (view === "admin") {
    renderAdmin();
    renderDocuments();
  }
  updateSharedEditingControls();
}

function setSidebarHidden(hidden) {
  els.appShell.classList.toggle("is-sidebar-hidden", hidden);
  els.sidebarToggle.textContent = hidden ? "Show Menu" : "Hide Menu";
  els.sidebarToggle.setAttribute("aria-expanded", String(!hidden));
  localStorage.setItem(SIDEBAR_PREF_KEY, hidden ? "true" : "false");
  requestAnimationFrame(syncTopScrollbarWidth);
}

function setAdminSection(section) {
  if (!VALID_ADMIN_SECTIONS.has(section)) section = "projects";
  document.querySelectorAll("[data-admin-section]").forEach((button) => {
    const isActive = button.dataset.adminSection === section;
    button.classList.toggle("is-active", isActive);
    button.setAttribute("aria-selected", String(isActive));
  });
  document.querySelectorAll("[data-admin-pane]").forEach((pane) => {
    const isActive = pane.dataset.adminPane === section;
    pane.classList.toggle("is-active", isActive);
    pane.hidden = !isActive;
  });
  localStorage.setItem(ADMIN_SECTION_PREF_KEY, section);
}

function setView(view) {
  if (!VALID_VIEWS.has(view)) view = "dashboard";
  state.activeView = view;
  localStorage.setItem("equipmentMaterialActiveView", view);
  if (location.hash !== `#${view}`) {
    history.replaceState(null, "", `#${view}`);
  }
  document.querySelectorAll(".nav-tab").forEach((button) => {
    button.classList.toggle("is-active", button.dataset.view === view);
  });
  document.querySelectorAll(".view").forEach((section) => {
    section.classList.toggle("is-active", section.id === `${view}View`);
  });
  els.viewTitle.textContent = {
    dashboard: "Dashboard",
    log: "Material Log",
    procurement: "Procurement",
    purchasing: "Purchasing",
    reports: "Reports",
    documents: "Documents",
    takeoff: "Takeoff Import",
    import: "Import Log",
    help: "User Guide & FAQ",
    development: "Development Notes",
    admin: "Admin",
  }[view];
  const showColumnControls = view === "log";
  document.querySelector(".column-controls").style.display = showColumnControls ? "flex" : "none";
  if (els.bulkEditPanel && view !== "log") {
    els.bulkEditPanel.hidden = true;
    els.bulkEditToggle?.setAttribute("aria-expanded", "false");
  }
  if (els.tableScrollTop) {
    els.tableScrollTop.style.display = showColumnControls ? "block" : "none";
  }
  document.querySelector(".filters").style.display = ["admin", "help", "development", "purchasing", "reports", "documents", "takeoff", "import"].includes(view) ? "none" : "grid";
  if (!showColumnControls) {
    closeColumnsDialog();
  }
  renderView(view);
}

async function init() {
  const recoveryLink = takeRecoveryLink();
  initializeSupabase();
  bindAuthentication();
  if (recoveryLink) return startPasswordRecovery(recoveryLink);
  if (!await initializeAuthenticatedUser()) return;
  setSidebarHidden(localStorage.getItem(SIDEBAR_PREF_KEY) === "true");
  state.data = await fetch(DATA_URL).then((response) => response.json());
  state.baseRows = state.data.sheets[0].rows.map((row) => ({ ...row }));
  loadProjects();
  const didMigrate = await maybeMigrateLocalStorageToSupabase();
  const sharedStateLoaded = await loadSharedState();
  if (!sharedStateLoaded) throw new Error("The app could not load the shared database. Your existing Supabase data was not changed. Refresh to try again.");
  await withTimeout(loadUserRoles(), 15000, "The user access list timed out.");
  state.activeProjectId = localStorage.getItem(ACTIVE_PROJECT_PREF_KEY) || state.projects[0].id;
  if (!state.projects.some((project) => project.id === state.activeProjectId)) {
    state.activeProjectId = state.projects[0].id;
  }
  state.deletedRowKeys = new Set(state.deletedRowsByProject[state.activeProjectId] || []);
  state.rows = loadRowsForProject(activeProject());
  state.rows = state.rows.filter((row) => !state.deletedRowKeys.has(rowKey(row)));
  if (activeProject()?.baseline && !localStorage.getItem(projectRowsKey())) {
    loadAddedItems();
    loadSavedEdits();
    loadDeletedItems();
    applySavedRowOrder();
    saveCurrentProjectRows();
  }
  syncMaterialPoNumbers();
  loadAdminLists();
  loadDevelopmentNotes();
  state.userInitials = clean(localStorage.getItem(INITIALS_PREF_KEY)).toUpperCase();
  loadSavedViews();
  const savedColorCodingMode = clean(localStorage.getItem(COLOR_CODING_PREF_KEY));
  state.colorCodingMode = ["submittals", "release", "delivery"].includes(savedColorCodingMode) ? savedColorCodingMode : "none";
  els.colorCodingSelect.value = state.colorCodingMode;
  state.filtered = state.rows;
  const requestedView = location.hash.slice(1) || localStorage.getItem("equipmentMaterialActiveView") || "dashboard";
  const initialView = requestedView;
  const initialAdminSection = localStorage.getItem(ADMIN_SECTION_PREF_KEY) || "projects";
  try {
    const savedHiddenColumns = JSON.parse(localStorage.getItem(COLUMN_PREF_KEY) || "[]");
    state.hiddenColumns = new Set(savedHiddenColumns.filter((header) => allTableHeaders().includes(header)));
  } catch {
    state.hiddenColumns = new Set();
  }
  try {
    const savedOrder = JSON.parse(localStorage.getItem(COLUMN_ORDER_PREF_KEY) || "[]");
    state.columnOrder = Array.isArray(savedOrder) ? savedOrder.filter((header) => logHeaders().includes(header)) : [];
  } catch {
    state.columnOrder = [];
  }
  try {
    const savedWidths = JSON.parse(localStorage.getItem(COLUMN_WIDTH_PREF_KEY) || "{}");
    state.columnWidths = Object.fromEntries(
      Object.entries(savedWidths)
        .filter(([header, width]) => logHeaders().includes(header) && Number.isFinite(Number(width)))
        .map(([header, width]) => [header, Math.min(Math.max(Number(width), MIN_COLUMN_WIDTH), MAX_COLUMN_WIDTH)]),
    );
  } catch {
    state.columnWidths = {};
  }
  try {
    const savedColumnFilters = JSON.parse(localStorage.getItem(LOG_FILTER_PREF_KEY) || "{}");
    state.logColumnFilters = Object.fromEntries(
      Object.entries(savedColumnFilters).filter(([header]) => logHeaders().includes(header)),
    );
  } catch {
    state.logColumnFilters = {};
  }
  try {
    const savedSort = JSON.parse(localStorage.getItem(LOG_SORT_PREF_KEY) || "{}");
    if (logHeaders().includes(savedSort.column) && ["asc", "desc"].includes(savedSort.direction)) {
      state.logSort = savedSort;
    }
  } catch {
    state.logSort = { column: null, direction: "asc" };
  }
  const savedPageSize = Number(localStorage.getItem(LOG_PAGE_SIZE_PREF_KEY));
  if ([50, 100, 200].includes(savedPageSize)) state.logPageSize = savedPageSize;

  populateGlobalFilters();
  populateProjectSelect();

  let searchFilterTimer = null;
  els.search.addEventListener("input", () => {
    clearTimeout(searchFilterTimer);
    searchFilterTimer = setTimeout(applyFilters, 120);
  });
  [els.status, els.area, els.provider, els.timing].forEach((control) => {
    control.addEventListener("change", applyFilters);
  });

  const changeLogPage = (page) => {
    state.logPage = page;
    renderLog();
    if (els.tableShell) els.tableShell.scrollTop = 0;
  };
  els.logPreviousPage.addEventListener("click", () => changeLogPage(state.logPage - 1));
  els.logNextPage.addEventListener("click", () => changeLogPage(state.logPage + 1));
  els.logPageSize.addEventListener("change", () => {
    state.logPageSize = Number(els.logPageSize.value) || 50;
    state.logPage = 1;
    localStorage.setItem(LOG_PAGE_SIZE_PREF_KEY, String(state.logPageSize));
    renderLog();
  });

  els.reset.addEventListener("click", () => {
    els.search.value = "";
    els.status.value = "all";
    els.area.value = "all";
    els.provider.value = "all";
    els.timing.value = "all";
    state.logColumnFilters = {};
    state.logSort = { column: null, direction: "asc" };
    saveLogControls();
    applyFilters();
  });

  els.sidebarToggle.addEventListener("click", () => {
    setSidebarHidden(!els.appShell.classList.contains("is-sidebar-hidden"));
  });

  els.printHelp.addEventListener("click", printHelpGuide);

  els.columnToggle.addEventListener("click", () => {
    renderColumnMenu();
    keepColumnMenuOpen();
  });
  els.colorCodingSelect.addEventListener("change", () => {
    state.colorCodingMode = els.colorCodingSelect.value;
    localStorage.setItem(COLOR_CODING_PREF_KEY, state.colorCodingMode);
    renderLogBody();
  });
  els.columnsDialogClose.addEventListener("click", closeColumnsDialog);
  els.columnsDialogDone.addEventListener("click", closeColumnsDialog);
  els.columnsDialog.addEventListener("close", () => els.columnToggle.setAttribute("aria-expanded", "false"));
  els.showAllColumns.addEventListener("click", () => {
    state.hiddenColumns.clear();
    saveColumnPrefs();
    renderColumnMenu();
    renderLog();
  });
  els.resetColumnLayout.addEventListener("click", resetColumnLayout);

  els.addItem.addEventListener("click", addItem);

  els.bulkEditToggle.addEventListener("click", () => {
    els.bulkEditPanel.hidden = !els.bulkEditPanel.hidden;
    els.bulkEditToggle.setAttribute("aria-expanded", String(!els.bulkEditPanel.hidden));
    renderBulkEditPanel();
  });

  els.bulkApply.addEventListener("click", applyBulkEdit);

  els.bulkDelete.addEventListener("click", deleteSelectedItems);

  els.bulkAddNote.addEventListener("click", openBulkNoteDialog);

  els.createSubmittal.addEventListener("click", openCreateSubmittal);

  els.bulkClear.addEventListener("click", clearBulkSelection);

  els.exportExcel.addEventListener("click", exportMaterialLog);

  els.printLog.addEventListener("click", printMaterialLog);

  els.saveView.addEventListener("click", saveCurrentView);
  els.savedViewSelect.addEventListener("change", () => {
    els.deleteView.disabled = !els.savedViewSelect.value;
    if (els.savedViewSelect.value) applySavedView(els.savedViewSelect.value);
  });
  els.deleteView.addEventListener("click", deleteSavedView);

  els.alertsButton.addEventListener("click", () => {
    renderAlerts();
    els.alertsDialog.showModal();
  });
  els.alertsClose.addEventListener("click", () => els.alertsDialog.close());
  els.itemDetailsClose.addEventListener("click", () => els.itemDetailsDialog.close());

  els.reportType.addEventListener("change", renderProviderReport);
  els.reportGroup.addEventListener("change", renderProviderReport);
  els.reportProject.addEventListener("change", renderProviderReport);
  els.reportProvider.addEventListener("change", renderProviderReport);
  els.printProviderReport.addEventListener("click", printProviderReport);
  els.exportProviderReport.addEventListener("click", exportProviderReport);
  els.buyoutGroupForm.addEventListener("submit", createBuyoutGroupFromForm);
  els.pricingRequestSelect.addEventListener("change", () => {
    state.activePricingRequestId = els.pricingRequestSelect.value;
    state.selectedPricingAwardRows.clear();
    renderPurchasing();
  });
  els.savePricingRequest.addEventListener("click", savePricingRequestSelection);
  els.addPricingItems.addEventListener("click", addSelectedItemsToPricingRequest);
  els.addPricingVendor.addEventListener("click", addPricingVendor);
  els.pricingAwardModeAuto.addEventListener("change", () => setPricingAwardMode("auto"));
  els.pricingAwardModeManual.addEventListener("change", () => setPricingAwardMode("manual"));
  els.purchasingAddItemButton.addEventListener("click", addMaterialLogItemToBuyoutGroup);
  els.pricingVendorInput.addEventListener("keydown", (event) => {
    if (event.key !== "Enter") return;
    event.preventDefault();
    addPricingVendor();
  });
  els.pricingVendorSelect.addEventListener("change", () => {
    els.pricingAwardSelectedVendor.value = els.pricingVendorSelect.value;
    els.pricingAwardAllVendor.value = els.pricingVendorSelect.value;
    els.pricingPoNumber.value = "";
    renderPurchasing();
  });
  els.printPricingRequest.addEventListener("click", () => printVendorPricingRequest());
  els.pricingAwardAll.addEventListener("click", () => awardCompletePricingList());
  els.pricingAwardSelected.addEventListener("click", () => awardSelectedPricingItems());
  els.applyPricingAwards.addEventListener("click", applyPricingAwardsToLog);
  els.issuePricingPo.addEventListener("click", issueSelectedVendorPurchaseOrder);
  els.createPricingChangeOrder.addEventListener("click", openPricingChangeOrderDialog);
  els.printPricingPoDetail.addEventListener("click", () => printVendorPricingRequest("po-detail"));
  els.pricingChangeOrderForm.addEventListener("submit", savePricingChangeOrder);
  els.pricingChangeOrderClose.addEventListener("click", () => els.pricingChangeOrderDialog.close());
  els.pricingChangeOrderCancel.addEventListener("click", () => els.pricingChangeOrderDialog.close());
  els.poIssueForm.addEventListener("submit", submitPoIssueDialog);
  els.poIssueClose.addEventListener("click", closePoIssueDialog);
  els.poIssueCancel.addEventListener("click", closePoIssueDialog);
  els.poIssueDialog.addEventListener("close", () => {
    if (els.poIssueDialog.returnValue === "cancel") state.activePoIssueContext = null;
  });
  els.reportPricingDate.addEventListener("change", () => {
    const request = activePricingRequest();
    if (!request) return;
    if (pricingRequestIsFinalized(request)) return finalizedPricingEditWarning();
    request.completedDate = els.reportPricingDate.value;
    request.updatedAt = new Date().toISOString();
    queueSharedSave();
  });

  els.takeoffFile.addEventListener("change", () => loadTakeoffFile(els.takeoffFile.files?.[0]));
  els.takeoffDropZone.addEventListener("click", () => els.takeoffFile.click());
  els.takeoffDropZone.addEventListener("keydown", (event) => {
    if (!["Enter", " "].includes(event.key)) return;
    event.preventDefault();
    els.takeoffFile.click();
  });
  ["dragenter", "dragover"].forEach((eventName) => els.takeoffDropZone.addEventListener(eventName, (event) => {
    event.preventDefault();
    els.takeoffDropZone.classList.add("is-drag-over");
    event.dataTransfer.dropEffect = "copy";
  }));
  ["dragleave", "drop"].forEach((eventName) => els.takeoffDropZone.addEventListener(eventName, () => els.takeoffDropZone.classList.remove("is-drag-over")));
  els.takeoffDropZone.addEventListener("drop", (event) => {
    event.preventDefault();
    loadTakeoffFile(event.dataTransfer.files?.[0]);
  });
  els.takeoffBody.addEventListener("change", (event) => {
    const row = state.takeoffDraft?.rows.find((item) => item.id === event.target.closest("[data-takeoff-row]")?.dataset.takeoffRow);
    const field = event.target.dataset.takeoffField;
    if (!row || !field) return;
    if (field === "included") row.included = event.target.checked;
    else if (field === "quantity") row.quantity = takeoffNumber(event.target.value) ?? 0;
    else row[field] = event.target.value;
    renderTakeoff();
  });
  els.takeoffAddRow.addEventListener("click", addTakeoffRow);
  els.takeoffExport.addEventListener("click", exportTakeoffExcel);
  els.takeoffImport.addEventListener("click", importTakeoffToMaterialLog);
  els.takeoffClear.addEventListener("click", () => {
    if (state.takeoffDraft && !confirm("Clear the current takeoff review?")) return;
    state.takeoffDraft = null;
    renderTakeoff();
  });

  els.downloadTemplate.addEventListener("click", downloadImportTemplate);

  els.importFile.addEventListener("change", () => {
    setSelectedImportFile(els.importFile.files?.[0] || null);
  });

  els.importDropZone.addEventListener("click", () => {
    if (!canEditSharedData()) return;
    els.importFile.click();
  });

  els.importDropZone.addEventListener("keydown", (event) => {
    if (!["Enter", " "].includes(event.key)) return;
    event.preventDefault();
    if (!canEditSharedData()) return;
    els.importFile.click();
  });

  ["dragenter", "dragover"].forEach((eventName) => {
    els.importDropZone.addEventListener(eventName, (event) => {
      event.preventDefault();
      if (!canEditSharedData()) return;
      els.importDropZone.classList.add("is-drag-over");
      event.dataTransfer.dropEffect = "copy";
    });
  });

  ["dragleave", "drop"].forEach((eventName) => {
    els.importDropZone.addEventListener(eventName, () => {
      els.importDropZone.classList.remove("is-drag-over");
    });
  });

  els.importDropZone.addEventListener("drop", (event) => {
    event.preventDefault();
    if (!canEditSharedData()) return;
    setSelectedImportFile(event.dataTransfer.files?.[0] || null);
  });

  els.importLog.addEventListener("click", importMaterialLog);

  els.specTocFile.addEventListener("change", () => loadSpecificationTocFile(els.specTocFile.files?.[0]));
  els.specTocProject.addEventListener("change", renderSpecificationTocReview);
  els.specTocDropZone.addEventListener("click", () => {
    if (canEditSharedData()) els.specTocFile.click();
  });
  els.specTocDropZone.addEventListener("keydown", (event) => {
    if (!["Enter", " "].includes(event.key)) return;
    event.preventDefault();
    if (canEditSharedData()) els.specTocFile.click();
  });
  ["dragenter", "dragover"].forEach((eventName) => els.specTocDropZone.addEventListener(eventName, (event) => {
    event.preventDefault();
    if (!canEditSharedData()) return;
    els.specTocDropZone.classList.add("is-drag-over");
    event.dataTransfer.dropEffect = "copy";
  }));
  ["dragleave", "drop"].forEach((eventName) => els.specTocDropZone.addEventListener(eventName, () => els.specTocDropZone.classList.remove("is-drag-over")));
  els.specTocDropZone.addEventListener("drop", (event) => {
    event.preventDefault();
    if (canEditSharedData()) loadSpecificationTocFile(event.dataTransfer.files?.[0]);
  });
  els.specTocReviewBody.addEventListener("change", (event) => {
    const section = state.specTocDraft?.sections.find((item) => item.id === event.target.closest("[data-spec-toc-id]")?.dataset.specTocId);
    const field = event.target.dataset.specTocField;
    if (!section || !field) return;
    section[field] = field === "included" ? event.target.checked : event.target.value;
    renderSpecificationTocReview();
  });
  els.specTocImport.addEventListener("click", importSpecificationToc);
  els.specTocClear.addEventListener("click", clearSpecificationTocReview);

  els.deliveryForm.addEventListener("submit", (event) => {
    event.preventDefault();
    saveDeliveryDialog();
  });

  els.deliveryCancel.addEventListener("click", closeDeliveryDialog);
  els.deliveryDialogClose.addEventListener("click", closeDeliveryDialog);
  els.deliveryOwnerPco.addEventListener("change", updateDeliveryPcoNumberField);

  els.bulkNoteForm.addEventListener("submit", (event) => {
    event.preventDefault();
    saveBulkNote();
  });
  els.bulkNoteCancel.addEventListener("click", closeBulkNoteDialog);
  els.bulkNoteClose.addEventListener("click", closeBulkNoteDialog);

  els.templateUploadForm.addEventListener("submit", uploadDocumentTemplate);
  els.projectDocumentForm.addEventListener("submit", uploadProjectDocument);
  els.specificationSectionForm.addEventListener("submit", saveSpecificationSectionEdit);
  els.specificationSectionDialogClose.addEventListener("click", closeSpecificationSectionEditor);
  els.specificationSectionCancel.addEventListener("click", closeSpecificationSectionEditor);
  els.specificationPdfPrevious.addEventListener("click", () => renderSpecificationEditorPage(state.specificationEditorPage - 1));
  els.specificationPdfNext.addEventListener("click", () => renderSpecificationEditorPage(state.specificationEditorPage + 1));
  els.specificationSetStartPage.addEventListener("click", () => {
    els.specificationSectionStartPage.value = state.specificationEditorPage;
  });
  els.specificationSetEndPage.addEventListener("click", () => {
    els.specificationSectionEndPage.value = state.specificationEditorPage;
  });
  els.specificationSectionDialog.addEventListener("close", () => {
    state.editingProjectDocumentSection = null;
    state.specificationEditorPdf = null;
  });
  els.documentProject.addEventListener("change", () => {
    resetDistributionContactForm();
    renderDocuments();
  });
  els.projectTemplateForm.addEventListener("submit", saveProjectTemplateSetup);
  els.distributionContactForm.addEventListener("submit", saveDistributionContact);
  els.distributionContactCancel.addEventListener("click", resetDistributionContactForm);
  els.submittalForm.addEventListener("submit", generateSubmittal);
  els.submittalSpec.addEventListener("input", updateAutomaticSubmittalNumber);
  els.submittalDialogNumberingMethod.addEventListener("change", updateAutomaticSubmittalNumber);
  els.submittalProductFiles.addEventListener("change", () => {
    addSubmittalAttachments(els.submittalProductFiles.files || []);
  });
  els.submittalAttachmentList.addEventListener("click", (event) => {
    const moveButton = event.target.closest("[data-move-submittal-attachment]");
    if (moveButton) {
      moveSubmittalAttachment(moveButton.dataset.moveSubmittalAttachment, moveButton.dataset.direction);
      return;
    }
    const removeButton = event.target.closest("[data-remove-submittal-attachment]");
    if (removeButton) removeSubmittalAttachment(removeButton.dataset.removeSubmittalAttachment);
  });
  els.submittalCancel.addEventListener("click", closeSubmittalDialog);
  els.submittalClose.addEventListener("click", closeSubmittalDialog);
  els.submittalDownload.addEventListener("click", () => downloadSubmittalRecord());
  els.submittalPrepareEmail.addEventListener("click", prepareSubmittalEmail);
  els.submittalMarkSent.addEventListener("click", markSubmittalSent);

  els.developmentNoteForm.addEventListener("submit", (event) => {
    event.preventDefault();
    addDevelopmentNote(els.developmentNoteInput.value, els.developmentNoteInitials.value);
    els.developmentNoteInput.value = "";
  });

  els.projectSelect.addEventListener("change", () => {
    saveCurrentProjectRows();
    loadProject(els.projectSelect.value);
  });
  els.switchProject.addEventListener("click", showProjectHub);
  els.projectHubSearch.addEventListener("input", renderProjectHub);
  els.projectHubGrid.addEventListener("click", (event) => {
    const button = event.target.closest("[data-open-project-workspace]");
    if (button) openProjectWorkspace(button.dataset.openProjectWorkspace);
  });
  els.projectHubSignOut.addEventListener("click", async () => {
    await state.supabaseClient.auth.signOut();
    sessionStorage.removeItem(ACTIVE_WORKSPACE_SESSION_KEY);
    location.reload();
  });

  els.projectForm.addEventListener("submit", (event) => {
    event.preventDefault();
    addProject(els.projectInput.value);
    els.projectInput.value = "";
  });

  els.supplierForm.addEventListener("submit", (event) => {
    event.preventDefault();
    addAdminValue("suppliers", els.supplierInput.value);
    els.supplierInput.value = "";
  });

  els.statusAdminForm.addEventListener("submit", (event) => {
    event.preventDefault();
    addAdminValue("statuses", els.statusAdminInput.value);
    els.statusAdminInput.value = "";
  });

  els.categoryForm.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!requireAdminEditing("add categories")) return;
    addAdminValue("categories", els.categoryInput.value);
    els.categoryInput.value = "";
  });

  els.userInitialsInput.addEventListener("input", () => {
    state.userInitials = clean(els.userInitialsInput.value).toUpperCase();
    els.userInitialsInput.value = state.userInitials;
    localStorage.setItem(INITIALS_PREF_KEY, state.userInitials);
  });

  document.addEventListener("click", (event) => {
    if (!event.target.closest(".column-filter-combo")) {
      closeColumnFilterMenus();
    }
  });

  window.addEventListener("beforeunload", saveActiveEditableCell);

  document.querySelectorAll(".nav-tab").forEach((button) => {
    button.addEventListener("click", () => setView(button.dataset.view));
  });

  document.querySelectorAll("[data-admin-section]").forEach((button) => {
    button.addEventListener("click", () => setAdminSection(button.dataset.adminSection));
  });

  renderColumnMenu();
  bindTableScrollbars();
  render();
  setAdminSection(initialAdminSection);
  setView(initialView);
  const workspaceProjectId = sessionStorage.getItem(ACTIVE_WORKSPACE_SESSION_KEY);
  if (workspaceProjectId && state.projects.some((project) => project.id === workspaceProjectId && !project.archived)) {
    if (workspaceProjectId !== state.activeProjectId) loadProject(workspaceProjectId);
    els.projectHub.hidden = true;
  } else {
    showProjectHub();
  }
}

init().catch((error) => {
  document.body.innerHTML = `<main class="main"><section class="panel connection-failure"><h1>Unable to connect safely</h1><p>${escapeHtml(error.message)}</p><p>The app has stopped before opening project data to prevent accidental local changes.</p><button class="ghost-button primary-action" type="button" onclick="location.reload()">Retry Connection</button></section></main>`;
});
