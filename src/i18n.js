const LANG_KEY = "portfolio-lang";
const SCROLL_KEY = "portfolio-scroll-restore";

function storedLang() {
  try {
    const v = localStorage.getItem(LANG_KEY);
    if (v === "fr" || v === "en") return v;
  } catch {}
  return null;
}

function getLang() {
  const s = storedLang();
  if (s) return s;
  try {
    return (navigator.language || "en").toLowerCase().startsWith("fr") ? "fr" : "en";
  } catch {
    return "en";
  }
}

let current = getLang();

const STR = {
  en: {
    "meta.title": "Aboubakar Amadou — AI-Driven Digital Builder | BSc IT Student",
    "lang.toggle": "Switch the site to French",
    "theme.toLight": "Switch to light mode",
    "theme.toDark": "Switch to dark mode",
    "theme.labelLight": "Light",
    "theme.labelDark": "Dark",
    "nav.main": "Main navigation",
    "nav.mobile": "Mobile navigation",
    "nav.rail": "Quick access to sections",
    "nav.menuOpen": "Open navigation menu",
    "nav.menuClose": "Close navigation menu",
    "nav.home": "Home",
    "nav.about": "About",
    "nav.skills": "Skills",
    "nav.projects": "Projects",
    "nav.services": "Services",
    "nav.contact": "Contact",
    "a11y.skip": "Skip to main content",
    "a11y.brand": "Aboubakar Amadou — Back to home",
    "scene.preparing": "Preparing the 3D scene…",
    "scene.loading": "Loading the 3D scene…",
    "scene.loadingPct": "Loading the 3D scene… {pct}%",
    "scene.loadingBg": "Loading the 3D scene in the background…",
    "scene.liteShown": "Light mode: static illustration shown (data saving).",
    "scene.liteEnabled": "Light mode enabled: data saving (3D not loaded).",
    "scene.interrupted": "The 3D scene was interrupted. The portfolio content remains accessible.",
    "scene.webglMissing": "WebGL is unavailable on this device.",
    "scene.failed": "The 3D scene could not be loaded. The portfolio remains fully accessible.",
    "scene.unavailableLog": "3D scene unavailable:",
    "scene.retry": "Load 3D",
    "hero.kicker": "Aboubakar Labs · Portfolio",
    "hero.role": "Technology Enthusiast | AI-Driven Digital Builder | BSc IT Student",
    "hero.lead": "I explore how Artificial Intelligence and modern digital tools can transform ideas into practical digital products — built and improved with the speed, ambition and determination of the cheetah.",
    "hero.motto": "« Créer aujourd’hui ce qui changera demain. »",
    "hero.projectsBtn": "View my projects",
    "hero.contactBtn": "Get in touch",
    "hero.tagsLabel": "Focus areas",
    "hero.tagAI": "Artificial Intelligence",
    "hero.tagGenAI": "Generative AI",
    "hero.tagProducts": "Digital Products",
    "hero.scrollCue": "Discover my journey",
    "about.title": "About Me",
    "about.p1": "I am <strong>Aboubakar</strong>, an Information Technology student at Noida International University, India.",
    "about.p2": "Passionate about emerging technologies and digital innovation, I explore how Artificial Intelligence and modern digital tools can transform ideas into practical solutions.",
    "about.p3": "Through personal projects and continuous experimentation, I am developing my technical knowledge while building digital products and exploring new possibilities in technology.",
    "about.p4": "My long-term ambition is to become an AI Engineer and contribute to building meaningful technological solutions with global impact.",
    "about.factsLabel": "Academic background",
    "about.university": "University",
    "about.programme": "Programme",
    "about.degree": "Bachelor of Science in Information Technology (BSc IT)",
    "about.location": "Location",
    "about.country": "India",
    "about.duration": "Duration",
    "about.durationValue": "3 Years",
    "about.status": "Status",
    "about.statusValue": "Currently Studying",
    "about.focus": "Focus",
    "about.focusValue": "Artificial Intelligence & Digital Innovation",
    "about.objectivesTitle": "Professional Objectives",
    "about.objectivesIntro": "Goals I am actively working toward:",
    "about.obj1": "Become an AI Engineer",
    "about.obj2": "Deepen my knowledge of Computer Science",
    "about.obj3": "Pursue a Master’s degree in Artificial Intelligence",
    "about.obj4": "Build useful digital products",
    "about.obj5": "Explore SaaS development",
    "about.obj6": "Develop AI-powered solutions",
    "about.obj7": "Collaborate on international technology projects",
    "about.note": "Through <strong>Aboubakar Labs</strong>, I share my projects and progress as I learn, build and grow in technology.",
    "skills.title": "Skills",
    "skills.intro": "An honest overview of what I use in practice, the tools I work with, my areas of interest and what I am currently exploring — no inflated claims.",
    "skills.practicalTitle": "Practical Experience",
    "skills.practicalNote": "Tools and environments I have worked with on real projects.",
    "skills.practicalLabel": "Practical experience",
    "skills.itemHosting": "Server Hosting & Deployment",
    "skills.toolsTitle": "Tools I Use",
    "skills.toolsNote": "AI tools I use day to day to build, learn and experiment.",
    "skills.toolsLabel": "Tools I use",
    "skills.itemGenAI": "Generative AI",
    "skills.itemAITools": "AI Tools Utilization",
    "skills.itemAIAssisted": "AI-Assisted Development",
    "skills.itemPrompt": "Prompt Engineering",
    "skills.interestTitle": "Areas of Interest",
    "skills.interestNote": "Fields at the centre of my projects and ambitions.",
    "skills.interestLabel": "Areas of interest",
    "skills.itemAI": "Artificial Intelligence",
    "skills.itemIntegration": "AI Integration",
    "skills.itemPowered": "AI-Powered Solutions",
    "skills.itemWorkflow": "AI Workflow Design",
    "skills.exploringTitle": "Currently Exploring",
    "skills.exploringNote": "Directions I am actively learning about — present goals, not claimed expertise.",
    "skills.exploringLabel": "Currently exploring",
    "skills.itemFoundations": "AI Engineering Foundations",
    "skills.itemSaaS": "SaaS Development",
    "skills.itemBuilding": "Building Digital Products",
    "skills.itemDeepeningCS": "Deepening Computer Science Knowledge",
    "projects.title": "Projects",
    "projects.intro": "Real projects in publishing, e-commerce, company websites, inventory management, CRM and technology — each presented with a preview, its category and a direct link.",
    "projects.live": "Live",
    "projects.saintCategory": "Literary Publishing Website",
    "projects.crmCategory": "Customer Relationship Management",
    "projects.alffaCategory": "E-commerce",
    "projects.stokariCategory": "Inventory Management · Login Interface",
    "projects.companyCategory": "Company Website",
    "projects.saintProblem": "<strong>Problem:</strong> providing a dedicated web presence for French-language literary publishing.",
    "projects.saintSolution": "<strong>Solution:</strong> a literary publishing website in production, built with a React interface and Firestore, integrating EmailJS and Gemini.",
    "projects.crmProblem": "<strong>Problem:</strong> centralising and tracking customer relationships in one management tool.",
    "projects.crmSolution": "<strong>Solution:</strong> a CRM built with a React interface, a Node.js back end, a PostgreSQL database and Firebase.",
    "projects.alffaProblem": "<strong>Problem:</strong> letting customers browse phones online and place orders simply.",
    "projects.alffaSolution": "<strong>Solution:</strong> an online phone shop with a cart and ordering via WhatsApp.",
    "projects.stokariProblem": "<strong>Problem:</strong> needing a dedicated tool for stock tracking and management.",
    "projects.stokariSolution": "<strong>Solution:</strong> a stock management website with a login interface hosted on Netlify, designed to organise stock activity online.",
    "projects.globalProblem": "<strong>Problem:</strong> presenting a construction (BTP) and hydraulics company’s activities online.",
    "projects.globalSolution": "<strong>Solution:</strong> a company website designed to present the business and its areas of expertise.",
    "projects.excProblem": "<strong>Problem:</strong> presenting Excellence Services SARL and its services online in a clear, professional way.",
    "projects.excSolution": "<strong>Solution:</strong> a corporate website presenting the company’s activities and making it easy to get in touch.",
    "projects.techSaint": "Technologies used in Saint Graal Ivoirien",
    "projects.techCrm": "Technologies used in Excellence360 CRM",
    "projects.techAlffa": "Technologies used in ALFFA Niger",
    "projects.visit": "Visit Website",
    "projects.liveDemo": "Live Demo",
    "projects.altExc": "Screenshot of the Excellence Services SARL website homepage",
    "projects.altSaint": "Screenshot of the Saint Graal Ivoirien literary publishing website",
    "projects.altAlffa": "Screenshot of the ALFFA Niger online store",
    "projects.altGlobal": "Screenshot of the Global Solutions company website",
    "projects.altStokari": "Screenshot of the Stokari login page",
    "projects.altCrm": "Screenshot of the Excellence360 CRM platform",
    "services.title": "Services",
    "services.intro": "What I build and explore — digital products and AI-powered solutions, presented honestly for where I am in my journey.",
    "services.aiTitle": "AI-Powered Solutions",
    "services.aiText": "Exploring and integrating AI tools and Generative AI into practical digital products and everyday workflows.",
    "services.aiStack": "Generative AI · AI Integration · AI-Powered Solutions",
    "services.webTitle": "Digital Products & Websites",
    "services.webText": "Designing and building websites and digital experiences for real projects — company sites, online stores and product showcases.",
    "services.webStack": "Websites · Digital Products · Online Stores",
    "services.autoTitle": "Automation & AI Workflows",
    "services.autoText": "Designing AI-assisted workflows to simplify repetitive tasks, connect tools and make everyday work faster.",
    "services.autoStack": "AI Workflow Design · Automation · Prompt Engineering",
    "services.dataTitle": "Data, Cloud & Hosting",
    "services.dataText": "Working with Firebase, Firestore and Supabase, and deploying projects on VPS and Linux environments.",
    "services.dataStack": "Firebase · Supabase · VPS Hosting · Linux",
    "contact.title": "Contact",
    "contact.intro": "A website, a digital product, an AI idea or a collaboration? Let’s talk.",
    "contact.detailsTitle": "Contact details",
    "contact.introDetails": "Based in India and studying at Noida International University, I am open to exchanges with clients, recruiters and collaborators.",
    "contact.emailLabel": "Email",
        "contact.fallbackNote": "All contact details are published above. The form opens your email software with a pre-filled message — just press Send there.",
    "contact.errName": "Please enter your name or your organisation (minimum 2 characters).",
    "contact.errEmail": "Please enter a valid email address, e.g. name@domain.com.",
    "contact.errSubject": "Please choose the subject that best matches your enquiry.",
    "contact.errMessage": "Please describe your project or need in at least 20 characters.",
    "contact.greeting": "Hello Aboubakar,",
    "contact.nameLine": "Name:",
    "contact.emailLine": "Email:",
    "contact.subjectLine": "Subject:",
    "contact.emptyMsg": "Please write your message in the Message field before copying it.",
    "contact.copiedMsg": "Your message has been copied to the clipboard.",
    "contact.copiedBtn": "Copied",
    "contact.copyFail": "Automatic copy failed. Please select the text in the Message field and copy it manually.",
    "contact.errFields": "Some fields contain an error. Please fix them and try sending again.",
    "contact.sending": "Sending…",
    "contact.sendingWait": "Sending your message, please wait.",
    "contact.sentOk": "Thank you! Your message has been sent successfully.",
    "contact.sendFail": "Sending failed (connection or service unavailable). Your text is preserved: please try again or use “Copy message”.",
    "contact.mailOpen": "Your email software will open with the message pre-filled. Please check it and click Send in that software to complete.",
    "contact.directDisabled": "Direct sending is not yet enabled on this site. Your message is ready: click “Copy message” to retrieve it right away.",
    "form.title": "Contact form",
    "form.name": "Name or organisation <span aria-hidden=\"true\">*</span>",
    "form.email": "Email address <span aria-hidden=\"true\">*</span>",
    "form.emailPlaceholder": "name@domain.com",
    "form.subject": "Subject <span aria-hidden=\"true\">*</span>",
    "form.optDefault": "Select a subject…",
    "form.optWebsite": "Website",
    "form.optStore": "Online store",
    "form.optMgmt": "Management application",
    "form.optAuto": "Automation / AI",
    "form.optOther": "Other enquiry",
    "form.message": "Message <span aria-hidden=\"true\">*</span>",
    "form.messagePlaceholder": "Describe your need, the context and the expected result…",
    "form.send": "Send message",
    "form.copy": "Copy message",
    "form.hint": "Fields marked with an asterisk (*) are required. This site does not store your data in a database.",
    "footer.rights": "Aboubakar Amadou · Aboubakar Labs. All rights reserved.",
    "footer.top": "Back to top ↑"
  },
  fr: {
    "meta.title": "Aboubakar Amadou — Créateur digital porté par l’IA | Étudiant BSc IT",
    "lang.toggle": "Passer le site en anglais",
    "theme.toLight": "Passer en mode clair",
    "theme.toDark": "Passer en mode sombre",
    "theme.labelLight": "Clair",
    "theme.labelDark": "Sombre",
    "nav.main": "Navigation principale",
    "nav.mobile": "Navigation mobile",
    "nav.rail": "Accès rapide aux sections",
    "nav.menuOpen": "Ouvrir le menu de navigation",
    "nav.menuClose": "Fermer le menu de navigation",
    "nav.home": "Accueil",
    "nav.about": "À propos",
    "nav.skills": "Compétences",
    "nav.projects": "Projets",
    "nav.services": "Services",
    "nav.contact": "Contact",
    "a11y.skip": "Aller au contenu principal",
    "a11y.brand": "Aboubakar Amadou — Retour à l’accueil",
    "scene.preparing": "Préparation de la scène 3D…",
    "scene.loading": "Chargement de la scène 3D…",
    "scene.loadingPct": "Chargement de la scène 3D… {pct} %",
    "scene.loadingBg": "Chargement de la scène 3D en arrière-plan…",
    "scene.liteShown": "Mode léger : illustration statique affichée (économie de données).",
    "scene.liteEnabled": "Mode léger activé : économie de données (3D non chargée).",
    "scene.interrupted": "La scène 3D a été interrompue. Le contenu du portfolio reste accessible.",
    "scene.webglMissing": "WebGL est indisponible sur cet appareil.",
    "scene.failed": "La scène 3D n’a pas pu être chargée. Le portfolio reste entièrement accessible.",
    "scene.unavailableLog": "Scène 3D indisponible :",
    "scene.retry": "Charger la 3D",
    "hero.kicker": "Aboubakar Labs · Portfolio",
    "hero.role": "Passionné de technologies | Créateur digital porté par l’IA | Étudiant en informatique (BSc IT)",
    "hero.lead": "J’explore comment l’intelligence artificielle et les outils numériques modernes peuvent transformer des idées en produits digitaux concrets — construits et améliorés avec la vitesse, l’ambition et la détermination du guépard.",
    "hero.motto": "« Créer aujourd’hui ce qui changera demain. »",
    "hero.projectsBtn": "Voir mes projets",
    "hero.contactBtn": "Me contacter",
    "hero.tagsLabel": "Domaines de focus",
    "hero.tagAI": "Intelligence artificielle",
    "hero.tagGenAI": "IA générative",
    "hero.tagProducts": "Produits numériques",
    "hero.scrollCue": "Découvrir mon parcours",
    "about.title": "À propos de moi",
    "about.p1": "Je suis <strong>Aboubakar</strong>, étudiant en informatique à la Noida International University, en Inde.",
    "about.p2": "Passionné par les technologies émergentes et l’innovation numérique, j’explore la façon dont l’intelligence artificielle et les outils digitaux modernes peuvent transformer des idées en solutions concrètes.",
    "about.p3": "À travers mes projets personnels et une expérimentation continue, je développe mes connaissances techniques tout en créant des produits digitaux et en explorant de nouvelles possibilités dans la technologie.",
    "about.p4": "Mon ambition à long terme est de devenir ingénieur en intelligence artificielle (AI Engineer) et de contribuer à des solutions technologiques utiles, à impact mondial.",
    "about.factsLabel": "Parcours académique",
    "about.university": "Université",
    "about.programme": "Formation",
    "about.degree": "Bachelor of Science en informatique (BSc IT)",
    "about.location": "Localisation",
    "about.country": "Inde",
    "about.duration": "Durée",
    "about.durationValue": "3 ans",
    "about.status": "Statut",
    "about.statusValue": "En cours d’études",
    "about.focus": "Centres d’intérêt",
    "about.focusValue": "Intelligence artificielle & innovation numérique",
    "about.objectivesTitle": "Objectifs professionnels",
    "about.objectivesIntro": "Des objectifs vers lesquels je travaille activement :",
    "about.obj1": "Devenir AI Engineer (ingénieur en IA)",
    "about.obj2": "Approfondir mes connaissances en informatique",
    "about.obj3": "Poursuivre un Master en intelligence artificielle",
    "about.obj4": "Créer des produits digitaux utiles",
    "about.obj5": "Explorer le développement SaaS",
    "about.obj6": "Développer des solutions basées sur l’IA",
    "about.obj7": "Collaborer à des projets technologiques internationaux",
    "about.note": "À travers <strong>Aboubakar Labs</strong>, je partage mes projets et ma progression au fur et à mesure que j’apprends, je construis et je grandis dans la technologie.",
    "skills.title": "Compétences",
    "skills.intro": "Un aperçu honnête de ce que j’utilise en pratique, des outils avec lesquels je travaille, de mes centres d’intérêt et de ce que j’explore actuellement — sans prétentions exagérées.",
    "skills.practicalTitle": "Expérience pratique",
    "skills.practicalNote": "Outils et environnements utilisés sur de vrais projets.",
    "skills.practicalLabel": "Expérience pratique",
    "skills.itemHosting": "Hébergement & déploiement de serveurs",
    "skills.toolsTitle": "Outils que j’utilise",
    "skills.toolsNote": "Outils d’IA que j’utilise au quotidien pour créer, apprendre et expérimenter.",
    "skills.toolsLabel": "Outils que j’utilise",
    "skills.itemGenAI": "IA générative",
    "skills.itemAITools": "Utilisation d’outils d’IA",
    "skills.itemAIAssisted": "Développement assisté par l’IA",
    "skills.itemPrompt": "Ingénierie de prompts",
    "skills.interestTitle": "Centres d’intérêt",
    "skills.interestNote": "Domaines au cœur de mes projets et de mes ambitions.",
    "skills.interestLabel": "Centres d’intérêt",
    "skills.itemAI": "Intelligence artificielle",
    "skills.itemIntegration": "Intégration de l’IA",
    "skills.itemPowered": "Solutions basées sur l’IA",
    "skills.itemWorkflow": "Conception de workflows IA",
    "skills.exploringTitle": "En exploration actuellement",
    "skills.exploringNote": "Des directions que j’apprends activement — des objectifs, pas une expertise revendiquée.",
    "skills.exploringLabel": "En exploration actuellement",
    "skills.itemFoundations": "Bases de l’ingénierie IA",
    "skills.itemSaaS": "Développement SaaS",
    "skills.itemBuilding": "Création de produits digitaux",
    "skills.itemDeepeningCS": "Approfondissement des connaissances en informatique",
    "projects.title": "Projets",
    "projects.intro": "Des projets réels dans l’édition, l’e-commerce, les sites d’entreprise, la gestion de stock, le CRM et la technologie — chacun présenté avec un aperçu, sa catégorie et un lien direct.",
    "projects.live": "En ligne",
    "projects.saintCategory": "Site d’édition littéraire",
    "projects.crmCategory": "Gestion de la relation client (CRM)",
    "projects.alffaCategory": "E-commerce",
    "projects.stokariCategory": "Gestion de stock · Interface de connexion",
    "projects.companyCategory": "Site d’entreprise",
    "projects.saintProblem": "<strong>Problème :</strong> offrir une présence web dédiée à l’édition littéraire en français.",
    "projects.saintSolution": "<strong>Solution :</strong> un site d’édition littéraire en production, construit avec une interface React et Firestore, intégrant EmailJS et Gemini.",
    "projects.crmProblem": "<strong>Problème :</strong> centraliser et suivre les relations clients dans un seul outil de gestion.",
    "projects.crmSolution": "<strong>Solution :</strong> un CRM construit avec une interface React, un back-end Node.js, une base de données PostgreSQL et Firebase.",
    "projects.alffaProblem": "<strong>Problème :</strong> permettre aux clients de consulter des téléphones en ligne et de commander simplement.",
    "projects.alffaSolution": "<strong>Solution :</strong> une boutique en ligne de téléphones avec panier et commande via WhatsApp.",
    "projects.stokariProblem": "<strong>Problème :</strong> disposer d’un outil dédié au suivi et à la gestion des stocks.",
    "projects.stokariSolution": "<strong>Solution :</strong> un site de gestion de stock avec interface de connexion hébergée sur Netlify, conçu pour organiser cette activité en ligne.",
    "projects.globalProblem": "<strong>Problème :</strong> présenter en ligne les activités d’une entreprise de BTP et d’hydraulique.",
    "projects.globalSolution": "<strong>Solution :</strong> un site d’entreprise conçu pour présenter l’activité et les domaines d’expertise.",
    "projects.excProblem": "<strong>Problème :</strong> présenter Excellence Services SARL et ses services en ligne de façon claire et professionnelle.",
    "projects.excSolution": "<strong>Solution :</strong> un site d’entreprise présentant les activités de la société et facilitant la prise de contact.",
    "projects.techSaint": "Technologies utilisées dans Saint Graal Ivoirien",
    "projects.techCrm": "Technologies utilisées dans Excellence360 CRM",
    "projects.techAlffa": "Technologies utilisées dans ALFFA Niger",
    "projects.visit": "Visiter le site",
    "projects.liveDemo": "Démo en direct",
    "projects.altExc": "Capture d’écran de la page d’accueil du site Excellence Services SARL",
    "projects.altSaint": "Capture d’écran du site d’édition Saint Graal Ivoirien",
    "projects.altAlffa": "Capture d’écran de la boutique en ligne ALFFA Niger",
    "projects.altGlobal": "Capture d’écran du site Global Solutions",
    "projects.altStokari": "Capture d’écran de la page de connexion Stokari",
    "projects.altCrm": "Capture d’écran de la plateforme Excellence360 CRM",
    "services.title": "Services",
    "services.intro": "Ce que je construis et ce que j’explore — des produits digitaux et des solutions basées sur l’IA, présentés honnêtement selon l’étape de mon parcours.",
    "services.aiTitle": "Solutions basées sur l’IA",
    "services.aiText": "Explorer et intégrer des outils d’IA et l’IA générative dans des produits digitaux concrets et des workflows du quotidien.",
    "services.aiStack": "IA générative · Intégration IA · Solutions IA",
    "services.webTitle": "Produits digitaux & sites web",
    "services.webText": "Concevoir et réaliser des sites web et des expériences digitales pour de vrais projets — sites d’entreprise, boutiques en ligne et vitrines produits.",
    "services.webStack": "Sites web · Produits digitaux · Boutiques en ligne",
    "services.autoTitle": "Automatisation & workflows IA",
    "services.autoText": "Concevoir des workflows assistés par l’IA pour simplifier les tâches répétitives, connecter les outils et accélérer le travail quotidien.",
    "services.autoStack": "Workflows IA · Automatisation · Ingénierie de prompts",
    "services.dataTitle": "Données, cloud & hébergement",
    "services.dataText": "Travailler avec Firebase, Firestore et Supabase, et déployer des projets sur des environnements VPS et Linux.",
    "services.dataStack": "Firebase · Supabase · Hébergement VPS · Linux",
    "contact.title": "Contact",
    "contact.intro": "Un site web, un produit digital, une idée IA ou une collaboration ? Parlons-en.",
    "contact.detailsTitle": "Coordonnées",
    "contact.introDetails": "Basé en Inde, étudiant à la Noida International University, je suis ouvert aux échanges avec clients, recruteurs et collaborateurs.",
    "contact.emailLabel": "E-mail",
        "contact.fallbackNote": "Toutes les coordonnées sont publiées ci-dessus. Le formulaire ouvre votre logiciel de messagerie avec un message prérempli — il suffit de cliquer sur Envoyer.",
    "contact.errName": "Indiquez votre nom ou celui de votre organisation (2 caractères minimum).",
    "contact.errEmail": "Saisissez une adresse e-mail valide, par exemple nom@domaine.com.",
    "contact.errSubject": "Choisissez le sujet qui correspond le mieux à votre demande.",
    "contact.errMessage": "Décrivez votre projet ou votre besoin en au moins 20 caractères.",
    "contact.greeting": "Bonjour Aboubakar,",
    "contact.nameLine": "Nom :",
    "contact.emailLine": "E-mail :",
    "contact.subjectLine": "Sujet :",
    "contact.emptyMsg": "Rédigez d’abord votre message dans le champ « Message » avant de le copier.",
    "contact.copiedMsg": "Votre message a été copié dans le presse-papiers.",
    "contact.copiedBtn": "Copié",
    "contact.copyFail": "La copie automatique a échoué. Sélectionnez le texte du champ « Message » et copiez-le manuellement.",
    "contact.errFields": "Certains champs contiennent une erreur. Corrigez-les puis réessayez.",
    "contact.sending": "Envoi en cours…",
    "contact.sendingWait": "Envoi de votre message en cours, veuillez patienter.",
    "contact.sentOk": "Merci ! Votre message a bien été envoyé.",
    "contact.sendFail": "L’envoi a échoué (connexion ou service indisponible). Votre texte est conservé : réessayez ou utilisez « Copier le message ».",
    "contact.mailOpen": "Votre logiciel de messagerie va s’ouvrir avec le message prérempli. Vérifiez-le puis cliquez sur Envoyer dans ce logiciel pour finaliser l’envoi.",
    "contact.directDisabled": "L’envoi direct n’est pas encore activé sur ce site. Votre message est prêt : cliquez sur « Copier le message » pour le récupérer immédiatement.",
    "form.title": "Formulaire de contact",
    "form.name": "Nom ou organisation <span aria-hidden=\"true\">*</span>",
    "form.email": "Adresse e-mail <span aria-hidden=\"true\">*</span>",
    "form.emailPlaceholder": "nom@domaine.com",
    "form.subject": "Sujet <span aria-hidden=\"true\">*</span>",
    "form.optDefault": "Sélectionnez un sujet…",
    "form.optWebsite": "Site web",
    "form.optStore": "Boutique en ligne",
    "form.optMgmt": "Application de gestion",
    "form.optAuto": "Automatisation / IA",
    "form.optOther": "Autre demande",
    "form.message": "Message <span aria-hidden=\"true\">*</span>",
    "form.messagePlaceholder": "Décrivez votre besoin, le contexte et le résultat souhaité…",
    "form.send": "Envoyer le message",
    "form.copy": "Copier le message",
    "form.hint": "Les champs marqués d’un astérisque (*) sont obligatoires. Ce site ne stocke pas vos données dans une base de données.",
    "footer.rights": "Aboubakar Amadou · Aboubakar Labs. Tous droits réservés.",
    "footer.top": "Retour en haut ↑"
  }
};

function t(key) {
  return (STR[current] && STR[current][key]) || STR.en[key] || key;
}

function applyLang(lang) {
  current = lang === "fr" ? "fr" : "en";
  const root = document.documentElement;
  root.lang = current;
  document.title = t("meta.title");
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    el.textContent = t(el.getAttribute("data-i18n"));
  });
  document.querySelectorAll("[data-i18n-html]").forEach((el) => {
    el.innerHTML = t(el.getAttribute("data-i18n-html"));
  });
  document.querySelectorAll("[data-i18n-attr]").forEach((el) => {
    const spec = el.getAttribute("data-i18n-attr") || "";
    spec.split(",").forEach((pair) => {
      const i = pair.indexOf(":");
      if (i > 0) el.setAttribute(pair.slice(0, i).trim(), t(pair.slice(i + 1).trim()));
    });
  });
  const btn = document.querySelector("#lang-toggle");
  if (btn) {
    btn.setAttribute("aria-pressed", String(current === "fr"));
    btn.setAttribute("aria-label", t("lang.toggle"));
  }
  document.dispatchEvent(new CustomEvent("portfolio:languagechange", { detail: { lang: current } }));
}

function setLanguage(lang) {
  const next = lang === "fr" ? "fr" : "en";
  try {
    localStorage.setItem(LANG_KEY, next);
  } catch {}
  applyLang(next);
}

function initI18n() {
  applyLang(getLang());
  const btn = document.querySelector("#lang-toggle");
  if (btn) {
    btn.addEventListener("click", () => {
      const next = current === "fr" ? "en" : "fr";
      setLanguage(next);
      if (window.__SCENE_READY__) {
        try {
          sessionStorage.setItem(SCROLL_KEY, String(window.scrollY || 0));
        } catch {}
        window.location.reload();
      }
    });
  }
  try {
    const saved = sessionStorage.getItem(SCROLL_KEY);
    if (saved !== null) {
      sessionStorage.removeItem(SCROLL_KEY);
      const y = Number(saved) || 0;
      requestAnimationFrame(() => setTimeout(() => window.scrollTo(0, y), 60));
    }
  } catch {}
}

export { applyLang, getLang, initI18n, setLanguage, t };
