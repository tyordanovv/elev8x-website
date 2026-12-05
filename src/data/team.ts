import type { Lang } from '../config/site';
import { site } from '../config/site';

export type Member = { initials: string; name: string; role: string; text: string };

// The team as clients meet them: who they are to you and what they do in a project.
export function team(lang: Lang): Member[] {
  const t = {
    en: {
      founder: 'Founder',
      founderText: 'Designs every automation and decides where AI helps and where plain code does the job better.',
      sales: 'Head of Sales',
      salesText: 'Your first contact. Works out with you which process to automate first and keeps the project on schedule.',
      ai: 'AI Engineer',
      aiText: 'Builds the AI in each automation: reading emails, documents and portals, and the checks around it.',
    },
    de: {
      founder: 'Gründer',
      founderText: 'Konzipiert jede Automatisierung und entscheidet, wo KI hilft und wo einfacher Code die bessere Wahl ist.',
      sales: 'Head of Sales',
      salesText: 'Ihr erster Ansprechpartner. Klärt mit Ihnen, welcher Prozess sich zuerst lohnt, und hält das Projekt im Zeitplan.',
      ai: 'AI Engineer',
      aiText: 'Baut die KI in jeder Automatisierung: das Lesen von E-Mails, Dokumenten und Portalen und die Prüfungen drumherum.',
    },
    bg: {
      founder: 'Основател',
      founderText: 'Проектира всяка автоматизация и решава къде AI помага и къде обикновеният код върши работата по-добре.',
      sales: 'Ръководител продажби',
      salesText: 'Първият ви контакт. Заедно с вас избира кой процес да автоматизираме първо и следи проектът да върви по график.',
      ai: 'AI инженер',
      aiText: 'Изгражда AI частта на всяка автоматизация: четенето на имейли, документи и портали и проверките около нея.',
    },
  }[lang];
  return [
    { initials: 'T', name: site.founder.name, role: t.founder, text: t.founderText },
    { initials: 'S', name: 'Slavi', role: t.sales, text: t.salesText },
    { initials: 'T', name: 'Timo', role: t.ai, text: t.aiText },
  ];
}
