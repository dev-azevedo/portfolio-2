import type { IconName, Localized } from '@/types/content'

/**
 * Item-shaped copy for the sales half of the page (Problems, Services,
 * Process, FAQ). Section headings live in i18n; the items live here, next to
 * each other, so the offer reads as one document.
 *
 * No invented numbers: anything that needs a real figure is a [PLACEHOLDER].
 */

export interface Problem {
  title: Localized
  body: Localized
}

export const problems: Problem[] = [
  {
    title: {
      'pt-BR': 'A planilha que só uma pessoa entende',
      en: 'The spreadsheet only one person understands',
    },
    body: {
      'pt-BR': 'Se ela sai de férias, ninguém sabe o estoque, o caixa ou quem está devendo.',
      en: "When they go on holiday, nobody knows the stock, the cash or who owes what.",
    },
  },
  {
    title: {
      'pt-BR': 'Pedido e agenda perdidos no WhatsApp',
      en: 'Orders and bookings lost in WhatsApp',
    },
    body: {
      'pt-BR': 'Tudo chega pelo celular e depende de alguém lembrar de anotar.',
      en: 'Everything arrives on the phone and depends on someone remembering to write it down.',
    },
  },
  {
    title: {
      'pt-BR': 'Site parado que não traz cliente',
      en: "A stale website that doesn't bring in clients",
    },
    body: {
      'pt-BR':
        'Lento, desatualizado, não aparece no Google e não tem um jeito fácil de pedir orçamento.',
      en: "Slow, outdated, invisible on Google and with no easy way to ask for a quote.",
    },
  },
  {
    title: {
      'pt-BR': 'A mesma tarefa repetida todo dia',
      en: 'The same task, every single day',
    },
    body: {
      'pt-BR':
        'Copiar dado de um sistema pro outro, montar relatório na mão, conferir ponto no papel.',
      en: 'Copying data between systems, building reports by hand, checking timesheets on paper.',
    },
  },
]

export type ServiceId = 'site' | 'system' | 'automation'

export interface Service {
  id: ServiceId
  icon: IconName
  featured?: boolean
  title: Localized
  body: Localized
  items: Localized<string[]>
}

export const services: Service[] = [
  {
    id: 'site',
    icon: 'lucide:globe',
    title: { 'pt-BR': 'Site institucional e landing page', en: 'Business website and landing page' },
    body: {
      'pt-BR': 'Para ser encontrado no Google e transformar visita em contato.',
      en: 'To be found on Google and turn visitors into enquiries.',
    },
    items: {
      'pt-BR': [
        'Carrega rápido no celular',
        'SEO básico e Google Meu Negócio',
        'Botão de WhatsApp e formulário',
        'Você mesmo edita textos e fotos',
      ],
      en: [
        'Loads fast on mobile',
        'Basic SEO and Google Business Profile',
        'WhatsApp button and contact form',
        'You edit the text and photos yourself',
      ],
    },
  },
  {
    id: 'system',
    icon: 'lucide:layout-dashboard',
    featured: true,
    title: { 'pt-BR': 'Sistema de gestão sob medida', en: 'Custom management system' },
    body: {
      'pt-BR': 'Um painel com o jeito que sua empresa trabalha, no computador e no celular.',
      en: 'A dashboard shaped around how your business works, on desktop and mobile.',
    },
    items: {
      'pt-BR': [
        'Cadastros, agenda, estoque, financeiro',
        'Kanban de pedidos, clientes ou processos',
        'Login por usuário e níveis de acesso',
        'Relatórios e exportação para Excel',
      ],
      en: [
        'Records, scheduling, inventory, finances',
        'Kanban boards for orders, clients or processes',
        'Per-user login and access levels',
        'Reports and Excel export',
      ],
    },
  },
  {
    id: 'automation',
    icon: 'lucide:workflow',
    title: { 'pt-BR': 'Automação e integrações', en: 'Automation and integrations' },
    body: {
      'pt-BR': 'Faço os sistemas que você já usa conversarem entre si, sem digitação repetida.',
      en: 'I get the tools you already use talking to each other, with no retyping.',
    },
    items: {
      'pt-BR': [
        'Planilhas, ERPs e APIs integrados',
        'Rotinas agendadas e alertas',
        'Relatórios gerados sozinhos',
        'Notificações por e-mail ou WhatsApp',
      ],
      en: [
        'Spreadsheets, ERPs and APIs connected',
        'Scheduled jobs and alerts',
        'Reports that build themselves',
        'Email or WhatsApp notifications',
      ],
    },
  },
]

export interface Step {
  title: Localized
  body: Localized
}

export const steps: Step[] = [
  {
    title: { 'pt-BR': 'Conversa', en: 'Chat' },
    body: {
      'pt-BR': 'Pelo WhatsApp ou numa chamada rápida. Entendo o problema antes de falar em tecnologia.',
      en: 'On WhatsApp or a quick call. I understand the problem before talking technology.',
    },
  },
  {
    title: { 'pt-BR': 'Proposta fechada', en: 'Fixed proposal' },
    body: {
      'pt-BR': 'Escopo, prazo e valor por escrito. Sem surpresa no meio do caminho.',
      en: 'Scope, timeline and price in writing. No surprises halfway through.',
    },
  },
  {
    title: { 'pt-BR': 'Entregas semanais', en: 'Weekly deliveries' },
    body: {
      'pt-BR': 'Você testa o sistema funcionando a cada semana e ajusta enquanto ainda é barato mudar.',
      en: 'You try the working system every week and adjust while changes are still cheap.',
    },
  },
  {
    title: { 'pt-BR': 'No ar e com suporte', en: 'Live and supported' },
    body: {
      'pt-BR': 'Publico, treino sua equipe e fico disponível para os primeiros ajustes.',
      en: 'I deploy, train your team and stay on hand for the first adjustments.',
    },
  },
]

export interface FaqItem {
  question: Localized
  answer: Localized
}

export const faq: FaqItem[] = [
  {
    question: { 'pt-BR': 'Quanto custa?', en: 'How much does it cost?' },
    answer: {
      'pt-BR':
        'Depende do que o sistema precisa fazer. Depois de uma conversa curta envio uma proposta com valor fechado.',
      en: 'It depends on what the system needs to do. After a short chat I send a fixed-price proposal.',
    },
  },
  {
    question: { 'pt-BR': 'Quanto tempo leva?', en: 'How long does it take?' },
    answer: {
      'pt-BR':
        'Depende do tamanho do projeto, e o prazo vai por escrito junto com a proposta. Sistemas são divididos em entregas semanais, então você usa a primeira parte antes do fim.',
      en: 'It depends on the size of the project, and the timeline comes in writing with the proposal. Systems ship in weekly increments, so you use the first part before the end.',
    },
  },
  {
    question: { 'pt-BR': 'Preciso entender de tecnologia?', en: 'Do I need to know about tech?' },
    answer: {
      'pt-BR': 'Não. Você explica como sua empresa funciona; a parte técnica é comigo.',
      en: 'No. You explain how your business works; the technical side is on me.',
    },
  },
  {
    question: { 'pt-BR': 'E a hospedagem?', en: 'What about hosting?' },
    answer: {
      'pt-BR': 'Cuido da publicação e deixo tudo numa conta no seu nome.',
      en: 'I handle the deployment and leave everything in an account in your name.',
    },
  },
  {
    question: { 'pt-BR': 'O código fica comigo?', en: 'Do I own the code?' },
    answer: {
      'pt-BR': 'Sim. Repositório, banco de dados e domínio ficam no seu nome.',
      en: 'Yes. The repository, database and domain are all in your name.',
    },
  },
]
