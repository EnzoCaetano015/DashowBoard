import type { AtualizacaoDisponivel } from "@/backend/api/models/atualizacao.types"
import { consultarAtualizacaoDesktop, instalarAtualizacaoDesktop } from "@/lib/config/atualizacao"

export const obterAtualizacaoDisponivel = async (): Promise<AtualizacaoDisponivel | null> => {
    const atualizacao = await consultarAtualizacaoDesktop()
    if (!atualizacao) return null

    return {
        versao: atualizacao.version,
        versaoAtual: atualizacao.currentVersion,
        dataLancamento: atualizacao.date,
        descricao: atualizacao.body,
    }
}

export const instalarAtualizacao = (versao: string) => instalarAtualizacaoDesktop(versao)
