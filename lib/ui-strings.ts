// The words the site's own code writes, in every language the site serves.
//
// Page copy lives in content/*.json. Everything else a visitor reads comes
// from here: a tool's labels, buttons, placeholders, progress and result
// states, error messages and their fixes, aria-labels, the header's and the
// footer's own words. A component never writes a sentence inline.
//
// How a page uses it: the page (a server component) knows its language
// (the resolved locale's code, or siteConfig.language) and passes
// `uiStringsFor(language)` to its "use client" tool as a prop; the tool
// renders `t.someKey`. This module imports nothing, so a client component
// that does import it ships only these strings, never lib/site-config.json.
// A new language is then a data change: add its entry below and its pages
// under /{code}/, and no component changes.
//
// The site's to write and extend: the starter ships it empty.

/** Every string the site's code uses, in the primary language. */
const primary = {
  viewScope:"查看未匹配原因",period: "税款所属期",
  period_24a: "2024 年第一季度",
  period_24b: "2024 年第二季度",
  period_24c: "2024 年第三季度",
  period_24d: "2024 年第四季度",
  period_27a: "2027 年第一季度",
  period_27b: "2027 年第二季度",
  period_27c: "2027 年第三季度",
  period_27d: "2027 年第四季度",
  period_other: "其他月份或季度",
  region: "申报地区",
  region_sh: "上海",
  region_other: "其他地区",
  scene: "申报场景",
  sceneQuestion: "财务软件每月结账，增值税也要按月申报吗？",
  sceneAnswer: "不一定。比如店里每月底都在财务软件里结账，仍可能按季申报增值税。结账频率不能用来判断申报周期。上海小规模纳税人请先登录电子税务局，核对本户的增值税纳税期限。确认按季申报、本期属于常规申报且适用新表后，再选“小规模纳税人增值税按季常规申报（已确认适用新表）”。工具会按税款所属期、申报地区和申报场景匹配备料清单。拿不准时，选“纳税人类别或适用申报表不确定”，查看核实去向。",
  scene_regular: "小规模纳税人增值税按季常规申报（已确认适用新表）",
  scene_unknown: "纳税人类别或适用申报表不确定",
  scene_other: "其他申报场景",
  skip:"跳至主要内容", menu:"菜单", credit:"由 ShipSite 构建", check:"核对本期材料", select:"请选择", heading:"核对本期资料", hint:"只在浏览器内核对，无需上传票据。", missing:"请先选择", loading:"正在读取清单", retry:"重试", error:"未能读取清单，请重试或查阅官方出处。",
  scopeOutside:"仅覆盖上海，其他地区不套用清单。", scopeUnknown:"纳税人类别或适用表不确定，请先向主管税务机关核实。", scopeOther:"仅覆盖已确认适用新表的小规模纳税人按季常规申报，不适用于更正、逾期或注销等业务。", scopePeriod:"本期没有匹配版本。新表自 2027 年 1 月 1 日起施行，不追溯套用。", scopeBoundary:"2027 年第一季度涉及新表适用边界，请先向主管税务机关核实。",
  title:"本期核对结果", preview:"（预览）", previewNote:"所属期未到，仅供提前准备。", version:"上海小规模季报新表版", issued:"总局2026年第24号公告", pilot:"上海试点公告", explanation:"官方解读", verified:"2026-12-12 核验", print:"打印当前结果", reset:"重新核对", editScope:"修改申报条件（改选后清空勾选）", ready:"已备好", missingItems:"待补", pending:"待确认", empty:"暂无", business:"业务信息表：登记信息和业务标签", prefill:"预填信息核对", sales:"本期未开票销售记录", balance:"首次使用新表的上期期末余额结转资料", unknown:"不确定", applies:"涉及，待补", done:"涉及，已备好", excluded:"不涉及", excludedTitle:"已排除", confirm:"条件不清时，向主管税务机关核实是否涉及及准备要求。", next:"可查正式办理指引", note:"准备记录不代表已申报。", materials:"勾选已核对的事项", shortScene:"小规模按季，已确认新表", shortUnknown:"类别或表格不确定", more:"如何核对", quarter:"申报准备清单", noScope:"未匹配清单",

  // toolErrorTooLarge: "This file is over {limit}. Trim it or pick a smaller one.",
} satisfies Record<string, string>;

export type UiStringKey = keyof typeof primary;
export type UiStrings = Record<UiStringKey, string>;

/** Each secondary language, keyed by its locale code ("es", "pt"). Written
 * for that market, not translated word for word: its examples, units and
 * genres are the ones its visitors know. A key left out shows the primary
 * text, which QA reports on that locale's pages. */
const translations: Record<string, Partial<UiStrings>> = {
};

/** The strings of one language, the primary text filling any key it lacks. */
export function uiStringsFor(language: string): UiStrings {
  const code = (language || "").trim().toLowerCase();
  const own = translations[code] ?? translations[code.split("-")[0]] ?? {};
  return { ...primary, ...own } as UiStrings;
}

/** Fill "{name}" slots: formatMessage(t.toolErrorTooLarge, { limit: "50 MB" }). */
export function formatMessage(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (slot, name: string) => (name in values ? String(values[name]) : slot));
}

/** A number as this language writes it (1,234.5 or 1.234,5). */
export function formatNumber(value: number, language: string, options?: Intl.NumberFormatOptions): string {
  return new Intl.NumberFormat(language || "en", options).format(value);
}

/** A price in its own currency, as this language writes it (R$ 29,90, 9,99 €). */
export function formatPrice(amount: number, currency: string, language: string): string {
  return new Intl.NumberFormat(language || "en", { style: "currency", currency }).format(amount);
}
export const desk={message:'留言内容',email:'回复邮箱',send:'提交留言',sending:'正在提交…',required:'请填写留言内容。',sent:'留言已保存。请留意回复邮箱。',limit:'留言过于频繁，请稍后再试。',failed:'未确认保存，请检查邮箱和网络后重试。',noCharges:'本站目前只开放免费清单。税款退付请咨询主管税务机关。',payment:'订阅与退款条件',billing:'联系本站核对订单',month:'月付',year:'年付',soon:'暂未开放',free:'免费核对清单',faq:'常见问题'};
