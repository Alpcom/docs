import {
  FloatingUIOptions,
  FormattingToolbar,
  PositionPopover,
  useBlockNoteEditor,
  useEditorDOMElement,
  useEditorSelectionChange,
  useEditorState,
} from '@blocknote/react';
import { flip, offset, shift } from '@floating-ui/react';
import { useEffect, useMemo, useState } from 'react';

import { FileDownloadButton } from './FileDownloadButton';
import { useConfirmDownloadUnsafe } from './useConfirmDownloadUnsafe';

/**
 * BlockNote never shows its formatting toolbar in a read-only editor, but a
 * reader still needs the download button of the selected file.
 */
export const BlockNoteReaderToolbar = () => {
  const editor = useBlockNoteEditor();
  const editorElement = useEditorDOMElement(editor);
  const { openConfirm, confirmModal } = useConfirmDownloadUnsafe();
  const [isOpen, setIsOpen] = useState(false);

  const filePosition = useEditorState({
    editor,
    selector: ({ editor }) => {
      const { selection } = editor.prosemirrorState;
      const isFile =
        'node' in selection &&
        !!(selection.node as { attrs: { url?: string } }).attrs.url;

      return isFile ? { from: selection.from, to: selection.to } : undefined;
    },
  });

  useEditorSelectionChange(() => setIsOpen(true), editor);

  // Clicking again on the file already selected does not change the selection
  useEffect(() => {
    const open = () => setIsOpen(true);
    editorElement?.addEventListener('click', open);

    return () => editorElement?.removeEventListener('click', open);
  }, [editorElement]);

  const show = isOpen && !!filePosition;

  const floatingUIOptions = useMemo<FloatingUIOptions>(
    () => ({
      useFloatingOptions: {
        open: show,
        onOpenChange: setIsOpen,
        placement: 'top-start',
        middleware: [offset(10), shift(), flip()],
      },
      focusManagerProps: { disabled: true },
      elementProps: { style: { zIndex: 40 } },
    }),
    [show],
  );

  return (
    <>
      <PositionPopover position={filePosition} {...floatingUIOptions}>
        {show && (
          <FormattingToolbar>
            <FileDownloadButton open={openConfirm} />
          </FormattingToolbar>
        )}
      </PositionPopover>
      {confirmModal}
    </>
  );
};
