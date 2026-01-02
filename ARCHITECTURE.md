# Arquitetura do Sistema MalhaHub

## 1. Visão Geral
O MalhaHub é um ERP SaaS verticalizado para a indústria têxtil. Sua arquitetura prioriza a integração unificada (Omnichannel) e a gestão visual da produção.

## 2. Stack Tecnológica

### Frontend (SPA/PWA)
*   **Framework:** React.js com Next.js (App Router) para renderização híbrida e SEO.
*   **Estilização & UI:** Tailwind CSS + Shadcn/UI (para replicar o design limpo e moderno do "Emitly").
    *   *Design System:* Foco em "Glassmorphism" sutil, bordas arredondadas (20px), e paleta pastel (Verde #D1F2B6, Laranja #FF8F6B).
*   **State Management:** Zustand (leve e performático) ou TanStack Query (para cache de dados servidor).

### Backend (API Gateway + Microservices)
*   **Framework:** NestJS (Node.js). Escolhido pela arquitetura modular e suporte nativo a TypeScript, facilitando a manutenção de regras de negócio complexas (Fiscal/PCP).
*   **Comunicação:** REST para interações padrão e WebSockets (Socket.io) para o Chat do WhatsApp em tempo real.

### Infraestrutura de Dados
*   **Banco Principal:** PostgreSQL. (Robustez para dados transacionais de pedidos e financeiro).
*   **Cache & Filas:** Redis.
    *   *Uso 1:* Filas de mensagens do WhatsApp (BullMQ) para garantir entrega e ordem.
    *   *Uso 2:* Filas de processamento de NF-e assíncronas.

---

## 3. Arquitetura do Banco de Dados (Diagrama ER Conceitual)

Foco nas tabelas críticas solicitadas:

### Tabela: `Pedidos` (`orders`)
Centraliza a venda.
*   `id` (UUID)
*   `cliente_id` (FK)
*   `status` (ENUM: 'ORCAMENTO', 'APROVADO', 'PRODUCAO', 'EXPEDICAO', 'CONCLUIDO')
*   `valor_total` (Decimal)
*   `data_entrega_prevista` (Date)
*   `created_at`, `updated_at`

### Tabela: `Itens_Pedido` (`order_items`)
*   `id`
*   `pedido_id` (FK)
*   `produto_id` (FK)
*   `quantidade_total`
*   `preco_unitario`

### Tabela: `Grade_Pedido` (`order_item_grid`) - **Crítico para Têxtil**
Resolve a complexidade de "1 Produto -> Vários Tamanhos/Cores".
*   `id`
*   `item_pedido_id` (FK)
*   `cor_id` (ou string hex)
*   `tamanho` (ENUM: 'P', 'M', 'G', 'GG'...)
*   `quantidade` (Int)
*   *Exemplo:* Camiseta Básica (Item) -> [Azul/P: 10], [Azul/M: 20], [Branco/P: 5].

### Tabela: `Estoque_Tecidos` (`fabric_stock`)
Matéria-prima é diferente de produto acabado.
*   `id`
*   `nome_tecido` (Ex: Malha Penteada 30.1)
*   `cor`
*   `tipo_unidade` (ENUM: 'KG', 'METROS')
*   `quantidade_atual` (Decimal - suporta frações de Kg)
*   `lote` (Rastreabilidade)
*   `localizacao_deposito`

### Tabela: `Mensagens_Whatsapp` (`whatsapp_messages`)
*   `id`
*   `lead_id` (FK - Vínculo com CRM)
*   `session_id` (Qual número da empresa enviou/recebeu)
*   `wamid` (ID único da mensagem na API do Whats)
*   `tipo` (ENUM: 'TEXT', 'IMAGE', 'DOCUMENT', 'TEMPLATE')
*   `conteudo` (Text)
*   `direcao` (ENUM: 'INBOUND', 'OUTBOUND')
*   `status` (ENUM: 'SENT', 'DELIVERED', 'READ', 'FAILED')
*   `timestamp`

---

## 4. Estratégia do WhatsApp

Para um SaaS B2B Têxtil, a estabilidade é crucial, mas o custo inicial da API Oficial pode assustar pequenos confeccionistas.

**Recomendação:** Arquitetura Híbrida com **Evolution API** (Gateway Open Source).

### Opção A: API Oficial (Meta Cloud API)
*   *Prós:* 100% estável, sem risco de banimento do número, não precisa de celular ligado.
*   *Contras:* Custo por conversa (janela de 24h), aprovação de templates rígida, mais burocrático para onboard do cliente.

### Opção B: WPPConnect / Baileys (Via Evolution API)
*   *Prós:* Custo zero por mensagem, usa o número atual do cliente sem verificação, suporte a Grupos e Status (muito usado em vendas de atacado).
*   *Contras:* Depende da conexão do celular (QR Code), risco de desconexão, risco leve de banimento se fizer spam.

**Veredito:** Implementar usando **Evolution API**. Ela abstrai a conexão. Podemos iniciar com instâncias baseadas em Baileys (QR Code) para fricção zero no cadastro e oferecer upgrade para API Oficial (que a Evolution também suporta) para clientes Enterprise.

---

## 5. Lógica do Módulo Fiscal (NFe)

Fluxo automatizado para evitar erros de digitação:

1.  **Gatilho:** Usuário altera status do Pedido para `FATURAR`.
2.  **Validação Prévia (Backend):**
    *   Verifica cadastro do Cliente: CPF/CNPJ, Endereço completo, IE.
    *   Verifica Produtos: NCM obrigatório, CFOP (definido pela UF de destino vs origem), Alíquotas de ICMS pré-configuradas.
3.  **Mapeamento:** O sistema converte o Objeto `Pedido` + `Grade` para o padrão JSON da API Fiscal (Ex: eNotas ou FocusNFe).
    *   *Nota:* A grade (P, M, G) geralmente é somada e sai na nota como "Camiseta Azul - 35 un" ou detalhada linha a linha, dependendo da configuração do cliente.
4.  **Envio Assíncrono:** Envia para API Fiscal e coloca o Pedido em status `PROCESSANDO_NFE`.
5.  **Webhook:** A API Fiscal retorna sucesso.
    *   O sistema salva a URL do PDF e XML no Pedido.
    *   **Automação:** O sistema dispara o PDF automaticamente no WhatsApp do cliente: "Olá, sua nota fiscal foi emitida!".

---

## 6. Roadmap de Desenvolvimento

### Fase 1: O "Vendedor Bionico" (Core Comercial) - Mês 1-2
*   **Foco:** Substituir o WhatsApp Web e o Caderninho.
*   **Entregáveis:**
    *   CRM de Clientes.
    *   Integração WhatsApp (Envio/Recebimento, Chat Multi-usuário).
    *   Cadastro de Produtos Simples.
    *   Geração de Orçamento em PDF e envio com 1 clique no Chat.

### Fase 2: O "Chão de Fábrica" (PCP Básico) - Mês 3
*   **Foco:** Controlar o caos da produção.
*   **Entregáveis:**
    *   Ordem de Produção (OP) gerada a partir do Pedido.
    *   Controle de Grade (Tamanhos/Cores).
    *   Status visual (Kanban): Corte -> Costura -> Acabamento.
    *   Impressão de Ficha Técnica simplificada.

### Fase 3: O "Fiscal e Financeiro" - Mês 4
*   **Foco:** Formalização e Recebimento.
*   **Entregáveis:**
    *   Contas a Receber/Pagar.
    *   Integração NF-e (Produto).
    *   Baixa de estoque de produto acabado.

### Fase 4: Gestão Avançada - Mês 5+
*   **Foco:** Eficiência e Custos.
*   **Entregáveis:**
    *   Controle de Estoque de Matéria-prima (Tecidos).
    *   Cálculo de custo real da peça (Tecido gasto + Minutos de costura).
    *   Dashboard de BI (Lucratividade por coleção).

