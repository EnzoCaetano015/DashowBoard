import type { AtualizacaoDisponivel } from "@/backend/api/models/atualizacao.types"

export type ConfirmarAtualizacaoProps = {
    open: boolean
    atualizacao: AtualizacaoDisponivel
    atualizando: boolean
    erro?: string
    onClose: () => void
    onConfirm: () => void
}
