import { useMutation, useQuery } from "@tanstack/react-query"

import { instalarAtualizacao, obterAtualizacaoDisponivel } from "@/backend/api/integrations/atualizacao"
import { AtualizacaoQueryKeys } from "@/backend/api/models/atualizacao.types"
import { INTERVALO_ATUALIZACAO_APLICATIVO } from "@/lib/config/monitoring"
import { possuiRuntimeTauri } from "@/lib/utils/tauri"

export const useObterAtualizacaoDisponivel = (enabled: boolean) => {
    return useQuery({
        queryKey: [AtualizacaoQueryKeys.Disponivel],
        queryFn: obterAtualizacaoDisponivel,
        enabled: enabled && possuiRuntimeTauri(),
        staleTime: INTERVALO_ATUALIZACAO_APLICATIVO,
        refetchInterval: INTERVALO_ATUALIZACAO_APLICATIVO,
        refetchOnReconnect: true,
        retry: false,
        meta: { erroSilencioso: true },
    })
}

export const useInstalarAtualizacao = () => {
    return useMutation({ mutationFn: instalarAtualizacao })
}
