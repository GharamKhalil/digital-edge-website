'use client';
import { useSite, Button } from '../../../shared/site/Site';
export default function ContactPrompt() {
  const { t } = useSite();
  return <section className="home-contact section">
    <div className="container home-contact-inner">
      <div>
        <h2>
          {t('home.contactPrompt.nextProjectStarts')}
        </h2>
        <p>
          {t('home.contactPrompt.tellUsAboutIdea')}
        </p>
      </div>
      <div className="contact-prompt-actions">
        <Button to="/project-builder">
          {t('common.startProject')}
        </Button>
        <Button to="/contact" secondary>
          {t('common.contactUs')}
        </Button>
      </div>
    </div>
  </section>;
}
