import { readFileSync, writeFileSync } from "node:fs";
import { load } from "cheerio";

const file = new URL("../public/opendesign-landing/docs.html", import.meta.url);
const source = readFileSync(file, "utf8");
const narrativeVersion = "2026-07-18-editorial-cleanup-v3";

const reportNarratives = {
  "personal-ip": [
    [
      "市场口径落到可核算的经营范围",
      [
        ["个人 IP 不是一个可以直接引用总产值的独立统计行业。需求侧应观察自然人使用内容与交易服务的范围，供给侧应观察跨平台账号和职业创作者密度，经营侧再落到能够归因的收入与成本。短视频用户、账号数、直播电商交易额分别回答覆盖、供给和交易活跃度，任何两项都不能相除后充当创作者成功率。", [1, 2, 3]],
        ["现有证据更支持一个结构性判断：媒介普及已经完成，发布门槛继续下降，稀缺性因而转移到稳定定位、可信证据、关系沉淀、交易承接和资产治理。报告把研究对象限定为能够连续完成这些环节的经营系统，而不是一次爆款、一个自然人或一个平台账号。", [1, 2, 4]],
      ],
    ],
    [
      "价值链约束决定收入质量",
      [
        ["个人经验、专业知识或供应链能力只有经过选题、生产、分发、关系、交易、履约和治理，才可能成为可重复收入。曝光位于价值链中段：上游没有稳定输入会导致供给波动，下游没有产品与履约会使注意力无法变现，权属不清则会在增长后放大退出成本。", [2, 3, 4]],
        ["因此，商业模式不能只按广告、带货、课程或服务列收入，还要说明每种收入依赖谁的能力、占用多少创作者时间、带来何种退款和授权责任。AI 能压缩部分制作时间，却也扩大同质化供给；真正能改善单位经济的是可复用栏目、素材资产和标准化交付，而不是单纯增加发布量。", [2, 12, 14]],
      ],
    ],
    [
      "平台选择取决于关键控制点",
      [
        ["抖音、小红书和 B 站分别在推荐测试与直播交易、搜索决策与内容种草、中长内容与社区关系上形成不同优势。公开披露的用户数、创作者数和收入增长来自不同年份与口径，只能用于理解各自生态，不能组成一张看似精确的平台排名。", [5, 8, 10, 11]],
        ["平台选择应先确定内容任务：快速验证表达、承接高意图搜索、解释复杂问题或沉淀长期关系。主平台负责核心收入或关系，补充平台承担发现、检索或内容存档；跨平台迁移只有在保留论点、证据和行动入口且重制成本可控时才成立。", [5, 6, 8, 9, 10, 11]],
      ],
    ],
    [
      "机构化以增量贡献为前提",
      [
        ["MCN 与专业运营可以提供策划、制作、数据、商务、供应链和合规，但机构参与本身不能证明增长归因。真正需要比较的是同口径 cohort 在机构介入前后的有效产出、实收收入、创作者工时、风险损失和资产控制变化。", [4, 16, 17, 18, 19]],
        ["经营核算以一个 90 天栏目周期或一项商业合作为基本单元。收入只计实际到账；可变成本同时包含现金支出、机构分成、创作者时间、修改履约、退款税费与授权风险。只有单元贡献为正、固定成本可被覆盖，且创作者本人时间不随规模线性上升时，扩团队或长期签约才有经济依据。", [4, 16, 17]],
      ],
    ],
    [
      "账号、内容与信任构成资产组合",
      [
        ["个人 IP 的经营成果分散在登录权限、平台数据、原始素材、版权许可、商标、客户合同和公众信任中。法院案例表明，团队协作与粉丝快速增长可以同时发生，但增长事实不会自动回答账号归谁、谁能迁移客户、退出时如何交付数据。", [12, 13, 14, 15]],
        ["治理应前置为资产登记和发布流程：明确控制人、使用范围、备份、迁移、商业披露、纳税与 AI 标识责任。短期看，这些步骤增加协调成本；长期看，它们限制的是不可逆损失，使创作者可以在平台变化、机构更换或合作争议中保留经营连续性。", [12, 13, 14, 15]],
      ],
    ],
    [
      "三种情景对应不同资源配置",
      [
        ["2026 至 2028 年更值得跟踪的是分发权重、AI 内容供给、交易治理和品牌预算结构，而不是假设一个统一行业增长率。推荐继续占优、搜索与长期内容上升、交易与披露门槛提高三类情景，会分别改变内容半衰期、收入组合和治理成本。", [1, 2, 5, 8, 10, 12, 14]],
        ["行动顺序应保持可逆：先在 90 天内验证问题、栏目和可归因收入，再标准化制作与商务，最后增加团队和固定成本。若自然触达下降但搜索复访稳定，应增加可检索资产；若服务复购上升而品牌合作波动，应优先补交付，而不是用投流掩盖收入结构风险。", [5, 8, 10, 12, 14]],
      ],
    ],
    [
      "证据等级决定结论边界",
      [
        ["本报告按官方统计与法规、上市公司原始材料、行业协会和平台披露、法院案例与同行评议研究分层使用证据。不同来源分别适合确认人口与制度边界、观察平台经营、识别争议或解释机制，不能因为都带数字就合并成统一市场规模。", [1, 2, 10, 11, 12, 15, 16]],
        ["报告的限制同样属于管理信息：账号跨平台未去重，平台披露可能带有生态叙事，学术样本不能代表全部创作者，公开资料也缺少统一收入分布。后续更新应优先补充账号自己的 cohort、实际到账、完整工时和风险事件，而不是继续堆叠不可比较的大数。", [1, 2, 4, 10, 16]],
      ],
    ],
  ],
  "medical-content": [
    [
      "线上需求与认知缺口并存",
      [
        ["互联网医疗用户扩大与基本医疗素养仍然有限同时存在，说明线上健康服务已经进入广泛使用阶段，而理解适用条件、收益与风险仍是核心缺口。这个需求基础不能直接换算成短视频平台的医疗内容市场规模，却能解释为什么高质量内容必须承担决策辅助而非单纯触达。", [1, 2]],
        ["医生个人、医院、医美机构和一般健康账号即使讨论同一主题，也拥有不同资质基础、服务权限与责任主体。报告因此先划分账号身份和业务动作，再讨论平台与增长；任何把身份流量、医疗广告和合法诊疗混为一体的模型，都会系统性高估收入并低估责任。", [3, 4, 5, 6, 7]],
      ],
    ],
    [
      "内容分类决定责任链",
      [
        ["2025 年规则把资质认证、执业信息、机构备案、来源标注、存量复审和签约 MCN 展示连接起来，医疗内容由此形成平台、医疗机构、账号主体和运营方共同参与的责任结构。是否收费不是唯一分界；选题、表达和导流只要实际指向交易，就可能进入广告与消费者保护责任。", [3, 4, 5, 7]],
        ["医美内容需要更严格的边界，因为视觉对比和个人体验容易压缩适应证、并发症、个体差异与替代方案。无资质人员不能以经验分享替代专业咨询，合法机构也不能用教育外观规避广告审查。完整决策信息必须同时呈现收益、风险、禁忌、资质和不治疗选择。", [5, 6, 7, 8]],
      ],
    ],
    [
      "平台适配服从证据责任",
      [
        ["抖音适合快速触达，小红书适合围绕问题检索和比较，B 站适合解释复杂机制；这些差异影响内容长度、入口和半衰期，却不降低身份、来源、广告与患者权益要求。同一主题跨平台改写时，核心证据、适用人群和风险提示必须保持一致。", [3, 4, 12]],
        ["专业性不能只靠白大褂、职称或机构认证表达。每条内容都应形成可追溯链：选题依据、证据版本、医学审核人、商业关系、患者授权、AI 使用和修改记录。运营价值由这条链能否稳定运行决定，而不是由团队能否制造更强情绪或更短叙事决定。", [3, 4, 5, 12]],
      ],
    ],
    [
      "运营评价采用风险调整贡献",
      [
        ["专业运营可以分担检索、医学编辑、拍摄、平台适配、广告审查、隐私处理与舆情响应，但签约关系公开后，机构声誉与账号责任也被绑定。评价机构应比较审核质量、纠错速度、合法线索和服务协同，而不是把播放、私信和粉丝增长全部记为经营价值。", [3, 4, 5]],
        ["项目启动前应固定核算口径，可选单元包括一条完成审核并发布的内容、一个合法有效线索或一项合规服务承接。实收收入需扣除制作、医学审校、广告审查、隐私授权、投诉退款与预期风险损失；若贡献为负，扩大获客只会更快累积损失。", [3, 4, 5, 6]],
      ],
    ],
    [
      "国际证据只用于质量校准",
      [
        ["ISAPS 的全球项目调查可以展示外科与非外科医美的结构，却不能推导中国内容账号收入。FTC、FDA 与 GMC 的共同启示是：健康专业身份提高信任，也提高披露、平衡陈述和职业边界责任；商业关系若不显著披露，专业权威本身可能放大误导。", [8, 9, 10, 11, 15]],
        ["TikTok 研究显示高播放样本仍可能缺少教育信息、风险和合规用途，医生发布也不自动等于高质量。对中国运营的可迁移结论不是复制海外平台策略，而是把热度与信息质量分开评估，并用专业审核、适用条件和纠错机制约束传播激励。", [13, 14]],
      ],
    ],
    [
      "治理能力决定增长上限",
      [
        ["未来竞争会同时提高证据门槛与组织门槛。医生需要把公众理解和专业声誉置于流量之前，医疗机构需要让内容进入合法服务链，运营公司则必须证明自己具备医学审核、授权、广告与危机响应能力；缺少任一环节，更多曝光都会扩大责任敞口。", [3, 4, 5, 6]],
        ["战略投入应按风险登记排序：先修复可能造成患者伤害、监管处罚或不可逆声誉损失的问题，再优化触达和转化。每项扩张都设置早期信号与停止条件，例如审核积压、投诉率、无效线索或服务容量超限，使增长决策能够在损害发生前转向。", [3, 4, 5, 12]],
      ],
    ],
    [
      "规则和证据按版本管理",
      [
        ["本报告以中国监管与卫生统计为事实基线，国际监管和专业组织用于制度参照，同行评议研究用于检验内容质量。海外项目量、平台热视频和第三方估算均不进入中国市场规模结论；不同证据只回答其方法能够支持的问题。", [1, 2, 3, 8, 13, 14]],
        ["医疗研究的时效性首先来自规则、指南和证据版本，而不只是用户数字。后续更新应核对资质、广告、平台治理和专业指南是否变化，并记录账号自己的审核工时、合法线索、服务结果与风险事件；无法获得的数据应标为未知，不用点赞或私信代替。", [3, 4, 5, 9, 10, 11]],
      ],
    ],
  ],
  "silver-economy": [
    [
      "人口趋势之下是高度分化的需求",
      [
        ["中国 60 岁及以上人口规模、占比和互联网使用率共同说明老龄化与数字参与已成为长期结构，但三个指标分别描述人口、人口结构和媒介接入，不能直接推导消费意愿或品牌收入。机会需要进一步落到健康状态、支付能力、家庭支持、数字能力和具体服务场景。", [1, 2, 3]],
        ["报告把银发经济理解为面向老龄阶段及其准备期的产品与服务，不等同于养老机构、保健品或老年带货。品牌 IP 只是连接身份、内容、信任和履约的组织方式；若产品不适老、服务不可达或售后无法完成，再强的人设也不能形成可持续价值。", [4, 5, 6]],
      ],
    ],
    [
      "能力与家庭角色共同定义人群",
      [
        ["60 岁是一条统计边界，不是一类同质消费者。目标人群至少要同时标注生命阶段、健康与数字能力，并区分使用者、付款者、照护者和专业推荐者。四个角色可能由不同家庭成员承担，信息诉求、风险容忍和行动入口也因此不同。", [1, 2, 4]],
        ["国家政策把供给从养老服务扩展到健康、居住、出行、学习、文旅、就业、科技和日常消费，意味着品牌机会存在于全生命周期，而不只在高龄照护。经营者需要说明自己解决哪一段任务、由谁付费、与公共服务或专业机构如何衔接。", [4]],
      ],
    ],
    [
      "主体、平台和叙事共同塑造信任",
      [
        ["老年创作者、专业人士、养老机构、消费品牌和代际家庭的信任来源不同：主体经验提供真实性，专业资格提供判断依据，机构交付提供连续性，家庭协同提供决策支持。将它们压成同一种年轻化人设，会同时损害识别与责任边界。", [4, 11, 12, 13, 14]],
        ["平台应按家庭决策链分工：微信维持服务关系，抖音承担发现，小红书承接比较，B 站解释复杂制度或技术。内容既要避免把老人固定为脆弱对象，也不能把超常活力设为唯一正面模板；真正高级的叙事允许自主、依赖、衰老和照护同时存在。", [2, 11, 12, 13, 14]],
      ],
    ],
    [
      "服务协同与消费者保护检验运营价值",
      [
        ["专业运营在银发业务中不仅负责选题与分发，还要连接大字字幕、人工解释、家属沟通、线下服务、供应链、退换货与投诉处理。若内容团队无法访问真实履约信息，就会在前端承诺超过后端能力，形成流量增长与服务质量的反向关系。", [4, 5, 6]],
        ["私域健康营销案例显示，福利引流、伪专家、疾病恐吓、限时优惠、虚假疗效和机器人氛围可以组成完整伤害链。封闭群聊和 AI 工具不会切断经营者责任；增长方案必须能证明身份、授权、价格、疗效表达与个人信息处理均可追溯。", [5, 6]],
      ],
    ],
    [
      "适老成本进入每个经营单元",
      [
        ["银发业务可以按一笔订单、一个服务周期或一个家庭账户定义 unit，但同一模型内必须保持一致。收入只计实际到账，可变成本不仅包括商品与投放，还包括适老设计、人工解释、支付协助、家属沟通、退换货、上门或线下履约和风险准备。", [4, 5, 6]],
        ["规模能改善采购和内容复用，却未必降低人工支持与服务半径成本。当前阶段应先证明单 unit 贡献为正；到 3 倍规模验证响应和履约标准化；到 10 倍规模再验证区域供给、质量控制与消费者保护。服务容量不足时，额外流量不是资产而是投诉和声誉负债。", [4, 5, 6]],
      ],
    ],
    [
      "国际参照扩展机会边界",
      [
        ["联合国的人口展望、日本高龄化和 AARP 长寿经济从不同角度说明：老龄化同时改变工作、健康、家庭、金融、住房和消费。日本人口占比与美国经济贡献来自不同定义和制度，不能换算为中国市场规模，但可以帮助识别长期供给方向。", [7, 8, 9, 10]],
        ["2026 至 2028 年的确定性来自人口与数字参与，不确定性来自支付、服务供给、监管和品牌执行。策略应优先建设适老产品、人工支持、线下协同和治理，再扩大内容触达；若复购、家属认可和服务完成率没有改善，就不应把曝光增长解释为市场验证。", [1, 2, 4, 10]],
      ],
    ],
    [
      "平均数之外仍需细分样本",
      [
        ["本报告以国家统计和 CNNIC 定义人口与接入边界，以政策和监管案例识别供给与风险，以国际组织和同行评议研究解释长期趋势与叙事机制。人口事实、违法案例和创作者样本具有不同外推范围，不合并成一个银发市场总值。", [1, 2, 4, 5, 7, 11, 12]],
        ["现有公开数据仍不足以细分不同能力、城乡、家庭支持和服务场景。后续更新应补充真实用户访谈、可用性测试、家庭决策记录、履约与投诉数据；若只能获得总体比例，应明确证据缺口，避免用一个平均老年人替代实际差异。", [1, 2, 3, 4]],
      ],
    ],
  ],
  "xiaohongshu-micro-creators": [
    [
      "小体量是一种经营条件",
      [
        ["本文以 1 万粉以下作为分析口径，并设置成长带与大体量参照；这不是平台官方分层，也不存在整数门槛带来的商业断点。小体量的关键特征是覆盖有限、资源受限，但可能拥有更窄的问题密度、真实经验和互动响应，因而需要与大博主采用不同经营模型。", [1, 10, 11, 12, 13, 14]],
        ["蒲公英确认博主、买手和 MCN 分别对应内容合作、商销转化和专业运营，却没有承诺任何收入或转化率。报告因此不从粉丝数推算报价，而是观察内容能否带来主页判断、收藏回访、有效咨询、商品行动和可归因实收。", [1]],
      ],
    ],
    [
      "曝光拆解为可诊断的转化链",
      [
        ["小红书转化由发现、问题相关性、证据留存、主页信任和行动承接连续构成，任何环节接近零都会使扩大曝光失效。推荐与搜索代表不同意图，阅读、收藏、主页访问、咨询和成交也不能由一个互动率替代。", [1, 10, 12]],
        ["内容组合应让搜索型内容负责长期问题，证据型内容展示过程，关系型内容表达判断，转化型内容说明适用对象、成本与下一步。比例不必固定，但每篇必须有唯一主要任务；否则标题、正文、主页和商业入口会同时争夺注意力。", [10, 12, 13, 14]],
      ],
    ],
    [
      "盈利模式按收入对象与责任区分",
      [
        ["商单、买手佣金、自有产品服务和内容授权分别向品牌、商家、客户和内容使用方交付价值，所需证据与风险也不同。等待商单会把经营权交给外部预算；更稳健的做法是明确主收入、辅收入与尚待验证的收入，并为每类收入建立独立漏斗。", [1, 2, 3, 4, 5, 6]],
        ["单次合作的实收收入必须扣除生产、沟通修改、样品差旅、平台支付、税费、授权、排他、售后退款和商业内容挤占自然内容的机会成本。报价应逐项对应发布、投放、跨平台使用、白名单、长期留存与额外修改；贡献为负时，提高报价或缩小交付比增加合作数量更优先。", [1, 7, 8]],
      ],
    ],
    [
      "规模优势需要同维度比较",
      [
        ["影响者研究支持可信度、认同、产品匹配和披露方式共同影响效果，粉丝量只改变社会证明、覆盖和商业感知。小博主不天然高互动，大博主也不天然高转化；品牌应让大博主承担公共认知，让小博主覆盖细分场景，并对每个账号单独验证。", [10, 11, 12, 13, 14]],
        ["抖音、小红书、B 站和 YouTube 对小体量创作者开放的发现、合作和平台分成机制不同。跨平台比较必须加入内容半衰期、制作成本、社区维护、交易基础设施和平台资格，不能用同一粉丝数直接比较收入，更不能把一次内容机械复制为多平台经营。", [1, 2, 3, 4, 5]],
      ],
    ],
    [
      "国际平台机制强化披露责任",
      [
        ["YouTube 用订阅与有效观看门槛连接广告分成，TikTok Shop US 用资格审核连接商品佣金和品牌合作，小红书则更多依赖内容合作、商销和自有业务。三类机制说明收入由平台控制点决定，同样粉丝量在不同平台没有直接可比性。", [1, 4, 5, 6]],
        ["FTC 要求付款、赠品、折扣、雇佣和家庭等重大关系清晰、贴近内容披露；中国经营同样受到广告、反不正当竞争、消费者权益与品类规则约束。披露会改变受众判断，但隐瞒关系带来的信任、平台和法律损失远高于短期互动收益。", [7, 8, 10]],
      ],
    ],
    [
      "90 天用于完成三轮经营实验",
      [
        ["90 天是本文建议的实验窗口，不是平台增长周期。前 30 天验证重复问题与内容任务，中段验证主页承接和关系信号，后段只在已有证据上测试一种收入；定位、形式、频率和商业入口不应同时大改，否则结果无法归因。", [1, 10, 12, 13]],
        ["决策门槛比发布数量更重要：连续命中问题后才增加产量，收藏与回访能解释后才优化行动入口，实际到账扣除完整成本后为正才增加固定投入。若只有偶发阅读而没有可复现机制，应收窄定位或重做证据，而不是先买设备、外包或投流。", [1, 10, 11, 12]],
      ],
    ],
    [
      "公开资料定边界，账号数据做决策",
      [
        ["平台官方页面用于确认角色和资格，监管文件用于确认披露与竞争边界，同行评议研究用于解释可信度和匹配机制。它们都不能提供小红书小体量博主的统一收入、报价或转化率，因此报告拒绝用行业均值制造伪精确答案。", [1, 4, 6, 7, 8, 10, 11, 12]],
        ["后续最有价值的证据来自账号自身：按内容 cohort 记录来源、主页访问、收藏回访、询盘质量、实际到账、完整工时、退款与复购。缺失指标保持缺失，并记录采集条件；只有这些数据才能判断一个具体账号应继续、转向还是停止。", [1, 9, 10, 12, 13, 14]],
      ],
    ],
  ],
};

const unitEconomics = {
  "personal-ip": {
    chapter: 3,
    caption: "表 10 · 单位经济守门：以一个 90 天栏目周期或一项商业合作为 unit",
    rows: [
      ["单位收入", "实收商单、佣金、订阅、服务或授权收入", "区分成交额、确认收入与到账现金"],
      ["可变成本", "制作、投放、平台服务、机构分成、版权、税费、退款与履约", "所有随 unit 增加的成本必须进入贡献利润"],
      ["贡献利润", "单位收入减全部可变成本", "贡献为正后才讨论扩量；贡献不等于净利润"],
      ["规模条件", "固定成本覆盖、创作者时间、质量稳定性与权利控制", "明确哪些成本会随规模下降，哪些不会"],
    ],
    formula: "贡献利润 C = 实收收入 R - 全部随 unit 增加的现金、时间与风险成本 V；当 C 为正时，盈亏平衡 unit 数 N* = 固定成本 F / C。",
    assumption: "90 天栏目周期与单项商业合作必须分开核算；GMV、报价和未到账款不计入实收收入。",
    scales: [
      ["当前", "验证一个栏目或一项合作能否贡献为正", "记录真实工时、机构分成、退款、税费和授权成本"],
      ["3×", "验证选题、制作和商务能否标准化", "若创作者本人时间线性增长，规模并未改善单位经济"],
      ["10×", "验证团队、履约和资产治理能否承受", "只在质量稳定、固定成本可覆盖且控制权清晰时扩量"],
    ],
  },
  "medical-content": {
    chapter: 3,
    caption: "表 09 · 医疗内容单位经济：以一个完成的内容—咨询—履约链路为 unit",
    rows: [
      ["单位收入", "已确认且可归因的服务、合作或内容收入", "剔除未履约订单和无法归因的 GMV"],
      ["专业成本", "资料检索、专业审校、资质核验和版本维护", "不能因规模扩大而取消必要审核"],
      ["履约与风险成本", "客服、转诊、退款、投诉、版权和风险准备", "计算风险调整后贡献而非表面毛利"],
      ["扩大条件", "贡献为正、证据质量稳定、纠错闭环有效", "任一守门失败先停止扩量"],
    ],
    formula: "风险调整贡献 Crisk = 已确认收入 R - 专业成本 Vp - 履约成本 Vd - 预期风险损失 E(L)；只有 Crisk 为正时才计算 N* = 固定成本 F / Crisk。",
    assumption: "未完成履约、无法合法归因的 GMV 和尚未确认的咨询意向不计入收入；必要审核不能作为可压缩成本。",
    scales: [
      ["当前", "验证一条完整内容到履约链路", "专业审核、授权、退款和投诉均进入同一 unit"],
      ["3×", "验证审核与承接容量能否同步增长", "审核退回和服务等待时间不能因产量上升而失控"],
      ["10×", "验证治理系统而非个人加班", "只有版本、审计、转诊和纠错机制稳定时才可扩张"],
    ],
  },
  "silver-economy": {
    chapter: 4,
    caption: "表 11 · 银发业务单位经济：以一个完整订单或一次服务履约为 unit",
    rows: [
      ["单位收入", "实际到账的商品、订阅、服务或合作收入", "区分付款者与使用者，剔除退款"],
      ["适老与服务成本", "可读性、人工解释、支付协助、交付和家属沟通", "识别不会随规模自动下降的人工成本"],
      ["风险成本", "退换货、投诉、资质、误用与声誉准备", "避免用表面毛利掩盖高风险"],
      ["规模条件", "贡献为正且服务质量、投诉率和复购稳定", "先优化流程，再扩渠道与投放"],
    ],
    formula: "单位贡献 C = 实收收入 R - 适老改造 Va - 人工服务 Vs - 履约与风险成本 Vr；当 C 为正时，N* = 固定成本 F / C。",
    assumption: "使用者与付款者必须分开记录；退款、误用、人工解释、家属沟通和售后不能从 unit 中剔除。",
    scales: [
      ["当前", "验证一个订单或一次服务是否完成价值交付", "同时记录使用成功、人工分钟、退款与投诉"],
      ["3×", "验证标准问题能否被流程吸收", "复杂问题仍需合格人员，不能以减少服务换取毛利"],
      ["10×", "验证渠道、供应链和服务网络", "复购、一次解决率和投诉稳定后才扩大覆盖"],
    ],
  },
  "xiaohongshu-micro-creators": {
    chapter: 2,
    caption: "表 03 · 小体量博主单位经济：以一项商业合作、一个客户或一笔订单为 unit",
    rows: [
      ["单位收入", "实际到账的商单、佣金、服务、产品或授权收入", "区分报价、GMV、确认收入和现金"],
      ["可变成本", "选题、拍摄、剪辑、样品、版权、平台服务、税费、客服与退款", "计入所有随 unit 增加的现金与时间成本"],
      ["贡献利润", "单位收入减全部可变成本", "贡献为正后才讨论扩大产量或投流"],
      ["规模条件", "交付稳定、复购存在、固定成本可覆盖、风险可控", "明确哪些成本能下降，哪些会线性增长"],
    ],
    formula: "单位贡献 C = 实际到账 R - 内容制作 Vc - 样品与平台 Vp - 税费、客服、退款与时间成本 Vo；C 为正后才计算 N* = 固定成本 F / C。",
    assumption: "报价、GMV 和未完成履约不等于收入；商单、佣金、服务产品和授权必须分别建账。",
    scales: [
      ["当前", "验证一种收入模式和稳定交付", "计算完整工时、修改、授权、税费和退款"],
      ["3×", "验证模板化是否降低单位成本", "若商业内容挤压自然内容，需计入机会成本"],
      ["10×", "验证团队、客户结构和平台依赖", "复购、质量和贡献稳定后才扩大产量或投流"],
    ],
  },
};

const decisionTitles = {
  "personal-ip": [
    "统一市场口径",
    "识别价值链瓶颈",
    "明确平台分工",
    "评估机构的增量贡献",
    "建立资产治理底账",
    "设置情景切换条件",
    "管理证据等级与版本",
  ],
  "medical-content": [
    "从合法服务能力界定线索",
    "保留专业责任与最终否决权",
    "以证据完整性配置平台",
    "核算风险调整后贡献",
    "只迁移国际机制，不搬运均值",
    "依据风险承载能力排序增长",
    "跟踪规则与证据版本",
  ],
  "silver-economy": [
    "按任务细分银发需求",
    "以家庭为决策单元",
    "用履约检验品牌 IP",
    "将消费者保护嵌入产品",
    "单独核算人工服务成本",
    "校准国际经验的制度差异",
    "补足平均数遗漏的样本",
  ],
  "xiaohongshu-micro-creators": [
    "明确小体量研究口径",
    "逐段诊断转化链",
    "分账核算四类收入",
    "统一规模与平台比较维度",
    "保持商业关系清晰可见",
    "按 30 天周期连续决策",
    "优先积累账号一手数据",
  ],
};

const rewriteStyle = `<style id="commercial-report-narrative">
.docs-report-article .ra-chapter-narrative { max-width: 49rem; margin: 0 0 2.25rem; }
.docs-report-article .ra-chapter-narrative__label { display: block; margin: 0 0 .65rem; color: var(--quiet); font-size: .7rem; font-weight: 600; }
.docs-report-article .ra-chapter-narrative__thesis { margin: 0 0 1.35rem; font-family: var(--font-display); font-size: 1.3rem; font-weight: 500; line-height: 1.55; }
.docs-report-article .ra-chapter-narrative h3,
.docs-report-article .ra-chapter-decision h3 { margin: 0 0 1rem; font-family: var(--font-display); font-size: 1.05rem; font-weight: 500; line-height: 1.4; }
.docs-report-article .ra-chapter-narrative__prose,
.docs-report-article .ra-chapter-decision__prose { display: grid; gap: 1rem; }
.docs-report-article .ra-chapter-narrative__prose p,
.docs-report-article .ra-chapter-decision__prose p { margin: 0; line-height: 1.82; }
.docs-report-article .ra-evidence-sequence { margin: 0 0 2.5rem; padding-top: 1.25rem; border-top: 1px solid var(--report-rule); }
.docs-report-article .ra-evidence-sequence .ra-subsection { margin: 0; }
.docs-report-article .ra-evidence-sequence .ra-subsection + .ra-subsection { margin-top: 1.75rem; }
.docs-report-article .ra-evidence-sequence .ra-section__body > :first-child { margin-top: 0; }
.docs-report-article .ra-chapter-decision { max-width: 49rem; margin: 0 0 2.75rem; padding: 1.5rem 0 0; border-top: 1px solid var(--report-rule); }
.docs-report-article .ra-decision-gates { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); margin: 1.5rem 0 0; border-top: 1px solid var(--report-rule); border-left: 1px solid var(--report-rule); }
.docs-report-article .ra-decision-gates > div { min-width: 0; padding: 1rem; border-right: 1px solid var(--report-rule); border-bottom: 1px solid var(--report-rule); }
.docs-report-article .ra-decision-gates dt { margin: 0 0 .5rem; color: var(--quiet); font-size: .72rem; font-weight: 600; }
.docs-report-article .ra-decision-gates dd { margin: 0; font-size: .84rem; line-height: 1.55; overflow-wrap: anywhere; }
.docs-report-article .ra-unit-economics__model { display: grid; grid-template-columns: minmax(0, .9fr) minmax(0, 1.5fr); gap: 1.5rem; margin: 1.25rem 0; padding-top: 1.25rem; border-top: 1px solid var(--report-rule); }
.docs-report-article .ra-unit-economics__formula { display: grid; align-content: start; gap: .75rem; }
.docs-report-article .ra-unit-economics__formula > .ra-card__label { padding-left: 2px; letter-spacing: 0; }
.docs-report-article .ra-unit-economics__formula strong { font-family: var(--font-display); font-size: 1.05rem; font-weight: 500; line-height: 1.55; }
.docs-report-article .ra-unit-economics__formula p { margin: 0; color: var(--muted); font-size: .78rem; line-height: 1.6; }
.docs-report-article .ra-unit-economics__scale { border-top: 1px solid var(--report-rule); border-left: 1px solid var(--report-rule); }
.docs-report-article .ra-unit-economics__scale-head,
.docs-report-article .ra-unit-economics__scale-row { display: grid; grid-template-columns: 4rem minmax(0, .8fr) minmax(0, 1.2fr); }
.docs-report-article .ra-unit-economics__scale-head > *,
.docs-report-article .ra-unit-economics__scale-row > * { min-width: 0; padding: .75rem; border-right: 1px solid var(--report-rule); border-bottom: 1px solid var(--report-rule); }
.docs-report-article .ra-unit-economics__scale-head { color: var(--quiet); font-size: .7rem; font-weight: 600; }
.docs-report-article .ra-unit-economics__scale-row { font-size: .76rem; line-height: 1.5; }
.docs-report-article .ra-trend-ledger { display: grid !important; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 0 !important; border-top: 1px solid var(--report-rule) !important; border-left: 1px solid var(--report-rule) !important; }
.docs-report-article .ra-trend-ledger__item { min-width: 0; min-height: 132px !important; display: grid !important; grid-template-columns: 1fr auto; align-content: space-between !important; gap: .75rem !important; padding: 1rem !important; border: 0 !important; border-right: 1px solid var(--report-rule) !important; border-bottom: 1px solid var(--report-rule) !important; }
.docs-report-article .ra-trend-ledger__index { grid-column: 1 / -1; color: var(--quiet); font-size: .7rem; }
.docs-report-article .ra-trend-ledger__item strong { color: var(--fg); font-family: var(--font-display); font-size: 1rem; font-weight: 500; }
.docs-report-article .ra-trend-ledger__direction { color: var(--accent); font-family: var(--font-mono); font-size: .78rem; }
.docs-report-article .ra-trend-ledger__item small { grid-column: 1 / -1; color: var(--muted); font-size: .75rem; line-height: 1.55; }
#medical-content-section-10 .ra-raw__body > .ra-formula-strip,
#silver-economy-section-11 .ra-raw__body > .ra-formula-strip,
#xiaohongshu-micro-creators-section-06 .ra-raw__body > .ra-formula-strip { display: grid !important; grid-template-columns: repeat(5, minmax(0, 1fr)) !important; gap: 0 !important; border-top: 1px solid var(--report-rule) !important; border-left: 1px solid var(--report-rule) !important; }
#medical-content-section-10 .ra-raw__body > .ra-formula-strip > .ra-formula-term,
#silver-economy-section-11 .ra-raw__body > .ra-formula-strip > .ra-formula-term,
#xiaohongshu-micro-creators-section-06 .ra-raw__body > .ra-formula-strip > .ra-formula-term { position: relative; min-width: 0; min-height: 142px !important; display: grid !important; place-items: initial !important; align-content: space-between !important; gap: .65rem !important; padding: 1rem !important; border: 0 !important; border-right: 1px solid var(--report-rule) !important; border-bottom: 1px solid var(--report-rule) !important; background: transparent !important; text-align: left !important; }
.docs-report-article .ra-formula-term:not(:first-child) { padding-left: 1.75rem !important; }
.docs-report-article .ra-formula-term::before { content: attr(data-operator); position: absolute; top: 50%; left: 0; z-index: 1; width: 1.25rem; height: 1.25rem; display: grid; place-items: center; background: var(--page); color: var(--accent); font-family: var(--font-mono); font-size: 1rem; transform: translate(-50%, -50%); }
.docs-report-article .ra-formula-term:first-child::before { content: none; }
.docs-report-article .ra-formula-term__index { color: var(--quiet); font-family: var(--font-mono); font-size: .68rem; }
.docs-report-article .ra-formula-term strong { color: var(--fg); font-family: var(--font-display); font-size: .95rem; font-weight: 500; line-height: 1.35; }
.docs-report-article .ra-formula-term small { color: var(--muted); font-size: .72rem; line-height: 1.5; }
.docs-report-article .ra-formula-term--result { background: color-mix(in oklch, var(--section) 72%, var(--page)) !important; }
.docs-report-article .ra-formula-term--result strong { color: var(--accent); }
@media (max-width: 800px) {
  .docs-report-article .ra-decision-gates,
  .docs-report-article .ra-unit-economics__model { grid-template-columns: minmax(0, 1fr); }
  .docs-report-article .ra-unit-economics__scale { overflow-x: auto; }
  .docs-report-article .ra-unit-economics__scale-head,
  .docs-report-article .ra-unit-economics__scale-row { min-width: 34rem; }
  .docs-report-article .ra-trend-ledger { grid-template-columns: minmax(0, 1fr) !important; }
  .docs-report-article .ra-trend-ledger__item { min-height: 112px !important; }
  #medical-content-section-10 .ra-raw__body > .ra-formula-strip,
  #silver-economy-section-11 .ra-raw__body > .ra-formula-strip,
  #xiaohongshu-micro-creators-section-06 .ra-raw__body > .ra-formula-strip { grid-template-columns: minmax(0, 1fr) !important; }
  #medical-content-section-10 .ra-raw__body > .ra-formula-strip > .ra-formula-term,
  #silver-economy-section-11 .ra-raw__body > .ra-formula-strip > .ra-formula-term,
  #xiaohongshu-micro-creators-section-06 .ra-raw__body > .ra-formula-strip > .ra-formula-term { grid-column: auto !important; grid-row: auto !important; min-height: 104px !important; padding-left: 2.75rem !important; }
  .docs-report-article .ra-formula-term::before { top: 50%; left: 1.35rem; transform: translate(-50%, -50%); }
}
</style>`;

const pad = (value) => String(value).padStart(2, "0");

function renderCitations(slug, refs) {
  return refs.map((ref) => `<a class="ra-cite numeric" href="#${slug}-ref-${pad(ref)}" aria-label="参考文献 ${ref}">[${ref}]</a>`).join("");
}

function renderNarrative(slug, chapterNumber, thesis, narrative) {
  const [title, paragraphs] = narrative;
  return `<div class="ra-chapter-narrative" data-report-depth="integrated-analysis">
  <span class="ra-chapter-narrative__label numeric">核心观点 ${pad(chapterNumber)}</span>
  <p class="ra-chapter-narrative__thesis">${thesis}</p>
  <h3>${title}</h3>
  <div class="ra-chapter-narrative__prose">${paragraphs.map(([text, refs]) => `<p>${text}${renderCitations(slug, refs)}</p>`).join("")}</div>
</div>`;
}

function cleanEvidenceSection($, element) {
  const section = $(element).clone();
  section.find(":scope > .ra-section__head").remove();
  const body = section.children(".ra-section__body");
  body.children("p, h3:not(.ra-references-title), h4").remove();
  return $.html(section);
}

function renderEvidence(slug, $, body) {
  const sections = body.children(".ra-subsection").map((_, element) => cleanEvidenceSection($, element)).get().join("");
  if (!sections) throw new Error(`${slug}: missing evidence sections`);
  return `<div class="ra-evidence-sequence" data-report-depth="evidence-sequence">
  ${sections}
</div>`;
}

function normalizeDecisionChecks($, source) {
  const checks = source.clone();
  const labels = ["决策变量", "领先指标", "触发动作"];
  checks.children("div").each((index, element) => {
    $(element).children("dt").text(labels[index]);
  });
  return checks.html();
}

function renderDecision($, brief, title) {
  const prose = brief.find(".ra-chapter-brief__prose").html();
  const checks = normalizeDecisionChecks($, brief.find(".ra-chapter-brief__checks"));
  if (!title || !prose || !checks) throw new Error("Malformed decision brief");
  return `<div class="ra-chapter-decision" data-report-depth="commercial-implication">
  <h3>${title}</h3>
  <div class="ra-chapter-decision__prose">${prose}</div>
  <dl class="ra-decision-gates">${checks}</dl>
</div>`;
}

function polishReportLanguage(slug, $, report) {
  report.children(".ra-section[data-ra-level='1']").each((index, chapterElement) => {
    const chapter = $(chapterElement);
    const narrative = chapter.find(":scope > .ra-section__body > .ra-chapter-narrative").first();
    const thesis = narrative.find(".ra-chapter-narrative__thesis").html();
    if (!thesis) throw new Error(`${slug}: chapter ${index + 1} is missing its thesis`);
    narrative.replaceWith(renderNarrative(slug, index + 1, thesis, reportNarratives[slug][index]));

    const evidence = chapter.find(":scope > .ra-section__body > .ra-evidence-sequence").first();
    evidence.find(":scope > .ra-evidence-sequence__label, :scope > .ra-evidence-sequence__intro").remove();

    const decision = chapter.find(":scope > .ra-section__body > .ra-chapter-decision").first();
    decision.find(":scope > .ra-chapter-decision__label").remove();
    decision.find(":scope > h3").text(decisionTitles[slug][index]);
    const labels = ["决策变量", "领先指标", "触发动作"];
    decision.find(":scope > .ra-decision-gates > div > dt").each((labelIndex, element) => {
      $(element).text(labels[labelIndex]);
    });
  });
}

const captionRewrites = {
  "medical-content": {
    "表 14 · 趋势判断的确定性分层": "表 14 · 医疗内容趋势的证据确定性",
    "表 15 · 仍需谨慎解释的指标": "表 15 · 医疗内容研究的口径限制",
  },
  "silver-economy": {
    "表 14 · 趋势判断的确定性分层": "表 14 · 银发经济趋势的证据确定性",
    "表 15 · 仍需谨慎解释的指标": "表 15 · 银发经济研究的口径限制",
  },
};

function citationNumbers($, scope) {
  const refs = new Set();
  scope.find("[data-source-ref]").each((_, element) => {
    const ref = Number.parseInt($(element).attr("data-source-ref"), 10);
    if (Number.isFinite(ref)) refs.add(ref);
  });
  scope.find("a.ra-cite").not(".ra-table__source a.ra-cite").each((_, element) => {
    const match = ($(element).attr("href") ?? "").match(/-ref-(\d+)$/);
    if (match) refs.add(Number.parseInt(match[1], 10));
  });
  return [...refs].sort((a, b) => a - b);
}

function polishReportTables(slug, $, report) {
  report.find("figure.ra-table").each((_, element) => {
    const figure = $(element);
    const caption = figure.children(".ra-table__caption").first();
    const rewritten = captionRewrites[slug]?.[caption.text().trim()];
    if (rewritten) caption.text(rewritten);

    let refs = citationNumbers($, figure.closest(".ra-subsection"));
    if (!refs.length) {
      const chapterBody = figure.closest(".ra-section[data-ra-level='1']").children(".ra-section__body");
      refs = citationNumbers($, chapterBody.children(".ra-chapter-narrative, .ra-chapter-decision"));
    }
    if (!refs.length) throw new Error(`${slug}: table source has no supporting references`);

    const subject = caption.text().trim().replace(/^表\s+\d{2}\s+·\s*/, "");
    const source = figure.children(".ra-table__source").first();
    if (!source.length) figure.append('<div class="ra-table__source"></div>');
    const target = figure.children(".ra-table__source").first().empty();
    target.append($("<span>").text("来源："));
    target.append(renderCitations(slug, refs));
    target.append($("<span>").text(`；本报告据此整理与分析“${subject}”。`));
  });
}

const formulaFigures = {
  "medical-content-section-10": {
    caption: "图 07 · 医疗内容的风险调整净贡献",
    terms: [
      ["01", "合规可归因收入", "实际到账且服务关系可追溯"],
      ["02", "内容与投放", "制作、医学审核与合规投放"],
      ["03", "机构与治理", "机构分成、隐私与运营治理"],
      ["04", "预期风险损失", "退款、处罚与声誉损失准备"],
      ["05", "风险调整净贡献", "扩量前必须为正"],
    ],
  },
  "silver-economy-section-11": {
    caption: "图 09 · 银发业务的单位贡献结构",
    terms: [
      ["01", "单位实收收入", "订单、服务周期或家庭账户回款"],
      ["02", "内容与获客", "制作、分发与可归因投放"],
      ["03", "适老服务与售后", "解释、协助、家属沟通与履约"],
      ["04", "退款与风险准备", "退换货、投诉与消费者保护成本"],
      ["05", "单位净贡献", "覆盖固定成本前的真实贡献"],
    ],
  },
  "xiaohongshu-micro-creators-section-06": {
    caption: "图 05 · 单次合作的风险调整净贡献",
    terms: [
      ["01", "项目实收收入", "商单、佣金或自有业务回款"],
      ["02", "直接生产成本", "拍摄、剪辑、样品、差旅与外包"],
      ["03", "权利与履约成本", "授权、排他、改稿、客服与交付"],
      ["04", "税费与损失准备", "税费、退款、坏账与机会成本"],
      ["05", "风险调整净贡献", "决定是否接单、提价或扩量"],
    ],
  },
};

function renderFormulaStrip(terms) {
  const operators = ["", "−", "−", "−", "="];
  return `<div class="ra-formula-strip">${terms.map(([index, title, note], termIndex) => `<div class="ra-formula-term${termIndex === terms.length - 1 ? " ra-formula-term--result" : ""}" data-operator="${operators[termIndex]}"><span class="ra-formula-term__index">${index}</span><strong>${title}</strong><small>${note}</small></div>`).join("")}</div>`;
}

function polishFigures($, report) {
  const trend = report.find("#personal-ip-section-03 .ra-raw").last();
  if (trend.length) {
    trend.find(".ra-raw__body").html(`<div class="ra-trend-ledger">
      <div class="ra-trend-ledger__item"><span class="ra-trend-ledger__index numeric">01</span><strong>制作门槛</strong><span class="ra-trend-ledger__direction">下降</span><small>AI 工具压缩部分脚本、图像与剪辑时间。</small></div>
      <div class="ra-trend-ledger__item"><span class="ra-trend-ledger__index numeric">02</span><strong>内容供给</strong><span class="ra-trend-ledger__direction">上升</span><small>发布成本降低，同类选题和表达更密集。</small></div>
      <div class="ra-trend-ledger__item"><span class="ra-trend-ledger__index numeric">03</span><strong>可信内容价值</strong><span class="ra-trend-ledger__direction">上升</span><small>可核验来源、专业判断与稳定履约更稀缺。</small></div>
    </div>`);
    trend.find(".ra-raw__caption").text("图 03 · AI 普及后的三项结构性变化");
  }

  for (const [sectionId, figure] of Object.entries(formulaFigures)) {
    const raw = report.find(`#${sectionId} .ra-raw`).first();
    if (!raw.length) continue;
    raw.find(".ra-raw__body").html(renderFormulaStrip(figure.terms));
    raw.find(".ra-raw__caption").text(figure.caption);
  }

  const roleFigure = report.find("#silver-economy-section-03 svg").first();
  const recommender = roleFigure.find("g").last();
  recommender.find("line").attr("y2", "200");
  recommender.find("circle").attr("cy", "200");
  recommender.find("text").attr("y", "206");
}

function renderUnitEconomics(config) {
  const rows = config.rows.map(([name, definition, decision]) => `<tr><td class="ra-table__cell--left">${name}</td><td class="ra-table__cell--left">${definition}</td><td class="ra-table__cell--left">${decision}</td></tr>`).join("");
  const scales = config.scales.map(([scale, proof, gate]) => `<div class="ra-unit-economics__scale-row"><strong class="numeric">${scale}</strong><span>${proof}</span><span>${gate}</span></div>`).join("");
  return `<figure class="ra-table ra-unit-economics" data-analysis-framework="unit-economics">
  <figcaption class="ra-table__caption">${config.caption}</figcaption>
  <div class="ra-table__scroll"><table class="ra-table__table"><thead><tr><th class="ra-table__cell--left">分析项</th><th class="ra-table__cell--left">定义</th><th class="ra-table__cell--left">决策用途</th></tr></thead><tbody>${rows}</tbody></table></div>
  <div class="ra-unit-economics__model" data-unit-scale="current-3x-10x">
    <div class="ra-unit-economics__formula"><span class="ra-card__label">计算口径</span><strong>${config.formula}</strong><p>${config.assumption}</p></div>
    <div class="ra-unit-economics__scale"><div class="ra-unit-economics__scale-head"><span>规模</span><span>需要证明</span><span>守门条件</span></div>${scales}</div>
  </div>
  <div class="ra-table__source">来源：本文根据公开资料与对应编号注释整理；分析性表格不表示平台官方口径。</div>
</figure>`;
}

function audit(html) {
  const $ = load(html);
  for (const [slug, narratives] of Object.entries(reportNarratives)) {
    const report = $(`#${slug}-report`);
    const chapters = report.children(".ra-section[data-ra-level='1']");
    if (report.attr("data-commercial-report-narrative") !== narrativeVersion) throw new Error(`${slug}: narrative version audit failed`);
    if (chapters.length !== narratives.length) throw new Error(`${slug}: chapter count audit failed`);
    if (report.find(".ra-chapter-narrative").length !== 7) throw new Error(`${slug}: narrative count audit failed`);
    if (report.find(".ra-chapter-decision").length !== 7) throw new Error(`${slug}: decision count audit failed`);
    if (report.find(".ra-decision-gates > div").length !== 21) throw new Error(`${slug}: gate count audit failed`);
    if (report.find(".ra-unit-economics[data-analysis-framework='unit-economics']").length !== 1) throw new Error(`${slug}: unit economics audit failed`);
    if (report.find(".ra-unit-economics__model[data-unit-scale='current-3x-10x']").length !== 1) throw new Error(`${slug}: unit scale audit failed`);
    if (report.find(".ra-chapter-synthesis, .ra-analysis-chain, .ra-chapter-brief").length) throw new Error(`${slug}: legacy analysis remains`);
    if (report.find(".ra-evidence-sequence .ra-subsection > .ra-section__head").length) throw new Error(`${slug}: fragmented headings remain`);
    if (report.find(".ra-evidence-sequence__label, .ra-evidence-sequence__intro, .ra-chapter-decision__label").length) throw new Error(`${slug}: redundant editorial labels remain`);
    const tables = report.find("figure.ra-table");
    if (tables.filter((_, table) => $(table).children(".ra-table__source").length !== 1).length) throw new Error(`${slug}: table source count audit failed`);
    if (tables.filter((_, table) => !$(table).children(".ra-table__source").find("a.ra-cite").length).length) throw new Error(`${slug}: unreferenced table source remains`);
    const labels = report.find(".ra-chapter-narrative__label, .ra-evidence-sequence__label, .ra-chapter-decision__label, .ra-decision-gates dt")
      .map((_, element) => $(element).text().trim()).get();
    const forbidden = ["本章判断", "证据、图表与原始来源", "经营判断", "需回答", "验证信号", "停止条件"];
    if (labels.some((label) => forbidden.includes(label))) throw new Error(`${slug}: prompt-like report labels remain`);
  }
  if ($(".ra-raw__caption").length !== 40) throw new Error("numbered figure count audit failed");
  if ($("figure.ra-image[data-external-evidence]").length !== 13) throw new Error("external evidence count audit failed");
  if ($.root().text().includes("图表保留原始统计时间、来源编号与适用边界") || $.root().text().includes("本文根据公开资料与对应编号注释整理")) throw new Error("generic report boilerplate remains");
  const sourceTexts = $("figure.ra-table > .ra-table__source").map((_, source) => $(source).text().trim()).get();
  if (new Set(sourceTexts).size !== sourceTexts.length) throw new Error("duplicate table source text remains");
  const trend = $("#personal-ip-section-03 .ra-trend-ledger");
  if (trend.find(".ra-trend-ledger__item").length !== 3 || trend.find("[style*='width']").length) throw new Error("AI trend ledger audit failed");
  for (const sectionId of Object.keys(formulaFigures)) {
    const terms = $(`#${sectionId} .ra-formula-strip > .ra-formula-term`);
    const operators = terms.map((_, term) => $(term).attr("data-operator") ?? "").get().join("|");
    if (terms.length !== 5 || operators !== "|−|−|−|=") throw new Error(`${sectionId}: contribution formula audit failed`);
  }
  const recommender = $("#silver-economy-section-03 svg g").last();
  if (recommender.find("circle").attr("cy") !== "200" || recommender.find("text").attr("y") !== "206") throw new Error("silver decision-role SVG audit failed");
  return $;
}

const $source = load(source, { sourceCodeLocationInfo: true });
const replacements = [];

for (const [slug, narratives] of Object.entries(reportNarratives)) {
  const sourceElement = $source(`#${slug}-report`)[0];
  if (!sourceElement?.sourceCodeLocation) throw new Error(`Missing report ${slug}`);

  const $ = load($source.html(sourceElement), {}, false);
  const report = $(`#${slug}-report`);
  const chapters = report.children(".ra-section[data-ra-level='1']");
  if (chapters.length !== 7 || narratives.length !== 7) throw new Error(`${slug}: expected seven chapters`);

  if (report.find(".ra-chapter-narrative").length === 7) {
    report.attr("data-commercial-report-narrative", narrativeVersion);
    polishReportLanguage(slug, $, report);
    polishFigures($, report);
    const evidence = chapters
      .eq(unitEconomics[slug].chapter)
      .children(".ra-section__body")
      .children(".ra-evidence-sequence");
    const unitFigure = report.find(".ra-unit-economics").first();
    evidence.before(unitFigure.length ? unitFigure : renderUnitEconomics(unitEconomics[slug]));
    const framework = report.find(".ra-framework").first();
    const frameworkEvidence = framework
      .closest(".ra-section[data-ra-level='1']")
      .children(".ra-section__body")
      .children(".ra-evidence-sequence");
    frameworkEvidence.before(framework);
    polishReportTables(slug, $, report);
    replacements.push({
      start: sourceElement.sourceCodeLocation.startOffset,
      end: sourceElement.sourceCodeLocation.endOffset,
      text: $.html(report).replace(/[ \t]+$/gm, ""),
    });
    continue;
  }

  report.attr("data-commercial-report-narrative", narrativeVersion);
  chapters.each((index, chapterElement) => {
    const chapter = $(chapterElement);
    const body = chapter.children(".ra-section__body");
    const synthesis = body.children(".ra-chapter-synthesis").first();
    const brief = body.children(".ra-chapter-brief").first();
    const framework = body.children(".ra-framework").first();
    const originalUnit = body.children(".ra-unit-economics").first();
    const thesis = synthesis.find(".ra-chapter-synthesis__thesis").html();
    if (!thesis || !brief.length) throw new Error(`${slug}: chapter ${index + 1} is not the enriched source`);

    const narrative = renderNarrative(slug, index + 1, thesis, narratives[index]);
    const evidence = renderEvidence(slug, $, body);
    const decision = renderDecision($, brief, decisionTitles[slug][index]);
    const frameworkHtml = framework.length ? $.html(framework) : "";
    const unitHtml = index === unitEconomics[slug].chapter
      ? originalUnit.length ? $.html(originalUnit) : renderUnitEconomics(unitEconomics[slug])
      : "";
    body.html(`${narrative}${unitHtml}${frameworkHtml}${evidence}${decision}`);
  });
  polishFigures($, report);
  polishReportTables(slug, $, report);

  replacements.push({
    start: sourceElement.sourceCodeLocation.startOffset,
    end: sourceElement.sourceCodeLocation.endOffset,
    text: $.html(report).replace(/[ \t]+$/gm, ""),
  });
}

const currentStyle = $source("#commercial-report-narrative")[0] || $source("#commercial-report-enrichment")[0];
if (currentStyle?.sourceCodeLocation) {
  replacements.push({
    start: currentStyle.sourceCodeLocation.startOffset,
    end: currentStyle.sourceCodeLocation.endOffset,
    text: rewriteStyle,
  });
} else {
  const head = $source("head")[0];
  replacements.push({
    start: head.sourceCodeLocation.endTag.startOffset,
    end: head.sourceCodeLocation.endTag.startOffset,
    text: `${rewriteStyle}\n`,
  });
}

let output = source;
for (const replacement of replacements.sort((a, b) => b.start - a.start)) {
  output = `${output.slice(0, replacement.start)}${replacement.text}${output.slice(replacement.end)}`;
}

audit(output);
if (process.argv.includes("--check")) {
  console.log(JSON.stringify({ reports: Object.keys(reportNarratives), chaptersPerReport: 7, status: "ready" }, null, 2));
} else {
  writeFileSync(file, output.replace(/[ \t]+$/gm, ""));
  console.log(`Rewrote four commercial report narratives in ${file.pathname}`);
}
