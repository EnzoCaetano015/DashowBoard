import type { Update } from "@tauri-apps/plugin-updater"

import { exigirRuntimeTauri } from "@/lib/utils/tauri"

let atualizacaoPendente: Update | null = null
let instalacaoEmAndamento = false
let atualizacaoInstalada = false

export const consultarAtualizacaoDesktop = async () => {
    exigirRuntimeTauri()
    if (instalacaoEmAndamento || atualizacaoInstalada) return atualizacaoPendente

    const { check } = await import("@tauri-apps/plugin-updater")
    const atualizacao = await check({ timeout: 15_000 })
    if (instalacaoEmAndamento || atualizacaoInstalada) {
        await atualizacao?.close()
        return atualizacaoPendente
    }
    const anterior = atualizacaoPendente
    atualizacaoPendente = atualizacao
    await anterior?.close()
    return atualizacao
}

export const instalarAtualizacaoDesktop = async (versao: string) => {
    exigirRuntimeTauri()
    if (instalacaoEmAndamento) throw new Error("Uma atualização já está em andamento.")
    if (!atualizacaoPendente || atualizacaoPendente.version !== versao) {
        throw new Error("A atualização mudou. Feche o modal e consulte novamente.")
    }

    instalacaoEmAndamento = true
    try {
        if (!atualizacaoInstalada) {
            await atualizacaoPendente.downloadAndInstall()
            atualizacaoInstalada = true
        }
        const { relaunch } = await import("@tauri-apps/plugin-process")
        await relaunch()
    } finally {
        instalacaoEmAndamento = false
    }
}
