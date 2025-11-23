document.addEventListener("DOMContentLoaded", () => {
    const params = new URLSearchParams(window.location.search);
    const blocoNome = params.get("id");  // recebemos direto o nome do bloco

    if (!blocoNome) {
        console.warn("deck.js: Nenhum parâmetro ?id encontrado.");
        return;
    }

    // 👉 pegar os dados do bloco diretamente
    const bloco = JSON.parse(localStorage.getItem(blocoNome) || "null");

    if (!bloco) {
        document.getElementById("deck-title").textContent = "Bloco não encontrado";
        document.getElementById("deck-description").textContent =
            "Este bloco não existe ou foi removido.";
        return;
    }

    // 👉 preencher título e descrição
    document.getElementById("deck-title").textContent = bloco.nome;
    document.getElementById("deck-description").textContent =
        bloco.descricao || "Adicione uma descrição na página de edição.";

    // 👉 cálculo de progresso
    const total = bloco.cards.length;

    // cartões estudados = aqueles que têm pelo menos 1 acerto OU 1 erro
    const studied = bloco.cards.filter(card => card.correct > 0).length;

    // percentual
    const percent = total > 0 ? (studied / total) * 100 : 0;

    document.getElementById("deck-progress-text").textContent = `${studied}/${total}`;
    document.getElementById("deck-progress-bar").style.width = percent + "%";

    // 👉 botão voltar
    document.getElementById("back-btn").addEventListener("click", () => {
        window.location.href = "index.html";
    });

    // 👉 estudar
    document.getElementById("study-btn").addEventListener("click", () => {
        window.location.href = `study.html?id=${encodeURIComponent(blocoNome)}`;
    });

    // 👉 botão Editar
    document.getElementById("edit-tab").addEventListener("click", () => {
        window.location.href = `edit-deck.html?id=${encodeURIComponent(blocoNome)}`;
    });
});
