import { beforeEach, describe, expect, it, vi } from "vitest"

const { check, relaunch, runtime } = vi.hoisted(() => ({
    check: vi.fn(),
    relaunch: vi.fn(),
    runtime: vi.fn(),
}))

vi.mock("@tauri-apps/plugin-updater", () => ({ check }))
vi.mock("@tauri-apps/plugin-process", () => ({ relaunch }))
vi.mock("@/lib/utils/tauri", () => ({ exigirRuntimeTauri: runtime }))

const criarAtualizacao = (version = "0.2.0") => ({
    version,
    currentVersion: "0.1.2",
    date: "2026-12-09T18:00:00Z",
    body: "Release notes",
    close: vi.fn().mockResolvedValue(undefined),
    downloadAndInstall: vi.fn().mockResolvedValue(undefined),
})

beforeEach(() => {
    vi.resetModules()
    vi.resetAllMocks()
    relaunch.mockResolvedValue(undefined)
})

describe("atualização desktop", () => {
    it("consulta e normaliza os metadados sem baixar ou instalar", async () => {
        const atualizacao = criarAtualizacao()
        check.mockResolvedValue(atualizacao)
        const { obterAtualizacaoDisponivel } = await import("@/backend/api/integrations/atualizacao")

        expect(await obterAtualizacaoDisponivel()).toEqual({
            versao: "0.2.0",
            versaoAtual: "0.1.2",
            dataLancamento: atualizacao.date,
            descricao: "Release notes",
        })
        expect(atualizacao.downloadAndInstall).not.toHaveBeenCalled()
        expect(relaunch).not.toHaveBeenCalled()
    })

    it("diferencia versão atual de falha na consulta", async () => {
        const { obterAtualizacaoDisponivel } = await import("@/backend/api/integrations/atualizacao")
        check.mockResolvedValueOnce(null).mockRejectedValueOnce(new Error("Manifest unavailable"))

        expect(await obterAtualizacaoDisponivel()).toBeNull()
        await expect(obterAtualizacaoDisponivel()).rejects.toThrow("Manifest unavailable")
    })

    it("libera o recurso nativo substituído por uma nova consulta", async () => {
        const anterior = criarAtualizacao()
        const proxima = criarAtualizacao("0.3.0")
        check.mockResolvedValueOnce(anterior).mockResolvedValueOnce(proxima)
        const { consultarAtualizacaoDesktop } = await import("./atualizacao")

        await consultarAtualizacaoDesktop()
        await consultarAtualizacaoDesktop()
        expect(anterior.close).toHaveBeenCalledOnce()
        expect(proxima.close).not.toHaveBeenCalled()
    })

    it("recusa instalação sem consulta ou com versão diferente da confirmada", async () => {
        const { consultarAtualizacaoDesktop, instalarAtualizacaoDesktop } = await import("./atualizacao")
        await expect(instalarAtualizacaoDesktop("0.2.0")).rejects.toThrow("A atualização mudou")
        const atualizacao = criarAtualizacao("0.3.0")
        check.mockResolvedValue(atualizacao)
        await consultarAtualizacaoDesktop()
        await expect(instalarAtualizacaoDesktop("0.2.0")).rejects.toThrow("A atualização mudou")
        expect(atualizacao.downloadAndInstall).not.toHaveBeenCalled()
    })

    it("instala a versão confirmada e só então reinicia", async () => {
        const atualizacao = criarAtualizacao()
        check.mockResolvedValue(atualizacao)
        const { consultarAtualizacaoDesktop, instalarAtualizacaoDesktop } = await import("./atualizacao")
        await consultarAtualizacaoDesktop()
        await instalarAtualizacaoDesktop("0.2.0")
        expect(atualizacao.downloadAndInstall).toHaveBeenCalledOnce()
        expect(relaunch).toHaveBeenCalledOnce()
        expect(atualizacao.downloadAndInstall.mock.invocationCallOrder[0])
            .toBeLessThan(relaunch.mock.invocationCallOrder[0])
    })

    it("não reinicia após download ou assinatura inválida e permite tentar novamente", async () => {
        const atualizacao = criarAtualizacao()
        atualizacao.downloadAndInstall.mockRejectedValueOnce(new Error("Invalid signature"))
        check.mockResolvedValue(atualizacao)
        const { consultarAtualizacaoDesktop, instalarAtualizacaoDesktop } = await import("./atualizacao")
        await consultarAtualizacaoDesktop()
        await expect(instalarAtualizacaoDesktop("0.2.0")).rejects.toThrow("Invalid signature")
        expect(relaunch).not.toHaveBeenCalled()
        await instalarAtualizacaoDesktop("0.2.0")
        expect(relaunch).toHaveBeenCalledOnce()
    })

    it("tenta apenas reiniciar se a instalação terminou mas o reinício falhou", async () => {
        const atualizacao = criarAtualizacao()
        check.mockResolvedValue(atualizacao)
        relaunch.mockRejectedValueOnce(new Error("Restart failed"))
        const { consultarAtualizacaoDesktop, instalarAtualizacaoDesktop } = await import("./atualizacao")
        await consultarAtualizacaoDesktop()
        await expect(instalarAtualizacaoDesktop("0.2.0")).rejects.toThrow("Restart failed")
        await instalarAtualizacaoDesktop("0.2.0")
        expect(atualizacao.downloadAndInstall).toHaveBeenCalledOnce()
        expect(relaunch).toHaveBeenCalledTimes(2)
    })

    it("preserva a atualização em instalação quando uma consulta anterior termina", async () => {
        const atualizacao = criarAtualizacao()
        const proxima = criarAtualizacao("0.3.0")
        let concluirConsulta: (value: ReturnType<typeof criarAtualizacao>) => void = () => {}
        let concluirDownload: () => void = () => {}
        const consultaPendente = new Promise<ReturnType<typeof criarAtualizacao>>((resolve) => {
            concluirConsulta = resolve
        })
        const downloadPendente = new Promise<void>((resolve) => {
            concluirDownload = resolve
        })
        atualizacao.downloadAndInstall.mockReturnValue(downloadPendente)
        check.mockResolvedValueOnce(atualizacao).mockReturnValueOnce(consultaPendente)
        const { consultarAtualizacaoDesktop, instalarAtualizacaoDesktop } = await import("./atualizacao")
        await consultarAtualizacaoDesktop()
        const consulta = consultarAtualizacaoDesktop()
        await vi.waitFor(() => expect(check).toHaveBeenCalledTimes(2))
        const instalacao = instalarAtualizacaoDesktop("0.2.0")
        concluirConsulta(proxima)
        expect(await consulta).toBe(atualizacao)
        expect(atualizacao.close).not.toHaveBeenCalled()
        expect(proxima.close).toHaveBeenCalledOnce()
        await expect(instalarAtualizacaoDesktop("0.2.0")).rejects.toThrow("já está em andamento")
        concluirDownload()
        await instalacao
    })
})
