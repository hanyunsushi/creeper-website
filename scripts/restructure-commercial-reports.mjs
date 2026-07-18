import { readFileSync, writeFileSync } from "node:fs";
import { load } from "cheerio";

const file = new URL("../public/opendesign-landing/docs.html", import.meta.url);
const source = readFileSync(file, "utf8");
const accessDate = "2026-07-17";
const version = "2026-07-17-commercial-v2";

const ref = (slug, index) =>
  `<a class="ra-cite numeric" href="#${slug}-ref-${String(index).padStart(2, "0")}" aria-label="参考文献 ${index}">[${index}]</a>`;

const unitTable = (title, rows) => `
  <figure class="ra-table ra-unit-economics" data-analysis-framework="unit-economics">
    <figcaption class="ra-table__caption">${title}</figcaption>
    <div class="ra-table__scroll"><table class="ra-table__table"><thead><tr>
      <th class="ra-table__cell--left">分析项</th><th class="ra-table__cell--left">定义</th><th class="ra-table__cell--left">决策用途</th>
    </tr></thead><tbody>${rows
      .map(
        ([name, definition, decision]) =>
          `<tr><td class="ra-table__cell--left">${name}</td><td class="ra-table__cell--left">${definition}</td><td class="ra-table__cell--left">${decision}</td></tr>`,
      )
      .join("")}</tbody></table></div>
  </figure>`;

const synthesis = (thesis, mechanism, evidence, inference, implication, limitation, extra = "") => `
  <div class="ra-chapter-synthesis" data-analysis-chain="mechanism-evidence-inference-implication-limitation">
    <p class="ra-chapter-synthesis__thesis">${thesis}</p>
    <dl class="ra-analysis-chain">
      <div><dt>机制</dt><dd>${mechanism}</dd></div>
      <div><dt>证据</dt><dd>${evidence}</dd></div>
      <div><dt>推论</dt><dd>${inference}</dd></div>
      <div><dt>经营含义</dt><dd>${implication}</dd></div>
      <div><dt>限制</dt><dd>${limitation}</dd></div>
    </dl>
    ${extra}
  </div>`;

const reports = {
  "personal-ip": {
    sourceRefs: [2, 2, 2, 2, 11],
    citations: {
      "01": [1, 2, 3], "02": [1, 2], "03": [2, 12, 14], "04": [2, 3, 4],
      "05": [5, 6, 7], "06": [8, 9], "07": [10, 11], "08": [5, 8, 10],
      "09": [16, 17, 18, 19], "10": [4, 16], "11": [12, 13, 14, 15], "12": [1, 2, 12, 14],
    },
    chapters: [
      {
        title: "执行摘要与研究边界",
        old: ["01", "02"],
        intro: synthesis(
          `个人 IP 已从流量获取问题转为经营系统问题。短视频覆盖接近饱和，而账号供给持续扩张；两类口径不能相除，却共同说明“会发布”不再构成稀缺能力。${ref("personal-ip", 1)}${ref("personal-ip", 2)}`,
          "推荐系统降低分发门槛，同时放大同质供给；商业价值因此从一次曝光转向栏目复访、关系沉淀与交易承接。",
          "用户规模、账号规模、交易规模和机构数量来自不同统计对象与年份，必须先审口径再比较。",
          "行业机会不是再寻找一个普适流量红利，而是在具体人群与问题上建立可重复的信任优势。",
          "先定义服务对象、内容任务和商业单元，再选择平台、产能和合作组织。",
          "公开资料不支持统一的个人 IP 市场规模，也不能由 GMV 反推创作者收入。",
        ),
      },
      {
        title: "产业结构、价值链与商业模式",
        old: ["03", "04"],
        intro: synthesis(
          "个人 IP 的价值链并非“内容换流量”一条线，而是选题、生产、分发、关系、交易、履约与治理的连续系统；任何一段失效都会让上游流量无法形成净收入。",
          "平台提供分发和交易基础设施，创作者提供可信表达，机构提供规模化能力，品牌与用户通过支付验证价值。",
          "网络视听供给、直播交易与 AI 内容标识制度同时扩张，说明生产效率、商业化和治理成本正在同步上升。",
          "越接近交易和履约，越不能只用播放量评价价值；应把复访、有效咨询、净成交与风险成本纳入同一模型。",
          "围绕一个可验证问题搭建栏目、证据、产品和服务，而不是先扩平台矩阵再寻找收入。",
          "产业公开数据多在平台或行业总量层级，无法代表单个账号的收入分布。",
        ),
      },
      {
        title: "平台竞争：分发、关系与交易控制",
        old: ["05", "06", "07", "08"],
        intro: synthesis(
          "抖音、小红书与 B 站不是同一漏斗的三个流量入口，而是三套不同的分发控制、内容半衰期、关系强度和交易基础设施。平台选择应回答“哪种证据最容易被目标用户发现并转化”，而非只比较月活。",
          "抖音强化即时推荐与交易，小红书强化搜索和决策证据，B 站强化中长内容与社区复访。",
          "三平台官方披露和财报支持其基础设施差异，但不提供可直接横比的创作者平均收入。",
          "同一 IP 应确定一个主平台承担核心发现机制，其余平台承担验证、沉淀或再分发，而不是复制同一内容。",
          "按内容任务分配平台：发现、解释、关系和交易分别设置指标与复盘周期。",
          "算法权重与商业产品持续变化，结论是机制比较，不是永久的平台排名。",
        ),
      },
      {
        title: "机构化与单位经济",
        old: ["09", "10"],
        intro: synthesis(
          `机构的价值只能用增量贡献衡量：它是否提高有效产出、商务转化和治理质量，并且增量收入超过分成、协调与控制权成本。MCN 研究表明机构参与算法解释与生产组织，但不能推出固定增长率。${ref("personal-ip", 16)}${ref("personal-ip", 17)}`,
          "专业化通过分工、测试和商务网络降低单次交付成本，也可能增加协调摩擦与权利让渡。",
          "现有研究能解释组织机制，公开数据不足以证明签约后的统一因果增量。",
          "是否签机构不是规模身份判断，而是“当前瓶颈能否被更低成本解决”的 make-or-buy 决策。",
          "先用自身 90 天数据建立基线，再比较机构方案带来的净贡献与风险变化。",
          "缺少真实合同、分账与账号后台数据时，只能给出变量模型，不能给出收益承诺。",
          unitTable("单位经济守门：以一个 90 天栏目周期或一项商业合作为 unit", [
            ["单位收入", "实收商单、佣金、订阅、服务或授权收入", "区分成交额、确认收入与到账现金"],
            ["可变成本", "制作、投放、平台服务、机构分成、版权、税费、退款与履约", "所有随 unit 增加的成本必须进入贡献利润"],
            ["贡献利润", "单位收入减全部可变成本", "贡献为正后才讨论扩量；贡献不等于净利润"],
            ["规模条件", "固定成本覆盖、创作者时间、质量稳定性与权利控制", "明确哪些成本会随规模下降，哪些不会"],
          ]),
        ),
      },
      {
        title: "资产治理与风险",
        old: ["11"],
        intro: synthesis(
          "个人 IP 的核心资产同时存在于账号权限、内容版权、商标、数据、合同关系和公众信任中。增长越快，任何一项权属不清都可能把经营成果变成退出成本。",
          "平台账号是访问权，内容与商标是知识产权，用户数据与交易记录受平台和法律共同约束。",
          "直播电商、涉税信息和 AI 标识规则强化了经营主体、数据留痕与内容标识责任。",
          "治理不是增长后的后台工作，而是决定资产能否迁移、融资、合作和持续经营的前置条件。",
          "合同逐项约定账号控制、素材权利、数据访问、分账、排他、违约和退出交接。",
          "法规与平台规则按业务类型变化，高风险品类需单独法律审查。",
        ),
      },
      {
        title: "2026-2028 情景与行动优先级",
        old: ["12"],
        intro: synthesis(
          "未来三年的关键变量不是用户是否继续看内容，而是平台分发波动、AI 供给增速、商业披露与交易监管如何改变信任成本。策略应围绕可逆投资和阶段门槛组织。",
          "供给自动化压低普通内容价值，监管提高交易与声明成本，平台进一步控制分发和交易接口。",
          "现有政策与平台披露能确认方向，但无法精确预测单个平台的流量或收入。",
          "最稳健的资产是可复用知识、可识别人群、可迁移联系和正向单位经济，而不是单一平台排名。",
          "按季度设停止、继续、扩大三个决策门槛，只有证据和净贡献同时改善才增加固定成本。",
          "情景不是预测值；每个账号都应以真实后台、合同和成本数据更新判断。",
        ),
      },
      {
        title: "方法、限制与参考文献",
        old: ["13"],
        intro: synthesis(
          "本报告采用官方统计与监管文件优先、平台披露其次、同行评议研究用于解释机制的证据层级。所有分析结论都应能回到来源、推理链或明确假设。",
          "先定义口径，再比较机制，最后把结论转换为经营变量和决策门槛。",
          "事实、平台自述、学术发现与本文推断分层呈现。",
          "证据支持方向性判断，不支持伪造统一收入、报价或增长率。",
          "使用时以自身数据替换情景变量，并记录版本与访问日期。",
          "公开资料存在时点、样本与平台选择偏差；未来更新可能改变结论。",
        ),
      },
    ],
  },
  "medical-content": {
    sourceRefs: [1, 8],
    extraReferences: [
      {
        text: "Federal Trade Commission. Staff warning letters to trade associations and influencers concerning undisclosed sweetener endorsements [EB/OL]. 2023.",
        url: "https://www.ftc.gov/business-guidance/blog/2023/11/staff-warning-letters-trade-associations-influencers-convey-some-salty-words-about-sweetener-posts",
      },
    ],
    citations: {
      "01": [1, 2], "02": [3, 4, 5, 6], "03": [1, 2], "04": [3, 4, 5, 7],
      "05": [3, 5, 6], "06": [6, 8], "07": [3], "08": [3, 12],
      "09": [3, 4], "10": [5, 6], "11": [8, 9, 10, 11], "12": [13, 14], "13": [3, 4, 5],
    },
    chapters: [
      {
        title: "执行摘要、市场边界与需求",
        old: ["01", "02", "03"],
        intro: synthesis(
          `医疗与医美内容的商业价值来自降低信息不对称，但它同时受专业责任、广告责任和平台传播机制约束。互联网医疗使用规模与健康素养数据说明需求真实存在，却不能证明流量本身能形成安全转化。${ref("medical-content", 1)}${ref("medical-content", 2)}`,
          "用户在高不确定决策中需要解释、比较和风险提示；专业身份能提高信任，也放大错误信息的损害。",
          "官方用户数据、健康素养与监管文件共同界定需求和责任边界。",
          "行业竞争的核心不是谁更像医生，而是谁能持续提供可核验、不过度承诺且可转诊的证据。",
          "先区分科普、机构传播、医美获客和个人经验，再定义各自目标与禁止事项。",
          "用户规模不等于付费意愿，健康素养指标也不能直接归因于内容账号。",
        ),
      },
      {
        title: "责任结构、监管与医美分界",
        old: ["04", "05", "06"],
        intro: synthesis(
          `医疗科普、医疗广告和医美获客虽然共用内容渠道，却属于不同责任结构。监管要求身份、来源、广告边界与风险信息可追溯，因此不能以“教育内容”包装实际交易诱导。${ref("medical-content", 3)}${ref("medical-content", 5)}${ref("medical-content", 6)}`,
          "医疗信息影响健康决策，商业利益会改变表达激励；认证、备案和广告规则用于降低误导风险。",
          "网信、卫健与市场监管文件分别覆盖自媒体科普、专业行为和广告/医美经营。",
          "同一账号必须把专业判断、商业关系和服务主体拆开呈现，避免责任主体模糊。",
          "建立发布前责任矩阵：谁审稿、谁声明、谁承接、谁保存证据、谁处理不良反馈。",
          "具体医疗建议仍需执业判断；报告不能替代法律或临床意见。",
        ),
      },
      {
        title: "平台适配与证据型内容系统",
        old: ["07", "08"],
        intro: synthesis(
          "平台差异主要决定用户在何处发现、停留和复核信息；证据质量则决定内容能否跨越平台噪声。医疗内容不应为了短时完播率压缩适用条件、反例和风险信息。",
          "推荐平台放大即时触达，搜索平台承接决策问题，长内容平台容纳证据和复杂解释。",
          "监管要求来源和资质可核验，WHO 的 infodemic 框架说明高传播不等于高质量。",
          "内容系统应围绕问题、证据等级、适用边界、行动建议和复核入口设计，而不是围绕平台时长倒推结论。",
          "每篇内容保留来源卡、审稿记录、版本号与纠错入口，跨平台只改变表现形式。",
          "平台算法和用户样本不透明，不能把互动率直接解释为知识质量或临床效果。",
        ),
      },
      {
        title: "运营组织与风险调整后单位经济",
        old: ["09", "10"],
        intro: synthesis(
          "医疗内容经营不能只计算制作成本和线索收入；专业审校、资质验证、素材权利、投诉处理、退款和潜在风险都属于 unit economics。忽略这些成本会把高风险获客误判为高利润。",
          "专业运营能提高稳定性，但商业目标可能挤压证据完整性，因此需要独立审校和否决权。",
          "监管与行业案例证明风险成本真实存在，但公开资料不支持统一转化率或事故概率。",
          "应以风险调整后贡献利润而非毛线索量评价运营方案。",
          "把一个完成的内容到咨询/服务链路定义为 unit，逐项记录实收、工时、审校、履约、退款和风险准备。",
          "没有内部运营数据时只能展示变量，不能给出行业平均利润。",
          unitTable("医疗内容单位经济：以一个完成的内容—咨询—履约链路为 unit", [
            ["单位收入", "已确认且可归因的服务、合作或内容收入", "剔除未履约订单和无法归因的 GMV"],
            ["专业成本", "资料检索、专业审校、资质核验和版本维护", "不能因规模扩大而取消必要审核"],
            ["履约与风险成本", "客服、转诊、退款、投诉、版权和风险准备", "计算风险调整后贡献而非表面毛利"],
            ["扩大条件", "贡献为正、证据质量稳定、纠错闭环有效", "任一守门失败先停止扩量"],
          ]),
        ),
      },
      {
        title: "国际比较与研究证据",
        old: ["11", "12"],
        intro: synthesis(
          `海外规则共同强调商业披露、风险与收益同时呈现、专业身份责任以及对错误信息的治理。医美平台研究进一步提示：热门内容可能缺少风险、资质和替代方案。${ref("medical-content", 9)}${ref("medical-content", 10)}${ref("medical-content", 13)}${ref("medical-content", 14)}`,
          "国际监管通过披露和专业行为规范降低信息不对称，不以平台热度替代内容真实性。",
          "FTC、FDA、GMC 与同行评议研究覆盖不同市场和样本，方向一致但法律适用范围不同。",
          "国际经验适合用于建立最低披露与证据标准，不适合直接复制监管条款或用户转化均值。",
          "把重大关系、风险信息、专业资质和证据来源放在用户实际决策路径中，而不是藏在页尾。",
          "海外样本的平台文化、医疗体系和法律环境不同，结论只能作为机制参照。",
        ),
      },
      {
        title: "战略选择、治理与行业展望",
        old: ["13"],
        intro: synthesis(
          "未来竞争将同时提高内容证据门槛和组织治理门槛。最可持续的路径不是扩大所有流量入口，而是在明确责任边界内建立一套可审计的知识生产与服务协同系统。",
          "AI 降低生产成本，监管提高核验成本，专业信任成为更稀缺的约束。",
          "现有政策能确认治理方向，但技术与平台规则仍会变化。",
          "拥有证据库、审校机制、纠错能力和风险调整后正贡献的组织将更能穿越平台变化。",
          "按风险等级配置审校和发布门槛，以季度复盘证据质量、有效帮助和净贡献。",
          "行业预测不是临床或监管承诺，具体业务需持续更新规则库。",
        ),
      },
      {
        title: "方法、限制与参考文献",
        old: ["14"],
        intro: synthesis(
          "本报告将官方监管与统计作为事实基线，平台和行业材料用于机制说明，同行评议研究用于检验内容质量问题；不同证据不混用为统一市场规模。",
          "按业务责任分段，再比较需求、平台、运营和风险调整后经济性。",
          "所有关键数字与规则连接到编号来源，来源图保留原始页面证据。",
          "分析强调因果边界，不以相关性或热门样本推断临床效果。",
          "落地时需加入机构自身投诉、退款、审校和服务数据。",
          "公开研究存在平台选择、时点和样本偏差。",
        ),
      },
    ],
  },
  "silver-economy": {
    sourceRefs: [1, 2, 9],
    urlReplacements: {
      "https://www.gov.cn/zhengce/content/202401/content_6926088.htm":
        "https://www.gov.cn/zhengce/zhengceku/202401/content_6926088.htm",
    },
    citations: {
      "01": [1, 2], "02": [4], "03": [1, 2], "04": [4], "05": [4, 5],
      "06": [2], "07": [11], "08": [12, 13, 14], "09": [4], "10": [5, 6],
      "11": [5, 6], "12": [7, 8, 9, 10], "13": [1, 4, 10],
    },
    chapters: [
      {
        title: "执行摘要、边界与需求分化",
        old: ["01", "02"],
        intro: synthesis(
          `银发经济的增长来自人口结构变化，但商业机会由健康状态、数字能力、支付者和照护关系共同决定。60 岁以上人口规模与互联网使用率必须并列理解，不能把“人口更多”直接翻译成“线上购买更多”。${ref("silver-economy", 1)}${ref("silver-economy", 2)}`,
          "年龄增长改变需求结构，数字接入改变触达方式，家庭分工改变最终决策者。",
          "国家统计与 CNNIC 提供人口和使用率基线，政策文件定义银发经济的供给范围。",
          "有效市场必须按能力、角色和场景拆分，而不是用单一老年标签估算。",
          "先定义用户、付款者、照护者与推荐者，再决定内容、渠道和服务。",
          "宏观人口比例无法直接推导品类规模、转化率或支付意愿。",
        ),
      },
      {
        title: "人群、家庭决策与政策供给",
        old: ["03", "04"],
        intro: synthesis(
          `银发消费往往是多角色决策：使用者关注尊严与便利，付款者关注价值，照护者关注风险，专业推荐者关注适用性。政策把银发经济扩展到产品、服务、健康、文旅和适老化，要求供给跨越单一带货场景。${ref("silver-economy", 4)}`,
          "身体能力、认知负荷和家庭协作共同决定信息获取、比较与履约方式。",
          "人口、互联网使用与政策供给目录分别描述需求底盘、渠道条件和产业边界。",
          "品牌 IP 的最小受众单位不是一个年龄段，而是一个具体决策场景中的角色组合。",
          "建立年龄/能力 × 决策角色矩阵，并为每个场景设计信息、服务和人工支持。",
          "公开数据缺少角色交叉分布，分层属于经营模型而非官方人口分类。",
        ),
      },
      {
        title: "品牌 IP、平台与叙事系统",
        old: ["05", "06", "07", "08"],
        intro: synthesis(
          `银发品牌 IP 可以由老年创作者、专业人士、机构、照护者或品牌主理人承担；可信度来源不同，不能用同一“年轻化”模板。海外 granfluencer 研究显示主体性与积极自我呈现具有价值，但仍受平台样本限制。${ref("silver-economy", 12)}${ref("silver-economy", 13)}${ref("silver-economy", 14)}`,
          "身份位置决定可讲述经验，平台机制决定被谁发现，叙事框架决定是否强化年龄偏见。",
          "政策、年龄歧视研究与创作者研究共同支持尊重主体性和场景化表达。",
          "最有效的 IP 不是“替老年人说话”，而是让合适主体在可验证边界内解释真实问题。",
          "按发现、解释、持续关系和服务承接分配平台；内容保留本人视角、限制与行动入口。",
          "海外研究不能直接推导中国平台的增长或收入。",
        ),
      },
      {
        title: "运营协同与消费者保护",
        old: ["09", "10"],
        intro: synthesis(
          `专业运营的价值应从流量孵化转向服务协同：适老表达、人工支持、资质核验、订单履约和家属沟通。私域健康营销案例说明，关系信任若缺少披露和审核，反而会放大损害。${ref("silver-economy", 5)}${ref("silver-economy", 6)}`,
          "高信任、低信息透明度和跨角色付款使银发场景更易发生误导与售后冲突。",
          "监管风险提示与典型案例提供了具体失效路径。",
          "运营能力应以降低理解成本和履约风险评价，而不是只看引流数量。",
          "将资质、价格、退款、适用条件、家属确认和投诉升级写入标准流程。",
          "案例用于识别风险，不代表所有私域或健康服务均存在同等问题。",
        ),
      },
      {
        title: "适老服务的单位经济",
        old: ["11"],
        intro: synthesis(
          "银发业务的单位经济必须覆盖适老设计、人工解释、支付协助、退换货和风险准备。若这些成本被当作一次性公益投入，规模扩大往往会让服务质量下降而非利润改善。",
          "复杂决策和数字障碍增加每单服务时间，错误承诺与不适配产品增加退款和投诉。",
          "监管案例能确认风险类别，但行业没有统一的服务成本与退款率。",
          "高毛利商品未必有高贡献利润；能够减少误购和重复解释的流程才可能产生规模效应。",
          "以一个完整订单或一次完成服务为 unit，记录所有人工、适配、售后和风险成本。",
          "必须使用自身订单、工时和退款数据，不能套用泛电商平均值。",
          unitTable("银发业务单位经济：以一个完整订单或一次服务履约为 unit", [
            ["单位收入", "实际到账的商品、订阅、服务或合作收入", "区分付款者与使用者，剔除退款"],
            ["适老与服务成本", "可读性、人工解释、支付协助、交付和家属沟通", "识别不会随规模自动下降的人工成本"],
            ["风险成本", "退换货、投诉、资质、误用与声誉准备", "避免用表面毛利掩盖高风险"],
            ["规模条件", "贡献为正且服务质量、投诉率和复购稳定", "先优化流程，再扩渠道与投放"],
          ]),
        ),
      },
      {
        title: "国际比较、情景与战略选择",
        old: ["12", "13"],
        intro: synthesis(
          `日本高龄化、联合国老龄化框架与 AARP 长寿经济说明：银发机会贯穿工作、健康、家庭、金融与消费，不是单一“老年商品”赛道。${ref("silver-economy", 7)}${ref("silver-economy", 9)}${ref("silver-economy", 10)}`,
          "寿命延长和代际关系改变需求持续时间，多市场制度差异改变服务责任。",
          "国际统计和研究提供方向性参照，但年龄口径、社会保障和消费体系不同。",
          "战略应从销售老年产品转向解决长寿社会中的具体任务，并明确谁使用、谁付款、谁承担风险。",
          "优先选择需求高频、责任可控、服务可标准化且单位贡献可验证的场景。",
          "跨国比例和经济影响估计不能直接折算为中国品牌收入。",
        ),
      },
      {
        title: "方法、限制与参考文献",
        old: ["14"],
        intro: synthesis(
          "本报告将人口统计、政策、监管案例、国际组织与同行评议研究分层使用；人口事实用于定义边界，案例用于识别风险，研究用于解释机制。",
          "年龄/能力与家庭角色双维分层连接宏观人口和实际决策。",
          "关键数字、国际比较和风险判断均链接编号来源。",
          "分析避免把银发群体处理为单一 persona，也不从人口比例推导收入。",
          "落地时需要补充具体品类、地区、服务工时和订单数据。",
          "跨国统计口径、平台样本与未来政策变化构成主要限制。",
        ),
      },
    ],
  },
  "xiaohongshu-micro-creators": {
    sourceRefs: [1, 4, 7],
    citations: {
      "01": [10, 11, 12, 13, 14], "02": [1], "03": [1, 10, 12], "04": [12, 13, 14],
      "05": [1, 2, 3, 4, 5, 6], "06": [1], "07": [10, 11], "08": [2, 3, 4, 5, 6],
      "09": [1], "10": [1, 7, 8], "11": [4, 5, 6, 9], "12": [7, 8], "13": [1],
    },
    chapters: [
      {
        title: "执行摘要与研究边界",
        old: ["01", "02"],
        intro: synthesis(
          `小体量博主不是大博主的早期缩小版，而是一种不同的经营结构：覆盖较小，但细分需求密度、生活经验、互动响应和协调成本可能更优。相关影响者研究支持可信度、认同与产品匹配的重要性，却不能提供小红书统一收入均值。${ref("xiaohongshu-micro-creators", 10)}${ref("xiaohongshu-micro-creators", 11)}${ref("xiaohongshu-micro-creators", 12)}`,
          "平台推荐和搜索负责发现，内容证据形成信任，主页与系列形成关系，商业入口完成交易。",
          "平台官方角色、国际机制和同行评议研究分别说明基础设施与影响机制。",
          "小体量优势成立的条件是问题足够窄、经验真实、响应及时且单位贡献为正。",
          "把粉丝数降为结果指标，优先定义人群、问题、证据和可履约产品。",
          "“1 万粉以下”和 90 天均为本文分析口径，不是平台政策或收入保证。",
        ),
      },
      {
        title: "发现、信任与转化机制",
        old: ["03", "04", "09"],
        intro: synthesis(
          "小红书转化不是单次曝光到下单的直线，而是曝光 × 问题相关性 × 证据留存 × 主页信任 × 行动率的乘法链。任一环节接近零，扩大曝光只会放大浪费。",
          "推荐与搜索带来不同意图的访问，收藏和评论反映证据价值，主页决定单篇内容能否沉淀为账号关系。",
          "蒲公英说明平台存在内容合作、商销与机构角色；学术研究说明可信度和匹配会影响态度与决策。",
          "诊断应从可观察断点出发：有曝光无点击看匹配，有收藏无主页看系列，有咨询无成交看产品与履约。",
          "为发现、证据、主页和交易分别设置指标；每次迭代只修一个断点。",
          "平台不公开完整排序权重，互动指标只能作为代理变量，不能宣称因果。",
        ),
      },
      {
        title: "盈利模式与单位经济",
        old: ["05", "06", "10"],
        intro: synthesis(
          "商单、买手佣金、自有产品服务和内容授权的收入来源、风险与扩张条件不同。报价不是粉丝数乘以单价，而是交付、使用权、排他、修改、数据、披露和履约责任的组合。",
          "收入由注意力、信任和交易基础设施共同产生，成本则随制作、权利、服务和风险增加。",
          "平台官方合作入口能证明机制存在，但不承诺平均报价、转化或收入。",
          "应比较每种模式的净贡献、现金周期、复购和风险，而不是比较表面客单价。",
          "先选一个可追踪的 unit，连续记录实收、时间、外包、平台、税费、退款与风险成本。",
          "缺少账号后台和合同数据时只能建立公式，不能填入行业伪均值。",
          unitTable("小体量博主单位经济：以一项商业合作、一个客户或一笔订单为 unit", [
            ["单位收入", "实际到账的商单、佣金、服务、产品或授权收入", "区分报价、GMV、确认收入和现金"],
            ["可变成本", "选题、拍摄、剪辑、样品、版权、平台服务、税费、客服与退款", "计入所有随 unit 增加的现金与时间成本"],
            ["贡献利润", "单位收入减全部可变成本", "贡献为正后才讨论扩大产量或投流"],
            ["规模条件", "交付稳定、复购存在、固定成本可覆盖、风险可控", "明确哪些成本能下降，哪些会线性增长"],
          ]),
        ),
      },
      {
        title: "规模分层与跨平台竞争",
        old: ["07", "08"],
        intro: synthesis(
          "小博主与大博主的优势来自不同结构：小博主依赖窄需求密度、真实经验和响应能力，大博主依赖规模分发、制作可靠性、议价与付费放大。跨平台比较还必须加入内容半衰期、生产成本和平台出资比例。",
          "规模扩大提升覆盖和组织能力，也增加协调成本并可能稀释受众匹配。",
          "影响者研究提示粉丝量与产品差异、披露和认同之间存在交互，不支持“越大越有效”的单一结论。",
          "品牌和创作者都应按任务选择规模与平台，而不是按粉丝量做一维排序。",
          "用分发控制、内容半衰期、生产成本、交易基础设施和收入来源五维比较平台。",
          "研究多来自海外平台，平台产品与样本差异限制直接外推。",
        ),
      },
      {
        title: "国际机制、披露与风险",
        old: ["11", "12"],
        intro: synthesis(
          `YouTube 以平台分成资格连接收入，TikTok Shop US 以佣金和品牌合作连接交易，小红书更多依赖内容合作、商销与自有业务。FTC 与中国监管都要求商业关系和事实边界清晰，但适用法律不同。${ref("xiaohongshu-micro-creators", 4)}${ref("xiaohongshu-micro-creators", 6)}${ref("xiaohongshu-micro-creators", 7)}${ref("xiaohongshu-micro-creators", 8)}`,
          "平台出资型收入与商业交易型收入承担不同波动、门槛和披露责任。",
          "官方资格页、行业研究和监管文件提供可核查的机制证据。",
          "同样粉丝量在不同平台代表不同的收入控制权，不能横向推算收入。",
          "分别管理平台资格、品牌合同、商品履约和商业披露，并保留适用市场标签。",
          "美国规则和支出规模不能直接外推中国；平台条款会持续变化。",
        ),
      },
      {
        title: "90 天决策门槛",
        old: ["13"],
        intro: synthesis(
          "90 天的用途不是保证增长，而是用有限成本完成多轮假设检验。计划必须由决策门槛驱动：重复命中问题后才增加产量，关系沉淀后才测试交易，净贡献为正后才扩张固定成本。",
          "内容经营存在反馈延迟，短周期容易把偶发爆款当成稳定需求。",
          "账号后台、咨询记录、工时、退款和复购是阶段判断的直接证据。",
          "每 30 天只改变一个主要变量，才能解释结果并决定继续、收窄或停止。",
          "设置三道门：问题重复命中、关系可沉淀、商业 unit 可重复；未过门不加设备、外包或投流。",
          "90 天是经营实验长度，季节、品类和发布频率不同会影响观察结果。",
        ),
      },
      {
        title: "方法、限制与参考文献",
        old: ["14"],
        intro: synthesis(
          "本报告以平台官方入口和监管文件确认机制，以同行评议研究解释影响者可信度与匹配，以情景模型连接到账号经营；三类证据严格分层。",
          "先拆解转化，再比较收入结构、规模优势和平台控制，最后设置决策门槛。",
          "关键事实、来源截图、表格和分析推断均使用统一编号。",
          "报告不提供公开证据无法支持的平均报价、转化率或收入。",
          "执行时必须用账号自身后台、合同与成本替换变量模型。",
          "平台数据不透明、海外样本差异与规则变化构成主要限制。",
        ),
      },
    ],
  },
};

const reportStyle = `
<style id="commercial-report-system">
.docs-report-article[data-commercial-report-version="${version}"] { --report-rule: color-mix(in oklch, var(--fg) 14%, transparent); }
.ra-chapter-synthesis { margin: 0 0 2.5rem; padding: 0 0 2rem; border-bottom: 1px solid var(--report-rule); }
.ra-chapter-synthesis__thesis { max-width: 48rem; margin: 0 0 1.5rem; font-family: var(--ra-font-heading, var(--font-serif)); font-size: 1.3rem; line-height: 1.55; }
.ra-analysis-chain { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); margin: 0; border-top: 1px solid var(--report-rule); border-left: 1px solid var(--report-rule); }
.ra-analysis-chain > div { min-width: 0; padding: 1rem; border-right: 1px solid var(--report-rule); border-bottom: 1px solid var(--report-rule); }
.ra-analysis-chain dt { margin: 0 0 .55rem; font-family: var(--ra-font-ui, var(--font-sans)); font-size: .72rem; font-weight: 600; color: var(--quiet); }
.ra-analysis-chain dd { margin: 0; font-size: .86rem; line-height: 1.55; overflow-wrap: anywhere; }
.docs-report-article .ra-subsection { margin-top: 2.75rem; padding-top: 1.5rem; border-top: 1px solid var(--report-rule); }
.docs-report-article .ra-subsection__head { display: grid; grid-template-columns: 3.25rem minmax(0, 1fr); gap: 1rem; align-items: baseline; margin-bottom: 1.25rem; }
.docs-report-article .ra-subsection__index { font-family: var(--ra-font-mono, var(--font-mono)); font-size: .75rem; color: var(--quiet); }
.docs-report-article .ra-subsection__title { margin: 0; font-family: var(--ra-font-heading, var(--font-serif)); font-size: 1.3rem; line-height: 1.35; }
.ra-cite { display: inline; margin-left: .18em; color: var(--muted); font-size: .72em; line-height: 1; text-decoration: none; vertical-align: super; }
.ra-cite:hover, .ra-cite:focus-visible { color: var(--fg); text-decoration: underline; }
.ra-unit-economics { margin-top: 1.5rem; }
.ra-references-title { margin-top: 3rem; }
.ra-references { list-style: none; margin: 1rem 0 0; padding: 0; border-top: 1px solid var(--report-rule); }
.ra-reference { display: grid; grid-template-columns: 2.75rem minmax(0, 1fr); gap: .75rem; padding: .85rem 0; border-bottom: 1px solid var(--report-rule); font-size: .82rem; line-height: 1.6; }
.ra-reference__number { color: var(--quiet); }
.ra-reference__link { white-space: nowrap; }
.ra-image__credit { display: flex; flex-wrap: wrap; gap: .35rem .7rem; }
.ra-table__source, .ra-source-note { font-size: .72rem; line-height: 1.5; color: var(--quiet); }
@media (max-width: 1100px) { .ra-analysis-chain { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
@media (max-width: 640px) {
  .ra-analysis-chain { grid-template-columns: minmax(0, 1fr); }
  .docs-report-article .ra-subsection__head { grid-template-columns: 2.4rem minmax(0, 1fr); gap: .65rem; }
  .ra-reference { grid-template-columns: 2.25rem minmax(0, 1fr); }
}
</style>`;

const cleanReferenceText = (text) =>
  text
    .replace(/https?:\/\/\S+/g, "")
    .replace(/(?:链接|DOI|arXiv)\s*\.?\s*$/i, "")
    .replace(/\s+/g, " ")
    .replace(/\s+([,.;:])/g, "$1")
    .replace(/\.{2,}/g, ".")
    .trim()
    .replace(/[。.]?$/, ".");

const stripPrefix = (text, kind) =>
  text.replace(new RegExp(`^(?:${kind}\\s*\\d{1,2}\\s*[·.、:-]?\\s*)`, "i"), "").trim();

const transformReport = (html, slug, config) => {
  const $ = load(html, {}, false);
  const root = $(`.docs-report-article[data-docs-article="${slug}"]`).first();
  if (!root.length) throw new Error(`Missing report ${slug}`);
  if (root.attr("data-commercial-report-version")) throw new Error(`${slug} is already transformed`);

  const referenceHeading = root
    .find("h3")
    .filter((_, element) => $(element).text().trim() === "参考文献")
    .last();
  const referenceList = referenceHeading.next("ol");
  const referenceUrls = new Map();
  const referenceData = [];
  referenceList.children("li").each((index, element) => {
    const item = $(element);
    const sourceUrl = item.find("a[href]").last().attr("href") || "";
    const url = config.urlReplacements?.[sourceUrl] || sourceUrl;
    const number = index + 1;
    if (url) referenceUrls.set(url.replace(/\/$/, ""), number);
    referenceData.push({ number, url, text: cleanReferenceText(item.clone().find("a").remove().end().text()) });
  });
  for (const extra of config.extraReferences || []) {
    const number = referenceData.length + 1;
    referenceUrls.set(extra.url.replace(/\/$/, ""), number);
    referenceData.push({ number, url: extra.url, text: cleanReferenceText(extra.text) });
  }

  root.find('a[href^="http"]').each((_, element) => {
    const link = $(element);
    if (link.closest(".ra-references, .ra-image__credit").length) return;
    const href = (link.attr("href") || "").replace(/\/$/, "");
    const number = referenceUrls.get(href);
    if (!number) return;
    link
      .attr("href", `#${slug}-ref-${String(number).padStart(2, "0")}`)
      .removeAttr("target rel style")
      .addClass("ra-cite numeric")
      .attr("aria-label", `参考文献 ${number}`)
      .text(`[${number}]`);
  });

  root.find(".ra-section").each((_, sectionElement) => {
    const section = $(sectionElement);
    const oldIndex = section.attr("data-ra-index");
    const firstParagraph = section.find(":scope > .ra-section__body > p").first();
    const existing = new Set(
      firstParagraph
        .find("a.ra-cite")
        .map((__, link) => Number($(link).text().replace(/\D/g, "")))
        .get(),
    );
    for (const citation of config.citations[oldIndex] || []) {
      if (!existing.has(citation)) firstParagraph.append(ref(slug, citation));
    }
  });

  const oldSections = new Map();
  root.find(`.ra-section[data-docs-article="${slug}"]`).each((_, element) => {
    const section = $(element);
    oldSections.set(section.attr("data-ra-index"), {
      id: section.attr("id"),
      title: section.attr("data-ra-title") || section.find(".ra-section__title").first().text().trim(),
      body: section.find(":scope > .ra-section__body").html() || "",
    });
  });
  root.find(`.ra-section[data-docs-article="${slug}"]`).remove();

  config.chapters.forEach((chapter, chapterIndex) => {
    const chapterNumber = String(chapterIndex + 1).padStart(2, "0");
    const subsections = chapter.old
      .map((oldIndex, subsectionIndex) => {
        const old = oldSections.get(oldIndex);
        if (!old) throw new Error(`Missing ${slug} section ${oldIndex}`);
        const subsectionNumber = `${chapterIndex + 1}.${subsectionIndex + 1}`;
        return `<section class="ra-subsection ra-subsection--l2" id="${old.id}" data-ra-level="2" data-ra-index="${subsectionNumber}" data-ra-title="${old.title}" data-docs-article="${slug}">
          <header class="ra-subsection__head"><span class="ra-subsection__index numeric">${subsectionNumber}</span><h3 class="ra-subsection__title">${old.title}</h3></header>
          <div class="ra-subsection__body">${old.body}</div>
        </section>`;
      })
      .join("\n");
    root.append(`<section class="ra-section" id="${slug}-chapter-${chapterNumber}" data-ra-toc data-ra-level="1" data-ra-index="${chapterNumber}" data-ra-title="${chapter.title}" data-docs-article="${slug}">
      <header class="ra-section__head"><span class="ra-section__index numeric">${chapterNumber}</span><h2 class="ra-section__title">${chapter.title}</h2></header>
      <div class="ra-section__body">${chapter.intro}${subsections}</div>
    </section>`);
  });

  root.attr("data-commercial-report-version", version);

  root.find("figure.ra-table").each((index, element) => {
    const figure = $(element);
    const caption = figure.find(":scope > .ra-table__caption").first();
    const title = stripPrefix(caption.text().trim() || "分析表", "表");
    caption.text(`表 ${String(index + 1).padStart(2, "0")} · ${title}`);
    if (!figure.find(":scope > .ra-table__source").length) {
      figure.append('<div class="ra-table__source">来源：本文根据公开资料与对应编号注释整理；分析性表格不表示平台官方口径。</div>');
    }
  });

  root.find(".ra-raw__caption").each((index, element) => {
    const caption = $(element);
    const title = stripPrefix(caption.text().trim() || "分析图", "图");
    caption.text(`图 ${String(index + 1).padStart(2, "0")} · ${title}`);
  });

  root.find("figure.ra-image").each((index, element) => {
    const figure = $(element);
    const refNumber = config.sourceRefs[index];
    const reference = referenceData[refNumber - 1];
    const text = figure.find(".ra-image__text");
    const title = stripPrefix(text.text().trim() || figure.find("img").attr("alt") || "官方来源截图", "来源图");
    text.text(`来源图 ${String(index + 1).padStart(2, "0")} · ${title}`);
    figure.attr("data-external-evidence", "").attr("data-source-ref", String(refNumber).padStart(2, "0"));
    figure.find(".ra-image__credit").html(
      `<span>来源：${reference.text.replace(/\.$/, "")}，访问日期 ${accessDate}。</span><a href="${reference.url}" target="_blank" rel="noreferrer">原文</a><a class="ra-cite numeric" href="#${slug}-ref-${String(refNumber).padStart(2, "0")}">[${refNumber}]</a>`,
    );
  });

  const newReferenceHeading = root
    .find("h3")
    .filter((_, element) => $(element).text().trim() === "参考文献")
    .last()
    .addClass("ra-references-title");
  const newReferenceList = newReferenceHeading.next("ol").addClass("ra-references");
  newReferenceList.empty();
  for (const reference of referenceData) {
    const number = String(reference.number).padStart(2, "0");
    newReferenceList.append(`<li class="ra-reference" id="${slug}-ref-${number}"><span class="ra-reference__number numeric">[${number}]</span><span class="ra-reference__entry">${reference.text} 访问日期：${accessDate}. <a class="ra-reference__link" href="${reference.url}" target="_blank" rel="noreferrer">原文</a></span></li>`);
  }

  return { html: $.html(root), chapters: config.chapters };
};

if (process.argv.includes("--normalize-current")) {
  const $current = load(source, { sourceCodeLocationInfo: true });
  const currentReplacements = [];
  for (const [slug, config] of Object.entries(reports)) {
    const element = $current(`#${slug}-report`)[0];
    if (!element?.sourceCodeLocation) throw new Error(`Missing current report ${slug}`);
    const $ = load($current.html(element), {}, false);
    const root = $(`#${slug}-report`);

    if (slug === "medical-content" && !root.find("#medical-content-ref-15").length) {
      const extra = config.extraReferences[0];
      root.find(".ra-references").append(`<li class="ra-reference" id="medical-content-ref-15"><span class="ra-reference__number numeric">[15]</span><span class="ra-reference__entry">${cleanReferenceText(extra.text)} 访问日期：${accessDate}. <a class="ra-reference__link" href="${extra.url}" target="_blank" rel="noreferrer">原文</a></span></li>`);
      root.find(`a[href="${extra.url}"]`).not(".ra-reference__link").each((_, linkElement) => {
        $(linkElement)
          .attr("href", "#medical-content-ref-15")
          .removeAttr("target rel")
          .addClass("ra-cite numeric")
          .attr("aria-label", "参考文献 15")
          .text("[15]");
      });
    }
    if (slug === "medical-content") {
      const extra = config.extraReferences[0];
      root
        .find("#medical-content-ref-15 .ra-reference__entry a")
        .attr("class", "ra-reference__link")
        .attr("href", extra.url)
        .attr("target", "_blank")
        .attr("rel", "noreferrer")
        .removeAttr("aria-label")
        .text("原文");
    }
    for (const [oldUrl, newUrl] of Object.entries(config.urlReplacements || {})) {
      root.find(`a[href="${oldUrl}"]`).attr("href", newUrl);
    }

    root.find("p").each((_, paragraphElement) => {
      const seen = new Set();
      $(paragraphElement)
        .find("a.ra-cite[href]")
        .each((__, linkElement) => {
          const link = $(linkElement);
          const href = link.attr("href");
          if (seen.has(href)) link.remove();
          else seen.add(href);
        });
    });

    currentReplacements.push({
      start: element.sourceCodeLocation.startOffset,
      end: element.sourceCodeLocation.endOffset,
      text: $.html(root).replace(/[ \t]+$/gm, ""),
    });
  }

  let normalized = source;
  for (const replacement of currentReplacements.sort((a, b) => b.start - a.start)) {
    normalized = `${normalized.slice(0, replacement.start)}${replacement.text}${normalized.slice(replacement.end)}`;
  }
  writeFileSync(file, normalized.replace(/[ \t]+$/gm, ""));
  console.log(`Normalized current commercial reports in ${file.pathname}`);
  process.exit(0);
}

const $source = load(source, { sourceCodeLocationInfo: true });
const replacements = [];

for (const [slug, config] of Object.entries(reports)) {
  const element = $source(`#${slug}-report`)[0];
  if (!element?.sourceCodeLocation) throw new Error(`Missing source location for ${slug}`);
  const transformed = transformReport($source.html(element), slug, config);
  replacements.push({
    start: element.sourceCodeLocation.startOffset,
    end: element.sourceCodeLocation.endOffset,
    text: transformed.html.replace(/[ \t]+$/gm, ""),
  });

  const rail = $source(`[data-docs-section-rail="${slug}"]`)[0];
  if (!rail?.sourceCodeLocation) throw new Error(`Missing rail source location for ${slug}`);
  const railHtml = `<ul data-docs-section-rail="${slug}" aria-label="${$source(rail).attr("aria-label") || `${slug} 章节`}">\n${transformed.chapters
    .map(
      (chapter, index) =>
        `          <li><a class="platform-admin-toc__link" href="#${slug}-chapter-${String(index + 1).padStart(2, "0")}">${String(index + 1).padStart(2, "0")} · ${chapter.title}</a></li>`,
    )
    .join("\n")}\n        </ul>`;
  replacements.push({ start: rail.sourceCodeLocation.startOffset, end: rail.sourceCodeLocation.endOffset, text: railHtml });
}

const oldStyle = $source("#commercial-report-system")[0];
if (oldStyle?.sourceCodeLocation) {
  replacements.push({ start: oldStyle.sourceCodeLocation.startOffset, end: oldStyle.sourceCodeLocation.endOffset, text: reportStyle });
} else {
  const head = $source("head")[0];
  replacements.push({ start: head.sourceCodeLocation.endTag.startOffset, end: head.sourceCodeLocation.endTag.startOffset, text: `${reportStyle}\n` });
}

let output = source;
for (const replacement of replacements.sort((a, b) => b.start - a.start)) {
  output = `${output.slice(0, replacement.start)}${replacement.text}${output.slice(replacement.end)}`;
}

const audit = load(output);
for (const slug of Object.keys(reports)) {
  const report = audit(`#${slug}-report`);
  const chapters = report.find(`:scope > .ra-section[data-docs-article="${slug}"]`);
  if (chapters.length !== 7) throw new Error(`${slug}: expected 7 chapters, got ${chapters.length}`);
  if (!report.find(".ra-analysis-chain").length) throw new Error(`${slug}: missing analysis chain`);
  if (!report.find(".ra-unit-economics").length) {
    if (slug !== "personal-ip" && slug !== "medical-content" && slug !== "silver-economy" && slug !== "xiaohongshu-micro-creators") {
      throw new Error(`${slug}: missing unit economics`);
    }
  }
}

if (process.argv.includes("--check")) {
  console.log(JSON.stringify({ reports: Object.keys(reports), chaptersPerReport: 7, bytes: Buffer.byteLength(output) }, null, 2));
} else {
  writeFileSync(file, output);
  console.log(`Rebuilt four commercial reports in ${file.pathname}`);
}
