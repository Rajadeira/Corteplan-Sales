import type { RecordModel } from 'pocketbase'

export type DocumentType = 'CNPJ' | 'CPF'

export interface ClientRecord extends RecordModel {
  name: string
  email?: string
  phone: string
  company?: string
  address?: string
  city?: string
  notes?: string
  document_type?: DocumentType
  document_number?: string
  trade_name?: string
  contact_name?: string
  zip_code?: string
  neighborhood?: string
  state?: string
  expand?: {
    quotes?: QuoteRecord[]
    [key: string]: unknown
  }
}

export type ItemCategory =
  | 'Mobiliário'
  | 'Display'
  | 'Comunicação Visual'
  | 'Totem'
  | 'Quiosque'
  | 'Cenografia'
  | 'Frete'
  | 'Instalação'
  | 'Outros'

export const ITEM_CATEGORIES: ItemCategory[] = [
  'Mobiliário',
  'Display',
  'Comunicação Visual',
  'Totem',
  'Quiosque',
  'Cenografia',
  'Frete',
  'Instalação',
  'Outros',
]

export interface QuoteItem {
  id?: string
  description: string
  category?: ItemCategory | string
  quantity: number
  unit: 'un' | 'm²' | 'm' | 'kit' | 'hora'
  unit_price: number
  tax?: number // Imposto do item (ex: Imp: R$ 1.719,90)
  technical_description?: string // Descrição técnica longa em texto corrido
  image?: string // Foto do produto codificada em base64 (data:image/...)
}

export interface QuoteInstallment {
  number: number
  date: string // YYYY-MM-DD ou formato ISO
  method: string // Ex: "Boleto", "PIX", "Transferência", "Cartão"
  value: number
}

export type QuoteStatus = 'Rascunho' | 'Enviado' | 'Aprovado' | 'Rejeitado'
export type OrderStatus = 'Aberto' | 'Em Produção' | 'Concluído' | 'Cancelado'
export type UserRole = 'Administrador' | 'Vendedor'

export interface AppUserRecord extends RecordModel {
  name: string
  email: string
  avatar?: string
  role?: UserRole
}

export interface ItemCatalogRecord extends RecordModel {
  code?: string
  description: string
  category: ItemCategory
  unit: 'un' | 'm²' | 'm' | 'kit' | 'hora'
  unit_price: number
  default_tax?: number
  technical_description?: string
  image?: string
  active?: boolean
  created_by?: string
}

export interface CompanySettings {
  name: string
  trade_name?: string
  cnpj: string
  ie?: string
  phone: string
  email: string
  address: string
  neighborhood?: string
  city: string
  state: string
  zip_code: string
  website?: string
}

export interface TaxSettings {
  icmsPercent: number
  ipiPercent: number
  pisPercent: number
  cofinsPercent: number
  defaultValidityDays: number
  defaultPaymentTerms: string
  defaultDeliveryTerm: string
}

export interface AppSettingRecord extends RecordModel {
  setting_key: string
  value: any
  description?: string
}

export type InvoiceStatus = 'Aguardando Emissão' | 'Emitida' | 'Cancelada' | 'Erro'

export interface InvoiceRecord extends RecordModel {
  invoice_number?: string
  series?: string
  access_key?: string
  status: InvoiceStatus
  provider?: string
  order?: string
  quote?: string
  client_name: string
  client_document?: string
  total_amount: number
  issued_at?: string
  cancelled_at?: string
  cancel_reason?: string
  danfe_url?: string
  xml_url?: string
  error_message?: string
  raw_payload?: any
  raw_response?: any
  expand?: {
    order?: OrderRecord
    quote?: QuoteRecord
    [key: string]: unknown
  }
}

export type CashflowType = 'Entrada' | 'Saída'
export type CashflowOrigin = 'manual' | 'parcela' | 'nfe_fornecedor'
export type CashflowStatus = 'Pendente' | 'Realizado'

export interface CashflowEntryRecord extends RecordModel {
  type: CashflowType
  date: string
  description: string
  amount: number
  category?: string
  origin: CashflowOrigin
  status: CashflowStatus
  order?: string
  supplier_invoice?: string
  installment_number?: number
  payment_method?: string
  received_at?: string
  notes?: string
  expand?: {
    order?: OrderRecord
    supplier_invoice?: SupplierInvoiceRecord
    [key: string]: unknown
  }
}

export interface SupplierInvoiceItem {
  nItem?: number
  code?: string
  description: string
  quantity: number
  unit?: string
  unit_price: number
  total_price: number
}

export interface SupplierInvoiceRecord extends RecordModel {
  access_key: string
  number: string
  series?: string
  model?: string
  issue_date: string
  operation_nature?: string
  supplier_cnpj: string
  supplier_name: string
  supplier_trade_name?: string
  supplier_state?: string
  supplier_city?: string
  supplier_address?: string
  total_amount: number
  products_amount?: number
  icms_amount?: number
  ipi_amount?: number
  pis_amount?: number
  cofins_amount?: number
  cashflow_entry?: string
  items_summary?: SupplierInvoiceItem[]
  xml_filename?: string
  raw_xml?: string
  import_source?: 'xml_manual' | 'provedor_auto'
  created: string
  updated: string
  expand?: {
    cashflow_entry?: CashflowEntryRecord
    [key: string]: unknown
  }
}

export interface SupplierCertificateInfo {
  id?: string
  filename: string
  uploaded_at?: string
  valid_until?: string
  subject_name?: string
  cnpj?: string
  has_password?: boolean
  active?: boolean
}

export interface ParseXmlFilePayload {
  filename: string
  content: string // texto XML completo
}

export interface ParseXmlImportResultItem {
  filename: string
  success: boolean
  status: 'imported' | 'duplicated' | 'invalid_xml' | 'error'
  invoice_id?: string
  cashflow_id?: string
  access_key?: string
  number?: string
  series?: string
  supplier_name?: string
  supplier_cnpj?: string
  supplier_city?: string
  supplier_state?: string
  supplier_address?: string
  issue_date?: string
  total_amount?: number
  existing_supplier?: {
    id: string
    name: string
    company?: string
  } | null
  message: string
}

export interface ParseXmlImportResponse {
  success: boolean
  importedCount: number
  duplicatedCount: number
  errorCount: number
  results: ParseXmlImportResultItem[]
}

export interface NfeSettings {
  provider: 'Focus NFe' | 'NFe.io' | 'Outro'
  environment: 'homologacao' | 'producao'
  apiKey: string
  companyId?: string
  series?: string
  autoIssueOnCompletedOrder?: boolean
}

export interface StatusHistoryEntry {
  status: QuoteStatus | OrderStatus | string
  changed_at: string
  changed_by: string
}

export interface QuoteRecord extends RecordModel {
  quote_number: number
  revision?: number // 0 = original, 1 = Rev01, 2 = Rev02...
  parent_quote?: string // id do orçamento original / anterior
  client: string
  items: QuoteItem[]
  discount_percent: number
  discount_value?: number // valor em R$ do desconto concedido
  subtotal: number
  total: number
  status: QuoteStatus
  observations?: string
  status_history?: StatusHistoryEntry[]

  // Novos campos CORTEPLAN
  icms?: number
  ipi?: number
  pis?: number
  cofins?: number
  seller?: string
  seller_user?: string
  commission_percent?: number
  order_number?: number
  order_id?: string
  validity_days?: number
  delivery_term?: string
  payment_terms?: string
  installments?: QuoteInstallment[]

  // Configuração de Diagramação / Ajuste Manual de Layout (estilo CorelDRAW)
  layout_config?: ProposalLayoutConfig

  expand?: {
    client?: ClientRecord
    seller_user?: AppUserRecord
    parent_quote?: QuoteRecord
    [key: string]: unknown
  }
}

export type FollowupContactType = 'Ligação' | 'WhatsApp' | 'E-mail' | 'Reunião' | 'Outros'

export interface FollowupRecord extends RecordModel {
  quote: string
  contact_date: string // ISO ou YYYY-MM-DDTHH:mm
  contact_type: FollowupContactType
  notes: string
  author: string
  author_name?: string
  created: string
  updated: string
  expand?: {
    quote?: QuoteRecord
    author?: AppUserRecord
    [key: string]: unknown
  }
}

export type TaskPriority = 'Baixa' | 'Média' | 'Alta'

export interface KanbanColumnRecord extends RecordModel {
  title: string
  order: number
  created: string
  updated: string
}

export interface TaskRecord extends RecordModel {
  title: string
  description?: string
  column: string
  position: number
  priority: TaskPriority
  due_date?: string
  assignee?: string
  created_by?: string
  created: string
  updated: string
  expand?: {
    column?: KanbanColumnRecord
    assignee?: AppUserRecord
    created_by?: AppUserRecord
    [key: string]: unknown
  }
}

export interface NotificationRecord extends RecordModel {
  user: string
  type?: string
  title: string
  message: string
  quote?: string
  read?: boolean
  created: string
  updated: string
  expand?: {
    user?: AppUserRecord
    quote?: QuoteRecord
    [key: string]: unknown
  }
}

export interface OrderRecord extends RecordModel {
  order_number: number
  client: string
  quote?: string
  quote_number?: number
  quote_revision?: number
  items: QuoteItem[]
  discount_percent: number
  discount_value?: number
  subtotal: number
  total: number
  status: OrderStatus
  observations?: string
  status_history?: StatusHistoryEntry[]

  seller?: string
  seller_user?: string
  commission_percent?: number
  commission_value?: number
  validity_days?: number
  delivery_term?: string
  payment_terms?: string
  installments?: QuoteInstallment[]
  icms?: number
  ipi?: number
  pis?: number
  cofins?: number
  layout_config?: ProposalLayoutConfig

  expand?: {
    client?: ClientRecord
    quote?: QuoteRecord
    seller_user?: AppUserRecord
    [key: string]: unknown
  }
}

export type ProposalBlockId =
  | 'header'
  | 'client'
  | 'title_date'
  | 'intro'
  | 'items'
  | 'totals_obs'
  | 'conditions_summary'
  | 'installments'
  | 'signature'
  | 'footer'

export interface BlockStyleConfig {
  xOffset?: number // px
  yOffset?: number // px
  scale?: number // percent (ex: 100)
  widthPercent?: number // percent (ex: 100)
  marginTop?: number // px
  marginBottom?: number // px
  padding?: number // px
  align?: 'left' | 'center' | 'right'
}

export interface PrintSettingsConfig {
  marginTopMm: number // default: 6.5 (ou 10)
  marginBottomMm: number // default: 18 (ou 91.5 de área útil / rodapé)
  marginLeftMm: number // default: 10
  marginRightMm: number // default: 10
  scalePercent: number // default: 100
  breaksBefore: Partial<Record<ProposalBlockId, boolean>> // quebrar página antes deste bloco
  showLetterhead: boolean // cabeçalho da proposta
  showPageNumbers?: boolean
}

export const DEFAULT_PRINT_SETTINGS: PrintSettingsConfig = {
  marginTopMm: 6.5,
  marginBottomMm: 18,
  marginLeftMm: 10,
  marginRightMm: 10,
  scalePercent: 100,
  breaksBefore: {
    conditions_summary: false,
    installments: false,
    signature: false,
  },
  showLetterhead: true,
  showPageNumbers: true,
}

export interface ProposalLayoutConfig {
  version: number
  page1Order: ProposalBlockId[]
  page2Order: ProposalBlockId[]
  blocks: Partial<Record<ProposalBlockId, BlockStyleConfig>>
  printSettings?: PrintSettingsConfig
  updatedAt?: string
}

export const CORTEPLAN_COMPANY_INFO = {
  name: 'CORTEPLAN',
  cnpj: '24.306.897/0001-44',
  address: 'Rua Friedrich Bischof, 80 - Distrito Industrial - Mauá / SP',
  phone: '(11) 4319-4566',
  email: 'contato@corteplan.com.br',
  city: 'Mauá',
  state: 'SP',
}

/**
 * Regra pré-estipulada padrão de alíquotas de impostos da CORTEPLAN:
 * "Icms 12%, IPI 3,25% - Pis 0,65% e Cofins 3%"
 */
export const DEFAULT_TAX_RATES = {
  icmsPercent: 12, // 12%
  ipiPercent: 3.25, // 3,25%
  pisPercent: 0.65, // 0,65%
  cofinsPercent: 3, // 3%
} as const

/**
 * Alíquota total padrão somada da Corteplan (12% + 3,25% + 0,65% + 3% = 18,90%)
 */
export const DEFAULT_TOTAL_TAX_PERCENT =
  DEFAULT_TAX_RATES.icmsPercent +
  DEFAULT_TAX_RATES.ipiPercent +
  DEFAULT_TAX_RATES.pisPercent +
  DEFAULT_TAX_RATES.cofinsPercent // 18.9

/**
 * REGRA NF-e CORTEPLAN: o preço do produto JÁ INCLUI ICMS, PIS e COFINS (apenas
 * informativos, "inclusos no preço"); SOMENTE o IPI é ACRESCIDO ao total.
 *   Total do item = Valor do item + IPI do item.
 *
 * O IPI do item pode vir de:
 *   - explicitItemIpi (IPI unitário, ex: item.tax após a nova regra) × quantidade;
 *   - rateio proporcional do IPI total da proposta (ipiTotal) sobre o subtotal
 *     (usado na re-leitura de propostas antigas: recalcula pela regra nova a
 *     partir dos valores salvos, sem migrar dados);
 *   - alíquota IPI direta (ipiRatePercent), quando os valores salvos não existem.
 */
export function calculateItemTotalWithTax(
  itemPriceTotal: number,
  subtotal: number,
  ipiTotal: number,
  ipiRatePercent?: number,
  explicitItemIpi?: number,
  quantity: number = 1,
): number {
  if (itemPriceTotal <= 0 && (!explicitItemIpi || explicitItemIpi <= 0)) return 0

  // IPI unitário explícito informado/calculado (ex: item.tax sob a regra nova)
  if (explicitItemIpi !== undefined && explicitItemIpi > 0) {
    const qty = Number(quantity) > 0 ? Number(quantity) : 1
    return Math.round((itemPriceTotal + explicitItemIpi * qty) * 100) / 100
  }

  // Rateio proporcional do IPI total da proposta sobre o subtotal
  if (subtotal > 0 && ipiTotal > 0) {
    const itemIpi = (itemPriceTotal / subtotal) * ipiTotal
    return Math.round((itemPriceTotal + itemIpi) * 100) / 100
  }

  // Alíquota IPI direta
  if (ipiRatePercent !== undefined && ipiRatePercent > 0) {
    const itemIpi = (itemPriceTotal * ipiRatePercent) / 100
    return Math.round((itemPriceTotal + itemIpi) * 100) / 100
  }

  // Sem IPI configurado: total com impostos = valor do item
  return Math.round(itemPriceTotal * 100) / 100
}

/**
 * MÉTODO DE DECOMPOSIÇÃO FISCAL (regra de totalização da NF-e — decisão do usuário):
 * o preço do produto JÁ INCLUI ICMS, PIS e COFINS, que aparecem destacados apenas
 * para informação ("inclusos no preço") e NÃO são somados novamente ao total.
 * SOMENTE o IPI é ACRESCIDO:
 *   1. base     = valor dos produtos (informado)
 *   2. IPI      = base × alíquotaIPI            (acrescido)
 *   3. ICMS     = base × alíquotaICMS           (incluso, informativo)
 *   4. PIS      = base × alíquotaPIS            (incluso, informativo)
 *   5. COFINS   = base × alíquotaCOFINS         (incluso, informativo)
 *   6. TOTAL    = base + IPI                    (= total da NF-e, sem frete/ST no caso padrão)
 *
 * Exemplo de conferência (produto R$ 6.500,00; ICMS 12%, IPI 3,25%, PIS 0,65%, COFINS 3%):
 * Produtos 6.500,00 · ICMS 780,00 (incluso) · IPI 211,25 (acrescido) · PIS 42,25 (incluso) ·
 * COFINS 195,00 (incluso) · TOTAL 6.711,25.
 */
export function decomposeTaxes(
  baseProdutos: number,
  ratesPercent?: {
    icmsPercent?: number
    ipiPercent?: number
    pisPercent?: number
    cofinsPercent?: number
  },
): { base: number; icms: number; ipi: number; pis: number; cofins: number; total: number } {
  const round2 = (v: number) => Math.round(v * 100) / 100
  const base = Number(baseProdutos) || 0
  const ipiRate = (Number(ratesPercent?.ipiPercent) || 0) / 100
  const icmsRate = (Number(ratesPercent?.icmsPercent) || 0) / 100
  const pisRate = (Number(ratesPercent?.pisPercent) || 0) / 100
  const cofinsRate = (Number(ratesPercent?.cofinsPercent) || 0) / 100

  if (base <= 0) {
    return { base: 0, icms: 0, ipi: 0, pis: 0, cofins: 0, total: 0 }
  }

  const ipi = base * ipiRate
  const icms = base * icmsRate
  const pis = base * pisRate
  const cofins = base * cofinsRate

  return {
    base: round2(base),
    icms: round2(icms),
    ipi: round2(ipi),
    pis: round2(pis),
    cofins: round2(cofins),
    total: round2(base + ipi),
  }
}

export function formatCurrencyBRL(value: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value || 0)
}

export function formatRevisionSuffix(rev?: number): string {
  if (!rev || rev <= 0) return ''
  return `Rev${String(rev).padStart(2, '0')}`
}

export function formatQuoteNumber(num: number, revision?: number): string {
  const base = `ORÇ-${String(num || 0).padStart(3, '0')}`
  const rev = formatRevisionSuffix(revision)
  return rev ? `${base} ${rev}` : base
}

export function formatQuoteProposalTitle(num: number, revision?: number): string {
  const rev = formatRevisionSuffix(revision)
  return rev ? `Proposta Nº ${num} ${rev}` : `Proposta Nº ${num}`
}

export function formatOrderNumber(num: number): string {
  return `PED-${String(num || 0).padStart(3, '0')}`
}

/**
 * Regra de cálculo de comissão da Corteplan:
 * "A base de cálculo é o valor dos PRODUTOS, ou seja, o total das linhas de itens do orçamento
 * EXCETUANDO: o valor correspondente aos impostos e qualquer item cuja categoria seja 'Frete' ou 'Instalação'.
 * Comissão = (soma das linhas comissionáveis, com desconto proporcional aplicado) x percentual de comissão."
 */
export function calculateCommission(
  items: QuoteItem[] = [],
  discountPercent: number = 0,
  commissionPercent: number = 0,
): { commissionBase: number; commissionAmount: number } {
  if (!items || items.length === 0 || !commissionPercent || commissionPercent <= 0) {
    return { commissionBase: 0, commissionAmount: 0 }
  }

  // Soma de todas as linhas de itens comissionáveis (excluindo Frete e Instalação)
  // Impostos (icms, ipi, pis, cofins) ficam fora da base por definição
  let comissionableSubtotal = 0
  for (const item of items) {
    const cat = (item.category || '').toLowerCase().trim()
    if (cat === 'frete' || cat === 'instalação' || cat === 'instalacao') {
      continue
    }
    const qty = Number(item.quantity) || 0
    const price = Number(item.unit_price) || 0
    comissionableSubtotal += qty * price
  }

  // Desconto proporcional aplicado apenas sobre as linhas comissionáveis
  // Se o desconto tiver percentual informado: usa a taxa direta
  const discountRate = Math.max(0, Math.min(100, Number(discountPercent) || 0)) / 100
  const commissionBase = Math.max(0, comissionableSubtotal * (1 - discountRate))

  const commRate = Math.max(0, Number(commissionPercent) || 0) / 100
  const commissionAmount = Math.round(commissionBase * commRate * 100) / 100

  return {
    commissionBase: Math.round(commissionBase * 100) / 100,
    commissionAmount,
  }
}

export function formatDateBR(dateStr: string): string {
  if (!dateStr) return '-'
  try {
    // Se vier com prefixo de data YYYY-MM-DD (com ou sem 'T' ou hora ISO / PocketBase)
    const clean = dateStr.includes('T') ? dateStr.split('T')[0] : dateStr.trim().split(' ')[0]
    if (/^\d{4}-\d{2}-\d{2}$/.test(clean)) {
      const [y, m, d] = clean.split('-')
      return `${d}/${m}/${y}`
    }
    const d = new Date(dateStr)
    if (isNaN(d.getTime())) return dateStr
    return d.toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    })
  } catch (_) {
    return dateStr
  }
}

export function formatDateExtendedBR(dateStr?: string, city = 'Mauá'): string {
  try {
    const d = dateStr ? new Date(dateStr) : new Date()
    const validDate = isNaN(d.getTime()) ? new Date() : d
    const day = validDate.getDate()
    const months = [
      'janeiro',
      'fevereiro',
      'março',
      'abril',
      'maio',
      'junho',
      'julho',
      'agosto',
      'setembro',
      'outubro',
      'novembro',
      'dezembro',
    ]
    const month = months[validDate.getMonth()]
    const year = validDate.getFullYear()
    return `${city}, ${day} de ${month} de ${year}.`
  } catch (_) {
    return `${city}, ${new Date().toLocaleDateString('pt-BR')}.`
  }
}

export function formatDateTimeBR(dateStr: string): string {
  if (!dateStr) return '-'
  try {
    const d = new Date(dateStr)
    return d.toLocaleString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  } catch (_) {
    return dateStr
  }
}

export function maskPhoneBR(value: string): string {
  const digits = value.replace(/\D/g, '')
  if (digits.length <= 10) {
    // (XX) XXXX-XXXX
    return digits
      .replace(/^(\d{2})(\d)/g, '($1) $2')
      .replace(/(\d{4})(\d)/, '$1-$2')
      .slice(0, 14)
  }
  // (XX) XXXXX-XXXX
  return digits
    .replace(/^(\d{2})(\d)/g, '($1) $2')
    .replace(/(\d{5})(\d)/, '$1-$2')
    .slice(0, 15)
}

export type RiskLevel = 'Baixo' | 'Médio' | 'Alto' | 'Altíssimo' | 'Sem histórico'

export interface ConfereCnpjAlert {
  texto: string
  tipo?: string
}

export interface ConfereCndInfo {
  status: string
  validade?: string
  numero?: string
  raw?: unknown
}

export interface ConfereCnpjResponse {
  success: boolean
  configured: boolean
  consultationId?: string | null
  consultedAt: string
  cnpj: string
  razaoSocial: string
  nomeFantasia?: string
  situacaoCadastral: string
  score: number | null
  scoreLabel: string
  alerts: ConfereCnpjAlert[]
  cndFederal: ConfereCndInfo
  cndt: ConfereCndInfo
  creditsRemaining?: number | null
  rawSummary?: {
    step1Status?: number
    step2Status?: number
  }
  inquiryId?: string | null
}

export type RiskInquirySource = 'internal' | 'external'

export interface RiskInquirySituation {
  situacao?: string
  cnae?: string
  cnae_descricao?: string
  natureza_juridica?: string
  natureza_juridica_codigo?: string
  [key: string]: unknown
}

export interface RiskInquiryRecord extends RecordModel {
  client?: string
  monitored_client?: string
  cnpj: string
  razao_social: string
  nome_fantasia?: string
  source: RiskInquirySource
  internal_score?: number
  internal_score_label?: string
  internal_reasons?: string[] | unknown
  external_score?: number
  external_score_label?: string
  external_alerts?: ConfereCnpjAlert[] | unknown
  cnd_federal?: ConfereCndInfo | unknown
  cndt?: ConfereCndInfo | unknown
  situation?: RiskInquirySituation | unknown
  raw_summary?: string
  requested_by?: string
  created: string
  updated: string
  expand?: {
    client?: ClientRecord
    monitored_client?: MonitoredClientRecord
    requested_by?: AppUserRecord
    [key: string]: unknown
  }
}

export interface ConfereCnpjSettings {
  apiKey: string
  updatedAt?: string
  updatedBy?: string
}

export interface MonitoredClientRecord extends RecordModel {
  cnpj: string
  razao_social: string
  nome_fantasia?: string
  risco: RiskLevel
  risco_motivo?: string
  situacao_cadastral?: string
  cnae?: string
  cnae_descricao?: string
  natureza_juridica?: string
  natureza_juridica_codigo?: string
  ultima_consulta?: string
  criado_por?: string
  external_score?: number
  external_score_label?: string
  external_alerts?: ConfereCnpjAlert[]
  external_cnd_federal?: ConfereCndInfo
  external_cndt?: ConfereCndInfo
  external_consulted_at?: string
  external_raw_summary?: unknown
  expand?: {
    criado_por?: AppUserRecord
    [key: string]: unknown
  }
}
