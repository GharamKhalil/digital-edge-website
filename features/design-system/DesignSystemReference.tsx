'use client';
import {Inbox, Send} from 'lucide-react';
import {useState} from 'react';
import {brand} from '../../config/brand';
import {AA_LARGE_OR_UI, AA_TEXT, contrastRatio} from '../../config/contrast';
import {useSite} from '../../shared/site/Site';
import {Accordion, Badge, Button, ButtonLink, Card, Checkbox, Dialog, EmptyState, Input, SectionHeading, Select, Skeleton, SkeletonText, Tabs, Textarea, TextLink, ToastProvider, useToast} from '../../shared/components';
import {MotionReference} from './MotionReference';

// مرجع داخلي: كل رمز ومكوّن وحالة في مكان واحد، باللغتين والوضعين (من أزرار الهيدر). يُحدَّث عند إضافة مكوّن.
type ThemeName = keyof typeof brand.themes;
const pairs: [string, string, number][] = [['text', 'background', AA_TEXT], ['muted', 'background', AA_TEXT], ['muted', 'surface', AA_TEXT], ['accent-text', 'background', AA_TEXT], ['accent-text', 'surface', AA_TEXT], ['error', 'panel', AA_TEXT], ['success', 'panel', AA_TEXT], ['focus', 'surface', AA_LARGE_OR_UI], ['border-strong', 'panel', AA_LARGE_OR_UI]];

function Section({id, title, children}: {id: string; title: string; children: React.ReactNode}) {
  return <section className="dsr-section" aria-labelledby={id}><h2 id={id} className="ds-h3">{title}</h2>{children}</section>;
}

function ToastDemo() {
  const {t} = useSite();
  const show = useToast();
  return <div className="dsr-row">
    <Button variant="secondary" onClick={() => show(t('designSystem.reference.changesSaved'), 'success')}>{t('designSystem.reference.successToast')}</Button>
    <Button variant="secondary" onClick={() => show(t('designSystem.reference.couldSendPleaseTry'), 'error')}>{t('designSystem.reference.errorToast')}</Button>
  </div>;
}

export function DesignSystemReference() {
  const {t, lang} = useSite();
  const [dialogOpen, setDialogOpen] = useState(false);
  const themes = Object.keys(brand.themes) as ThemeName[];
  return <ToastProvider closeLabel={t('designSystem.reference.close')}>
    <div className="container dsr">
      <SectionHeading level="h1" eyebrow={t('designSystem.reference.internalDevelopmentOnly')} title={t('designSystem.reference.designSystem')}
        description={t('designSystem.reference.tokensComponentsTheirStates')} />

      <Section id="dsr-colors" title={t('designSystem.reference.colourContrastWcag2')}>
        <div className="dsr-swatches">
          {Object.entries({navy: brand.colors.navy, accent: brand.colors.accent, white: brand.colors.white}).map(([name, value]) =>
            <div key={name} className="dsr-swatch"><span style={{background: value}} /><b>{name}</b><code dir="ltr">{value}</code></div>)}
        </div>
        <p className="ds-muted">{t('designSystem.reference.navyTextOrange')}: <b dir="ltr">{contrastRatio(brand.colors.navy, brand.colors.accent).toFixed(2)}:1</b> · {t('designSystem.reference.whiteOrange')}: <b dir="ltr">{contrastRatio('#FFFFFF', brand.colors.accent).toFixed(2)}:1</b> ({t('designSystem.reference.allowedText')})</p>
        <div className="dsr-table-wrap"><table className="dsr-table">
          <thead><tr><th>{t('designSystem.reference.colourBackground')}</th>{themes.map(mode => <th key={mode}>{mode}</th>)}<th>{t('designSystem.reference.minimum')}</th></tr></thead>
          <tbody>{pairs.map(([fg, bg, min]) => <tr key={fg + bg}><td><code dir="ltr">{fg} / {bg}</code></td>
            {themes.map(mode => { const colors = brand.themes[mode] as Record<string, string>; const ratio = contrastRatio(colors[fg], colors[bg]);
              return <td key={mode} dir="ltr"><span className="dsr-chip" style={{color: colors[fg], background: colors[bg]}}>Aa أب</span> {ratio.toFixed(2)} {ratio >= min ? '✓' : '✗'}</td>; })}
            <td dir="ltr">{min}:1</td></tr>)}</tbody>
        </table></div>
      </Section>

      <Section id="dsr-type" title={t('designSystem.reference.typography')}>
        <p className="ds-muted">{t('designSystem.reference.arabicIbmPlexSans')}</p>
        <p className="ds-h1">{t('designSystem.reference.engineerDigitalFuture')}</p>
        <p className="ds-h2">{t('designSystem.reference.secondLevelSectionHeading')}</p>
        <p className="ds-h3">{t('designSystem.reference.thirdLevelSubheading')}</p>
        <p className="ds-body">{t('designSystem.reference.bodyTextComfortableReading')}</p>
        <ul className="dsr-tokens" dir="ltr">{Object.entries(brand.text).map(([name, value]) => <li key={name}><code>--text-{name}</code> {value}</li>)}</ul>
      </Section>

      <Section id="dsr-space" title={t('designSystem.reference.spacing')}>
        <div className="dsr-space">{Object.entries(brand.space).map(([step, value]) => <div key={step}><span style={{inlineSize: value}} /><code dir="ltr">--space-{step} · {value}</code></div>)}</div>
      </Section>

      <Section id="dsr-buttons" title={t('designSystem.reference.buttonsLinks')}>
        <div className="dsr-row">
          <Button>{t('common.startProject')}</Button>
          <Button variant="secondary">{t('designSystem.reference.exploreWork')}</Button>
          <Button variant="ghost">{t('designSystem.reference.quietAction')}</Button>
          <Button variant="danger">{t('designSystem.reference.archive')}</Button>
          <Button icon={<Send size={16} aria-hidden="true" />}>{t('designSystem.reference.icon')}</Button>
        </div>
        <div className="dsr-row">
          <Button disabled>{t('designSystem.reference.disabled')}</Button>
          <Button loading loadingLabel={t('designSystem.reference.sending')}>{t('designSystem.reference.sending')}</Button>
          <Button size="sm" variant="secondary">{t('designSystem.reference.small')}</Button>
          <ButtonLink href={'/services?lang=' + lang} variant="secondary">{t('designSystem.reference.linkButton')}</ButtonLink>
        </div>
        <p className="ds-body">{t('designSystem.reference.internalTextLink')} <TextLink href={'/faq?lang=' + lang}>{t('common.faq')}</TextLink> · {t('designSystem.reference.external')} <TextLink href="https://www.w3.org/WAI/WCAG22/quickref/" newTabLabel={t('designSystem.reference.opensNewTab')}>WCAG 2.2</TextLink></p>
      </Section>

      <Section id="dsr-forms" title={t('designSystem.reference.formFields')}>
        <div className="dsr-grid">
          <Input id="dsr-name" label={t('common.name')} hint={t('designSystem.reference.howWouldLikeAddressed')} required requiredLabel={t('designSystem.reference.required')} />
          <Input id="dsr-email" type="email" label={t('common.email')} defaultValue="name@" error={t('designSystem.reference.enterValidEmailAddress')} />
          <Input id="dsr-phone" label={t('designSystem.reference.mobile')} defaultValue="0500000000" success={t('designSystem.reference.numberFormatValid')} dir="ltr" />
          <Input id="dsr-disabled" label={t('designSystem.reference.disabledField')} disabled defaultValue={t('designSystem.reference.editable')} />
          <Select id="dsr-service" label={t('designSystem.reference.service')} defaultValue=""><option value="" disabled>{t('common.chooseService')}</option><option>{t('designSystem.reference.webDevelopment')}</option></Select>
          <Textarea id="dsr-details" label={t('designSystem.reference.projectDetails')} hint={t('designSystem.reference.pleaseAvoidSharingSensitive')} />
        </div>
        <Checkbox id="dsr-consent" label={t('designSystem.reference.iAgreeContactedAbout')} />
        <Checkbox id="dsr-consent-error" label={t('designSystem.reference.requiredConsent')} error={t('designSystem.reference.consentRequiredSendRequest')} />
      </Section>

      <Section id="dsr-display" title={t('designSystem.reference.badgesCards')}>
        <div className="dsr-row"><Badge>{t('designSystem.reference.conceptDemo')}</Badge><Badge tone="accent">{t('designSystem.reference.featured')}</Badge><Badge tone="success">{t('designSystem.reference.published')}</Badge><Badge tone="error">{t('designSystem.reference.needsReview')}</Badge></div>
        <div className="dsr-grid">
          <Card eyebrow={t('designSystem.reference.webDevelopment')} title={t('designSystem.reference.clickableCard')} href={'/services/websites?lang=' + lang} footer={<Badge tone="success">{t('designSystem.reference.liveDemo')}</Badge>}>
            <p className="ds-muted">{t('designSystem.reference.titleLinkCoversCard')}</p>
          </Card>
          <Card title={t('designSystem.reference.staticCard')}><p className="ds-muted">{t('designSystem.reference.link')}</p></Card>
        </div>
      </Section>

      <Section id="dsr-interactive" title={t('designSystem.reference.interactiveComponents')}>
        <div className="dsr-row"><Button variant="secondary" onClick={() => setDialogOpen(true)}>{t('designSystem.reference.openDialog')}</Button></div>
        <Dialog id="dsr-dialog" open={dialogOpen} onClose={() => setDialogOpen(false)} title={t('designSystem.reference.confirmArchive')} closeLabel={t('designSystem.reference.close')}
          actions={<><Button variant="ghost" onClick={() => setDialogOpen(false)}>{t('designSystem.reference.cancel')}</Button><Button variant="danger" onClick={() => setDialogOpen(false)}>{t('designSystem.reference.archive')}</Button></>}>
          <p className="ds-body">{t('designSystem.reference.projectHiddenPublicPages')}</p>
        </Dialog>
        <Accordion items={[
          {id: 'dsr-acc-1', title: t('designSystem.reference.howDoStart'), content: t('designSystem.reference.learnAboutNeedsDefine')},
          {id: 'dsr-acc-2', title: t('designSystem.reference.whoOwnsCode'), content: t('designSystem.reference.ownershipSetOutAgreement')},
        ]} />
        <Tabs id="dsr-tabs" label={t('designSystem.reference.tabsExample')} items={[
          {id: 'build', label: t('designSystem.reference.build'), content: <p className="ds-body">{t('designSystem.reference.websitesAppsSystems')}</p>},
          {id: 'design', label: t('designSystem.reference.design'), content: <p className="ds-body">{t('designSystem.reference.identityInterfaces')}</p>},
          {id: 'operate', label: t('designSystem.reference.operate'), content: <p className="ds-body">{t('designSystem.reference.marketingStoreOperations')}</p>},
        ]} />
        <ToastDemo />
      </Section>

      <Section id="dsr-states" title={t('designSystem.reference.loadingEmptyStates')}>
        <div className="dsr-grid">
          <div aria-busy="true"><Skeleton height="10rem" /><SkeletonText lines={3} /><span className="ds-visually-hidden">{t('designSystem.reference.loading')}</span></div>
          <EmptyState icon={<Inbox size={32} aria-hidden="true" />} title={t('designSystem.reference.publishedWorkYet')} description={t('designSystem.reference.workAppearsOncePublished')} action={<Button variant="secondary" size="sm">{t('designSystem.reference.requestProject')}</Button>} />
        </div>
      </Section>

      <MotionReference />
    </div>
  </ToastProvider>;
}
