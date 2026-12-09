export const REGIOES = [
  'Brasil',
  'América do Sul',
  'América do Norte',
  'América Central',
  'Europa',
  'Ásia',
  'África',
] as const;

export type Regiao = (typeof REGIOES)[number];

export interface Pacote {
  id: string;
  titulo: string;
  destino: string;
  regiao?: Regiao;
  descricao: string;
  imagem: string;
  preco: number;
  promocao?: { preco: number; ate: string } | null;
  duracao: number;
  hospedagem: string;
  transporte: string;
}

export type DadosPacote = Omit<Pacote, 'id'>;
