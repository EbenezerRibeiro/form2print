# 📝 Form2Print (FormConverter)

[English Version Below / Versão em Inglês Abaixo]

O **Form2Print** é uma ferramenta de produtividade e raspagem (scraper) desenvolvida em **Next.js** que transforma instantaneamente links de **Google Forms** ou **Microsoft Forms** em elegantes documentos profissionais formatados para impressão e edição (PDF e DOCX).

Ao invés de sofrer para copiar e colar perguntas manualmente ou enviar formulários difíceis de ler para seus clientes, o Form2Print utiliza Inteligência Assistida e Puppeteer para ler a estrutura pública de formulários e reconstruí-los usando uma suíte de documentação esteticamente projetada (Clean UI).

## ✨ Funcionalidades

- **Extração Universal**: Cola o link do Google Forms ou Microsoft Forms. O conversor extrai Títulos, Descrições, Perguntas e Alternativas automaticamente.
- **Edição Direta**: Edite títulos, remova ou crie perguntas / alternativas diretamente antes da exportação. Total controle do documento final.
- **Modo Bilíngue**: Suporte nativo à Interface em Português (PT-BR) e Inglês (EN).
- **Cores, Logos e Tipografia**: Adicione um logotipo da sua empresa na exportação final e mude os tamanhos da letra (Tracking/Size).
- **Modo Limpo**: Exporte em estilo cru sem design extra (preto-e-branco), ideal para economia em largas escalas de impressão.

## 🛠️ Stack Tecnológica

- **Framework**: `Next.js 15+` (App Router)
- **Scraper**: `Puppeteer` (Headless Browser)
- **UI & A11y**: `Tailwind CSS v4` + `Lucide React`
- **Exportadores**: `docx` + `@react-pdf/renderer`

## 🚀 Como Executar Localmente

### 1. Requisitos

Você precisa do **Node.js** (versão 18+) instalado.

### 2. Instalação

```bash
npm install
```

### 3. Rodar Servidor

```bash
npm run dev
```

Acesse: `http://localhost:3000`

---

---

# 📝 Form2Print (FormConverter) [ENGLISH]

**Form2Print** is a productivity and scraping tool built in **Next.js** that instantly grabs links from **Google Forms** or **Microsoft Forms** and dynamically transforms them into elegant, print-ready, professional documents (PDF and DOCX).

Instead of struggling to copy and paste questions manually or sending hard-to-read, infinite-scroll forms to your clients, Form2Print uses AI-Assisted capabilities alongside Puppeteer. It reads the public DOM structure of your form and re-builds it using an aesthetically pleasing documentation suite, focused on high-end typography and Clean UI.

## ✨ Features

- **Universal Extraction**: Simply paste your Google/Microsoft form URL. The engine handles Titles, Descriptions, Open Queries, and Multiple-Choice Options automatically.
- **Live Direct Editing**: Did the scraper miss a typo? Edit titles, add missing alternatives, or remove entire questions right before the final export. Full control over the document.
- **Bilingual UI**: Fully supports English (EN) and Portuguese (PT-BR) localization directly out-of-the-box.
- **Branding & Layout**: Inject your company's custom logo directly into the print-out header. Scale the visual footprint with dynamic Real-time Font Size tracking.
- **Clean Mode Toggle**: Want to print 100 copies? Switch toggle to 'Clean Mode' to strip background fills and stylistic colors, generating an ultra-high contrast, ink-saving design.

## 🛠️ Stack

- **Framework**: `Next.js 15+` (App Router)
- **Web Scraper**: `Puppeteer` (Headless Browser Node API)
- **Styling**: `Tailwind CSS v4` + `Lucide React`
- **Generators**: `docx` (Word Buffer Engine) & `@react-pdf/renderer` (Virtual DOM to PDF Blob)

## 🚀 Running Locally

### 1. Prerequisites

Ensure you have **Node.js** (v18+) installed.

### 2. Dependency Installation

```bash
npm install
```

### 3. Start Dev Server

```bash
npm run dev
```

Open up your favorite browser at: `http://localhost:3000`
