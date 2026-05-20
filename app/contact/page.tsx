"use client";

import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { toast } from "@/components/ui/use-toast";

const budgetOptions = ["30K-80K", "80K-200K", "200K-500K", "500K+"];

const contactSchema = z.object({
  name: z.string().min(2, { message: "请留下至少两个字的称呼" }),
  email: z.string().email({ message: "请输入有效邮箱" }),
  phoneNumber: z.string().min(6, { message: "请留下可联系的电话或微信" }),
  budget: z.string().min(1, { message: "请选择一个预算区间" }),
  message: z.string().min(10, { message: "请简单说说项目背景，至少 10 个字" }),
});

type ContactFormValues = z.infer<typeof contactSchema>;

const waitForContactReady = async () => {
  await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));

  const documentReady =
    document.readyState === "complete"
      ? Promise.resolve()
      : new Promise<void>((resolve) => {
          window.addEventListener("load", () => resolve(), { once: true });
        });

  const fontReady = document.fonts?.ready?.catch(() => undefined) ?? Promise.resolve();
  const imageReady = Promise.all(
    Array.from(document.images).map((image) => {
      if (image.complete) return Promise.resolve();

      return new Promise<void>((resolve) => {
        const finish = () => {
          image.removeEventListener("load", finish);
          image.removeEventListener("error", finish);
          resolve();
        };

        image.addEventListener("load", finish, { once: true });
        image.addEventListener("error", finish, { once: true });
      });
    }),
  );

  await Promise.all([documentReady, fontReady, imageReady]);
  await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
};

const coCreationSteps = [
  ["01", "Co-brief", "共同定义问题"],
  ["02", "Co-create", "共同判断方向"],
  ["03", "Co-build", "品牌、技术、内容同步推进"],
  ["04", "Co-launch", "把上线做成一次爆发"],
  ["05", "Co-grow", "复盘数据，进入下一轮增长"],
];

const collaborationFrames = [
  {
    title: "Brand Ignition Sprint",
    meta: "7-14 天",
    text: "适合新品牌、新业务线和融资前项目，快速完成定位、视觉、Landing page 与首批传播资产。",
  },
  {
    title: "Culture-Tech Brand System",
    meta: "4-8 周",
    text: "适合企业升级、文旅/空间项目，把品牌策略、视觉系统、官网小程序和发布 campaign 统一推进。",
  },
  {
    title: "Annual Co-creation Partner",
    meta: "12 个月",
    text: "适合长期增长伙伴，覆盖季度 campaign、月度内容视觉支持、数据复盘和新项目优先排期。",
  },
];

export default function ContactPage() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitState, setSubmitState] = useState<"idle" | "success" | "error">("idle");

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: {
      name: "",
      email: "",
      phoneNumber: "",
      budget: "",
      message: "",
    },
  });

  const selectedBudget = watch("budget");

  const statusText = useMemo(() => {
    if (submitState === "success") return "已收到。我们会先读懂问题，再进入下一步。";
    if (submitState === "error") return "发送没有成功，请稍后再试，或直接通过微信/邮箱联系。";
    return "提交后，我们会带着问题清单与你确认一次共创 brief。";
  }, [submitState]);

  useEffect(() => {
    let cancelled = false;

    waitForContactReady().then(() => {
      if (!cancelled) {
        window.dispatchEvent(new Event("page-component-ready"));
      }
    });

    return () => {
      cancelled = true;
    };
  }, []);

  const onSubmit = async (values: ContactFormValues) => {
    setIsSubmitting(true);
    setSubmitState("idle");

    try {
      const response = await fetch("/api/send-email", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          to: "2424791234@qq.com",
          subject: "creeper & co Contact Form Submission",
          ...values,
        }),
      });

      if (!response.ok) {
        throw new Error("发送失败，请重试");
      }

      toast({
        title: "已收到你的项目线索",
        description: "creeper & co 会尽快与你确认下一步。",
      });
      setSubmitState("success");
      reset();
    } catch {
      toast({
        title: "发送失败",
        description: "请稍后再试。",
        variant: "destructive",
      });
      setSubmitState("error");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="contact-page dify-blue-grid-surface">
      <div className="contact-frame dify-layout-frame">
        <motion.aside
          className="contact-intro dify-layout-cell"
          initial={{ opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.72, ease: [0.16, 1, 0.3, 1] }}
        >
          <p className="contact-kicker">creeper & co / WILL makes it happen</p>
          <h1>
            先潜伏进问题，
            <span>再把结果做出来。</span>
          </h1>
          <p className="contact-lede">
            文化为根，科技为器，创意为刃。我们与企业、创业者和创作者共创可上线、可传播、可复用的品牌系统。
          </p>

          <div className="contact-proof-grid" aria-label="合作框架">
            {collaborationFrames.map((item) => (
              <article key={item.title}>
                <div>
                  <strong>{item.title}</strong>
                  <span>{item.meta}</span>
                </div>
                <p>{item.text}</p>
              </article>
            ))}
          </div>
        </motion.aside>

        <motion.div
          className="contact-form-cell dify-layout-cell"
          initial={{ opacity: 0, y: 34 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.72, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className="contact-form-shell">
            <div className="contact-form-head">
              <p>Start a co-brief</p>
              <h2>告诉我们，你想把什么做成结果。</h2>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="contact-form">
              <label>
                <span>称呼</span>
                <input autoComplete="name" {...register("name")} />
                {errors.name ? <small>{errors.name.message}</small> : null}
              </label>

              <label>
                <span>邮箱</span>
                <input autoComplete="email" inputMode="email" {...register("email")} />
                {errors.email ? <small>{errors.email.message}</small> : null}
              </label>

              <label>
                <span>电话 / 微信</span>
                <input autoComplete="tel" {...register("phoneNumber")} />
                {errors.phoneNumber ? <small>{errors.phoneNumber.message}</small> : null}
              </label>

              <div className="contact-budget-group">
                <span>预算区间</span>
                <div>
                  {budgetOptions.map((budget) => (
                    <button
                      key={budget}
                      type="button"
                      className={selectedBudget === budget ? "is-selected" : ""}
                      onClick={() => {
                        setValue("budget", budget, { shouldValidate: true });
                      }}
                    >
                      {budget}
                    </button>
                  ))}
                </div>
                {errors.budget ? <small>{errors.budget.message}</small> : null}
              </div>

              <label className="contact-message-field">
                <span>项目背景</span>
                <textarea
                  rows={5}
                  placeholder="例如：我们准备做品牌升级 / 官网上线 / 空间视觉 / 创作者品牌包，希望先做一次共创诊断。"
                  {...register("message")}
                />
                {errors.message ? <small>{errors.message.message}</small> : null}
              </label>

              <div className="contact-submit-row">
                <p>{statusText}</p>
                <button type="submit" disabled={isSubmitting}>
                  <span>{isSubmitting ? "发送中" : "提交 brief"}</span>
                  <i aria-hidden="true">→</i>
                </button>
              </div>
            </form>
          </div>
        </motion.div>

        <motion.div
          className="contact-method dify-layout-cell"
          initial={{ opacity: 0, y: 26 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.72, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
        >
          {coCreationSteps.map(([index, title, text]) => (
            <article key={title}>
              <span>{index}</span>
              <strong>{title}</strong>
              <p>{text}</p>
            </article>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
