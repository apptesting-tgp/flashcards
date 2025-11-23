// 👉 Botão voltar (seta)
document.getElementById("back-btn").addEventListener("click", () => {
    window.location.href = "index.html";
});

// 👉 Botão ADICIONAR — adiciona um flashcard ao bloco
document.getElementById("add-btn").addEventListener("click", function () {
    const blockName = document.getElementById("blockName").value.trim();
    const blockDescription = document.getElementById("blockDescription").value.trim(); // Novo campo
    const front = document.getElementById("frontText").value.trim();
    const back = document.getElementById("backText").value.trim();

    if (!blockName) {
        alert("Digite o nome do bloco antes de adicionar flashcards.");
        return;
    }

    if (!front || !back) {
        alert("Preencha os dois lados do flashcard.");
        return;
    }

    // Carregar bloco existente ou criar novo
    let blockData = JSON.parse(localStorage.getItem(blockName)) || {
        nome: blockName,
        descricao: blockDescription, // salva descrição na criação
        cards: []
    };

    // Atualiza a descrição se já existir
    blockData.descricao = blockDescription;

    // Adicionar novo flashcard
    blockData.cards.push({
        frente: front,
        tras: back,
        correct: 0,
        wrong: 0,
        studied: false
    });

    // Salvar no localStorage
    localStorage.setItem(blockName, JSON.stringify(blockData));

    // Limpa os campos para próximo card
    document.getElementById("frontText").value = "";
    document.getElementById("backText").value = "";

    alert("Flashcard adicionado ao bloco!");
});

// 👉 Botão FINALIZAR E SALVAR
document.getElementById("finish-btn").addEventListener("click", function () {
    const blockName = document.getElementById("blockName").value.trim();
    const blockDescription = document.getElementById("blockDescription").value.trim(); // Novo campo

    if (!blockName) {
        alert("O bloco precisa ter um nome para ser salvo.");
        return;
    }

    // Se o bloco não existir, cria um novo
    let blockData = JSON.parse(localStorage.getItem(blockName)) || {
        nome: blockName,
        descricao: blockDescription,
        cards: []
    };

    // Atualiza a descrição
    blockData.descricao = blockDescription;

    // Salvar definitivamente
    localStorage.setItem(blockName, JSON.stringify(blockData));

    // Retornar à página inicial
    window.location.href = "index.html";
});
