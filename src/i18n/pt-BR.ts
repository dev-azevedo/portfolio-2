/**
 * Source of truth for the message shape. `en.ts` is typed against this, so a
 * missing key there is a build error rather than a raw key shipped to users.
 *
 * Only UI chrome lives here. Item-shaped prose (skills, projects, roles) lives
 * in `src/data/*` as `Localized` values, next to the data it describes.
 *
 * Casing note: pt-BR headings use sentence case. Title Case is an English
 * convention and reads as a bad localisation in Portuguese.
 */
const ptBR = {
  meta: {
    description:
      'Sites, sistemas de gestão e automações sob medida para pequenas e médias empresas. Jhonatan Azevedo, desenvolvedor full-stack e Coordenador de Desenvolvimento.',
    ogImageAlt: 'Jhonatan Azevedo — Coordenador de Desenvolvimento',
    notFoundTitle: 'Página não encontrada',
    notFoundBody: 'Essa fase não existe. Volte para o início e tente de novo.',
    notFoundCta: 'Voltar ao início',
  },

  nav: {
    primary: 'Navegação principal',
    open: 'Abrir opções',
    close: 'Fechar opções',
    options: 'Opções',
    social: 'Redes',
    homeLabel: 'Jhonatan Azevedo, início da página',
    items: {
      services: 'Serviços',
      projects: 'Projetos',
      process: 'Como trabalho',
      experience: 'Experiência',
      contact: 'Contato',
    },
  },

  hero: {
    eyebrow: 'Desenvolvedor full-stack · sites e sistemas sob medida',
    heading: 'Sistemas e sites que organizam o seu negócio.',
    deck: 'Coordeno um time de desenvolvimento e programo desde 2021. Atendo pequenas e médias empresas com sites, sistemas de gestão e automações, do banco de dados ao deploy.',
    portraitAlt: 'Jhonatan Azevedo',
    ctaPrimary: 'Contar meu projeto no WhatsApp',
    ctaSecondary: 'Sou recrutador',
  },

  whatsapp: {
    cta: 'Chamar no WhatsApp',
    fab: 'Conversar no WhatsApp',
    messages: {
      general: 'Olá, Jhonatan! Vi seu site e quero conversar sobre um projeto.',
      site: 'Olá, Jhonatan! Vi seu site e quero conversar sobre um site para minha empresa.',
      system: 'Olá, Jhonatan! Vi seu site e quero conversar sobre um sistema de gestão.',
      automation: 'Olá, Jhonatan! Vi seu site e quero automatizar uma rotina da minha empresa.',
    },
  },

  problems: {
    heading: 'Alguma dessas situações acontece na sua empresa?',
  },

  services: {
    kicker: 'Serviços',
    heading: 'O que eu construo para você',
    featured: 'Especialidade',
    cta: 'Quero esse',
  },

  process: {
    kicker: 'Como trabalho',
    heading: 'Da conversa ao sistema no ar',
    bandTitle: 'Tem uma planilha que virou sistema na marra?',
  },

  faq: {
    heading: 'Dúvidas comuns',
  },

  recruiter: {
    divider: 'Para recrutadores e parceiros técnicos',
  },

  career: {
    label: 'Trajetória',
    a11yLabel: 'Trajetória de carreira, do primeiro cargo ao atual',
  },

  experience: {
    heading: 'Experiência',
    deck: 'De estagiário a coordenador de desenvolvimento em {years} anos, {leadYears} deles liderando time, com o que entreguei em cada cargo.',
    present: 'Atual',
    currentBadge: 'Cargo atual',
  },

  projects: {
    kicker: 'Projetos entregues',
    heading: 'Sistemas rodando em operações reais',
    deck: 'Do banco de dados ao deploy, para clientes de verdade.',
    before: 'Antes',
    delivered: 'O que entreguei',
    viewLive: 'Ver projeto',
    viewCode: 'Ver código',
    moreTitle: 'Ver mais no GitHub',
    moreBody: 'Experimentos, estudos e código do dia a dia.',
    stackLabel: 'Tecnologias usadas',
    openGallery: 'Ver telas',
    galleryLabel: 'Telas do projeto',
    screenOf: 'Tela {n} de {total}',
    close: 'Fechar',
    prev: 'Tela anterior',
    next: 'Próxima tela',
  },

  skills: {
    heading: 'Habilidades',
    tabs: 'Grupos de habilidades',
    pause: 'Pausar o giro das habilidades',
    play: 'Continuar o giro das habilidades',
    deck: 'O que eu uso no dia a dia, agrupado por camada.',
    also: 'Também: DDD, Clean Architecture, SOLID e CQRS, metodologias ágeis (Scrum e Kanban), modelagem de dados e integração de sistemas.',
    groups: {
      languages: 'Linguagens',
      backend: 'Back-end',
      frontend: 'Front-end',
      data: 'Dados',
      infra: 'Infraestrutura',
    },
    groupDecks: {
      languages:
        'Python e Go no que é novo, C# no que sustenta o legado, JavaScript e TypeScript no front.',
      backend: 'APIs em FastAPI, Flask e Django, .NET com DDD, Go com Gin e Node.js com Express.',
      frontend: 'HTML e CSS na base; interfaces em Vue e React, web e mobile, com Tailwind e Bootstrap.',
      data: 'Modelagem e consultas em PostgreSQL, SQL Server e MySQL; MongoDB quando o dado não é relacional.',
      infra: 'Serviços em Docker, mensageria com RabbitMQ e versionamento em Git.',
    },
  },

  about: {
    heading: 'Sobre',
    photoAlt: 'Jhonatan Azevedo de fone de ouvido, trabalhando no escritório',
    body: [
      'Comecei em 2021 como estagiário e hoje coordeno o time de desenvolvimento. No caminho passei por júnior, pleno, tech lead e gestor de tecnologia. São {years} anos de carreira, {leadYears} deles em posições de liderança.',
      'Construo APIs e integrações para plataformas de cálculo tributário e aplicações financeiras: Python com FastAPI, Flask e Django, .NET com DDD e Entity Framework Core, Go com Gin e Node.js com Express. Ultimamente o foco é microserviços orientados a eventos, com RabbitMQ para mensageria e Docker para orquestrar os serviços.',
      'Liderar, para mim, é definir arquitetura e padrões, revisar código e fazer mentoria de júnior a sênior, e ser o ponto de contato entre tecnologia, produto e negócio, traduzindo requisito em solução técnica.',
    ],
    facts: {
      tenureLabel: 'Experiência',
      tenureValue: '{years} anos',
      pathLabel: 'Trajetória',
      pathValue: 'Estágio → coordenação',
      leadershipLabel: 'Liderança',
      leadershipValue: '{leadYears} anos: Tech Lead, Gestor de Tecnologia e Coordenação',
      degreeLabel: 'Graduação',
      degreeValue: 'Análise e Desenvolvimento de Sistemas, UNINTER Curitiba, 2021',
      postgradLabel: 'Pós-graduação',
      postgradValue: 'Ciência de Dados e Inteligência Artificial, UNINTER Curitiba, 2026',
      ageLabel: 'Idade',
      ageValue: '{age} anos',
    },
  },

  contact: {
    projectKicker: 'Tenho um projeto',
    projectHeading: 'Me conte o que mais atrasa sua operação.',
    projectBody: 'Respondo pessoalmente. Se não for caso de sistema, eu digo.',
    jobKicker: 'Vaga ou parceria',
    jobHeading: 'Vamos conversar.',
  },

  theme: {
    label: 'Tema',
    toDark: 'Ativar tema escuro',
    toLight: 'Ativar tema claro',
    system: 'Usar o tema do sistema',
  },

  lang: {
    label: 'Idioma',
    group: 'Idioma do site',
  },

  intro: {
    skip: 'Clique para pular',
    replay: 'Rever a abertura',
    till: 'Caixa aberto',
    products: ['Café', 'Croissant', 'Suco'],
    prices: ['R$ 6', 'R$ 9,50', 'R$ 8'],
    pay: 'Pagar',
    sales: 'Vendas',
    ranges: ['Dia', 'Semana', 'Mês'],
    shop: 'Padaria Bom Dia',
    shopDeck: 'Encomende em 1 minuto',
    order: 'Pedir pelo WhatsApp',
    online: 'online',
    msgMe: 'Oi! Quero 2 bolos pra sábado 🎂',
    msgThem: 'Anotado! Retira às 9h ✅',
  },

  a11y: {
    skip: 'Pular para o conteúdo',
    newTab: '(abre em nova aba)',
  },

  labels: {
    level: 'Nível',
    kickers: {
      experience: 'Trajetória',
      skills: 'Ferramentas',
      about: 'Formação',
    },
  },

  footer: {
    builtBy: 'Desenvolvido por Jhonatan Azevedo',
    links: 'Redes e contato',
  },
}

export default ptBR
