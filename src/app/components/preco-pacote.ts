import { Component, computed, inject, input } from '@angular/core';
import type { Pacote } from '../models/pacote';
import { CalendarioPromocao, obterPromocaoAtiva } from '../services/promocao';

const moeda = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
});

@Component({
  selector: 'app-preco-pacote',
  standalone: true,
  template: `
    @if (promocao(); as oferta) {
      <del class="preco-original">{{ moeda.format(pacote().preco) }}</del>
      <strong class="preco-promocional">{{ moeda.format(oferta.preco) }}</strong>
      @if (exibirValidade()) {
        <span class="preco-validade">Até {{ oferta.ate.split('-').reverse().join('/') }}</span>
      }
    } @else {
      {{ moeda.format(pacote().preco) }}
    }
  `,
  styles: [`
    .preco-original {
      display: block;
      color: #5c6470;
      font-size: 0.875rem;
      font-weight: 400;
    }

    .preco-promocional {
      display: block;
      color: #b42318;
      font-size: 1.25em;
      font-weight: 800;
      line-height: 1.2;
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

  protected readonly moeda = moeda;
  private readonly calendario = inject(CalendarioPromocao);

  protected readonly promocao = computed(() =>
    obterPromocaoAtiva(this.pacote(), this.calendario.hoje()));
}