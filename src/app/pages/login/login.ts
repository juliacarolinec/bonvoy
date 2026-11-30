
import { Component, inject, OnInit, OnDestroy } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { UsuarioService } from '../../services/usuario';
import { SessaoEquipeService } from '../../services/sessao-equipe';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule, RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class LoginComponent implements OnInit, OnDestroy {
  email = '';
  senha = '';
  mensagem = '';
  carregando = false;

  imagens = [
    { src: '/login-praia.png', alt: 'Praia com mar azul' },
    { src: '/login-neve.jpg', alt: 'Conhecendo a neve' },
    { src: '/login-montanhas.jpg', alt: 'Viagem inesquecível nas montanhas' },
    { src: '/login-amigos.jpg', alt: 'Aquela viagem especial com os amigos'},
    { src: '/login-casal.jpg', alt: 'A melhor vista com o seu amor'}
  ];

  private usuarioService = inject(UsuarioService);
  private router = inject(Router);
  private readonly sessaoEquipe = inject(SessaoEquipeService);
  private intervaloId: ReturnType<typeof setInterval> | null = null;
  indiceAtual = 0;

  ngOnInit(): void {
    this.iniciarCarrossel();
  }

  ngOnDestroy(): void {
    this.pararCarrossel();
  }

  iniciarCarrossel(): void {
    this.pararCarrossel();
    this.intervaloId = setInterval(() => {
      this.proximaImagem();
    }, 4000);
  }

  pararCarrossel(): void {
    if (this.intervaloId) {
      clearInterval(this.intervaloId);
      this.intervaloId = null;
    }
  }

  proximaImagem(): void {
    this.indiceAtual = (this.indiceAtual + 1) % this.imagens.length;
  }

  imagemAnterior(): void {
    this.indiceAtual =
      (this.indiceAtual - 1 + this.imagens.length) % this.imagens.length;
  }

  selecionarImagem(indice: number): void {
    this.indiceAtual = indice;
    this.iniciarCarrossel(); // Reinicia o tempo ao clicar manualmente
  }
  
  entrar() {
    this.mensagem = '';

    if (!this.email.trim() || !this.senha) {
      this.mensagem = 'Preencha o e-mail e a senha.';
      return;
    }

    const emailValido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailValido.test(this.email.trim())) {
      this.mensagem = 'Digite um e-mail válido.';
      return;
    }

    this.carregando = true;

    this.usuarioService.listar().subscribe({
      next: (usuarios) => {
        const usuario = usuarios.find(
          u => u.email.trim().toLowerCase() === this.email.trim().toLowerCase() &&
            u.senha === this.senha
        );

        this.carregando = false;

        if (usuario) {
          this.sessaoEquipe.iniciar(usuario);
          this.router.navigate(['/pacotes']);
        } else {
          this.mensagem = 'E-mail ou senha incorretos.';
        }
      },
      error: () => {
        this.carregando = false;
        this.mensagem = 'Erro ao conectar com o servidor.';
      }
    });
  }
}
