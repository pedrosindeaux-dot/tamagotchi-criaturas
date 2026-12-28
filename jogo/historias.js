// Vida na floresta: duplas da mitologia, pedidos do dia e enfeites. Só textos e números; as regras estão em regras.js.

// Cada cena é uma lista de passos [ato de a, ato de b], ou 'corre' (a foge, b persegue). Os atos são os de fazenda3d.js.
const DUPLAS = [
  ['pegaso','quimera','rivais','Contas antigas','Foi montado em Pégaso que um herói venceu a Quimera. Ela ainda não esqueceu.','fogo',[['empinar','rugir'],['asas','fogo'],'corre',['pirueta','fogo']]],
  ['medusa','pegaso','família','Mãe e filho','Pégaso nasceu da Medusa. Ele fica quieto enquanto ela canta, sem olhar nos olhos.','amor',[['cantar','sentar'],['acenar','cheirar'],['cantar','empinar']]],
  ['cerbero','hidra','família','Doze opiniões','São irmãos. Somando as cabeças, ninguém termina uma frase.','agua',[['rugir','rugir'],['pular','cantar'],['sentar','rugir'],['rolar','cantar']]],
  ['esfinge','quimera','família','Enigma em família','A Esfinge pergunta, e o leão, a cabra e a cobra respondem três coisas diferentes.','ouro',[['sentar','sentar'],['asas','rugir'],['sentar','girar']]],
  ['hipogrifo','grifo','família','Tal pai, tal filho','O hipogrifo é filho de um grifo com uma égua. Puxou as asas do pai.','pena',[['asas','asas'],['empinar','empinar'],['pirueta','pirueta']]],
  ['sereia','hipocampo','amigos','Balé das marés','Um canta, o outro dança. O mar faz o resto.','agua',[['cantar','girar'],['girar','girar'],['acenar','pular'],'corre']],
  ['cerbero','lobisomem','amigos','Dueto para a lua','Quatro vozes, nenhuma afinada, todas felizes.','nota',[['sentar','uivar'],['rugir','uivar'],['pular','pular'],'corre']],
  ['centauro','satiro','amigos','A festa não acaba','Os dois seguiam o deus do vinho em todas as festas. O costume ficou.','folha',[['empinar','cantar'],['girar','girar'],['pular','cantar'],['acenar','pular']]],
  ['ciclope','satiro','amigos','Flauta para gigante','Numa peça grega, os sátiros moravam com o Ciclope. Ele ainda pede a mesma música.','nota',[['sentar','cantar'],['acenar','cantar'],['golpe','pular']]],
  ['minotauro','ciclope','rivais','Queda de braço','Empate de novo. A mesa não resistiu.','poeira',[['rugir','rugir'],['golpe','golpe'],['golpe','golpe'],['sentar','sentar']]],
  ['medusa','basilisco','rivais','Quem pisca primeiro','Os dois petrificam com o olhar. Ninguém quer ganhar esse jogo.','verde',[['sentar','cheirar'],['sentar','sentar'],['girar','rugir'],['acenar','cheirar']]],
  ['troll','orc','rivais','Guerra de lama','Começou por causa de uma ponte. Hoje é só diversão.','poeira',[['cavar','golpe'],['golpe','golpe'],'corre',['sentar','sentar']]],
  ['yeti','troll','amigos','Primos distantes','Um traz a neve, o outro traz as pedras. O boneco fica enorme.','neve',[['acenar','acenar'],['golpe','cavar'],['golpe','golpe']]],
  ['yeti','fenix','rivais','Quente e frio','Ela derrete, ele congela. No meio, fica morno.','neve',[['rugir','asas'],['golpe','girar'],'corre',['acenar','cantar']]],
  ['dragao','fenix','amigos','Fogo com fogo','Um acende, a outra renasce. Juntos, iluminam a noite.','fogo',[['fogo','asas'],['asas','girar'],['pirueta','pirueta'],['fogo','cantar']]],
  ['grifo','dragao','rivais','Guardiões do ouro','Os dois guardam tesouros e juram que falta uma moeda.','ouro',[['rugir','rugir'],['asas','fogo'],'corre',['empinar','asas']]],
  ['harpia','dragao','rivais','Roubo do tesouro','Era só uma moedinha. O dragão contou.','ouro',[['girar','rugir'],['asas','fogo'],'corre',['pirueta','rugir']]],
  ['harpia','sereia','rivais','Quem canta melhor','Nas histórias mais antigas, as sereias também eram mulheres-pássaro.','nota',[['cantar','acenar'],['girar','cantar'],['cantar','cantar']]],
  ['harpia','fenix','amigos','Voo sincronizado','Uma é o vento, a outra é o fogo. Aplausos.','pena',[['asas','asas'],['pirueta','pirueta'],['girar','girar'],['pirueta','pirueta']]],
  ['dragao','leviata','rivais','Céu contra mar','Um cospe fogo, o outro apaga. Pode durar séculos.','agua',[['fogo','rugir'],['asas','rugir'],['fogo','cantar']]],
  ['kraken','leviata','rivais','O dono do fundo','Os dois dizem que o mar é deles. O mar não comentou.','agua',[['rugir','rugir'],['girar','cantar'],['rugir','rugir']]],
  ['sereia','kraken','amigos','Concerto para oito braços','Ela canta e ele toca tudo ao mesmo tempo.','nota',[['cantar','girar'],['cantar','cantar'],['acenar','girar']]],
  ['hipocampo','leviata','amigos','Carona na onda','Quando o Leviatã se mexe, o hipocampo surfa.','agua',[['acenar','cantar'],['pular','rugir'],'corre',['girar','cantar']]],
  ['unicornio','pegaso','amigos','Corrida ao arco-íris','Um corre, o outro voa. Chegam juntos toda vez.','arco',[['empinar','empinar'],'corre',['girar','pirueta'],['cheirar','cheirar']]],
  ['unicornio','satiro','amigos','Dança das flores','Onde um pisa e o outro dança, nasce um jardim.','folha',[['cheirar','cantar'],['girar','girar'],['empinar','pular']]],
  ['kitsune','esfinge','rivais','Charada contra truque','A Esfinge faz a pergunta. A raposa troca a pergunta.','azul',[['sentar','sentar'],['girar','asas'],['pular','sentar'],['rolar','sentar']]],
  ['kitsune','lobisomem','amigos','Noite de lua','Os dois mudam de forma. Só um deles faz isso de propósito.','azul',[['girar','uivar'],['pular','pular'],'corre',['sentar','uivar']]],
  ['orc','centauro','rivais','Treino pesado','Força contra velocidade. O treino virou amizade, mas não conte a eles.','poeira',[['golpe','empinar'],['rugir','acenar'],'corre',['golpe','cheirar']]],
  ['minotauro','esfinge','amigos','A saída do labirinto','Ela sabe a resposta. Ele não quer ouvir a dica.','ouro',[['acenar','sentar'],['golpe','asas'],['pular','sentar']]],
  ['centauro','hipogrifo','amigos','Meio cavalo, inteiro amigo','Cada um é metade cavalo. Juntos, somam um cavalo e uma longa conversa.','poeira',[['empinar','empinar'],'corre',['acenar','cheirar'],['pular','asas']]],
  ['basilisco','hidra','amigos','Nó de cobra','Foram se abraçar e agora ninguém sabe qual pescoço é de quem.','verde',[['cheirar','cantar'],['rugir','rugir'],['cheirar','cantar']]],
].map(([a,b,laco,nome,conto,faisca,passos]) => ({id:a+'-'+b,a,b,laco,nome,conto,faisca,passos}));

// Pedido próprio de cada criatura: [tipo, objeto, pedido, agradecimento].
// tipos: achar (um objeto escondido), juntar (cinco em volta da casa), plateia (pegar as notas do show), perdida (encontrar a criatura).
const PEDIDOS = {
  minotauro:['achar','novelo','Perdi o novelo que me mostra a saída do labirinto.','Agora eu sei voltar. Quase sempre.'],
  ciclope:['juntar','ovelha','Minhas ovelhas fugiram, e eu conto com um olho só. Me ajuda?','Todas aqui! Contei duas vezes.'],
  medusa:['achar','espelho','Esconderam o meu espelho. Prometo olhar só de lado.','Continuo linda. Obrigada por trazer de costas.'],
  troll:['juntar','pedra','Caíram pedras da minha ponte. Traz de volta?','Ponte pronta. Você passa de graça.'],
  orc:['achar','tambor','Meu tambor sumiu. Sem ele, ninguém marcha direito.','Agora sim! Tum, tum, tum.'],
  hidra:['plateia','nota','Ensaiamos um coral com todas as cabeças. Assiste?','Cinco cabeças, um só obrigado.'],
  cerbero:['juntar','osso','Enterramos cinco ossos, e cada cabeça lembra de um lugar diferente.','Achamos! Agora falta decidir quem rói primeiro.'],
  basilisco:['achar','oculos','Perdi meus óculos escuros. É para a segurança de todos.','Pronto. Já pode olhar para mim.'],
  hipogrifo:['juntar','pena','Perdi penas na última pirueta. Junta para mim?','Ficaram ótimas. Vou voar com mais juízo.'],
  lobisomem:['achar','camisa','Acordei sem a minha camisa. De novo.','Era a última que ainda tinha botões.'],
  esfinge:['achar','pergaminho','Perdi o pergaminho com a resposta do meu enigma.','Então era isso! Não conte a ninguém.'],
  centauro:['juntar','flecha','Treinei a mira e errei todas. Pega as flechas para mim?','Cinco flechas, zero acertos. Amanhã melhora.'],
  sereia:['achar','concha','Perdi a concha onde guardo a minha voz.','Ouça: ela ainda está cantando.'],
  dragao:['juntar','moeda','Faltam cinco moedas no meu tesouro. Eu sei porque contei.','Dez mil e cinco. Agora durmo tranquilo.'],
  fenix:['juntar','brasa','Espalhei brasas na última vez que renasci. Junta para mim?','Guardadas para a próxima vez.'],
  unicornio:['juntar','flor','Quero fazer uma coroa. Me ajuda a colher cinco flores?','Ficou linda no chifre!'],
  kraken:['plateia','nota','Aprendi a tocar oito instrumentos. Ao mesmo tempo.','Bis? Sempre tem bis.'],
  grifo:['achar','joia','Uma joia caiu do meu ninho. Você viu?','De volta ao ninho. Vou dormir em cima dela.'],
  yeti:['juntar','cristal','Meus cristais de gelo rolaram morro abaixo.','Nenhum derreteu. Que sorte!'],
  kitsune:['perdida','','começou a brincar de esconde-esconde e não avisou ninguém.','Você me achou! Agora é a sua vez de se esconder.'],
  pegaso:['achar','ferradura','Perdi uma ferradura de ouro lá no alto. Ela caiu por aí.','Agora faço chover com os quatro cascos.'],
  leviata:['achar','sino','O sino do meu farol caiu, e os barcos estão perdidos.','Blém! Mar seguro outra vez.'],
  quimera:['perdida','','saiu para passear. O leão, a cabra e a cobra discutiram o caminho e se perderam.','A cabra estava certa. Não conte ao leão.'],
  harpia:['achar','joia','Perdi meu objeto brilhante preferido. Ele era meu. Quase.','Brilha mais do que eu lembrava. Não pergunte de quem é.'],
  hipocampo:['juntar','perola','Meu colar arrebentou, e as pérolas se espalharam.','Colar novo, dança nova!'],
  satiro:['plateia','nota','Fiz uma música nova na flauta. Só falta a plateia.','A melhor plateia do bosque é você.'],
};
const COISAS = {novelo:'o novelo',ovelha:'as ovelhas',espelho:'o espelho',pedra:'as pedras',tambor:'o tambor',osso:'os ossos',oculos:'os óculos',pena:'as penas',camisa:'a camisa',pergaminho:'o pergaminho',flecha:'as flechas',concha:'a concha',moeda:'as moedas',brasa:'as brasas',flor:'as flores',joia:'a joia',cristal:'os cristais',ferradura:'a ferradura',sino:'o sino',perola:'as pérolas',nota:'as notas'};

const ENFEITES = [['flores','Canteiro',4],['cogumelos','Cogumelos',4],['lanterna','Lanterna',6],['banco','Banco',8],['cerejeira','Cerejeira',10],['bandeiras','Bandeirinhas',10],['balanco','Balanço',12],['fogueira','Fogueira',12],['arco','Arco de flores',14],['poco','Poço',16],['fonte','Fonte',20],['estatua','Estátua',30]].map(([id,nome,preco]) => ({id,nome,preco}));
if (typeof module !== 'undefined') module.exports = {DUPLAS,PEDIDOS,COISAS,ENFEITES};
