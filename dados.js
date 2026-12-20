// DADOS DO MAPA TEMPORAL. Para incluir um marco, acrescente uma linha em EVENTOS.
//   faixa: id de uma das FAIXAS          nome: texto do marco
//   de / ate: ano (negativo = a.C.); sem "ate", vira um ponto em vez de barra
//   data: texto da data (opcional; sem ele, o mapa escreve os anos)
//   cert: 'aprox' | 'calc' | 'simb' (sem isso = data firme)
//   (na FAIXA, escada: true espalha as barras curtas em várias linhas, bom para genealogias)
//   ref: referência   nota: explicação   cor: cor própria   p: prioridade do rótulo (padrão 1)

const CRIACAO = -3959, HOJE = 2026;
// Posição de DESENHO do ~6000 (Criação + 6000). Não é uma data: o mapa nunca escreve este ano.
const VOLTA = 2042, T = VOLTA - 7, ARREB = T - 0.5, MIL = VOLTA + 1000, FIM = MIL + 200;
const FOLGA = 50;
const NOTA_6000 = 'O “~6000” é aproximado e não marca uma data. A folga de cerca de 50 anos não é uma conta: vem da análise dos outros marcos. O dia e a hora ninguém sabe (Mt 24:36), mas Jesus mandou reconhecer os sinais, como se reconhece pela figueira que o verão está próximo (Mt 24:32-33).';

// dentro: id da faixa-mãe. A subfaixa não tem bloco próprio: seus marcos aparecem nas linhas de baixo
//         da faixa-mãe quando o zoom passa de `zoom` vezes a vista inteira.
// oculta: a faixa começa desligada (o leitor liga em Configurações).
// Grupos que não entram na linha do tempo principal: abrem só em linha própria (curiosidades à parte).
const APARTE = ['Tempo de vida', 'Atuação e reinado', 'Texto bíblico'];
const FAIXAS = [
  { id: 'eras',     nome: 'Eras',                              grupo: 'Eixo bíblico',         linhas: 1, cor: '#494d43' },
  { id: 'semana',   nome: 'Semana profética (2 Pe 3:8)',       grupo: 'Eixo bíblico',         linhas: 1, cor: '#8a6a4c' },
  { id: 'marcos',   nome: 'Marcos bíblicos',                   grupo: 'Eixo bíblico',         linhas: 3, cor: '#254d8a', escada: true },
  { id: 'reinos',   nome: 'Reinos de Daniel',                  grupo: 'Reinos de Daniel',     linhas: 2, cor: '#40454f' },
  { id: 'divisoes', nome: 'Divisões dos reinos',               grupo: 'Reinos de Daniel',     linhas: 3, cor: '#5b6270', escada: true, dentro: 'reinos', zoom: 2.5 },
  { id: 'mdaniel',  nome: 'Marcos dos reinos',                 grupo: 'Reinos de Daniel',     linhas: 3, cor: '#86441f', dentro: 'reinos', zoom: 3 },
  { id: 'igrejas',  nome: 'As sete eras da Igreja (Ap 2–3)',   grupo: 'Eras da Igreja',       linhas: 1, cor: '#8a5a10' },
  { id: 'migrejas', nome: 'O que abre cada era',               grupo: 'Eras da Igreja',       linhas: 2, cor: '#8a5a10', dentro: 'igrejas', zoom: 2 },
  { id: 'israel',   nome: 'Israel e Jerusalém',                grupo: 'Israel e Jerusalém',   linhas: 8, cor: '#307060', oculta: true, escada: true },
  { id: 'trib',     nome: 'A tribulação e o que vem depois',   grupo: 'Tribulação e Milênio', linhas: 8, cor: '#9c1325' },
  { id: 'genea',    nome: 'Tempo de vida',                     grupo: 'Tempo de vida',        linhas: 16, cor: '#6b5a3a', oculta: true, junta: true },   // junta: as subfaixas dividem as fileiras da mãe
  { id: 'cargos',   nome: 'Atuação e reinado',                 grupo: 'Atuação e reinado',    linhas: 10, cor: '#5e6b2e', oculta: true, junta: true },   // só os que tiveram um cargo por um tempo
  { id: 'juizes',   nome: 'Josué e os juízes',                 grupo: 'Atuação e reinado', linhas: 4, cor: '#5e6b2e', escada: true, dentro: 'cargos', zoom: 4 },
  { id: 'reisjuda', nome: 'Reis: reino unido e Judá',          grupo: 'Atuação e reinado', linhas: 4, cor: '#7a5a1e', escada: true, dentro: 'cargos', zoom: 4 },
  { id: 'reisisr',  nome: 'Reis de Israel (norte)',            grupo: 'Atuação e reinado', linhas: 4, cor: '#6e9fc0', escada: true, dentro: 'cargos', zoom: 4 },
  { id: 'sacerdotes', nome: 'Sumos sacerdotes',                grupo: 'Atuação e reinado', linhas: 4, cor: '#4a6a8a', escada: true, dentro: 'cargos', zoom: 4 },
  { id: 'profetas', nome: 'Profetas',                          grupo: 'Atuação e reinado', linhas: 4, cor: '#7a2048', escada: true, dentro: 'cargos', zoom: 4 },
  // Apóstolos ficam em Tempo de vida, junto dos Pais da Igreja, que vêm logo depois deles (pedido do autor, 12/12/2026).
  { id: 'apostolos', nome: 'Apóstolos e a igreja do século I', grupo: 'Tempo de vida',      linhas: 10, cor: '#7b2335', escada: true, dentro: 'genea', zoom: 4 },
  { id: 'pais',     nome: 'Pais da Igreja e Idade Média',      grupo: 'Tempo de vida',      linhas: 9, cor: '#23395d', escada: true, dentro: 'genea', zoom: 4 },
  { id: 'reformadores', nome: 'Reforma, puritanos e avivamentos', grupo: 'Tempo de vida',   linhas: 8, cor: '#e07b22', escada: true, dentro: 'genea', zoom: 4 },   // pedido do autor, 12/12/2026
  { id: 'escrita',  nome: 'Escrita dos livros da Bíblia',      grupo: 'Texto bíblico',        linhas: 12, cor: '#8a3b12', oculta: true, junta: true },
  { id: 'autog',    nome: 'Texto bíblico: raiz comum',         grupo: 'Texto bíblico',        linhas: 1, cor: '#1c1e1a', oculta: true, dentro: 'escrita', zoom: 1 },
  { id: 'latina',   nome: 'Texto latino · ocidental',          grupo: 'Texto bíblico',        linhas: 2, cor: '#2f7d52', escada: true, oculta: true, dentro: 'escrita', zoom: 1 },
  { id: 'bizant',   nome: 'Texto bizantino → Textus Receptus', grupo: 'Texto bíblico',        linhas: 4, cor: '#9a6114', escada: true, oculta: true, dentro: 'escrita', zoom: 1 },
  { id: 'alex',     nome: 'Texto alexandrino → texto crítico', grupo: 'Texto bíblico',        linhas: 5, cor: '#254d8a', escada: true, oculta: true, dentro: 'escrita', zoom: 1 },
];

const CORES = { babilonia: '#d3a21f', persia: '#b7c1cc', grecia: '#a35a2e', roma: '#f1f1ee', isla: '#40454f', fim: '#8f6f5c', reino: '#6e3894' };

const EVENTOS = [
  // ---------- Eras ----------
  { faixa: 'eras', nome: 'Pré-Israel', de: CRIACAO, ate: -1951, data: '~2000 anos', cert: 'calc', ref: 'Gn 1-11', cor: '#307060', nota: 'Da Criação a Abraão: cerca de 2000 anos.' },
  { faixa: 'eras', nome: 'Lei e Profetas', de: -1951, ate: 33, data: '~2000 anos', cert: 'calc', ref: 'Gn 12 a Ml', cor: '#254d8a', nota: 'De Abraão à cruz: cerca de 2000 anos.' },
  { faixa: 'eras', nome: 'Era da Igreja', de: 33, ate: ARREB, data: '~2000 anos', cert: 'simb', ref: 'At 2', cor: '#b87a1c', nota: 'Do Pentecostes ao arrebatamento.' },
  { faixa: 'eras', nome: 'Tribulação', de: T, ate: VOLTA, data: '7 anos', cert: 'simb', ref: 'Dn 9:27', cor: '#9c1325', nota: 'Os sete anos do acordo de Dn 9:27, contados a partir dele. Dividem-se em princípio das dores e Grande Tribulação.' },
  { faixa: 'eras', nome: 'Milênio', de: VOLTA, ate: MIL, data: '1000 anos', cert: 'simb', ref: 'Ap 20:1-6', cor: '#6e3894', nota: 'O reino de mil anos de Cristo, depois da Sua volta. Satanás fica preso no abismo durante esse tempo (Ap 20:2-3).' },
  { faixa: 'eras', nome: 'Após o Milênio', de: MIL, ate: FIM, data: 'sem fim', cert: 'simb', ref: 'Ap 20-22', cor: '#966406', nota: 'A soltura de Satanás, o grande trono branco e o novo céu e a nova terra.' },

  // ---------- Semana profética ----------
  { faixa: 'semana', nome: '1º dia', de: CRIACAO, ate: CRIACAO + 1000, data: 'domínio do homem', cert: 'simb', ref: '2 Pe 3:8', nota: 'Os seis primeiros “dias” de mil anos são o domínio do homem; o sétimo é o descanso que pertence ao Senhor. A Epístola de Barnabé já lia assim.' },
  { faixa: 'semana', nome: '2º dia', de: CRIACAO + 1000, ate: CRIACAO + 2000, data: 'domínio do homem', cert: 'simb', ref: '2 Pe 3:8', nota: 'Os seis primeiros “dias” de mil anos são o domínio do homem; o sétimo é o descanso que pertence ao Senhor. A Epístola de Barnabé já lia assim.' },
  { faixa: 'semana', nome: '3º dia', de: CRIACAO + 2000, ate: CRIACAO + 3000, data: 'domínio do homem', cert: 'simb', ref: '2 Pe 3:8', nota: 'Os seis primeiros “dias” de mil anos são o domínio do homem; o sétimo é o descanso que pertence ao Senhor. A Epístola de Barnabé já lia assim.' },
  { faixa: 'semana', nome: '4º dia', de: CRIACAO + 3000, ate: CRIACAO + 4000, data: 'domínio do homem', cert: 'simb', ref: '2 Pe 3:8', nota: 'Os seis primeiros “dias” de mil anos são o domínio do homem; o sétimo é o descanso que pertence ao Senhor. A Epístola de Barnabé já lia assim.' },
  { faixa: 'semana', nome: '5º dia', de: CRIACAO + 4000, ate: CRIACAO + 5000, data: 'domínio do homem', cert: 'simb', ref: '2 Pe 3:8', nota: 'Os seis primeiros “dias” de mil anos são o domínio do homem; o sétimo é o descanso que pertence ao Senhor. A Epístola de Barnabé já lia assim.' },
  { faixa: 'semana', nome: '6º dia', de: CRIACAO + 5000, ate: ARREB, data: 'domínio do homem', cert: 'simb', ref: '2 Pe 3:8', nota: NOTA_6000 },
  { faixa: 'semana', nome: '7º dia', de: ARREB, ate: MIL, data: 'Dia do Senhor', cert: 'simb', ref: '2 Pe 3:8; Gn 2:2', cor: '#966406', nota: 'O Dia do Senhor vai do arrebatamento ao fim do Milênio. ' + NOTA_6000 },

  // ---------- Marcos bíblicos ----------
  { faixa: 'marcos', nome: 'Criação', de: CRIACAO, cert: 'calc', ref: 'Gn 1-2', nota: 'Sete dias · Éden. Data calculada pelas idades do texto massorético.', p: 5, cor: '#307060' },
  { faixa: 'marcos', nome: 'Dilúvio', de: -2303, cert: 'calc', ref: 'Gn 7', nota: 'Ano 1656 da Criação.', p: 4, cor: '#307060' },
  { faixa: 'marcos', nome: 'Abraão', de: -1951, ate: -1776, cert: 'calc', ref: 'Gn 12; 25:7', nota: 'Início do povo de Israel. Nasce por volta do ano 2000 da Criação.', p: 5 },
  { faixa: 'marcos', nome: 'Moisés', de: -1526, ate: -1406, cert: 'calc', ref: 'Êx 2; Dt 34:7', p: 4, nota: 'Para o autor, uma das duas testemunhas de Ap 11, ao lado de Elias.' },
  { faixa: 'marcos', nome: 'Davi', de: -1010, ate: -970, cert: 'aprox', ref: '2 Sm 5:4', nota: 'Tempo de reinado.', p: 4 },
  { faixa: 'marcos', nome: 'Elias', de: -870, ate: -850, cert: 'aprox', ref: '1 Rs 17 a 2 Rs 2', nota: 'Tempo de ministério. Para o autor, uma das duas testemunhas de Ap 11, ao lado de Moisés.', p: 3 },
  { faixa: 'marcos', nome: 'Encarnação de Jesus', de: -5, cert: 'aprox', ref: 'Lc 2', p: 3, cor: '#b87a1c' },
  { faixa: 'marcos', nome: 'Cruz e ressurreição', de: 33, cert: 'aprox', ref: 'Mt 27-28', nota: 'Por volta do ano 4000 da Criação.', p: 5, cor: '#b87a1c' },
  { faixa: 'marcos', nome: 'Volta de Jesus', de: VOLTA, data: '~6000', cert: 'simb', ref: 'Ap 19:11', nota: NOTA_6000, p: 6, cor: '#6e3894' },
  { faixa: 'marcos', nome: 'Fim do Milênio', de: MIL, data: '~7000', cert: 'simb', ref: 'Ap 20:7', p: 3, cor: '#6e3894' },
  { faixa: 'marcos', nome: 'Eternidade', de: MIL + 170, data: 'sem fim', cert: 'simb', ref: 'Ap 21-22', p: 4, cor: '#966406' },

  // ---------- Israel e Jerusalém ----------
  // datas pela cronologia do mapa: Abraão nasce em 1951 a.C.; 430 anos da promessa (Abraão com 75) à Lei (Gl 3:17; Êx 12:40);
  // Êxodo em 1446 (1 Rs 6:1, templo em 967); Jacó tem 130 anos ao entrar no Egito (Gn 47:9)
  { faixa: 'israel', nome: 'Saída de Ur', de: -1880, cert: 'aprox', ref: 'Gn 11:31; At 7:2-4', nota: 'Terá sai de Ur dos caldeus com Abraão e vai até Harã.' },
  { faixa: 'israel', nome: 'Chamado de Abraão: saída de Harã', de: -1876, cert: 'calc', ref: 'Gn 12:1-4', nota: 'Abraão com 75 anos. Começam os 430 anos até a Lei (Gl 3:17).', p: 4 },
  { faixa: 'israel', nome: 'Nascimento de Ismael', de: -1865, cert: 'calc', ref: 'Gn 16:16', nota: 'Abraão com 86 anos.' },
  { faixa: 'israel', nome: 'Nascimento de Isaque', de: -1851, cert: 'calc', ref: 'Gn 21:5', nota: 'Abraão com 100 anos.', p: 3 },
  { faixa: 'israel', nome: 'Nascimento de Jacó', de: -1791, cert: 'calc', ref: 'Gn 25:26', nota: 'Isaque com 60 anos.', p: 3 },
  { faixa: 'israel', nome: 'Os 12 filhos de Jacó', de: -1706, ate: -1688, cert: 'aprox', ref: 'Gn 29:20–30:25; 31:41; 35:16-18', nota: 'Onze nascem em Harã, nos sete anos depois do casamento de Jacó com Lia; José, o último deles, por volta de 1700 a.C., quando Jacó tinha 91 anos. Benjamim nasce depois, perto de Belém. As datas de cada um estão em Tempo de vida.', p: 2 },
  { faixa: 'israel', nome: 'José vendido para o Egito', de: -1683, cert: 'calc', ref: 'Gn 37:2, 28', nota: 'José com 17 anos.' },
  { faixa: 'israel', nome: 'Jacó desce ao Egito', de: -1661, cert: 'calc', ref: 'Gn 46; 47:9', nota: 'Jacó com 130 anos; 215 anos antes do Êxodo.', p: 3 },
  { faixa: 'israel', nome: 'Escravidão no Egito', de: -1565, ate: -1446, cert: 'aprox', ref: 'Êx 1:6-14; 6:16', nota: 'Começa depois que José, todos os irmãos dele e toda aquela geração morrem (Êx 1:6-8). José morre por volta de 1590 a.C., e Levi, que viveu 137 anos (Êx 6:16), por volta de 1568: por isso a barra começa logo depois disso. A Bíblia não dá o ano do novo rei; Rashi (sobre Êx 6:16) diz que, enquanto um dos filhos de Jacó vivia, não houve escravidão, e que Levi foi o último a morrer. Data estimada.', p: 3 },
  { faixa: 'israel', nome: 'Êxodo: saída do Egito', de: -1446, cert: 'calc', ref: 'Êx 12; 1 Rs 6:1', nota: '480 anos antes do templo de Salomão.', p: 5 },
  { faixa: 'israel', nome: 'Lei no Sinai', de: -1446, cert: 'calc', ref: 'Êx 19-20; Gl 3:17', nota: 'No terceiro mês depois da saída; 430 anos depois da promessa a Abraão.', p: 4 },
  { faixa: 'israel', nome: '40 anos no deserto', de: -1446, ate: -1406, cert: 'calc', ref: 'Nm 14:33-34; Dt 2:7', p: 3 },
  { faixa: 'israel', nome: 'Tabernáculo erguido', de: -1445, cert: 'calc', ref: 'Êx 40:17', nota: 'No primeiro dia do segundo ano.', p: 2 },
  { faixa: 'israel', nome: 'Josué e a conquista de Canaã', de: -1406, ate: -1399, cert: 'calc', ref: 'Js 3-4; 14:7-10', nota: 'Entrada pelo Jordão; Calebe conta 45 anos desde a espionagem.', p: 4 },
  { faixa: 'israel', nome: 'Tempo dos juízes', de: -1380, ate: -1050, cert: 'aprox', ref: 'Jz 2:16; At 13:20', nota: 'De Otniel até Samuel.', p: 3 },
  { faixa: 'israel', nome: 'Reino unido: Saul, Davi e Salomão', de: -1050, ate: -931, cert: 'aprox', ref: '1 Sm 10 a 1 Rs 11', p: 4 },
  { faixa: 'israel', nome: 'Templo de Salomão construído', de: -967, ate: -960, cert: 'calc', ref: '1 Rs 6:1, 37-38', nota: 'Sete anos de obra.', p: 4 },
  { faixa: 'israel', nome: 'Divisão do reino', de: -931, cert: 'calc', ref: '1 Rs 12', nota: 'Israel ao norte, Judá ao sul.', p: 4 },
  { faixa: 'israel', nome: 'Reinos divididos: Israel e Judá', de: -931, ate: -586, cert: 'calc', ref: '1 Rs 12 a 2 Rs 25', p: 2 },
  { faixa: 'israel', nome: 'Exílio na Babilônia', de: -605, ate: -536, cert: 'calc', ref: 'Dn 1:1; Jr 29:10; Ed 1', nota: 'Setenta anos, da primeira deportação ao retorno.', p: 3 },
  { faixa: 'israel', nome: 'Decreto de Ciro e retorno', de: -538, cert: 'aprox', ref: 'Ed 1:1-4', p: 3 },
  { faixa: 'israel', nome: 'Segundo templo reconstruído', de: -520, ate: -516, cert: 'calc', ref: 'Ag 1; Ed 6:15', nota: 'Terminado no 6º ano de Dario.', p: 4 },
  { faixa: 'israel', nome: 'Muralhas de Jerusalém refeitas', de: -444, cert: 'aprox', ref: 'Ne 2; 6:15', nota: 'Neemias, no 20º ano de Artaxerxes.', p: 2 },
  { faixa: 'israel', nome: 'Herodes reforma o templo', de: -20, cert: 'aprox', ref: 'Jo 2:20', p: 2 },
  { faixa: 'israel', nome: 'Revolta de Bar Kochba e dispersão', de: 132, ate: 135, cert: 'aprox', nota: 'Roma expulsa os judeus de Jerusalém.', p: 2 },
  { faixa: 'israel', nome: 'Queda do reino do norte', de: -722, ref: '2 Rs 17', nota: 'As tribos do norte são levadas pela Assíria (cap. 7).' },
  { faixa: 'israel', nome: 'Babilônia destrói o templo', de: -586, ref: '2 Rs 25', p: 4 },
  { faixa: 'israel', nome: 'As 70 semanas', de: -458, ate: 33, ref: 'Dn 9:24-26', nota: 'Do decreto de Artaxerxes (458 a.C.) à morte do Ungido. A 69ª semana termina em 26 d.C. Já se cumpriram por inteiro: a semana do acordo é outra, futura (caps. 6 e 18).', p: 3 },
  { faixa: 'israel', nome: 'Purificação do templo', de: -164, nota: 'Judas Macabeu retoma Jerusalém.' },
  { faixa: 'israel', nome: 'Fim da 69ª semana', de: 26, ref: 'Dn 9:25', nota: 'Por volta do início do ministério de Jesus.' },
  { faixa: 'israel', nome: 'Destruição do segundo templo', de: 70, ref: 'Lc 21:20-24', nota: 'O exército de Tito cerca Jerusalém.', p: 5 },
  { faixa: 'israel', nome: 'Jerusalém sob domínio islâmico', de: 638, ate: 1917, cert: 'aprox', nota: 'Salvo o intervalo das cruzadas (cap. 18).', p: 2 },
  { faixa: 'israel', nome: 'Domo da Rocha', de: 691, p: 4 },
  { faixa: 'israel', nome: 'Estado de Israel', de: 1948, nota: 'Ver o cap. 17, “O Estado de Israel”.', p: 4 },

  // ---------- Reinos de Daniel ----------
  { faixa: 'reinos', nome: 'Babilônia', de: -605, ate: -539, cor: CORES.babilonia, ref: 'Dn 2:37-38; 7:4', nota: 'A cabeça de ouro: o reino de Nabucodonosor, onde Daniel viveu e profetizou.', simb: [['Dn 2:37-38', 'A estátua', 'a cabeça de ouro'], ['Dn 7:4', 'Os animais', 'o leão com asas de águia, que perde as asas']] },
  { faixa: 'reinos', nome: 'Medo-Pérsia', de: -539, ate: -331, cor: CORES.persia, ref: 'Dn 2:39; 7:5; 8:20', nota: 'Tomou a Babilônia em 539 a.C. Com Ciro, permitiu a volta do povo.', simb: [['Dn 2:32, 39', 'A estátua', 'o peito e os braços de prata: dois povos num só reino'], ['Dn 7:5', 'Os animais', 'o urso, com três costelas na boca'], ['Dn 8:3-4, 20', 'O carneiro e o bode', 'o carneiro de dois chifres: medos e persas']] },
  { faixa: 'reinos', nome: 'Grécia', de: -331, ate: -30, cor: CORES.grecia, ref: 'Dn 2:39; 7:6; 8:21', nota: 'Dividida entre selêucidas (norte) e ptolomeus (sul).', simb: [['Dn 2:32, 39', 'A estátua', 'o ventre e as coxas de bronze: um ventre, duas coxas (selêucidas e ptolomeus)'], ['Dn 7:6', 'Os animais', 'o leopardo de quatro asas e quatro cabeças'], ['Dn 8:5-8, 21-22', 'O carneiro e o bode', 'o bode e seu chifre notável (Alexandre); depois, quatro chifres']] },
  // segue: a barra continua tracejada porque a região manteve a língua e a cultura gregas
  { faixa: 'reinos', nome: 'Grécia (a região segue grega)', de: -30, ate: 632, data: 'língua e cultura gregas · 30 a.C.–632', cert: 'segue', cor: CORES.grecia, ref: 'Dn 2:40; 8:21-23', nota: 'Roma tomou o governo da Síria (64 a.C.) e do Egito (30 a.C.), mas a região continuou grega na língua e na cultura: o grego era a língua do comércio, da administração e do próprio Novo Testamento. A metade oriental do Império Romano, o Bizantino, era um império grego em essência, e Heráclio fez do grego a língua oficial no início do século VII. A leste, a Mesopotâmia e a Pérsia ficaram com os partos e depois com os sassânidas, e nunca foram romanas. Por isso a Grécia segue, tracejada, até o império islâmico, que tomou essas terras.', simb: [['Dn 2:39-40', 'A estátua', 'o bronze continua: as pernas de ferro saem das coxas de bronze'], ['Dn 7:6-7, 19', 'Os animais', 'o leopardo continua; o quarto animal tem garras de bronze, como o reino grego']] },
  { faixa: 'reinos', nome: 'Roma e Bizâncio (parêntese)', de: -64, ate: 632, cor: CORES.roma, nota: 'Roma governa a parte ocidental do mundo grego, mas não substitui a Grécia: a região segue grega (veja a linha tracejada da Grécia). A Pérsia nunca foi romana.' },
  { faixa: 'reinos', nome: 'Império islâmico', de: 632, ate: 1924, cor: CORES.isla, ref: 'Dn 2:40; 7:7', nota: 'O quarto reino, segundo a leitura do autor.', simb: [['Dn 2:33, 40', 'A estátua', 'as pernas de ferro: duas pernas desde o século VII, sunitas e xiitas'], ['Dn 7:7, 19', 'Os animais', 'o quarto animal, com dentes de ferro e garras de bronze']] },
  { faixa: 'reinos', nome: 'Tempo do fim', de: 1924, ate: VOLTA, data: 'dez reis e o anticristo', cert: 'simb', cor: CORES.fim, ref: 'Dn 2:41-43; 7:24', nota: 'A continuação do quarto reino.', simb: [['Dn 2:41-43', 'A estátua', 'os pés de ferro e barro: dez dedos, dez reis'], ['Dn 7:8, 24', 'Os animais', 'os dez chifres e o chifre pequeno'], ['Dn 8:9-12, 23-25', 'O carneiro e o bode', 'o chifre pequeno: o anticristo (Antíoco foi o tipo)']] },
  { faixa: 'reinos', nome: 'Reino de Deus', de: VOLTA, ate: FIM, data: 'Milênio em diante', cert: 'simb', cor: CORES.reino, ref: 'Dn 2:44; 7:13-14', nota: 'O reino que não será destruído (Dn 2:44).', simb: [['Dn 2:34-35, 44-45', 'A estátua', 'a pedra cortada sem mãos, que esmiúça a estátua e enche a terra'], ['Dn 7:9-14', 'Os animais', 'o Ancião de Dias e o Filho do Homem, que recebe o Reino'], ['Dn 8:25', 'O carneiro e o bode', 'o chifre pequeno é quebrado sem mão humana']] },

  { faixa: 'divisoes', nome: 'Alexandre', de: -331, ate: -323, cor: '#6e3314' },
  { faixa: 'divisoes', nome: 'Selêucidas', de: -312, ate: -63, data: 'norte · 312–63 a.C.', cor: '#86441f' },
  { faixa: 'divisoes', nome: 'Ptolomeus', de: -305, ate: -30, data: 'sul · 305–30 a.C.', cor: '#86441f' },
  { faixa: 'divisoes', nome: 'Partos', de: -141, ate: 224, data: 'leste · 141 a.C.–224', cert: 'aprox', cor: '#86441f', nota: 'Tomam a parte oriental dos selêucidas (Mesopotâmia e Pérsia).' },
  // Roma e Bizâncio (pedido do autor, 13/12/2026): como Selêucidas e Ptolomeus, um ponto de ruptura (a divisão do império) e dali duas partes.  { faixa: 'divisoes', nome: 'Império Romano', de: -63, ate: 395, data: 'unido · 63 a.C.–395', cor: '#8e3b46' },
  { faixa: 'divisoes', nome: 'Roma do Ocidente', de: 395, ate: 476, data: 'oeste · 395–476', cor: '#8e3b46' },
  { faixa: 'divisoes', nome: 'Bizâncio', de: 395, ate: 1453, data: 'leste, grego · 395–1453', cor: '#3d5f8f' },
  { faixa: 'divisoes', nome: 'Sassânidas', de: 224, ate: 651, data: 'leste · 224–651', cor: '#86441f', nota: 'Sucedem os partos na Pérsia. Caem diante dos exércitos islâmicos.' },
  { faixa: 'divisoes', nome: 'Omíadas', de: 661, ate: 750, data: 'sunitas · 661–750' },
  { faixa: 'divisoes', nome: 'Abássidas', de: 750, ate: 1258, data: 'sunitas · 750–1258' },
  { faixa: 'divisoes', nome: 'Fatímidas', de: 909, ate: 1171, data: 'xiitas · 909–1171', cor: '#37604f' },
  { faixa: 'divisoes', nome: 'Safávidas', de: 1501, ate: 1736, data: 'xiitas · 1501–1736', cor: '#37604f' },
  { faixa: 'divisoes', nome: 'Otomanos', de: 1517, ate: 1924, data: 'sunitas · califado 1517–1924' },


  { faixa: 'mdaniel', nome: 'Sonho da estátua', de: -603, cert: 'aprox', ref: 'Dn 2' },
  { faixa: 'mdaniel', nome: 'Visão dos animais', de: -553, cert: 'aprox', ref: 'Dn 7' },
  { faixa: 'mdaniel', nome: 'Visão do carneiro e do bode', de: -550, cert: 'aprox', ref: 'Dn 8' },
  { faixa: 'mdaniel', nome: 'Ciro toma a Babilônia', de: -539, ref: 'Dn 5', p: 4 },
  { faixa: 'mdaniel', nome: 'Alexandre vence em Gaugamela', de: -331, p: 4 },
  { faixa: 'mdaniel', nome: 'Antíoco IV profana o templo', de: -167, ref: 'Dn 8:11-12; 11:31', nota: 'Tipo do anticristo.', p: 3 },
  { faixa: 'mdaniel', nome: 'O Império Romano se divide', de: 395, cert: 'aprox', p: 4 },
  { faixa: 'mdaniel', nome: 'Cai Roma do Ocidente', de: 476, p: 3 },
  { faixa: 'mdaniel', nome: 'Os otomanos tomam Constantinopla', de: 1453, p: 4 },
  { faixa: 'mdaniel', nome: 'Morre Maomé; começa o califado', de: 632, p: 4 },
  { faixa: 'mdaniel', nome: 'Karbala: sunitas e xiitas se separam', de: 680, p: 2 },
  { faixa: 'mdaniel', nome: 'Abolição do califado otomano', de: 1924, ref: 'Ap 13:3', nota: 'A ferida mortal da sétima cabeça (cap. 18).', p: 4 },

  // ---------- Eras da Igreja ----------
  { faixa: 'igrejas', nome: 'Éfeso', de: 33, ate: 100, ref: 'Ap 2:1-7', cor: '#1a7d5e', nota: 'A Igreja apostólica, do Pentecostes até a morte do apóstolo João.' },
  { faixa: 'igrejas', nome: 'Esmirna', de: 100, ate: 313, ref: 'Ap 2:8-11', cor: '#c0392b', nota: 'A Igreja perseguida, até o Edito de Milão.' },
  { faixa: 'igrejas', nome: 'Pérgamo', de: 313, ate: 590, ref: 'Ap 2:12-17', cor: '#6a4c9a', nota: 'A Igreja que se alia ao poder do Império, do Edito de Milão a Gregório Magno.' },
  { faixa: 'igrejas', nome: 'Tiatira', de: 590, ate: 1517, ref: 'Ap 2:18-29', cor: '#6a6a63', nota: 'A Igreja do papado medieval, até as 95 teses de Lutero.' },
  { faixa: 'igrejas', nome: 'Sardes', de: 1517, ate: 1706, ref: 'Ap 3:1-6', cor: '#946b06', nota: 'A Igreja da Reforma.' },
  { faixa: 'igrejas', nome: 'Filadélfia', de: 1706, ate: 1890, ref: 'Ap 3:7-13', cor: '#3f7a31', nota: 'A Igreja dos avivamentos e das missões.' },
  { faixa: 'igrejas', nome: 'Laodiceia', de: 1890, ate: HOJE, data: '1890–hoje', ref: 'Ap 3:14-22', cor: '#e08d70', nota: 'A Igreja de hoje. O nome é associado a “justiça do povo”: muitos buscam os próprios direitos e vontades mais que a vontade de Deus.' },
  { faixa: 'migrejas', nome: 'Pentecostes', de: 33, cert: 'aprox', ref: 'At 2', p: 4 },
  { faixa: 'migrejas', nome: 'Morte do apóstolo João', de: 100, cert: 'aprox' },
  { faixa: 'migrejas', nome: 'Edito de Milão', de: 313, p: 3 },
  { faixa: 'migrejas', nome: 'Gregório Magno eleito papa', de: 590, p: 2 },
  { faixa: 'migrejas', nome: '95 teses de Lutero', de: 1517, p: 4 },
  { faixa: 'migrejas', nome: 'Missão Dinamarquesa-Halle', de: 1706 },
  { faixa: 'migrejas', nome: '“Acres de Diamantes”, de Conwell', de: 1890, p: 2 },

  // ---------- Texto bíblico (★ = traz o Apocalipse) ----------
  // escrita de cada livro: datas aproximadas da linha conservadora, coerentes com as datas dos profetas e apóstolos do mapa
  ...[
    ['Gênesis', -1445, 'Moisés'], ['Êxodo', -1444, 'Moisés'], ['Levítico', -1443, 'Moisés'], ['Números', -1406, 'Moisés, no fim do deserto'], ['Deuteronômio', -1406, 'Moisés, nas campinas de Moabe'],
    ['Josué', -1390, 'Josué'], ['Juízes', -1043, 'Começo da monarquia; tradição: Samuel'], ['Rute', -1010, 'Tempo de Davi; tradição: Samuel'],
    ['1 e 2 Samuel', -930, 'Depois da divisão do reino'], ['1 e 2 Reis', -560, 'No exílio (2 Rs 25:27)'], ['1 e 2 Crônicas', -430, 'Depois do exílio; tradição: Esdras'],
    ['Esdras', -440, 'Esdras'], ['Neemias', -430, 'Neemias'], ['Ester', -460, 'Período persa'], ['Jó', -950, 'Data incerta; os fatos são da época dos patriarcas'],
    ['Salmos', -1000, 'Sobretudo Davi; reunidos até depois do exílio'], ['Provérbios', -950, 'Salomão; os cap. 25–29 copiados no tempo de Ezequias'],
    ['Eclesiastes', -935, 'Salomão, no fim da vida'], ['Cânticos', -965, 'Salomão'],
    ['Isaías', -700, ''], ['Jeremias', -586, ''], ['Lamentações', -586, 'Depois da queda de Jerusalém'], ['Ezequiel', -571, ''], ['Daniel', -536, ''],
    ['Oseias', -715, ''], ['Joel', -835, ''], ['Amós', -760, ''], ['Obadias', -586, ''], ['Jonas', -760, ''], ['Miqueias', -700, ''], ['Naum', -650, ''],
    ['Habacuque', -607, ''], ['Sofonias', -630, ''], ['Ageu', -520, ''], ['Zacarias', -518, 'Os cap. 9–14 talvez mais tarde'], ['Malaquias', -430, ''],
    ['Tiago', 48, ''], ['Gálatas', 49, ''], ['1 e 2 Tessalonicenses', 51, ''], ['Mateus', 55, ''], ['Marcos', 55, ''], ['1 Coríntios', 55, ''], ['2 Coríntios', 56, ''],
    ['Romanos', 57, ''], ['Lucas', 60, ''], ['Efésios, Filipenses, Colossenses, Filemom', 61, 'Cartas da prisão'], ['Atos', 62, 'Termina com Paulo preso em Roma'],
    ['1 Timóteo e Tito', 63, ''], ['1 Pedro', 64, ''], ['2 Pedro', 66, ''], ['2 Timóteo', 67, 'Última carta de Paulo'], ['Hebreus', 67, 'Autor incerto; antes da queda do templo'],
    ['Judas', 68, ''], ['João', 85, ''], ['1, 2 e 3 João', 90, ''], ['Apocalipse', 95, 'João, em Patmos, no tempo de Domiciano'],
  ].map(([nome, de, nota]) => ({ faixa: 'escrita', nome, de, cert: 'aprox', nota: 'Escrita. ' + (nota ? nota + '.' : ''), ...(nome === 'Apocalipse' && { p: 5, depois: '1, 2 e 3 João' }) })),   // depois: fica numa fileira abaixo das cartas de João (pedido do autor, 13/12/2026)

  { faixa: 'autog', nome: 'Autógrafos', de: 45, ate: 100, data: 'séc. I · perdidos', cert: 'aprox' },
  { faixa: 'latina', nome: 'Vetus Latina ★', de: 101, ate: 400, data: 'séc. II–IV', cert: 'aprox', nota: '★ traz o Apocalipse.' },
  { faixa: 'latina', nome: 'Vulgata ★', de: 301, ate: 400, data: 'Jerônimo · séc. IV', cert: 'aprox', nota: '★ traz o Apocalipse.', p: 4 },
  { faixa: 'latina', nome: 'Códice de Beza', de: 401, ate: 500, data: 'séc. V', cert: 'aprox', nota: 'Evangelhos e Atos.' },
  { faixa: 'latina', nome: 'Gutenberg ★', de: 1455, cert: 'aprox', nota: 'Bíblia latina impressa. ★ traz o Apocalipse.', p: 4 },
  { faixa: 'latina', nome: 'Figueiredo', de: 1778, ate: 1790, nota: 'Tradução em português, da Vulgata.' },
  { faixa: 'latina', nome: 'Matos Soares', de: 1932, nota: 'Tradução em português, da Vulgata; em 1956, dos originais.' },

  { faixa: 'bizant', nome: 'Comentário de André ★', de: 600, cert: 'aprox', nota: '★ traz o Apocalipse.' },
  { faixa: 'bizant', nome: 'Minúsculos ★', de: 801, ate: 1500, data: 'séc. IX em diante', cert: 'aprox', nota: '★ traz o Apocalipse. Data final aberta.' },
  { faixa: 'bizant', nome: 'Reuchlin ★', de: 1101, ate: 1200, data: 'séc. XII', cert: 'aprox', nota: '★ traz o Apocalipse.' },
  { faixa: 'bizant', nome: 'Lecionários', de: 901, ate: 1400, data: 'do culto', cert: 'simb', nota: 'Posição aproximada.' },
  { faixa: 'bizant', nome: 'Queda de Constantinopla', de: 1453, p: 3 },
  { faixa: 'bizant', nome: 'Complutense ★', de: 1514, ate: 1522, data: '1514, 1522', nota: '★ traz o Apocalipse.' },
  { faixa: 'bizant', nome: 'Erasmo ★', de: 1516, nota: 'Os últimos versículos do Apocalipse vieram da Vulgata. ★ traz o Apocalipse.', p: 4 },
  { faixa: 'bizant', nome: 'Estienne ★', de: 1550, nota: '★ traz o Apocalipse.' },
  { faixa: 'bizant', nome: 'Beza ★', de: 1565, nota: '★ traz o Apocalipse.' },
  { faixa: 'bizant', nome: 'King James ★', de: 1611, nota: '★ traz o Apocalipse.', p: 3 },
  { faixa: 'bizant', nome: 'Elzevir (TR) ★', de: 1633, nota: '★ traz o Apocalipse.' },
  { faixa: 'bizant', nome: 'Almeida ★', de: 1681, nota: '★ traz o Apocalipse.', p: 4 },
  { faixa: 'bizant', nome: 'ARC', de: 1898, data: '1898, 1995', nota: 'Almeida; TR com ajustes.', p: 2 },
  { faixa: 'bizant', nome: 'ACF', de: 1994, nota: 'Almeida; Textus Receptus.' },
  { faixa: 'bizant', nome: 'BKJ', de: 2017, nota: 'King James Fiel; TR.' },
  { faixa: 'bizant', nome: 'BLIVRE', de: 2018, nota: 'Almeida 1819; Textus Receptus. É a Bíblia-base deste mapa.', p: 2 },

  { faixa: 'alex', nome: 'Papiros P52, P66, P75', de: 101, ate: 300, data: 'séc. II–III', cert: 'aprox' },
  { faixa: 'alex', nome: 'P47, P115 ★', de: 201, ate: 400, data: 'séc. III–IV', cert: 'aprox', nota: '★ traz o Apocalipse.' },
  { faixa: 'alex', nome: 'Sinaítico ★', de: 301, ate: 400, data: 'séc. IV', cert: 'aprox', nota: '★ traz o Apocalipse.' },
  { faixa: 'alex', nome: 'Vaticano', de: 301, ate: 400, data: 'séc. IV', cert: 'aprox' },
  { faixa: 'alex', nome: 'Versões siríaca e copta', de: 301, ate: 500, data: 'data aberta', cert: 'simb', nota: 'Posição aproximada.' },
  { faixa: 'alex', nome: 'Alexandrino ★', de: 401, ate: 500, data: 'séc. V', cert: 'aprox', nota: '★ traz o Apocalipse.' },
  { faixa: 'alex', nome: 'Efrém ★', de: 401, ate: 500, data: 'séc. V', cert: 'aprox', nota: '★ traz o Apocalipse.' },
  { faixa: 'alex', nome: 'Lachmann ★', de: 1831, nota: '★ traz o Apocalipse.' },
  { faixa: 'alex', nome: 'Tischendorf ★', de: 1859, nota: '★ traz o Apocalipse.' },
  { faixa: 'alex', nome: 'Westcott-Hort ★', de: 1881, nota: '★ traz o Apocalipse.', p: 4 },
  { faixa: 'alex', nome: 'Nestle-Aland ★', de: 1898, ate: 2012, nota: '★ traz o Apocalipse.', p: 4 },
  { faixa: 'alex', nome: 'TB', de: 1917, nota: 'Dos originais.' },
  { faixa: 'alex', nome: 'ARA', de: 1959, data: '1959, 1993', nota: 'Revisão da Almeida; NA26.', p: 2 },
  { faixa: 'alex', nome: 'Ave-Maria', de: 1959, nota: 'Via versão francesa de Maredsous.' },
  { faixa: 'alex', nome: 'Pastoral', de: 1990, nota: 'Base não declarada.' },
  { faixa: 'alex', nome: 'NTLH', de: 2000, nota: 'Revisão da BLH; dos originais.' },
  { faixa: 'alex', nome: 'NVI', de: 2001, nota: 'Dos originais.' },
  { faixa: 'alex', nome: 'KJA', de: 2001, nota: 'Base não declarada.' },
  { faixa: 'alex', nome: 'A21', de: 2008, nota: 'UBS4/NA27.' },
  { faixa: 'alex', nome: 'NVT', de: 2016, nota: 'UBS4/NA27.' },
  { faixa: 'alex', nome: 'NAA', de: 2017, nota: 'Atualização da ARA; UBS5/NA28.' },

  // ---------- Tribulação e o que vem depois ----------
  { faixa: 'trib', nome: 'Sete selos', de: T, ate: T + 7 / 3, data: '1º terço', cert: 'simb', ref: 'Ap 6; 8:1', cor: '#dd9a55', nota: 'O primeiro cavaleiro é o anticristo, que sai vencendo sem derramar sangue. Os outros trazem guerras, fomes e mortes.' },
  { faixa: 'trib', nome: 'Sete trombetas', de: T + 7 / 3, ate: T + 14 / 3, data: '2º terço', cert: 'simb', ref: 'Ap 8-11', cor: '#d5b94a', nota: 'O acordo se quebra no meio das trombetas. A sexta termina com a morte das duas testemunhas, e a sétima anuncia o Reino.' },
  { faixa: 'trib', nome: 'Sete taças', de: T + 14 / 3, ate: VOLTA, data: '3º terço', cert: 'simb', ref: 'Ap 16', cor: '#e39a9a', nota: 'As últimas e as mais fortes, uma logo depois da outra. Na sexta, o Eufrates seca, e os reis são reunidos no Armagedom.' },
  { faixa: 'trib', nome: 'Milênio', de: VOLTA, ate: MIL, data: 'mil anos de reinado', cert: 'simb', ref: 'Ap 20:1-6', cor: '#6e3894', nota: 'O reino de mil anos de Cristo, depois da Sua volta. Satanás fica preso no abismo durante esse tempo (Ap 20:2-3).' },
  { faixa: 'trib', nome: 'Princípio das Dores', de: T, ate: T + 3.5, data: '3,5 anos', cert: 'simb', ref: 'Mt 24:8', cor: '#2f6b52', nota: 'O nome que Jesus dá à primeira metade: guerras, fomes, epidemias e terremotos, dores que vão se intensificar (Mt 24:7-8).' },
  { faixa: 'trib', nome: 'Grande Tribulação', de: T + 3.5, ate: VOLTA, data: '3,5 anos · 42 meses', cert: 'simb', ref: 'Mt 24:21; Ap 13:5', cor: '#7a2048', nota: 'A segunda metade, “tempo de angústia para Jacó” (Jr 30:7), em que a besta faz guerra contra os santos.' },
  { faixa: 'trib', nome: 'Ministério das duas testemunhas', de: T + 1.17, ate: T + 4.67, data: '1.260 dias', cert: 'simb', ref: 'Ap 11:3', cor: '#37604f', nota: 'Para o autor, Moisés e Elias. O texto dá a duração, mas não o dia do começo.' },
  { faixa: 'trib', nome: 'A mulher no deserto', de: T + 3.5, ate: VOLTA, data: '1.260 dias', cert: 'simb', ref: 'Ap 12:6, 14', cor: '#4a6fa5', nota: 'Israel, sustentado por Deus no deserto, longe da face da serpente (Ap 12:14).' },
  { faixa: 'trib', nome: 'Arrebatamento', de: ARREB, data: 'começa o Dia do Senhor', cert: 'simb', ref: '1 Ts 4:16-17', nota: 'O tempo entre o arrebatamento e o acordo não foi revelado; a leitura adotada aqui entende que será curto.', p: 6 },
  { faixa: 'trib', nome: 'Revelação do anticristo', de: ARREB + 0.2, data: 'logo depois', cert: 'simb', ref: '2 Ts 2:7-8', p: 2, nota: 'Com a Igreja, sai de cena o que detinha o mistério da iniquidade, e então o iníquo é revelado.' },
  { faixa: 'trib', nome: 'Acordo', de: T, data: 'começam os sete anos', cert: 'simb', ref: 'Dn 9:27', p: 5, nota: 'O anticristo firma com Israel uma aliança de sete anos. É a partir dela que os sete anos da tribulação contam.' },
  { faixa: 'trib', nome: '144 mil selados', de: T + 0.8, data: 'no início', cert: 'simb', ref: 'Ap 7:1-8', cor: '#2f6b52', p: 3, nota: 'Israelitas das doze tribos, selados por Deus: o início do remanescente de Israel.' },
  { faixa: 'trib', nome: 'Quebra do acordo', de: T + 3.5, data: 'queda de Jerusalém (Babilônia)', cert: 'simb', ref: 'Dn 9:27; Ap 17:16; 18', nota: 'Na metade dos sete anos: invasão e queda de Jerusalém.', p: 5 },
  { faixa: 'trib', nome: 'Martírio das duas testemunhas', de: T + 4.67, data: 'fim da sexta trombeta', cert: 'simb', ref: 'Ap 11:7', p: 3, nota: 'A besta que sobe do abismo as mata em Jerusalém. Depois de três dias e meio, Deus as ressuscita.' },
  { faixa: 'trib', nome: 'Armagedom', de: VOLTA - 0.02, data: 'na volta de Jesus', cert: 'simb', ref: 'Ap 16:16; 19:19', p: 3, nota: 'Na sexta taça, os reis da terra são reunidos no lugar chamado Armagedom. A batalha é a de Ap 19, na volta de Jesus.' },
  { faixa: 'trib', nome: 'Volta de Jesus', de: VOLTA, data: '~6000', cert: 'simb', ref: 'Ap 19:11', cor: '#6e3894', nota: NOTA_6000, p: 6 },
  { faixa: 'trib', nome: 'Soltura de Satanás; Gogue e Magogue', de: MIL, data: '~7000', cert: 'simb', ref: 'Ap 20:7-9', p: 4, nota: 'Ao fim dos mil anos, Satanás é solto, engana as nações e cerca a cidade amada, e desce fogo do céu.' },
  { faixa: 'trib', nome: 'Grande Julgamento', de: MIL + 60, data: 'ressurreição dos mortos', cert: 'simb', ref: 'Ap 20:11-15', cor: '#966406', p: 4, nota: 'O grande trono branco: os mortos são julgados segundo as suas obras.' },
  { faixa: 'trib', nome: 'Nova Jerusalém', de: MIL + 120, data: 'nova criação', cert: 'simb', ref: 'Ap 21:2', cor: '#966406', p: 4, nota: 'A cidade santa desce do céu, e Deus habita com os homens (Ap 21:2-3).' },
];

// ---- genealogias: tempo de vida (anos contados da Criação, texto massorético) ----
// [nome, idade do anterior ao gerá-lo, anos de vida, referência, nota]. A cadeia vai de pai a filho;
// os anos de nascimento saem da soma.
const LINHAGEM = [
  ['Adão', 0, 930, 'Gn 5:3-5'],
  ['Sete', 130, 912, 'Gn 5:6-8'],
  ['Enos', 105, 905, 'Gn 5:9-11'],
  ['Cainã', 90, 910, 'Gn 5:12-14'],
  ['Maalalel', 70, 895, 'Gn 5:15-17'],
  ['Jarede', 65, 962, 'Gn 5:18-20'],
  ['Enoque', 162, 365, 'Gn 5:21-24', 'Não morreu: “andou com Deus e já não foi encontrado, porque Deus o tomou” (Gn 5:24).'],
  ['Matusalém', 65, 969, 'Gn 5:25-27', 'O homem que mais viveu. Morre no ano do Dilúvio.'],
  ['Lameque', 187, 777, 'Gn 5:28-31'],
  ['Noé', 182, 950, 'Gn 5:28-32; 9:28-29', 'Tinha 600 anos no Dilúvio (Gn 7:6).'],
  ['Sem', 502, 600, 'Gn 11:10-11', 'Gerou Arfaxade aos 100 anos, “dois anos depois do Dilúvio” (Gn 11:10): nasceu quando Noé tinha 502.'],
  ['Arfaxade', 100, 438, 'Gn 11:12-13'],
  ['Selá', 35, 433, 'Gn 11:14-15'],
  ['Héber', 30, 464, 'Gn 11:16-17'],
  ['Pelegue', 34, 239, 'Gn 11:18-19', 'Nos seus dias a terra foi dividida (Gn 10:25).'],
  ['Reú', 30, 239, 'Gn 11:20-21'],
  ['Serugue', 32, 230, 'Gn 11:22-23'],
  ['Naor', 30, 148, 'Gn 11:24-25'],
  ['Terá', 29, 205, 'Gn 11:26, 32'],
  ['Abraão', 130, 175, 'Gn 11:32; 12:4; 25:7', 'Nasceu quando Terá tinha 130 anos: Terá morre aos 205 em Harã, e Abraão sai de lá aos 75 (Gn 12:4; At 7:4).'],
  ['Isaque', 100, 180, 'Gn 21:5; 35:28'],
  ['Jacó', 60, 147, 'Gn 25:26; 47:28'],
  ['José', 91, 110, 'Gn 41:46; 45:6; 47:9; 50:26', 'Jacó tinha 130 anos ao chegar ao Egito, quando José tinha 39: José nasceu quando Jacó tinha 91.'],
];
{ let am = 0, ant = null;
  for (const [nome, gerou, vida, ref, nota] of LINHAGEM) {
    am += gerou; const de = CRIACAO + am;
    EVENTOS.push({ faixa: 'genea', nome, de, ate: de + vida, data: `${vida} anos`, cert: 'calc', ref,
      nota: `Do ano ${am} ao ${am + vida} da Criação.` + (ant ? ` Filho de ${ant}, que tinha ${gerou} anos.` : '') + (nota ? ' ' + nota : '') });
    ant = nome;
  }
}
EVENTOS.push(
  { faixa: 'genea', nome: 'Arão', de: -1529, ate: -1406, data: '123 anos', cert: 'calc', ref: 'Êx 7:7; Nm 33:39', nota: 'Três anos mais velho que Moisés (Êx 7:7). Morre no monte Hor, no 40º ano depois do Êxodo.' },
  { faixa: 'genea', nome: 'Moisés', de: -1526, ate: -1406, data: '120 anos', cert: 'calc', ref: 'Êx 7:7; Dt 34:7', nota: 'Tinha 80 anos no Êxodo (1446 a.C.). Para o autor, uma das duas testemunhas de Ap 11.' },
);
// ---- mais vidas: fecham as lacunas de José do Egito a Moisés, de Moisés a Davi e do exílio a Jesus ----
// Base: mapaTemporal/genealogia.md (12/12/2026). [nome, nascimento, morte, texto da duração, cert, referência, nota]
// cert 'trad': a posição vem da tradição (rabínica, Josefo ou cristã antiga), não do texto bíblico. A nota diz qual.
// Quando só a idade é bíblica, a nota diz que o nascimento é estimado.
const VIDAS = [
  // De José do Egito a Moisés
  ['Rúben', -1706, -1580, '', 'aprox', 'Gn 29:32; 35:22; 49:3-4; Êx 1:6', 'Primogênito de Jacó e Lia. Perde a primogenitura por ter deitado com Bila (Gn 35:22; 49:3-4; 1 Cr 5:1). Nasce em Harã nos sete anos depois do casamento de Jacó (Gn 29:20–30:25); o ano é estimado pela ordem do texto. A Bíblia não dá a idade dele: só diz que morreu antes da escravidão no Egito, com José e os irmãos (Êx 1:6). O fim da barra, esmaecido, é estimado.', { fimEst: true }],
  ['Simeão', -1705, -1580, '', 'aprox', 'Gn 29:33; 34:25; 42:24; Êx 1:6', 'Segundo filho de Lia. Com Levi, vinga Diná em Siquém (Gn 34:25); fica preso no Egito como garantia (Gn 42:24). Nasce em Harã nos sete anos depois do casamento de Jacó (Gn 29:20–30:25); o ano é estimado pela ordem do texto. A Bíblia não dá a idade dele: só diz que morreu antes da escravidão no Egito, com José e os irmãos (Êx 1:6). O fim da barra, esmaecido, é estimado.', { fimEst: true }],
  ['Levi', -1705, -1568, '137 anos', 'aprox', 'Gn 29:34; Êx 6:16', 'Terceiro filho de Jacó e Lia. A idade é bíblica, e é com José a única dos doze irmãos que a Bíblia dá; o nascimento é calculado pelo de José (uns quatro anos antes). Sobreviveu a José; a escravidão só começa depois que ele e os irmãos morrem (Êx 1:6-8).'],
  ['Judá', -1704, -1580, '', 'aprox', 'Gn 29:35; 43:8-9; 49:8-12; Êx 1:6', 'Quarto filho de Lia. Dele vem o cetro (Gn 49:10): é a linha de Davi e de Jesus (Mt 1:2-3). Nasce em Harã nos sete anos depois do casamento de Jacó (Gn 29:20–30:25); o ano é estimado pela ordem do texto. A Bíblia não dá a idade dele: só diz que morreu antes da escravidão no Egito, com José e os irmãos (Êx 1:6). O fim da barra, esmaecido, é estimado.', { fimEst: true }],
  ['Dã', -1704, -1580, '', 'aprox', 'Gn 30:4-6; 49:16-17; Êx 1:6', 'Primeiro filho de Bila, serva de Raquel. Nasce em Harã nos sete anos depois do casamento de Jacó (Gn 29:20–30:25); o ano é estimado pela ordem do texto. A Bíblia não dá a idade dele: só diz que morreu antes da escravidão no Egito, com José e os irmãos (Êx 1:6). O fim da barra, esmaecido, é estimado.', { fimEst: true }],
  ['Naftali', -1703, -1580, '', 'aprox', 'Gn 30:7-8; 49:21; Êx 1:6', 'Segundo filho de Bila. Nasce em Harã nos sete anos depois do casamento de Jacó (Gn 29:20–30:25); o ano é estimado pela ordem do texto. A Bíblia não dá a idade dele: só diz que morreu antes da escravidão no Egito, com José e os irmãos (Êx 1:6). O fim da barra, esmaecido, é estimado.', { fimEst: true }],
  ['Gade', -1703, -1580, '', 'aprox', 'Gn 30:9-11; 49:19; Êx 1:6', 'Primeiro filho de Zilpa, serva de Lia. Nasce em Harã nos sete anos depois do casamento de Jacó (Gn 29:20–30:25); o ano é estimado pela ordem do texto. A Bíblia não dá a idade dele: só diz que morreu antes da escravidão no Egito, com José e os irmãos (Êx 1:6). O fim da barra, esmaecido, é estimado.', { fimEst: true }],
  ['Aser', -1702, -1580, '', 'aprox', 'Gn 30:12-13; 49:20; Êx 1:6', 'Segundo filho de Zilpa. Nasce em Harã nos sete anos depois do casamento de Jacó (Gn 29:20–30:25); o ano é estimado pela ordem do texto. A Bíblia não dá a idade dele: só diz que morreu antes da escravidão no Egito, com José e os irmãos (Êx 1:6). O fim da barra, esmaecido, é estimado.', { fimEst: true }],
  ['Issacar', -1702, -1580, '', 'aprox', 'Gn 30:17-18; 49:14-15; Êx 1:6', 'Quinto filho de Lia. Nasce em Harã nos sete anos depois do casamento de Jacó (Gn 29:20–30:25); o ano é estimado pela ordem do texto. A Bíblia não dá a idade dele: só diz que morreu antes da escravidão no Egito, com José e os irmãos (Êx 1:6). O fim da barra, esmaecido, é estimado.', { fimEst: true }],
  ['Zebulom', -1701, -1580, '', 'aprox', 'Gn 30:19-20; 49:13; Êx 1:6', 'Sexto filho de Lia; depois dele nasce Diná (Gn 30:21). Nasce em Harã nos sete anos depois do casamento de Jacó (Gn 29:20–30:25); o ano é estimado pela ordem do texto. A Bíblia não dá a idade dele: só diz que morreu antes da escravidão no Egito, com José e os irmãos (Êx 1:6). O fim da barra, esmaecido, é estimado.', { fimEst: true }],
  ['Benjamim', -1688, -1580, '', 'aprox', 'Gn 35:16-19; 46:21; 49:27; Êx 1:6', 'Último filho de Jacó e o único nascido em Canaã: Raquel morre no parto, a caminho de Belém. Ao descer ao Egito já tinha dez filhos (Gn 46:21). Nasce depois da volta de Harã, quando Jacó tinha mais de 97 anos (Gn 31:41), e antes de José ser vendido aos 17 (Gn 37:2); o ano é estimado. A Bíblia não dá a idade dele: só diz que morreu antes da escravidão no Egito, com José e os irmãos (Êx 1:6). O fim da barra, esmaecido, é estimado.', { fimEst: true }],
  ['Coate', -1675, -1542, '133 anos', 'aprox', 'Gn 46:11; Êx 6:18', 'Filho de Levi; desceu ao Egito com Jacó. A idade é bíblica; o nascimento é estimado. Avô de Arão, Moisés e Miriã.'],
  ['Joquebede', -1603, -1520, '', 'aprox', 'Êx 2:1-10; 6:20; Nm 26:59', 'Filha de Levi, nascida no Egito (Nm 26:59) quando Levi já era idoso, por isso a vida dela cruza a de Levi e a de José. Tia e esposa de Anrão (Êx 6:20), com idade próxima à dele; mãe de Arão, Moisés e Miriã. Na Septuaginta é prima de Anrão. Ainda amamentou Moisés (Êx 2:8-10); a Bíblia não diz quando morreu. Com 215 anos no Egito as idades ficam apertadas: ou Levi era velho quando ela nasceu, ou ela era velha quando Moisés nasceu (a tradição judaica, em Rashi sobre Êx 2:1, diz perto de 130 anos). Muitos estudiosos leem “filha de Levi” como descendente, com gerações omitidas. Datas estimadas.'],
  ['Anrão', -1600, -1463, '137 anos', 'aprox', 'Êx 6:18, 20; Nm 26:58-59', 'Filho de Coate, pai de Arão, Moisés e Miriã. A idade é bíblica; a posição é estimada.'],
  ['Miriã', -1535, -1407, '', 'aprox', 'Êx 2:4-8; 15:20; Nm 20:1', 'Irmã mais velha de Moisés: já cuidava dele no Nilo. Morre em Cades no 40º ano depois do Êxodo, meses antes de Arão. O nascimento é estimado.'],
  ['Ismael', -1865, -1728, '137 anos', 'calc', 'Gn 16:16; 25:17', 'Filho de Abraão e Agar. Nasce quando Abraão tinha 86 anos e vive 137 anos. Pai de doze príncipes (Gn 25:13-16).'],
  // De Moisés a Davi
  ['Josué', -1500, -1390, '110 anos', 'aprox', 'Êx 33:11; Js 24:29', 'Filho de Num, da tribo de Efraim. Morre com 110 anos.'],
  ['Calebe', -1485, -1400, '85+ anos', 'calc', 'Nm 13:6; Js 14:7-11', 'Da tribo de Judá. Tinha 40 anos quando espiou Canaã e 85 quando pediu Hebrom. A morte não tem data.'],
  ['Eleazar', -1480, -1390, '', 'aprox', 'Êx 6:23; Nm 20:28; Js 24:33', 'Filho de Arão e Eliseba. Sucede Arão e morre logo depois de Josué. O nascimento é estimado.'],
  ['Fineias', -1450, -1370, '', 'aprox', 'Êx 6:25; Nm 25:7-13; Jz 20:28', 'Filho de Eleazar. Ainda serve no começo dos juízes. Datas estimadas.'],
  ['Naassom', -1480, -1440, '', 'aprox', 'Nm 1:7; 2:3; Rt 4:20', 'Filho de Aminadabe, príncipe de Judá no deserto e cunhado de Arão (Êx 6:23). Tradição rabínica (Talmude, Sotah 37a): o primeiro a entrar no mar Vermelho. Datas estimadas.'],
  ['Salmom', -1440, -1380, '', 'aprox', 'Rt 4:20-21; Mt 1:4-5', 'Filho de Naassom. Gerou Boaz de Raabe (Mt 1:5): vivia na conquista de Jericó. Entre a morte dele e o nascimento de Boaz o mapa deixa uns 200 anos: muitos veem gerações omitidas em Rt 4:21 (veja Boaz). Datas estimadas.'],
  ['Raabe', -1430, -1370, '', 'aprox', 'Js 2; 6:25; Mt 1:5; Hb 11:31', 'Mulher de Jericó que escondeu os espias. Mateus a põe como mãe de Boaz. A tradição rabínica (Talmude, Megilá 14b) a casa com Josué. Datas estimadas.'],
  // Época dos juízes (lacuna de Raabe a Eli, pedido do autor, 12/12/2026). Datas de vida estimadas a partir do tempo em que julgaram
  ['Otniel', -1420, -1334, '', 'aprox', 'Js 15:16-17; Jz 1:13; 3:9-11', 'Sobrinho de Calebe; toma Quiriate-Sefer e casa com Acsa, filha dele. Primeiro juiz: a terra tem paz 40 anos. Datas estimadas.'],
  ['Eúde', -1350, -1280, '', 'aprox', 'Jz 3:15-30', 'Benjamita canhoto que mata Eglom, rei de Moabe. Depois disso a terra tem paz 80 anos, o que não quer dizer que ele viveu tanto. Datas estimadas.'],
  ['Débora', -1280, -1200, '', 'aprox', 'Jz 4-5', 'Profetisa e juíza; julgava debaixo da palmeira entre Ramá e Betel. Chama Baraque contra Sísera e canta a vitória (Jz 5). Datas estimadas.'],
  ['Baraque', -1270, -1200, '', 'aprox', 'Jz 4:6-16; Hb 11:32', 'De Naftali. Vence Sísera no Quisom com Débora. Datas estimadas.'],
  ['Gideão', -1230, -1144, '', 'aprox', 'Jz 6-8; Hb 11:32', 'Vence Midiã com 300 homens. Recusa ser rei: “o Senhor reinará sobre vocês” (Jz 8:23). Teve 70 filhos e morreu “em boa velhice” (Jz 8:30-32). Datas estimadas.'],
  ['Noemi', -1160, -1085, '', 'aprox', 'Rt 1-4', 'Mulher de Elimeleque, de Belém. Volta de Moabe viúva, com Rute, e cria Obede (Rt 4:16-17), então ainda vivia quando ele nasceu. Datas estimadas, a partir das de Boaz e Rute.'],
  ['Jefté', -1145, -1100, '', 'aprox', 'Jz 11-12; Hb 11:32', 'Gileadita, filho de uma prostituta. Vence Amom e cumpre o voto sobre a filha. Julga 6 anos e morre (Jz 12:7). Datas estimadas.'],
  ['Sansão', -1125, -1084, '', 'aprox', 'Jz 13-16; Hb 11:32', 'Nazireu desde o ventre, da tribo de Dã. Julga 20 anos e morre derrubando o templo de Dagom sobre os filisteus. Datas estimadas.'],
  ['Ana, mãe de Samuel', -1145, -1070, '', 'aprox', '1 Sm 1-2', 'Estéril, ora em Siló e promete o filho a Deus. O cântico dela (1 Sm 2:1-10) ecoa no de Maria (Lc 1:46-55). Datas estimadas.'],
  ['Samuel', -1118, -1015, '', 'aprox', '1 Sm 1-25; At 3:24; 13:20', 'Último juiz e primeiro dos profetas (At 3:24). Unge Saul e Davi. Da linha de Coate, por Corá (1 Cr 6:33-38). Morre antes de Davi reinar (1 Sm 25:1). Já era rapaz e conhecido como profeta quando Eli morreu (1 Sm 3:19–4:1) e estava velho quando o povo pediu um rei (1 Sm 8:1-5). A Bíblia não dá a idade dele. Datas estimadas.'],
  ['Eli', -1202, -1104, '98 anos', 'calc', '1 Sm 1:9; 4:15-18', 'Sacerdote em Siló, da linha de Itamar. Morre com 98 anos ao saber que a arca foi tomada.'],
  ['Boaz', -1173, -1093, '~80 anos', 'trad', 'Rt 2-4; Mt 1:5', 'A Bíblia só diz “nos dias em que os juízes julgavam” (Rt 1:1). Tradição rabínica: é o juiz Ibsã, de Belém (Baba Batra 91a); tinha 80 anos ao casar (Rute Rabá) e morreu logo depois. Josefo o põe no tempo de Eli. Entre Salmom e Davi há cerca de 366 anos para três gerações: muitos veem gerações omitidas.'],
  ['Rute', -1133, -1060, '', 'trad', 'Rt 1-4; Mt 1:5', 'Moabita, viúva de Malom, mulher de Boaz e bisavó de Davi. Tradição rabínica: tinha 40 anos ao casar com Boaz. Outra tradição (Baba Batra 91b) diz que viu o reinado de Salomão. Datas da tradição.'],
  ['Obede', -1092, -1030, '', 'trad', 'Rt 4:13-17, 21-22', 'Filho de Boaz e Rute, pai de Jessé. Datas só pela tradição sobre Boaz.'],
  ['Jessé', -1072, -1015, '', 'aprox', 'Rt 4:22; 1 Sm 16:1-13; 17:12', 'Belemita, pai de Davi. Já era velho no tempo de Saul. Tradição rabínica (Shabat 55b): um dos quatro que morreram sem pecado próprio. Pela tradição sobre Boaz, Obede nasce por volta de 1092; então Jessé nasce depois disso, e Davi, o caçula de oito, vem quando Jessé tem uns 32 anos. Josefo põe Rute no tempo de Eli, o que daria mais folga. Datas estimadas.'],
  ['Saul', -1090, -1010, '', 'aprox', '1 Sm 9:1-2; 31:1-6; At 13:21', 'Filho de Quis, benjamita. Reinou 40 anos; a idade ao subir ao trono se perdeu no hebraico de 1 Sm 13:1. O nascimento é estimado.'],
  ['Jônatas', -1070, -1010, '', 'aprox', '1 Sm 13:2; 18:1-4; 31:2', 'Filho mais velho de Saul, amigo de Davi. Morre com o pai no Gilboa. O nascimento é estimado.'],
  ['Is-Bosete', -1050, -1008, '42 anos', 'calc', '2 Sm 2:8-10; 4:5-7', 'Filho de Saul (Esbaal em 1 Cr 8:33). Tinha 40 anos ao começar a reinar sobre Israel e reinou dois anos.'],
  ['Mefibosete', -1015, -975, '', 'aprox', '2 Sm 4:4; 9; 19:24-30', 'Filho de Jônatas. Tinha 5 anos quando o pai morreu. Davi o recebe à mesa; aparece vivo na volta de Davi depois de Absalão.'],
  // Reis e sacerdotes que faltavam
  ['Salomão', -990, -931, '~59 anos', 'aprox', '2 Sm 12:24; 1 Rs 11:42; 14:21', 'Filho de Davi e Bate-Seba. A Bíblia não dá a idade; nasceu antes de ~990, porque Roboão nasceu em 972. Josefo diz que reinou 80 anos e viveu 94; a tradição rabínica, que subiu ao trono com 12.'],
  ['Joiada', -930, -800, '130 anos', 'aprox', '2 Rs 11-12; 2 Cr 24:15-16', 'Sumo sacerdote que salvou o menino Joás de Atalia. Morreu com 130 anos e foi sepultado entre os reis. A data da morte é estimada.'],
  ['Jeoacaz', -632, -608, '', 'aprox', '2 Rs 23:31-34; Jr 22:10-12', 'Subiu ao trono com 23 anos, reinou 3 meses e foi levado ao Egito, onde morreu sem data conhecida.'],
  ['Zedequias', -618, -586, '', 'aprox', '2 Rs 24:17-18; 25:6-7; Jr 52:11', 'Subiu ao trono com 21 anos. Cegado e levado para a Babilônia, onde ficou preso até morrer, sem data conhecida.'],
  ['Joaquim', -616, -560, '56+ anos', 'aprox', '2 Rs 24:8-15; 25:27-30', 'Também chamado Jeconias. Subiu ao trono com 18 anos. No 37º ano do cativeiro (561) sai da prisão e come à mesa do rei da Babilônia. Tábuas de rações babilônicas citam “Joaquim, rei de Judá”.'],
  // Do exílio a Jesus
  ['Salatiel', -595, -540, '', 'aprox', '1 Cr 3:17; Ed 3:2; Mt 1:12; Lc 3:27', 'Filho de Jeconias (Mateus e Crônicas) ou de Neri (Lucas). Nasceu no exílio. Datas estimadas.'],
  ['Zorobabel', -570, -510, '', 'aprox', 'Ed 2:2; 6:15; Ag 1:1; 2:23', 'Governador de Judá. Volta em 538 e conclui o templo em 515. Deus o chama de “anel de selar” (Ag 2:23). Datas estimadas.'],
  ['Josué (Jesua)', -570, -510, '', 'aprox', 'Ed 3:2; Ag 1:1; Zc 3', 'Filho de Jeozadaque; primeiro sumo sacerdote da volta. Datas estimadas.'],
  ['Mardoqueu', -520, -460, '', 'aprox', 'Et 2:5-7; 10:3', 'Benjamita, descendente de Quis. Primo e tutor de Ester. Datas estimadas.'],
  ['Ester', -500, -460, '', 'aprox', 'Et 2:7, 15-17', 'Filha de Abiail. Rainha de Assuero (Xerxes) a partir de 479 a.C. Datas estimadas.'],
  ['Esdras', -490, -430, '', 'aprox', 'Ed 7:1-10; Ne 8', 'Sacerdote e escriba, da linha de Zadoque. Chega a Jerusalém em 458 a.C. Datas estimadas.'],
  ['Neemias', -480, -420, '', 'aprox', 'Ne 1:1; 2:1; 13:6', 'Copeiro de Artaxerxes; governador a partir de 445 a.C. Datas estimadas.'],
  // Do tempo de Neemias a Jadua (lacuna pedida pelo autor, 12/12/2026)
  ['Eliasibe', -510, -430, '', 'aprox', 'Ne 3:1; 12:10, 22; 13:4-7, 28', 'Sumo sacerdote no tempo de Neemias, neto de Josué. Reconstrói a Porta das Ovelhas, mas dá uma sala do templo a Tobias. Datas estimadas.'],
  ['Malaquias', -490, -420, '', 'aprox', 'Ml 1:1; 3:1; 4:5-6', 'Último profeta do Antigo Testamento. Anuncia o mensageiro que prepara o caminho e a volta de Elias. O livro é de por volta de 450 a.C.; datas de vida estimadas.'],
  ['Sambalate', -480, -400, '', 'aprox', 'Ne 2:10, 19; 4:1-2; 13:28', 'Governador de Samaria e adversário de Neemias. Um papiro de Elefantina (407 a.C.) cita os filhos dele. Datas estimadas.'],
  ['Joiada, filho de Eliasibe', -480, -410, '', 'aprox', 'Ne 12:10-11, 22; 13:28', 'Sumo sacerdote. Um filho dele casou com a filha de Sambalate, e Neemias o expulsou. Datas estimadas.'],
  ['Joanã, sumo sacerdote', -450, -390, '', 'aprox', 'Ne 12:11, 22-23', 'Também chamado Jônatas. Um papiro de Elefantina (407 a.C.) cita “Joanã, sumo sacerdote em Jerusalém”. Segundo Josefo (Antiguidades 11.7), matou o irmão Jesus dentro do templo. Datas estimadas.'],
  ['Jadua', -370, -320, '', 'trad', 'Ne 12:11, 22', 'Último sumo sacerdote listado no Antigo Testamento. Josefo (Antiguidades 11.8) conta que recebeu Alexandre, o Grande, em 332 a.C.'],
  // De Jadua aos macabeus: período grego (lacuna pedida pelo autor, 12/12/2026). Fora da Bíblia hebraica: Josefo, a Mishná, Eclesiástico e 2 Macabeus
  ['Simão I, o Justo', -340, -270, '', 'trad', 'Josefo, Antiguidades 12.43; Mishná, Avot 1:2', 'Sumo sacerdote, filho de Onias I. A Mishná o põe entre os últimos da Grande Assembleia e lhe atribui: “o mundo se apoia em três coisas: a Lei, o culto e as obras de bondade”. Alguns estudiosos acham que esse Simão é o segundo. Datas estimadas.'],
  ['Eleazar, da Septuaginta', -320, -250, '', 'trad', 'Carta de Aristeias; Josefo, Antiguidades 12.44-57', 'Sumo sacerdote, irmão de Simão I. Segundo a Carta de Aristeias, envia 72 anciãos a Alexandria para traduzir a Lei para o grego, a pedido de Ptolomeu II (285–246 a.C.): a origem da Septuaginta. Datas estimadas.'],
  ['Simão II', -270, -195, '', 'trad', 'Eclesiástico 50:1-21', 'Sumo sacerdote, filho de Onias II. O Eclesiástico o louva por reparar o templo e fortificar a cidade. Datas estimadas.'],
  ['Jesus ben Sirá', -250, -175, '', 'trad', 'Eclesiástico 50:27 e prólogo', 'Escriba de Jerusalém, autor do Eclesiástico (por volta de 180 a.C.), que o neto traduziu para o grego no Egito. Datas estimadas.'],
  ['Onias III', -230, -170, '', 'aprox', '2 Mc 3:1; 4:1-6, 33-34', 'Sumo sacerdote piedoso. Antíoco IV o depõe em favor do irmão Jasão, e ele é morto perto de Antioquia em 171/170 a.C. Datas estimadas.'],
  ['Antíoco IV Epífanes', -215, -164, '', 'aprox', 'Dn 8:9-12; 11:21-35; 1 Mc 1:10, 54', 'Rei selêucida que Daniel descreve. Profana o templo em 167 a.C. e provoca a revolta dos macabeus. Nascimento estimado.'],
  ['Matatias, o macabeu', -230, -166, '', 'aprox', '1 Mc 2:1-5, 70', 'Sacerdote de Modin. Começa a revolta contra Antíoco IV (167 a.C.) e morre em 166 (1 Macabeus).'],
  ['Judas Macabeu', -200, -160, '', 'aprox', '1 Mc 3:1; 4:36-59; 9:18', 'Filho de Matatias. Purifica o templo em 164 a.C., origem da festa da Dedicação (Jo 10:22). Morre em 160.'],
  // Dos macabeus a Herodes: os asmoneus e os mestres fariseus (lacuna pedida pelo autor, 12/12/2026)
  ['Jônatas Macabeu', -195, -143, '', 'aprox', '1 Mc 9:28-31; 10:18-21; 12:48', 'Irmão de Judas e líder depois dele. Primeiro asmoneu sumo sacerdote (152 a.C.); morto por Trifão em 143. Nascimento estimado.'],
  ['Simão Macabeu', -190, -135, '', 'aprox', '1 Mc 13:1-9, 41-42; 14:41; 16:14-16', 'O último dos irmãos. Sumo sacerdote e líder: Judá fica livre do jugo grego em 142. Assassinado pelo genro em 135. Nascimento estimado.'],
  ['João Hircano I', -164, -104, '', 'aprox', '1 Mc 16:1-3, 23-24', 'Filho de Simão; sumo sacerdote e governante de 134 a 104 a.C. Segundo Josefo, conquista a Idumeia, obriga os idumeus à circuncisão e destrói o templo samaritano do Gerizim (Jo 4:20).'],
  ['Salomé Alexandra', -141, -67, '', 'aprox', 'Josefo, Antiguidades 13.16', 'Rainha de 76 a 67 a.C., viúva de Alexandre Janeu: a última governante judia independente antes de Roma. No reinado dela os fariseus ganham força. Fonte: Josefo.'],
  ['Alexandre Janeu', -127, -76, '', 'aprox', 'Josefo, Antiguidades 13.12-15', 'Filho de Hircano I; rei e sumo sacerdote de 103 a 76 a.C. Segundo Josefo, mandou crucificar 800 fariseus. Fonte: Josefo.'],
  ['Hillel', -110, 10, '', 'trad', 'Talmude, Shabat 31a; Pesachim 66a', 'Mestre fariseu vindo da Babilônia, de escola mais branda: “o que é odioso para você, não faça ao próximo”. Segundo a tradição, viveu 120 anos e foi avô de Gamaliel, o mestre de Paulo (At 5:34; 22:3). Datas da tradição rabínica.'],
  ['Hircano II', -110, -30, '', 'aprox', 'Josefo, Antiguidades 14', 'Filho de Salomé Alexandra; sumo sacerdote. A disputa com o irmão Aristóbulo II leva Pompeu a tomar Jerusalém em 63 a.C. Executado por Herodes em 30. Fonte: Josefo; nascimento estimado.'],
  ['Antípatro, o idumeu', -100, -43, '', 'aprox', 'Josefo, Antiguidades 14.1-11', 'Pai de Herodes, o Grande; conselheiro de Hircano II e aliado de Roma. Envenenado em 43 a.C. Fonte: Josefo; nascimento estimado.'],
  ['Simeão (Lc 2)', -80, -4, '', 'aprox', 'Lc 2:25-35', 'Homem justo de Jerusalém. O Espírito Santo lhe revelou que não morreria antes de ver o Cristo, e ele toma o menino Jesus nos braços no templo. A Bíblia não dá a idade; datas estimadas.'],
  ['Shammai', -50, 30, '', 'trad', 'Mishná, Avot 1:15; Gitin 9:10', 'Mestre fariseu contemporâneo de Hillel, de escola mais rígida, por exemplo sobre o divórcio (compare Mt 19:3). Datas estimadas.'],
  ['Herodes, o Grande', -73, -4, '~69 anos', 'aprox', 'Mt 2:1-22; Lc 1:5', 'Rei da Judeia de 37 a 4 a.C. Idumeu, isto é, descendente de Esaú (Josefo).'],
  ['Ana, a profetisa', -88, -4, '84 anos', 'aprox', 'Lc 2:36-38', 'Filha de Fanuel, da tribo de Aser. Viúva até os 84 anos. Outra leitura do grego: viúva havia 84 anos, o que a faria passar dos 100.'],
  ['Zacarias, sacerdote', -60, 0, '', 'aprox', 'Lc 1:5-23, 57-79', 'Da classe de Abias; já idoso quando João foi anunciado. Datas estimadas.'],
  ['Isabel', -60, 0, '', 'aprox', 'Lc 1:5-7, 36', '“Das filhas de Arão” e parente de Maria. Datas estimadas.'],
  ['Anás', -23, 40, '', 'trad', 'Lc 3:2; Jo 18:13; At 4:6', 'Sumo sacerdote de 6 a 15 d.C. (Josefo). Nascimento e morte estimados.'],
  ['Caifás', -20, 46, '', 'trad', 'Mt 26:3, 57; Jo 18:13', 'Genro de Anás, sumo sacerdote de 18 a 36 d.C. Nascimento e morte estimados.'],
  ['Herodes Antipas', -20, 39, '', 'aprox', 'Lc 3:1; 13:31-32; 23:7-12', 'Filho de Herodes; tetrarca da Galileia. Manda degolar João Batista.'],
  ['Maria', -20, 33, '', 'aprox', 'Mt 1:16-25; Lc 1:26-56; At 1:14', 'Mãe de Jesus. A última vez que a Bíblia a mostra viva é At 1:14. Tradição (Protoevangelho de Tiago): filha de Joaquim e Ana. Datas estimadas.'],
  ['José, marido de Maria', -35, 10, '', 'aprox', 'Mt 1:16-25; 13:55; Lc 2:41-51', 'Carpinteiro, da casa de Davi. Aparece pela última vez quando Jesus tem 12 anos; na cruz Jesus entrega Maria a João, sinal de que José já morrera. Tradição (Protoevangelho de Tiago): viúvo e mais velho. Datas estimadas.'],
  ['Herodes Agripa I', -10, 44, '', 'aprox', 'At 12:1-23', 'Neto de Herodes. Mata Tiago, prende Pedro e morre em Cesareia.'],
  ['João Batista', -5, 29, '', 'aprox', 'Lc 1:36, 57-63; Mc 6:17-29', 'Filho de Zacarias e Isabel; nasce seis meses antes de Jesus.'],
  ['Herodes Agripa II', 27, 93, '', 'aprox', 'At 25:13-26:32', 'Filho de Agripa I. Ouve a defesa de Paulo com Berenice, sua irmã (datas de Josefo).'],
];
for (const [nome, de, ate, data, cert, ref, nota, extra] of VIDAS)
  EVENTOS.push({ faixa: 'genea', nome, de, ate, ...(data && { data }), cert, ref, nota, ...extra });   // extra.fimEst: morte sem data na Bíblia (barra esmaecida no fim)
// ---- reis: tempo de reinado (cronologia de E. R. Thiele, a mesma do templo em 967 e do Êxodo em 1446 a.C.) ----
// [nome, início, fim, idade ao subir ao trono (só Judá registra), duração no texto, referência, nota]
// O início conta a corregência, quando houve: por isso alguns reinados se sobrepõem.
const REIS = {
  reisjuda: [
    ['Saul', -1050, -1010, null, '40 anos', 'At 13:21; 1 Sm 13:1', 'Primeiro rei de Israel, da tribo de Benjamim.'],
    ['Davi', -1010, -970, 30, '40 anos', '2 Sm 5:4-5', 'Sete anos e meio em Hebrom e 33 em Jerusalém.'],
    ['Salomão', -970, -931, null, '40 anos', '1 Rs 11:42', 'No 4º ano dele começa o templo (967 a.C.), 480 anos depois do Êxodo (1 Rs 6:1). Depois dele o reino se divide.'],
    ['Roboão', -931, -913, 41, '17 anos', '1 Rs 14:21'],
    ['Abias', -913, -911, null, '3 anos', '1 Rs 15:1-2'],
    ['Asa', -911, -870, null, '41 anos', '1 Rs 15:9-10'],
    ['Josafá', -873, -848, 35, '25 anos', '1 Rs 22:42', 'Começa como corregente de Asa.'],
    ['Jeorão', -853, -841, 32, '8 anos', '2 Rs 8:16-17', 'Começa como corregente de Josafá.'],
    ['Acazias', -841, -840.5, 22, '1 ano', '2 Rs 8:26', 'Morto por Jeú.'],
    ['Atalia', -841, -835, null, '6 anos', '2 Rs 11:1-3', 'Rainha que usurpou o trono.'],
    ['Joás', -835, -796, 7, '40 anos', '2 Rs 12:1'],
    ['Amazias', -796, -767, 25, '29 anos', '2 Rs 14:1-2'],
    ['Uzias (Azarias)', -792, -740, 16, '52 anos', '2 Rs 15:1-2; 2 Cr 26:3', 'Começa como corregente de Amazias.'],
    ['Jotão', -750, -732, 25, '16 anos', '2 Rs 15:32-33', 'Corregente de Uzias, que ficou leproso (2 Cr 26:21).'],
    ['Acaz', -735, -715, 20, '16 anos', '2 Rs 16:1-2'],
    ['Ezequias', -715, -686, 25, '29 anos', '2 Rs 18:1-2', 'Em seu tempo cai o reino do norte (722 a.C.).'],
    ['Manassés', -696, -642, 12, '55 anos', '2 Rs 21:1', 'O reinado mais longo; começa como corregente de Ezequias.'],
    ['Amom', -642, -640, 22, '2 anos', '2 Rs 21:19'],
    ['Josias', -640, -609, 8, '31 anos', '2 Rs 22:1', 'Morre em Megido, diante do faraó Neco (2 Rs 23:29).'],
    ['Jeoacaz', -609, -608.5, 23, '3 meses', '2 Rs 23:31'],
    ['Jeoaquim', -609, -598, 25, '11 anos', '2 Rs 23:36', 'Em seu 3º ano, Daniel é levado para a Babilônia (Dn 1:1).'],
    ['Joaquim', -598, -597, 18, '3 meses', '2 Rs 24:8', 'Levado para a Babilônia com Ezequiel.'],
    ['Zedequias', -597, -586, 21, '11 anos', '2 Rs 24:18', 'Último rei de Judá: a Babilônia destrói o templo.'],
  ],
  reisisr: [
    ['Jeroboão I', -931, -910, null, '22 anos', '1 Rs 14:20', 'Divide o reino e põe bezerros de ouro em Betel e Dã (1 Rs 12:28-29).'],
    ['Nadabe', -910, -909, null, '2 anos', '1 Rs 15:25'],
    ['Baasa', -909, -886, null, '24 anos', '1 Rs 15:33'],
    ['Elá', -886, -885, null, '2 anos', '1 Rs 16:8'],
    ['Zinri', -885, -884.7, null, '7 dias', '1 Rs 16:15'],
    ['Tibni', -885, -880, null, 'rival de Onri', '1 Rs 16:21-22'],
    ['Onri', -885, -874, null, '12 anos', '1 Rs 16:23-24', 'Funda Samaria.'],
    ['Acabe', -874, -853, null, '22 anos', '1 Rs 16:29', 'Marido de Jezabel; no tempo dele profetiza Elias.'],
    ['Acazias', -853, -852, null, '2 anos', '1 Rs 22:51'],
    ['Jorão', -852, -841, null, '12 anos', '2 Rs 3:1'],
    ['Jeú', -841, -814, null, '28 anos', '2 Rs 10:36'],
    ['Jeoacaz', -814, -798, null, '17 anos', '2 Rs 13:1'],
    ['Jeoás', -798, -782, null, '16 anos', '2 Rs 13:10'],
    ['Jeroboão II', -793, -753, null, '41 anos', '2 Rs 14:23', 'Começa como corregente de Jeoás.'],
    ['Zacarias', -753, -752.5, null, '6 meses', '2 Rs 15:8'],
    ['Salum', -752, -751.9, null, '1 mês', '2 Rs 15:13'],
    ['Menaém', -752, -742, null, '10 anos', '2 Rs 15:17'],
    ['Pecaías', -742, -740, null, '2 anos', '2 Rs 15:23'],
    ['Peca', -752, -732, null, '20 anos', '2 Rs 15:27', 'Os 20 anos contam desde 752, como rival de Menaém em Gileade.'],
    ['Oseias', -732, -722, null, '9 anos', '2 Rs 17:1-6', 'Último rei: a Assíria toma Samaria e leva as tribos do norte.'],
  ],
};
// ---- Josué, juízes e profetas (datas aproximadas) ----
// [nome, início, fim (null = um momento), duração no texto, referência, nota]
// Juízes: reconstrução que fecha com o Êxodo em 1446, os 300 anos de Jz 11:26 (Jefté ~1106) e Saul em 1050.
// Vários juízes agiram ao mesmo tempo em regiões diferentes (Jz 10:7 junta filisteus a oeste e amonitas a leste).
const PESSOAS = {
  juizes: [
    ['Josué', -1406, -1390, '', 'Js 1:1-2; 14:10; 24:29', 'Conduz a conquista de Canaã (cerca de 1406–1399 a.C.) e morre com 110 anos.'],
    ['Otniel', -1374, -1334, '40 anos', 'Jz 3:9-11', 'Depois de 8 anos sob Cusã-Risataim.'],
    ['Eúde', -1316, -1236, '80 anos', 'Jz 3:15-30', 'Depois de 18 anos sob Moabe.'],
    ['Sangar', -1236, null, '', 'Jz 3:31', 'O texto não dá a duração, por isso é um ponto.'],
    ['Débora e Baraque', -1231, -1191, '40 anos', 'Jz 4-5; 5:31', 'Depois de 20 anos sob Jabim.'],
    ['Gideão', -1184, -1144, '40 anos', 'Jz 6-8; 8:28', 'Depois de 7 anos sob Midiã.'],
    ['Abimeleque', -1144, -1141, '3 anos', 'Jz 9:22', 'Filho de Gideão; fez-se rei em Siquém.'],
    ['Tolá', -1141, -1118, '23 anos', 'Jz 10:1-2'],
    ['Jair', -1126, -1105, '22 anos', 'Jz 10:3', 'Em Gileade, a leste do Jordão.'],
    ['Eli', -1144, -1104, '40 anos', '1 Sm 4:18', 'Sacerdote em Siló; morre quando a arca é tomada.'],
    ['Jefté', -1106, -1100, '6 anos', 'Jz 11:26; 12:7', 'Depois de 18 anos sob Amom. Diz que Israel já estava havia 300 anos na terra.'],
    ['Ibsã', -1100, -1093, '7 anos', 'Jz 12:8-9'],
    ['Elom', -1093, -1083, '10 anos', 'Jz 12:11'],
    ['Abdom', -1083, -1075, '8 anos', 'Jz 12:14'],
    ['Sansão', -1104, -1084, '20 anos', 'Jz 15:20; 16:31', 'Julga Israel 20 anos dentro dos 40 anos sob os filisteus (Jz 13:1). Age no oeste, na fronteira filisteia, no mesmo tempo em que Samuel começa em Siló e Ramá; a data exata do começo é aproximada.'],
    ['Samuel', -1104, -1015, '', '1 Sm 7:15; 25:1', 'Juiz e profeta. Assume depois da morte de Eli, vence os filisteus em Mispá (1 Sm 7) e unge Saul (1050) e Davi. Julga Israel todos os dias da vida e morre no reinado de Saul, antes de Davi ser rei.'],
  ],
  profetas: [
    ['Natã', -1000, -970, '', '2 Sm 7; 12'],
    ['Elias', -870, -850, '', '1 Rs 17 a 2 Rs 2', 'No reinado de Acabe. Para o autor, uma das duas testemunhas de Ap 11.'],
    ['Eliseu', -850, -795, '', '2 Rs 2-13', 'Morre no reinado de Jeoás de Israel (2 Rs 13:14-20).'],
    ['Joel', -835, -796, '', 'Jl 1:1', 'Período aproximado: o reinado de Joás (835–796 a.C.), a datação antiga mais usada. A data é discutida: há quem o ponha bem mais tarde.'],
    ['Jonas', -785, -760, '', '2 Rs 14:25; Jn 1:1', 'No reinado de Jeroboão II; prega em Nínive.'],
    ['Amós', -760, -750, '', 'Am 1:1', 'Nos dias de Uzias e Jeroboão II, dois anos antes do terremoto.'],
    ['Oseias', -755, -715, '', 'Os 1:1', 'De Uzias a Ezequias.'],
    ['Isaías', -740, -681, '', 'Is 1:1; 6:1', 'Chamado no ano da morte de Uzias.'],
    ['Miqueias', -735, -700, '', 'Mq 1:1', 'Nos dias de Jotão, Acaz e Ezequias.'],
    ['Naum', -663, -612, '', 'Na 1:1; 3:8', 'Período aproximado: profetiza entre a queda de Tebas (663 a.C., citada em Na 3:8) e a de Nínive (612 a.C.).'],
    ['Sofonias', -640, -609, '', 'Sf 1:1', 'Nos dias de Josias.'],
    ['Jeremias', -627, -580, '', 'Jr 1:2-3', 'Do 13º ano de Josias até depois da queda de Jerusalém.'],
    ['Habacuque', -609, -598, '', 'Hc 1:6', 'Período aproximado: o reinado de Jeoaquim (609–598 a.C.), pouco antes da invasão babilônica.'],
    ['Daniel', -605, -536, '', 'Dn 1:1; 10:1', 'Do cativeiro ao 3º ano de Ciro.'],
    ['Ezequiel', -593, -571, '', 'Ez 1:2; 29:17', 'Entre os exilados, junto ao rio Quebar.'],
    ['Obadias', -586, null, '', 'Ob 1:11-14', 'Data discutida; parece escrever depois da queda de Jerusalém. O ponto marca essa data provável: o texto não dá um período.'],
    ['Ageu', -520, null, '', 'Ag 1:1; 2:10, 20', 'No 2º ano de Dario: a reconstrução do templo. Toda a profecia cabe em quatro meses de 520 a.C., por isso é um ponto.'],
    ['Zacarias', -520, -518, '', 'Zc 1:1; 7:1'],
    ['Malaquias', -445, -420, '', 'Ml 1:1', 'O último profeta do Antigo Testamento. Período aproximado: o tempo de Neemias, cujos problemas (Ne 13) são os mesmos que Malaquias denuncia.'],
    ['João Batista', 26, 29, '', 'Lc 3:1-3; 16:16', 'O último dos profetas antes do Reino (Mt 11:13).'],
  ],
};
// Apóstolos: da chamada (ou do Pentecostes) até a morte; fora do Novo Testamento, as datas vêm da tradição.
// Pais da Igreja: tempo de vida aproximado.
Object.assign(PESSOAS, {
  apostolos: [
    // Tempo de vida. Sem nascimento conhecido, a barra começa na chamada (30 d.C.).
    ['Pedro', -1, 64, '', 'Mt 4:18; Mc 1:30; Jo 21:18-19', 'Já era casado na chamada (Mc 1:30): o nascimento é estimado. Segundo a tradição, crucificado em Roma sob Nero.'],
    ['André', 30, 60, '', 'Jo 1:40-42', 'Nascimento desconhecido: a barra começa na chamada. Segundo a tradição, morto em Patras, na Grécia.'],
    ['Tiago, filho de Zebedeu', 30, 44, '', 'Mt 4:21; At 12:1-2', 'Nascimento desconhecido: a barra começa na chamada. O primeiro apóstolo martirizado, por Herodes Agripa I.'],
    ['João', 6, 100, '', 'Mt 4:21; Ap 1:9', 'Segundo a tradição, o mais novo dos Doze; Ireneu diz que viveu até o tempo de Trajano. O nascimento é estimado. Escreve o Apocalipse em Patmos, por volta de 95.'],
    ['Filipe', 30, 80, '', 'Jo 1:43', 'Nascimento desconhecido: a barra começa na chamada. Segundo a tradição, morto em Hierápolis.'],
    ['Tomé', 30, 72, '', 'Jo 20:24-29', 'Nascimento desconhecido: a barra começa na chamada. Segundo a tradição, levou o evangelho à Índia.'],
    ['Mateus', 30, 70, '', 'Mt 9:9', 'Nascimento desconhecido: a barra começa na chamada. Tradição incerta sobre o fim da vida.'],
    ['Matias', 33, null, '', 'At 1:21-26', 'Escolhido no lugar de Judas; seguia Jesus desde o batismo de João. O ponto marca a escolha dele: a Bíblia não diz quando nasceu nem quando morreu, e a tradição diverge.'],
    ['Tiago, irmão do Senhor', -2, 62, '', 'Mt 13:55; At 15:13; Gl 1:19', 'Líder da igreja em Jerusalém; morto em 62, segundo Josefo (Antiguidades 20.200). O nascimento é estimado.'],
    ['Judas, irmão do Senhor', 0, 70, '', 'Mt 13:55; Jd 1', 'Autor da carta de Judas, “irmão de Tiago”. Segundo Hegesipo (em Eusébio), os netos dele foram levados a Domiciano. Datas estimadas.'],
    ['Estêvão', 34, null, '', 'At 7', 'O primeiro mártir. O ponto marca o martírio: não se sabe quando nasceu.'],
    ['Paulo', 5, 67, '', 'At 7:58; 9; Fm 9; 2 Tm 4:6-8', 'Era “jovem” na morte de Estêvão e se diz “velho” por volta de 60: o nascimento é estimado. Morto em Roma, segundo a tradição.'],
    ['Simeão, filho de Clopas', -13, 107, '120 anos', 'Jo 19:25', 'Tradição (Hegesipo, em Eusébio): primo de Jesus, pois Clopas era irmão de José; segundo bispo de Jerusalém, martirizado sob Trajano com 120 anos.'],
  ],
  sacerdotes: [
    // Sumos sacerdotes: tempo no cargo, aproximado. Eli também está entre os juízes.
    ['Arão', -1446, -1406, '', 'Êx 28:1; Nm 20:28; 33:38-39', 'Primeiro sumo sacerdote: do Êxodo à morte no monte Hor.'],
    ['Eleazar', -1406, -1390, '', 'Nm 20:28; Js 24:33', 'Filho de Arão; morre logo depois de Josué.'],
    ['Fineias', -1390, -1370, '', 'Jz 20:27-28', 'Filho de Eleazar; recebe a aliança do sacerdócio perpétuo (Nm 25:13).'],
    ['Eli', -1144, -1104, '', '1 Sm 1:9; 4:18', 'Sacerdote em Siló, da linha de Itamar (1 Cr 24:3).'],
    ['Aimeleque', -1020, -1015, '', '1 Sm 21:1; 22:9-19', 'Sacerdote de Nobe, morto por ordem de Saul.'],
    ['Abiatar', -1015, -970, '', '1 Sm 22:20; 1 Rs 2:26-27', 'Escapa de Saul e serve Davi. Salomão o depõe, cumprindo a palavra contra a casa de Eli.'],
    ['Zadoque', -1000, -960, '', '2 Sm 8:17; 1 Rs 1:39; 2:35', 'Unge Salomão. Com ele o sacerdócio fica na linha de Eleazar.'],
    ['Azarias, neto de Zadoque', -960, -940, '', '1 Rs 4:2; 1 Cr 6:10'],
    ['Joiada', -841, -800, '', '2 Rs 11-12; 2 Cr 24:15-16', 'Salva o menino Joás de Atalia. Morre com 130 anos.'],
    ['Zacarias, filho de Joiada', -800, -797, '', '2 Cr 24:20-22', 'Apedrejado no pátio do templo por ordem de Joás.'],
    ['Azarias (tempo de Uzias)', -750, null, '', '2 Cr 26:17-20', 'Resiste ao rei Uzias, que fica leproso. O ponto marca o episódio: não se sabe quanto tempo serviu.'],
    ['Urias', -734, -716, '', '2 Rs 16:10-16; Is 8:2', 'Copia o altar de Damasco para o rei Acaz. Período aproximado: de Is 8:2 (por volta de 734 a.C.) ao fim do reinado de Acaz.'],
    ['Azarias (tempo de Ezequias)', -715, null, '', '2 Cr 31:10', 'Sumo sacerdote no começo do reinado de Ezequias. O ponto marca essa menção: não se sabe quanto tempo serviu.'],
    ['Hilquias', -622, null, '', '2 Rs 22:4-14', 'Acha o livro da Lei no 18º ano de Josias. O ponto marca o episódio: não se sabe quanto tempo serviu.'],
    ['Seraías', -600, -586, '', '2 Rs 25:18-21', 'Morto por Nabucodonosor em Ribla.'],
    ['Josué (Jesua)', -538, -510, '', 'Ed 3:2; Ag 1:1; Zc 3', 'Filho de Jeozadaque; primeiro sumo sacerdote da volta do exílio.'],
    ['Joiaquim', -510, -470, '', 'Ne 12:10, 12, 26'],
    ['Eliasibe', -470, -430, '', 'Ne 3:1; 13:4', 'Reconstrói a Porta das Ovelhas no tempo de Neemias.'],
    ['Joiada (depois do exílio)', -430, -410, '', 'Ne 12:10; 13:28'],
    ['Jônatas (Joanã)', -410, -370, '', 'Ne 12:11, 22', 'Os papiros de Elefantina (407 a.C.) citam o sumo sacerdote Joanã em Jerusalém.'],
    ['Jadua', -370, -320, '', 'Ne 12:11, 22', 'Último sumo sacerdote listado no Antigo Testamento. Josefo conta que recebeu Alexandre, o Grande.'],
    ['Anás', 6, 15, '', 'Lc 3:2; Jo 18:13, 24', 'Datas de Josefo. Depois de deixar o cargo, segue influente: cinco filhos e o genro, Caifás, foram sumos sacerdotes.'],
    ['Caifás', 18, 36, '', 'Mt 26:3, 57; Jo 11:49-51', 'Genro de Anás. Datas de Josefo.'],
    ['Ananias, filho de Nedebeu', 47, 59, '', 'At 23:2; 24:1', 'Manda bater em Paulo.'],
  ],
  pais: [
    ['Clemente de Roma', 35, 99, '', '', 'Escreve aos coríntios por volta de 96.'],
    ['Inácio de Antioquia', 35, 108, '', '', 'Martirizado em Roma; escreve sete cartas no caminho.'],
    ['Policarpo de Esmirna', 69, 155, '', '', 'Discípulo do apóstolo João; martirizado em Esmirna.'],
    ['Papias de Hierápolis', 60, 130, '', '', 'Pré-milenista; segundo Ireneu, ouviu João.'],
    ['Justino Mártir', 100, 165, '', '', 'Pré-milenista (Diálogo com Trifão).'],
    ['Ireneu de Lião', 130, 202, '', '', 'Discípulo de Policarpo; pré-milenista (Contra as heresias).'],
    ['Clemente de Alexandria', 150, 215, '', '', ''],
    ['Tertuliano', 155, 220, '', '', ''],
    ['Hipólito de Roma', 170, 235, '', '', 'Discípulo de Ireneu; escreve sobre o Anticristo.'],
    ['Orígenes', 185, 253, '', '', 'Leitura alegórica das Escrituras.'],
    ['Cipriano de Cartago', 200, 258, '', '', ''],
    ['Vitorino de Petávio', 250, 304, '', '', 'Autor do comentário latino mais antigo do Apocalipse.'],
    ['Lactâncio', 250, 325, '', '', ''],
    ['Eusébio de Cesareia', 263, 339, '', '', 'Historiador da Igreja.'],
    ['Atanásio', 296, 373, '', '', 'Sua carta de 367 lista os 27 livros do Novo Testamento.'],
    ['João Crisóstomo', 347, 407, '', '', ''],
    ['Jerônimo', 347, 420, '', '', 'Traduz a Vulgata.'],
    ['Agostinho', 354, 430, '', '', 'A Cidade de Deus: lê o Milênio como a era da Igreja.'],
  ],
});
for (const [faixa, lista] of Object.entries(PESSOAS)) for (const [nome, de, ate, dur, ref, nota] of lista)
  EVENTOS.push({ faixa, nome, de, ...(ate != null && { ate }), ...(dur && { data: faixa === 'juizes' ? 'julgou ' + dur : dur }), cert: 'aprox', ref: ref || undefined, nota: nota || undefined });
for (const [faixa, lista] of Object.entries(REIS)) for (const [nome, de, ate, idade, dur, ref, nota] of lista) {
  const anos = ate - de < 1 ? `${-de} a.C.` : `${-de}–${-ate} a.C.`;
  EVENTOS.push({ faixa, nome, de, ate, data: /^\d/.test(dur) ? 'reinou ' + dur : dur, cert: 'aprox', ref,
    nota: `Reinado: ${anos}` + (idade != null ? ` Subiu ao trono com ${idade} anos (nasceu por volta de ${-(de - idade)} a.C.).` : '') + (nota ? ' ' + nota : '') });
}
// Reis de Judá também em "Tempo de vida": idade ao subir ao trono + reinado. Ficam de fora os que não morreram no fim do reinado
// (Jeoacaz, levado ao Egito; Joaquim e Zedequias, levados à Babilônia) e os sem idade no texto (Saul, Salomão, Abias, Asa, Atalia).
for (const [nome, de, ate, idade, dur, ref] of REIS.reisjuda) if (idade != null && !['Jeoacaz', 'Joaquim', 'Zedequias'].includes(nome))
  EVENTOS.push({ faixa: 'genea', nome, de: de - idade, ate, data: `${Math.round(ate - de + idade)} anos`, cert: 'aprox', ref,
    nota: `Rei de Judá. Subiu ao trono com ${idade} anos e reinou ${dur}: nasceu por volta de ${-(de - idade)} e morreu por volta de ${-Math.round(ate)} a.C. (cronologia de Thiele).` });
// ---- descrição de cada item ao clicar (pedido do autor, 13/12/2026: "se a coisa tem ali, deve ter o significado") ----
// chave 'faixa|nome'; o texto vem antes da nota que o item já tinha. Fonte: a passagem citada; o que é história fora da Bíblia não leva referência bíblica.
const DESCR = {
  'marcos|Dilúvio': 'Deus manda o dilúvio sobre a terra e salva Noé, a família dele e os animais na arca (Gn 6–8). Depois faz aliança com Noé, com o arco-íris como sinal (Gn 9:8-17).',
  'marcos|Davi': 'Segundo rei de Israel, da tribo de Judá. Deus promete que o trono dele duraria para sempre (2 Sm 7:12-16), promessa que se cumpre em Jesus, o Filho de Davi (Lc 1:32-33).',
  'marcos|Encarnação de Jesus': 'O Filho de Deus se faz homem e nasce de Maria, em Belém (Lc 2:1-7; Jo 1:14), antes da morte de Herodes (Mt 2:1, 19).',
  'marcos|Fim do Milênio': 'Terminam os mil anos do reino de Cristo. Satanás é solto por pouco tempo e depois lançado no lago de fogo (Ap 20:7-10).',
  'marcos|Eternidade': 'O novo céu e a nova terra: Deus habita com o seu povo, e não há mais morte, nem choro, nem dor (Ap 21:1-4).',
  'israel|Nascimento de Ismael': 'Filho de Abraão com Agar, serva de Sara (Gn 16:15).',
  'israel|Nascimento de Isaque': 'O filho da promessa, de Abraão e Sara (Gn 21:1-3).',
  'israel|Nascimento de Jacó': 'Filho de Isaque e Rebeca, gêmeo de Esaú. Deus depois muda o nome dele para Israel (Gn 25:24-26; 32:28).',
  'israel|José vendido para o Egito': 'Com inveja, os irmãos vendem José a mercadores que o levam para o Egito (Gn 37:26-28).',
  'israel|40 anos no deserto': 'O povo se recusa a entrar em Canaã, e Deus o faz andar 40 anos no deserto até morrer aquela geração (Nm 14:33-34). Nesse tempo Deus o sustenta com o maná (Dt 8:2-4).',
  'israel|Tempo dos juízes': 'Entre Josué e os reis, Deus levanta juízes para livrar o povo dos opressores sempre que ele clama (Jz 2:16-19).',
  'israel|Reino unido: Saul, Davi e Salomão': 'As doze tribos sob um só rei. Com Davi, Jerusalém vira a capital (2 Sm 5:6-9); com Salomão, ganha o templo.',
  'israel|Templo de Salomão construído': 'Salomão constrói em Jerusalém a casa de Deus que Davi quis fazer (1 Rs 6; 8:17-20).',
  'israel|Reinos divididos: Israel e Judá': 'Depois de Salomão, dez tribos formam o reino de Israel, ao norte; Judá e Benjamim ficam com os reis da casa de Davi, ao sul (1 Rs 12:16-21). Israel cai em 722 a.C., e Judá em 586.',
  'israel|Decreto de Ciro e retorno': 'Ciro, rei da Pérsia, autoriza os judeus a voltar e reconstruir o templo, como Isaías tinha anunciado (Ed 1:1-4; Is 44:28). A primeira leva volta com Zorobabel (Ed 2:1-2).',
  'israel|Herodes reforma o templo': 'Herodes, o Grande, amplia e embeleza o segundo templo; a obra ainda seguia nos dias de Jesus: “em 46 anos foi edificado este templo” (Jo 2:20).',
  'israel|Babilônia destrói o templo': 'Nabucodonosor toma Jerusalém, queima o templo e leva o povo para a Babilônia, no 11º ano de Zedequias (2 Rs 25:1-11).',
  'israel|Domo da Rocha': 'Santuário islâmico construído sobre o monte do templo, em Jerusalém, pelo califa omíada Abd al-Malik (terminado por volta de 691).',
  'israel|Revolta de Bar Kochba e dispersão': 'Segunda grande revolta judaica contra Roma (132–135), liderada por Simão bar Kochba.',
  'israel|Purificação do templo': 'Três anos depois de Antíoco IV profanar o templo, Judas Macabeu o purifica e o dedica de novo (1 Mc 4:36-59). Daí vem a festa da Dedicação (Jo 10:22).',
  'israel|Jerusalém sob domínio islâmico': 'Os árabes tomam Jerusalém em 638, no califado de Omar; o domínio passa depois aos turcos otomanos e acaba com a chegada dos britânicos, em 1917.',
  'israel|Estado de Israel': 'Proclamado em 14 de maio de 1948: o povo judeu volta a ter um Estado na terra depois de quase dois mil anos.',
  'israel|Destruição do segundo templo': 'Em 70 d.C., Roma destrói o templo, como Jesus tinha anunciado (Mt 24:1-2).',
  'divisoes|Alexandre': 'Alexandre, o Grande, conquista o Império Persa e chega à Índia. Morre em 323 a.C., e o reino se divide entre os generais dele (Dn 8:5-8, 21-22; 11:3-4).',
  'divisoes|Selêucidas': 'Dinastia de Seleuco, general de Alexandre, com sede na Síria: o “rei do norte” de Dn 11. Antíoco IV é dessa linha. Roma a encerra em 63 a.C.',
  'divisoes|Ptolomeus': 'Dinastia de Ptolomeu, general de Alexandre, no Egito: o “rei do sul” de Dn 11. Cleópatra VII foi a última; Roma toma o Egito em 30 a.C.',
  'divisoes|Império Romano': 'Roma toma a Síria em 64 a.C., encerra os selêucidas em 63 a.C. e toma o Egito em 30 a.C., a parte ocidental da herança de Alexandre. A região segue grega na língua e na cultura (veja a Grécia tracejada).',
  'divisoes|Roma do Ocidente': 'A metade ocidental, de língua latina, com sede em Roma e depois em Ravena. Cai em 476, quando o último imperador do Ocidente é deposto.',
  'divisoes|Bizâncio': 'A metade oriental, com capital em Constantinopla: um império grego em essência; Heráclio faz do grego a língua oficial no início do século VII. Perde a Síria e o Egito para o Islã nos anos 630 e 640, e cai em 1453, quando os otomanos tomam Constantinopla.',
  'mdaniel|O Império Romano se divide': 'Com a morte de Teodósio, em 395, o império fica dividido de vez entre os dois filhos dele: o Ocidente, com Honório, e o Oriente, com Arcádio.',
  'mdaniel|Cai Roma do Ocidente': 'Em 476, Odoacro depõe Rômulo Augústulo, o último imperador do Ocidente. O Oriente dura quase mil anos a mais.',
  'mdaniel|Os otomanos tomam Constantinopla': 'Em 1453, Constantinopla, a capital grega do Oriente, cai diante dos otomanos e vira Istambul, que seria a sede do califado até 1924.',
  'divisoes|Omíadas': 'Primeira dinastia de califas que passa de pai para filho, com sede em Damasco. O império vai da Espanha à Ásia Central.',
  'divisoes|Abássidas': 'Dinastia de califas que derruba os omíadas e leva a capital para Bagdá. Termina quando os mongóis tomam Bagdá, em 1258.',
  'divisoes|Fatímidas': 'Califado xiita com sede no Cairo, cidade que eles fundam; domina o Egito e o norte da África até Saladino.',
  'divisoes|Safávidas': 'Dinastia que governa a Pérsia e faz do xiismo a religião oficial do Irã.',
  'divisoes|Otomanos': 'Império turco que toma Constantinopla em 1453. Os sultões assumem o título de califa depois de conquistar o Egito (1517); o califado é abolido em 1924.',
  'mdaniel|Sonho da estátua': 'Nabucodonosor sonha com uma estátua de ouro, prata, bronze e ferro que uma pedra derruba. Daniel explica: são reinos que se sucedem, até o reino de Deus (Dn 2:31-45).',
  'mdaniel|Visão dos animais': 'Daniel vê quatro animais que sobem do mar, que são quatro reinos, e o Filho do Homem, que recebe o reino eterno (Dn 7).',
  'mdaniel|Visão do carneiro e do bode': 'O carneiro de dois chifres é a Medo-Pérsia; o bode é a Grécia, cujo grande chifre se quebra e dá lugar a quatro (Dn 8:20-22).',
  'mdaniel|Ciro toma a Babilônia': 'Na noite do banquete de Belsazar, a Babilônia cai diante dos medos e persas (Dn 5:30-31), em 539 a.C.',
  'mdaniel|Alexandre vence em Gaugamela': 'Em 331 a.C., Alexandre derrota Dario III, e o Império Persa acaba: o bode vence o carneiro (Dn 8:5-7).',
  'mdaniel|Antíoco IV profana o templo': 'Antíoco IV Epífanes põe um altar pagão no templo de Jerusalém, em 167 a.C. (1 Mc 1:54).',
  'mdaniel|Morre Maomé; começa o califado': 'Maomé morre em 632, e Abu Bakr se torna o primeiro califa. Em poucos anos os exércitos islâmicos tomam a Síria, o Egito e a Pérsia.',
  'mdaniel|Karbala: sunitas e xiitas se separam': 'Em 680, Hussein, neto de Maomé, é morto em Karbala pelas tropas omíadas. A partir daí se firma a divisão entre sunitas e xiitas.',
  'mdaniel|Abolição do califado otomano': 'Em 1924, a Turquia de Atatürk abole o califado.',
  'migrejas|Pentecostes': 'O Espírito Santo desce sobre os discípulos em Jerusalém, e cerca de três mil pessoas se convertem (At 2:1-4, 41). Começa a era de Éfeso.',
  'migrejas|Morte do apóstolo João': 'Segundo Ireneu, João vive em Éfeso até o tempo de Trajano: o último dos apóstolos. Fecha a era de Éfeso e abre a de Esmirna.',
  'migrejas|Edito de Milão': 'Em 313, Constantino e Licínio dão liberdade de culto aos cristãos, e a perseguição acaba. Abre a era de Pérgamo.',
  'migrejas|Gregório Magno eleito papa': 'Gregório é eleito bispo de Roma em 590. Abre a era de Tiatira, a do papado medieval.',
  'migrejas|95 teses de Lutero': 'Em 1517, Lutero publica em Wittenberg 95 teses contra a venda de indulgências, e começa a Reforma. Abre a era de Sardes.',
  'migrejas|Missão Dinamarquesa-Halle': 'Em 1706 chegam a Tranquebar, na Índia, Ziegenbalg e Plütschau, os primeiros missionários protestantes enviados para fora da Europa. Abre a era de Filadélfia, a das missões.',
  'migrejas|“Acres de Diamantes”, de Conwell': 'Palestra de Russell Conwell, repetida milhares de vezes nos Estados Unidos, que ensinava que enriquecer é dever do cristão. Abre a era de Laodiceia.',
  'autog|Autógrafos': 'Os manuscritos originais, escritos pelos próprios autores do Novo Testamento. Nenhum sobreviveu: o texto chega até nós por cópias.',
  'latina|Vetus Latina ★': 'As primeiras traduções da Bíblia para o latim, feitas no norte da África e na Itália, antes de Jerônimo.',
  'latina|Vulgata ★': 'Tradução latina de Jerônimo, pedida pelo bispo Dâmaso de Roma. Foi a Bíblia da Igreja do Ocidente por mais de mil anos.',
  'latina|Códice de Beza': 'Manuscrito em grego e latim, com texto do tipo ocidental, que difere muito dos outros, sobretudo em Atos. Teodoro de Beza o deu à Universidade de Cambridge em 1581.',
  'latina|Gutenberg ★': 'O primeiro grande livro impresso com tipos móveis, em Mainz: a Vulgata.',
  'latina|Figueiredo': 'O padre português Antônio Pereira de Figueiredo traduz a Bíblia inteira a partir da Vulgata.',
  'latina|Matos Soares': 'Tradução católica do padre português Manuel de Matos Soares.',
  'bizant|Comentário de André ★': 'André, bispo de Cesareia da Capadócia, escreve o comentário grego do Apocalipse mais usado no Oriente; muitos manuscritos do Apocalipse chegaram até nós junto com ele.',
  'bizant|Minúsculos ★': 'Manuscritos gregos escritos em letra minúscula cursiva, a partir do séc. IX. São a grande maioria dos manuscritos do Novo Testamento, quase todos de texto bizantino.',
  'bizant|Reuchlin ★': 'O manuscrito do Apocalipse que Erasmo pediu emprestado a Johannes Reuchlin para a primeira edição do Novo Testamento grego. Faltavam nele os últimos versículos.',
  'bizant|Lecionários': 'Livros de leitura para o culto: trechos do Novo Testamento na ordem do calendário da Igreja, e não na ordem dos livros. A maioria segue o texto bizantino.',
  'bizant|Queda de Constantinopla': 'Em 1453, os otomanos tomam Constantinopla, e o Império Bizantino acaba. Estudiosos gregos levam manuscritos para o Ocidente.',
  'bizant|Complutense ★': 'Bíblia em várias línguas feita em Alcalá de Henares (Complutum), na Espanha, a pedido do cardeal Cisneros. O Novo Testamento grego foi impresso em 1514, mas só circulou em 1522.',
  'bizant|Erasmo ★': 'Erasmo de Roterdã publica em 1516 o primeiro Novo Testamento grego posto à venda.',
  'bizant|Estienne ★': 'Robert Estienne, impressor de Paris, publica o Novo Testamento grego; a edição de 1551 é a primeira dividida em versículos.',
  'bizant|Beza ★': 'Teodoro de Beza, sucessor de Calvino em Genebra, publica várias edições do Novo Testamento grego; elas servem de base à King James.',
  'bizant|King James ★': 'A Bíblia inglesa de 1611, feita a mando do rei Jaime I, a partir do texto grego de Estienne e Beza.',
  'bizant|Elzevir (TR) ★': 'Edição grega dos irmãos Elzevir, de Leiden (1633). O prefácio fala do “texto recebido por todos”, e daí vem o nome Textus Receptus.',
  'bizant|Almeida ★': 'João Ferreira de Almeida, português que viveu na Ásia, faz a primeira tradução da Bíblia para o português a partir das línguas originais; o Novo Testamento sai em 1681.',
  'bizant|ARC': 'Almeida Revista e Corrigida.',
  'bizant|ACF': 'Almeida Corrigida Fiel.',
  'bizant|BKJ': 'Bíblia King James em português.',
  'bizant|BLIVRE': 'Bíblia Livre, tradução em português de uso livre.',
  'alex|Papiros P52, P66, P75': 'Papiros gregos achados no Egito. O P52, com versículos de João 18, é o fragmento mais antigo do Novo Testamento que se conhece; o P66 e o P75 trazem boa parte de João e de Lucas.',
  'alex|P47, P115 ★': 'Papiros do Apocalipse. O P47 traz Ap 9–17; o P115 é o fragmento em que o número da besta aparece como 616.',
  'alex|Sinaítico ★': 'Manuscrito grego do séc. IV com o Novo Testamento completo, achado por Tischendorf no mosteiro de Santa Catarina, no Sinai.',
  'alex|Vaticano': 'Manuscrito grego do séc. IV guardado na Biblioteca do Vaticano. Falta o fim do Novo Testamento, e o Apocalipse com ele.',
  'alex|Versões siríaca e copta': 'Traduções antigas do Novo Testamento para o siríaco (Síria e Mesopotâmia) e para o copta (Egito).',
  'alex|Alexandrino ★': 'Manuscrito grego do séc. V, levado de Alexandria para a Inglaterra; está na Biblioteca Britânica. É um dos melhores testemunhos do texto do Apocalipse.',
  'alex|Efrém ★': 'Manuscrito do séc. V cujo texto bíblico foi raspado para copiar por cima sermões de Efrém, o Sírio. Tischendorf o decifrou.',
  'alex|Lachmann ★': 'Karl Lachmann publica em 1831 a primeira edição grega que deixa o Textus Receptus e segue só os manuscritos mais antigos.',
  'alex|Tischendorf ★': 'Constantin von Tischendorf, que achou o Sinaítico, publica edições críticas do Novo Testamento grego.',
  'alex|Westcott-Hort ★': 'Edição grega de B. F. Westcott e F. J. A. Hort (1881), que dá mais peso ao Vaticano e ao Sinaítico.',
  'alex|Nestle-Aland ★': 'A edição crítica padrão do Novo Testamento grego, com as variantes dos manuscritos; começou com Eberhard Nestle, em 1898.',
  'alex|TB': 'Tradução Brasileira.',
  'alex|ARA': 'Almeida Revista e Atualizada.',
  'alex|Ave-Maria': 'Bíblia católica da Editora Ave-Maria.',
  'alex|Pastoral': 'Bíblia Sagrada Edição Pastoral, católica.',
  'alex|NTLH': 'Nova Tradução na Linguagem de Hoje, em português simples.',
  'alex|NVI': 'Nova Versão Internacional.',
  'alex|KJA': 'King James Atualizada.',
  'alex|A21': 'Almeida Século 21.',
  'alex|NVT': 'Nova Versão Transformadora.',
  'alex|NAA': 'Nova Almeida Atualizada.',
  'juizes|Sangar': 'Filho de Anate; mata seiscentos filisteus com uma aguilhada de bois (Jz 3:31).',
  'juizes|Tolá': 'Da tribo de Issacar; julga Israel depois de Abimeleque, morando em Samir, nas montanhas de Efraim (Jz 10:1-2).',
  'juizes|Ibsã': 'De Belém; teve trinta filhos e trinta filhas (Jz 12:8-10).',
  'juizes|Elom': 'Da tribo de Zebulom (Jz 12:11-12).',
  'juizes|Abdom': 'De Piratom, em Efraim; teve quarenta filhos e trinta netos, que montavam setenta jumentos (Jz 12:13-15).',
  'profetas|Natã': 'Profeta na corte de Davi. Leva a promessa da casa eterna (2 Sm 7) e repreende Davi pelo pecado com Bate-Seba com a parábola da ovelha (2 Sm 12:1-14).',
  'profetas|Oseias': 'Profeta do reino do norte; o casamento dele com Gômer mostra a infidelidade de Israel e o amor de Deus (Os 1–3).',
  'profetas|Sofonias': 'Anuncia o Dia do Senhor sobre Judá e as nações (Sf 1:14-18).',
  'profetas|Zacarias': 'Profeta da volta do exílio, com Ageu; anima a reconstrução do templo e anuncia o rei que vem montado num jumento (Zc 9:9).',
  'sacerdotes|Azarias, neto de Zadoque': 'Sumo sacerdote no começo do reinado de Salomão (1 Rs 4:2).',
  'sacerdotes|Joiaquim': 'Filho de Josué (Jesua); sumo sacerdote nos dias de Esdras e Neemias (Ne 12:10, 26).',
  'sacerdotes|Joiada (depois do exílio)': 'Filho de Eliasibe. Um filho dele casou com a filha de Sambalate, e Neemias o expulsou (Ne 13:28).',
  'sacerdotes|Ananias, filho de Nedebeu': 'Sumo sacerdote que preside o Sinédrio quando Paulo é julgado (At 23:1-5) e depois o acusa diante de Félix (At 24:1).',
  'pais|Clemente de Alexandria': 'Mestre da escola cristã de Alexandria e professor de Orígenes; procura apresentar a fé cristã aos gregos instruídos.',
  'pais|Tertuliano': 'Escritor cristão de Cartago, o primeiro a escrever teologia em latim; é dele o termo “Trindade” em latim.',
  'pais|Cipriano de Cartago': 'Bispo de Cartago; martirizado na perseguição do imperador Valeriano.',
  'pais|Lactâncio': 'Professor de retórica que se converte; escreve As instituições divinas e é tutor de um filho de Constantino.',
  'pais|Eusébio de Cesareia': 'Bispo de Cesareia; a História Eclesiástica dele é a principal fonte sobre os três primeiros séculos da Igreja.',
  'pais|João Crisóstomo': 'Grande pregador e arcebispo de Constantinopla; “Crisóstomo” quer dizer “boca de ouro”. Morre no exílio.',
  'pais|Jerônimo': 'Estudioso do hebraico que viveu em Belém.',
  'reisjuda|Abias': 'Filho de Roboão; vence Jeroboão I em batalha (2 Cr 13).',
  'reisjuda|Asa': 'Tira os ídolos de Judá e depõe a avó, Maaca, por adorar Aserá (1 Rs 15:11-13).',
  'reisisr|Nadabe': 'Filho de Jeroboão I; morto por Baasa (1 Rs 15:25-28).',
  'reisisr|Baasa': 'Mata Nadabe e toda a casa de Jeroboão, e guerreia contra Asa, de Judá (1 Rs 15:27-32).',
  'reisisr|Elá': 'Filho de Baasa; morto por Zinri enquanto bebia (1 Rs 16:8-10).',
  'reisisr|Zinri': 'Chefe de carros que mata Elá; reina sete dias e morre no palácio que ele mesmo incendeia (1 Rs 16:15-18).',
  'reisisr|Tibni': 'Metade do povo o segue como rei contra Onri; ele morre, e Onri reina sozinho (1 Rs 16:21-22).',
  'reisisr|Acazias': 'Filho de Acabe; cai de uma janela e manda consultar Baal-Zebube, e Elias anuncia que ele vai morrer (2 Rs 1).',
  'reisisr|Jorão': 'Filho de Acabe; morto por Jeú no campo de Nabote (2 Rs 9:24-26).',
  'reisisr|Jeú': 'Ungido a mando de Eliseu; acaba com a casa de Acabe e com o culto a Baal em Israel (2 Rs 9–10).',
  'reisisr|Jeoacaz': 'Filho de Jeú; Israel fica sob a Síria, e ele pede socorro ao Senhor (2 Rs 13:1-5).',
  'reisisr|Jeoás': 'Visita Eliseu no leito de morte e vence a Síria três vezes (2 Rs 13:14-25).',
  'reisisr|Zacarias': 'Filho de Jeroboão II, o último da casa de Jeú; morto por Salum (2 Rs 15:8-12).',
  'reisisr|Salum': 'Mata Zacarias e reina um mês; morto por Menaém (2 Rs 15:13-15).',
  'reisisr|Menaém': 'Paga mil talentos de prata a Pul, rei da Assíria, para se manter no trono (2 Rs 15:19-20).',
  'reisisr|Pecaías': 'Filho de Menaém; morto por Peca (2 Rs 15:23-25).',
  'genea|Adão': 'O primeiro homem, formado do pó da terra (Gn 2:7).',
  // livros da Bíblia: do que trata cada um
  'escrita|Gênesis': 'A Criação, a queda, o Dilúvio e os patriarcas: Abraão, Isaque, Jacó e José.',
  'escrita|Êxodo': 'A saída do Egito, a Lei no Sinai e a construção do tabernáculo.',
  'escrita|Levítico': 'Os sacrifícios, o sacerdócio e as leis de santidade, com o Dia da Expiação (Lv 16).',
  'escrita|Números': 'Os censos do povo e os 40 anos no deserto, do Sinai às campinas de Moabe.',
  'escrita|Deuteronômio': 'Os discursos de Moisés antes da entrada em Canaã: a Lei repetida para a nova geração.',
  'escrita|Josué': 'A conquista de Canaã e a divisão da terra entre as tribos.',
  'escrita|Juízes': 'Os ciclos de pecado, opressão e livramento entre Josué e os reis.',
  'escrita|Rute': 'A moabita que segue Noemi e se casa com Boaz; bisavó de Davi.',
  'escrita|1 e 2 Samuel': 'De Samuel e Saul ao reinado de Davi.',
  'escrita|1 e 2 Reis': 'De Salomão à queda de Jerusalém: os reis de Israel e de Judá.',
  'escrita|1 e 2 Crônicas': 'A história de Adão ao decreto de Ciro, contada a partir de Davi, do templo e dos reis de Judá.',
  'escrita|Esdras': 'A volta do exílio, a reconstrução do templo e a reforma de Esdras.',
  'escrita|Neemias': 'A reconstrução das muralhas de Jerusalém e a renovação da aliança.',
  'escrita|Ester': 'A judia que se torna rainha da Pérsia e livra o povo do plano de Hamã; dá origem à festa de Purim.',
  'escrita|Jó': 'O sofrimento do justo e o encontro de Jó com Deus.',
  'escrita|Salmos': 'Os 150 cânticos e orações de Israel.',
  'escrita|Provérbios': 'Ditos de sabedoria para a vida diária: “o temor do Senhor é o princípio do saber” (Pv 1:7).',
  'escrita|Eclesiastes': 'A vaidade de tudo “debaixo do sol” e o dever de temer a Deus (Ec 12:13).',
  'escrita|Cânticos': 'Poema de amor entre o noivo e a noiva.',
  'escrita|Isaías': 'Juízo e consolo: anuncia o Emanuel, o Servo sofredor e os novos céus e a nova terra (Is 7:14; 53; 65:17).',
  'escrita|Jeremias': 'Avisa Judá da queda diante da Babilônia e anuncia 70 anos de exílio e a nova aliança (Jr 25:11; 31:31).',
  'escrita|Lamentações': 'Cinco lamentos pela destruição de Jerusalém; a tradição o atribui a Jeremias.',
  'escrita|Ezequiel': 'Profeta entre os exilados: a glória de Deus que deixa o templo, os ossos secos e o novo templo (Ez 10; 37; 40–48).',
  'escrita|Daniel': 'Histórias de Daniel na corte da Babilônia e da Pérsia, e as visões dos reinos e das 70 semanas.',
  'escrita|Oseias': 'O amor fiel de Deus por Israel, infiel como uma esposa adúltera.',
  'escrita|Joel': 'A praga de gafanhotos como aviso do Dia do Senhor e a promessa do Espírito (Jl 2:28-32; At 2:16-21).',
  'escrita|Amós': 'O pastor de Tecoa que denuncia a injustiça no reino do norte (Am 1:1; 5:24).',
  'escrita|Obadias': 'Juízo contra Edom, que se alegrou com a queda de Jerusalém.',
  'escrita|Jonas': 'O profeta foge de Deus, é engolido por um grande peixe e prega em Nínive, que se arrepende.',
  'escrita|Miqueias': 'Juízo sobre Samaria e Jerusalém; anuncia que o governante de Israel nasceria em Belém (Mq 5:2).',
  'escrita|Naum': 'Anuncia a queda de Nínive, capital da Assíria.',
  'escrita|Habacuque': 'O profeta pergunta por que o mal prospera, e Deus responde: “o justo viverá pela fé” (Hc 2:4).',
  'escrita|Sofonias': 'O Dia do Senhor sobre Judá e as nações, e a restauração do remanescente.',
  'escrita|Ageu': 'Chama o povo que voltou do exílio a reconstruir o templo.',
  'escrita|Zacarias': 'Visões que animam a reconstrução e anunciam o rei que vem montado num jumento (Zc 9:9).',
  'escrita|Malaquias': 'Repreende sacerdotes e povo e anuncia o mensageiro que prepara o caminho e a volta de Elias (Ml 3:1; 4:5).',
  'escrita|Tiago': 'Carta de Tiago, irmão do Senhor: a fé se mostra nas obras (Tg 2:17).',
  'escrita|Gálatas': 'Paulo defende que o homem é justificado pela fé em Cristo, e não pelas obras da Lei (Gl 2:16).',
  'escrita|1 e 2 Tessalonicenses': 'Cartas de Paulo sobre a volta de Jesus, o arrebatamento (1 Ts 4:13-18) e o homem da iniquidade (2 Ts 2).',
  'escrita|Mateus': 'O evangelho que apresenta Jesus como o Messias, filho de Davi, que cumpre as profecias.',
  'escrita|Marcos': 'O evangelho mais curto, centrado nos feitos de Jesus; a tradição (Papias) o liga à pregação de Pedro.',
  'escrita|1 Coríntios': 'Paulo corrige divisões e desordens na igreja de Corinto; traz o capítulo do amor (13) e o da ressurreição (15).',
  'escrita|2 Coríntios': 'Paulo defende o seu ministério e fala do poder de Deus na fraqueza (2 Co 12:9).',
  'escrita|Romanos': 'A exposição mais completa do evangelho por Paulo: a justiça de Deus pela fé, e o lugar de Israel (Rm 9–11).',
  'escrita|Lucas': 'Evangelho que Lucas escreve a partir de testemunhas (Lc 1:1-4), com o nascimento de Jesus e muitas parábolas.',
  'escrita|Efésios, Filipenses, Colossenses, Filemom': 'Cartas de Paulo preso: a Igreja como corpo de Cristo, a alegria na prisão, a supremacia de Cristo e o pedido por Onésimo.',
  'escrita|Atos': 'A expansão da Igreja pelo Espírito Santo, de Jerusalém a Roma; escrito por Lucas (At 1:1-8).',
  'escrita|1 Timóteo e Tito': 'Cartas de Paulo a dois colaboradores sobre a ordem nas igrejas e as qualidades dos líderes.',
  'escrita|1 Pedro': 'Pedro anima cristãos que sofrem perseguição.',
  'escrita|2 Pedro': 'Pedro alerta contra falsos mestres e fala da volta do Senhor: “um dia é como mil anos” (2 Pe 3:8).',
  'escrita|2 Timóteo': 'Paulo, preso e perto da morte, encoraja Timóteo a guardar a fé (2 Tm 4:6-8).',
  'escrita|Hebreus': 'Cristo é maior que os anjos, que Moisés e que o sacerdócio de Arão; a fé dos antigos (Hb 11).',
  'escrita|Judas': 'Carta de Judas, irmão de Tiago, contra falsos mestres; cita a profecia de Enoque (Jd 14-15).',
  'escrita|João': 'O evangelho escrito “para que creiais que Jesus é o Cristo, o Filho de Deus” (Jo 20:31).',
  'escrita|1, 2 e 3 João': 'Cartas de João sobre o amor, a verdade e o anticristo (1 Jo 2:18-22).',
  'escrita|Apocalipse': 'A revelação de Jesus Cristo a João: as cartas às sete igrejas, os selos, as trombetas e as taças, a volta de Jesus, o Milênio e a nova Jerusalém.',
  'igrejas|Sardes': 'Ap 3:1-6: “tens nome de que vives, e estás morto”; um remanescente “não contaminou as suas vestes”.',
  'juizes|Otniel': 'Sobrinho de Calebe e primeiro juiz; livra Israel de Cusã-Risataim (Jz 3:9-11).',
  'juizes|Eúde': 'Benjamita canhoto que mata Eglom, rei de Moabe (Jz 3:15-30).',
  'juizes|Débora e Baraque': 'Débora, profetisa e juíza, chama Baraque para lutar contra Sísera, chefe do exército de Jabim (Jz 4–5).',
  'juizes|Gideão': 'Com 300 homens, vence os midianitas (Jz 7).',
  'juizes|Jair': 'Teve trinta filhos, que montavam trinta jumentos e tinham trinta cidades (Jz 10:3-5).',
  'sacerdotes|Caifás': 'Sumo sacerdote que preside o julgamento de Jesus e diz que convém que um homem morra pelo povo (Jo 11:49-50; Mt 26:57-66).',
  'pais|Orígenes': 'Mestre de Alexandria e de Cesareia, o estudioso cristão mais produtivo dos primeiros séculos; organizou a Héxapla, o Antigo Testamento em seis colunas.',
  'pais|Clemente de Roma': 'Bispo de Roma; a carta dele aos coríntios é um dos escritos cristãos mais antigos fora do Novo Testamento.',
};
// os doze filhos de Jacó ficam abaixo dele no Tempo de vida, mesmo nascidos mais de 80 anos depois (a regra de "mesma época" do mapa)
for (const e of EVENTOS) if (e.faixa === 'genea' && ['Rúben', 'Simeão', 'Levi', 'Judá', 'Dã', 'Naftali', 'Gade', 'Aser', 'Issacar', 'Zebulom', 'José', 'Benjamim'].includes(e.nome)) e.pai = 'Jacó';
for (const e of EVENTOS) { const d = DESCR[e.faixa + '|' + e.nome]; if (!d) continue;
  let n = e.nota || ''; if (e.faixa === 'escrita') n = n.replace(/^Escrita\. ?/, '').trim(), n = n ? 'Escrita: ' + n : '';
  e.nota = d + (n ? ' ' + n : ''); }

console.assert(EVENTOS.find(e => e.nome === 'Noé').de + 600 === -2303 && EVENTOS.find(e => e.faixa === 'genea' && e.nome === 'Abraão').de === -1951, 'Genealogia fora da cronologia do mapa');
// ---- Jesus em "Tempo de vida", em dourado (pedido do autor, 12/12/2026) ----
EVENTOS.push({ faixa: 'genea', nome: 'Jesus', de: -5, ate: 33, data: '33 anos', cert: 'aprox', ref: 'Mt 2:1; Lc 2:1-7; 3:23; Mt 27–28; At 1:9',
  nota: 'Nasce antes da morte de Herodes (4 a.C.); começa o ministério “com cerca de trinta anos” (Lc 3:23); morre e ressuscita por volta de 33 d.C. São as mesmas datas dos marcos “Encarnação de Jesus” e “Cruz e ressurreição”. Idade: cerca de 33 anos pela tradição (Lc 3:23 e uns três anos de ministério); pelas datas históricas (nascimento por volta de 4 a.C., morte em 33 d.C.), pode chegar a uns 37.' });
// ---- reformadores e precursores (pedido do autor, 12/12/2026). Fonte: história da Igreja (H); "c." = ano de nascimento aproximado ----
// [nome, nascimento, morte, idade, cert, nota]
// Epístola de Barnabé: é um texto, não uma pessoa (pedido do autor, 13/12/2026); fica na faixa da escrita, marcada como fora da Bíblia
EVENTOS.push({ faixa: 'escrita', nome: 'Epístola de Barnabé (fora da Bíblia)', de: 130, cert: 'trad', nota: 'Texto cristão antigo que não entrou na Bíblia; a data fica entre 70 e 135 d.C. Já lê os seis dias da Criação como seis mil anos.' });
// ---- Igreja medieval, entre Agostinho e Wycliffe (pedido do autor, 13/12/2026), na cor dos Pais da Igreja. Fonte: história da Igreja (H); "~" = nascimento aproximado ----
const MEDIEVAIS = [
  ['Bento de Núrsia', 480, 547, '~67 anos', 'aprox', 'Escreve a Regra de São Bento, base dos mosteiros do Ocidente. Nascimento por volta de 480.'],
  ['Gregório Magno', 540, 604, '~64 anos', 'aprox', 'Bispo de Roma de 590 a 604; envia missionários à Inglaterra (597). Nascimento por volta de 540.'],
  ['Beda, o Venerável', 673, 735, '~62 anos', 'aprox', 'Monge inglês; escreve a História Eclesiástica do Povo Inglês e espalha a contagem dos anos a partir de Cristo (d.C.). Nascimento por volta de 673.'],
  ['Anselmo de Cantuária', 1033, 1109, '~76 anos', 'aprox', 'Arcebispo de Cantuária; em “Por que Deus se fez homem” explica a cruz como satisfação pelo pecado. Nascimento por volta de 1033.'],
  ['Bernardo de Claraval', 1090, 1153, '63 anos', 'calc', 'Abade cisterciense, pregador e escritor de vida devocional; prega a Segunda Cruzada (1146).'],
  ['Joaquim de Fiore', 1135, 1202, '~67 anos', 'aprox', 'Abade calabrês; lê o Apocalipse e a história em três idades (do Pai, do Filho e do Espírito). Nascimento por volta de 1135.'],
  ['Francisco de Assis', 1181, 1226, '~45 anos', 'aprox', 'Deixa a riqueza da família e funda a ordem dos franciscanos, de pobreza e pregação. Nascimento em 1181 ou 1182.'],
  ['Tomás de Aquino', 1225, 1274, '~49 anos', 'aprox', 'Frade dominicano; a Suma Teológica une a fé cristã à filosofia de Aristóteles. Nascimento por volta de 1225.'],
];
for (const [nome, de, ate, data, cert, nota] of MEDIEVAIS) EVENTOS.push({ faixa: 'pais', nome, de, ate, data, cert, nota });
const REFORMADORES = [
  ['Pedro Valdo', 1140, 1205, '~65 anos', 'aprox', 'Precursor. Mercador de Lião que deixa os bens para pregar; os valdenses levam a Bíblia à língua do povo. Datas aproximadas.'],
  ['João Wycliffe', 1328, 1384, '~56 anos', 'aprox', 'Precursor. Professor em Oxford; dele saiu a primeira Bíblia inteira em inglês, traduzida da Vulgata (c. 1382). Nascimento entre 1320 e 1330.'],
  ['João Hus', 1372, 1415, '~43 anos', 'aprox', 'Precursor. Pregador em Praga, leitor de Wycliffe. Queimado no Concílio de Constança em 6 de julho de 1415. Nascimento por volta de 1370.'],
  ['Martinho Lutero', 1483, 1546, '62 anos', 'calc', 'Afixa as 95 teses em Wittenberg em 31 de outubro de 1517, data tomada como início da Reforma. Traduz o Novo Testamento para o alemão (1522) a partir do grego de Erasmo.'],
  ['Ulrico Zuínglio', 1484, 1531, '47 anos', 'calc', 'Reformador de Zurique. Morre na batalha de Kappel.'],
  ['Guilherme Tyndale', 1494, 1536, '~42 anos', 'aprox', 'Traduz o Novo Testamento do grego para o inglês (1526), também a partir de Erasmo. Executado perto de Bruxelas. Nascimento por volta de 1494.'],
  ['Filipe Melanchthon', 1497, 1560, '63 anos', 'calc', 'Colaborador de Lutero; redige a Confissão de Augsburgo (1530).'],
  ['João Calvino', 1509, 1564, '54 anos', 'calc', 'Reformador de Genebra; escreve as Institutas da Religião Cristã (1536). Comentou quase toda a Bíblia, mas não o Apocalipse.'],
  ['João Knox', 1514, 1572, '~58 anos', 'aprox', 'Reformador da Escócia, depois de passar por Genebra. Nascimento entre 1505 e 1515.'],
  ['Teodoro de Beza', 1519, 1605, '86 anos', 'calc', 'Sucessor de Calvino em Genebra. Suas edições do Novo Testamento grego (1565–1604) estão entre as bases do Textus Receptus e da King James.'],
];
// ---- puritanos, missões e avivamentos, depois de Beza (pedido do autor, 13/12/2026). Fonte: história da Igreja (H) ----
REFORMADORES.push(
  ['Richard Baxter', 1615, 1691, '76 anos', 'calc', 'Pastor puritano em Kidderminster; escreve “O Pastor Aprovado” e “O Descanso Eterno dos Santos”.'],
  ['John Owen', 1616, 1683, '67 anos', 'calc', 'Teólogo puritano, capelão de Cromwell e reitor em Oxford; escreve sobre a mortificação do pecado e a obra de Cristo.'],
  ['John Bunyan', 1628, 1688, '59 anos', 'calc', 'Pregador batista, preso por pregar sem licença; escreve “O Peregrino” (1678).'],
  ['Conde de Zinzendorf', 1700, 1760, '60 anos', 'calc', 'Acolhe os morávios em Herrnhut; ali começa em 1727 uma vigília de oração que dura cem anos e envia missionários pelo mundo.'],
  ['Jonathan Edwards', 1703, 1758, '54 anos', 'calc', 'Pastor em Northampton e teólogo do Grande Despertamento na América; prega “Pecadores nas mãos de um Deus irado” (1741).'],
  ['John Wesley', 1703, 1791, '87 anos', 'calc', 'Prega ao ar livre por toda a Inglaterra; do avivamento que ele lidera nasce o metodismo.'],
  ['George Whitefield', 1714, 1770, '55 anos', 'calc', 'O grande pregador do Grande Despertamento, na Inglaterra e nas colônias americanas.'],
  ['William Carey', 1761, 1834, '72 anos', 'calc', 'Sapateiro e pastor batista; vai para a Índia em 1793 e traduz a Bíblia para várias línguas. Começa as missões modernas.'],
  ['Charles Finney', 1792, 1875, '82 anos', 'calc', 'Evangelista do Segundo Grande Despertamento nos Estados Unidos.'],
  ['Robert Kalley', 1809, 1888, '78 anos', 'calc', 'Médico e missionário escocês; funda em 1858, no Rio de Janeiro, a Igreja Evangélica Fluminense, a primeira de língua portuguesa no Brasil.'],
  ['Hudson Taylor', 1832, 1905, '73 anos', 'calc', 'Missionário na China; funda a Missão para o Interior da China (1865).'],
  ['Charles Spurgeon', 1834, 1892, '57 anos', 'calc', 'Pastor batista em Londres, chamado de “príncipe dos pregadores”; seus sermões correram o mundo.'],
  ['D. L. Moody', 1837, 1899, '62 anos', 'calc', 'Evangelista americano de grandes campanhas nos Estados Unidos e na Inglaterra; funda o Instituto Bíblico Moody.'],
);
for (const [nome, de, ate, data, cert, nota] of REFORMADORES) EVENTOS.push({ faixa: 'reformadores', nome, de, ate, data, cert, nota });
// ---- fases do "Tempo de vida": uma cor por época (aprovadas pelo autor, 12/12/2026). A legenda mostra o nome da fase ----
const FASES = [
  ['Pré-diluvianos (Adão a Noé)', '#6b5a3a'],
  ['De Noé a Abraão', '#647789'],
  ['Patriarcas (Abraão a José)', '#6b7a2e'],
  ['Do Egito aos juízes (Moisés a Samuel)', '#b0583a'],
  ['Reino (Saul ao exílio)', '#6a3d8a'],
  ['Exílio e retorno', '#1f6b75'],
  ['Jesus', '#d4a017'],
  ['Época do Novo Testamento', '#7b2335'],
];
const fase = e => e.nome === 'Jesus' ? 6 : e.nome === 'Noé' || e.de < -2401 ? 0 : e.de < -1951 ? 1 : e.de <= -1700 ? 2
  : e.de < -1090 || e.nome === 'Jessé' ? 3 : e.de < -600 ? 4 : e.de < -100 ? 5 : 7;
for (const e of EVENTOS) if (e.faixa === 'genea') { const [nome, cor] = FASES[fase(e)]; e.fase = nome; e.cor = cor; }

// Modo ajustado: [ano, posição]. Entre dois pontos, a escala é regular.
// Do Êxodo aos apóstolos (pedido do autor, 13/12/2026): de 1500 a.C. a 632 d.C. é onde o mapa tem mais nomes por século (juízes, reis, profetas,
// Macabeus, Jesus e os apóstolos), então esse trecho ganha muito mais largura: o miolo de 1000 a 500 a.C. passou de 1,6 para 7 unidades por ano.
// Os sete anos da tribulação ficaram 25% mais estreitos (1.600 → 1.200; pedido do autor, 13/12/2026). O resto do mapa fica como estava; por isso, com tudo à vista, os outros períodos ocupam uma parte menor da tela.
const AJUSTE = [[CRIACAO, 0], [-1951, 800], [-1500, 1300], [-1250, 1900], [-1000, 2800], [-750, 4600], [-500, 6300], [-400, 6600], [-200, 6850], [33, 7550],
  [632, 8650], [1400, 9200], [1720, 9800], [HOJE, 10500],
  [ARREB, 10650], [T, 10800], [VOLTA, 12000], [MIL, 12550], [FIM, 13150]];

// Botões "Ir para": [nome, do ano, ao ano, faixa]
// [nome, de, até, faixa de destino, grupo no menu "Ir para"] — em ordem cronológica dentro de cada grupo
const ATALHOS = [
  ['Tudo', CRIACAO, FIM, 'eras'],
  ['Genealogias', CRIACAO, -1380, 'genea', 'Antigo Testamento'],
  ['Juízes', -1420, -1040, 'juizes', 'Antigo Testamento'],
  ['Reis', -1060, -580, 'reisjuda', 'Antigo Testamento'],
  ['Profetas', -1010, -410, 'profetas', 'Antigo Testamento'],
  ['Reinos de Daniel', -605, VOLTA, 'reinos', 'Antigo Testamento'],
  ['Apóstolos e pais', 25, 440, 'apostolos', 'Igreja'],
  ['Eras da Igreja', 0, HOJE, 'igrejas', 'Igreja'],
  ['Texto bíblico', -1500, HOJE + 4, 'escrita', 'Igreja'],
  ['Tribulação', ARREB, VOLTA, 'trib', 'Futuro'],
];

// nomes curtos, usados dentro da barra quando o nome inteiro não cabe (sobretudo no celular)
const CURTOS = { 'Pré-Israel': 'Pré', 'Lei e Profetas': 'Lei', 'Era da Igreja': 'Igreja', 'Tribulação': 'Trib.', 'Milênio': 'Mil.',
  'Após o Milênio': 'Após', 'Babilônia': 'Bab.', 'Medo-Pérsia': 'Pérsia', 'Grécia': 'Gr.', 'Grécia (a região segue grega)': 'Gr.', 'Roma e Bizâncio (parêntese)': 'Roma',
  'Império islâmico': 'Islã', 'Tempo do fim': 'Fim', 'Reino de Deus': 'Reino', 'Éfeso': 'Éf.', 'Esmirna': 'Esm.', 'Pérgamo': 'Pérg.',
  'Tiatira': 'Tiat.', 'Sardes': 'Sard.', 'Filadélfia': 'Filad.', 'Laodiceia': 'Laod.', 'Sete selos': 'Selos', 'Sete trombetas': 'Tromb.',
  'Sete taças': 'Taças', 'Princípio das Dores': 'Dores', 'Grande Tribulação': 'G. Trib.', 'Ministério das duas testemunhas': 'Testemunhas',
  'A mulher no deserto': 'Mulher' };

const COSMO_POS = [[12.4, 43.5], [88.4, 23.5], [11.3, 11.4], [50.1, 55], [29.7, 62.3], [84, 50.3], [35.9, 29.8], [8.1, 33.1], [57, 17],
  [40, 9.6], [85.9, 79.8], [24.9, 73.5], [50, 85.9], [50, 95]];
const COSMOLOGIA = [
  ['1º Céu', 'A atmosfera sob o firmamento, onde voam as aves e brilham o sol, a lua e as estrelas (Gn 1:20).'],
  ['2º Céu', 'O firmamento/domo (faixa azul escura), em cuja face interior estão fixados os astros (Gn 1:17), e o espaço logo acima dele.'],
  ['3º Céu', 'O domínio de Deus, com o monte e o trono.'],
  ['1. A Terra e o Mar', 'Porção seca e águas ajuntadas. (Gn 1:9–10; Sl 95:5)'],
  ['2. Terra modelada como selo', 'Superfície plana e gravada, como o barro sob o sinete. (Jó 38:14)'],
  ['3. Limites do mar', 'Bordas que contêm as águas. (Jó 38:8–10, 29-30; Jó 26:10; Sl 104:9)'],
  ['4. Luminares dentro do firmamento', 'Sol, lua e estrelas. (Gn 1:14-17; Sl 136:7–9; Js 10:12-13)'],
  ['5. Firmamento / domo sólido', 'Separa as águas de baixo das águas de cima. (Gn 1:6–8; Jó 37:18)'],
  ['6. Portas e janelas nos céus', 'Aberturas no firmamento. (Gn 7:11; Sl 78:23; Ap 4:1)'],
  ['7. Monte de Deus e o Trono', 'Sobre o firmamento, no 3º Céu. (Is 14:13; Ez 1:26; Is 6:1; Ap 4:2–3)'],
  ['8. Pilares, colunas e fundamentos', 'Sustentam a terra. (Jó 9:6; Sl 75:3; Sl 104:5; 1 Sm 2:8)'],
  ['9. Sheol / Hades', 'Mansão dos mortos: Seio de Abraão (consolo) e tormento, separados pelo grande abismo. (Lc 16:22-26; Jó 10:21-22; Sl 16:10)'],
  ['10. Abismo (Tártaro)', 'A divisão entre as duas partes do Sheol (chasma), que Pedro chama de Tártaro: a prisão dos anjos que pecaram, entregues às cadeias da escuridão. (Lc 8:31; Ap 9:1–2; Ap 20:1–3; 2 Pe 2:4; Jd 1:6; Is 24:21-22)'],
  ['11. Lago de Fogo', 'Tormento final. (Ap 19:20; Ap 20:10, 14-15; Ap 21:8; Is 30:33)'],
];

// Versículos de cada item de COSMOLOGIA (mesma ordem) pela Bíblia Livre (BLIVRE), Textus Receptus.
// Copyright © Diego Santos, Mario Sérgio e Marco Teles; licença Creative Commons Atribuição 3.0 Brasil;
// fonte: https://sites.google.com/site/biblialivre/leia-a-bíblia (copiados em 2026-12-11).
const COSMO_BIBLIA = [
[
[
"Gn 1:20",
"20 E disse Deus: Produzam as águas répteis de alma vivente, e aves que voem sobre a terra, na expansão aberta dos céus."
]
],
[
[
"Gn 1:17",
"17 E as pôs Deus na expansão dos céus, para iluminar sobre a terra,"
]
],
[],
[
[
"Gn 1:9-10",
"9 E disse Deus: Juntem-se as águas que estão debaixo dos céus em um lugar, e descubra-se a porção seca; e foi assim. 10 E chamou Deus à porção seca Terra, e à reunião das águas chamou Mares; e viu Deus que era bom."
],
[
"Sl 95:5",
"5 Dele [também] é o mar, pois ele o fez; e suas mãos formaram a [terra] seca."
]
],
[
[
"Jó 38:14",
"14 E [a terra] se transforma como barro [sob] o selo; [todas as coisas sobre ela] se apresentam como vestidos?"
]
],
[
[
"Jó 38:8-10, 29-30",
"8 Ou [quem] encerrou o mar com portas, quando transbordou, saindo da madre, 9 Quando eu pus nuvens por sua vestidura, e a escuridão por sua faixa; 10 Quando eu passei sobre ele meu decreto, e [lhe] pus portas e ferrolhos, 29 De qual ventre procede o gelo? E quem gera a geada do céu? 30 As águas se tornam duras como pedra, e a superfície do abismo se congela."
],
[
"Jó 26:10",
"10 Ele determinou limite à superfície das águas, até a fronteira entre a luz e as trevas."
],
[
"Sl 104:9",
"9 Tu [lhes] puseste um limite, que não ultrapassarão; não voltarão mais a cobrir a terra."
]
],
[
[
"Gn 1:14-17",
"14 E disse Deus: Haja luminares na expansão dos céus para separar o dia e a noite: e sejam por sinais, e para as estações, e para dias e anos; 15 E sejam por luminares na expansão dos céus para iluminar sobre a terra: e foi. 16 E fez Deus os dois grandes luminares; o luminar maior para que exerça domínio no dia, e o luminar menor para que exerça domínio na noite; fez também as estrelas. 17 E as pôs Deus na expansão dos céus, para iluminar sobre a terra,"
],
[
"Sl 136:7-9",
"7 Ao que fez as grandes fontes de luz; porque sua bondade [dura] para sempre. 8 Ao sol, para governar o dia; porque sua bondade [dura] para sempre. 9 À lua e as estrelas, para governarem a noite; porque sua bondade [dura] para sempre."
],
[
"Js 10:12-13",
"12 Então Josué falou ao SENHOR o dia que o SENHOR entregou aos amorreus diante dos filhos de Israel, e disse em presença dos israelitas: Sol, detém-te em Gibeão; E tu, Lua, no vale de Aijalom. 13 E o sol se deteve e a lua se parou, Até tanto que a gente se havia vingado de seus inimigos. Não está este escrito no livro de Jasar? E o sol se parou em meio do céu, e não se apressou a se pôr quase um dia inteiro."
]
],
[
[
"Gn 1:6-8",
"6 E disse Deus: Haja expansão em meio das águas, e separe as águas das águas. 7 E fez Deus a expansão, e separou as águas que estavam debaixo da expansão, das águas que estavam sobre a expansão: e foi assim. 8 E chamou Deus à expansão Céus: e foi a tarde e a manhã, o dia segundo."
],
[
"Jó 37:18",
"18 Por acaso podes estender com ele os céus, que estão firmes como espelho fundido?"
]
],
[
[
"Gn 7:11",
"11 No ano seiscentos da vida de Noé, no mês segundo, no dia dezessete do mês, naquele dia foram rompidas todas as fontes do grande abismo, e as comportas dos céus foram abertas;"
],
[
"Sl 78:23",
"23 Mesmo assim, ele deu ordens às altas nuvens, e abriu as portas dos céus;"
],
[
"Ap 4:1",
"1 Depois destas coisas eu olhei, e eis que uma porta estava aberta no céu; e a primeira voz que eu ouvi, como uma trombeta ao falar comigo, disse: Sobe aqui, e eu te mostrarei as coisas que devem acontecer depois destas."
]
],
[
[
"Is 14:13",
"13 E tu dizias em teu coração: Subirei ao céu; levantarei o meu trono acima das estrelas de Deus, e me sentarei no monte da congregação, nas regiões distantes do norte."
],
[
"Ez 1:26",
"26 E acima do firmamento que estava sobre suas cabeças, havia a figura de um trono, que parecia com a pedra de safira; e sobre a figura do trono havia uma semelhança que parecia com um homem sentado acima dele."
],
[
"Is 6:1",
"1 No ano em que o rei Uzias morreu, eu vi o Senhor sentado sobre um alto e elevado trono; e as bordas de seu manto enchiam o templo."
],
[
"Ap 4:2-3",
"2 E logo eu fui [arrebatado] em espírito; e eis que um trono estava posto no céu, e [alguém] sentado sobre o trono. 3 E o que estava sentado era de aparência semelhante à pedra jaspe e sárdio; e o arco colorido celeste estava ao redor do trono, de aparência semelhante à esmeralda."
]
],
[
[
"Jó 9:6",
"6 Ele remove a terra de seu lugar, e faz suas colunas tremerem."
],
[
"Sl 75:3",
"3 A terra e todos os seus moradores [são] dissolvidos; [porém] eu fortifiquei suas colunas. (Selá)"
],
[
"Sl 104:5",
"5 Ele fundou a terra sobre suas bases; ela jamais se abalará."
],
[
"1 Sm 2:8",
"8 Ele levanta do pó ao pobre, E ao necessitado exalta do esterco, Para assentá-lo com os príncipes; E faz que tenham por propriedade assento de honra: Porque do SENHOR são as colunas da terra, E ele assentou sobre elas o mundo."
]
],
[
[
"Lc 16:22-26",
"22 E aconteceu que o mendigo morreu, e foi levado pelos anjos para o colo de Abraão. E o rico também morreu, e foi sepultado. 23 E estando no mundo dos mortos em tormentos, ele levantou seus olhos, e viu a Abraão de longe, e a Lázaro em seu colo. 24 E ele, chamando, disse: Pai Abraão, tem misericórdia de mim, e manda a Lázaro que molhe a ponta de seu dedo na água, e refresque a minha língua; porque estou sofrendo neste fogo. 25 Porém Abraão disse: Filho, lembra-te que em tua vida recebeste teus bens, e Lázaro do mesmo jeito [recebeu] males. E agora este é consolado, e tu [és] atormentado. 26 E, além de tudo isto, um grande abismo está posto entre nós e vós, para os que quisessem passar daqui para vós não possam; nem também os daí passarem para cá."
],
[
"Jó 10:21-22",
"21 Antes que eu me vá para não voltar, à terra da escuridão e da sombra de morte; 22 Terra escura ao extremo, tenebrosa, sombra de morte, sem ordem alguma, onde a luz é como a escuridão."
],
[
"Sl 16:10",
"10 Porque tu não deixarás a minha alma no mundo dos mortos, nem permitirás que teu Santo veja corrupção."
]
],
[
[
"Lc 8:31",
"31 E rogavam-lhe que não os mandasse ir para o abismo."
],
[
"Ap 9:1-2",
"1 E o quinto anjo tocou sua trombeta; e eu vi uma estrela que caiu do céu sobre a terra; e foi-lhe dada a chave do poço do abismo. 2 E o poço do abismo foi aberto; e subiu fumaça do poço, como a fumaça de uma grande fornalha; e o sol e o ar se escureceram [por causa] da fumaça do poço."
],
[
"Ap 20:1-3",
"1 E eu vi um anjo descendo do céu, tendo a chave do abismo; e uma grande corrente em sua mão; 2 E ele deteve ao dragão, e à antiga serpente, que é o diabo e Satanás, e o amarrou por mil anos. 3 E o lançou no abismo, e ali o prendeu, e o selou sobre ele; para que não mais enganasse às nações, até que se completem os mil anos; e depois disto é necessário que ele seja solto por um pouco de tempo."
],
[
"2 Pe 2:4",
"4 Porque se Deus não perdoou aos anjos que pecaram, em vez disso lançando-os no inferno, entregou-os às cadeias da escuridão, tendo sido reservados para o julgamento;"
],
[
"Jd 1:6",
"6 E aos anjos que não guardaram sua origem, mas deixaram sua própria habitação, ele os reservou debaixo de grande escuridão em prisões eternas até o julgamento do grande dia."
],
[
"Is 24:21-22",
"21 E será que naquele dia o SENHOR visitará [para punir] aos exércitos do alto na altura, e aos reis da terra sobre a terra. 22 E juntamente serão amontoados [como] presos numa masmorra; e serão encarcerados num cárcere; e muitos dias depois serão visitados."
]
],
[
[
"Ap 19:20",
"20 E a besta foi presa, e com ela o falso profeta, que diante dela fazia os sinais sobrenaturais, com os quais tinha enganado aos que receberam a marca da besta, e adoraram à imagem dela. Estes dois foram lançados vivos no lago do fogo ardente em enxofre."
],
[
"Ap 20:10, 14-15",
"10 E o diabo, que os enganava, foi lançado no lago de fogo e enxofre, onde [estão] a besta e o falso profeta; e serão atormentados dia e noite para todo o sempre. 14 E a morte e o mundo dos mortos foram lançados no lago de fogo; esta é a segunda morte. 15 E todo aquele que não fosse achado escrito no livro da vida foi lançado no lago de fogo."
],
[
"Ap 21:8",
"8 Mas [quanto] aos covardes, e aos incrédulos, e aos abomináveis, e aos homicidas, e aos pecadores sexuais, e aos feiticeiros, e aos idólatras, e a todos os mentirosos, a parte deles será no lago que queima com fogo e enxofre, que é a segunda morte."
],
[
"Is 30:33",
"33 Pois Tofete já está preparada desde muito tempo, e já está pronta para o rei; ele a fez profunda e larga; sua pira tem muito fogo e lenha; o sopro do SENHOR, como uma correnteza de enxofre, a acenderá."
]
]
];

// ---- árvore genealógica de Adão a Jesus (sem datas): Gn 5 e 11, 1 Cr 1–3 e 6, Mt 1:1-17, Lc 3:23-38 ----
// Cada ramo é uma sequência de pai para filho: [nome, referências, nota, classe, nome na linha do tempo].
// Classes: 'rei' (rei de Judá), 'omit' (geração que Mateus pula), 'sac' (sumo sacerdote).
const ARVORE = {
  tronco: { titulo: 'Gn 5 e 11; 1 Cr 1–2; Mt 1; Lc 3', itens: [
    ['Adão', 'Gn 5:1-5; 1 Cr 1:1; Lc 3:38', 'Lucas termina em “Adão, filho de Deus”.'],
    ['Sete', 'Gn 5:6-8; 1 Cr 1:1; Lc 3:38'], ['Enos', 'Gn 5:9-11; 1 Cr 1:1; Lc 3:38'], ['Cainã', 'Gn 5:12-14; 1 Cr 1:2; Lc 3:37'],
    ['Maalalel', 'Gn 5:15-17; 1 Cr 1:2; Lc 3:37'], ['Jarede', 'Gn 5:18-20; 1 Cr 1:2; Lc 3:37'], ['Enoque', 'Gn 5:21-24; 1 Cr 1:3; Lc 3:37', 'Andou com Deus e foi tomado sem morrer.'],
    ['Matusalém', 'Gn 5:25-27; 1 Cr 1:3; Lc 3:37'], ['Lameque', 'Gn 5:28-31; 1 Cr 1:3; Lc 3:36'], ['Noé', 'Gn 5:28-32; 1 Cr 1:4; Lc 3:36', 'Filhos: Sem, Cam e Jafé (1 Cr 1:4).'],
    ['Sem', 'Gn 11:10-11; 1 Cr 1:17, 24; Lc 3:36'], ['Arfaxade', 'Gn 11:12-13; 1 Cr 1:24; Lc 3:36'],
    ['Selá', 'Gn 11:14-15; 1 Cr 1:24; Lc 3:35', 'Lucas (3:36) põe um Cainã entre Arfaxade e Selá, como a Septuaginta. O texto hebraico de Gn 11 e de 1 Cr 1 não o traz.'],
    ['Héber', 'Gn 11:16-17; 1 Cr 1:25; Lc 3:35'], ['Pelegue', 'Gn 11:18-19; 1 Cr 1:25; Lc 3:35', 'Nos seus dias a terra foi dividida (Gn 10:25).'], ['Reú', 'Gn 11:20-21; 1 Cr 1:25; Lc 3:35'],
    ['Serugue', 'Gn 11:22-23; 1 Cr 1:26; Lc 3:35'], ['Naor', 'Gn 11:24-25; 1 Cr 1:26; Lc 3:34'], ['Terá', 'Gn 11:26-32; 1 Cr 1:26; Lc 3:34'],
    ['Abraão', 'Gn 21:1-5; 1 Cr 1:27-28; Mt 1:2; Lc 3:34', 'Filhos: Isaque e Ismael (1 Cr 1:28).'], ['Isaque', 'Gn 25:19-26; 1 Cr 1:34; Mt 1:2; Lc 3:34', 'Filhos: Esaú e Jacó (1 Cr 1:34).'],
    ['Jacó', 'Gn 35:22-26; 1 Cr 2:1-2; Mt 1:2; Lc 3:34', 'Os 12 filhos (1 Cr 2:1-2): Rúben, Simeão, Levi, Judá, Issacar, Zebulom, Dã, José, Benjamim, Naftali, Gade e Aser. A árvore segue Judá, a linha de Davi, e Levi, a dos sacerdotes.'],
    ['Judá', 'Gn 29:35; 1 Cr 2:3-4; Mt 1:2-3; Lc 3:33', 'Dele virá o cetro (Gn 49:10).'], ['Perez', 'Gn 38:29; 1 Cr 2:4-5; Mt 1:3; Lc 3:33', 'Filho de Judá e de Tamar, irmão gêmeo de Zerá.'],
    ['Esrom', '1 Cr 2:5, 9; Rt 4:18; Mt 1:3; Lc 3:33'], ['Arão (Rão)', '1 Cr 2:9-10; Rt 4:19; Mt 1:3-4; Lc 3:33', 'Mateus e Lucas o chamam Arão; Crônicas e Rute, Rão. Não é Arão, o irmão de Moisés.'],
    ['Aminadabe', '1 Cr 2:10; Rt 4:19-20; Mt 1:4; Lc 3:33', 'Sogro de Arão, o sacerdote (Êx 6:23).'], ['Naassom', '1 Cr 2:10-11; Nm 1:7; Mt 1:4; Lc 3:32', 'Príncipe de Judá no deserto.'],
    ['Salmom', '1 Cr 2:11; Rt 4:20-21; Mt 1:4-5; Lc 3:32', 'Gerou Boaz de Raabe (Mt 1:5).'], ['Boaz', '1 Cr 2:11-12; Rt 4:13, 21; Mt 1:5; Lc 3:32', 'Casou com Rute, a moabita.'],
    ['Obede', '1 Cr 2:12; Rt 4:17, 21-22; Mt 1:5; Lc 3:32'], ['Jessé', '1 Cr 2:12-15; 1 Sm 16; Mt 1:5-6; Lc 3:32', 'Davi é o sétimo filho em 1 Cr 2:15 e o oitavo em 1 Sm 16:10-11.'],
    ['Davi', '1 Cr 2:15; 3:1-9; Mt 1:6; Lc 3:31', 'Filhos em 1 Cr 3:1-9, entre eles Natã e Salomão, ambos de Bate-Seba. Daqui a genealogia se divide: Mateus segue Salomão, e Lucas segue Natã.', 'rei'],
  ] },
  sacerdotes: { de: 'Jacó', titulo: 'Sacerdotes (1 Cr 6:1-15)', itens: [
    ['Levi', 'Gn 29:34; 1 Cr 6:1', 'Filhos: Gérson, Coate e Merari.'], ['Coate', '1 Cr 6:1-2'], ['Anrão', '1 Cr 6:2-3', 'Pai de Arão, Moisés e Miriã.'],
    ['Arão', '1 Cr 6:3; Êx 28:1', 'Irmão de Moisés e de Miriã; primeiro sumo sacerdote.', 'sac'], ['Eleazar', '1 Cr 6:3-4; Nm 20:28', 'Sucedeu Arão como sumo sacerdote.', 'sac'],
    ['Fineias', '1 Cr 6:4; Nm 25:11-13', 'Recebeu a aliança de um sacerdócio perpétuo.', 'sac'], ['Abisua', '1 Cr 6:4-5'], ['Buqui', '1 Cr 6:5'], ['Uzi', '1 Cr 6:5-6'],
    ['Zeraías', '1 Cr 6:6'], ['Meraiote', '1 Cr 6:6-7'], ['Amarias', '1 Cr 6:7'], ['Aitube', '1 Cr 6:7-8'],
    ['Zadoque', '1 Cr 6:8; 1 Rs 1:39', 'Sacerdote de Davi; ungiu Salomão.', 'sac'], ['Aimaaz', '1 Cr 6:8-9'], ['Azarias', '1 Cr 6:9'], ['Joanã', '1 Cr 6:9-10'],
    ['Azarias', '1 Cr 6:10', 'Serviu no templo que Salomão construiu.', 'sac'], ['Amarias', '1 Cr 6:11'], ['Aitube', '1 Cr 6:11-12'], ['Zadoque', '1 Cr 6:12'],
    ['Salum', '1 Cr 6:12-13'], ['Hilquias', '1 Cr 6:13; 2 Rs 22:8', 'Achou o livro da Lei no templo, no tempo de Josias.', 'sac'],
    ['Azarias', '1 Cr 6:13-14'], ['Seraías', '1 Cr 6:14; 2 Rs 25:18-21', 'Morto por Nabucodonosor em Ribla.', 'sac'],
    ['Jeozadaque', '1 Cr 6:15; Ag 1:1', 'Levado ao exílio. Pai de Josué, o sumo sacerdote da volta.'],
  ] },
  mateus: { de: 'Davi', titulo: 'Mateus 1 (por Salomão)', itens: [
    ['Salomão', '1 Cr 3:5, 10; Mt 1:6-7', 'Filho de Davi e de Bate-Seba.', 'rei'], ['Roboão', '1 Cr 3:10; Mt 1:7', '', 'rei'], ['Abias', '1 Cr 3:10; Mt 1:7', '', 'rei'],
    ['Asa', '1 Cr 3:10; Mt 1:7-8', '', 'rei'], ['Josafá', '1 Cr 3:10; Mt 1:8', '', 'rei'], ['Jorão', '1 Cr 3:11; Mt 1:8', '', 'rei', 'Jeorão'],
    ['Acazias', '1 Cr 3:11; 2 Rs 8:24-26', 'Mateus pula esta geração e as duas seguintes, de Jorão passa a Uzias, para fechar três séries de 14 gerações (Mt 1:17).', 'rei omit'],
    ['Joás', '1 Cr 3:11; 2 Rs 12:1', 'Uma das três gerações que Mateus pula.', 'rei omit'], ['Amazias', '1 Cr 3:12; 2 Rs 14:1', 'Uma das três gerações que Mateus pula.', 'rei omit'],
    ['Uzias', '1 Cr 3:12; Mt 1:8-9', 'Também chamado Azarias.', 'rei', 'Uzias (Azarias)'], ['Jotão', '1 Cr 3:12; Mt 1:9', '', 'rei'], ['Acaz', '1 Cr 3:13; Mt 1:9', '', 'rei'],
    ['Ezequias', '1 Cr 3:13; Mt 1:9-10', '', 'rei'], ['Manassés', '1 Cr 3:13; Mt 1:10', '', 'rei'], ['Amom', '1 Cr 3:14; Mt 1:10', '', 'rei'], ['Josias', '1 Cr 3:14-15; Mt 1:10-11', '', 'rei'],
    ['Jeoaquim', '1 Cr 3:15-16; 2 Rs 23:34', 'Mateus pula esta geração: “Josias gerou a Jeconias e a seus irmãos” (Mt 1:11).', 'rei omit'],
    ['Jeconias', '1 Cr 3:16-17; Mt 1:11-12; Jr 22:30', 'O rei Joaquim (2 Rs 24:8), levado para a Babilônia. Jeremias diz que nenhum descendente dele se sentaria no trono de Davi (Jr 22:30).', 'rei', 'Joaquim'],
    ['Salatiel', '1 Cr 3:17; Mt 1:12', 'Em Mateus e em 1 Cr 3:17 é filho de Jeconias; em Lucas, de Neri. Pode ser a mesma pessoa, com Neri como pai legal ou avô, ou outra de mesmo nome.', '', 'Salatiel'],
    ['Zorobabel', '1 Cr 3:19; Mt 1:12-13; Ag 1:1', 'Governador de Judá na volta do exílio. Em 1 Cr 3:19 é filho de Pedaías, irmão de Salatiel, talvez por casamento de levirato. A Septuaginta de 1 Cr 3:19 o faz filho de Salatiel.', '', 'Zorobabel'],
    ['Abiúde', 'Mt 1:13'], ['Eliaquim', 'Mt 1:13'], ['Azor', 'Mt 1:13-14'], ['Sadoque', 'Mt 1:14'], ['Aquim', 'Mt 1:14'], ['Eliúde', 'Mt 1:14-15'],
    ['Eleazar', 'Mt 1:15'], ['Matã', 'Mt 1:15'], ['Jacó', 'Mt 1:15-16', 'Pai de José, segundo Mateus.'],
  ] },
  lucas: { de: 'Davi', titulo: 'Lucas 3 (por Natã)', itens: [
    ['Natã', '1 Cr 3:5; 2 Sm 5:14; Lc 3:31', 'Filho de Davi e de Bate-Seba, irmão de Salomão.'], ['Matatá', 'Lc 3:31'], ['Mainã', 'Lc 3:31'], ['Meleá', 'Lc 3:31'],
    ['Eliaquim', 'Lc 3:30'], ['Jonã', 'Lc 3:30'], ['José', 'Lc 3:30'], ['Judá', 'Lc 3:30'], ['Simeão', 'Lc 3:30'], ['Levi', 'Lc 3:29'], ['Matate', 'Lc 3:29'],
    ['Jorim', 'Lc 3:29'], ['Eliezer', 'Lc 3:29'], ['José', 'Lc 3:29'], ['Er', 'Lc 3:28'], ['Elmodã', 'Lc 3:28'], ['Cosã', 'Lc 3:28'], ['Adi', 'Lc 3:28'], ['Melqui', 'Lc 3:28'],
    ['Neri', 'Lc 3:27'], ['Salatiel', 'Lc 3:27', 'Filho de Neri, em Lucas; de Jeconias, em Mateus. Veja a nota no ramo de Mateus.'],
    ['Zorobabel', 'Lc 3:27', 'Daqui Lucas segue por Resá, e Mateus por Abiúde.'], ['Resá', 'Lc 3:27'], ['Joaná', 'Lc 3:27'], ['Judá', 'Lc 3:26'], ['José', 'Lc 3:26'],
    ['Semei', 'Lc 3:26'], ['Matatias', 'Lc 3:26'], ['Maate', 'Lc 3:26'], ['Nagai', 'Lc 3:25'], ['Esli', 'Lc 3:25'], ['Naum', 'Lc 3:25'], ['Amós', 'Lc 3:25'],
    ['Matatias', 'Lc 3:25'], ['José', 'Lc 3:24'], ['Janai', 'Lc 3:24'], ['Melqui', 'Lc 3:24'], ['Levi', 'Lc 3:24'], ['Matate', 'Lc 3:24'],
    ['Eli', 'Lc 3:23', 'Lucas diz que José era “filho de Eli”. Uma explicação antiga é que Lucas traz a linha de Maria, e Eli seria o pai dela; outra, que houve casamento de levirato.'],
  ] },
  fim: [
    ['José', 'Mt 1:16; Lc 3:23', 'Marido de Maria. Mateus não diz que José gerou Jesus, mas “José, o marido de Maria, da qual nasceu Jesus” (Mt 1:16); Lucas, que Jesus era “como se cuidava” filho de José (Lc 3:23).', '', 'José, marido de Maria'],
    ['Jesus', 'Mt 1:1, 16-17; Lc 3:23', '“Filho de Davi, filho de Abraão” (Mt 1:1). Pelas duas linhas, herdeiro de Davi.', '', 'Jesus'],
  ],
};
// Família de quem está na árvore: aparece na ficha de cada nome (a árvore desenha só a linha de pai para filho).
// Chave: 'coluna:nome' (tronco, sacerdotes, mateus, lucas, fim). Campos: mae, conjuges, irmaos, filhos (listas) e nota.
// Um nome que também está em "Tempo de vida" vira botão que leva até ele na linha do tempo.
// Fonte de tudo: o texto bíblico citado; o que vem da tradição diz "tradição" e de qual. Base: mapaTemporal/genealogia.md.
const FAMILIA = {
  'tronco:Adão': { conjuges: ['Eva'], filhos: ['Caim', 'Abel', 'Sete', 'outros filhos e filhas (Gn 5:4)'],
    nota: 'A linha de Caim (Gn 4:17-22): Enoque, Irade, Meujael, Metusael e Lameque, que teve Jabal e Jubal de Ada, e Tubalcaim e Naamá de Zilá. Os nomes lembram os da linha de Sete (Enoque, Jarede, Matusalém, Lameque). Tradição (Jubileus 4): as filhas Áwan e Azura foram esposas de Caim e de Sete.' },
  'tronco:Noé': { filhos: ['Sem', 'Cam', 'Jafé'],
    nota: 'A Tabela das Nações (Gn 10; 1 Cr 1:4-23). Jafé: Gômer, Magogue, Madai (medos), Javã (gregos), Tubal, Meseque e Tiras; de Magogue vem o nome de Gogue e Magogue (Ez 38; Ap 20:8). Cam: Cuxe, Mizraim (Egito), Pute e Canaã; de Cuxe vem Ninrode, que começa o reino em Babel e constrói Nínive (Gn 10:8-12).' },
  'tronco:Sem': { filhos: ['Elão', 'Assur', 'Arfaxade', 'Lude', 'Arã'], nota: 'Elão (elamitas), Assur (Assíria) e Arã (arameus). Lucas põe um Cainã entre Arfaxade e Selá, como a Septuaginta.' },
  'tronco:Héber': { filhos: ['Pelegue', 'Joctã'], nota: 'Joctã teve 13 filhos (Gn 10:26-29), pais dos povos do sul da Arábia; entre eles Ofir, a terra do ouro (1 Rs 9:28).' },
  'tronco:Terá': { filhos: ['Abraão', 'Naor', 'Harã'],
    nota: 'Harã morre em Ur e deixa Ló, Milca e Iscá; a tradição rabínica (Megilá 14a) diz que Iscá é Sara. Naor casa com Milca: dos filhos deles vem Betuel, pai de Rebeca e de Labão, e Labão é pai de Lia e Raquel (Gn 22:20-23; 29:16). De Ló vêm Moabe e Ben-Ami, pais dos moabitas e amonitas (Gn 19:36-38).' },
  'tronco:Abraão': { conjuges: ['Sara', 'Agar', 'Quetura'], filhos: ['Ismael', 'Isaque', 'Zinrã', 'Jocsã', 'Medã', 'Midiã', 'Isbaque', 'Suá'],
    nota: 'Sara era meia-irmã dele (Gn 20:12). Ismael, de Agar; Isaque, de Sara; os outros seis, de Quetura (Gn 25:1-4). De Midiã vêm os midianitas, povo de Jetro, sogro de Moisés. Os doze filhos de Ismael: Nebaiote, Quedar, Adbeel, Mibsão, Misma, Dumá, Massá, Hadade, Tema, Jetur, Nafis e Quedemá (Gn 25:13-15).' },
  'tronco:Isaque': { mae: ['Sara'], conjuges: ['Rebeca'], irmaos: ['Ismael'], filhos: ['Esaú', 'Jacó'],
    nota: 'Esaú (Edom) casou com Ada, Oolibama e Basemate, filha de Ismael (Gn 36:2-3). Filhos: Elifaz, Reuel, Jeús, Jalão e Corá. Neto: Amaleque, pai dos amalequitas. Gn 36:31-39 lista os reis de Edom “antes que houvesse rei em Israel”. Os Herodes eram idumeus, isto é, edomitas.' },
  'tronco:Jacó': { mae: ['Rebeca'], conjuges: ['Lia', 'Raquel', 'Bila', 'Zilpa'], irmaos: ['Esaú'],
    filhos: ['Rúben', 'Simeão', 'Levi', 'Judá', 'Dã', 'Naftali', 'Gade', 'Aser', 'Issacar', 'Zebulom', 'Diná', 'José', 'Benjamim'],
    nota: 'Em ordem de nascimento. De Lia: Rúben, Simeão, Levi, Judá, Issacar, Zebulom e Diná. De Bila: Dã e Naftali. De Zilpa: Gade e Aser. De Raquel: José e Benjamim, em cujo parto ela morre. José tem Manassés e Efraim de Asenate, que viram duas tribos (Gn 48:5). Ao todo, 70 descem ao Egito (Gn 46:8-27). Dã fica de fora da lista de Ap 7:4-8.' },
  'tronco:Judá': { mae: ['Lia'], conjuges: ['Bate-Sua, cananeia', 'Tamar'], filhos: ['Er', 'Onã', 'Selá', 'Perez', 'Zerá'], nota: 'Er, Onã e Selá, de Bate-Sua; os gêmeos Perez e Zerá, de Tamar (Gn 38).' },
  'tronco:Perez': { mae: ['Tamar'], irmaos: ['Zerá'], filhos: ['Esrom', 'Hamul'] },
  'tronco:Aminadabe': { filhos: ['Naassom', 'Eliseba'], nota: 'Eliseba é a esposa de Arão, o sacerdote (Êx 6:23): por ela a casa de Judá se liga à de Levi.' },
  'tronco:Salmom': { conjuges: ['Raabe'], filhos: ['Boaz'], nota: 'Mateus diz que Salmom gerou Boaz de Raabe (Mt 1:5).' },
  'tronco:Boaz': { mae: ['Raabe'], conjuges: ['Rute'], filhos: ['Obede'], nota: 'Rute era moabita, viúva de Malom, filho de Elimeleque e Noemi (Rt 1). Tradição rabínica: Boaz é o juiz Ibsã.' },
  'tronco:Obede': { mae: ['Rute'], filhos: ['Jessé'] },
  'tronco:Jessé': { filhos: ['Eliabe', 'Abinadabe', 'Simeia', 'Natanael', 'Radai', 'Ozém', 'Davi', 'Zeruia', 'Abigail'],
    nota: 'Zeruia é mãe de Abisai, Joabe e Asael, os generais de Davi; Abigail, de Amasa (1 Cr 2:13-17). 1 Cr dá sete filhos; 1 Sm 16:10-11, oito.' },
  'tronco:Davi': { conjuges: ['Mical', 'Ainoã', 'Abigail', 'Maaca', 'Hagite', 'Abital', 'Eglá', 'Bate-Seba'],
    filhos: ['Amnom', 'Quileabe', 'Absalão', 'Tamar', 'Adonias', 'Sefatias', 'Itreão', 'Simeia', 'Sobabe', 'Natã', 'Salomão'],
    nota: 'Em Hebrom: Amnom (de Ainoã), Quileabe (de Abigail), Absalão e Tamar (de Maaca), Adonias (de Hagite), Sefatias (de Abital), Itreão (de Eglá). Em Jerusalém, de Bate-Seba: Simeia, Sobabe, Natã e Salomão; mais nove filhos de outras esposas (1 Cr 3:1-9). Mical, filha de Saul, não teve filhos. A casa de Saul: Jônatas, Isvi, Malquisua, Is-Bosete, Merabe e Mical; de Jônatas vem Mefibosete.' },
  'sacerdotes:Levi': { mae: ['Lia'], conjuges: ['Adina (só na Septuaginta e no Livro de Jasar)'], filhos: ['Gérson', 'Coate', 'Merari', 'Joquebede'],
    nota: 'O texto hebraico não dá o nome da esposa de Levi. Netos: Libni e Simei (de Gérson); Mali e Musi (de Merari).' },
  'sacerdotes:Coate': { filhos: ['Anrão', 'Isar', 'Hebrom', 'Uziel'], nota: 'De Isar vem Corá, que se rebela (Nm 16). Os filhos de Corá não morrem (Nm 26:11), e deles vem Samuel (1 Cr 6:33-38).' },
  'sacerdotes:Anrão': { conjuges: ['Joquebede'], filhos: ['Arão', 'Moisés', 'Miriã'],
    nota: 'Joquebede era tia de Anrão (Êx 6:20). Moisés casou com Zípora, filha de Jetro, e teve Gérson e Eliézer (Êx 18:3-4). Neto de Moisés: Jônatas, sacerdote do ídolo de Dã (Jz 18:30). De Eliézer vem Reabias, cujos filhos “se multiplicaram muito” (1 Cr 23:17).' },
  'sacerdotes:Arão': { mae: ['Joquebede'], conjuges: ['Eliseba'], irmaos: ['Moisés', 'Miriã'], filhos: ['Nadabe', 'Abiú', 'Eleazar', 'Itamar'],
    nota: 'Nadabe e Abiú morrem por oferecer fogo estranho (Lv 10:1-2). De Itamar vem a casa de Eli: Hofni e Fineias, Icabode, Aitube, Aimeleque e Abiatar, deposto por Salomão (1 Rs 2:27).' },
  'sacerdotes:Eleazar': { mae: ['Eliseba'], filhos: ['Fineias'], nota: 'A esposa era uma das filhas de Putiel (Êx 6:25).' },
  'sacerdotes:Jeozadaque': { filhos: ['Josué (Jesua)'],
    nota: 'Depois do exílio, os sumos sacerdotes de pai para filho (Ne 12:10-11): Josué, Joiaquim, Eliasibe, Joiada, Jônatas (Joanã) e Jadua. Esdras também descende desta linha (Ed 7:1-5).' },
  'mateus:Salomão': { mae: ['Bate-Seba'], irmaos: ['Simeia', 'Sobabe', 'Natã'], filhos: ['Roboão'], nota: 'Entre as esposas, a filha de faraó (1 Rs 3:1).' },
  'mateus:Roboão': { mae: ['Naamá, amonita'] }, 'mateus:Abias': { mae: ['Maaca, neta de Absalão'] }, 'mateus:Asa': { mae: ['Maaca, como rainha-mãe'], nota: 'Maaca era avó de Asa; ele a tirou do posto de rainha-mãe (1 Rs 15:13).' },
  'mateus:Josafá': { mae: ['Azuba'] }, 'mateus:Jorão': { conjuges: ['Atalia'], nota: 'Atalia era filha de Acabe e Jezabel: liga a casa de Davi à de Onri, no reino do norte.' },
  'mateus:Acazias': { mae: ['Atalia'] }, 'mateus:Joás': { mae: ['Zíbia, de Berseba'] }, 'mateus:Amazias': { mae: ['Jeoadã'] }, 'mateus:Uzias': { mae: ['Jecolias'] },
  'mateus:Jotão': { mae: ['Jerusa, filha de Zadoque'] }, 'mateus:Ezequias': { mae: ['Abi, filha de Zacarias'] }, 'mateus:Manassés': { mae: ['Hefzibá'] }, 'mateus:Amom': { mae: ['Mesulemete'] },
  'mateus:Josias': { mae: ['Jedida'], filhos: ['Joanã', 'Jeoaquim', 'Zedequias', 'Jeoacaz'], nota: 'Jeoacaz também se chama Salum (1 Cr 3:15; Jr 22:11). Jeoacaz e Zedequias são filhos de Hamutal.' },
  'mateus:Jeoaquim': { mae: ['Zebida'] },
  'mateus:Jeconias': { mae: ['Neústa'], filhos: ['Salatiel', 'Malquirão', 'Pedaías', 'Senazar', 'Jecamias', 'Hosama', 'Nedabias'], nota: 'Tábuas de rações da Babilônia citam “Joaquim, rei de Judá” e cinco filhos dele.' },
  'mateus:Zorobabel': { filhos: ['Mesulão', 'Hananias', 'Selomite', 'Hasubá', 'Oel', 'Berequias', 'Hasadias', 'Jusabe-Hesede'],
    nota: 'Os filhos segundo 1 Cr 3:19-20. Abiúde (Mt 1:13) e Resá (Lc 3:27) não estão na lista. A linha de Hananias segue até Anani (1 Cr 3:21-24), o último da casa de Davi no Antigo Testamento.' },
  'lucas:Natã': { mae: ['Bate-Seba'], irmaos: ['Simeia', 'Sobabe', 'Salomão'] },
  'fim:José': { conjuges: ['Maria'], irmaos: ['Clopas (tradição)'],
    nota: 'Mateus diz que o pai de José é Jacó; Lucas, Eli. Explicação antiga (Júlio Africano, em Eusébio): Jacó e Eli eram meio-irmãos de mãe, Eli morreu sem filhos, e Jacó casou com a viúva, como manda a lei (levirato). Outra (Pseudo-Hilário, Ânio de Viterbo): Lucas traz a linha de Maria, e Eli seria o pai dela. Hegesipo (em Eusébio) diz que Clopas era irmão de José.' },
  'fim:Jesus': { mae: ['Maria'], irmaos: ['Tiago, irmão do Senhor', 'José (Joset)', 'Simão', 'Judas, irmão do Senhor', 'irmãs, sem nome'],
    nota: 'Os irmãos são citados em Mt 13:55-56 e Mc 6:3. Três leituras: filhos de José e Maria; filhos de José de um casamento anterior (Epifânio, Protoevangelho de Tiago); ou primos (Jerônimo). Parentes: Isabel, mãe de João Batista (Lc 1:36). Tradição (Protoevangelho de Tiago): Joaquim e Ana, pais de Maria. Simeão, filho de Clopas, primo de Jesus pela tradição.' },
};
// ---- detalhes da árvore (pedido do autor, 12/12/2026): idade, idade ao gerar, o que fez, divergências ----
// vida: [anos vividos, referência]; ger: [[idade, filho(s), referência]]; lxx: o que muda na Septuaginta; fez: o que a Bíblia (ou a tradição, marcada) conta.
// Idades de Gn 5 e 11 pelo texto hebraico, que o mapa segue. Reis: a ficha calcula a idade pelo reinado (cronologia de Thiele).
const DETALHE = {
  'tronco:Adão': { vida: [930, 'Gn 5:5'], ger: [[130, 'Sete', 'Gn 5:3']], lxx: 'Septuaginta: 230 anos ao gerar Sete.',
    fez: 'O primeiro homem, formado do pó e feito à imagem de Deus (Gn 1:27; 2:7). Cuida do jardim e dá nome aos animais. Desobedece com Eva e é expulso do Éden (Gn 3). Pai de Caim, Abel e Sete.' },
  'tronco:Sete': { vida: [912, 'Gn 5:8'], ger: [[105, 'Enos', 'Gn 5:6']], lxx: 'Septuaginta: 205 anos ao gerar Enos.', fez: 'Dado a Eva “em lugar de Abel, que Caim matou” (Gn 4:25).' },
  'tronco:Enos': { vida: [905, 'Gn 5:11'], ger: [[90, 'Cainã', 'Gn 5:9']], lxx: 'Septuaginta: 190 anos ao gerar Cainã.', fez: 'Nos dias dele “se começou a invocar o nome do Senhor” (Gn 4:26).' },
  'tronco:Cainã': { vida: [910, 'Gn 5:14'], ger: [[70, 'Maalalel', 'Gn 5:12']], lxx: 'Septuaginta: 170 anos ao gerar Maalalel.' },
  'tronco:Maalalel': { vida: [895, 'Gn 5:17'], ger: [[65, 'Jarede', 'Gn 5:15']], lxx: 'Septuaginta: 165 anos ao gerar Jarede.' },
  'tronco:Jarede': { vida: [962, 'Gn 5:20'], ger: [[162, 'Enoque', 'Gn 5:18']], lxx: 'Septuaginta: a mesma idade, 162 anos.',
    fez: 'Segundo a tradição (1 Enoque 6:6; Jubileus 4:15), foi nos dias dele que os anjos vigilantes desceram ao monte Hermom. O nome lembra o verbo hebraico “descer”.' },
  'tronco:Enoque': { vida: [365, 'Gn 5:23'], ger: [[65, 'Matusalém', 'Gn 5:21']], lxx: 'Septuaginta: 165 anos ao gerar Matusalém.',
    fez: 'Andou com Deus 300 anos e “já não foi visto, porque Deus o tomou” (Gn 5:24; Hb 11:5). Judas 14-15 cita uma profecia dele, que está no livro de 1 Enoque. Sétimo a partir de Adão (Jd 14).' },
  'tronco:Matusalém': { vida: [969, 'Gn 5:27'], ger: [[187, 'Lameque', 'Gn 5:25']], lxx: 'Septuaginta: 167 anos ao gerar Lameque (alguns manuscritos: 187).',
    fez: 'O homem que mais viveu na Bíblia. Pelas idades do texto hebraico, morre no ano do Dilúvio (cálculo).' },
  'tronco:Lameque': { vida: [777, 'Gn 5:31'], ger: [[182, 'Noé', 'Gn 5:28']], lxx: 'Septuaginta: 188 anos ao gerar Noé e 753 de vida.',
    fez: 'Ao nascer Noé, diz: “Este nos consolará do nosso trabalho” (Gn 5:29). Morre cinco anos antes do Dilúvio (cálculo). Não é o Lameque da linha de Caim (Gn 4:18-24).' },
  'tronco:Noé': { vida: [950, 'Gn 9:29'], ger: [[500, 'Sem, Cam e Jafé', 'Gn 5:32']], lxx: 'Septuaginta: as mesmas idades.',
    fez: 'Homem justo que achou graça diante de Deus. Constrói a arca e se salva com a família no Dilúvio, aos 600 anos (Gn 7:6). Recebe a aliança do arco-íris (Gn 9). Sem tinha 100 anos dois anos depois do Dilúvio (Gn 11:10), então Noé tinha 502 quando ele nasceu (cálculo).' },
  'tronco:Sem': { vida: [600, 'Gn 11:10-11'], ger: [[100, 'Arfaxade', 'Gn 11:10']], lxx: 'Septuaginta: as mesmas idades.',
    fez: 'Abençoado por Noé: “Bendito seja o Senhor, o Deus de Sem” (Gn 9:26). Pai dos povos semitas. Pelas idades, viveu até a época de Isaque e Jacó (cálculo). A tradição rabínica (Talmude, Nedarim 32b) o identifica com Melquisedeque.' },
  'tronco:Arfaxade': { vida: [438, 'Gn 11:12-13'], ger: [[35, 'Selá', 'Gn 11:12']], lxx: 'Septuaginta: 135 anos ao gerar Cainã, que gera Selá aos 130; Arfaxade vive 565 anos.', fez: 'Nasce dois anos depois do Dilúvio (Gn 11:10).' },
  'tronco:Selá': { vida: [433, 'Gn 11:14-15'], ger: [[30, 'Héber', 'Gn 11:14']], lxx: 'Septuaginta: 130 anos ao gerar Héber e 460 de vida.' },
  'tronco:Héber': { vida: [464, 'Gn 11:16-17'], ger: [[34, 'Pelegue', 'Gn 11:16']], lxx: 'Septuaginta: 134 anos ao gerar Pelegue e 504 de vida.',
    fez: 'Gn 10:21 chama Sem de “pai de todos os filhos de Héber”. Pela leitura tradicional, dele vem o nome “hebreu”. Viveu mais que os sete descendentes que se seguem na linha, até Terá (cálculo).' },
  'tronco:Pelegue': { vida: [239, 'Gn 11:18-19'], ger: [[30, 'Reú', 'Gn 11:18']], lxx: 'Septuaginta: 130 anos ao gerar Reú e 339 de vida.', fez: 'O nome quer dizer “divisão”: nos dias dele “a terra foi dividida” (Gn 10:25). Muitos ligam isso a Babel (Gn 11:1-9).' },
  'tronco:Reú': { vida: [239, 'Gn 11:20-21'], ger: [[32, 'Serugue', 'Gn 11:20']], lxx: 'Septuaginta: 132 anos ao gerar Serugue e 339 de vida.' },
  'tronco:Serugue': { vida: [230, 'Gn 11:22-23'], ger: [[30, 'Naor', 'Gn 11:22']], lxx: 'Septuaginta: 130 anos ao gerar Naor e 330 de vida.' },
  'tronco:Naor': { vida: [148, 'Gn 11:24-25'], ger: [[29, 'Terá', 'Gn 11:24']], lxx: 'Septuaginta: 79 anos ao gerar Terá e 208 de vida.' },
  'tronco:Terá': { vida: [205, 'Gn 11:32'], ger: [[70, 'Abrão, Naor e Harã', 'Gn 11:26']], lxx: 'Samaritano: 145 anos de vida.',
    fez: 'Sai de Ur dos caldeus rumo a Canaã e para em Harã, onde morre (Gn 11:31-32). “Serviu a outros deuses” (Js 24:2). Abraão sai de Harã aos 75 anos, depois da morte do pai (Gn 12:4; At 7:4). Por isso muitos entendem que Abraão nasceu quando Terá tinha 130 anos, e que Gn 11:26 só dá a idade do primeiro filho. É a cronologia que o mapa usa.' },
  'tronco:Abraão': { vida: [175, 'Gn 25:7'], ger: [[86, 'Ismael', 'Gn 16:16'], [100, 'Isaque', 'Gn 21:5']],
    fez: 'Chamado por Deus a sair de Harã aos 75 anos (Gn 12:4). Recebe a promessa da terra e da descendência, a aliança da circuncisão (aos 99) e o nome novo. Oferece Isaque no monte Moriá (Gn 22). “Pai de todos os que creem” (Rm 4:11). Sepultado por Isaque e Ismael na caverna de Macpela (Gn 25:9).' },
  'tronco:Isaque': { vida: [180, 'Gn 35:28'], ger: [[60, 'Esaú e Jacó', 'Gn 25:26']],
    fez: 'O filho da promessa, nascido quando Sara tinha 90 anos. Quase oferecido em sacrifício (Gn 22). Casa com Rebeca aos 40 anos (Gn 25:20). Abençoa Jacó pensando que é Esaú (Gn 27). Vive mais que todos os patriarcas depois de Terá.' },
  'tronco:Jacó': { vida: [147, 'Gn 47:28'], ger: [[91, 'José (cálculo: tinha 130 ao chegar ao Egito, quando José tinha 39)', 'Gn 41:46, 53-54; 45:6; 47:9']],
    fez: 'Compra a primogenitura de Esaú e recebe a bênção. Sonha com a escada em Betel. Serve Labão 20 anos por Lia e Raquel. Luta com Deus em Peniel e passa a se chamar Israel (Gn 32:28). Desce ao Egito com 70 pessoas (Gn 46:27) e abençoa os doze filhos (Gn 49).' },
  'tronco:Judá': { fez: 'Quarto filho de Jacó e Lia. Propõe vender José em vez de matá-lo (Gn 37:26-27) e depois se oferece como escravo no lugar de Benjamim (Gn 44:33). Recebe a bênção do cetro: “o cetro não se arredará de Judá” (Gn 49:10). Tamar, sua nora, é a primeira mulher que Mateus cita (Mt 1:3).' },
  'tronco:Perez': { fez: 'Rompe à frente do irmão gêmeo no parto; o nome quer dizer “brecha” (Gn 38:29). “Seja a sua casa como a casa de Perez” vira bênção em Belém (Rt 4:12). Desce ao Egito com Jacó, com os filhos Esrom e Hamul (Gn 46:12).' },
  'tronco:Esrom': { fez: 'Desce ao Egito com Jacó (Gn 46:12). Daqui a linha passa os anos do Egito: de Esrom a Naassom, que sai no Êxodo, só há dois nomes.' },
  'tronco:Arão (Rão)': { fez: 'A Bíblia só registra o nome, nas genealogias. O texto crítico de Lucas traz aqui dois nomes, Admim e Arni.' },
  'tronco:Aminadabe': { fez: 'A filha, Eliseba, casa com Arão, o sacerdote (Êx 6:23): a casa de Judá se liga à de Levi.' },
  'tronco:Naassom': { fez: 'Príncipe da tribo de Judá no deserto (Nm 1:7; 2:3). Traz a primeira oferta na dedicação do altar (Nm 7:12). Segundo a tradição rabínica (Talmude, Sotá 37a), foi o primeiro a entrar no mar Vermelho.' },
  'tronco:Salmom': { fez: 'Mateus diz que gerou Boaz de Raabe, a mulher de Jericó (Mt 1:5): a segunda mulher que Mateus cita. 1 Cr 2:51 chama um Salma de “pai de Belém”.' },
  'tronco:Boaz': { fez: 'Homem rico de Belém, parente de Elimeleque. Deixa Rute colher no seu campo, resgata a terra de Noemi e casa com Rute (Rt 2–4). Rute, a moabita, é a terceira mulher que Mateus cita. Segundo a tradição rabínica (Talmude, Bava Batra 91a), Boaz é o juiz Ibsã, de Belém.' },
  'tronco:Obede': { fez: 'Criado por Noemi; as vizinhas dizem: “Nasceu um filho a Noemi” (Rt 4:16-17). Avô de Davi.' },
  'tronco:Jessé': { fez: 'Belemita, da tribo de Judá. Samuel unge Davi na casa dele (1 Sm 16). Isaías anuncia o Messias como “um rebento do tronco de Jessé” (Is 11:1, 10).' },
  'tronco:Davi': { vida: [70, '2 Sm 5:4'], ger: [],
    fez: 'Pastor de Belém ungido por Samuel. Vence Golias. Reina 7 anos e meio em Hebrom e 33 em Jerusalém, dos 30 aos 70 anos (2 Sm 5:4-5). Leva a arca a Jerusalém e recebe a promessa de um reino eterno (2 Sm 7). Peca com Bate-Seba, “a que fora mulher de Urias”, a quarta mulher que Mateus cita (Mt 1:6). Autor de muitos salmos.' },
  'sacerdotes:Levi': { vida: [137, 'Êx 6:16'], fez: 'Terceiro filho de Jacó e Lia. Com Simeão, vinga Diná em Siquém (Gn 34). A tribo dele recebe o sacerdócio e o serviço do santuário, sem herança de terra (Nm 18:20-24).' },
  'sacerdotes:Coate': { vida: [133, 'Êx 6:18'], fez: 'Desce ao Egito com Jacó (Gn 46:11). Os coatitas carregam a arca e os utensílios do santuário no deserto (Nm 4:4-15).' },
  'sacerdotes:Anrão': { vida: [137, 'Êx 6:20'], fez: 'Pai de Arão, Moisés e Miriã. Entre Coate, que desceu ao Egito, e Moisés, que saiu dele, só há Anrão: muitos veem gerações omitidas aqui.' },
  'sacerdotes:Arão': { vida: [123, 'Nm 33:39'], ger: [], fez: 'Tinha 83 anos quando falou com faraó (Êx 7:7). Porta-voz de Moisés. Faz o bezerro de ouro (Êx 32). Primeiro sumo sacerdote; a vara dele floresce (Nm 17). Morre no monte Hor.' },
  'sacerdotes:Eleazar': { fez: 'Sucede Arão no monte Hor (Nm 20:28) e reparte a terra com Josué (Js 14:1). Sepultado em Gibeá de Fineias (Js 24:33).' },
  'sacerdotes:Fineias': { fez: 'Detém a praga em Baal-Peor e recebe “a aliança de um sacerdócio perpétuo” (Nm 25:7-13). Sacerdote na guerra contra Benjamim (Jz 20:28).' },
  'sacerdotes:Zadoque': { fez: 'Fica fiel a Davi na revolta de Absalão e unge Salomão (1 Rs 1:39). Ezequiel reserva o altar do novo templo aos filhos de Zadoque (Ez 44:15).' },
  'sacerdotes:Hilquias': { fez: 'Acha o livro da Lei no templo no 18º ano de Josias (2 Rs 22:8), o que leva à grande reforma.' },
  'sacerdotes:Seraías': { fez: 'Sumo sacerdote na queda de Jerusalém. Morto por Nabucodonosor em Ribla (2 Rs 25:18-21). Avô de Josué, o sumo sacerdote da volta, e antepassado de Esdras (Ed 7:1).' },
  'sacerdotes:Jeozadaque': { fez: 'Levado ao exílio por Nabucodonosor (1 Cr 6:15). Pai de Josué, o sumo sacerdote da volta (Ag 1:1).' },
  'mateus:Salomão': { fez: 'Pede sabedoria a Deus e constrói o templo (1 Rs 3; 6). Escreve provérbios e cânticos. No fim, as esposas desviam o coração dele para outros deuses, e o reino se divide depois dele (1 Rs 11).' },
  'mateus:Roboão': { fez: 'Recusa aliviar o jugo do povo, e as dez tribos do norte se separam: fica só com Judá e Benjamim (1 Rs 12). O faraó Sisaque saqueia Jerusalém (1 Rs 14:25-26).' },
  'mateus:Abias': { fez: 'Vence Jeroboão em Zemaraim (2 Cr 13). Também chamado Abião (1 Rs 15:1).' },
  'mateus:Asa': { fez: 'Tira os ídolos e depõe a avó Maaca do posto de rainha-mãe (1 Rs 15:11-13). Na doença dos pés, busca os médicos e não o Senhor (2 Cr 16:12).' },
  'mateus:Josafá': { fez: 'Manda levitas ensinar a Lei nas cidades (2 Cr 17:7-9). Alia-se a Acabe. Vence Moabe e Amom com louvor, no deserto de Tecoa (2 Cr 20).' },
  'mateus:Jorão': { fez: 'Casa com Atalia, filha de Acabe, mata os irmãos e anda nos caminhos de Israel. Edom se revolta, e ele morre de uma doença nas entranhas (2 Cr 21).' },
  'mateus:Acazias': { fez: 'Reina um ano e é morto por Jeú (2 Rs 9:27). Depois dele, a mãe, Atalia, mata a família real e reina seis anos.' },
  'mateus:Joás': { fez: 'Escondido de Atalia no templo, é coroado com 7 anos pelo sacerdote Joiada e restaura o templo. Depois da morte de Joiada, manda apedrejar Zacarias, filho dele (2 Cr 24:20-22; Mt 23:35).' },
  'mateus:Amazias': { fez: 'Vence Edom, mas adora os deuses dele e é derrotado por Jeoás, rei de Israel (2 Cr 25). Morto numa conspiração em Laquis.' },
  'mateus:Uzias': { fez: 'Reinado longo e próspero. Entra no templo para queimar incenso e fica leproso até morrer (2 Cr 26:16-21). Isaías vê o Senhor no trono “no ano da morte do rei Uzias” (Is 6:1).' },
  'mateus:Jotão': { fez: 'Constrói a porta superior do templo (2 Rs 15:35). Isaías, Oseias e Miqueias profetizam no tempo dele.' },
  'mateus:Acaz': { fez: 'Faz o filho passar pelo fogo e pede ajuda à Assíria contra Israel e a Síria. Recebe de Isaías o sinal: “a virgem conceberá” (Is 7:14).' },
  'mateus:Ezequias': { fez: 'Reforma o culto e quebra a serpente de bronze (2 Rs 18:4). Jerusalém é livrada de Senaqueribe (2 Rs 19). Recebe mais 15 anos de vida (2 Rs 20:6) e cava o túnel de Siloé (2 Rs 20:20).' },
  'mateus:Manassés': { fez: 'O reinado mais longo de Judá, e o mais idólatra (2 Rs 21). Levado à Babilônia, se arrepende e volta (2 Cr 33:11-13).' },
  'mateus:Amom': { fez: 'Reina dois anos e é morto pelos próprios servos (2 Rs 21:23).' },
  'mateus:Josias': { fez: 'Começa a reinar com 8 anos. Acha-se o livro da Lei no templo; ele faz a maior reforma de Judá e celebra a Páscoa (2 Rs 22–23). Morre em Megido, contra o faraó Neco.' },
  'mateus:Jeoaquim': { fez: 'Posto no trono pelo faraó Neco. Queima o rolo de Jeremias (Jr 36:23). No reinado dele, Nabucodonosor leva Daniel para a Babilônia (Dn 1:1).' },
  'mateus:Jeconias': { fez: 'Reina três meses e é levado para a Babilônia em 597 a.C. No 37º ano do cativeiro sai da prisão e come à mesa do rei (2 Rs 25:27-30). A sentença de Jr 22:30 explica, para muitos, por que Jesus não é filho de sangue de José.' },
  'mateus:Salatiel': { fez: 'Nasce no exílio. Pai (ou tio, segundo 1 Cr 3:19) de Zorobabel (Ed 3:2).' },
  'mateus:Zorobabel': { fez: 'Lidera a volta da Babilônia em 538 a.C., lança os alicerces do templo e o conclui em 515 (Ed 3; 6:15). Deus o chama de “anel de selar” (Ag 2:23).' },
  'lucas:Natã': { fez: 'Não é o profeta Natã. Zacarias 12:12 cita “a família da casa de Natã” no luto por aquele a quem traspassaram.' },
  'lucas:Neri': { fez: 'Pai de Salatiel, segundo Lucas. Explicações: avô materno, pai legal por levirato, ou outro Salatiel.' },
  'fim:José': { fez: 'Carpinteiro de Nazaré (Mt 13:55), da casa de Davi. Homem justo: recebe Maria depois do sonho, foge com a família para o Egito e se estabelece em Nazaré (Mt 1–2).' },
  'fim:Jesus': { fez: 'Nasce em Belém antes da morte de Herodes. Começa o ministério “com cerca de trinta anos” (Lc 3:23), morre na cruz e ressuscita ao terceiro dia por volta de 33 d.C. Idade: cerca de 33 anos pela tradição; pelas datas históricas, pode chegar a uns 37.' },
};
// texto sobre cada coluna da árvore: abre ao clicar no título
const SOBRE = {
  tronco: ['De Adão a Davi', [
    ['Como se forma', 'De Adão a Terá: Gn 5 e 11, com a idade de cada pai ao gerar o filho e os anos que viveu. De Abraão a Davi: Gênesis, Rute 4:18-22 e 1 Crônicas 1–2. Mateus começa em Abraão; Lucas sobe até “Adão, filho de Deus”.'],
    ['Dez e dez', 'A Mishná (Avot 5:2) conta dez gerações de Adão a Noé e dez de Noé a Abraão.'],
    ['As idades', 'O mapa segue o texto hebraico. Na Septuaginta, a maioria dos pais de Gn 5 e 11 tem 100 anos a mais ao gerar o filho, e a Criação recua para cerca de 5500 a.C. Lucas (3:36) segue a Septuaginta e põe um Cainã entre Arfaxade e Selá.'],
    ['De Salmom a Davi', 'Rute 4 e Mateus dão só quatro gerações entre a conquista, com Salmom e Raabe (~1406 a.C.), e Davi (~1040 a.C.): cerca de 366 anos. A maioria dos estudiosos vê gerações omitidas; a tradição rabínica estica a vida dos personagens (Boaz com 80 anos ao casar).'],
    ['Do Egito ao Êxodo', 'De Esrom, que desce ao Egito, a Naassom, que sai no Êxodo, só há Arão (Rão) e Aminadabe para cerca de 215 a 430 anos. Na linha de Levi o mesmo acontece com Coate e Anrão.'] ] ],
  sacerdotes: ['Sacerdotes (1 Cr 6:1-15)', [
    ['Como se forma', 'A linha de Levi, de pai para filho, até Jeozadaque, levado ao exílio. Nem todos foram sumos sacerdotes, e faltam alguns que a história cita, como Joiada (2 Rs 11) e Urias (2 Rs 16:10-11). Os 24 sumos sacerdotes com datas estão na faixa “Sumos sacerdotes”, em Atuação e reinado.'],
    ['Ligação com Judá', 'Arão casou com Eliseba, filha de Aminadabe e irmã de Naassom (Êx 6:23). Isabel, mãe de João Batista, era “das filhas de Arão” e parente de Maria (Lc 1:5, 36).'],
    ['Depois do exílio', 'Neemias 12:10-11 continua a linha: Josué, Joiaquim, Eliasibe, Joiada, Jônatas (Joanã) e Jadua. Esdras descende de Seraías (Ed 7:1-5).'] ] ],
  mateus: ['Mateus 1 (por Salomão)', [
    ['Três séries de 14', 'Mt 1:17: de Abraão a Davi, de Davi ao exílio e do exílio a Cristo, 14 gerações cada. A terceira só tem 13 nomes se José e Jesus forem contados à parte. Por que 14: 2 × 7, ou o valor das letras de Davi em hebraico (D-V-D = 4 + 6 + 4).'],
    ['Os reis que Mateus pula', 'Acazias, Joás e Amazias, entre Jorão e Uzias, e Jeoaquim, entre Josias e Jeconias. Na árvore estão tracejados.'],
    ['As mulheres de Mateus', 'Antes de Maria, Mateus cita quatro: Tamar (1:3), Raabe (1:5), Rute (1:5) e “a que fora mulher de Urias”, Bate-Seba (1:6). Três eram estrangeiras, e todas têm uma história fora do comum.'],
    ['A sentença de Jeconias', '“Nenhum dos seus descendentes prosperará, para se assentar no trono de Davi” (Jr 22:30). Para muitos, por isso Jesus não poderia ser filho de sangue de José pela linha de Salomão. Ageu 2:23 chama Zorobabel de “anel de selar”, a imagem que Jr 22:24 tirou de Jeconias.'] ] ],
  lucas: ['Lucas 3 (por Natã)', [
    ['Como se forma', 'Lucas sobe de Jesus até “Adão, filho de Deus” (Lc 3:23-38). De Abraão a Davi é igual a Mateus. Depois de Davi segue Natã, irmão de Salomão, e só volta a cruzar Mateus em Salatiel e Zorobabel. Com o Cainã da Septuaginta, são 77 nomes de Jesus até Deus, a conta de Agostinho. O texto crítico traz Admim e Arni no lugar de Arão (Rão).'],
    ['Mateus e Lucas lado a lado', 'Iguais de Abraão a Davi. De Davi a Salatiel, Mateus tem 14 reis e Lucas, 20 nomes sem reis. Entre Zorobabel e José, Mateus tem 9 nomes e Lucas, 18. As duas linhas chegam a José: Mateus por Jacó, Lucas por Eli.'],
    ['Explicações para a diferença', 'Levirato: Jacó e Eli eram meio-irmãos de mãe; Eli morreu sem filhos e Jacó casou com a viúva (Júlio Africano, em Eusébio, História Eclesiástica 1.7). Linha de Maria: Lucas traria a genealogia de Maria, e Eli seria o sogro de José (Pseudo-Hilário, séc. V; Ânio de Viterbo, 1498). Adoção (Agostinho). Linha do trono e linha de sangue (Lord Hervey). Para a crítica moderna, construções teológicas (Raymond Brown). O mapa não escolhe uma.'],
    ['Salatiel e Zorobabel', 'Mateus faz Salatiel filho de Jeconias; Lucas, de Neri. 1 Cr 3:19 faz Zorobabel filho de Pedaías, irmão de Salatiel. Explicações: levirato, pai legal ou outras pessoas com o mesmo nome (Richard Bauckham). A linha tracejada liga os dois nas duas colunas.'] ] ],
};

