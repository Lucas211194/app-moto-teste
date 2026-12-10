"use client";

import { useState } from "react";
import {
  Button,
  Card,
  EmptyState,
  Input,
  Plate,
  Progress,
  Sheet,
  Skeleton,
  Stat,
  StatusTag,
  Textarea,
  useToast,
} from "@/components/ui";

/**
 * Vitrine dos componentes do sistema de design (só para desenvolvimento).
 * Acesse /ui-kit. Os dados abaixo são fictícios.
 */
export default function UiKitPage() {
  const [open, setOpen] = useState(false);
  const toast = useToast();

  return (
    <main className="mx-auto grid max-w-lg gap-8 px-5 py-8">
      <header>
        <p className="text-caption text-ink-muted">Sistema de design</p>
        <h1 className="text-display font-semibold">Minha Moto</h1>
      </header>

      <section className="grid gap-3">
        <h2 className="text-title font-semibold">Botões</h2>
        <div className="flex flex-wrap gap-2">
          <Button>Primário</Button>
          <Button variant="accent">Destaque</Button>
          <Button variant="secondary">Secundário</Button>
          <Button variant="ghost">Fantasma</Button>
          <Button variant="danger">Excluir</Button>
          <Button loading>Salvando</Button>
        </div>
        <Button size="lg" variant="accent" onClick={() => toast("Abastecimento salvo")}>
          Mostrar aviso
        </Button>
      </section>

      <section className="grid gap-3">
        <h2 className="text-title font-semibold">Cards e números</h2>
        <Card className="grid gap-4">
          <div className="flex items-end justify-between gap-4">
            <Plate value="ABC-1D23" />
            <div className="text-right">
              <p className="text-caption text-ink-muted">Hodômetro</p>
              <p className="tabular text-display font-semibold">
                22.480 <span className="text-body text-ink-muted">km</span>
              </p>
            </div>
          </div>
        </Card>
        <div className="grid grid-cols-2 gap-3">
          <Stat label="Média" value="34,7 km/l" detail="tanque a tanque" />
          <Stat label="Gasto no mês" value="R$ 120,90" detail="2 abastecimentos" />
        </div>
      </section>

      <section className="grid gap-3">
        <h2 className="text-title font-semibold">Status</h2>
        <Card className="grid gap-3">
          {(
            [
              ["danger", "Vencido", 1],
              ["warning", "Em breve", 0.92],
              ["success", "Em dia", 0.4],
              ["neutral", "Sem registro", 0],
            ] as const
          ).map(([tone, label, value]) => (
            <div key={tone} className="grid gap-1.5">
              <div className="flex items-center justify-between">
                <span className="text-body">Troca de óleo</span>
                <StatusTag tone={tone}>{label}</StatusTag>
              </div>
              <Progress value={value} tone={tone} label={`Troca de óleo: ${label}`} />
            </div>
          ))}
        </Card>
      </section>

      <section className="grid gap-3">
        <h2 className="text-title font-semibold">Formulário em painel</h2>
        <Button variant="secondary" onClick={() => setOpen(true)}>
          Abrir painel
        </Button>
        <Sheet open={open} onClose={() => setOpen(false)} title="Abasteci">
          <form
            className="grid gap-4"
            onSubmit={(e) => {
              e.preventDefault();
              setOpen(false);
              toast("Abastecimento salvo");
            }}
          >
            <div className="grid grid-cols-2 gap-3">
              <Input label="Litros" inputMode="decimal" suffix="l" />
              <Input label="Valor pago" inputMode="decimal" suffix="R$" />
            </div>
            <Input
              label="Km no hodômetro"
              inputMode="numeric"
              suffix="km"
              error="O km não pode ser menor que 22.480."
            />
            <Textarea label="Observações" hint="Opcional" />
            <Button type="submit" size="lg" variant="accent">
              Salvar
            </Button>
          </form>
        </Sheet>
      </section>

      <section className="grid gap-3">
        <h2 className="text-title font-semibold">Vazio e carregando</h2>
        <EmptyState
          title="Nenhum abastecimento ainda"
          description="Na próxima vez que encher o tanque, toque em Abasteci."
          action={<Button variant="accent">Abasteci</Button>}
        />
        <Skeleton className="h-20" />
      </section>
    </main>
  );
}
