<script lang="ts">
  import SectionHeading from './SectionHeading.svelte'

  let { contactRoute }: { contactRoute: string } = $props()
</script>

<div class="geo-detail">
  <section class="geo-section" id="geo-scope" aria-labelledby="geo-scope-title">
    <div class="geo-wrap">
      <SectionHeading id="geo-scope-title" label="Escopo da auditoria" jp="監査" text="Quem aparece quando seu cliente pergunta à IA?" />
      <p class="geo-lead">Começamos pelas perguntas que seu cliente faz antes de contratar. Fazemos cada uma ao ChatGPT, ao Perplexity e ao Google e registramos quem é citado, em que data e com quais fontes.</p>
      <div class="geo-grid">
        <article>
          <h3>Perguntas de compra</h3>
          <p>Escolhemos com você as perguntas que levam à contratação: preço, comparação e dúvidas sobre o serviço. As perguntas ficam iguais a cada medição, para você comparar os resultados.</p>
        </article>
        <article>
          <h3>Concorrentes</h3>
          <p>Você indica os concorrentes que importam. Mostramos em quais respostas cada um foi mencionado, citado com link ou recomendado, e onde sua empresa ficou de fora.</p>
        </article>
        <article>
          <h3>Registro de cada resposta</h3>
          <p>Guardamos a pergunta, a data, a plataforma, a resposta e as fontes exibidas. Você pode abrir qualquer registro e conferir.</p>
        </article>
      </div>
    </div>
  </section>

  <section class="geo-section geo-section--paper" id="geo-access" aria-labelledby="geo-access-title">
    <div class="geo-wrap">
      <SectionHeading id="geo-access-title" label="Acesso e fatos da marca" jp="設計" text="As IAs conseguem ler seu site?" />
      <div class="geo-copy">
        <p>Testamos o que os rastreadores do Google, da OpenAI e da Perplexity recebem quando visitam suas páginas: resposta do servidor, redirecionamentos, robots.txt, conteúdo principal, links internos, URL canônica e versões de idioma.</p>
        <p>Depois comparamos nome, serviços, região atendida e preços publicados com os dados oficiais da sua empresa. Você recebe a lista do que diverge, inclusive nos dados estruturados.</p>
        <p>Seguimos a documentação de cada plataforma: <a href="https://developers.google.com/search/docs/appearance/ai-features" target="_blank" rel="noopener">recursos de IA do Google</a>, <a href="https://developers.openai.com/api/docs/bots" target="_blank" rel="noopener">rastreadores da OpenAI</a> e <a href="https://docs.perplexity.ai/docs/resources/perplexity-crawlers" target="_blank" rel="noopener">rastreadores da Perplexity</a>.</p>
      </div>
    </div>
  </section>

  <section class="geo-section geo-faq" id="geo-faq" aria-labelledby="geo-faq-title">
    <div class="geo-wrap">
      <SectionHeading id="geo-faq-title" label="Perguntas frequentes" jp="答" text="Antes de contratar GEO" />
      <div class="geo-faq-list">
        <details>
          <summary>Como vocês medem a presença da minha empresa nas respostas de IA?<span aria-hidden="true">+</span></summary>
          <p>Fazemos as mesmas perguntas de compra ao ChatGPT, ao Perplexity e ao Google e registramos cada resposta com data e fontes. O relatório mostra em quantas respostas sua empresa aparece e quem aparece nas outras.</p>
        </details>
        <details>
          <summary>Uma menção, uma citação e uma recomendação são a mesma coisa?<span aria-hidden="true">+</span></summary>
          <p>São três coisas. Menção é o nome da empresa no texto. Citação é a fonte exibida, em geral com link. Recomendação é entrar na lista de opções sugeridas. O relatório conta cada uma em separado.</p>
        </details>
        <details>
          <summary>Preciso de llms.txt ou dados estruturados para aparecer nas respostas de IA do Google?<span aria-hidden="true">+</span></summary>
          <p>Não. O Google não pede arquivo nem marcação especial para os AI Overviews e o AI Mode. Suas páginas precisam estar indexadas e liberadas para exibir trechos na busca, e a auditoria confere isso.</p>
        </details>
        <details>
          <summary>Em quanto tempo recebo a auditoria?<span aria-hidden="true">+</span></summary>
          <p>Em duas semanas. Você recebe o mapa de menções, a comparação com concorrentes, o plano priorizado e um roteiro de 90 dias por escrito.</p>
        </details>
      </div>
      <a class="btn btn-solid" href={contactRoute}>Conversar sobre o seu caso</a>
    </div>
  </section>
</div>

<style>
  .geo-detail { background: var(--paper); color: var(--ink); }
  .geo-wrap { width: 100%; max-width: 1220px; margin-inline: auto; }
  .geo-section { padding: clamp(56px, 7vw, 96px) var(--pad-r) clamp(56px, 7vw, 96px) var(--pad-l); scroll-margin-top: 100px; }
  .geo-section--paper, .geo-faq { background: #e8e4dc; }
  h3 { margin: 0 0 12px; font-family: 'ADM Display', sans-serif; font-size: clamp(1.3rem, 1.9vw, 1.6rem); font-weight: 400; letter-spacing: -.01em; line-height: 1.08; text-transform: uppercase; }
  .geo-copy, .geo-grid p, .geo-lead { color: #343330; font-size: 16px; line-height: 1.75; }
  .geo-copy p, .geo-grid p { margin: 0 0 18px; }
  .geo-copy { max-width: 74ch; }
  .geo-copy p:last-child { margin-bottom: 0; }
  .geo-copy a { color: var(--verm-deep); text-decoration: underline; text-underline-offset: .2em; }
  .geo-lead { max-width: 74ch; margin: 0 0 32px; font-size: 18px; }
  .geo-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 28px; }
  .geo-grid article { min-width: 0; border-top: 1px solid var(--ink-faint); padding-top: 18px; }
  .geo-faq .btn { margin-top: 40px; }
  .geo-faq-list details { border-top: 1px solid var(--ink-faint); }
  .geo-faq-list details:last-child { border-bottom: 1px solid var(--ink-faint); }
  .geo-faq-list summary { display: flex; justify-content: space-between; gap: 20px; align-items: baseline; padding-block: 21px; font-family: 'ADM Semi', sans-serif; line-height: 1.5; cursor: pointer; list-style: none; }
  .geo-faq-list summary::-webkit-details-marker { display: none; }
  .geo-faq-list summary span { flex: 0 0 auto; color: var(--verm-deep); font-family: 'ADM Display', sans-serif; font-size: 23px; line-height: 1; transition: transform 180ms; }
  .geo-faq-list details[open] summary span { transform: rotate(45deg); }
  .geo-faq-list p { margin: 0; padding: 0 0 21px; color: #343330; font-size: 15px; line-height: 1.7; }
  @media (max-width: 760px) {
    .geo-grid { grid-template-columns: 1fr; gap: 20px; }
    .geo-section { padding-block: 52px; }
    .geo-lead { font-size: 16px; }
  }
</style>
