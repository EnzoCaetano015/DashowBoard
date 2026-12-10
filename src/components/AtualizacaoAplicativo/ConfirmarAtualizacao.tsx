import { Download } from "lucide-react"

import type { ConfirmarAtualizacaoProps } from "@/components/AtualizacaoAplicativo/AtualizacaoAplicativo.types"
import { Modal } from "@/components/Modal"
import { TemplateEstado } from "@/components/TemplateEstado"
import { Button } from "@/components/ui/button"
import { formatarDataHora } from "@/lib/utils/date"

export const ConfirmarAtualizacao = ({
    open,
    atualizacao,
    atualizando,
    erro,
    onClose,
    onConfirm,
}: ConfirmarAtualizacaoProps) => (
    <Modal.Content open={open} onClose={onClose} disableClose={atualizando}>
        <Modal.Header
            titulo="Atualização disponível"
            subTitulo={`A versão ${atualizacao.versao} do DashowBoard está disponível${
                atualizacao.dataLancamento
                    ? `, lançada em ${formatarDataHora(atualizacao.dataLancamento)}`
                    : ""
            }. Deseja atualizar para a última versão?`}
        />
        <Modal.Body className="space-y-4">
            {atualizacao.descricao && (
                <div className="max-h-60 overflow-y-auto whitespace-pre-wrap wrap-break-word rounded-xl border border-border bg-muted/40 p-4 text-sm text-muted-foreground">
                    {atualizacao.descricao}
                </div>
            )}
            {atualizando && (
                <TemplateEstado.Carregando
                    Icon={Download}
                    titulo="Atualizando aplicativo"
                    subtitulo="Aguarde. O aplicativo será reiniciado para concluir a instalação."
                    skeleton={{ quantidade: 1, orientacao: "vertical" }}
                />
            )}
            {erro && (
                <TemplateEstado.Erro titulo="Não foi possível atualizar" subtitulo={erro} />
            )}
        </Modal.Body>
        <Modal.Actions>
            <Button variant="outline" onClick={onClose} disabled={atualizando}>
                Fechar
            </Button>
            <Button onClick={onConfirm} disabled={atualizando}>
                <Download />
                {atualizando ? "Atualizando…" : "Atualizar"}
            </Button>
        </Modal.Actions>
    </Modal.Content>
)
