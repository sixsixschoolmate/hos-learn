/**
 * 将元素转化为canvas元素
 * 通过 放大 提高清晰度
 * width为内容宽度
 * @param {HTMLElement} element
 * @param {number} width
 * @returns
 */
export function toCanvas(element: HTMLElement, width: number): Promise<{
    needSplit: boolean;
    height: number;
    width?: undefined;
    data?: undefined;
} | {
    width: number;
    height: number;
    data: string;
    needSplit?: undefined;
}>;
/**
 * 添加页眉
 * @param {HTMLElement} header ele
 * @param {jsPDF} pdf pdf
 * @param {number} contentWidth 宽度
 */
export function addHeader(header: HTMLElement, pdf: jsPDF, contentWidth: number): Promise<void>;
/**
 * 添加页脚
 * @param {number} total 总页数
 * @param {number} pageNum 当前页
 * @param {HTMLElement} footer ele
 * @param {jsPDF} pdf pdf
 * @param {number} contentWidth 宽度
 * @param {string} pageNowClass 当前页码class
 * @param {string} pageTotalClass 总页码class
 */
export function addFooter(total: number, pageNum: number, footer: HTMLElement, pdf: jsPDF, contentWidth: number, pageNowClass: string, pageTotalClass: string): Promise<void>;
/**
 * 向pdf添加图片，从左上角计算
 * 如果需要将图片裁剪可以设置x或者y为负数，相当于图片左上角超出了pdf区域来实现裁剪
 * @param {number} x 横坐标，正数向右计算
 * @param {number} y 纵坐标，正数向下计算
 * @param {jsPDF} pdf pdf
 * @param {object} data canvas数据
 * @param {number} width 宽度
 * @param {number} height 高度
 */
export function addImage(x: number, y: number, pdf: jsPDF, data: object, width: number, height: number): void;
/**
 * 增加空白遮挡
 * @param {number} x 横坐标
 * @param {number} y 纵坐标
 * @param {number} width 宽度
 * @param {number} height 高度
 * @param {jsPDF} pdf pdf
 */
export function addBlank(x: number, y: number, width: number, height: number, pdf: jsPDF): void;
export const A4_WIDTH: 595.266;
export const A4_HEIGHT: 841.8762;
export const MAX_CANVAS_HEIGHT: 42000;
/** 该元素直接另起一页（如果不是第一页） */
export const BREAK_PAGE_CLASS: "pdf-break-page";
/** 不需要计算子元素，允许跨页的 */
export const NORMAL_FINAL_CLASS: "pdf-not-calc-height";
/** 不需要计算子元素，不允许跨页（空间不够整体放到下一页） */
export const GROUP_FINAL_CLASS: "pdf-not-calc-height-group";
/** 有滚动条的元素, 会先移除滚动效果全部展开, 渲染后再恢复 */
export const SCROLL_CLASS: "pdf-scroll";
/** 页脚当前页数元素对应class */
export const FOOTER_PAGE_NOW_CLASS: "pdf-footer-page";
/** 页脚总页数元素对应class */
export const FOOTER_PAGE_TOTAL_CLASS: "pdf-footer-page-total";
export function getMargin(element: HTMLElement): {
    top: number;
    bottom: number;
};
export function getElementCanvasHeight(element: HTMLElement): number;
export function isElementOverflowCanvas(element: HTMLElement): boolean;
export function getElementTop(el: HTMLElement): number;
export function updateNomalElPos(top: number, { baseTop, pages, originalPageHeight, height, leaf }: {
    baseTop: number;
    pages: number[];
    originalPageHeight: number;
    height: number;
    leaf: boolean;
}): void;
export function updateCrossPos(top: number, { baseTop, pages, originalPageHeight, height }: {
    baseTop: number;
    pages: number[];
    originalPageHeight: number;
    height: number;
}): void;
import jsPDF from 'jspdf';
//# sourceMappingURL=util.d.ts.map