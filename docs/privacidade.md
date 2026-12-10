# Política de Privacidade — Rodagem

> **Rascunho.** Revise os trechos entre colchetes antes de publicar. Este texto
> não substitui a orientação de um advogado.

Última atualização: [data da publicação]

## 1. Quem é o responsável (controlador)

O Rodagem é um projeto pessoal de [nome completo], pessoa física, residente em
Araras-SP. Contato para assuntos de privacidade: [e-mail de contato].

## 2. Quais dados coletamos e para quê

Coletamos só o necessário para o app funcionar.

| Dado                                                                                                   | Para quê                                                                                                                                                                                                                | Base legal (LGPD, art. 7º)                           |
| ------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------- |
| E-mail e senha (a senha é guardada só como hash pelo Supabase)                                         | Criar a conta e fazer login                                                                                                                                                                                             | Execução de contrato (V)                             |
| Nome e foto do perfil do Google, se você entrar com o Google                                           | Mostrar seu nome no app                                                                                                                                                                                                 | Execução de contrato (V)                             |
| Cidade e UF                                                                                            | Mostrar onde você está e preencher registros                                                                                                                                                                            | Consentimento (I), pedido na hora                    |
| Localização do aparelho                                                                                | **Só** para descobrir a cidade. As coordenadas, arredondadas para cerca de 1 km, vão do nosso servidor para o serviço Nominatim (OpenStreetMap), que devolve a cidade. Elas **não são gravadas nem registradas em log** | Consentimento (I), pedido pelo navegador             |
| Veículo (moto, carro ou outro): nome, placa, capacidade do tanque e foto, todos opcionais menos o nome | Identificar o veículo e estimar a autonomia                                                                                                                                                                             | Execução de contrato (V)                             |
| Abastecimentos, km, manutenções, valores, postos e oficinas                                            | É o próprio objetivo do app: histórico, consumo e alertas                                                                                                                                                               | Execução de contrato (V)                             |
| Lugares digitados no planejador de viagem (saída, paradas e destino)                                   | **Só** para calcular a distância de cada trecho. O texto vai do nosso servidor para o OpenStreetMap (Nominatim acha o lugar; OSRM calcula o caminho). **Não é gravado nem registrado em log**; a viagem fica só na tela | Execução de contrato (V), quando você pede o cálculo |
| Registros técnicos de acesso (IP, data e hora), mantidos pelos provedores                              | Segurança: detectar abusos e investigar incidentes                                                                                                                                                                      | Legítimo interesse (IX)                              |

Não coletamos dados sensíveis, não vendemos dados, não fazemos perfis de
publicidade e não usamos seus dados para treinar inteligência artificial.

## 3. Com quem compartilhamos (operadores)

| Serviço                          | O que faz                                                    | Onde                                     |
| -------------------------------- | ------------------------------------------------------------ | ---------------------------------------- |
| Supabase                         | Banco de dados, login e armazenamento das fotos              | [região do projeto, ex.: Estados Unidos] |
| Google                           | Login com Google, só se você escolher essa opção             | Global                                   |
| OpenStreetMap (Nominatim)        | Converte a localização em cidade e acha os lugares da viagem | Europa                                   |
| OSRM (project-osrm.org, FOSSGIS) | Calcula a distância de carro entre os lugares da viagem      | Europa                                   |
| [Vercel ou Netlify]              | Hospedagem do site                                           | Global                                   |

Como alguns servidores ficam fora do Brasil, há transferência internacional de
dados, feita com prestadores que adotam cláusulas de proteção de dados (LGPD, art. 33).

## 4. Cookies

Usamos **apenas cookies essenciais**: os de sessão do login (para você continuar
conectado) e um que lembra qual veículo você escolheu no seletor. Não usamos cookies de análise, de publicidade ou de terceiros, por isso
não há banner de consentimento de cookies.

### Dados guardados no seu aparelho

Para funcionar sem sinal (no posto, por exemplo), o app guarda no próprio aparelho:

- a tela de registrar abastecimento e os arquivos do app, para abrir offline;
- abastecimentos feitos sem conexão, até serem enviados (aí são apagados);
- seus **Ajustes** (tamanho do texto, contraste, cores, botões, mão, animações). Eles
  nunca vão para o nosso servidor, porque podem dizer algo sobre a sua saúde;
- uma marca de que a abertura animada já passou nesta sessão, para ela não repetir.
  Some sozinha quando o app ou a aba é fechado.

Nada disso é enviado a terceiros. Ao **sair da conta**, o app apaga tudo o que guardou
no aparelho.

## 5. Por quanto tempo guardamos

- **Dados da conta e registros:** enquanto a conta existir.
- **Ao excluir a conta:** tudo é apagado na hora (perfil, motos, abastecimentos,
  manutenções e fotos). Cópias de backup do provedor somem no ciclo normal de
  backups, em até [7] dias.
- **Registros de acesso:** pelo prazo de retenção de logs dos provedores ([confira no plano do Supabase e da hospedagem]). Se o app passar a ter fins econômicos, o Marco Civil da Internet (art. 15) exige guardar esses registros por 6 meses.

## 6. Seus direitos (LGPD, art. 18)

Dentro do app, em **Minha conta**, você pode:

- ver e corrigir seus dados a qualquer momento;
- **exportar** todos os seus dados em um arquivo (portabilidade);
- **excluir** sua conta e todos os dados;
- retirar o consentimento da localização (é só não usar o botão ou bloquear no navegador).

Para qualquer outro pedido (confirmar o tratamento, saber com quem compartilhamos,
revisar algo), escreva para [e-mail de contato]. Respondemos em até 15 dias.

## 7. Segurança

Conexão sempre criptografada (HTTPS), dados guardados criptografados pelo provedor,
senhas só como hash e regras no banco que impedem que uma pessoa veja os dados de
outra. Detalhes em [SECURITY.md](../SECURITY.md). Se houver um incidente que possa
afetar você, avisaremos por e-mail.

## 8. Crianças

O app não é destinado a menores de 18 anos.

## 9. Mudanças nesta política

Se mudarmos algo importante, avisaremos no app antes de a mudança valer.
