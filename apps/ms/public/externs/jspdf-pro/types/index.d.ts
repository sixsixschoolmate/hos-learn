export function createPDF(element: HTMLElement): Html2Pdf;
/**
 * @property {HTMLElement} #element
 * @property {HTMLElement} data.header
 */
declare class Html2Pdf {
    /**
     * 创建导出类
     * @param {HTMLElement} element 要导出pdf的元素
     */
    constructor(element: HTMLElement);
    /**
     * 设置默认控制class
     * @param {"BREAK_PAGE_CLASS" | "NORMAL_FINAL_CLASS" | "GROUP_FINAL_CLASS" | "SCROLL_CLASS" | "FOOTER_PAGE_NOW_CLASS" | "FOOTER_PAGE_TOTAL_CLASS"} type 类型
     * @param {string} value 样式class
     * @returns this
     */
    aliaClass(type: "BREAK_PAGE_CLASS" | "NORMAL_FINAL_CLASS" | "GROUP_FINAL_CLASS" | "SCROLL_CLASS" | "FOOTER_PAGE_NOW_CLASS" | "FOOTER_PAGE_TOTAL_CLASS", value: string): this;
    /**
     * 设置在pdf中的宽度，应当小于595.266(即A4尺寸pdf宽度像素)，如果小于最大宽度会居中显示
     * @param {number} width 宽度, 默认550
     * @returns this
     */
    contentWidth(width: number): this;
    /**
     * 设置边距，如果只有left或right其中一个则宽度以contentWidth(width)为准并计算右边距。如果left right都有则自动计算内容宽度。上下边距默认0
     * @param {object} param 边距 单位像素
     * @param {"pdf"|"html"} param.unitMode 单位模式 pdf或者html，默认pdf
     * @param {number} param.left 左边距
     * @param {number} param.right 右边距
     * @param {number} param.top 上边距
     * @param {number} param.bottom 下边距
     */
    margin({ left, right, top, bottom, unitMode }: {
        unitMode: "pdf" | "html";
        left: number;
        right: number;
        top: number;
        bottom: number;
    }): this;
    /**
     * 设置页眉
     * @param {HTMLElement} header 页眉元素
     * @param {object} opt 配置
     * @param {number} opt.skipPage 要跳过的页数(不渲染页眉)，跳过前几页
     * @returns this
     */
    header(header: HTMLElement, opt?: {
        skipPage: number;
    }): this;
    /**
     * 设置页脚
     * @param {HTMLElement} footer footer
     * @param {object} opt 配置
     * @param {string} opt.pageNumSelector pageNumSelector当前页选择器
     * @param {string} opt.pageTotalSelector 总页码选择器
     * @param {number} opt.skipPage 要跳过的页数(不渲染页脚)
     * @returns this
     */
    footer(footer: HTMLElement, opt?: {
        pageNumSelector: string;
        pageTotalSelector: string;
        skipPage: number;
    }): this;
    /**
     * 获取元素的canvas高度
     * @param {HTMLElement} element 当前元素
     * @returns {Promise<number>} 高度
     */
    getElementCanvasHeight(element: HTMLElement): Promise<number>;
    /**
     * 设置进度回调函数
     * @param {(pageNum: number, currentPx: number, allPx: number) => void} progressCallback 回调
     */
    onProgress(progressCallback: (pageNum: number, currentPx: number, allPx: number) => void): this;
    /**
     * 设置过滤器
     * @param {"isLeafWithoutDeepFilter" | "isLeafWithDeepFilter"} type 过滤器类型
     * @param {(clz: string) => boolean} filter 过滤器
     * @returns this
     */
    setClassControlFilter(type: "isLeafWithoutDeepFilter" | "isLeafWithDeepFilter", filter: (clz: string) => boolean): this;
    /**
     * 对指定元素渲染pdf
     * @param {{element: HTMLElement, baseTop?: number, justCalc?: boolean }} opt baseTop - 当前元素距离顶部高度
     * @returns
     */
    printElement(opt: {
        element: HTMLElement;
        baseTop?: number;
        justCalc?: boolean;
    }): Promise<number>;
    /**
     * 进度
     * @param {number} height 当前页高度
     */
    triggerPageRender(height: number): void;
    /**
     * 设置是否强制获取总页 默认false。仅对于超长内容有效(高度约大于3000像素的)
     * @param {boolean} force 是否强制获取总页
     */
    forcePageTotal(force: boolean): this;
    assertExport(): void;
    /**
     * 导出文件
     * @param {string} fileName 文件名 默认"导出.pdf"
     * @returns 导出
     */
    toPdf(fileName: string): Promise<jsPDF>;
    styleCheck(): void;
    /**
     * 获取pdf实例
     * @returns pdf实例
     */
    getPDF(): jsPDF;
    /**
     * 执行渲染
     * @param {boolean} force 是否强制渲染，如果执行过一次render需要重新渲染到pdf则设置为true
     * @returns Promise<Html2Pdf>
     */
    render(force?: boolean): Promise<this>;
    #private;
}
import jsPDF from 'jspdf';
export {};
//# sourceMappingURL=index.d.ts.map