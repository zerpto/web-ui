/** Every text the shared components render themselves. Hosts may override any of them. */
export type UiMessages = {
  cancel: string;
  retry: string;
  search: string;
  selectAll: string;
  selectRow: string;
  selectedCount: (count: number) => string;
  clearSelection: string;
  noResults: string;
  noResultsBody: string;
  loadMore: string;
  actions: string;
  copy: string;
  copied: string;
  increase: string;
  decrease: string;
  showPassword: string;
  hidePassword: string;
  loadErrorTitle: string;
  loadErrorBody: string;
  noAccessTitle: string;
  noAccessBody: string;
  addLine: string;
  removeLine: string;
  /** Screen-reader label of `PhoneField`'s country code picker. */
  phoneCountry: string;
  phoneNoCountries: string;
  /** `DateField`'s calendar: picks today. */
  today: string;

  // Document pages (`DocumentPage`, `FlowBar`, `PartyLine`, `PeopleSteps`).
  print: string;
  moreActions: string;
  flowLabel: string;
  flowThisDocument: string;
  flowDone: string;
  flowPartial: string;
  flowOpen: string;
  flowNone: string;
  /** Heading of the menu under a stage with several documents: "Goods receipt · 2 documents". */
  flowMenuHeading: (stage: string, count: number) => string;
  flowOpenList: string;
  showProfile: string;
  approved: string;

  // Activity log (`ActivityCard`).
  activityRecent: string;
  activityViewAll: (count: number) => string;
  activityTimesIn: (zone: string) => string;
  activityTitle: string;
  activityCount: (count: number) => string;
  activityFilterLabel: string;
  activityAll: string;
  activityEdits: string;
  activityWorkflow: string;
  activityDocuments: string;
  activityEmpty: string;
  activitySystem: string;
  activityChangedTo: string;
  activityToday: string;
  activityYesterday: string;
  activityFolded: (count: number) => string;
  close: string;

  // Attachments (`@zerpto/ui/attachments`).
  attachmentsTitle: string;
  attachmentsCount: (count: number) => string;
  attachmentsRequiredMissing: (count: number) => string;
  attachmentsEmpty: string;
  /** "Missing: Delivery note"; the need follows in brackets. */
  attachmentsMissing: (kind: string) => string;
  attachmentRequired: string;
  attachmentRecommended: string;
  attachmentOptional: string;
  attachmentOpen: (name: string) => string;
  attachmentDownload: string;
  attachmentDownloadFile: (name: string) => string;
  attachmentPreviewOf: (name: string) => string;
  attachmentPosition: (index: number, count: number) => string;
  attachmentPrevious: string;
  attachmentNext: string;
  attachmentOpenNewTab: string;
  attachmentClose: string;
  attachmentResize: string;
  attachmentZoom: string;
  attachmentZoomIn: string;
  attachmentZoomOut: string;
  attachmentZoomFit: (percent: string) => string;
  attachmentZoomFitHint: string;
  attachmentPage: (page: number, pages: number) => string;
  attachmentLoading: string;
  attachmentUnreadable: string;
  attachmentNoPreviewSheet: string;
  attachmentNoPreviewEmail: string;
  attachmentNoPreviewOther: string;
};

export const uiMessages: Record<"en" | "id", UiMessages> = {
  en: {
    cancel: "Cancel",
    retry: "Try again",
    search: "Search",
    selectAll: "Select all rows",
    selectRow: "Select row",
    selectedCount: (count) => `${new Intl.NumberFormat("en").format(count)} selected`,
    clearSelection: "Clear selection",
    noResults: "No matches",
    noResultsBody: "Try a different search or clear the filters.",
    loadMore: "Load more",
    actions: "Actions",
    copy: "Copy",
    copied: "Copied",
    increase: "Increase",
    decrease: "Decrease",
    showPassword: "Show password",
    hidePassword: "Hide password",
    loadErrorTitle: "We couldn't load this page",
    loadErrorBody: "The server didn't respond as expected. Check your connection and try again.",
    noAccessTitle: "You don't have access to this page",
    noAccessBody:
      "Your role doesn't include the permission this page needs. Ask a workspace admin if you think you should have it.",
    addLine: "Add line",
    removeLine: "Remove line",
    phoneCountry: "Country code",
    phoneNoCountries: "No country found",
    today: "Today",
    print: "Print",
    moreActions: "More actions",
    flowLabel: "Document flow",
    flowThisDocument: "This document",
    flowDone: "Done",
    flowPartial: "In progress",
    flowOpen: "Not started",
    flowNone: "None yet",
    flowMenuHeading: (stage, count) =>
      `${stage} · ${count} ${count === 1 ? "document" : "documents"}`,
    flowOpenList: "Open the list",
    showProfile: "Show profile",
    approved: "Approved",
    activityRecent: "Recent activity",
    activityViewAll: (count) => `View all ${count}`,
    activityTimesIn: (zone) => `Times in ${zone}`,
    activityTitle: "Activity",
    activityCount: (count) => `${count} ${count === 1 ? "event" : "events"}`,
    activityFilterLabel: "Show",
    activityAll: "All",
    activityEdits: "Edits",
    activityWorkflow: "Workflow",
    activityDocuments: "Documents",
    activityEmpty: "Nothing of this kind happened yet.",
    activitySystem: "System",
    activityChangedTo: "changed to",
    activityToday: "Today",
    activityYesterday: "Yesterday",
    activityFolded: (count) => `${count} documents posted · show`,
    close: "Close",
    attachmentsTitle: "Attachments",
    attachmentsCount: (count) =>
      count === 0 ? "No files yet" : `${count} ${count === 1 ? "file" : "files"}`,
    attachmentsRequiredMissing: (count) =>
      `${count} required ${count === 1 ? "kind" : "kinds"} missing`,
    attachmentsEmpty: "No files attached.",
    attachmentsMissing: (kind) => `Missing: ${kind}`,
    attachmentRequired: "required",
    attachmentRecommended: "recommended",
    attachmentOptional: "optional",
    attachmentOpen: (name) => `Open ${name}`,
    attachmentDownload: "Download",
    attachmentDownloadFile: (name) => `Download ${name}`,
    attachmentPreviewOf: (name) => `Preview of ${name}`,
    attachmentPosition: (index, count) => `${index} of ${count}`,
    attachmentPrevious: "Previous file",
    attachmentNext: "Next file",
    attachmentOpenNewTab: "Open in a new tab",
    attachmentClose: "Close preview",
    attachmentResize: "Resize preview",
    attachmentZoom: "Zoom",
    attachmentZoomIn: "Zoom in",
    attachmentZoomOut: "Zoom out",
    attachmentZoomFit: (percent) => `Zoom ${percent}, fit to width`,
    attachmentZoomFitHint: "Fit to width (Ctrl/⌘ 0)",
    attachmentPage: (page, pages) => `Page ${page} of ${pages}`,
    attachmentLoading: "Loading…",
    attachmentUnreadable: "This PDF could not be read.",
    attachmentNoPreviewSheet: "Spreadsheets can't be previewed here. Download the file to open it.",
    attachmentNoPreviewEmail: "Emails can't be previewed here. Download the file to open it.",
    attachmentNoPreviewOther: "This file can't be previewed here. Download it to open it.",
  },
  id: {
    cancel: "Batal",
    retry: "Coba lagi",
    search: "Cari",
    selectAll: "Pilih semua baris",
    selectRow: "Pilih baris",
    selectedCount: (count) => `${new Intl.NumberFormat("id").format(count)} dipilih`,
    clearSelection: "Hapus pilihan",
    noResults: "Tidak ada yang cocok",
    noResultsBody: "Coba pencarian lain atau hapus filter.",
    loadMore: "Muat lebih banyak",
    actions: "Aksi",
    copy: "Salin",
    copied: "Tersalin",
    increase: "Tambah",
    decrease: "Kurangi",
    showPassword: "Tampilkan kata sandi",
    hidePassword: "Sembunyikan kata sandi",
    loadErrorTitle: "Halaman ini tidak dapat dimuat",
    loadErrorBody:
      "Server tidak merespons sebagaimana mestinya. Periksa koneksi Anda lalu coba lagi.",
    noAccessTitle: "Anda tidak memiliki akses ke halaman ini",
    noAccessBody:
      "Peran Anda tidak mencakup izin yang dibutuhkan halaman ini. Hubungi admin workspace jika menurut Anda seharusnya punya akses.",
    addLine: "Tambah baris",
    removeLine: "Hapus baris",
    phoneCountry: "Kode negara",
    phoneNoCountries: "Negara tidak ditemukan",
    today: "Hari ini",
    print: "Cetak",
    moreActions: "Tindakan lain",
    flowLabel: "Alur dokumen",
    flowThisDocument: "Dokumen ini",
    flowDone: "Selesai",
    flowPartial: "Berjalan",
    flowOpen: "Belum mulai",
    flowNone: "Belum ada",
    flowMenuHeading: (stage, count) => `${stage} · ${count} dokumen`,
    flowOpenList: "Buka daftar",
    showProfile: "Lihat profil",
    approved: "Disetujui",
    activityRecent: "Aktivitas terbaru",
    activityViewAll: (count) => `Lihat semua (${count})`,
    activityTimesIn: (zone) => `Waktu dalam ${zone}`,
    activityTitle: "Aktivitas",
    activityCount: (count) => `${count} kejadian`,
    activityFilterLabel: "Tampilkan",
    activityAll: "Semua",
    activityEdits: "Perubahan",
    activityWorkflow: "Alur kerja",
    activityDocuments: "Dokumen",
    activityEmpty: "Belum ada kejadian jenis ini.",
    activitySystem: "Sistem",
    activityChangedTo: "diubah menjadi",
    activityToday: "Hari ini",
    activityYesterday: "Kemarin",
    activityFolded: (count) => `${count} dokumen diposting · tampilkan`,
    close: "Tutup",
    attachmentsTitle: "Lampiran",
    attachmentsCount: (count) => (count === 0 ? "Belum ada file" : `${count} file`),
    attachmentsRequiredMissing: (count) => `${count} jenis wajib belum ada`,
    attachmentsEmpty: "Belum ada file terlampir.",
    attachmentsMissing: (kind) => `Belum ada: ${kind}`,
    attachmentRequired: "wajib",
    attachmentRecommended: "disarankan",
    attachmentOptional: "opsional",
    attachmentOpen: (name) => `Buka ${name}`,
    attachmentDownload: "Unduh",
    attachmentDownloadFile: (name) => `Unduh ${name}`,
    attachmentPreviewOf: (name) => `Pratinjau ${name}`,
    attachmentPosition: (index, count) => `${index} dari ${count}`,
    attachmentPrevious: "File sebelumnya",
    attachmentNext: "File berikutnya",
    attachmentOpenNewTab: "Buka di tab baru",
    attachmentClose: "Tutup pratinjau",
    attachmentResize: "Ubah lebar pratinjau",
    attachmentZoom: "Perbesaran",
    attachmentZoomIn: "Perbesar",
    attachmentZoomOut: "Perkecil",
    attachmentZoomFit: (percent) => `Perbesaran ${percent}, sesuaikan lebar`,
    attachmentZoomFitHint: "Sesuaikan lebar (Ctrl/⌘ 0)",
    attachmentPage: (page, pages) => `Halaman ${page} dari ${pages}`,
    attachmentLoading: "Memuat…",
    attachmentUnreadable: "PDF ini tidak dapat dibaca.",
    attachmentNoPreviewSheet:
      "Spreadsheet tidak bisa dipratinjau di sini. Unduh file untuk membukanya.",
    attachmentNoPreviewEmail: "Email tidak bisa dipratinjau di sini. Unduh file untuk membukanya.",
    attachmentNoPreviewOther: "File ini tidak bisa dipratinjau di sini. Unduh untuk membukanya.",
  },
};
