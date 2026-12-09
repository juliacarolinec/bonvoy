import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { Pacote, REGIOES } from '../../models/pacote';
import { PacoteService } from '../../services/pacote.service';
import { SessaoEquipeService } from '../../services/sessao-equipe';
import { PrecoPacoteComponent } from '../../components/preco-pacote';
import { CalendarioPromocao, precoVigente } from '../../services/promocao';
import { SeloPromocaoComponent } from '../../components/selo-promocao';

type PontaPreco = 'minimo' | 'maximo';

@Component({
    selector: 'app-lista-pacotes',
    standalone: true,
    imports: [RouterLink, PrecoPacoteComponent, SeloPromocaoComponent],
    templateUrl: './lista-pacotes.html',
    styleUrl: './lista-pacotes.css',
})
export class ListaPacotesComponent implements OnInit {
    readonly pacotes = signal<Pacote[]>([]);
    readonly carregando = signal(true);
    readonly erro = signal('');

    protected readonly sessaoEquipe = inject(SessaoEquipeService);
    protected readonly mensagemSucesso = inject(Router).currentNavigation()?.extras.info;
    protected readonly regioes = REGIOES;
    protected regiaoSelecionada = '';

    private readonly calendario = inject(CalendarioPromocao);

    termoBusca = '';

    readonly formatoPreco = new Intl.NumberFormat('pt-BR', {
        style: 'currency',
        currency: 'BRL',
    });

    private readonly formatoNumero = new Intl.NumberFormat('pt-BR', {
        maximumFractionDigits: 2,
    });

    private minimoEscolhido: number | null = null;
    private maximoEscolhido: number | null = null;

    private readonly precosEmEdicao: Record<PontaPreco, string | null> = {
        minimo: null,
        maximo: null,
    };

    protected readonly limitesPreco = computed(() => {
        const hoje = this.calendario.hoje();
        const precos = this.pacotes().map((pacote) => precoVigente(pacote, hoje));
        return precos.length
            ? { minimo: Math.min(...precos), maximo: Math.max(...precos) }
            : { minimo: 0, maximo: 0 };
    });

    constructor(private pacoteService: PacoteService) { }

    get pacotesFiltrados(): Pacote[] {
        const destino = this.termoBusca.trim().toLowerCase();
        const minimo = this.precoMinimo;
        const maximo = this.precoMaximo;
        const hoje = this.calendario.hoje();

        return this.pacotes().filter((pacote) => {
            const preco = precoVigente(pacote, hoje);

            return pacote.destino.toLowerCase().includes(destino) &&
                (
                    !this.regiaoSelecionada ||
                    pacote.regiao === this.regiaoSelecionada ||
                    (this.regiaoSelecionada === 'América do Sul' && pacote.regiao === 'Brasil')
                ) &&
                preco >= minimo &&
                preco <= maximo;
        });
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

    protected ajustarPreco(campo: HTMLInputElement, ponta: PontaPreco): void {
        if (ponta === 'minimo') {
            this.minimoEscolhido = Math.min(campo.valueAsNumber, this.precoMaximo);
            campo.valueAsNumber = this.minimoEscolhido;
        } else {
            this.maximoEscolhido = Math.max(campo.valueAsNumber, this.precoMinimo);
            campo.valueAsNumber = this.maximoEscolhido;
        }

        this.precosEmEdicao[ponta] = null;
    }

    protected textoPreco(ponta: PontaPreco): string {
        const valor = ponta === 'minimo' ? this.precoMinimo : this.precoMaximo;
        return this.precosEmEdicao[ponta] ?? this.formatoNumero.format(valor);
    }

    protected formatarPrecoDigitado(campo: HTMLInputElement, ponta: PontaPreco): void {
        const original = campo.value;
        const posicaoOriginal = campo.selectionStart ?? original.length;
        const caracteresAntes = original.slice(0, posicaoOriginal)
            .replace(/[^\d,]/g, '').length;

        const [inteiro, decimal] = original.split(',');
        const digitos = inteiro.replace(/\D/g, '');
        const comMilhar = digitos.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
        const centavos = decimal === undefined
            ? ''
            : ',' + decimal.replace(/\D/g, '').slice(0, 2);
        const formatado = comMilhar + centavos;

        this.precosEmEdicao[ponta] = formatado;
        if (formatado === original) return;

        campo.value = formatado;

        let posicao = 0;
        let caracteres = 0;
        while (posicao < formatado.length && caracteres < caracteresAntes) {
            if (formatado[posicao] !== '.') caracteres++;
            posicao++;
        }

        campo.setSelectionRange(posicao, posicao);
    }

    protected aplicarPrecoDigitado(campo: HTMLInputElement, ponta: PontaPreco): void {
        const digitado = this.precosEmEdicao[ponta];
        if (digitado === null) return;

        const texto = digitado.replace(/\./g, '').replace(',', '.');
        const valor = texto ? Number(texto) : NaN;

        if (ponta === 'minimo') {
            this.minimoEscolhido = Number.isFinite(valor)
                ? this.limitarPreco(Math.min(this.precoMaximo, valor))
                : null;
        } else {
            this.maximoEscolhido = Number.isFinite(valor)
                ? this.limitarPreco(Math.max(this.precoMinimo, valor))
                : null;
        }

        this.precosEmEdicao[ponta] = null;
        campo.value = this.textoPreco(ponta);
    }

    protected percentualPreco(valor: number, seIgual = 0): number {
        const { minimo, maximo } = this.limitesPreco();
        return maximo === minimo ? seIgual : (valor - minimo) * 100 / (maximo - minimo);
    }
}