import type { PreferenciasAplicacao } from "@/backend/api/models/preferencias.types"
import { PREFERENCIAS_PADRAO } from "@/lib/config/preferencias"
import type { PeriodoMonitoramento } from "@/lib/types/monitoring"

export const PERIODOS_MONITORAMENTO: PeriodoMonitoramento[] = [5, 15, 30]
export const PERIODO_DASHBOARD: PeriodoMonitoramento = 15
export const DIAS_HISTORICO_MONITORAMENTO = 30

export const obterLimiteHistoricoMonitoramento = (referencia = new Date()) => {
    return new Date(
        referencia.getTime() - DIAS_HISTORICO_MONITORAMENTO * 24 * 60 * 60 * 1000
    ).toISOString()
}

export const TEMPO_CACHE_REPOSITORIOS_GITHUB = 1000 * 60 * 5
export const INTERVALO_ATUALIZACAO_APLICATIVO = 1000 * 60 * 60
export const TEMPO_CACHE_PROJETOS_VERCEL = 1000 * 60 * 5
export const TEMPO_CACHE_PROJETOS_RAILWAY = 1000 * 60 * 2
export const obterConfiguracaoMonitoramento = (preferencias?: PreferenciasAplicacao) => {
    const configuracao = preferencias ?? PREFERENCIAS_PADRAO

    return {
        intervaloAtualizacao: configuracao.intervaloPadraoSegundos * 1000,
        verificacaoSegundoPlano: configuracao.verificacaoSegundoPlano,
    }
}
