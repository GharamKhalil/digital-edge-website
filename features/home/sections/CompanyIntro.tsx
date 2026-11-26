'use client';
// النبذة المختصرة؛ لا تتضمن أرقام خبرة أو ادعاءات غير موثقة.
import { Check } from 'lucide-react';
import { useSite, Button, Eyebrow } from '../../../shared/site/Site';
export default function CompanyIntro() {
  const { t } = useSite();
  return <section className="container section home-intro">
    <div>
      <Eyebrow>
        {t('من نحن', 'ABOUT US')}
      </Eyebrow>
      <h2>
        {t('شريكك في بناء الخطوة الرقمية القادمة', 'Your partner for the next digital step')}
      </h2>
    </div>
    <div>
      <p>
        {t('نجمع التصميم والتطوير والأتمتة والتشغيل في تعاون واضح يبدأ من احتياجك. نناقش الأولويات، ونراجع العمل معك على مراحل، ونسلّم ما اتفقنا عليه بوثائق وصلاحيات واضحة.', 'We bring design, development, automation and operations into a clear collaboration that starts with your needs. We agree priorities, review progress together and hand over the agreed work with documentation and access.')}
      </p>
      <ul className="intro-points">
        {[['فهم الاحتياج', 'Understand the need'], ['تنفيذ منظم', 'Organized execution'], ['تسليم واضح', 'Clear handover']].map(([ar, en]) => <li key={en}>
          <Check size={18} />
          {t(ar, en)}
        </li>)}
      </ul>
      <Button to="/about" secondary>
        {t('تعرّف علينا', 'Get to know us')}
      </Button>
    </div>
  </section>;
}
