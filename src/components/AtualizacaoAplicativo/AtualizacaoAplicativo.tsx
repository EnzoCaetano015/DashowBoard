import { Download } from "lucide-react"

import { useAtualizacaoAplicativo } from "@/components/AtualizacaoAplicativo/AtualizacaoAplicativo.hook"
import { ConfirmarAtualizacao } from "@/components/AtualizacaoAplicativo/ConfirmarAtualizacao"
import { IconAction } from "@/components/IconAction/IconAction"
import { Modal } from "@/components/Modal"
import { TemplateEstado } from "@/components/TemplateEstado"
import { Button } from "@/components/ui/button"

export const AtualizacaoAplicativo = () => {
    const {
        desktop,
        open,
        atualizacao,
        consultando,
        instalando,
        erroConsulta,
        erroInstalacao,
        abrir,
        fechar,
        confirmar,
        consultar,
    } = useAtualizacaoAplicativo()

    return (
        <>
            <IconAction
                label={atualizacao ? `Atualização disponível: ${atualizacao.versao}` : "Verificar atualizações"}
                variant={atualizacao ? "outline" : "ghost"}
                size="icon"
                className={atualizacao ? "relative text-primary" : "text-muted-foreground"}
                onClick={abrir}
                aria-haspopup="dialog"
            >
                <Download />
                {atualizacao && <span className="absolute right-0 top-0 size-2 rounded-full bg-primary" />}
            </IconAction>
            {atualizacao ? (
                <ConfirmarAtualizacao
                    open={open}
                    atualizacao={atualizacao}
                    atualizando={instalando}
                    erro={erroInstalacao}
                    onClose={fechar}
                    onConfirm={() => void confirmar()}
                />
            ) : (
                <Modal.Content open={open} onClose={fechar}>
                    <Modal.Header
                        titulo="Atualizações do DashowBoard"
                        subTitulo="Consulte a última versão disponível do aplicativo."
                    />
                    <Modal.Body>
                        {!desktop ? (
                            <p className="text-sm text-muted-foreground">
                                As atualizações estão disponíveis no aplicativo desktop.
                            </p>
                        ) : consultando ? (
                            <TemplateEstado.Carregando
                                titulo="Verificando atualizações"
                                skeleton={{ quantidade: 1, orientacao: "vertical" }}
                            />
                        ) : erroConsulta ? (
                            <TemplateEstado.Erro
                                titulo="Falha ao verificar atualizações"
                                subtitulo={erroConsulta}
                                acao={<Button onClick={consultar}>Tentar novamente</Button>}
                            />
                        ) : (
                            <p className="text-sm text-muted-foreground">
                                Você já está usando a última versão disponível.
                            </p>
                        )}
                    </Modal.Body>
                    <Modal.Actions>
                        <Button variant="outline" onClick={fechar}>
                            Fechar
                        </Button>
                    </Modal.Actions>
                </Modal.Content>
            )}
        </>
    )
}
