import { Activity, Github, Mail, ExternalLink } from 'lucide-react';
import { useTranslation, Trans } from 'react-i18next';

export default function Footer() {
    const { t } = useTranslation();
    const currentYear = new Date().getFullYear();

    return (
        <footer className="footer" id="about" role="contentinfo">
            <div className="footer__inner">
                <div className="footer__top">
                    <div className="footer__brand">
                        <div className="footer__logo">
                            <Activity size={20} />
                            <span>Deep<span className="footer__logo-highlight">Re</span>Search</span>
                        </div>
                        <p className="footer__tagline">
                            {t('footer.tagline')}
                        </p>
                    </div>
                    <div className="footer__links-group">
                        <h4>{t('footer.platform')}</h4>
                        <a href="#features">{t('footer.features')}</a>
                        {/* <a href="#how-it-works">{t('footer.howItWorks')}</a> */}
                        <a href="#">{t('footer.documentation')}</a>
                        <a href="#">{t('footer.apiAccess')}</a>
                    </div>
                    <div className="footer__links-group">
                        <h4>{t('footer.resources')}</h4>
                        <a href="https://pubmed.ncbi.nlm.nih.gov/" target="_blank" rel="noopener noreferrer">
                            PubMed <ExternalLink size={12} />
                        </a>
                        <a href="https://www.cochranelibrary.com/" target="_blank" rel="noopener noreferrer">
                            Cochrane Library <ExternalLink size={12} />
                        </a>
                        <a href="https://clinicaltrials.gov/" target="_blank" rel="noopener noreferrer">
                            ClinicalTrials.gov <ExternalLink size={12} />
                        </a>
                    </div>
                    <div className="footer__links-group">
                        <h4>{t('footer.contact')}</h4>
                        <a href="mailto:contact@deepresearch.health">
                            <Mail size={14} /> contact@deepresearch.health
                        </a>
                        <a href="https://github.com" target="_blank" rel="noopener noreferrer">
                            <Github size={14} /> GitHub
                        </a>
                    </div>
                </div>

                <div className="footer__bottom">
                    <div className="footer__compliance">
                        <span className="footer__compliance-badge">🔒 {t('footer.compliance.hipaa')}</span>
                        <span className="footer__compliance-badge">🇪🇺 {t('footer.compliance.gdpr')}</span>
                        <span className="footer__compliance-badge">🏥 {t('footer.compliance.fda')}</span>
                    </div>
                    <div className="footer__disclaimer">
                        <p>
                            <Trans i18nKey="footer.disclaimer" components={{ 0: <span />, 1: <strong /> }} />
                        </p>
                    </div>
                    <p className="footer__copyright">
                        {t('footer.copyright', { year: currentYear })}
                    </p>
                </div>
            </div>
        </footer>
    );
}
