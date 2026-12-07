# Robótica em Circuito

Guia em português para aprender Arduino UNO R3 em casa. As atividades começam no Tinkercad Circuits e podem ser repetidas com um kit físico.

## Abrir o guia

Abra `index.html` diretamente no navegador. Para servir a pasta por HTTP, execute `python -m http.server 8000` na raiz do projeto e acesse `http://localhost:8000`.

O site funciona em hospedagem estática, inclusive no GitHub Pages. Os estilos, scripts e diagramas são locais. O tema claro ou escuro é salvo no navegador. As fontes externas têm alternativas locais e o acesso às referências, às lojas e ao Tinkercad requer internet.

## O que estudar

| Seção | Conteúdo |
| --- | --- |
| Guia | Papel do Arduino na robótica, circuitos elétricos, primeiro teste no Tinkercad e leitura de um programa em C++ |
| Peças | Fichas de placa, protoboard, jumpers, LEDs, resistores, botão, potenciômetro, LDR e acionamento de motores |
| Práticas | Piscar o LED integrado, ler um botão, regular o brilho com PWM e automatizar uma luz com LDR |
| PWM | Simulador de potenciômetro, conversão de escala, forma de onda, LED e motor virtuais |
| Kit e links | Lista de peças, exemplos de kits no Brasil e documentação para continuar estudando |

Cada prática inclui as ligações, um sketch, o resultado esperado, uma variação para testar e sugestões para investigar falhas. As montagens físicas usam baixa tensão pelo USB. Desligue a alimentação para alterar fios e mantenha a bancada afastada da rede elétrica.

## Arquivos

- `index.html` contém o conteúdo, os diagramas SVG e os exemplos.
- `style.css` define o layout responsivo e as fichas de componentes.
- `script.js` controla a navegação por fragmentos, as fichas, a cópia de código e o simulador PWM.

Ao revisar uma mudança, abra uma prática em tela estreita, acesse uma ficha pelo teclado, feche com Esc, teste voltar no navegador e compare as leituras 0 e 1023 no simulador. As referências de eletrônica e C++ estão na seção Kit e links.
