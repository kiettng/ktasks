import { Extension } from '@tiptap/core';
import StarterKit from '@tiptap/starter-kit';
import { TextStyleKit } from '@tiptap/extension-text-style';
import TextAlign from '@tiptap/extension-text-align';
import { TableKit } from '@tiptap/extension-table';
import TaskList from '@tiptap/extension-task-list';
import TaskItem from '@tiptap/extension-task-item';
import Highlight from '@tiptap/extension-highlight';
import Image from '@tiptap/extension-image';
import { safeDocLink, safeImageSource } from './rich-text.ts';

const SafeImage = Image.extend({
  parseHTML() { return [{ tag: 'img[src]', getAttrs: node => safeImageSource(node.getAttribute('src')) ? null : false }]; },
});
const Indent = Extension.create({
  name: 'paragraphIndent',
  addGlobalAttributes() {
    return [{ types: ['paragraph', 'heading'], attributes: { indent: {
      default: 0,
      parseHTML: element => Math.max(0, Math.min(6, Math.round((parseInt(element.style.marginLeft) || 0) / 24))),
      renderHTML: attrs => attrs.indent ? { style: `margin-left: ${Number(attrs.indent) * 24}px` } : {},
    } } }];
  },
});
const TableAppearance = Extension.create({
  name: 'tableAppearance',
  addGlobalAttributes() {
    const color = (property: 'backgroundColor' | 'borderColor', css: string) => ({
      default: null, parseHTML: (element: HTMLElement) => element.style[property] || null,
      renderHTML: (attrs: Record<string, unknown>) => attrs[property] ? {style:`${css}: ${attrs[property]}`} : {},
    });
    const pixels = (attribute: string, property: 'borderWidth' | 'padding' | 'height', css: string, min: number, max: number) => ({
      default: null,
      parseHTML: (element: HTMLElement) => {const raw=element.style[property];const number=Number.parseFloat(raw);return raw&&Number.isFinite(number)&&number>=min&&number<=max?Math.round(number):null;},
      renderHTML: (attrs: Record<string, unknown>) => attrs[attribute] !== null && attrs[attribute] !== undefined ? {style:`${css}: ${Number(attrs[attribute])}px`} : {},
    });
    return [
      {types:['tableCell','tableHeader'],attributes:{
        backgroundColor:color('backgroundColor','background-color'), borderColor:color('borderColor','border-color'),
        borderWidth:pixels('borderWidth','borderWidth','border-width',0,6), cellPadding:pixels('cellPadding','padding','padding',0,24),
        verticalAlign:{default:null,parseHTML:(element:HTMLElement)=>['top','middle','bottom'].includes(element.style.verticalAlign)?element.style.verticalAlign:null,renderHTML:attrs=>attrs.verticalAlign?{style:`vertical-align: ${attrs.verticalAlign}`} : {}},
        borderStyle:{default:null,parseHTML:(element:HTMLElement)=>['solid','dashed','dotted'].includes(element.style.borderStyle)?element.style.borderStyle:null,renderHTML:attrs=>attrs.borderStyle?{style:`border-style: ${attrs.borderStyle}`} : {}},
      }},
      {types:['tableRow'],attributes:{rowHeight:pixels('rowHeight','height','height',24,600)}},
    ];
  },
});
/** Shared by the actual editor and the schema/storage compatibility checks. */
export function createDocExtensions() {
  return [
    StarterKit.configure({ link: { openOnClick: false, isAllowedUri: url => safeDocLink(url) } }),
    TextStyleKit, TextAlign.configure({ types: ['heading', 'paragraph'] }),
    TableKit.configure({ table: { resizable: true, allowTableNodeSelection: true } }),
    TaskList, TaskItem.configure({ nested: true, a11y: { checkboxLabel: (node, checked) => `${checked ? 'Bỏ chọn' : 'Hoàn thành'} mục: ${node.textContent || 'Mục mới'}` } }),
    Highlight.configure({ multicolor: true }),
    SafeImage.configure({ allowBase64: true, resize: { enabled: true, alwaysPreserveAspectRatio: true, minWidth: 64, minHeight: 32 } }),
    Indent, TableAppearance,
  ];
}
