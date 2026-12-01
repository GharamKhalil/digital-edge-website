'use client';
import {technologyGroups} from './content';
import {Icon,SectionHeading,useSite} from '../../../shared/site/Site';
export default function Technologies(){const {t, pick}=useSite();return <section className="home-technologies section"><div className="container"><SectionHeading label={t('home.technologies.behindExperience')} title={t('home.technologies.technologyShapedAroundNeed')} desc={t('home.technologies.theseToolsPowerSite')}/><div className="technology-grid">{technologyGroups.map(group=><article key={group.en}><Icon name={group.icon} size={28}/><h3>{pick(group.ar,group.en)}</h3><div className="technology-tools">{group.tools.map(tool=><span key={tool} dir="ltr">{tool}</span>)}</div><p>{pick(group.benefit,group.benefitEn)}</p></article>)}</div></div></section>}
