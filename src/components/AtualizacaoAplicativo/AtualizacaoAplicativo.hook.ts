import { useInstalarAtualizacao, useObterAtualizacaoDisponivel } from "@/backend/api/controllers/atualizacao"
import { useControlModal } from "@/lib/hooks/useControlModal"
import { obterMensagemErro } from "@/lib/utils/error"
import { possuiRuntimeTauri } from "@/lib/utils/tauri"

export const useAtualizacaoAplicativo = () => {
    const { modal, setModal } = useControlModal(["atualizacao"] as const)
    const {
        mutateAsync: instalar,
        isPending: instalando,
        error: erroInstalacao,
        reset: limparErro,
    } = useInstalarAtualizacao()
    const {
        data: atualizacao,
        isFetching: consultando,
        error: erroConsulta,
        refetch: consultar,
    } = useObterAtualizacaoDisponivel(!modal.atualizacao && !instalando)

    const abrir = () => {
        limparErro()
        setModal("atualizacao", { open: true })
        if (!atualizacao && possuiRuntimeTauri()) void consultar()
    }

    const fechar = () => {
        if (!instalando) setModal("atualizacao", { open: false })
    }

    const confirmar = async () => {
        if (!atualizacao || instalando) return
        try {
            await instalar(atualizacao.versao)
        } catch {
            // A mutation mantém o erro para permitir nova tentativa no modal.
        }
    }

    return {
        desktop: possuiRuntimeTauri(),
        open: modal.atualizacao,
        atualizacao,
        consultando,
        instalando,
        erroConsulta: erroConsulta
            ? obterMensagemErro(erroConsulta, "Não foi possível verificar novas versões.")
            : undefined,
        erroInstalacao: erroInstalacao
            ? obterMensagemErro(erroInstalacao, "Não foi possível instalar a atualização.")
            : undefined,
        abrir,
        fechar,
        confirmar,
        consultar: () => void consultar(),
    }
}
