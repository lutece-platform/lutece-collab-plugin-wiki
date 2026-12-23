import { $node, $command, $inputRule, $remark, $view } from '@milkdown/utils';
import { editorViewCtx, commandsCtx, parserCtx, schemaCtx } from '@milkdown/core';
import { clearTextInCurrentBlockCommand } from '@milkdown/preset-commonmark';
import { InputRule } from '@milkdown/kit/prose/inputrules';
import { TextSelection } from '@milkdown/kit/prose/state';
import { uploadWithProgress } from '../upload-progress.js';
import { isHevcVideo } from './video-codec.js';
import { createResizeHandle, parseRatio } from './video-resize.js';
import directive from 'remark-directive';
import { visit } from 'unist-util-visit';

const ALLOWED_DIRECTIVES = ['video'];

function filterUnknownDirectives() {
  return (tree) => {
    visit(tree, (node, index, parent) => {
      if (
        (node.type === 'textDirective' || node.type === 'leafDirective' || node.type === 'containerDirective') &&
        !ALLOWED_DIRECTIVES.includes(node.name)
      ) {
        const text = { type: 'text', value: `:${node.name}` };
        parent.children.splice(index, 1, text);
        return index;
      }
    });
  };
}

export const videoRemarkPlugin = $remark('videoRemark', () => directive);
export const videoDirectiveFilterPlugin = $remark('videoDirectiveFilter', () => filterUnknownDirectives);

export const videoNode = $node('video', () => ({
  content: '',
  group: 'block',
  selectable: true,
  draggable: true,
  atom: true,
  isolating: true,
  defining: true,
  marks: '',
  attrs: {
    src: { default: '' },
    ratio: { default: null }
  },
  parseDOM: [
    {
      tag: 'div[data-video-container]',
      getAttrs: (dom) => ({
        src: dom.getAttribute('data-src') || '',
        ratio: parseRatio(dom.getAttribute('data-ratio'))
      })
    }
  ],
  toDOM: (node) => {
    const container = document.createElement('div');
    container.setAttribute('data-video-container', '');
    container.setAttribute('data-src', node.attrs.src);
    if (node.attrs.ratio) container.setAttribute('data-ratio', node.attrs.ratio);
    container.className = 'milkdown-video-container';

    const video = document.createElement('video');
    video.src = node.attrs.src;
    video.controls = true;
    video.className = 'milkdown-video';
    video.style.maxWidth = '100%';
    video.style.height = 'auto';

    container.appendChild(video);
    return container;
  },
  parseMarkdown: {
    match: (node) => {
      if (node.type === 'leafDirective' && node.name === 'video') {
        return true;
      }
      if (node.type === 'html' && node.value?.includes('data-video-container')) {
        return true;
      }
      return false;
    },
    runner: (state, node, type) => {
      if (node.type === 'leafDirective') {
        state.addNode(type, {
          src: node.attributes?.src || '',
          ratio: parseRatio(node.attributes?.ratio)
        });
      } else if (node.type === 'html') {
        const value = node.value || '';
        const srcMatch = value.match(/data-src="([^"]+)"/);
        const ratioMatch = value.match(/data-ratio="([^"]+)"/);
        if (srcMatch) {
          state.addNode(type, {
            src: srcMatch[1],
            ratio: parseRatio(ratioMatch?.[1])
          });
        }
      }
    }
  },
  toMarkdown: {
    match: (node) => node.type.name === 'video',
    runner: (state, node) => {
      const attributes = {
        src: node.attrs.src
      };
      if (node.attrs.ratio) {
        attributes.ratio = node.attrs.ratio.toString();
      }

      state.addNode('leafDirective', undefined, undefined, {
        name: 'video',
        attributes
      });
    }
  }
}));

export const insertVideoCommand = $command(
  'insertVideo',
  (ctx) => (payload) => {
    if (!payload || !payload.src) {
      return false;
    }

    return (state, dispatch) => {
      if (!dispatch) {
        return false;
      }
      const node = videoNode.type(ctx).create({
        src: payload.src
      });
      if (!node) return true;

      dispatch(state.tr.replaceSelectionWith(node).scrollIntoView());
      return true;
    };
  }
);

export const videoInputRule = $inputRule((ctx) =>
  new InputRule(
    /::video\{src="([^"]+)"\s*\}/,
    (state, match, start, end) => {
      const [matched, src = ''] = match;
      const { tr } = state;
      if (matched) {
        const node = videoNode.type(ctx).create({ src });
        if (node) {
          return tr.replaceWith(start - 1, end, node);
        }
      }
      return null;
    }
  )
);

/**
 * Wraps the upload handler to refuse the videos most browsers cannot show.
 * @param {Object} uploadHandlerRef holds the upload handler (file, onProgress) => url
 * @returns {{handler: Function}} the wrapped handler
 */
function playableOnly(uploadHandlerRef) {
  return {
    handler: async (file, onProgress) => {
      if (await isHevcVideo(file)) {
        throw Object.assign(new Error('HEVC video'), { code: 'videoCodec' });
      }
      return uploadHandlerRef.handler(file, onProgress);
    },
  };
}

export function createVideoUploadMenuItem(uploadHandlerRef, t) {
  return {
    label: t.blockEdit?.video || 'Video',
    icon: '🎬',
    onRun: async (ctx) => {
      const commands = ctx.get(commandsCtx);
      commands.call(clearTextInCurrentBlockCommand.key);

      const view = ctx.get(editorViewCtx);
      const schema = ctx.get(schemaCtx);

      const input = document.createElement('input');
      input.type = 'file';
      input.accept = 'video/*';
      input.multiple = false;

      input.onchange = async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;

        await uploadWithProgress(view, playableOnly(uploadHandlerRef), file, t, (tr, from, to, url) => {
          const videoNodeType = schema.nodes.video;
          if (!videoNodeType) {
            return tr.insertText(`::video{src="${url}"}`, from, to);
          }
          tr.delete(from, to);
          tr.setSelection(TextSelection.create(tr.doc, from));
          return tr.replaceSelectionWith(videoNodeType.create({ src: url }));
        });
      };

      input.click();
    }
  };
}

/**
 * Creates the view of a video in the editor: the player and its resize handle.
 * @param {Object} t the translations
 * @returns {Object} the Milkdown view plugin
 */
function createVideoNodeView(t) {
  return $view(videoNode, () => (node, view, getPos) => {
    const container = document.createElement('div');
    container.className = 'milkdown-video-container';
    container.contentEditable = 'false';

    const frame = document.createElement('div');
    frame.className = 'milkdown-video-wrapper';
    container.appendChild(frame);

    const video = document.createElement('video');
    video.src = node.attrs.src;
    video.controls = true;
    video.className = 'milkdown-video';
    frame.appendChild(video);

    const showRatio = (ratio) => {
      const width = ratio ? `${Math.round(ratio * 100)}%` : '';
      frame.style.width = width;
      frame.dataset.width = width;
      frame.classList.toggle('is-resized', Boolean(ratio));
    };
    const saveRatio = (ratio) => {
      const pos = getPos();
      if (view.state.doc.nodeAt(pos).attrs.ratio !== ratio) {
        view.dispatch(view.state.tr.setNodeAttribute(pos, 'ratio', ratio));
      }
    };

    const handle = createResizeHandle(frame, t.videoPlayer.resize, showRatio, saveRatio);
    frame.appendChild(handle);
    showRatio(node.attrs.ratio);

    container.addEventListener('dragstart', (e) => {
      if (frame.classList.contains('is-resizing')) e.preventDefault();
    });

    return {
      dom: container,
      update: (updated) => {
        if (updated.type !== node.type || updated.attrs.src !== node.attrs.src) return false;
        showRatio(updated.attrs.ratio);
        return true;
      },
      stopEvent: (e) => handle.contains(e.target) && e.type !== 'keydown',
      ignoreMutation: () => true,
    };
  });
}

/**
 * Creates the plugins that add videos to the editor.
 * @param {Object} t the translations
 * @returns {Array} the Milkdown plugins
 */
export function createVideoPlugin(t) {
  return [
    videoRemarkPlugin,
    videoDirectiveFilterPlugin,
    videoNode,
    createVideoNodeView(t),
    insertVideoCommand,
    videoInputRule
  ].flat();
}
