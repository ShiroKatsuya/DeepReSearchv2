export const simulationDatabase = {
    "What are the latest treatments for treatment-resistant depression?": {
        id: "trd-001",
        queryAnalysis: {
            originalQuery: "What are the latest treatments for treatment-resistant depression?",
            medicalConcepts: [
                { term: "treatment-resistant depression", type: "Condition", meshId: "D061218", color: "#ef4444" },
                { term: "treatments", type: "Intervention", meshId: null, color: "#3b82f6" },
                { term: "latest", type: "Temporal", meshId: null, color: "#8b5cf6" }
            ],
            expandedTerms: ["TRD", "refractory depression", "inadequate antidepressant response", "pharmacoresistant depression"],
            searchStrategy: "Semantic vector search + MeSH term expansion across PubMed, Cochrane Library, and ClinicalTrials.gov"
        },
        retrievedDocuments: [
            {
                id: "doc-1",
                title: "Esketamine Nasal Spray for Treatment-Resistant Depression: A Systematic Review and Meta-Analysis",
                authors: ["Chen, L.", "Wang, M.", "Rodriguez, K.", "Patel, S."],
                journal: "The Lancet Psychiatry",
                year: 2025,
                volume: "12(3)",
                pages: "215-228",
                doi: "10.1016/S2215-0366(25)00042-7",
                pmid: "39284571",
                evidenceType: "Systematic Review",
                relevanceScore: 0.96,
                excerpt: "Esketamine nasal spray demonstrated significant improvement in Montgomery-Åsberg Depression Rating Scale (MADRS) scores compared to placebo (mean difference −4.2, 95% CI −5.8 to −2.6, p<0.001). Response rates were 53.1% vs 31.2% in the control group over 28 days of treatment.",
                highlightTerms: ["esketamine", "treatment-resistant depression", "MADRS", "response rates"]
            },
            {
                id: "doc-2",
                title: "Psilocybin-Assisted Therapy for Major Depressive Disorder: Phase III Randomized Clinical Trial",
                authors: ["Thompson, R.", "Garcia, A.", "Kim, J.", "Okonkwo, N."],
                journal: "New England Journal of Medicine",
                year: 2025,
                volume: "392(8)",
                pages: "701-714",
                doi: "10.1056/NEJMoa2503891",
                pmid: "39301284",
                evidenceType: "Randomized Controlled Trial",
                relevanceScore: 0.93,
                excerpt: "Two doses of psilocybin (25mg) with psychological support produced rapid and sustained antidepressant effects. At 12 weeks, 42% of participants achieved remission (QIDS-SR ≤5) compared to 11% in the niacin control arm (p<0.001).",
                highlightTerms: ["psilocybin", "major depressive disorder", "remission", "antidepressant"]
            },
            {
                id: "doc-3",
                title: "Transcranial Magnetic Stimulation Protocols for Treatment-Resistant Depression: Updated Clinical Guidelines",
                authors: ["Williams, D.", "Nakamura, T.", "Anderson, B."],
                journal: "JAMA Psychiatry",
                year: 2024,
                volume: "81(11)",
                pages: "1089-1102",
                doi: "10.1001/jamapsychiatry.2024.2891",
                pmid: "38947621",
                evidenceType: "Clinical Guideline",
                relevanceScore: 0.89,
                excerpt: "Stanford Accelerated Intelligent Neuromodulation Therapy (SAINT) protocol achieved 78.6% remission rate within 5 days of treatment. The updated guidelines now recommend TMS as second-line therapy for patients who have failed two adequate antidepressant trials.",
                highlightTerms: ["transcranial magnetic stimulation", "SAINT", "remission rate", "TMS"]
            },
            {
                id: "doc-4",
                title: "Ketamine Infusion Therapy Combined with Cognitive Behavioral Therapy for Resistant Depression",
                authors: ["Müller, H.", "Liu, Y.", "Brown, C.", "Singh, A."],
                journal: "Biological Psychiatry",
                year: 2025,
                volume: "97(4)",
                pages: "312-324",
                doi: "10.1016/j.biopsych.2024.09.018",
                pmid: "39156832",
                evidenceType: "Randomized Controlled Trial",
                relevanceScore: 0.85,
                excerpt: "The combination of IV ketamine (0.5mg/kg) with concurrent CBT sessions showed synergistic effects, with 67% response rate compared to 44% for ketamine alone and 22% for CBT alone at 8 weeks follow-up.",
                highlightTerms: ["ketamine", "cognitive behavioral therapy", "synergistic", "response rate"]
            },
            {
                id: "doc-5",
                title: "Neuroinflammation Biomarkers as Predictors of Treatment Response in Depression: A Prospective Cohort Study",
                authors: ["Park, S.", "O'Brien, M.", "Fernández, R."],
                journal: "Nature Medicine",
                year: 2024,
                volume: "30(12)",
                pages: "3456-3468",
                doi: "10.1038/s41591-024-03285-x",
                pmid: "38901245",
                evidenceType: "Cohort Study",
                relevanceScore: 0.78,
                excerpt: "Elevated baseline levels of IL-6 (>3.2 pg/mL) and CRP (>2.5 mg/L) predicted poor response to SSRI monotherapy (AUC 0.82) but favorable response to anti-inflammatory augmentation strategies, suggesting a personalized medicine approach.",
                highlightTerms: ["neuroinflammation", "biomarkers", "IL-6", "personalized medicine"]
            }
        ],
        synthesis: {
            summary: "Recent evidence reveals several promising approaches for treatment-resistant depression (TRD). **Esketamine nasal spray** has shown robust efficacy in meta-analyses with significant MADRS improvement [1]. **Psilocybin-assisted therapy** has emerged as a breakthrough treatment, achieving 42% remission in a Phase III trial [2]. **Accelerated TMS protocols** (particularly SAINT) demonstrate remarkable 78.6% remission rates within just 5 days [3]. **Ketamine combined with CBT** shows synergistic benefits over either treatment alone [4]. Additionally, **neuroinflammation biomarkers** may enable personalized treatment selection, with IL-6 and CRP levels predicting differential treatment response [5].",
            confidence: 87,
            evidenceLevel: "High — supported by systematic reviews, RCTs, and clinical guidelines",
            keyFindings: [
                "Esketamine nasal spray achieves 53% response rate vs 31% placebo in TRD",
                "Psilocybin-assisted therapy shows 42% remission at 12 weeks in Phase III trial",
                "SAINT accelerated TMS protocol achieves 78.6% remission within 5 days",
                "Ketamine + CBT combination yields 67% response rate (synergistic effect)",
                "Neuroinflammation biomarkers (IL-6, CRP) can predict optimal treatment pathway"
            ],
            limitations: "Most studies have relatively short follow-up periods (8-12 weeks). Long-term safety and durability of novel treatments like psilocybin require further investigation. Access and regulatory considerations may limit real-world applicability."
        }
    },

    "Effectiveness of mRNA vaccines against emerging SARS-CoV-2 variants": {
        id: "mrna-002",
        queryAnalysis: {
            originalQuery: "Effectiveness of mRNA vaccines against emerging SARS-CoV-2 variants",
            medicalConcepts: [
                { term: "mRNA vaccines", type: "Intervention", meshId: "D014612", color: "#3b82f6" },
                { term: "SARS-CoV-2", type: "Organism", meshId: "D000086382", color: "#ef4444" },
                { term: "variants", type: "Genetic", meshId: null, color: "#8b5cf6" },
                { term: "effectiveness", type: "Outcome", meshId: null, color: "#10b981" }
            ],
            expandedTerms: ["BNT162b2", "mRNA-1273", "COVID-19 vaccine efficacy", "vaccine effectiveness", "immune evasion", "Omicron subvariants"],
            searchStrategy: "Federated search across PubMed, WHO Global Research Database, and preprint servers (medRxiv, bioRxiv)"
        },
        retrievedDocuments: [
            {
                id: "doc-6",
                title: "Updated mRNA Vaccine Effectiveness Against JN.1 and KP.2 SARS-CoV-2 Variants: A Multi-Center Observational Study",
                authors: ["Adams, J.", "Lee, S.", "Patel, R.", "Gutierrez, M."],
                journal: "The Lancet Infectious Diseases",
                year: 2025,
                volume: "25(2)",
                pages: "145-158",
                doi: "10.1016/S1473-3099(25)00018-3",
                pmid: "39412783",
                evidenceType: "Observational Study",
                relevanceScore: 0.94,
                excerpt: "Updated XBB.1.5-adapted bivalent mRNA vaccines demonstrated 62% effectiveness against symptomatic infection from JN.1 variant and 54% against KP.2 variant within 2-4 months post-vaccination. Effectiveness against hospitalization remained high at 83% and 79% respectively.",
                highlightTerms: ["mRNA vaccines", "JN.1", "KP.2", "vaccine effectiveness", "hospitalization"]
            },
            {
                id: "doc-7",
                title: "Immunogenicity and Cross-Reactivity of Next-Generation mRNA Vaccines Against SARS-CoV-2 Sublineages",
                authors: ["Nakamura, K.", "Osei, B.", "Johansson, L."],
                journal: "Nature Immunology",
                year: 2025,
                volume: "26(1)",
                pages: "78-91",
                doi: "10.1038/s41590-024-02045-w",
                pmid: "39378451",
                evidenceType: "Laboratory Study",
                relevanceScore: 0.91,
                excerpt: "Multivalent mRNA constructs targeting conserved spike protein epitopes elicited broadly neutralizing antibody responses against 12 tested Omicron sublineages, with geometric mean titers 3.8-fold higher than monovalent formulations.",
                highlightTerms: ["immunogenicity", "cross-reactivity", "neutralizing antibody", "multivalent"]
            },
            {
                id: "doc-8",
                title: "Duration of Protection from mRNA COVID-19 Boosters: Systematic Review and Bayesian Network Meta-Analysis",
                authors: ["Rivera, C.", "Zhang, W.", "Morrison, A.", "Khan, F."],
                journal: "BMJ",
                year: 2024,
                volume: "387",
                pages: "e081247",
                doi: "10.1136/bmj-2024-081247",
                pmid: "39245612",
                evidenceType: "Systematic Review",
                relevanceScore: 0.88,
                excerpt: "Protection against severe disease waned from 89% at 1 month to 52% at 6 months post-booster. A second booster dose restored protection to 84% against hospitalization for at least 4 months across all age groups.",
                highlightTerms: ["duration of protection", "booster", "waning immunity", "severe disease"]
            },
            {
                id: "doc-9",
                title: "Real-World Safety Surveillance of mRNA Vaccines: Analysis of 180 Million Doses",
                authors: ["Hoffman, E.", "Tanaka, Y.", "Bell, P."],
                journal: "JAMA",
                year: 2025,
                volume: "333(5)",
                pages: "489-501",
                doi: "10.1001/jama.2025.1892",
                pmid: "39456123",
                evidenceType: "Population Study",
                relevanceScore: 0.82,
                excerpt: "Analysis of 180 million administered doses confirmed myocarditis incidence of 1.2 per 100,000 in males aged 18-29 following the second dose, with 96% of cases classified as mild and self-resolving within 7 days.",
                highlightTerms: ["safety surveillance", "myocarditis", "real-world evidence"]
            }
        ],
        synthesis: {
            summary: "Current evidence demonstrates that **updated mRNA vaccines** maintain meaningful effectiveness against emerging SARS-CoV-2 variants. Against JN.1 and KP.2 variants, effectiveness is **62% and 54%** for symptomatic infection but remains strong at **83% and 79% against hospitalization** [1]. **Next-generation multivalent formulations** show promise with 3.8x higher neutralizing titers across 12 sublineages [2]. Protection does **wane over 6 months**, but booster doses effectively restore immunity [3]. Safety data from **180 million doses** confirms a favorable risk-benefit profile with rare, typically mild adverse events [4].",
            confidence: 82,
            evidenceLevel: "High — supported by large observational studies, systematic reviews, and post-market surveillance",
            keyFindings: [
                "Updated mRNA vaccines: 62% effective against JN.1, 54% against KP.2 symptomatic infection",
                "Hospitalization protection remains robust at 79-83% across variants",
                "Multivalent mRNA constructs show 3.8-fold improved cross-neutralization",
                "Booster protection wanes from 89% to 52% over 6 months but is restorable",
                "Safety confirmed across 180M doses; myocarditis remains rare (1.2/100,000) and mild"
            ],
            limitations: "Observational design in effectiveness studies introduces potential confounding. Rapid viral evolution means current data may not fully predict efficacy against future variants. Long-term immunological durability beyond 12 months remains under investigation."
        }
    },

    "Role of gut microbiome in autoimmune disease progression": {
        id: "gut-003",
        queryAnalysis: {
            originalQuery: "Role of gut microbiome in autoimmune disease progression",
            medicalConcepts: [
                { term: "gut microbiome", type: "Biological System", meshId: "D000069196", color: "#10b981" },
                { term: "autoimmune disease", type: "Condition", meshId: "D001327", color: "#ef4444" },
                { term: "progression", type: "Outcome", meshId: null, color: "#f59e0b" }
            ],
            expandedTerms: ["intestinal microbiota", "dysbiosis", "immune dysregulation", "rheumatoid arthritis", "multiple sclerosis", "inflammatory bowel disease", "molecular mimicry"],
            searchStrategy: "Multi-database semantic search across PubMed, EMBASE, and Human Microbiome Project datasets"
        },
        retrievedDocuments: [
            {
                id: "doc-10",
                title: "Gut Dysbiosis Signatures in Early Rheumatoid Arthritis: A Multi-Omics Approach",
                authors: ["Ferreira, M.", "Ivanov, D.", "O'Sullivan, K.", "Yamamoto, R."],
                journal: "Cell Host & Microbe",
                year: 2025,
                volume: "33(2)",
                pages: "189-205",
                doi: "10.1016/j.chom.2025.01.008",
                pmid: "39478123",
                evidenceType: "Cohort Study",
                relevanceScore: 0.95,
                excerpt: "Patients with early RA exhibited significant enrichment of Prevotella copri and depletion of Faecalibacterium prausnitzii compared to healthy controls. Multi-omics integration revealed that microbial tryptophan metabolites correlated with disease activity scores (DAS28) and serum IL-17 levels (r=0.72, p<0.001).",
                highlightTerms: ["gut dysbiosis", "rheumatoid arthritis", "Prevotella copri", "tryptophan metabolites"]
            },
            {
                id: "doc-11",
                title: "Fecal Microbiota Transplantation as Adjunctive Therapy in Multiple Sclerosis: A Double-Blind RCT",
                authors: ["Bergström, A.", "Chen, X.", "Palmer, L."],
                journal: "The Lancet Neurology",
                year: 2024,
                volume: "23(12)",
                pages: "1198-1211",
                doi: "10.1016/S1474-4422(24)00389-2",
                pmid: "39267845",
                evidenceType: "Randomized Controlled Trial",
                relevanceScore: 0.90,
                excerpt: "FMT from healthy donors combined with standard disease-modifying therapy reduced annualized relapse rate by 38% compared to placebo-FMT (0.19 vs 0.31, p=0.008). MRI showed 45% fewer new T2 lesions in the FMT group at 12 months.",
                highlightTerms: ["fecal microbiota transplantation", "multiple sclerosis", "relapse rate", "T2 lesions"]
            },
            {
                id: "doc-12",
                title: "Molecular Mimicry Between Gut Bacteria and Autoantigens: Mechanisms of Autoimmune Initiation",
                authors: ["Hassan, A.", "Petrov, V.", "McCarthy, S.", "Taniguchi, H."],
                journal: "Nature Reviews Immunology",
                year: 2025,
                volume: "25(3)",
                pages: "167-183",
                doi: "10.1038/s41577-024-01110-y",
                pmid: "39512789",
                evidenceType: "Review Article",
                relevanceScore: 0.87,
                excerpt: "Cross-reactive T cell responses between microbial peptides and self-antigens have been demonstrated in type 1 diabetes, lupus, and celiac disease. Specific bacterial species including Roseburia intestinalis express proteins with >60% homology to human pancreatic beta-cell antigens.",
                highlightTerms: ["molecular mimicry", "cross-reactive T cells", "autoimmune initiation", "self-antigens"]
            },
            {
                id: "doc-13",
                title: "Dietary Fiber Supplementation Modulates Gut Microbiome and Reduces Inflammatory Markers in Systemic Lupus Erythematosus",
                authors: ["Wright, K.", "Nguyen, T.", "Blackwell, R."],
                journal: "Annals of the Rheumatic Diseases",
                year: 2025,
                volume: "84(1)",
                pages: "45-57",
                doi: "10.1136/ard-2024-226541",
                pmid: "39389456",
                evidenceType: "Randomized Controlled Trial",
                relevanceScore: 0.82,
                excerpt: "12-week high-fiber supplementation (30g/day) increased short-chain fatty acid-producing bacteria by 2.4-fold and reduced serum anti-dsDNA antibody titers by 28% (p=0.003) in SLE patients. SLEDAI scores improved by a mean of 3.2 points.",
                highlightTerms: ["dietary fiber", "short-chain fatty acids", "lupus", "SLEDAI"]
            }
        ],
        synthesis: {
            summary: "The gut microbiome plays a critical and multifaceted role in autoimmune disease progression. **Specific dysbiosis patterns** — enrichment of Prevotella copri and depletion of anti-inflammatory species — correlate with disease activity in rheumatoid arthritis through tryptophan metabolite pathways [1]. **Fecal microbiota transplantation** shows therapeutic promise, reducing MS relapse rates by 38% in a landmark RCT [2]. The mechanism of **molecular mimicry** between bacterial and self-antigens provides a mechanistic explanation for autoimmune initiation across multiple conditions [3]. Promisingly, simple **dietary fiber interventions** can modulate the microbiome and reduce disease markers in lupus [4].",
            confidence: 79,
            evidenceLevel: "Moderate-High — supported by RCTs, cohort studies, and mechanistic reviews",
            keyFindings: [
                "Prevotella copri enrichment and F. prausnitzii depletion characterize early RA microbiome",
                "Fecal microbiota transplantation reduces MS relapse rate by 38% as adjunctive therapy",
                "Molecular mimicry between gut bacteria and self-antigens drives autoimmune initiation",
                "Microbial tryptophan metabolites correlate with RA disease activity (r=0.72)",
                "High-fiber diet increases SCFA-producing bacteria and reduces lupus disease markers"
            ],
            limitations: "Causality remains challenging to establish — most human studies are observational or small-scale. Individual microbiome variation makes standardized therapeutic approaches difficult. FMT carries risks including infection transmission."
        }
    }
};

export const defaultSimulation = simulationDatabase["What are the latest treatments for treatment-resistant depression?"];

export const getSimulationForQuery = (query) => {
    const exactMatch = simulationDatabase[query];
    if (exactMatch) return exactMatch;

    const queryLower = query.toLowerCase();
    for (const [key, value] of Object.entries(simulationDatabase)) {
        if (key.toLowerCase().includes(queryLower) || queryLower.includes(key.toLowerCase().slice(0, 20))) {
            return value;
        }
    }

    // For queries not in our database, return a modified version of the first entry
    const fallback = { ...simulationDatabase["What are the latest treatments for treatment-resistant depression?"] };
    fallback.queryAnalysis = {
        ...fallback.queryAnalysis,
        originalQuery: query,
        medicalConcepts: [
            { term: query.split(" ").slice(0, 3).join(" "), type: "Query Term", meshId: null, color: "#3b82f6" }
        ],
        expandedTerms: [query, ...query.split(" ").filter(w => w.length > 4)],
        searchStrategy: "Adaptive semantic search with query expansion across PubMed and clinical databases"
    };
    return fallback;
};

export const workflowSteps = [
    {
        id: 1,
        title: "Query Analysis",
        description: "Parsing medical concepts and expanding search terms using MeSH ontology",
        icon: "Search",
        duration: 2000
    },
    {
        id: 2,
        title: "Semantic Retrieval",
        description: "Searching across PubMed, Cochrane Library, and clinical trial databases using vector embeddings",
        icon: "Database",
        duration: 3000
    },
    {
        id: 3,
        title: "Relevance Ranking",
        description: "Scoring and ranking documents by semantic similarity, evidence level, and recency",
        icon: "BarChart3",
        duration: 2000
    },
    {
        id: 4,
        title: "Evidence Extraction",
        description: "Extracting key findings, statistics, and clinical outcomes from top documents",
        icon: "FileText",
        duration: 2500
    },
    {
        id: 5,
        title: "Synthesis & Summary",
        description: "Generating evidence-based summary with confidence scoring and source attribution",
        icon: "Sparkles",
        duration: 2000
    }
];
