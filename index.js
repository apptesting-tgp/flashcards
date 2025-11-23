document.addEventListener("DOMContentLoaded", function () {

    /* ---------- POPUP DO DASHBOARD ---------- */
    const openButton = document.querySelector(".nav-center");
    const popupOverlay = document.getElementById("popup-overlay");
    const closeButton = document.querySelector(".close-popup");

    if (openButton && popupOverlay && closeButton) {
        openButton.addEventListener("click", () => popupOverlay.classList.remove("hidden"));
        closeButton.addEventListener("click", () => popupOverlay.classList.add("hidden"));
        popupOverlay.addEventListener("click", (event) => {
            if (event.target === popupOverlay) popupOverlay.classList.add("hidden");
        });
    }

    const popupBtn = document.querySelector(".popup-btn");
    if (popupBtn) popupBtn.addEventListener("click", () => window.location.href = "novo-bloco.html");

    /* ---------- IMPORTAR BLOCO ---------- */
    const importBtn = document.querySelector(".popup-btn.outline");
    if (importBtn) {
        importBtn.addEventListener("click", () => {
            const fileInput = document.createElement("input");
            fileInput.type = "file";
            fileInput.accept = ".json,application/json";

            fileInput.addEventListener("change", (event) => {
                const file = event.target.files[0];
                if (!file) return;

                const reader = new FileReader();
                reader.onload = function (e) {
                    try {
                        const data = JSON.parse(e.target.result);

                        if (!data.nome || !Array.isArray(data.cards)) {
                            alert("JSON inválido. Certifique-se de que contém 'nome' e 'cards'.");
                            return;
                        }

                        // Salvar no localStorage
                        localStorage.setItem(data.nome, JSON.stringify({
                            nome: data.nome,
                            descricao: data.descricao || "",
                            cards: data.cards.map(card => ({
                                frente: card.frente || "",
                                tras: card.tras || "",
                                correct: card.correct || 0,
                                wrong: card.wrong || 0,
                                studied: card.studied || false
                            }))
                        }));

                        alert(`Bloco '${data.nome}' importado com sucesso!`);
                        popupOverlay.classList.add("hidden");
                        location.reload(); // recarrega dashboard para mostrar o bloco
                    } catch (err) {
                        console.error(err);
                        alert("Erro ao ler o arquivo JSON. Verifique o formato.");
                    }
                };

                reader.readAsText(file);
            });

            fileInput.click();
        });
    }

    /* ---------- RENDERIZAÇÃO DE BLOCOS ---------- */
    const container = document.getElementById("blocks-container");
    if (!container) return;

    container.innerHTML = "";
    let mergedBlocos = {};

    // 1) tenta ler o objeto único "blocos"
    try {
        const blocoObj = JSON.parse(localStorage.getItem("blocos") || "null");
        if (blocoObj && typeof blocoObj === "object") {
            Object.keys(blocoObj).forEach(k => mergedBlocos[k] = blocoObj[k]);
            console.info("index.js: carregado `blocos` (objeto único).");
        }
    } catch (e) {
        console.warn("index.js: erro ao ler chave 'blocos':", e);
    }

    // 2) varre todas as chaves do localStorage procurando blocos individuais
    for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key === "blocos") continue;

        try {
            const raw = localStorage.getItem(key);
            const parsed = JSON.parse(raw);

            if (parsed && typeof parsed === "object" && Array.isArray(parsed.cards)) {
                mergedBlocos[parsed.nome || key] = {
                    nome: parsed.nome || key,
                    descricao: parsed.descricao || "",
                    cards: parsed.cards
                };
                continue;
            }

            if (Array.isArray(parsed)) {
                mergedBlocos[key] = { nome: key, descricao: "", cards: parsed };
                continue;
            }

            if (parsed && parsed.nome && Array.isArray(parsed.cards)) {
                mergedBlocos[parsed.nome] = parsed;
                continue;
            }
        } catch (e) {}
    }

    // 3) Se não encontrou nada
    const nomes = Object.keys(mergedBlocos);
    const stats = document.querySelectorAll(".stat h2");

    if (nomes.length === 0) {
        container.innerHTML = `<div class="card"><h3>Nenhum bloco encontrado</h3><p>Clique em ✏️ para criar um novo bloco.</p></div>`;
        if (stats[0]) stats[0].textContent = 0;
        if (stats[1]) stats[1].textContent = 0;
        return;
    }

    // 4) Renderizar blocos
    nomes.forEach(nome => {
        const bloco = mergedBlocos[nome];
        const card = document.createElement("div");
        card.classList.add("card");

        const count = Array.isArray(bloco.cards) ? bloco.cards.length : 0;
        const descricao = bloco.descricao || "Adicione uma descrição na página de Edição.";

        card.innerHTML = `
            <p class="category">${count} cards</p>
            <h3>${nome}</h3>
            <p class="card-desc">${descricao}</p>
        `;

        card.addEventListener("click", () => {
            window.location.href = `deck.html?id=${encodeURIComponent(bloco.nome)}`;
        });

        container.appendChild(card);
    });

    // 5) Atualiza stats
    let totalStudied = 0;
    Object.values(mergedBlocos).forEach(bloco => {
        if (bloco.cards && Array.isArray(bloco.cards)) {
            totalStudied += bloco.cards.filter(card => card.studied === true).length;
        }
    });

    if (stats[0]) stats[0].textContent = totalStudied;
    if (stats[1]) stats[1].textContent = nomes.length;

    console.log(`index.js: ${nomes.length} blocos renderizados, ${totalStudied} cartões estudados.`);
});
