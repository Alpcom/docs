import dynamic from 'next/dynamic';
import { useCallback, useState } from 'react';

const ModalConfirmDownloadUnsafe = dynamic(
  () =>
    import('./ModalConfirmDownloadUnsafe').then((mod) => ({
      default: mod.ModalConfirmDownloadUnsafe,
    })),
  { ssr: false },
);

/**
 * The modal asking to confirm the download of an unsafe file. Render it next
 * to the toolbar holding the download button, not inside: the toolbar unmounts
 * as soon as the modal takes the focus.
 */
export const useConfirmDownloadUnsafe = () => {
  const [onConfirm, setOnConfirm] = useState<() => void | Promise<void>>();

  const openConfirm = useCallback(
    (onConfirm: () => void | Promise<void>) => setOnConfirm(() => onConfirm),
    [],
  );

  const confirmModal = onConfirm && (
    <ModalConfirmDownloadUnsafe
      onClose={() => setOnConfirm(undefined)}
      onConfirm={onConfirm}
    />
  );

  return { openConfirm, confirmModal };
};
