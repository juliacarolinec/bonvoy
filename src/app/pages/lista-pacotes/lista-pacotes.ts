import { Component, inject, OnInit, signal, computed } from '@angular/core';
import { RouterLink, Router } from '@angular/router';
import { Pacote, CONTINENTES } from '../../models/pacote';
import { PacoteService } from '../../services/pacote.service';
import { SessaoEquipeService } from '../../services/sessao-equipe';

@Component({
    selector: 'app-lista-pacotes',
    standalone: true,
    imports: [RouterLink],
    templateUrl: './lista-pacotes.html',
    styleUrl: './lista-pacotes.css',
})
export class ListaPacotesComponent implements OnInit {
    readonly pacotes = signal<Pacote[]>([]);
    readonly carregando = signal(true);
    readonly erro = signal('');
    protected readonly sessaoEquipe = inject(SessaoEquipeService);
    protected readonly mensagemSucesso = inject(Router).currentNavigation()?.extras.info;
    protected readonly continentes = CONTINENTES;
    protected continenteSelecionado = '';

    termoBusca = '';

    readonly formatoPreco = new Intl.NumberFormat('pt-BR', {
        style: 'currency',
        currency: 'BRL',
    });

    private minimoEscolhido: number | null = null;
    private maximoEscolhido: number | null = null;

    protected readonly limitesPreco = computed(() => {
        const precos = this.pacotes().map((pacote) => pacote.preco);

        return precos.length
            ? { minimo: Math.min(...precos), maximo: Math.max(...precos) }
            : { minimo: 0, maximo: 0 };
    });

    constructor(private pacoteService: PacoteService) { }

    get pacotesFiltrados(): Pacote[] {
        const destino = this.termoBusca.trim().toLowerCase();
        const minimo = this.precoMinimo;
        const maximo = this.precoMaximo;

        return this.pacotes().filter((pacote) =>
            pacote.destino.toLowerCase().includes(destino) &&
            (!this.continenteSelecionado || pacote.continente === this.continenteSelecionado) &&
            pacote.preco >= minimo &&
            pacote.preco <= maximo
        );
    }

    ngOnInit(): void {
        this.pacoteService.listar().subscribe({
            next: (dados) => {
                this.pacotes.set(dados);
                this.carregando.set(false);
            },
            error: () => {
                this.erro.set('Não foi possível carregar os pacotes.');
                this.carregando.set(false);
            }
        });
    }

    buscar(evento: Event): void {
        const campo = evento.target as HTMLInputElement;
        this.termoBusca = campo.value;
    }

    excluir(pacote: Pacote): void {
        if (!this.sessaoEquipe.ehEquipe()) return;
        const confirmou = window.confirm(
            `Deseja excluir o pacote "${pacote.titulo}"?`
        );

        if (!confirmou) {
            return;
        }

        this.erro.set('');

        this.pacoteService.excluir(pacote.id).subscribe({
            next: () => {
                this.pacotes.update((itens) =>
                    itens.filter((item) => item.id !== pacote.id));
            },
            error: () => {
                this.erro.set('Não foi possível excluir o pacote.');
            }
        });
    }

    voltarAoTopo(): void {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    protected get precoMinimo(): number {
        return this.limitarPreco(this.minimoEscolhido ?? this.limitesPreco().minimo);
    }

    protected get precoMaximo(): number {
        return this.limitarPreco(this.maximoEscolhido ?? this.limitesPreco().maximo);
    }

    private limitarPreco(valor: number): number {
        const { minimo, maximo } = this.limitesPreco();
        return Math.min(maximo, Math.max(minimo, valor));
    }

    protected ajustarPreco(campo: HTMLInputElement, ponta: 'minimo' | 'maximo'): void {
        if (ponta === 'minimo') {
            this.minimoEscolhido = Math.min(campo.valueAsNumber, this.precoMaximo);
            campo.valueAsNumber = this.minimoEscolhido;
        } else {
            this.maximoEscolhido = Math.max(campo.valueAsNumber, this.precoMinimo);
            campo.valueAsNumber = this.maximoEscolhido;
        }
    }

    protected percentualPreco(valor: number, seIgual = 0): number {
        const { minimo, maximo } = this.limitesPreco();
        return maximo === minimo ? seIgual : (valor - minimo) * 100 / (maximo - minimo);
    }
}
