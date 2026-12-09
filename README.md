# E-books Através da Paisagem

Loja de e-books do projeto Brasil, publicada com GitHub Pages (Jekyll nativo) em **https://brasilshop.jcmsite.com**.
É separada da loja Mansa Realty (strshop.jcmsite.com).

- `_ebooks/*.md`: um arquivo por e-book (título, slug, capa, preço, categoria, descrições, páginas/formato, destaque, ordem). Edite com o Pages CMS (`.pages.yml`). Imagens vão para `/media/`.
- Sem preço = a loja mostra «Em breve» e bloqueia a compra daquele livro.
- `_data/config.yml`: moeda (R$), PayPal, Wise, e-mail dos pedidos, ref. do pedido. **Wise ainda é um espaço reservado** («Em breve»): preencha `qr_image` e/ou `open_url` quando houver.
- `/ebooks.json`: feed do catálogo (CORS aberto no GitHub Pages), usado pela faixa de e-books do site principal.
- Checkout manual: o comprador paga (PayPal/Wise), anexa o comprovante (isso libera «Concluir pedido»), confirma o e-mail e informa o celular; o pedido segue por FormSubmit para o e-mail em `order_email`. O FormSubmit precisa ser ativado uma vez (confirmação por e-mail no primeiro envio real).
- `noindex: true` em `_data/config.yml` mantém a loja fora dos buscadores. Mude para `false` quando for lançar.
- Os PDFs dos e-books **não** ficam neste repositório público. O link é enviado por e-mail após verificar o pagamento.
- As capas atuais foram montadas a partir da ilustração da página de título de cada PDF. Troque por capas definitivas quando houver.
