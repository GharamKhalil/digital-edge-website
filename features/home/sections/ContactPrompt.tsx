'use client';
import { useSite, Button } from '../../../shared/site/Site';
export default function ContactPrompt() {
  const { t } = useSite();
  return <section className="home-contact section">
    <div className="container home-contact-inner">
      <div>
        <h2>
          {t('لنناقش مشروعك القادم', 'Let’s discuss your next project')}
        </h2>
        <p>
          {t('شاركنا الفكرة أو التحدي. نرتّب معك الاحتياج والخطوة التالية.', 'Tell us about your idea or challenge. We’ll shape the need and the next step together.')}
        </p>
      </div>
      <div className="contact-prompt-actions">
        <Button to="/project-builder">
          {t('ابدأ مشروعك', 'Start a project')}
        </Button>
        <Button to="/contact" secondary>
          {t('تواصل معنا', 'Contact us')}
        </Button>
      </div>
    </div>
  </section>;
}
