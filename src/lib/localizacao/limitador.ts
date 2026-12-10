/**
 * Limite de frequência simples, em memória (sem infraestrutura extra).
 * Vale por instância do servidor: é uma proteção contra abuso e contra
 * estourar a política do Nominatim, não uma garantia global.
 */
export class Limitador {
  private ultimos = new Map<string, number>();

  constructor(
    private intervaloMs: number,
    private agora: () => number = Date.now,
    private maxChaves = 5000,
  ) {}

  /** true = pode seguir (e registra o uso); false = espere. */
  permitir(chave: string): boolean {
    const t = this.agora();
    const ultimo = this.ultimos.get(chave);
    if (ultimo !== undefined && t - ultimo < this.intervaloMs) return false;
    if (this.ultimos.size >= this.maxChaves) this.ultimos.clear();
    this.ultimos.set(chave, t);
    return true;
  }

  /** Quanto falta (ms) para a chave poder seguir de novo. */
  espera(chave: string): number {
    const ultimo = this.ultimos.get(chave);
    return ultimo === undefined ? 0 : Math.max(0, this.intervaloMs - (this.agora() - ultimo));
  }
}
