// التوصية نقطة بداية يراجعها الفريق، وليست عرض سعر. لا تجمع الأداة بيانات شخصية.
export const finderQuestions=[
 {id:'goal',ar:'ما النتيجة الأساسية التي تريدها؟',en:'What is your main goal?',options:[['websites','تعريف الناس بنشاطي','Present my business'],['ecommerce','بيع المنتجات','Sell products'],['mobile-apps','تطبيق على الجوال','Build a mobile app'],['business-systems','تنظيم عمليات العمل','Organize operations'],['design','تصميم تجربة وهوية','Design an experience & identity'],['automation-ai','تقليل العمل المتكرر','Reduce repetitive work'],['help','أحتاج مساعدة في التحديد','Help me decide']]},
 {id:'audience',ar:'من سيستخدم الحل غالبًا؟',en:'Who will mainly use it?',options:[['customers','العملاء والجمهور','Customers & the public'],['team','فريق العمل','My team'],['both','العملاء والفريق','Customers & team']]},
 {id:'stage',ar:'من أين نبدأ؟',en:'Where are we starting?',options:[['new','فكرة أو مشروع جديد','A new idea or project'],['existing','تطوير مشروع قائم','Improve an existing project'],['explore','أستكشف الخيارات','Explore the options']]},
] as const;
export function recommendService(answers:{goal:string;audience:string;stage:string}){
 if(!finderQuestions.every(question=>question.options.some(option=>option[0]===answers[question.id])))return null;
 return answers.goal==='help'?(answers.audience==='team'?'business-systems':'websites'):answers.goal;
}
