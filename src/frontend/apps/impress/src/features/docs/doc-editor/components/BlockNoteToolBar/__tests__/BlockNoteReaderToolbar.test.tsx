import { BlockNoteEditor } from '@blocknote/core';
import { BlockNoteView } from '@blocknote/mantine';
import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { AppWrapper } from '@/tests/utils';

import { BlockNoteReaderToolbar } from '../BlockNoteReaderToolbar';

const renderReader = () => {
  const editor = BlockNoteEditor.create({
    initialContent: [
      { type: 'paragraph', content: 'Hello' },
      {
        type: 'image',
        props: { url: 'http://localhost/logo.png', name: 'logo.png' },
      },
    ],
  });

  render(
    <BlockNoteView
      editor={editor}
      editable={false}
      formattingToolbar={false}
      comments={false}
    >
      <BlockNoteReaderToolbar />
    </BlockNoteView>,
    { wrapper: AppWrapper },
  );

  return editor;
};

const selectImage = (editor: BlockNoteEditor) => {
  let imagePos = -1;
  editor.prosemirrorState.doc.descendants((node, pos) => {
    if (node.type.name === 'image') {
      imagePos = pos;
    }
  });

  act(() => {
    editor._tiptapEditor.commands.setNodeSelection(imagePos);
  });
};

// By label: a query by role takes seconds, with the styles of the editor
const downloadButton = () => screen.queryByLabelText('Download image');

describe('BlockNoteReaderToolbar', () => {
  // Mantine and floating-ui need these APIs, which jsdom does not have
  beforeEach(() => {
    vi.stubGlobal('matchMedia', () => ({
      matches: false,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    }));
    vi.stubGlobal(
      'ResizeObserver',
      class {
        observe = vi.fn();
        unobserve = vi.fn();
        disconnect = vi.fn();
      },
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('shows the download button of the selected file until dismissed', async () => {
    const editor = renderReader();
    await waitFor(() => expect(editor.domElement).toBeDefined());
    expect(downloadButton()).not.toBeInTheDocument();

    selectImage(editor);
    await waitFor(() => expect(downloadButton()).toBeInTheDocument());

    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(downloadButton()).not.toBeInTheDocument());

    // The image is still selected: clicking on it brings the button back
    fireEvent.click(editor.domElement!.querySelector('img')!);
    await waitFor(() => expect(downloadButton()).toBeInTheDocument());
  });

  it('shows nothing when some text is selected', async () => {
    const editor = renderReader();
    await waitFor(() => expect(editor.domElement).toBeDefined());

    selectImage(editor);
    await waitFor(() => expect(downloadButton()).toBeInTheDocument());

    act(() => {
      editor._tiptapEditor.commands.setTextSelection({ from: 3, to: 6 });
    });
    await waitFor(() => expect(downloadButton()).not.toBeInTheDocument());
  });
});
