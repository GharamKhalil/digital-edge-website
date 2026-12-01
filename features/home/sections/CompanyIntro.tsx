'use client';
// النبذة المختصرة؛ لا تتضمن أرقام خبرة أو ادعاءات غير موثقة.
import { Check } from 'lucide-react';
import { useSite, Button, Eyebrow } from '../../../shared/site/Site';
export default function CompanyIntro() {
  const { t, messages } = useSite();
  return <section className="container section home-intro">
    <div>
      <Eyebrow>
        {t('home.companyIntro.aboutUs')}
      </Eyebrow>
      <h2>
        {t('home.companyIntro.partnerNextDigitalStep')}
      </h2>
    </div>
    <div>
      <p>
        {t('home.companyIntro.bringDesignDevelopmentAutomation')}
      </p>
      <ul className="intro-points">
        {messages.home.companyIntro.points.map(point => <li key={point}>
          <Check size={18} />
          {point}
        </li>)}
      </ul>
      <Button to="/about" secondary>
        {t('home.companyIntro.getKnowUs')}
      </Button>
    </div>
  </section>;
}
