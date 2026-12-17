/**
 * `@zerpto/ui/attachments`: a document's files on its view page (a shelf of covers, a preview
 * panel that reads PDFs, images and videos), the editable shelf (drop, pick a kind, remove) and the
 * photo gallery. Needs the optional peer dependencies `react-pdf` and
 * `pdfjs-dist`, and the shell's `--side-push` (see the README).
 */
export {
  AttachmentPreview,
  AttachmentsCard,
  useAttachments,
  type Attachment,
  type AttachmentNeed,
  type AttachmentRule,
} from "./attachments";
export {
  useEditableAttachments,
  type EditableAttachment,
  type EditableAttachmentsLabels,
  type EditableAttachmentsProps,
} from "./editable-attachments";
export { usePhotoGallery } from "./photo-gallery";
