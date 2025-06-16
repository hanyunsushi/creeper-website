"use client"

import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Button } from "@/components/ui/button"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { toast } from "@/components/ui/use-toast"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useLoading } from "@/app/context/LoadingContext"

const formSchema = z.object({
  name: z.string().min(2, { message: "姓名至少应有两个字符" }),
  email: z.string().email({ message: "请输入有效的邮箱地址" }),
  phoneNumber: z.string().min(10, { message: "请输入有效的手机号码" }),
  budget: z.string().min(1, { message: "请输入您的预算" }),
  message: z.string().min(10, { message: "内容至少应有10个字符" }),
})

export default function ContactPage() {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const { stopLoading } = useLoading()

  // 页面加载完成后停止加载动画
  useEffect(() => {
    // 确保页面已加载完成
    if (document.readyState === 'complete') {
      console.log('Contact page loaded - stopping loader');
      stopLoading();
    } else {
      // 如果页面尚未加载完成，监听load事件
      const handleLoad = () => {
        console.log('Contact page loaded (event) - stopping loader');
        stopLoading();
      };
      window.addEventListener('load', handleLoad, { once: true });
      return () => window.removeEventListener('load', handleLoad);
    }
    
    // 无论如何，设置一个超时来确保最终会停止加载动画
    const timeoutId = setTimeout(() => {
      console.log('Contact page timeout - stopping loader');
      stopLoading();
    }, 2000);
    
    return () => clearTimeout(timeoutId);
  }, [stopLoading]);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      email: "",
      phoneNumber: "",
      budget: "",
      message: "",
    },
  })

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsSubmitting(true)
    try {
      const response = await fetch('/api/send-email', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          to: '2424791234@qq.com',
          subject: 'New Contact Form Submission',
          ...values
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to send message');
      }

      toast({
        title: "Message sent!",
        description: "We'll get back to you as soon as possible.",
      });
      form.reset();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to send message. Please try again later.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-white" style={{ backgroundColor: "#f8f9fa" }}>
      <div className="container mx-auto px-4 py-16">
        <motion.div
          className="max-w-2xl mx-auto"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          onAnimationComplete={() => {
            // 动画完成后也停止加载动画
            stopLoading();
          }}
        >
          <h1 className="text-4xl font-bold mb-8 text-center text-black">Get in Touch</h1>
          <p className="text-gray-700 text-center mb-12">
          "L'amour volé"
          </p>

          <motion.div
            className="bg-white p-8 rounded-2xl shadow-xl border border-gray-100"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
          >
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-gray-700 font-medium">姓名</FormLabel>
                      <FormControl>
                        <Input placeholder="您的姓名" {...field} className="bg-white border border-gray-300 text-gray-900 placeholder:text-gray-400 h-12 focus:ring-2 focus:ring-blue-200" />
                      </FormControl>
                      <FormMessage className="text-blue-500" />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-gray-700 font-medium">电子邮箱</FormLabel>
                      <FormControl>
                        <Input placeholder="您的邮箱" {...field} className="bg-white border border-gray-300 text-gray-900 placeholder:text-gray-400 h-12 focus:ring-2 focus:ring-blue-200" />
                      </FormControl>
                      <FormMessage className="text-blue-500" />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="phoneNumber"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-gray-700 font-medium">电话</FormLabel>
                      <FormControl>
                        <Input placeholder="联系电话（选填）" {...field} className="bg-white border border-gray-300 text-gray-900 placeholder:text-gray-400 h-12 focus:ring-2 focus:ring-blue-200" />
                      </FormControl>
                      <FormMessage className="text-blue-500" />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="budget"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-gray-700 font-medium">预算</FormLabel>
                      <FormControl>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <SelectTrigger className="bg-white border border-gray-300 text-gray-900 placeholder:text-gray-400 h-12 focus:ring-2 focus:ring-blue-200">
                            <SelectValue placeholder="预算范围" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="< 1万">少于1万</SelectItem>
                            <SelectItem value="1-5万">1-5万</SelectItem>
                            <SelectItem value="5-10万">5-10万</SelectItem>
                            <SelectItem value="10-50万">10-50万</SelectItem>
                            <SelectItem value="> 50万">超过50万</SelectItem>
                          </SelectContent>
                        </Select>
                      </FormControl>
                      <FormMessage className="text-blue-500" />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="message"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-gray-700 font-medium">留言</FormLabel>
                      <FormControl>
                        <Textarea placeholder="请描述您的需求" {...field} className="resize-none bg-white border border-gray-300 text-gray-900 placeholder:text-gray-400 min-h-32 focus:ring-2 focus:ring-blue-200" />
                      </FormControl>
                      <FormMessage className="text-blue-500" />
                    </FormItem>
                  )}
                />
                <Button 
                  type="submit" 
                  className="w-full bg-blue-600 text-white hover:bg-blue-700 transition-colors font-semibold" 
                  disabled={isSubmitting}
                >
                  {isSubmitting ? "Sending..." : "确认提交"}
                </Button>
              </form>
            </Form>
          </motion.div>
        </motion.div>
      </div>
    </div>
  )
} 