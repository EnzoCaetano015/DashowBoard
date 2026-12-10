export enum AtualizacaoQueryKeys {
    Disponivel = "atualizacao-disponivel",
}

export type AtualizacaoDisponivel = {
    versao: string
    versaoAtual: string
    dataLancamento?: string
    descricao?: string
}
