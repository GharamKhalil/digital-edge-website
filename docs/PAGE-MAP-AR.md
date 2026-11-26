# خريطة الملفات والبرومبتات

لكل مسار ملف page.tsx مستقل داخل app؛ الهياكل المتشابهة مشتركة وبياناتها منفصلة.

| الواجهة | المسار | المكون | التنسيق | البرومبت |
|---|---|---|---|---|
| الرئيسية | `/` | `features/home/Home.tsx + Hero.tsx` | `features/home/Hero.css + sections/*.css` | [02-home.md](prompts/02-home.md) |
| قائمة الخدمات | `/services` | `features/services/Services.tsx` | `features/services/Services.css + shared/site/UI.css` | [03-services.md](prompts/03-services.md) |
| المواقع الإلكترونية | `/services/websites` | `features/services/ServiceDetail.tsx` | `features/services/ServiceDetail.css` | [10-service-websites.md](prompts/10-service-websites.md) |
| المتاجر الإلكترونية | `/services/ecommerce` | `features/services/ServiceDetail.tsx` | `features/services/ServiceDetail.css` | [10-service-ecommerce.md](prompts/10-service-ecommerce.md) |
| تطبيقات الجوال | `/services/mobile-apps` | `features/services/ServiceDetail.tsx` | `features/services/ServiceDetail.css` | [10-service-mobile-apps.md](prompts/10-service-mobile-apps.md) |
| أنظمة الأعمال | `/services/business-systems` | `features/services/ServiceDetail.tsx` | `features/services/ServiceDetail.css` | [10-service-business-systems.md](prompts/10-service-business-systems.md) |
| المحاسبة والفوترة | `/services/accounting` | `features/services/ServiceDetail.tsx` | `features/services/ServiceDetail.css` | [10-service-accounting.md](prompts/10-service-accounting.md) |
| الأتمتة والذكاء الاصطناعي | `/services/automation-ai` | `features/services/ServiceDetail.tsx` | `features/services/ServiceDetail.css` | [10-service-automation-ai.md](prompts/10-service-automation-ai.md) |
| التصميم والتواصل الاجتماعي | `/services/social-media` | `features/services/ServiceDetail.tsx` | `features/services/ServiceDetail.css` | [10-service-social-media.md](prompts/10-service-social-media.md) |
| تشغيل المتاجر الإلكترونية | `/services/store-operations` | `features/services/ServiceDetail.tsx` | `features/services/ServiceDetail.css` | [10-service-store-operations.md](prompts/10-service-store-operations.md) |
| الصيانة والدعم الفني | `/services/maintenance` | `features/services/ServiceDetail.tsx` | `features/services/ServiceDetail.css` | [10-service-maintenance.md](prompts/10-service-maintenance.md) |
| حلول الأعمال | `/solutions` | `features/solutions/Solutions.tsx` | `features/solutions/Solutions.css` | [20-solutions.md](prompts/20-solutions.md) |
| النقل والخدمات اللوجستية | `/solutions/logistics` | `features/solutions/SolutionDetail.tsx` | `features/solutions/SolutionDetail.css` | [21-solution-logistics.md](prompts/21-solution-logistics.md) |
| المصانع والإنتاج | `/solutions/manufacturing` | `features/solutions/SolutionDetail.tsx` | `features/solutions/SolutionDetail.css` | [21-solution-manufacturing.md](prompts/21-solution-manufacturing.md) |
| المحلات والفروع | `/solutions/retail` | `features/solutions/SolutionDetail.tsx` | `features/solutions/SolutionDetail.css` | [21-solution-retail.md](prompts/21-solution-retail.md) |
| منصات توصيل الطلبات | `/solutions/delivery` | `features/solutions/SolutionDetail.tsx` | `features/solutions/SolutionDetail.css` | [21-solution-delivery.md](prompts/21-solution-delivery.md) |
| المحاسبة والفوترة | `/solutions/finance` | `features/solutions/SolutionDetail.tsx` | `features/solutions/SolutionDetail.css` | [21-solution-finance.md](prompts/21-solution-finance.md) |
| الأتمتة حسب الطلب | `/solutions/custom-automation` | `features/solutions/SolutionDetail.tsx` | `features/solutions/SolutionDetail.css` | [21-solution-custom-automation.md](prompts/21-solution-custom-automation.md) |
| معرض الأعمال | `/work` | `features/work/Work.tsx` | `features/work/Work.css + shared/site/UI.css` | [30-work.md](prompts/30-work.md) |
| تفاصيل العمل | `/work/[slug]` | `features/work/ProjectDetail.tsx` | `features/work/ProjectDetail.css` | [31-project-detail.md](prompts/31-project-detail.md) |
| مركز التجارب | `/demos` | `features/demos/Demos.tsx` | `features/demos/Demos.css` | [40-demos.md](prompts/40-demos.md) |
| تجربة website | `/demos/website` | `features/demos/widgets/WebsiteDemo.tsx` | `features/demos/widgets/WebsiteDemo.css أو ../DemoWidgets.css` | [41-demo-website.md](prompts/41-demo-website.md) |
| تجربة store | `/demos/store` | `features/demos/widgets/StoreDemo.tsx` | `features/demos/widgets/StoreDemo.css أو ../DemoWidgets.css` | [41-demo-store.md](prompts/41-demo-store.md) |
| تجربة booking | `/demos/booking` | `features/demos/widgets/BookingDemo.tsx` | `features/demos/widgets/BookingDemo.css أو ../DemoWidgets.css` | [41-demo-booking.md](prompts/41-demo-booking.md) |
| تجربة inventory | `/demos/inventory` | `features/demos/widgets/InventoryDemo.tsx` | `features/demos/widgets/InventoryDemo.css أو ../DemoWidgets.css` | [41-demo-inventory.md](prompts/41-demo-inventory.md) |
| تجربة finance | `/demos/finance` | `features/demos/widgets/FinanceDemo.tsx` | `features/demos/widgets/FinanceDemo.css أو ../DemoWidgets.css` | [41-demo-finance.md](prompts/41-demo-finance.md) |
| تجربة automation | `/demos/automation` | `features/demos/widgets/AutomationDemo.tsx` | `features/demos/widgets/AutomationDemo.css أو ../DemoWidgets.css` | [41-demo-automation.md](prompts/41-demo-automation.md) |
| تجربة content | `/demos/content` | `features/demos/widgets/ContentDemo.tsx` | `features/demos/widgets/ContentDemo.css أو ../DemoWidgets.css` | [41-demo-content.md](prompts/41-demo-content.md) |
| تجربة orders | `/demos/orders` | `features/demos/widgets/OrdersDemo.tsx` | `features/demos/widgets/OrdersDemo.css أو ../DemoWidgets.css` | [41-demo-orders.md](prompts/41-demo-orders.md) |
| تجربة support | `/demos/support` | `features/demos/widgets/SupportDemo.tsx` | `features/demos/widgets/SupportDemo.css أو ../DemoWidgets.css` | [41-demo-support.md](prompts/41-demo-support.md) |
| طريقة العمل | `/process` | `features/process/Process.tsx` | `features/process/Process.css` | [50-process.md](prompts/50-process.md) |
| عن الشركة | `/about` | `features/about/About.tsx` | `features/about/About.css` | [51-about.md](prompts/51-about.md) |
| التواصل | `/contact` | `features/contact/Contact.tsx + InquiryForm.tsx` | `features/contact/Contact.css + InquiryForm.css` | [60-contact.md](prompts/60-contact.md) |
| مخطط المشروع | `/project-builder` | `features/contact/InquiryForm.tsx` | `features/contact/InquiryForm.css` | [61-project-builder.md](prompts/61-project-builder.md) |
| الأسئلة الشائعة | /faq | features/faq/FaqPage.tsx؛ المحتوى content/faqs.ts | features/faq/FaqPage.css | — |
| المعرفة | `/insights` | `features/insights/Insights.tsx` | `features/insights/Insights.css` | [70-insights.md](prompts/70-insights.md) |
| المقال | `/insights/[slug]` | `features/insights/Article.tsx` | `features/insights/Insights.css` | [71-article.md](prompts/71-article.md) |
| السياسة privacy | `/legal/privacy` | `features/legal/Legal.tsx` | `features/insights/Insights.css` | [80-legal-privacy.md](prompts/80-legal-privacy.md) |
| السياسة terms | `/legal/terms` | `features/legal/Legal.tsx` | `features/insights/Insights.css` | [80-legal-terms.md](prompts/80-legal-terms.md) |
| السياسة contracting | `/legal/contracting` | `features/legal/Legal.tsx` | `features/insights/Insights.css` | [80-legal-contracting.md](prompts/80-legal-contracting.md) |
| السياسة support | `/legal/support` | `features/legal/Legal.tsx` | `features/insights/Insights.css` | [80-legal-support.md](prompts/80-legal-support.md) |
| لوحة الإدارة | `/admin` | `features/admin/Admin.tsx` | `features/admin/Admin.css` | [90-admin.md](prompts/90-admin.md) |
| محرر العمل | `/admin/projects/new و /admin/projects/[id]/edit` | `features/admin/ProjectEditor.tsx` | `features/admin/ProjectEditor.css` | [91-editor.md](prompts/91-editor.md) |
