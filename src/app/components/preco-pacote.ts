import { Component, computed, inject, input } from '@angular/core';
import type { Pacote } from '../models/pacote';
import { CalendarioPromocao, obterPromocaoAtiva } from '../services/promocao';

const moeda = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
});

export function parcelasMaximas(preco: number): number {
  if (preco > 6000) return 10;
  if (preco > 4000) return 8;
  if (preco > 2000) return 5;
  return 3;
}

@Component({
  selector: 'app-preco-pacote',
  standalone: true,
  template: `
    @if (promocao(); as oferta) {
      @if (!somentePromocional()) {
        <del class="preco-original">{{ moeda.format(pacote().preco) }}</del>
      }
      <strong class="preco-promocional" [class.preco-inline]="somentePromocional()">{{ moeda.format(oferta.preco) }}</strong>
      @if (exibirValidade()) {
        <span class="preco-validade">Até {{ oferta.ate.split('-').reverse().join('/') }}</span>
      }
    } @else if (reservarEspaco()) {
      <del class="preco-original preco-reservado" aria-hidden="true">&nbsp;</del>
      <span class="preco-normal">{{ moeda.format(pacote().preco) }}</span>
    } @else {
      {{ moeda.format(pacote().preco) }}
    }
    @if (exibirParcelas()) {
      <span class="preco-parcelas">Em até <strong>{{ parcelas() }}x</strong></span>
    }
  `,
  styles: [`
    .preco-original {
      display: block;
      color: #5c6470;
      font-size: 0.875rem;
      font-weight: 400;
    }

    .preco-reservado {
      visibility: hidden;
    }

    .preco-normal {
      display: block;
      font-size: 1.25em;
      line-height: 1.2;
    }

    .preco-promocional {
      display: block;
      color: #b42318;
      font-size: 1.25em;
      font-weight: 800;
      line-height: 1.2;
    }

    .preco-promocional.preco-inline {
      display: inline;
      font-size: 1em;
    }

    .preco-parcelas {
      display: block;
      color: #5c6470;
      font-size: 0.875rem;
    }

    .preco-parcelas strong {
      color: #1f2937;
    }
    .preco-validade {
      display: block;
      color: #5c6470;
      font-size: 0.875rem;
    }
  `],
})
export class PrecoPacoteComponent {
  readonly pacote = input.required<Pacote>();
  readonly exibirValidade = input(false);
  readonly somentePromocional = input(false);
  readonly exibirParcelas = input(false);
  readonly reservarEspaco = input(false);

  protected readonly moeda = moeda;
  private readonly calendario = inject(CalendarioPromocao);

  protected readonly promocao = computed(() =>
    obterPromocaoAtiva(this.pacote(), this.calendario.hoje()));

  protected readonly parcelas = computed(() =>
    parcelasMaximas(this.promocao()?.preco ?? this.pacote().preco));
}