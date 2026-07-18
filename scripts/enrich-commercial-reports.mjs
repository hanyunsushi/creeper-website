import { readFileSync, writeFileSync } from "node:fs";
import { load } from "cheerio";

const file = new URL("../public/opendesign-landing/docs.html", import.meta.url);
const source = readFileSync(file, "utf8");
const enrichmentVersion = "2026-07-17-depth-v1";

const reports = {
  "personal-ip": {
    briefs: [
      {
        heading: "把市场规模问题改写为可经营范围",
        paragraphs: [
          ["个人 IP 不是统一统计行业，因此经营者不能先找一个总规模数字，再按粉丝比例推算收入。更可靠的顺序是先定义目标人群、内容任务、交易对象和可归因收入，再判断哪些平台数据能够支持该范围。用户数、账号数、交易额和创作者收入分别回答需求覆盖、供给密度、交易活跃和价值分配，不能互相替代。", [1, 2, 3]],
          ["范围定义会直接改变结论。以广告为主的账号应观察稳定触达和品牌复购，以交易为主的账号应观察净成交和退款，以专业服务为主的账号则应观察有效咨询、履约与复购。若研究对象没有先落到一个可核算的经营单元，后续平台比较和增长预测都会被虚假的大数放大。", [2, 3, 4]],
        ],
        decision: "明确服务谁、解决什么问题、通过哪一种收入回收投入。",
        evidence: "把人群、内容、收入和成本放在同一时间窗口内观察。",
        stop: "停止用 GMV、账号数或平台 MAU 直接替代创作者收入。",
      },
      {
        heading: "价值链不是一条只看曝光的漏斗",
        paragraphs: [
          ["个人 IP 的价值链至少包含经验输入、选题生产、平台分发、关系沉淀、商业转化、履约和资产治理。曝光只发生在中间环节；如果栏目无法形成复访、商务无法形成可执行合同，或交付质量无法支撑复购，上游流量不会自动变成可持续收入。", [2, 3, 16]],
          ["经营诊断应寻找最窄的约束，而不是同时增加所有投入。内容不稳定时扩大投放会放大低质量供给；已有稳定需求但交付拥堵时继续接单会抬高退款和声誉成本；收入集中于单一平台或单一品牌时，短期效率也可能掩盖长期议价风险。", [12, 16, 17]],
        ],
        decision: "识别当前限制增长的是生产、分发、信任、交易还是履约。",
        evidence: "按栏目和合作项目记录工时、复访、成交、退款与复购。",
        stop: "某一环节持续恶化时，停止用更多流量掩盖结构性瓶颈。",
      },
      {
        heading: "平台竞争本质上是关键控制点竞争",
        paragraphs: [
          ["抖音、小红书和 B 站的差异不只在用户规模，而在谁控制发现、关系和交易。推荐流适合快速测试和交易放大，搜索与收藏更适合承接具体决策，长内容与社区关系更适合复杂解释。创作者选择平台时，应比较内容半衰期、关系可见度、商业入口和生产成本，而不是只比较一次曝光。", [5, 6, 8, 9, 10, 11]],
          ["跨平台经营可以降低单一平台依赖，但也会带来重制、运营和社区维护成本。更稳妥的组合是确定一个承担主要收入或关系沉淀的主平台，再为其他平台分配明确任务；同一内容只有在保留核心论点、证据和行动入口时才值得迁移。", [10, 11, 17, 19]],
        ],
        decision: "为每个平台指定发现、解释、关系或交易中的主要职责。",
        evidence: "比较同一主题在不同平台的复访、有效互动和净收入。",
        stop: "跨平台重制成本超过新增贡献时，停止无差别铺量。",
      },
      {
        heading: "机构化成立的前提是边际贡献为正",
        paragraphs: [
          ["机构能够补充策划、制作、数据、商务、供应链和合规能力，但这些服务不是天然增益。合作价值应以新增收入、节省的有效工时和降低的风险损失衡量，再扣除分成、固定费用、沟通成本和控制权代价。只比较签约前后的粉丝增长，会遗漏内容质量、平台波动和同期投放等因素。", [4, 16, 17, 18]],
          ["评估应按合作批次或栏目 cohort 进行：先记录未签约时的生产周期、有效收入与风险，再用相同口径观察机构介入后的变化。若机构带来的产能无法转化为贡献利润，或账号、客户和数据权利变得不可退出，规模扩大只会加深依赖。", [15, 16, 17]],
        ],
        decision: "明确机构解决的单一瓶颈及其可验证交付。",
        evidence: "比较介入前后的净收入、有效工时、交付稳定性和风险事件。",
        stop: "新增贡献低于分成与控制权成本时，不进入长期排他合作。",
      },
      {
        heading: "资产治理必须早于商业规模化",
        paragraphs: [
          ["账号控制、内容版权、素材授权、客户关系、后台数据和商标并不是合同附件，而是个人 IP 的核心资产。流量增长后再补权属，往往意味着合作双方已形成不对称依赖。尤其在多人制作、机构代运营和跨平台分发中，登录权限、原始文件和商业数据应有清晰的持有与备份规则。", [12, 13, 14, 15]],
          ["风险治理应转成可执行登记表：每项资产由谁控制、谁可使用、使用多久、退出时如何迁移、发生争议由谁举证。税务、广告披露和 AI 生成标识也应进入发布流程，而不是在投诉后临时补救。治理成本会降低短期速度，但能显著减少不可逆的资产损失。", [12, 13, 14, 15]],
        ],
        decision: "在首次商业合作前完成账号、版权、数据和客户资产清单。",
        evidence: "权限记录、授权期限、原始素材、结算口径和退出条款可追溯。",
        stop: "权利边界不清或无法保留证据时，停止扩大授权范围。",
      },
      {
        heading: "用情景规划代替单一路径预测",
        paragraphs: [
          ["未来两到三年的关键不确定性来自平台分发变化、交易治理加强和品牌预算结构，而不是一个可以精确外推的统一增长率。报告更适合设置三类情景：推荐效率继续主导、搜索与长期内容权重上升、交易与合规门槛同步提高。每个情景都应对应不同的内容资产、收入组合和组织能力。", [5, 8, 10, 12, 14]],
          ["情景不是预测结果，而是提前约定转向条件。若自然触达下降但搜索复访稳定，应增加可检索内容；若品牌合作波动而自有服务复购提升，应把交付能力放在扩量前；若监管要求提高，应优先建设留痕、审核和授权流程。这样可以把宏观变化转成可观察的经营信号。", [12, 13, 14]],
        ],
        decision: "为基准、压力和结构转移三种情景分别配置行动方案。",
        evidence: "按季度观察来源结构、复访、收入集中度和合规成本。",
        stop: "领先指标连续偏离基准情景时，停止沿用原资源配置。",
      },
      {
        heading: "把不可比和未知写进管理结论",
        paragraphs: [
          ["高质量行业研究不只列出结论，也要说明结论由什么证据支持。官方统计适合确认用户与制度边界，平台披露适合确认产品和生态动作，上市公司材料适合观察经营结果，学术研究适合解释机制；它们的样本、时间和利益关系不同，不能被压成同一置信度。", [1, 2, 10, 11, 16, 19]],
          ["报告更新时应优先检查定义是否变化，再更新数字。平台改名、统计口径调整或商业入口变化都可能让旧数据失去可比性。经营者应保留来源日期、原文链接、计算过程和限制说明，使后续复盘能够区分事实变化、假设变化和执行偏差。", [1, 2, 12, 13, 14]],
        ],
        decision: "为关键结论标注证据等级、更新时间和适用范围。",
        evidence: "原始来源、计算过程与限制说明能够被第三方复核。",
        stop: "来源口径变化或无法追溯时，停止沿用旧结论。",
      },
    ],
    framework: {
      chapter: 2,
      type: "five-forces",
      title: "五力分析：个人 IP 经营中的结构性议价",
      headers: ["力量", "判断", "主要依据", "经营含义"],
      rows: [
        ["新进入者威胁", "高", "发布工具普及，内容供给密度高", "差异化来自垂类经验、栏目复访和履约，而非发布能力"],
        ["平台议价力", "高", "分发、数据和商业入口由平台控制", "保留跨平台内容资产与直接客户记录"],
        ["品牌与买方议价力", "中高", "报价受替代供给、授权和效果责任影响", "把使用权、排他和修改轮次拆开定价"],
        ["替代方案威胁", "高", "品牌可选择平台投放、其他创作者或自营内容", "证明独特受众、可信度和交付质量"],
        ["同业竞争", "高", "供给拥挤且热点复制快", "从单次爆款转向栏目、关系和可复用资产"],
      ],
      refs: [2, 5, 8, 10, 16, 17, 19],
    },
    unit: {
      formula: "贡献利润 C = 实收收入 R - 全部随 unit 增加的现金、时间与风险成本 V；当 C 为正时，盈亏平衡 unit 数 N* = 固定成本 F / C。",
      assumption: "90 天栏目周期与单项商业合作必须分开核算；GMV、报价和未到账款不计入实收收入。",
      rows: [
        ["当前", "验证一个栏目或一项合作能否贡献为正", "记录真实工时、机构分成、退款、税费和授权成本"],
        ["3×", "验证选题、制作和商务能否标准化", "若创作者本人时间线性增长，规模并未改善单位经济"],
        ["10×", "验证团队、履约和资产治理能否承受", "只在质量稳定、固定成本可覆盖且控制权清晰时扩量"],
      ],
    },
  },
  "medical-content": {
    briefs: [
      {
        heading: "需求规模不能直接转换为商业线索",
        paragraphs: [
          ["互联网医疗用户、居民健康素养和全球医美项目量分别描述服务使用、知识能力和项目活动，它们不等于医疗内容受众，更不能直接推导咨询或成交。医疗内容市场的可经营范围应从合法服务能力、专业资质、目标人群和可承接地域出发，再判断内容能否降低理解和沟通成本。", [1, 2, 8]],
          ["医疗与医美还需要区分科普、广告、咨询和诊疗。四者可能出现在同一用户路径中，但责任主体、证据要求和行动边界不同。若把所有互动都记为线索，会高估转化并鼓励私信诊断、隐性广告和超范围承接。", [3, 4, 5, 6, 7]],
        ],
        decision: "先定义内容承担教育、筛选、服务说明还是诊疗协同。",
        evidence: "按合法服务范围统计有效咨询、完成履约与复诊，而非总互动。",
        stop: "无法区分科普、广告和诊疗责任时，停止设计转化入口。",
      },
      {
        heading: "专业责任不能外包给平台或运营机构",
        paragraphs: [
          ["平台认证、医生出镜和机构账号都不能替代逐条内容的专业责任。发布链路需要明确资料来源、适用人群、限制条件、医学审核人、商业关系和更正机制。运营团队可以组织流程，但专业判断与患者安全相关的否决权必须留在合格主体。", [3, 4, 5, 11]],
          ["医美内容的商业动机更强，案例展示、效果承诺和容貌叙事容易把教育转成隐性广告。治理重点不是减少所有商业内容，而是让资金关系、授权、风险、替代方案和不治疗选择同时可见，使用户能够识别信息目的。", [5, 6, 7, 9, 15]],
        ],
        decision: "给资质、医学审核、广告审核和平台运营分配独立责任人。",
        evidence: "每条内容保留来源、审核、授权、商业关系和版本记录。",
        stop: "专业审核被增长目标覆盖或无法追溯时，停止发布。",
      },
      {
        heading: "平台组合应围绕证据完整性设计",
        paragraphs: [
          ["短视频适合解释单一问题和建立首次认知，但复杂风险、禁忌和替代方案常需要更长文本或结构化页面承接。平台选择应从内容任务出发：发现层回答用户为何需要理解，解释层呈现证据与限制，服务层说明合法行动路径，长期页面保留可更新版本。", [3, 10, 11, 12]],
          ["同一医学结论跨平台迁移时，不能只保留最吸引人的结论而删除限制。可复用的最小内容单元应同时包含结论、证据来源、适用对象、主要风险和就医提示。若平台篇幅不足，应通过清晰链接或系列内容补齐，而不是压缩掉风险信息。", [3, 10, 11]],
        ],
        decision: "为发现、完整解释、服务说明和版本更新分别指定载体。",
        evidence: "检查每个平台是否保留结论、来源、限制、风险和行动提示。",
        stop: "内容形式无法容纳关键风险时，停止用单条内容承接决策。",
      },
      {
        heading: "单位经济必须扣除专业与预期风险成本",
        paragraphs: [
          ["医疗内容的表面毛利容易遗漏检索、医学审核、资质核验、案例授权、版本维护和投诉处理。上述成本不是低效率，而是合法经营的必要投入。风险调整后的贡献应在确认收入中扣除全部可变专业成本、履约成本以及可合理估计的退款和纠纷损失。", [3, 4, 5, 6]],
          ["规模化只能发生在证据质量和纠错能力保持稳定的前提下。若内容产量增长依赖减少审核、缩短知情说明或把服务转移到不可追溯私域，单位成本看似下降，实质上只是把风险推迟到投诉、处罚和声誉损失。", [3, 5, 9, 10, 15]],
        ],
        decision: "以完成的内容、咨询和合法履约链路作为核算 unit。",
        evidence: "同时记录专业工时、审核退回、退款、投诉和纠错成本。",
        stop: "风险调整后贡献为负或审核质量下降时，停止扩量。",
      },
      {
        heading: "国际参照用于识别机制，不用于搬运均值",
        paragraphs: [
          ["FTC、FDA 和 GMC 的规则共同强调商业关系、收益与风险并列、专业身份和患者边界，但具体法律责任不能直接替代中国规定。国际比较的价值在于识别反复出现的治理机制，再回到中国资质、广告和平台要求中验证适用性。", [3, 5, 9, 10, 11]],
          ["海外短视频研究提示热门医美内容的信息质量与披露存在缺口，但样本平台、语言和研究时间均有限。它们可以支持加强证据、限制和利益冲突说明，却不能推出中国账号的平均质量或某种内容形式必然提高转化。", [13, 14]],
        ],
        decision: "把国际规则拆成可比较机制，再映射到中国责任主体。",
        evidence: "记录制度差异、样本差异和可迁移的流程要求。",
        stop: "无法解释制度与样本差异时，停止做数值外推。",
      },
      {
        heading: "战略选择取决于风险承载能力",
        paragraphs: [
          ["医疗账号可以选择专业声誉、公共科普、机构服务说明或合法商业协同等不同目标。目标不同，组织、指标和容错边界也不同。医生个人账号不应承担机构全部获客目标，机构账号也不能把品牌增长压力转移为医生的隐性背书。", [3, 4, 5, 6]],
          ["实施应分阶段：先完成资质与内容治理，再验证稳定栏目和用户理解，最后才扩大商业入口。每一阶段都应设置退出门槛，例如审核退回持续上升、投诉无法闭环、服务承接超载或商业关系披露不完整。", [3, 5, 9, 11, 15]],
        ],
        decision: "在声誉、教育、服务和商业目标中确定主目标与责任主体。",
        evidence: "用审核质量、有效理解、合法履约和风险事件共同衡量。",
        stop: "增长指标迫使专业底线后移时，停止进入下一阶段。",
      },
      {
        heading: "研究更新必须跟随规则与证据版本",
        paragraphs: [
          ["医疗内容研究的时效性不仅来自新数字，更来自规则、指南和专业证据的版本变化。更新报告时应先检查资质、广告、平台治理和专业指南是否调整，再判断旧结论是否仍适用。仅替换用户规模而不更新责任边界，会制造错误的连续性。", [3, 4, 5, 7, 11]],
          ["证据管理应保留发布机构、版本、访问日期、研究设计和适用人群。监管文件用于确认责任，专业指南用于说明实践边界，同行评议研究用于解释有限机制；平台案例和热门视频样本都不能替代总体因果证据。", [3, 11, 13, 14]],
        ],
        decision: "建立规则、指南、研究和平台政策四类更新清单。",
        evidence: "每个关键结论可以追溯到版本明确的原始来源。",
        stop: "来源过期、撤回或适用范围改变时，停止沿用原结论。",
      },
    ],
    framework: {
      chapter: 1,
      type: "risk-register",
      title: "风险登记：医疗内容增长的五个优先控制点",
      headers: ["风险", "可能性", "影响", "优先控制"],
      rows: [
        ["专业越界", "中高", "高", "资质核验、专业否决权、就医与转诊提示"],
        ["隐性广告", "高", "高", "商业关系标识、广告审核、资金关系留痕"],
        ["证据失真", "中高", "高", "来源版本、适用人群、限制与更正机制"],
        ["案例与隐私", "中", "高", "有效授权、最小披露、素材用途与期限"],
        ["履约脱节", "中", "高", "合法服务入口、承接容量、投诉与退款闭环"],
      ],
      refs: [3, 4, 5, 6, 9, 10, 11, 15],
    },
    unit: {
      formula: "风险调整贡献 Crisk = 已确认收入 R - 专业成本 Vp - 履约成本 Vd - 预期风险损失 E(L)；只有 Crisk 为正时才计算 N* = 固定成本 F / Crisk。",
      assumption: "未完成履约、无法合法归因的 GMV 和尚未确认的咨询意向不计入收入；必要审核不能作为可压缩成本。",
      rows: [
        ["当前", "验证一条完整内容到履约链路", "专业审核、授权、退款和投诉均进入同一 unit"],
        ["3×", "验证审核与承接容量能否同步增长", "审核退回和服务等待时间不能因产量上升而失控"],
        ["10×", "验证治理系统而非个人加班", "只有版本、审计、转诊和纠错机制稳定时才可扩张"],
      ],
    },
  },
  "silver-economy": {
    briefs: [
      {
        heading: "银发人口不是单一消费细分",
        paragraphs: [
          ["60 岁及以上人口规模说明长期需求基础，但年龄不能替代健康、收入、居住、家庭支持和数字能力。相同年龄的人可能分别是高频线上消费者、需要家属协助的使用者、照护者或专业服务购买者。若品牌只用年龄切分，产品、渠道和内容都会趋向刻板化。", [1, 2, 3, 11]],
          ["可经营范围应以具体任务定义，例如更容易使用、减少照护负担、提高信息理解或支持社会参与。人口数据用于说明背景，互联网使用率用于判断数字可达性，订单和服务数据才用于验证实际需求。三类证据需要分层使用。", [1, 2, 3, 4]],
        ],
        decision: "按生命阶段、能力、家庭角色和任务定义目标人群。",
        evidence: "将人口背景、数字可达和真实使用行为分开记录。",
        stop: "只凭年龄标签推断偏好时，停止产品与内容扩张。",
      },
      {
        heading: "家庭决策单元比个人画像更重要",
        paragraphs: [
          ["银发业务经常同时存在使用者、付款者、照护者和专业推荐者。四种角色的风险感知、信息需求和行动能力不同：使用者关心是否易用与尊重，付款者关心价值与持续成本，照护者关心时间和安全，专业推荐者关心证据与责任。", [4, 5, 11]],
          ["政策供给和服务设施能够改善市场条件，但不等于具体产品已经形成需求。品牌需要观察谁提出问题、谁比较方案、谁付款、谁承担售后，并在内容中分别提供使用说明、风险证据、费用边界和服务承诺。", [4, 5, 6]],
        ],
        decision: "为每项产品标出使用、付款、照护和推荐角色。",
        evidence: "跟踪各角色在发现、比较、购买、使用和售后的行为。",
        stop: "付款与使用反馈长期分离时，停止依赖单一转化指标。",
      },
      {
        heading: "品牌 IP 的价值最终落在服务履约",
        paragraphs: [
          ["银发个人创作者、专业服务者、养老机构和消费品牌都可以形成识别度，但可信表达只是入口。购买后是否易用、客服是否可达、家属是否获得一致信息、退款是否清晰，决定了内容承诺能否转成复购和推荐。", [4, 5, 6]],
          ["平台组合也应围绕任务分工：持续关系适合服务提醒和社群连接，推荐平台适合发现，搜索社区适合家庭比较，长内容适合复杂解释。跨平台复制时必须保留大字号、清晰步骤、风险和人工帮助入口，而不是只迁移人设。", [2, 3, 11, 12]],
        ],
        decision: "把品牌承诺拆成内容、产品、客服和售后四项可验证交付。",
        evidence: "观察完成使用、求助成功、投诉、退款、复购与推荐。",
        stop: "内容评价与履约评价持续背离时，停止扩大投放。",
      },
      {
        heading: "消费者保护应进入产品设计而非事后审核",
        paragraphs: [
          ["银发高风险营销往往把免费诱饵、封闭群聊、伪专家、疾病恐吓和限时成交连接起来。单独看每一步可能像普通运营动作，但组合后会削弱比较、求证和退出能力。治理需要检查完整用户路径，而不只是审核一条广告文案。", [5, 6]],
          ["更稳健的增长方式是提高可理解性和可撤回性：身份可核验、价格和期限清晰、功效不越界、人工支持可达、退款路径可执行。适老设计因此同时是转化能力和风险控制能力，不能被视为额外装饰。", [4, 5, 6, 11]],
        ],
        decision: "以完整发现到售后路径审查诱导、信息差和退出难度。",
        evidence: "记录投诉原因、人工求助、退款时长和误用事件。",
        stop: "依赖恐惧、孤独、虚假权威或封闭交易时，立即停止。",
      },
      {
        heading: "适老服务的人工成本不会自动消失",
        paragraphs: [
          ["大字号、简化操作和清晰说明可以降低使用摩擦，但解释、家属沟通、安装、售后和异常处理仍可能随订单线性增长。若单位经济只计算商品成本和投放，会把必要服务当成免费资源，从而高估扩张能力。", [4, 5]],
          ["核算应区分能够通过模板和工具下降的成本，以及必须由人工承担的信任与照护成本。规模化不一定意味着减少人工，而可能意味着用更合理的分层服务，把复杂问题留给合格人员，同时让标准问题获得更快响应。", [4, 10, 11]],
        ],
        decision: "把适老改造、人工解释、家属沟通和售后计入 unit。",
        evidence: "按问题类型记录服务分钟、一次解决率、退款和复购。",
        stop: "服务时间线性增加且贡献转负时，停止新增渠道投放。",
      },
      {
        heading: "国际经验需要经过制度与家庭结构校准",
        paragraphs: [
          ["联合国、WHO、日本统计和 AARP 提供人口、年龄歧视和长寿经济的国际参照，但制度、养老金、家庭照护和消费统计口径不同。国际数字不能直接外推中国市场规模，更适合用来识别长期需求、社会参与和反年龄歧视等共同问题。", [7, 8, 9, 10, 11]],
          ["银发创作者研究显示积极自我呈现和反刻板叙事具有价值，但商业化仍要回到本人同意、收益权属和工作强度。战略上应准备数字能力提升、家庭共同决策和监管加强等情景，并为每种情景设定不同的渠道与服务配置。", [12, 13, 14]],
        ],
        decision: "区分可迁移机制、制度差异和不可直接外推的数字。",
        evidence: "为每项国际参照标注人口口径、制度和家庭角色差异。",
        stop: "缺少本地验证时，停止用海外规模支持投资结论。",
      },
      {
        heading: "方法应持续识别被平均数遮蔽的人群",
        paragraphs: [
          ["银发研究最容易出现的误差是把总体平均当作具体用户。更新报告时，除人口和互联网数据外，还应补充不同能力、城乡、家庭支持和服务场景的证据。若公开资料无法提供细分，应明确标注缺口，而不是用一个总体比例填补。", [1, 2, 3, 7, 8]],
          ["品牌自己的经营数据也需要分层：使用者与付款者分开、首次购买与复购分开、自助完成与人工协助分开、正常退款与风险投诉分开。只有这样，人口趋势才能转化为可执行的产品和渠道判断。", [4, 5, 6]],
        ],
        decision: "把总体统计与角色、能力、场景层面的经营数据连接。",
        evidence: "每个结论说明总体证据、细分证据和仍缺失的数据。",
        stop: "细分差异无法观察时，停止做统一人群推广。",
      },
    ],
    framework: {
      chapter: 1,
      type: "pestle",
      title: "PESTLE：银发品牌经营的外部约束",
      headers: ["维度", "当前信号", "影响", "经营响应"],
      rows: [
        ["政策", "银发经济与适老服务进入长期政策议程", "高", "将产品、服务和社会参与放在同一供给体系中"],
        ["经济", "付款者、使用者与长期服务成本可能分离", "高", "按家庭决策单元核算价格与持续负担"],
        ["社会", "年龄、能力和家庭支持高度分化", "高", "反刻板表达，并按任务而非年龄单独分层"],
        ["技术", "互联网可达提高，但数字能力并不均衡", "中高", "保留人工协助、简化交互和多渠道说明"],
        ["法律", "保健品、私域营销和消费者保护风险突出", "高", "身份、功效、价格、授权和退款全链路留痕"],
        ["环境", "居住、社区与线下服务可达性影响履约", "中", "把配送、安装、社区协同和售后纳入设计"],
      ],
      refs: [1, 2, 3, 4, 5, 6, 7, 11],
    },
    unit: {
      formula: "单位贡献 C = 实收收入 R - 适老改造 Va - 人工服务 Vs - 履约与风险成本 Vr；当 C 为正时，N* = 固定成本 F / C。",
      assumption: "使用者与付款者必须分开记录；退款、误用、人工解释、家属沟通和售后不能从 unit 中剔除。",
      rows: [
        ["当前", "验证一个订单或一次服务是否完成价值交付", "同时记录使用成功、人工分钟、退款与投诉"],
        ["3×", "验证标准问题能否被流程吸收", "复杂问题仍需合格人员，不能以减少服务换取毛利"],
        ["10×", "验证渠道、供应链和服务网络", "复购、一次解决率和投诉稳定后才扩大覆盖"],
      ],
    },
  },
  "xiaohongshu-micro-creators": {
    briefs: [
      {
        heading: "小体量是研究口径，不是平台身份",
        paragraphs: [
          ["一万粉以下用于界定本文观察带，不代表小红书官方分层，也不能推导统一报价。小体量账号的商业价值更取决于问题密度、经验可信度、内容可检索性和响应能力。粉丝数适合描述账户体量，不适合单独替代搜索命中、收藏意图、复访或净成交贡献。", [1, 9, 10, 11, 12]],
          ["研究应把平台事实、学术机制和经营假设分开。蒲公英确认博主、买手和 MCN 等角色，海外研究解释可信度、认同和披露机制，90 天与一万粉则是本文建议的实验口径。三类证据不能被写成同一种平台规则。", [1, 7, 10, 11, 12, 13]],
        ],
        decision: "用问题、受众和收入任务定义账号，而不是只用粉丝档位。",
        evidence: "分开记录平台事实、研究发现和账号自身实验数据。",
        stop: "无法说明口径来源时，停止使用平均报价或平均转化率。",
      },
      {
        heading: "转化是乘法链而不是单一漏斗",
        paragraphs: [
          ["曝光只有在问题相关、证据被理解、主页建立信任且行动入口清晰时才可能形成结果。任一环节接近零，扩大曝光只会放大浪费。小体量账号更适合按内容任务建立 cohort，例如发现型、搜索型、解释型和行动型，而不是把所有笔记混成一个平均互动率。", [1, 10, 11, 12]],
          ["诊断顺序应从下游反推：若主页访问高但行动低，检查定位、案例和入口；若收藏高但主页访问低，检查系列结构和账号承接；若曝光高但停留与收藏弱，优先修复选题匹配和证据，而不是立即增加发布频率。", [10, 11, 12, 13, 14]],
        ],
        decision: "为每篇内容指定发现、信任、关系或交易中的主任务。",
        evidence: "按任务 cohort 比较来源、收藏、主页访问、有效咨询和净成交。",
        stop: "下游环节未改善时，停止用更多曝光替代结构修复。",
      },
      {
        heading: "盈利模式必须按交付对象分别核算",
        paragraphs: [
          ["商单、佣金、自有服务与内容授权的客户、成本和风险不同。商单交付给品牌，佣金依赖净成交，自有服务依赖履约与复购，内容授权依赖版权范围。把四类收入混在一起，会掩盖某一模式的退款、修改、排他或时间成本。", [1, 2, 3, 4, 5, 6]],
          ["小体量账号最大的约束通常不是曝光上限，而是创作者时间。报价需要覆盖策划、拍摄、修改、使用权、排他、数据交付、税费和取消风险。若新增合作挤压非商业内容，短期收入还可能损害后续自然发现和信任资产。", [1, 7, 8, 9]],
        ],
        decision: "分别核算品牌合作、佣金、服务产品和授权四类 unit。",
        evidence: "记录实际到账、完整工时、使用权、退款、复购和机会成本。",
        stop: "贡献为负或商业交付破坏稳定内容供给时，停止接单。",
      },
      {
        heading: "规模与平台比较必须使用相同维度",
        paragraphs: [
          ["小博主与大博主的优势并非线性大小关系。小博主可能具有更窄的问题密度、第一手经验和较低协调成本，大博主则具有更稳定的规模触达、制作体系和议价能力。比较时应同时观察覆盖、可信度、生产可靠性、授权价值和风险，而不是只比较互动率。", [9, 10, 11, 12, 13]],
          ["跨平台比较同样需要统一维度。小红书的搜索与收藏、抖音的推荐与交易、B 站的深度社区、YouTube 的长期内容和分成入口分别影响内容半衰期、生产成本和收入结构。迁移平台前应先决定保留什么经营机制，而不是简单同步内容。", [1, 2, 3, 4, 5, 6]],
        ],
        decision: "以发现、寿命、关系、收入入口和生产成本统一比较。",
        evidence: "用同一主题跨平台实验，而不是比较不同内容的表面数据。",
        stop: "迁移成本高于新增关系或贡献时，停止全平台同步。",
      },
      {
        heading: "国际机制的核心是透明度和可识别性",
        paragraphs: [
          ["FTC 的披露要求强调商业关系必须清晰、醒目并与内容同时被看见。其法律适用范围不能替代中国规定，但透明度机制具有经营意义：用户需要知道推荐依据、利益关系和可验证限制，品牌也需要可审计的交付。", [7, 8]],
          ["YouTube 与 TikTok 的创作者机制说明不同平台会把广告分成、商品交易和资格门槛组合成不同收入入口。小红书账号不能直接复制海外收入结构，但可以借鉴收入多元化、平台依赖审计和披露流程，同时保留本地规则与用户习惯。", [4, 5, 6, 9]],
        ],
        decision: "把商业关系、使用权和效果边界放在用户可见位置。",
        evidence: "发布前检查披露是否清晰、同步且不被折叠或模糊表达。",
        stop: "披露会显著改变用户理解却被隐藏时，停止发布。",
      },
      {
        heading: "90 天是连续决策系统而不是等待周期",
        paragraphs: [
          ["90 天建议用于完成三轮决策：先验证问题与栏目，再验证主页和关系承接，最后验证一种收入模式。每一阶段都应保留少量稳定变量，避免同时更换人群、内容形式、发布频率和商业入口后无法判断原因；每轮结束还要写明保留、修正和放弃的假设，并指定记录人和复盘时间。", [1, 10, 11, 12]],
          ["决策门槛应提前写明。发现不足时调整选题和封面，信任不足时补过程与限制，关系不足时修主页与系列，贡献为负时缩小商业交付或更换模式。90 天结束不是必须扩量，而是决定继续、修正、暂停或放弃。", [9, 10, 12, 13, 14]],
        ],
        decision: "按问题验证、关系验证和收入验证分成三阶段。",
        evidence: "每阶段只改变少量变量，并保留基线和复盘记录。",
        stop: "连续两个周期没有改善主指标时，停止沿用原假设。",
      },
      {
        heading: "方法更新应优先补账号自身数据",
        paragraphs: [
          ["公开资料能够确认平台角色、监管要求和一般影响机制，却无法提供小红书小体量博主的统一收入分布。报告后续更新最有价值的新增证据不是更多行业均值，而是账号自己的内容 cohort、询盘质量、实际到账、工时、退款和复购。", [1, 7, 8, 9]],
          ["账号数据也要避免幸存者偏差。复盘应包括未发布、低曝光、未成交和退款项目，并区分自然内容与商业内容、首次客户与复购客户。只有完整样本才能判断某一模式是否可持续，而不是被单次爆款或高价商单误导。", [10, 11, 12, 13, 14]],
        ],
        decision: "建立覆盖内容、关系、收入、成本和失败样本的经营台账。",
        evidence: "来源、时间、样本定义和缺失数据均可追溯。",
        stop: "只保留成功案例或无法核算真实工时时，停止做规模判断。",
      },
    ],
    framework: {
      chapter: 3,
      type: "competitive-positioning",
      title: "竞争定位：小体量创作者的跨平台选择",
      headers: ["平台", "主要发现机制", "内容寿命与关系", "优先经营任务"],
      rows: [
        ["小红书", "搜索、推荐与收藏共同作用", "决策型内容可被持续检索", "细分问题、证据留存、主页承接与品牌合作"],
        ["抖音", "强推荐与交易反馈", "爆发快，依赖持续测试和供给", "快速发现、直播或商品转化"],
        ["B 站", "订阅、社区与长内容", "关系深，生产成本通常更高", "复杂解释、系列内容与社区经营"],
        ["YouTube", "搜索、推荐与长期分发", "内容寿命长，收入入口制度化", "国际受众、长内容资产与多元分成"],
      ],
      refs: [1, 2, 3, 4, 5, 6, 9],
    },
    unit: {
      formula: "单位贡献 C = 实际到账 R - 内容制作 Vc - 样品与平台 Vp - 税费、客服、退款与时间成本 Vo；C 为正后才计算 N* = 固定成本 F / C。",
      assumption: "报价、GMV 和未完成履约不等于收入；商单、佣金、服务产品和授权必须分别建账。",
      rows: [
        ["当前", "验证一种收入模式和稳定交付", "计算完整工时、修改、授权、税费和退款"],
        ["3×", "验证模板化是否降低单位成本", "若商业内容挤压自然内容，需计入机会成本"],
        ["10×", "验证团队、客户结构和平台依赖", "复购、质量和贡献稳定后才扩大产量或投流"],
      ],
    },
  },
};

const escapeHtml = (value) =>
  String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");

const citations = (slug, refs) =>
  refs
    .map(
      (ref) =>
        `<a class="ra-cite numeric" href="#${slug}-ref-${String(ref).padStart(2, "0")}" aria-label="参考文献 ${ref}">[${ref}]</a>`,
    )
    .join("");

const renderBrief = (slug, brief) => `<div class="ra-chapter-brief" data-report-depth="decision-brief">
  <div class="ra-chapter-brief__head"><span class="ra-chapter-brief__label numeric">决策深化</span><h3>${escapeHtml(brief.heading)}</h3></div>
  <div class="ra-chapter-brief__prose">${brief.paragraphs
    .map(([text, refs]) => `<p>${escapeHtml(text)}${citations(slug, refs)}</p>`)
    .join("")}</div>
  <dl class="ra-chapter-brief__checks">
    <div><dt>需回答</dt><dd>${escapeHtml(brief.decision)}</dd></div>
    <div><dt>验证信号</dt><dd>${escapeHtml(brief.evidence)}</dd></div>
    <div><dt>停止条件</dt><dd>${escapeHtml(brief.stop)}</dd></div>
  </dl>
</div>`;

const renderFramework = (slug, framework) => `<figure class="ra-table ra-framework" data-analysis-framework="${framework.type}">
  <figcaption class="ra-table__caption">${escapeHtml(framework.title)}</figcaption>
  <div class="ra-table__scroll"><table class="ra-table__table"><thead><tr>${framework.headers
    .map((header) => `<th class="ra-table__cell--left">${escapeHtml(header)}</th>`)
    .join("")}</tr></thead><tbody>${framework.rows
    .map(
      (row) =>
        `<tr>${row.map((cell) => `<td class="ra-table__cell--left">${escapeHtml(cell)}</td>`).join("")}</tr>`,
    )
    .join("")}</tbody></table></div>
  <div class="ra-table__source">来源：本文依据本报告列示资料综合判断；评级与定位为分析结论，不是外部机构评分。${citations(slug, framework.refs)}</div>
</figure>`;

const renderUnitModel = (unit) => `<div class="ra-unit-economics__model" data-unit-scale="current-3x-10x">
  <div class="ra-unit-economics__formula"><span class="ra-card__label">计算口径</span><strong>${escapeHtml(unit.formula)}</strong><p>${escapeHtml(unit.assumption)}</p></div>
  <div class="ra-unit-economics__scale"><div class="ra-unit-economics__scale-head"><span>规模</span><span>需要证明</span><span>守门条件</span></div>${unit.rows
    .map(
      ([scale, proof, gate]) =>
        `<div class="ra-unit-economics__scale-row"><strong class="numeric">${escapeHtml(scale)}</strong><span>${escapeHtml(proof)}</span><span>${escapeHtml(gate)}</span></div>`,
    )
    .join("")}</div>
</div>`;

const enrichmentStyle = `<style id="commercial-report-enrichment">
.docs-report-article .ra-chapter-brief { margin: 0 0 2.75rem; padding: 1.5rem 0 1.75rem; border-top: 1px solid var(--report-rule); border-bottom: 1px solid var(--report-rule); }
.docs-report-article .ra-chapter-brief__head { display: grid; grid-template-columns: minmax(0, 8.5rem) minmax(0, 1fr); gap: 1rem; align-items: baseline; margin-bottom: 1.25rem; }
.docs-report-article .ra-chapter-brief__label { padding-left: 2px; color: var(--quiet); font-size: .7rem; letter-spacing: 0; }
.docs-report-article .ra-chapter-brief__head h3 { margin: 0; font-family: var(--font-display); font-size: 1.3rem; font-weight: 500; line-height: 1.35; }
.docs-report-article .ra-chapter-brief__prose { display: grid; gap: .85rem; max-width: 48rem; }
.docs-report-article .ra-chapter-brief__prose p { margin: 0; line-height: 1.8; }
.docs-report-article .ra-chapter-brief__checks { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); margin: 1.5rem 0 0; border-top: 1px solid var(--report-rule); border-left: 1px solid var(--report-rule); }
.docs-report-article .ra-chapter-brief__checks > div { min-width: 0; padding: 1rem; border-right: 1px solid var(--report-rule); border-bottom: 1px solid var(--report-rule); }
.docs-report-article .ra-chapter-brief__checks dt { margin: 0 0 .5rem; color: var(--quiet); font-size: .72rem; font-weight: 600; }
.docs-report-article .ra-chapter-brief__checks dd { margin: 0; font-size: .84rem; line-height: 1.55; overflow-wrap: anywhere; }
.docs-report-article .ra-framework { margin: -1rem 0 2.75rem; }
.docs-report-article .ra-unit-economics__model { display: grid; grid-template-columns: minmax(0, .9fr) minmax(0, 1.5fr); gap: 1.5rem; margin: 1.25rem 0; padding-top: 1.25rem; border-top: 1px solid var(--report-rule); }
.docs-report-article .ra-unit-economics__formula { display: grid; align-content: start; gap: .75rem; }
.docs-report-article .ra-unit-economics__formula > .ra-card__label { padding-left: 2px; letter-spacing: 0; }
.docs-report-article .ra-unit-economics__formula strong { font-family: var(--font-display); font-size: 1.05rem; font-weight: 500; line-height: 1.55; }
.docs-report-article .ra-unit-economics__formula p { margin: 0; color: var(--muted); font-size: .78rem; line-height: 1.6; }
.docs-report-article .ra-unit-economics__scale { border-top: 1px solid var(--report-rule); border-left: 1px solid var(--report-rule); }
.docs-report-article .ra-unit-economics__scale-head, .docs-report-article .ra-unit-economics__scale-row { display: grid; grid-template-columns: 4rem minmax(0, .8fr) minmax(0, 1.2fr); }
.docs-report-article .ra-unit-economics__scale-head > *, .docs-report-article .ra-unit-economics__scale-row > * { min-width: 0; padding: .75rem; border-right: 1px solid var(--report-rule); border-bottom: 1px solid var(--report-rule); }
.docs-report-article .ra-unit-economics__scale-head { color: var(--quiet); font-size: .7rem; font-weight: 600; }
.docs-report-article .ra-unit-economics__scale-row { font-size: .76rem; line-height: 1.5; }
@media (max-width: 800px) {
  .docs-report-article .ra-chapter-brief__head, .docs-report-article .ra-unit-economics__model { grid-template-columns: minmax(0, 1fr); }
  .docs-report-article .ra-chapter-brief__checks { grid-template-columns: minmax(0, 1fr); }
  .docs-report-article .ra-unit-economics__scale { overflow-x: auto; }
  .docs-report-article .ra-unit-economics__scale-head, .docs-report-article .ra-unit-economics__scale-row { min-width: 34rem; }
}
</style>`;

const $source = load(source, { sourceCodeLocationInfo: true });
const replacements = [];

for (const [slug, config] of Object.entries(reports)) {
  const sourceElement = $source(`#${slug}-report`)[0];
  if (!sourceElement?.sourceCodeLocation) throw new Error(`Missing report ${slug}`);

  const $ = load($source.html(sourceElement), {}, false);
  const report = $(`#${slug}-report`);
  const chapters = report.children(".ra-section[data-ra-level='1']");
  if (chapters.length !== 7 || config.briefs.length !== 7) {
    throw new Error(`${slug}: expected seven chapters and briefs`);
  }

  report.attr("data-commercial-report-enrichment", enrichmentVersion);
  report.find(".ra-chapter-brief, .ra-framework").remove();

  chapters.each((index, chapterElement) => {
    const chapter = $(chapterElement);
    const synthesis = chapter.children(".ra-section__body").children(".ra-chapter-synthesis").first();
    if (!synthesis.length) throw new Error(`${slug}: chapter ${index + 1} missing synthesis`);
    const framework = config.framework.chapter === index ? renderFramework(slug, config.framework) : "";
    synthesis.after(`${renderBrief(slug, config.briefs[index])}${framework}`);
  });

  const unitFigure = report.find(".ra-unit-economics").first();
  if (!unitFigure.length) throw new Error(`${slug}: missing unit economics`);
  unitFigure.find(".ra-unit-economics__model").remove();
  unitFigure.find(":scope > .ra-table__source").before(renderUnitModel(config.unit));

  report.find("figure.ra-table").each((index, figureElement) => {
    const caption = $(figureElement).find(":scope > .ra-table__caption").first();
    const title = caption.text().replace(/^表\s*\d+\s*[·.、:-]?\s*/, "").trim();
    caption.text(`表 ${String(index + 1).padStart(2, "0")} · ${title}`);
  });

  replacements.push({
    start: sourceElement.sourceCodeLocation.startOffset,
    end: sourceElement.sourceCodeLocation.endOffset,
    text: $.html(report).replace(/[ \t]+$/gm, ""),
  });
}

const currentStyle = $source("#commercial-report-enrichment")[0];
if (currentStyle?.sourceCodeLocation) {
  replacements.push({
    start: currentStyle.sourceCodeLocation.startOffset,
    end: currentStyle.sourceCodeLocation.endOffset,
    text: enrichmentStyle,
  });
} else {
  const head = $source("head")[0];
  replacements.push({
    start: head.sourceCodeLocation.endTag.startOffset,
    end: head.sourceCodeLocation.endTag.startOffset,
    text: `${enrichmentStyle}\n`,
  });
}

let output = source;
for (const replacement of replacements.sort((a, b) => b.start - a.start)) {
  output = `${output.slice(0, replacement.start)}${replacement.text}${output.slice(replacement.end)}`;
}

const audit = load(output);
for (const slug of Object.keys(reports)) {
  const report = audit(`#${slug}-report`);
  if (report.find(".ra-chapter-brief").length !== 7) throw new Error(`${slug}: brief audit failed`);
  if (report.find(".ra-framework").length !== 1) throw new Error(`${slug}: framework audit failed`);
  if (report.find(".ra-unit-economics__model").length !== 1) throw new Error(`${slug}: unit model audit failed`);
}

if (process.argv.includes("--check")) {
  console.log(JSON.stringify({ reports: Object.keys(reports), briefsPerReport: 7, frameworksPerReport: 1 }, null, 2));
} else {
  writeFileSync(file, output.replace(/[ \t]+$/gm, ""));
  console.log(`Enriched four commercial reports in ${file.pathname}`);
}
