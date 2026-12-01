import estoquemeuEstoqueJpg from '@/assets/images/project-estoquemeu-estoque.jpg'
import estoquemeuMobileJpg from '@/assets/images/project-estoquemeu-mobile.jpg'
import estoquemeuPdvJpg from '@/assets/images/project-estoquemeu-pdv.jpg'
import estoquemeuProdutosJpg from '@/assets/images/project-estoquemeu-produtos.jpg'
import estoquemeuResumoJpg from '@/assets/images/project-estoquemeu-resumo.jpg'
import estoquemeuVendasJpg from '@/assets/images/project-estoquemeu-vendas.jpg'
import adotevlAdotantesKanbanJpg from '@/assets/images/project-adotevl-adotantes-kanban.jpg'
import adotevlAgendaJpg from '@/assets/images/project-adotevl-agenda.jpg'
import adotevlEstoqueJpg from '@/assets/images/project-adotevl-estoque.jpg'
import adotevlFichaJpg from '@/assets/images/project-adotevl-ficha.jpg'
import adotevlFinanceiroJpg from '@/assets/images/project-adotevl-financeiro.jpg'
import adotevlKanbanLightJpg from '@/assets/images/project-adotevl-kanban-light.jpg'
import adotevlMarketingJpg from '@/assets/images/project-adotevl-marketing.jpg'
import adotevlMobileJpg from '@/assets/images/project-adotevl-mobile.jpg'
import adotevlPetsJpg from '@/assets/images/project-adotevl-pets.jpg'
import easyCaixaClientesJpg from '@/assets/images/project-easycaixa-clientes.jpg'
import easyCaixaDashboardJpg from '@/assets/images/project-easycaixa-dashboard.jpg'
import easyCaixaFormularioJpg from '@/assets/images/project-easycaixa-formulario.jpg'
import easyCaixaJpg from '@/assets/images/project-easycaixa.jpg'
import easyCaixaMobileJpg from '@/assets/images/project-easycaixa-mobile.jpg'
import easyCaixaModalJpg from '@/assets/images/project-easycaixa-modal.jpg'
import easyCaixaVendasJpg from '@/assets/images/project-easycaixa-vendas.jpg'
import standbyDashboardJpg from '@/assets/images/project-standby-dashboard.jpg'
import standbyDashboardLightJpg from '@/assets/images/project-standby-dashboard-light.jpg'
import standbyFuncionariosJpg from '@/assets/images/project-standby-funcionarios.jpg'
import standbyMobileJpg from '@/assets/images/project-standby-mobile.jpg'
import standbyModalJpg from '@/assets/images/project-standby-modal.jpg'
import standbyPontoJpg from '@/assets/images/project-standby-ponto.jpg'
import standbyRelatoriosJpg from '@/assets/images/project-standby-relatorios.jpg'

import type { Project } from '@/types/content'

/**
 * Sales order, not chronological: the strongest client cases first. The first
 * one renders as the featured card.
 */
export const projects: Project[] = [
  {
    id: 'standby-banco-horas',
    title: 'Banco de Horas',
    year: 2026,
    status: 'live',
    stack: ['react', 'typescript', 'tailwind', 'csharp', 'dotnet'],
    role: { 'pt-BR': 'Full-stack', en: 'Full-stack' },
    client: {
      'pt-BR': 'Marcenaria · Standby',
      en: 'Woodworking shop · Standby',
    },
    problem: {
      'pt-BR': 'Horas extras de cada obra somadas à mão para fechar o pagamento da equipe.',
      en: 'Overtime for each job added up by hand to close the team payroll.',
    },
    summary: {
      'pt-BR':
        'Gestão de horas extras para a Standby Marcenaria: funcionários, chaves PIX, contratos/obras, competências semanais com lançamento de ponto, resumos de pagamento e relatórios com exportação para XLSX. Interface em React e API em .NET.',
      en: 'Overtime management for the Standby Marcenaria woodworking shop: employees, PIX keys, contracts/projects, weekly pay periods with timesheet entry, payment summaries and reports with XLSX export. React interface and .NET API.',
    },
    // Internal system, no public URL. Employee names, CPFs and PIX keys are
    // blurred in the sources; never regenerate them from the raw captures.
    gallery: [
      {
        src: standbyMobileJpg,
        alt: {
          'pt-BR':
            'Três telas do Banco de Horas no celular, em tema claro: login, menu lateral e dashboard',
          en: 'Three Banco de Horas mobile screens in light theme: login, side menu and dashboard',
        },
      },
      {
        src: standbyDashboardJpg,
        alt: {
          'pt-BR':
            'Dashboard do Banco de Horas em tema escuro, com totais de funcionários, obras e competências e atalhos de cadastro',
          en: 'Banco de Horas dashboard in dark theme, with employee, project and pay-period totals and quick-add shortcuts',
        },
      },
      {
        src: standbyPontoJpg,
        alt: {
          'pt-BR':
            'Tela de ponto de uma competência semanal, com horários, horas normais e extras e total por funcionário (dados pessoais borrados)',
          en: 'Weekly pay-period timesheet screen, with shifts, regular and overtime hours and per-employee totals (personal data blurred)',
        },
      },
      {
        src: standbyRelatoriosJpg,
        alt: {
          'pt-BR':
            'Tela de relatórios com filtros por período, obra e funcionário, totais do período, composição do custo e quebra por obra',
          en: 'Reports screen with period, project and employee filters, period totals, cost breakdown and per-project split',
        },
      },
      {
        src: standbyFuncionariosJpg,
        alt: {
          'pt-BR':
            'Cadastro de funcionários com CPF, admissão, salário e acesso às chaves PIX (dados pessoais borrados)',
          en: 'Employee registry with tax ID, hire date, salary and PIX key access (personal data blurred)',
        },
      },
      {
        src: standbyModalJpg,
        alt: {
          'pt-BR':
            'Modal de lançamento de ponto, com blocos de entrada e saída, viagem e rateio por obra',
          en: 'Timesheet entry modal, with clock-in/out blocks, travel time and per-project cost split',
        },
      },
      {
        src: standbyDashboardLightJpg,
        alt: {
          'pt-BR': 'Dashboard do Banco de Horas em tema claro',
          en: 'Banco de Horas dashboard in light theme',
        },
      },
    ],
  },
  {
    id: 'estoquemeu',
    title: 'EstoqueMeu',
    year: 2026,
    status: 'live',
    liveUrl: 'https://estoque-meu-production.up.railway.app',
    stack: ['react', 'typescript', 'nestjs'],
    role: { 'pt-BR': 'Full-stack', en: 'Full-stack' },
    client: { 'pt-BR': 'Distribuidoras', en: 'Distributors' },
    problem: {
      'pt-BR': 'Entrada e saída de mercadoria controladas em planilha e caderno.',
      en: 'Stock in and out tracked in a spreadsheet and a notebook.',
    },
    summary: {
      'pt-BR':
        'Controle de estoque com PDV, histórico de vendas, garrafas retornáveis, alerta de estoque mínimo e importação por planilha. Interface em React e API em NestJS com Fastify.',
      en: 'Inventory control with a point of sale, sales history, returnable bottles, low-stock alerts and spreadsheet import. React interface and a NestJS API on Fastify.',
    },
    // Captured from a demo account with made-up products; no client data.
    gallery: [
      {
        src: estoquemeuPdvJpg,
        alt: {
          'pt-BR':
            'PDV do EstoqueMeu com uma venda em andamento: cinco itens lidos pelo código de barras, quantidades ajustáveis e total de R$ 128,50',
          en: 'EstoqueMeu point of sale with a sale in progress: five barcode-scanned items, adjustable quantities and a R$ 128.50 total',
        },
      },
      {
        src: estoquemeuEstoqueJpg,
        alt: {
          'pt-BR':
            'Posição de estoque com valor a varejo e a custo, filtro de validade e tabela de produtos com saldo, mínimo e alerta de estoque baixo',
          en: 'Stock position with retail and cost value, an expiry filter and a product table with balance, minimum and a low-stock alert',
        },
      },
      {
        src: estoquemeuResumoJpg,
        alt: {
          'pt-BR':
            'Resumo do período com total vendido e divisão por forma de pagamento e por modalidade',
          en: 'Period summary with total sold, broken down by payment method and by sale type',
        },
      },
      {
        src: estoquemeuVendasJpg,
        alt: {
          'pt-BR': 'Lista de vendas com filtros por período, operador, status e modalidade',
          en: 'Sales list with filters by period, operator, status and sale type',
        },
      },
      {
        src: estoquemeuProdutosJpg,
        alt: {
          'pt-BR':
            'Cadastro de produtos com busca por nome ou código de barras, mercadorias e vasilhames, preços de varejo e atacado e validade',
          en: 'Product catalogue with search by name or barcode, goods and returnable bottles, retail and wholesale prices and expiry dates',
        },
      },
      {
        src: estoquemeuMobileJpg,
        alt: {
          'pt-BR': 'Três telas do EstoqueMeu no celular: posição de estoque, produtos e vendas',
          en: 'Three EstoqueMeu mobile screens: stock position, products and sales',
        },
      },
    ],
  },
  {
    id: 'adotevl',
    title: 'AdoteVL',
    year: 2026,
    status: 'live',
    liveUrl: 'https://app.adotevl.org',
    stack: ['react', 'typescript', 'tailwind', 'nestjs', 'postgresql'],
    role: { 'pt-BR': 'Front-end + módulos do back-end', en: 'Front-end + back-end modules' },
    client: {
      'pt-BR': 'ONG · Associação Adote um Vira-Lata',
      en: 'Non-profit · Adote um Vira-Lata',
    },
    problem: {
      'pt-BR':
        'Adoções, agenda de voluntários, estoque e caixa espalhados em planilhas e grupos de WhatsApp.',
      en: 'Adoptions, volunteer schedules, inventory and cash spread across spreadsheets and WhatsApp groups.',
    },
    summary: {
      'pt-BR':
        'Sistema de gestão da Associação Adote um Vira-Lata: pets, adoções com kanban e ficha online, agenda, estoque, marketing, voluntários e financeiro, com notificações em tempo real e PWA instalável. Fui responsável por 100% do front-end (React) e, com o tempo, também desenvolvi módulos específicos do back-end (NestJS, PostgreSQL).',
      en: 'Management system for the Adote um Vira-Lata shelter: pets, adoptions with a kanban board and online application form, schedule, inventory, marketing, volunteers and finances, with real-time notifications and an installable PWA. I owned 100% of the front-end (React) and, over time, also built specific back-end modules (NestJS, PostgreSQL).',
    },
    gallery: [
      {
        src: adotevlAdotantesKanbanJpg,
        alt: {
          'pt-BR':
            'Kanban de adotantes do AdoteVL em tema escuro, com colunas Pendente, Aprovado, Aguardando assinatura, Concluída e Reprovado',
          en: 'AdoteVL adopters kanban in dark theme, with Pending, Approved, Awaiting signature, Completed and Rejected columns',
        },
      },
      {
        src: adotevlPetsJpg,
        alt: {
          'pt-BR':
            'Tela de Pets do AdoteVL, com cards de cada animal mostrando status de adoção, porte, peso e castração',
          en: 'AdoteVL Pets screen, with a card per animal showing adoption status, size, weight and neutering',
        },
      },
      {
        src: adotevlAgendaJpg,
        alt: {
          'pt-BR': 'Agenda mensal do AdoteVL, com os turnos de voluntários marcados no calendário',
          en: 'AdoteVL monthly schedule, with volunteer shifts on the calendar',
        },
      },
      {
        src: adotevlFichaJpg,
        alt: {
          'pt-BR':
            'Ficha de adoção pública do AdoteVL, formulário em 7 etapas com o pet escolhido em destaque',
          en: 'AdoteVL public adoption form, a 7-step form with the chosen pet highlighted',
        },
      },
      {
        src: adotevlEstoqueJpg,
        alt: {
          'pt-BR':
            'Tela de Estoque do AdoteVL, tabela de produtos com tipo, quantidade e vencimento',
          en: 'AdoteVL Inventory screen, a product table with type, quantity and expiry date',
        },
      },
      {
        src: adotevlMarketingJpg,
        alt: {
          'pt-BR':
            'Quadro de Marketing do AdoteVL, com cards de conteúdo por rede social em colunas de produção',
          en: 'AdoteVL Marketing board, with content cards per social network in production columns',
        },
      },
      {
        src: adotevlFinanceiroJpg,
        alt: {
          'pt-BR':
            'Tela Financeiro do AdoteVL, com saldo, totais de entradas e saídas e tabela de lançamentos',
          en: 'AdoteVL Finances screen, with balance, income and expense totals and a transactions table',
        },
      },
      {
        src: adotevlKanbanLightJpg,
        alt: {
          'pt-BR': 'Kanban de adotantes do AdoteVL em tema claro',
          en: 'AdoteVL adopters kanban in light theme',
        },
      },
      {
        src: adotevlMobileJpg,
        alt: {
          'pt-BR': 'Três telas do AdoteVL no celular: pets, agenda e menu lateral',
          en: 'Three AdoteVL mobile screens: pets, schedule and side menu',
        },
      },
    ],
  },
  {
    id: 'easycaixa',
    title: 'EasyCaixa',
    year: 2024,
    status: 'live',
    liveUrl: 'https://easycaixa.netlify.app',
    stack: ['vue', 'typescript', 'csharp', 'dotnet', 'aspnet', 'tailwind'],
    summary: {
      'pt-BR':
        'Gestão de vendas com CRUD completo, autenticação por token e painel administrativo: API em .NET e interface em Vue com TypeScript.',
      en: 'Sales management with full CRUD, token authentication and an admin dashboard: a .NET API and a Vue interface in TypeScript.',
    },
    role: { 'pt-BR': 'Full-stack', en: 'Full-stack' },
    // Login stays first: it is the card cover. Data is demo-only (Mockaroo
    // names and prices), so nothing is blurred.
    gallery: [
      {
        src: easyCaixaJpg,
        alt: {
          'pt-BR':
            'Tela de login do EasyCaixa, com abas Entrar e Criar conta, campos de e-mail e senha e painel verde de apresentação',
          en: 'EasyCaixa login screen, with Sign in and Create account tabs, email and password fields and a green welcome panel',
        },
      },
      {
        src: easyCaixaDashboardJpg,
        alt: {
          'pt-BR':
            'Painel do EasyCaixa, com saudação, totais de vendas, clientes e produtos, últimas vendas e o cliente que mais compra',
          en: 'EasyCaixa dashboard, with a greeting, sales, customer and product totals, latest sales and the top customer',
        },
      },
      {
        src: easyCaixaVendasJpg,
        alt: {
          'pt-BR':
            'Tela de Vendas do EasyCaixa, com busca, filtro Todas/Minhas e tabela de cliente, produto, quantidade, valores e responsável',
          en: 'EasyCaixa Sales screen, with search, an All/Mine filter and a table of customer, product, quantity, prices and owner',
        },
      },
      {
        src: easyCaixaFormularioJpg,
        alt: {
          'pt-BR':
            'Painel lateral de edição de venda do EasyCaixa sobre a lista, com cliente e produto escolhidos, seletor de quantidade e total calculado',
          en: 'EasyCaixa sale edit side sheet over the list, with chosen customer and product, a quantity stepper and calculated total',
        },
      },
      {
        src: easyCaixaModalJpg,
        alt: {
          'pt-BR': 'Modal de confirmação de exclusão de venda do EasyCaixa',
          en: 'EasyCaixa delete-sale confirmation modal',
        },
      },
      {
        src: easyCaixaClientesJpg,
        alt: {
          'pt-BR':
            'Tela de Clientes do EasyCaixa, com lista de clientes fictícios e ações de vender, editar e excluir',
          en: 'EasyCaixa Customers screen, with a list of fictitious customers and sell, edit and delete actions',
        },
      },
      {
        src: easyCaixaMobileJpg,
        alt: {
          'pt-BR':
            'Três telas do EasyCaixa no celular: painel, vendas e produtos, com barra de abas inferior',
          en: 'Three EasyCaixa mobile screens: dashboard, sales and products, with a bottom tab bar',
        },
      },
    ],
  },
]
